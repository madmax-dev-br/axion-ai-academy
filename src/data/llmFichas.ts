import type { Lesson } from '../types/course';

export const aulaFichas: Lesson = {
  id: 'w7-l7',
  weekId: 7,
  number: '7.7',
  title: 'Ler a ficha técnica de um LLM',
  tagline:
    'Traduza o config.json e a página de um modelo em memória, velocidade, contexto e limites de uso.',
  durationMin: 55,
  intuition: {
    hook: 'Você abre a página de um modelo no Hugging Face para decidir se ele cabe na GPU da empresa e se pode entrar num produto comercial. Aparecem nomes como Qwen3-8B, Gemma 4 e gpt-oss, além de um arquivo config.json cheio de chaves numéricas. Sem saber ler esses campos, fica impossível distinguir marketing de limite físico de memória e velocidade.',
    analogyTitle: '',
    analogyBody: '',
    keyTakeaways: [
      'Modelo fechado, pesos abertos e código com dados abertos são três categorias diferentes, e a licença na página define o que você pode fazer em produção.',
      'Os campos do config.json permitem calcular parâmetros, memória dos pesos e crescimento do KV Cache antes de baixar o primeiro gigabyte.',
      'Escolher entre versão base, instruct ou de raciocínio e aplicar o chat template e os parâmetros recomendados pelo autor evita quedas bruscas de qualidade.',
      'Fichas publicadas até dezembro de 2026 mostram blocos além da atenção e do MoE, como Hyper-Connections restritas (mHC), otimizador Muon, pesos nativos em FP4 ou FP8 e menos camadas de atenção completa.',
    ],
  },
  sections: [
    {
      title: 'Modelo fechado, pesos abertos e código aberto',
      body: `Antes de olhar os números de um modelo, vale separar três regimes de abertura que muita gente mistura no dia a dia.

Num **modelo fechado**, você envia o texto para uma API remota e recebe a resposta pronta. Os pesos não ficam disponíveis para download, e os laboratórios não publicam o total de parâmetros nem a arquitetura interna. Tamanho e estrutura de famílias comerciais como GPT, Claude e Gemini não são públicos, então qualquer tabela na internet cravando esses números costuma ser chute.

Num modelo de **pesos abertos** (*open weights*), o laboratório libera os arquivos com os parâmetros treinados para você baixar, inspecionar o \`config.json\` e rodar no seu servidor. Mesmo assim, o conjunto de dados usado no pré-treino, os filtros de limpeza e a receita completa de pós-treino quase nunca acompanham o lançamento. Já modelos com código, receita e dados totalmente abertos continuam raros, porque a curadoria dos textos e o custo de computação são o principal diferencial competitivo.

Ter os pesos disponíveis também não libera automaticamente qualquer uso comercial. A licença jurídica é um documento à parte e precisa ser lida na página oficial do modelo antes de subir um serviço. Na ficha publicada até dezembro de 2026, modelos como \`gpt-oss\`, \`Gemma 4\` e \`Qwen4-35B-A3B\` usam a licença Apache 2.0, que permite uso comercial e modificação mantendo os avisos de crédito. Outros modelos de pesos abertos adotam licenças próprias com restrições de faturamento, redistribuição ou uso para treinar modelos concorrentes.

Outro rótulo que gera confusão é **modelo de fronteira** (*frontier model*). A expressão aponta apenas que o sistema está entre os mais capazes disponíveis naquele momento, sem dizer nada sobre a arquitetura interna. Um modelo de fronteira pode ser fechado ou de pesos abertos, denso ou MoE, e o que está na fronteira muda a cada ciclo de lançamentos.`,
      callout: {
        type: 'warning',
        title: 'Confira sempre a licença na página oficial',
        content:
          'Dois modelos da mesma família ou do mesmo tamanho podem sair sob licenças diferentes. Antes de integrar um modelo num produto, abra o arquivo `LICENSE` e o cartão do modelo no repositório oficial para confirmar as condições de uso.',
      },
    },
    {
      title: 'O que cada campo do config.json revela',
      body: `Quando você baixa um modelo de pesos abertos, o arquivo \`config.json\` funciona como a planta baixa da rede. Ele é um arquivo curto de texto, mas traz o que você precisa para estimar VRAM, custo de leitura e tamanho do contexto.

Os campos estruturais básicos definem a grade principal do Transformer que vimos na aula 7.3. \`num_hidden_layers\` dá a profundidade $L$, \`hidden_size\` informa a largura do vetor residual $d$, \`intermediate_size\` indica a largura interna $d_{\\text{ff}}$ da FFN e \`vocab_size\` diz quantos tokens $V$ existem na tabela de embeddings. O booleano \`tie_word_embeddings\` avisa se a matriz de entrada e a cabeça de saída compartilham os mesmos pesos (\`true\`) ou ficam duplicadas (\`false\`), o que muda bastante a contagem em modelos menores com vocabulário grande.

Para a atenção e o KV Cache, olhe quatro chaves juntas: \`num_attention_heads\` ($H$), \`num_key_value_heads\` ($H_{kv}$), \`head_dim\` ($d_h$) e \`max_position_embeddings\` (limite de contexto configurado no arquivo). Repare que \`head_dim\` pode aparecer explícito no arquivo e nem sempre coincide com \`hidden_size / num_attention_heads\`. Quando o modelo mistura tipos de atenção ou limita a janela local, como vimos na aula 7.5, entram também \`layer_types\` (listando qual camada usa atenção completa, linear ou em janela; confira no cartão, porque o Qwen4 marca como \`full_attention\` camadas que na verdade usam atenção esparsa) e \`sliding_window\` (o tamanho da janela local). Já em modelos esparsos, como vimos na aula 7.6, aparecem o total de especialistas que ocupam memória e quantos rodam por token. O nome muda com a família: \`num_experts\` no Qwen, \`num_local_experts\` no gpt-oss e \`n_routed_experts\` no DeepSeek; o segundo campo costuma ser \`num_experts_per_tok\`, mas no Gemma 4 é \`top_k_experts\`.

Veja duas fichas publicadas até dezembro de 2026 para enxergar esses números na prática. O Qwen3-8B é um modelo denso com $36$ camadas, \`hidden_size\` $= 4.096$, \`intermediate_size\` $= 12.288$, $32$ cabeças de atenção, $8$ cabeças de KV (GQA $4\\times$), \`head_dim\` $= 128$, \`vocab_size\` $= 151.936$, \`max_position_embeddings\` $= 40.960$ no arquivo e \`tie_word_embeddings\` igual a \`false\`. Como todas as $36$ camadas fazem atenção completa, cada token ocupa espaço no KV Cache em todas elas.

Compare agora com a ficha do Qwen3.8-27B (também publicada até dezembro de 2026): são $64$ camadas no total, mas apenas $16$ são \`full_attention\` e $48$ são \`linear_attention\`, com \`hidden_size\` $= 5.120$, $4$ cabeças de KV de dimensão $256$, contexto de $262.144$ tokens e $1$ camada extra de **MTP** (*Multi-Token Prediction*, previsão de múltiplos tokens à frente, útil no treino e na aceleração da inferência). Só as $16$ camadas de atenção completa fazem o KV Cache crescer com o comprimento do texto, segurando o consumo de memória mesmo numa janela de $262\\text{k}$ tokens.`,
      callout: {
        type: 'math',
        title: 'Nem sempre head_dim equivale a hidden_size / H',
        content:
          'Em fichas antigas, bastava dividir `hidden_size` por `num_attention_heads`. Em modelos recentes como o Qwen3.8-27B (`hidden_size` $= 5.120$, cabeças KV com dimensão $256$), leia sempre o campo `head_dim` explícito antes de dimensionar o KV Cache.',
      },
    },
    {
      title: 'Base, instruct, raciocínio e chat template',
      body: `Dois repositórios com o mesmo \`config.json\` e o mesmo número de parâmetros podem se comportar de jeitos completamente opostos. A diferença está no estágio de treino, que você confere no cartão do modelo. O nome nem sempre avisa: Qwen3.8-27B e Qwen4-35B-A3B já passaram por pós-treino sem trazer \`instruct\` no nome, e o Qwen4 liga e desliga o raciocínio por parâmetro.

Um modelo **base** passou apenas pelo pré-treinamento de previsão do próximo token. Se você mandar *"Qual é a capital do Ceará?"*, ele pode continuar com outra pergunta de prova em vez de responder *"Fortaleza"*. Esse modelo serve como ponto de partida para ajuste fino (*fine-tuning*) ou para completar texto contínuo. Um modelo **instruct** recebeu pós-treino em pares de conversa e instruções, aprendendo a seguir pedidos e encerrar a resposta no momento certo. Já um modelo de **raciocínio** (*reasoning*) foi treinado para gerar passos internos de verificação antes de dar a resposta final, trocando latência e tokens extras por mais acerto em problemas de matemática, lógica e programação.

Para que um modelo instruct ou de raciocínio reconheça onde termina o prompt do sistema, onde entra a mensagem do usuário e onde ele deve começar a responder, o servidor transforma a lista de mensagens num texto único usando um **chat template**. Ele costuma ficar em \`chat_template.jinja\` ou, em modelos mais antigos, dentro de \`tokenizer_config.json\`; alguns lançamentos, como DeepSeek-V4 e Qwen4, trazem um script Python de codificação no lugar. Esse molde insere marcadores especiais do tokenizador ao redor de cada papel. Mandar texto cru ou aplicar o template de outra família faz o modelo ignorar regras, repetir falas do usuário ou cortar a resposta cedo demais.

Vale conferir também o arquivo \`generation_config.json\` e a seção de uso na página do modelo. Ali os autores publicam os parâmetros recomendados de amostragem, como temperatura e corte de probabilidade (*top-p*), além de controles específicos de modelos de raciocínio. Um ajuste cada vez mais comum até dezembro de 2026 é o **reasoning_effort** (esforço de raciocínio), que permite pedir menos tokens internos em tarefas rápidas de triagem e mais deliberação em problemas difíceis, sem trocar de modelo.`,
      callout: {
        type: 'tip',
        title: 'Nunca monte marcadores de chat na mão',
        content:
          'Use a função `apply_chat_template` do tokenizador, o script de codificação oficial quando o repositório trouxer um, ou um servidor de inferência com suporte ao modelo. Um único token especial fora do lugar derruba a qualidade sem gerar mensagem de erro.',
      },
    },
    {
      title: 'Novos blocos e roteiro para ler qualquer ficha',
      body: `Além das trocas na atenção (aula 7.5) e da adoção de MoE (aula 7.6), as fichas publicadas até dezembro de 2026 trazem mudanças em outras partes do bloco Transformer que aparecem cada vez mais nos relatórios técnicos.

Uma delas mexe na própria via residual. No Transformer clássico, cada camada soma sua saída num único canal residual de largura $d$. As **Hyper-Connections restritas** (mHC, *Manifold-Constrained Hyper-Connections*, arXiv 2512.24880), adotadas no DeepSeek-V4, ampliam essa estrada residual para múltiplos fluxos paralelos e restringem as matrizes de mistura entre eles para manter o sinal sob controle em pilhas profundas. Outra mudança está no otimizador usado no treino: em vez de atualizar todos os pesos só com médias móveis por coordenada, vários treinos recentes adotam o otimizador **Muon** para matrizes internas, aplicando atualizações ortogonalizadas que aceleram a convergência.

A precisão dos pesos também deixou de ser apenas um passo feito depois do treino. Em vez de treinar tudo em 16 bits e quantizar no fim, vários lançamentos distribuem pesos já preparados em baixa precisão: na ficha publicada até dezembro de 2026, o \`gpt-oss\` entrega seus especialistas em **MXFP4** (ponto flutuante de 4 bits com escala compartilhada por microbloco), enquanto o \`DeepSeek-V4\` guarda os especialistas em FP4 e a maior parte do restante em FP8 (as versões base saem todas em FP8). Somada à tendência de usar menos camadas de atenção completa e mais camadas em janela, esparsas ou lineares, essa combinação reduz memória e custo por token sem perder contexto longo.

Sempre que abrir uma ficha nova, percorra estas seis perguntas em ordem antes de rodar um teste:

1. Qual é a licença e o regime de abertura (fechado, pesos abertos ou código e dados abertos)?
2. O modelo é denso ou MoE, e quantos parâmetros totais (VRAM) versus ativos (cálculo por token) ele possui?
3. Quais tipos de camada aparecem em \`layer_types\`, qual é o \`head_dim\` e quantas cabeças KV crescem com o contexto?
4. A variante é \`base\`, \`instruct\` ou de raciocínio, e há controle como \`reasoning_effort\`?
5. Qual é o \`chat template\` oficial e quais parâmetros de amostragem o autor recomenda?
6. Em qual precisão os pesos são distribuídos nativamente (BF16, FP8, FP4 ou MXFP4) e eles cabem na placa somados ao KV Cache do seu tráfego?`,
      callout: {
        type: 'fun',
        title: 'O padrão que se repete nas fichas de 2026',
        content:
          'Ao comparar fichas publicadas até dezembro de 2026, um desenho aparece com frequência: camadas híbridas (pouca atenção completa combinada com atenção linear, esparsa ou em janela), MoE para separar VRAM de FLOPs e precisão mista nativa nos especialistas.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Contar parâmetros de um denso com GQA e SwiGLU',
    formulaLatex:
      'N = k_{\\text{emb}} V d + L \\Big(\\underbrace{d H d_h + 2 d H_{kv} d_h + H d_h d}_{\\text{Atenção (GQA)}} + \\underbrace{3 d d_{\\text{ff}}}_{\\text{FFN (SwiGLU)}}\\Big)',
    explanation:
      'A fórmula soma a tabela de embeddings (multiplicada por $2$ quando entrada e saída não compartilham pesos) com o total das $L$ camadas. Em cada camada, a atenção reúne $W_Q$, $W_K$, $W_V$ e $W_O$, e a FFN SwiGLU reúne três matrizes ($W_{\\text{gate}}$, $W_{\\text{up}}$ e $W_{\\text{down}}$). As normalizações (RMSNorm) somam vetores de tamanho $d$, fração pequena frente às matrizes.',
    symbolGlossary: [
      {
        symbol: 'V',
        meaning: 'Tamanho do vocabulário (`vocab_size`)',
        intuition: 'Quantidade de tokens distintos que o tokenizador conhece; vocabulário maior infla os embeddings.',
      },
      {
        symbol: 'd',
        meaning: 'Largura do estado oculto (`hidden_size`)',
        intuition: 'Dimensão do vetor que percorre toda a via residual da rede.',
      },
      {
        symbol: 'k_{\\text{emb}} \\in \\{1, 2\\}',
        meaning: 'Fator de compartilhamento dos embeddings',
        intuition: 'Vale $1$ se `tie_word_embeddings` é `true` e $2$ se a matriz de entrada e a cabeça de saída são separadas.',
      },
      {
        symbol: 'L',
        meaning: 'Número de camadas Transformer (`num_hidden_layers`)',
        intuition: 'Quantos blocos completos de atenção e FFN ficam empilhados no modelo.',
      },
      {
        symbol: 'H, \\; H_{kv}',
        meaning: 'Número de cabeças de Query e de Key/Value (`num_attention_heads`, `num_key_value_heads`)',
        intuition: 'Na GQA, $H_{kv} < H$ encolhe tanto as matrizes $W_K, W_V$ quanto o KV Cache.',
      },
      {
        symbol: 'd_h',
        meaning: 'Dimensão de cada cabeça de atenção (`head_dim`)',
        intuition: 'Define o tamanho dos vetores por cabeça; leia sempre o campo explícito no arquivo.',
      },
      {
        symbol: 'd_{\\text{ff}}',
        meaning: 'Largura interna da camada FFN (`intermediate_size`)',
        intuition: 'No SwiGLU entra em três matrizes ($3 d d_{\\text{ff}}$) e concentra a maior fatia dos pesos por camada.',
      },
    ],
    workedExample: {
      title: 'Contando os parâmetros do Qwen3-8B pelo config.json',
      steps: [
        'Pegamos a ficha publicada do Qwen3-8B (até dezembro de 2026): $L = 36$, $d = 4.096$, $d_{\\text{ff}} = 12.288$, $H = 32$, $H_{kv} = 8$, $d_h = 128$, $V = 151.936$ e `tie_word_embeddings` $= \\text{false}$ ($k_{\\text{emb}} = 2$).',
        'Embeddings (entrada e saída separadas): $2 \\times 151.936 \\times 4.096 = 2 \\times 622.329.856 = 1.244.659.712$ parâmetros.',
        'Atenção por camada: $W_Q$ tem $4.096 \\times 32 \\times 128 = 16.777.216$; $W_K$ e $W_V$ somam $2 \\times 4.096 \\times 8 \\times 128 = 2 \\times 4.194.304 = 8.388.608$; $W_O$ tem $32 \\times 128 \\times 4.096 = 16.777.216$. Somando os três blocos: $16.777.216 + 8.388.608 + 16.777.216 = 41.943.040$ parâmetros.',
        'FFN SwiGLU por camada: $3 \\times 4.096 \\times 12.288 = 150.994.944$ parâmetros.',
        'Total em cada camada: $41.943.040 + 150.994.944 = 192.937.984$ parâmetros. Multiplicando pelas $36$ camadas: $36 \\times 192.937.984 = 6.945.767.424$ parâmetros.',
        'Somando embeddings e camadas (sem contar os vetores pequenos de normalização): $1.244.659.712 + 6.945.767.424 = 8.190.427.136 \\approx 8{,}19$ bilhões de parâmetros.',
      ],
      conclusion:
        'A conta bate com o "8B" do nome ($8{,}19\\text{B}$) e revela dois fatos úteis: a FFN guarda cerca de $78\\%$ dos pesos de cada camada, e os embeddings não compartilhados respondem sozinhos por cerca de $15{,}2\\%$ do modelo inteiro.',
    },
  },
  codeExample: {
    title: 'Calculadora de ficha técnica a partir do config.json',
    language: 'python',
    description:
      'A função recebe os campos de texto do config.json de um modelo denso (em modelos multimodais, como o Qwen3.8-27B, eles ficam dentro de text_config) e imprime parâmetros, tamanho dos pesos em BF16 e em 4 bits (em GB decimais, 1 GB = 10^9 bytes), além do KV Cache por token e no contexto máximo.',
    code: `# Calculadora de ficha tecnica de LLMs densos (GQA + SwiGLU)
# Convencao de unidades: 1 GB = 10^9 bytes; 1 GiB = 2^30 bytes; 1 KiB = 1024 bytes

def analisar_ficha(nome: str, cfg: dict) -> None:
    L = cfg["num_hidden_layers"]
    d = cfg["hidden_size"]
    d_ff = cfg["intermediate_size"]
    H = cfg["num_attention_heads"]
    H_kv = cfg["num_key_value_heads"]
    d_h = cfg["head_dim"]
    V = cfg["vocab_size"]
    max_ctx = cfg["max_position_embeddings"]
    k_emb = 1 if cfg.get("tie_word_embeddings", False) else 2

    # Camadas que acumulam KV Cache linear com o contexto
    layer_types = cfg.get("layer_types")
    if layer_types:
        L_kv = sum(1 for t in layer_types if t == "full_attention")
    else:
        L_kv = L

    # Contagem de parametros (sem normalizacoes, que sao pequenas)
    emb_params = k_emb * V * d
    attn_layer = d * H * d_h + 2 * d * H_kv * d_h + H * d_h * d
    ffn_layer = 3 * d * d_ff
    total_params = emb_params + L * (attn_layer + ffn_layer)

    # Pesos em GB decimais (1 GB = 10^9 bytes), sem escalas extras de quantizacao
    gb_bf16 = (total_params * 2) / 1e9
    gb_4bit = (total_params * 0.5) / 1e9

    # KV Cache em BF16 (2 bytes por numero, B = 1 usuario)
    kv_bytes_tok = 2 * L_kv * H_kv * d_h * 2
    kv_kib_tok = kv_bytes_tok / 1024
    kv_max_bytes = kv_bytes_tok * max_ctx
    kv_max_gb = kv_max_bytes / 1e9
    kv_max_gib = kv_max_bytes / (1024 ** 3)

    print(f"=== {nome} ===")
    print(f"Parametros (sem normas): {total_params:,} ({total_params / 1e9:.2f} B)")
    print(f"Pesos BF16 (1 GB=10^9B): {gb_bf16:.2f} GB | 4 bits (so pesos): {gb_4bit:.2f} GB")
    print(f"KV/token (BF16, {L_kv} cam.): {kv_bytes_tok:,} B ({kv_kib_tok:.1f} KiB)")
    print(f"KV contexto max ({max_ctx:,}): {kv_max_gb:.2f} GB ({kv_max_gib:.3f} GiB)")


# Ficha publicada do Qwen3-8B (ate dezembro de 2026)
qwen3_8b = {
    "num_hidden_layers": 36,
    "hidden_size": 4096,
    "intermediate_size": 12288,
    "num_attention_heads": 32,
    "num_key_value_heads": 8,
    "head_dim": 128,
    "vocab_size": 151936,
    "max_position_embeddings": 40960,
    "tie_word_embeddings": False,
}

# Ficha menor inventada apenas para ilustrar o calculo
modelo_exemplo = {
    "num_hidden_layers": 24,
    "hidden_size": 2048,
    "intermediate_size": 5632,
    "num_attention_heads": 16,
    "num_key_value_heads": 4,
    "head_dim": 128,
    "vocab_size": 65536,
    "max_position_embeddings": 8192,
    "tie_word_embeddings": True,
}

analisar_ficha("Qwen3-8B (ficha publicada)", qwen3_8b)
analisar_ficha("Modelo de exemplo (ficha inventada)", modelo_exemplo)`,
    expectedOutput: `=== Qwen3-8B (ficha publicada) ===
Parametros (sem normas): 8,190,427,136 (8.19 B)
Pesos BF16 (1 GB=10^9B): 16.38 GB | 4 bits (so pesos): 4.10 GB
KV/token (BF16, 36 cam.): 147,456 B (144.0 KiB)
KV contexto max (40,960): 6.04 GB (5.625 GiB)
=== Modelo de exemplo (ficha inventada) ===
Parametros (sem normas): 1,216,348,160 (1.22 B)
Pesos BF16 (1 GB=10^9B): 2.43 GB | 4 bits (so pesos): 0.61 GB
KV/token (BF16, 24 cam.): 49,152 B (48.0 KiB)
KV contexto max (8,192): 0.40 GB (0.375 GiB)`,
  },
  commonPitfalls: [
    {
      myth: 'Um modelo de pesos abertos é automaticamente código aberto completo e livre para qualquer uso comercial.',
      reality:
        'Pesos abertos raramente trazem os dados e os scripts de treino, e a licença varia de modelo para modelo. Alguns usam Apache 2.0 (como `gpt-oss`, `Gemma 4` e `Qwen4-35B-A3B` nas fichas até dezembro de 2026), enquanto outros impõem restrições contratuais próprias.',
    },
    {
      myth: 'Se os pesos em BF16 cabem na memória da GPU, o modelo já roda sem problemas no contexto máximo.',
      reality:
        'A memória da GPU divide espaço entre os pesos, as ativações temporárias e o KV Cache de todos os usuários simultâneos. No Qwen3-8B, os pesos em BF16 ocupam $16{,}38\\text{ GB}$ ($15{,}26\\text{ GiB}$), mas um único contexto cheio de $40.960$ tokens soma mais $5{,}625\\text{ GiB}$ de KV Cache.',
    },
    {
      myth: 'Qualquer chat template serve para conversar com um modelo instruct, desde que o prompt seja claro em português.',
      reality:
        'O pós-treino ensina o modelo a reagir a tokens especiais específicos de cada família. Trocar ou omitir o `chat template` oficial costuma derrubar o seguimento de instruções e gerar respostas truncadas ou repetitivas.',
    },
  ],
  miniQuiz: [
    {
      question:
        'O que significa encontrar um modelo publicado com pesos abertos (*open weights*) e licença Apache 2.0?',
      options: [
        'O laboratório liberou obrigatoriamente o conjunto de dados completo, os filtros de limpeza e o código de pré-treino.',
        'Você pode baixar e rodar os pesos sob termos permissivos, mesmo sem acesso aos dados ou à receita de treino.',
        'O modelo só pode ser acessado por API remota e a arquitetura interna fica oculta sem `config.json` público.',
        'O modelo ocupa o topo dos rankings de fronteira e utiliza obrigatoriamente uma arquitetura MoE com especialistas.',
      ],
      correctIndex: 1,
      explanation:
        'Pesos abertos com Apache 2.0 liberam baixar, rodar e modificar os parâmetros para uso comercial mantendo os avisos da licença, sem obrigar a divulgação dos dados de treino. O erro mais comum é confundir pesos abertos com código e dados abertos (primeira alternativa).',
    },
    {
      question:
        'Na ficha do Qwen3.8-27B (publicada até dezembro de 2026), há 64 camadas: 48 de `linear_attention` e 16 de `full_attention`. Qual o efeito direto dessa mistura no KV Cache em contextos longos?',
      options: [
        'Elimina completamente o KV Cache do modelo inteiro, mantendo a memória constante nas 64 camadas em qualquer tamanho de texto.',
        'Obriga o servidor a duplicar as matrizes de chaves nas 48 camadas lineares para compensar a falta de atenção completa.',
        'Apenas as 16 camadas `full_attention` crescem o KV Cache com o texto, reduzindo essa parcela a $1/4$.',
        'Reduz o total de pesos carregados da FFN para um quarto do tamanho original quando o prompt passa de 40.960 tokens.',
      ],
      correctIndex: 2,
      explanation:
        'Camadas de atenção linear mantêm um estado de tamanho fixo, enquanto apenas as 16 camadas de atenção completa acumulam KV Cache proporcional ao comprimento da sequência ($16/64 = 1/4$). A primeira alternativa erra por achar que o KV Cache desaparece totalmente.',
    },
    {
      question:
        'Você baixou um modelo `instruct` de pesos abertos e enviou perguntas em texto corrido sem aplicar o *chat template* do tokenizador. O que costuma acontecer?',
      options: [
        'As respostas pioram bastante, pois o modelo não recebe os tokens especiais de turno que aprendeu no pós-treino.',
        'O carregamento dos pesos falha na GPU porque `max_position_embeddings` exige marcações de conversa desde o início.',
        'O servidor converte o checkpoint automaticamente para a versão `base` e desativa as projeções de saída da atenção.',
        'A geração fica duas vezes mais lenta porque o tokenizador passa a duplicar todos os índices do vocabulário sem o molde.',
      ],
      correctIndex: 0,
      explanation:
        'Modelos `instruct` foram ajustados para responder quando veem os delimitadores exatos de sistema, usuário e assistente do seu `chat template`; sem eles, o comportamento degrada sem disparar erro de execução. A segunda alternativa falha porque o carregamento na GPU não valida formatação de chat.',
    },
  ],
  exercises: [
    {
      prompt:
        'Usando a ficha publicada do Qwen3.8-27B (até dezembro de 2026): $64$ camadas ($48$ `linear_attention` e $16$ `full_attention`), $H_{kv} = 4$, $d_h = 256$ e contexto máximo $S = 262.144$. Calcule, em BF16 ($b = 2$ bytes) para $B = 1$ usuário, o KV Cache das camadas `full_attention` por token (em KiB, com $1\\text{ KiB} = 1.024$ bytes) e no contexto máximo (em GiB, com $1\\text{ GiB} = 2^{30}$ bytes). Compare com o que gastaria se todas as $64$ camadas fossem `full_attention`.',
      hint: 'Aplique $\\text{Mem}_{\\text{KV}} = 2 \\cdot B \\cdot S \\cdot L_{\\text{full}} \\cdot H_{kv} \\cdot d_h \\cdot b$ usando apenas as $16$ camadas de atenção completa e depois repita com $64$.',
      solution:
        'Com $L_{\\text{full}} = 16$, $H_{kv} = 4$, $d_h = 256$ e $b = 2$ bytes, cada token gasta $2 \\times 16 \\times 4 \\times 256 \\times 2 = 65.536$ bytes, ou $65.536 / 1.024 = 64\\text{ KiB/token}$. No contexto máximo de $262.144 = 2^{18}$ tokens, o KV Cache chega a $2^{18} \\times 65.536 = 2^{18} \\times 2^{16} = 2^{34}$ bytes $= 16{,}0\\text{ GiB}$ (usando $1\\text{ GiB} = 2^{30}$ bytes, o que equivale a cerca de $17{,}18\\text{ GB}$ em base decimal $10^9$). Se todas as $64$ camadas fossem `full_attention`, o custo por token quadruplicaria para $256\\text{ KiB/token}$ e o contexto máximo saltaria para $64{,}0\\text{ GiB}$ ($\\approx 68{,}72\\text{ GB}$).',
    },
    {
      prompt:
        'Considere um modelo de exemplo (ficha inventada) denso com GQA e SwiGLU: $L = 28$, $d = 3.072$, $d_{\\text{ff}} = 8.192$, $H = 24$, $H_{kv} = 8$, $d_h = 128$, $V = 100.000$ e `tie_word_embeddings` igual a `true`. (a) Calcule o total de parâmetros (sem normalizações) e o tamanho dos pesos em BF16 e em 4 bits (só pesos) em GB decimais ($1\\text{ GB} = 10^9$ bytes). (b) Cite dois itens fora do `config.json` que você ainda precisa conferir antes de colocar o modelo em produção.',
      hint: 'Como `tie_word_embeddings` é `true`, multiplique $V \\cdot d$ por $1$, não por $2$. Depois some $28$ camadas de atenção e SwiGLU.',
      solution:
        '(a) Embeddings compartilhados ($k_{\\text{emb}} = 1$): $100.000 \\times 3.072 = 307.200.000$. Atenção por camada: $W_Q$ tem $3.072 \\times 24 \\times 128 = 9.437.184$, $W_K + W_V$ somam $2 \\times 3.072 \\times 8 \\times 128 = 6.291.456$ e $W_O$ tem $9.437.184$, dando $25.165.824$ por camada. FFN SwiGLU por camada: $3 \\times 3.072 \\times 8.192 = 75.497.472$. Cada camada soma $25.165.824 + 75.497.472 = 100.663.296$; em $28$ camadas são $2.818.572.288$. Somando os embeddings, chegamos a $3.125.772.288 \\approx 3{,}13$ bilhões de parâmetros. Em GB decimais ($1\\text{ GB} = 10^9$ bytes), os pesos ocupam $6{,}25\\text{ GB}$ em BF16 ($\\approx 5{,}82\\text{ GiB}$) e $1{,}56\\text{ GB}$ em 4 bits considerando só os pesos ($\\approx 1{,}46\\text{ GiB}$). (b) Fora do `config.json`, é preciso conferir a licença de uso comercial, se a variante é `base`, `instruct` ou de raciocínio, o `chat template` do tokenizador e os parâmetros de amostragem recomendados pelo autor.',
    },
  ],
  references: [
    {
      title: 'Qwen3-8B config.json no Hugging Face',
      url: 'https://huggingface.co/Qwen/Qwen3-8B/blob/main/config.json',
      kind: 'docs',
    },
    {
      title: 'openai/gpt-oss-20b no Hugging Face',
      url: 'https://huggingface.co/openai/gpt-oss-20b',
      kind: 'docs',
    },
    {
      title: 'DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence (arXiv 2606.19348)',
      url: 'https://arxiv.org/abs/2606.19348',
      kind: 'paper',
    },
    {
      title: 'mHC: Hyper-Connections restritas (arXiv 2512.24880)',
      url: 'https://arxiv.org/abs/2512.24880',
      kind: 'paper',
    },
    {
      title: 'The Big LLM Architecture Comparison (Sebastian Raschka)',
      url: 'https://magazine.sebastianraschka.com/p/the-big-llm-architecture-comparison',
      kind: 'artigo',
    },
  ],
};
