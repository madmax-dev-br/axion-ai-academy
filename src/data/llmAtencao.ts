import type { Lesson } from '../types/course';

export const aulaAtencao: Lesson = {
  id: 'w7-l5',
  weekId: 7,
  number: '7.5',
  title: 'Atenção que gasta menos em contexto longo',
  tagline:
    'Separe o custo de memória do custo de cálculo em contextos longos e compare os quatro caminhos para baratear a atenção.',
  durationMin: 60,
  intuition: {
    hook: 'Um contrato de 130 mil tokens entra no modelo e a GPU que rodava folgada para conversas curtas fica sem memória em segundos. Mesmo quando sobra espaço, o tempo de espera até a primeira palavra dispara. A atenção padrão cobra duas contas diferentes quando o texto cresce, e cada variante moderna foi desenhada para atacar uma delas ou as duas.',
    analogyTitle: 'O caderno de notas e a consulta em cada página',
    analogyBody:
      'Ler um documento longo com atenção completa é como escrever uma ficha para cada parágrafo num fichário e, a cada parágrafo novo, reler todas as fichas anteriores. Você paga duas contas: o tamanho do fichário na mesa (memória do KV Cache) e o tempo gasto folheando todas as fichas a cada passo (operações da atenção). Para gastar menos, dá para encurtar cada ficha, olhar só algumas fichas por vez ou trocar o fichário inteiro por um resumo que você atualiza a lápis.',
    keyTakeaways: [
      'Contexto longo cobra duas contas separadas: a memória do KV Cache cresce linearmente com $T$, enquanto o total de operações da atenção no prompt cresce com $T^2$.',
      'MQA, GQA e MLA encolhem o que fica guardado por token no KV Cache; a MLA do DeepSeek-V3 guarda um vetor latente de $512$ números mais $64$ da parte com RoPE, $24{,}9\\times$ menos que uma MHA com dimensão $7.168$.',
      'Janelas deslizantes (Longformer) e atenção esparsa comprimida (CSA e HCA no DeepSeek-V4) cortam operações e cache; já atenção esparsa pura (NSA e DSA) economiza cálculo sem encolher o que fica guardado.',
      'Camadas lineares com regra delta (Gated DeltaNet e KDA) trocam o cache crescente por um estado fixo com perda, motivo pelo qual modelos híbridos preservam camadas de atenção completa para busca exata.',
    ],
  },
  sections: [
    {
      title: 'Duas contas diferentes em texto longo',
      body: `Na Aula 7.1 vimos que a autoatenção liga qualquer par de tokens em um único salto. O preço aparece quando o comprimento do contexto $T$ sai de alguns milhares e chega a centenas de milhares de tokens. Nesse ponto, o modelo enfrenta duas barreiras físicas separadas, e confundir uma com a outra leva a escolhas erradas de arquitetura.

A primeira conta é a memória do **KV Cache**, que guarda as chaves $K$ e os valores $V$ dos tokens já lidos para não recalculá-los a cada palavra gerada (veremos a fórmula completa com lotes e páginas na Aula 8.3). Para uma sequência, essa memória cresce proporcionalmente a $T$. O peso é duplo: primeiro, ela ocupa VRAM e limita quantos usuários cabem ao mesmo tempo na GPU; segundo, ao gerar cada token novo, a placa precisa ler o cache inteiro da memória principal, o que derruba a velocidade em contextos longos.

A segunda conta é o cálculo da atenção em operações de ponto flutuante (FLOPs). Ao ler um prompt inteiro de $T$ tokens, o primeiro token consulta $1$ posição, o segundo consulta $2$, e o $T$-ésimo consulta $T$. Somando todos os passos ($1 + 2 + \\dots + T$), o trabalho total cresce com $T^2$. Dobrar o tamanho do documento quadruplica o cálculo da atenção no *prefill* (a leitura inicial do prompt).

Na Aula 8.3 veremos o FlashAttention, que evita gravar a matriz quadrática $T \\times T$ na memória principal da GPU. Ele resolve o estouro de memória temporária da matriz de atenção, mas continua executando as mesmas operações $O(T^2)$ e mantendo intacto o KV Cache de tamanho $O(T)$. Para baixar uma dessas duas contas na raiz, é preciso mudar a própria arquitetura da atenção.

Ao estudar essas variantes, vale separar o que é público do que permanece fechado. Laboratórios de modelos proprietários não divulgam o tamanho nem a arquitetura interna de famílias como GPT, Claude ou Gemini. Por isso, todos os números concretos desta aula vêm de fichas abertas publicadas até dezembro de 2026; o objetivo é entender a mecânica de cada família, já que modelos mudam depressa.`,
      callout: {
        type: 'warning',
        title: 'Cortar cálculo não encolhe o cache sozinho',
        content:
          'Antes de adotar uma variante de atenção, pergunte qual gargalo está travando o seu sistema. Uma técnica pode reduzir em cinco vezes as operações no prompt e ainda assim deixar o KV Cache do mesmo tamanho na memória de vídeo.',
      },
    },
    {
      title: 'Guardar menos por token com GQA e MLA',
      body: `O primeiro caminho para pagar menos mantém a atenção completa sobre todos os $T$ tokens, mas diminui quantos números entram no KV Cache para cada token. Na Aula 7.3 já vimos os dois primeiros passos nessa direção: na MQA (*Multi-Query Attention*), todas as cabeças de consulta compartilham um único par de chave e valor; na GQA (*Grouped-Query Attention*), as cabeças de consulta dividem poucos grupos de $K$ e $V$, encolhendo o cache por um fator igual ao tamanho do grupo.

A etapa seguinte comprime chaves e valores juntos num espaço de dimensão bem menor. A ideia, chamada **MLA** (*Multi-head Latent Attention*, apresentada no DeepSeek-V2, arXiv 2405.04434), troca o armazenamento separado de $K$ e $V$ por um único vetor latente comprimido $c_t^{KV}$ por token e por camada. No momento da atenção, matrizes lineares de projeção reconstroem as chaves e os valores de todas as cabeças a partir desse vetor pequeno.

Há um detalhe técnico ligado ao RoPE, visto na Aula 7.2. Na inferência, a matriz que reconstrói $K$ a partir do vetor latente pode ser absorvida na projeção das consultas $Q$, evitando expandir $K$ na memória. O RoPE, porém, aplica uma rotação que depende da posição exatamente entre $Q$ e $K$, impedindo essa fusão. A MLA contorna o obstáculo separando uma pequena chave dedicada ao RoPE, guardada ao lado do vetor latente e compartilhada entre as cabeças.

Na ficha publicada até dezembro de 2026 do DeepSeek-V3, o vetor latente tem dimensão \`kv_lora_rank\` $= 512$ e a parte dedicada ao RoPE acrescenta $64$ números, somando $576$ números por token em cada uma das $61$ camadas. Numa MHA de referência em que as cabeças somam a dimensão oculta $7.168$, seriam $2 \\times 7.168 = 14.336$ números por token por camada, ou $24{,}9$ vezes mais memória de cache. Como todos os $T$ tokens ainda são consultados, a MLA ataca a memória e a banda do KV Cache, enquanto o total de operações da atenção no prompt continua crescendo com $T^2$.`,
      callout: {
        type: 'math',
        title: 'Por que a MLA separa 64 números para o RoPE',
        content:
          'Sem separar a parte posicional, a rotação do RoPE obrigaria o servidor a descomprimir o vetor latente em chaves enormes antes de multiplicar por $Q$. Com $512$ números sem rotação e $64$ com rotação, a maior parte da conta fica fundida nas matrizes da consulta.',
      },
    },
    {
      title: 'Olhar menos tokens com janela e esparsidade',
      body: `O segundo e o terceiro caminhos reduzem quantos tokens anteriores cada consulta enxerga. O segundo é a **janela deslizante** (*sliding window attention*, popularizada em textos longos pelo Longformer, arXiv 2004.05150). Numa camada com janela $W$, cada token atende apenas aos últimos $W$ tokens. Como posições mais antigas nunca voltam a ser consultadas ali, o KV Cache daquela camada funciona como um buffer circular de tamanho no máximo $\\min(T, W)$. Isso derruba ao mesmo tempo o cálculo (de $T^2$ para $T \\cdot W$) e a memória guardada.

Para não perder a capacidade de ligar o fim do texto ao começo, modelos atuais intercalam camadas de janela com camadas de atenção completa. Na ficha publicada até dezembro de 2026 do gpt-oss-20b, a rede tem $24$ camadas com $8$ cabeças KV de dimensão $64$: $12$ camadas usam atenção completa e $12$ usam janela de $128$ tokens. Em contextos longos, a metade com janela passa a ocupar uma fração mínima da memória, cortando o KV Cache quase pela metade.

Existe, porém, uma armadilha ao aplicar janela deslizante em um modelo que não foi treinado para ela. Como os pesos do Softmax sempre precisam somar $1$, quando uma cabeça não acha nada útil no texto ela despeja o peso excedente nos primeiros tokens da sequência, fenômeno chamado **attention sink** (descrito no StreamingLLM, arXiv 2309.17453). Uma janela ingênua que descarta esses tokens iniciais força o Softmax a redistribuir essa massa sobre palavras comuns e estraga a geração. Manter esses primeiros tokens fixos no cache, ou treinar o modelo desde o início com a janela, evita o colapso.

Janelas locais fixas têm um limite evidente: se um dado importante apareceu fora dos últimos $W$ tokens, a camada local não o alcança. O terceiro caminho, a **atenção esparsa treinada**, contorna isso escolhendo dinamicamente quais tokens consultar. Métodos como a **NSA** (*Native Sparse Attention*, arXiv 2502.11089) e a **DSA** (*DeepSeek Sparse Attention*, no DeepSeek-V3.2, arXiv 2512.02556) pontuam o histórico com uma conta barata e atendem só ao que parece mais relevante: a NSA escolhe blocos de tokens a partir de resumos comprimidos, e a DSA usa um pequeno indexador para escolher os top-$k$ tokens. Atenção a um ponto central: escolher top-$k$ economiza cálculo na atenção, mas sozinho não reduz o que fica guardado no KV Cache, porque qualquer token ignorado agora pode ser escolhido por uma pergunta adiante.

Para atacar as duas contas juntas, o DeepSeek-V4 (arXiv 2606.19348, ficha publicada até dezembro de 2026) combina compressão ao longo da sequência com seleção esparsa, alternando dois tipos de camada. Nas camadas **CSA**, o modelo comprime o KV em $4\\times$ ao longo da sequência e escolhe apenas os top-$k$ blocos ($1.024$ no V4-Pro e $512$ no V4-Flash). Nas camadas **HCA**, comprime a sequência em $128\\times$ e aplica atenção densa ao que sobrou. Segundo o relatório do DeepSeek-V4, com $1$ milhão de tokens o V4-Pro usa cerca de $27\\%$ das operações por token e $10\\%$ do KV Cache do V3.2.`,
      callout: {
        type: 'tip',
        title: 'Compressão no tempo contra seleção de blocos',
        content:
          'Atenção esparsa pura guarda todos os tokens e lê poucos. Para encolher também o cache em contextos de um milhão de tokens, arquiteturas como o DeepSeek-V4 comprimem o histórico ao longo da sequência antes de escolher ou atender.',
      },
    },
    {
      title: 'Trocar a lista por um estado fixo e híbridos',
      body: `O quarto caminho abandona a lista crescente de pares $(K, V)$ e guarda um resumo de tamanho fixo. Na Aula 7.3 conhecemos os modelos de espaço de estados como o Mamba, que mantêm um estado recorrente atualizado a cada token. A mesma lógica aparece na **atenção linear**, que troca a matriz $T \\times T$ por uma matriz de estado de dimensão fixa onde cada par chave-valor novo é acumulado. O cálculo total no prompt passa a crescer com $O(T)$, e a memória do estado fica constante, $O(1)$, seja qual for o tamanho do texto.

Atenção linear simples, que apenas soma novos pares ao estado, logo fica saturada de informação antiga. Duas evoluções recentes melhoram o controle sobre o que entra e o que sai da memória fixa: a **Gated DeltaNet** (arXiv 2412.06464) e a **KDA** (*Kimi Delta Attention*, no Kimi Linear, arXiv 2510.26692). Em vez de só somar, elas combinam um portão de esquecimento com a regra delta, que compara o que o estado já consegue prever para a chave atual e grava apenas a correção necessária.

Mesmo com regras mais finas, todo estado de tamanho fixo comprime o histórico com perda. Se o prompt trouxer uma chave de Pix ou um identificador único no começo de um relatório longo, um resumo fixo pode misturar dígitos quando o texto avança. Por isso, várias famílias adotam **modelos híbridos**. No Qwen3.8 e no Kimi Linear, são cerca de $3$ camadas lineares para cada $1$ camada de atenção completa. As camadas lineares carregam a maior parte da profundidade sem fazer o cache crescer, enquanto as camadas de atenção preservam busca exata em todo o documento.

Na ficha publicada até dezembro de 2026 do Qwen3.8-27B, o modelo reúne $64$ camadas: $48$ camadas lineares e apenas $16$ de atenção completa, cada uma com $4$ cabeças KV de dimensão $256$. Como só um quarto das camadas mantém KV Cache, a memória de cache cai em $4\\times$ frente a um Transformer equivalente com $64$ camadas completas (além do pequeno estado fixo das camadas lineares).

Por fim, dois ajustes menores aparecem em parte dessas famílias para estabilizar a atenção em escala. O **QK-Norm** normaliza $Q$ e $K$ antes do produto escalar, contendo picos nos logits que podem derrubar o treino. Já a **Gated Attention** (arXiv 2505.06708) coloca um portão sigmoide na saída do bloco de atenção, o que reduz o efeito de *attention sink* e deixa o treinamento mais estável.`,
      callout: {
        type: 'fun',
        title: 'Os quatro jeitos lado a lado',
        content:
          'MQA, GQA e MLA encolhem cada entrada do cache. Janela deslizante limita quantos tokens ficam guardados. Esparsidade (NSA, DSA, CSA) escolhe poucos tokens para calcular. Atenção linear e híbridos trocam parte das camadas por um estado fixo.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Memória de KV Cache com camadas completas e de janela',
    formulaLatex:
      '\\text{Bytes}_{\\text{tok}} = \\sum_{\\ell=1}^{L} n_\\ell \\, b, \\qquad M_{\\text{KV}}(T) = \\sum_{\\ell \\in \\mathcal{L}_{\\text{full}}} T \\, n_\\ell \\, b + \\sum_{\\ell \\in \\mathcal{L}_{\\text{win}}} \\min(T, W_\\ell) \\, n_\\ell \\, b',
    explanation:
      'A primeira equação soma os bytes guardados por token em todas as $L$ camadas do modelo. A segunda dá o tamanho total do KV Cache para uma sequência de $T$ tokens ($B = 1$), separando camadas de atenção completa (que guardam os $T$ tokens) e camadas de janela deslizante (limitadas a $\\min(T, W_\\ell)$ tokens). Em modelos híbridos, camadas puramente lineares contribuem com $n_\\ell = 0$ no KV Cache, mantendo à parte um estado fixo independente de $T$.',
    symbolGlossary: [
      {
        symbol: 'T',
        meaning: 'Comprimento do contexto em tokens',
        intuition: 'Quantos tokens do prompt e da resposta já passaram pelo modelo.',
      },
      {
        symbol: 'b',
        meaning: 'Bytes por número guardado no cache ($2$ em BF16 e FP16, formatos de 16 bits; $1$ em FP8, de 8 bits; detalhes na Aula 8.4)',
        intuition: 'Trocar o formato numérico do cache de 16 para 8 bits corta a conta pela metade.',
      },
      {
        symbol: 'n_\\ell',
        meaning: 'Números de KV armazenados por token na camada $\\ell$',
        intuition: 'Vale $2 H_{kv} d_h$ em MHA/GQA, $d_c + d_h^R$ em MLA ($576$ no DeepSeek-V3) e $0$ de KV em camadas lineares.',
      },
      {
        symbol: '\\mathcal{L}_{\\text{full}}',
        meaning: 'Conjunto de camadas com atenção completa',
        intuition: 'Nessas camadas o cache cresce sem teto junto com o comprimento $T$.',
      },
      {
        symbol: '\\mathcal{L}_{\\text{win}}',
        meaning: 'Conjunto de camadas com janela deslizante',
        intuition: 'Nessas camadas o cache para de crescer assim que $T$ ultrapassa a janela.',
      },
      {
        symbol: 'W_\\ell',
        meaning: 'Tamanho da janela deslizante da camada $\\ell$, em tokens',
        intuition: 'Define quantos tokens recentes ficam no buffer circular daquela camada.',
      },
    ],
    workedExample: {
      title: 'KV Cache do gpt-oss-20b em 131.072 tokens',
      steps: [
        'Pegue a ficha publicada até dezembro de 2026 do gpt-oss-20b em BF16 ($b = 2$ bytes) para $1$ sequência ($B = 1$) com $T = 131.072 = 2^{17}$ tokens. Usaremos unidade binária: $1\\text{ MiB} = 2^{20}$ bytes e $1\\text{ GiB} = 2^{30}$ bytes.',
        'Cada camada tem $H_{kv} = 8$ cabeças de chave e valor com dimensão $d_h = 64$. Contando $K$ e $V$, são $n_\\ell = 2 \\times 8 \\times 64 = 1.024$ números por token por camada. Em BF16, isso dá $1.024 \\times 2 = 2.048 = 2^{11}$ bytes por token por camada.',
        'Nas $12$ camadas de atenção completa ($|\\mathcal{L}_{\\text{full}}| = 12$), cada camada guarda todos os $T = 131.072$ tokens: $M_{\\text{full}} = 12 \\times 131.072 \\times 2.048 = 12 \\times 2^{17} \\times 2^{11} = 12 \\times 2^{28} = 3 \\times 2^{30}\\text{ bytes} = 3{,}0\\text{ GiB}$.',
        'Nas $12$ camadas de janela deslizante com $W = 128 = 2^7$, vale $\\min(131.072, 128) = 128$. A memória fica $M_{\\text{win}} = 12 \\times 128 \\times 2.048 = 12 \\times 2^7 \\times 2^{11} = 12 \\times 2^{18} = 3 \\times 2^{20}\\text{ bytes} = 3{,}0\\text{ MiB}$.',
        'Somando as duas partes, o KV Cache total é $3\\text{ GiB} + 3\\text{ MiB} \\approx 3{,}003\\text{ GiB}$. Se todas as $24$ camadas fossem completas, o mesmo contexto exigiria $24 \\times 131.072 \\times 2.048 = 6 \\times 2^{30}\\text{ bytes} = 6{,}0\\text{ GiB}$, praticamente o dobro.',
      ],
      conclusion:
        'Em $131.072$ tokens, as $12$ camadas de janela custam apenas $3\\text{ MiB}$ contra $3\\text{ GiB}$ das $12$ completas, cortando quase pela metade o KV Cache total sem abrir mão de atenção global na metade da rede.',
    },
  },
  codeExample: {
    title: 'Comparador de KV Cache em 131.072 tokens',
    language: 'python',
    description:
      'Calcula o KV Cache em GiB (1 GiB = 2^30 bytes) para T = 131.072 tokens em BF16 comparando MHA, GQA, janela intercalada, MLA e arquitetura híbrida linear com os números das fichas da aula.',
    code: `# Comparacao de KV Cache em T = 131.072 tokens (BF16, B = 1)
# Conta apenas K e V das camadas de atencao (sem o estado fixo das camadas lineares).

T = 131_072
BYTES_BF16 = 2
GIB = 1024 ** 3


def kv_cache_gib(camadas_full, camadas_win, janela, nums_por_tok_camada, b=BYTES_BF16):
    # Bytes de K e V nas camadas completas e nas camadas de janela deslizante
    bytes_full = camadas_full * T * nums_por_tok_camada * b
    tokens_win = min(T, janela) if camadas_win > 0 else 0
    bytes_win = camadas_win * tokens_win * nums_por_tok_camada * b
    return (bytes_full + bytes_win) / GIB


# Configuracoes baseadas nas fichas publicadas ate dezembro de 2026 e referencias diretas
configs = [
    # (nome, tipo, full, win, W, nums_por_tok_camada)
    ("MHA ref. (61 cam., h=7168)", "MHA", 61, 0, 0, 2 * 7168),
    ("DeepSeek-V3 (512+64)", "MLA", 61, 0, 0, 512 + 64),
    ("GQA ref. (24 cam. compl.)", "GQA", 24, 0, 0, 2 * 8 * 64),
    ("gpt-oss-20b (12+12 W=128)", "Janela", 12, 12, 128, 2 * 8 * 64),
    ("GQA ref. (64 cam. compl.)", "GQA", 64, 0, 0, 2 * 4 * 256),
    ("Qwen3.8-27B (48 lin.+16)", "Hibrido", 16, 0, 0, 2 * 4 * 256),
]

cabecalho = f"{'Configuracao':<28} {'Tipo':<9} {'Full':>4} {'Win':>4} {'Num/cam':>8} {'KV (GiB)':>10}"
print(cabecalho)
print("-" * len(cabecalho))

resultados = {}
for nome, tipo, n_full, n_win, w, nums in configs:
    gib = kv_cache_gib(n_full, n_win, w, nums)
    resultados[nome] = gib
    print(f"{nome:<28} {tipo:<9} {n_full:>4} {n_win:>4} {nums:>8} {gib:>10.3f}")

# Razoes de economia entre cada tecnica e sua referencia completa
razao_mla = resultados["MHA ref. (61 cam., h=7168)"] / resultados["DeepSeek-V3 (512+64)"]
razao_win = resultados["GQA ref. (24 cam. compl.)"] / resultados["gpt-oss-20b (12+12 W=128)"]
razao_hib = resultados["GQA ref. (64 cam. compl.)"] / resultados["Qwen3.8-27B (48 lin.+16)"]

print("-" * len(cabecalho))
print(f"MLA vs MHA (61 camadas)       : {razao_mla:.1f}x menos KV Cache")
print(f"Janela intercalada vs 24 full : {razao_win:.2f}x menos KV Cache")
print(f"Hibrido 3:1 vs 64 full        : {razao_hib:.2f}x menos KV Cache")
print("Nota: valores medem apenas K e V, sem o estado fixo das camadas lineares.")`,
    expectedOutput: `Configuracao                 Tipo      Full  Win  Num/cam   KV (GiB)
--------------------------------------------------------------------
MHA ref. (61 cam., h=7168)   MHA         61    0    14336    213.500
DeepSeek-V3 (512+64)         MLA         61    0      576      8.578
GQA ref. (24 cam. compl.)    GQA         24    0     1024      6.000
gpt-oss-20b (12+12 W=128)    Janela      12   12     1024      3.003
GQA ref. (64 cam. compl.)    GQA         64    0     2048     32.000
Qwen3.8-27B (48 lin.+16)     Hibrido     16    0     2048      8.000
--------------------------------------------------------------------
MLA vs MHA (61 camadas)       : 24.9x menos KV Cache
Janela intercalada vs 24 full : 2.00x menos KV Cache
Hibrido 3:1 vs 64 full        : 4.00x menos KV Cache
Nota: valores medem apenas K e V, sem o estado fixo das camadas lineares.`,
  },
  commonPitfalls: [
    {
      myth: 'Atenção esparsa como NSA e DSA reduz automaticamente o KV Cache na mesma proporção em que corta operações.',
      reality:
        'O indexador escolhe top-$k$ tokens para economizar cálculo na atenção, mas os demais tokens continuam guardados no cache porque consultas futuras podem selecioná-los. Para diminuir a memória junto, é preciso comprimir ou limitar o cache, como na janela deslizante, na MLA ou nas camadas CSA/HCA do DeepSeek-V4.',
    },
    {
      myth: 'Aplicar janela deslizante descartando os tokens mais antigos funciona direto em qualquer LLM já treinado.',
      reality:
        'Modelos treinados com atenção completa despejam massa do Softmax nos primeiros tokens (*attention sink*). Remover esses tokens iniciais sem preservá-los no cache ou sem treinar com janela distorce os pesos de atenção e estraga o texto gerado.',
    },
    {
      myth: 'Atenção linear e camadas recorrentes eliminam qualquer necessidade de atenção completa.',
      reality:
        'Um estado de tamanho fixo comprime o passado com perda e tem dificuldade em recuperar um dado exato citado longe no texto. Modelos híbridos, como o Qwen3.8-27B com 1 camada de atenção a cada 3 lineares, mantêm camadas completas justamente para busca exata. Outros, como o Qwen4, usam atenção esparsa nesse papel, que ainda alcança tokens distantes.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Uma camada usa atenção esparsa treinada (como NSA ou DSA) sem compressão extra no cache. O que muda na inferência de contexto longo?',
      options: [
        'O KV Cache encolhe para apenas $k$ tokens por camada, enquanto o cálculo da atenção continua crescendo com $T^2$ no prompt.',
        'O cálculo da atenção cai ao selecionar top-$k$ tokens, mas o KV Cache não diminui sozinho.',
        'Tanto o KV Cache quanto as operações de atenção passam a ter custo constante $O(1)$, igual a uma camada recorrente.',
        'O cálculo só muda durante o decode token a token, sem nenhum efeito no custo de leitura de prompts longos.',
      ],
      correctIndex: 1,
      explanation:
        'A pontuação barata da NSA ou da DSA seleciona só os blocos ou tokens mais relevantes para reduzir operações, mas todos os tokens continuam no cache para atender consultas futuras. O erro mais comum é achar que o cache encolhe para $k$: descartar o resto impediria o modelo de selecionar esses tokens nos passos seguintes.',
    },
    {
      question:
        'Um modelo em BF16 ($2$ bytes) tem $20$ camadas com $8$ cabeças KV de dimensão $64$: $10$ completas e $10$ com janela $W = 256$. Em $T = 65.536$ tokens ($1\\text{ GiB} = 2^{30}$ bytes), quanto ocupa o KV Cache das $10$ camadas completas?',
      options: [
        '$2{,}50\\text{ GiB}$, pois o cache sempre reserva todos os $T$ tokens nas $20$ camadas do modelo.',
        '$0{,}625\\text{ GiB}$, porque cada camada guarda só a matriz de chaves $K$ e recalcula $V$ no decode.',
        '$5{,}0\\text{ MiB}$, já que a janela deslizante $W = 256$ limita também o tamanho das camadas completas.',
        '$1{,}25\\text{ GiB}$, somando $K$ e $V$ em BF16 para os $65.536$ tokens das $10$ camadas.',
      ],
      correctIndex: 3,
      explanation:
        'Cada camada guarda $2 \\times 8 \\times 64 = 1.024$ números, ou $2.048$ bytes em BF16. Em $10$ camadas completas com $65.536$ tokens, temos $10 \\times 65.536 \\times 2.048 = 1{,}25 \\times 2^{30}$ bytes $= 1{,}25\\text{ GiB}$. O erro mais comum é multiplicar pelas $20$ camadas ($2{,}50\\text{ GiB}$), esquecendo que as $10$ camadas de janela ocupam apenas $5\\text{ MiB}$, ou esquecer o fator $2$ de $K$ e $V$ ($0{,}625\\text{ GiB}$).',
    },
    {
      question:
        'Por que aplicar uma janela deslizante ingênua (descartando os tokens mais antigos) costuma estragar a geração de um modelo pré-treinado com atenção completa?',
      options: [
        'Porque o modelo despeja massa do Softmax nos primeiros tokens (attention sink) e removê-los distorce os pesos.',
        'Porque o RoPE deixa de conseguir girar os vetores $Q$ e $K$ assim que a posição do token passa do tamanho da janela $W$.',
        'Porque a janela deslizante obriga a recalcular os pesos da rede FFN inteira sempre que um token antigo sai do cache.',
        'Porque o FlashAttention não suporta máscaras locais e passa a gravar a matriz quadrática $T \\times T$ na memória.',
      ],
      correctIndex: 0,
      explanation:
        'Como o StreamingLLM mostrou, cabeças de atenção despejam probabilidade excedente do Softmax nos primeiros tokens (*attention sink*). Removê-los quebra o equilíbrio do Softmax. O erro comum de culpar o RoPE falha porque o RoPE só depende da distância relativa $m - n$ entre os tokens que permaneceram na janela.',
    },
  ],
  references: [
    {
      title: 'DeepSeek-V2 e Multi-head Latent Attention (arXiv 2405.04434)',
      url: 'https://arxiv.org/abs/2405.04434',
      kind: 'paper',
    },
    {
      title: 'Longformer e janela deslizante (arXiv 2004.05150)',
      url: 'https://arxiv.org/abs/2004.05150',
      kind: 'paper',
    },
    {
      title: 'StreamingLLM e attention sink (arXiv 2309.17453)',
      url: 'https://arxiv.org/abs/2309.17453',
      kind: 'paper',
    },
    {
      title: 'NSA, atenção esparsa treinada (arXiv 2502.11089)',
      url: 'https://arxiv.org/abs/2502.11089',
      kind: 'paper',
    },
    {
      title: 'DeepSeek-V3.2 e DeepSeek Sparse Attention (arXiv 2512.02556)',
      url: 'https://arxiv.org/abs/2512.02556',
      kind: 'paper',
    },
    {
      title: 'DeepSeek-V4 com CSA e HCA (arXiv 2606.19348)',
      url: 'https://arxiv.org/abs/2606.19348',
      kind: 'paper',
    },
    {
      title: 'Gated DeltaNet (arXiv 2412.06464)',
      url: 'https://arxiv.org/abs/2412.06464',
      kind: 'paper',
    },
    {
      title: 'Kimi Linear e Kimi Delta Attention (arXiv 2510.26692)',
      url: 'https://arxiv.org/abs/2510.26692',
      kind: 'paper',
    },
    {
      title: 'Gated Attention (arXiv 2505.06708)',
      url: 'https://arxiv.org/abs/2505.06708',
      kind: 'paper',
    },
    {
      title: 'Sebastian Raschka, Visual Attention Variants',
      url: 'https://magazine.sebastianraschka.com/p/visual-attention-variants',
      kind: 'artigo',
    },
  ],
  exercises: [
    {
      prompt:
        'Use $T = 131.072$ tokens em BF16 ($2$ bytes por número, $1\\text{ GiB} = 2^{30}$ bytes) para calcular o KV Cache de uma sequência ($B = 1$) em duas fichas publicadas até dezembro de 2026: (a) DeepSeek-V3 com MLA ($61$ camadas, $512 + 64 = 576$ números por token por camada) comparado a uma MHA de $61$ camadas com dimensão oculta $7.168$; (b) Qwen3.8-27B ($16$ camadas de atenção completa com $4$ cabeças KV de dimensão $256$, contando só $K$ e $V$, sem o estado das $48$ camadas lineares) comparado a um modelo de $64$ camadas completas com a mesma configuração de cabeças.',
      hint: 'Lembre que $131.072 = 2^{17}$ e $1\\text{ GiB} = 2^{30}$ bytes, então multiplicar por $T$ e $b = 2$ equivale a multiplicar os números por token totais por $2^{18}$ e dividir por $2^{30}$ (isto é, dividir por $4.096$).',
      solution:
        '(a) No DeepSeek-V3 com MLA, são $61 \\times 576 = 35.136$ números por token nas $61$ camadas. Em BF16 para $T = 131.072$: $35.136 \\times 2 \\times 131.072 = 9.210.691.584$ bytes. Dividindo por $2^{30} = 1.073.741.824$, obtemos $8{,}578125\\text{ GiB}$ (cerca de $8{,}58\\text{ GiB}$). Na MHA de referência ($2 \\times 7.168 = 14.336$ números por camada), são $61 \\times 14.336 \\times 2 \\times 131.072 = 229.243.879.424$ bytes $= 213{,}5\\text{ GiB}$. A razão é $213{,}5 / 8{,}578125 = 14.336 / 576 \\approx 24{,}89\\times$ (cerca de $24{,}9\\times$ menos cache).\n(b) No Qwen3.8-27B, cada camada completa guarda $2 \\times 4 \\times 256 = 2.048$ números, ou $4.096$ bytes por token em BF16. Nas $16$ camadas completas, são $16 \\times 4.096 = 65.536$ bytes por token. Em $131.072$ tokens: $131.072 \\times 65.536 = 8.589.934.592$ bytes $= 8{,}0\\text{ GiB}$ exatos (fora o estado fixo das $48$ camadas lineares). Se todas as $64$ camadas fossem de atenção completa, o KV Cache subiria para $4 \\times 8{,}0 = 32{,}0\\text{ GiB}$.',
    },
    {
      prompt:
        'Uma equipe opera um assistente em documentos muito longos e sofre com dois problemas ao mesmo tempo: tempo alto de leitura do prompt (operações $O(T^2)$) e falta de VRAM para manter o KV Cache de vários usuários simultâneos. Analise o que acontece se a arquitetura adotar isoladamente: (a) apenas MLA; (b) apenas atenção esparsa tipo DSA sem compressão de cache; (c) camadas híbridas combinando atenção linear e atenção completa. Indique qual(is) gargalo(s) cada opção ataca e qual é o principal compromisso envolvido.',
      hint: 'Separe sempre os dois custos (memória do KV Cache e cálculo $O(T^2)$ da atenção) e verifique se a técnica reduz o que fica guardado ou só o que entra na conta de cada passo.',
      solution:
        '(a) Apenas MLA encolhe muito a memória do KV Cache e a banda de leitura no decode ao comprimir $K$ e $V$ num vetor latente pequeno, liberando VRAM para mais usuários. Porém, como todos os $T$ tokens seguem consultados, o cálculo do prompt continua $O(T^2)$.\n(b) Apenas atenção esparsa tipo DSA corta as operações da atenção ao selecionar só top-$k$ tokens com um indexador barato, aliviando o custo computacional. Mas sozinha não resolve a falta de VRAM do KV Cache, pois os tokens precisam continuar guardados para consultas futuras.\n(c) Um modelo híbrido (como $3$ camadas lineares para $1$ de atenção completa) ataca as duas frentes ao mesmo tempo: nas camadas lineares, o custo de cálculo cresce de forma linear em $T$ e não há KV Cache crescente, enquanto as camadas completas ficam com o papel de busca exata. O compromisso é a compressão com perda nas camadas lineares, motivo pelo qual manter parte das camadas com atenção completa continua necessário.',
    },
  ],
};
