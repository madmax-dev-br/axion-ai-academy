import type { Lesson } from '../types/course';

export const aulaContexto: Lesson = {
  id: 'w8-l7',
  weekId: 8,
  number: '8.7',
  title: 'Janela de contexto longa sem estourar a memória',
  tagline:
    'Dimensione o KV Cache em textos longos, avalie a janela útil e escolha técnicas para fazer o contexto caber.',
  durationMin: 55,
  intuition: {
    hook: 'Você cola um contrato de cem páginas num assistente que anuncia um milhão de tokens de contexto e faz uma pergunta direta sobre um prazo no meio do arquivo. O modelo aceita tudo sem reclamar, mas erra a data ou devolve uma resposta genérica. Quando você tenta servir um modelo de pesos abertos com janela parecida na própria GPU, a placa estoura a memória antes de acabar de ler o texto. Caber na ficha técnica e funcionar bem na prática são problemas diferentes.',
    analogyTitle: 'Uma mesa de trabalho com limite de espaço',
    analogyBody:
      'A janela de contexto funciona como a mesa onde você espalha papéis para resolver um processo. Tudo precisa caber sobre ela ao mesmo tempo: as regras, o histórico da conversa, os anexos e a folha em que você escreve a resposta. Quando a mesa enche de pilhas de papel, achar uma nota perdida no meio fica mais difícil e cresce o risco de confundir datas parecidas; ao fim da chamada, a mesa é limpa por completo.',
    keyTakeaways: [
      'A janela de contexto soma tudo o que o modelo lê e escreve numa única chamada (regras, ferramentas, histórico, documentos, raciocínio e resposta), com limites separados para entrada e saída, e não cria memória entre conversas.',
      'O tamanho anunciado costuma superar o tamanho útil: estudos como Context Rot e RULER mostram queda irregular de desempenho conforme a entrada cresce, mesmo em tarefas simples.',
      'Em contextos longos, o KV Cache pode ocupar mais memória que os pesos; técnicas como GQA, MLA, janela deslizante, quantização assimétrica do KV, offload, PagedAttention, cache de prefixo e Ring Attention atacam gargalos diferentes.',
      'Estender a janela exige ajustar a codificação de posição (como no YaRN) e, em geral, treinar em textos longos; ainda assim, RAG, resumos e divisão em partes muitas vezes custam menos e acertam mais.',
    ],
  },
  sections: [
    {
      title: 'O que entra na janela de contexto',
      body: `Tudo o que um modelo de linguagem lê e escreve durante uma única chamada divide o mesmo orçamento de tokens, chamado de **janela de contexto** (*context window*). Entram nessa conta as instruções do sistema, as definições de ferramentas disponíveis, o histórico da conversa, os documentos anexados, os resultados devolvidos pelas ferramentas, os tokens internos de raciocínio e a própria resposta final.

Muita gente confunde janela de contexto com memória entre conversas. O modelo em si não guarda nada de uma chamada para a outra. Quando um aplicativo de chat parece lembrar o seu nome ou uma conversa da semana passada, um programa fora do modelo salvou esse resumo num banco de dados e o colou de novo no texto enviado na chamada seguinte.

Na ficha publicada até dezembro de 2026, vários modelos anunciam janelas de $1$ milhão de tokens, espaço suficiente para juntar vários manuais extensos ou um repositório de código inteiro numa só chamada. Convém separar o que é público do que não é: em modelos fechados de grandes laboratórios, como as famílias GPT, Claude e Gemini, o número de parâmetros e a arquitetura interna não são divulgados; conhecemos os limites publicados na documentação e o comportamento observado em testes.

Também é fácil misturar dois tetos que ficam separados na configuração do modelo. O limite de entrada define quantos tokens você pode enviar; o **limite de saída** (*max output tokens*) limita quantos tokens o modelo pode gerar numa única resposta e costuma ser bem menor que a janela total. Em modelos que geram passos internos de raciocínio antes da resposta visível, esses tokens de pensamento também consomem o limite de saída e entram na cobrança.`,
      callout: {
        type: 'tip',
        title: 'Cada turno da conversa reenvia o histórico',
        content:
          'Como o modelo não mantém estado próprio entre chamadas, a décima mensagem de um chat reenvia todas as nove anteriores junto com as respostas. Por isso conversas compridas ficam mais lentas e caras se você não resumir turnos antigos ou aproveitar cache de prefixo.',
      },
    },
    {
      title: 'Tamanho anunciado contra tamanho útil',
      body: `Aceitar $1$ milhão de tokens sem retornar erro não significa manter a mesma qualidade ao longo de todo esse espaço. Pesquisadores e engenheiros chamam essa perda gradual de **context rot** (deterioração de contexto): conforme a entrada cresce, o modelo passa a errar tarefas que resolvia com facilidade em textos curtos.

Um estudo publicado pela Chroma em julho de 2025 testou $18$ modelos de linguagem em entradas cada vez maiores e mostrou que o desempenho cai de forma irregular com o aumento do contexto, mesmo em tarefas simples de busca, repetição e comparação. Inserir trechos parecidos com a resposta certa, funcionando como distratores, acentua a queda. A posição da pista também pode pesar. Outro estudo, *Lost in the Middle* (Liu et al., 2023), viu detalhes no meio do texto se perderem mais do que os do começo ou do fim; retomaremos esse trabalho na Aula 13.1. O efeito depende da tarefa e do modelo: no teste de agulha da Chroma, a posição não fez diferença notável.

Durante algum tempo, muitos lançamentos exibiram gráficos verdes no teste da agulha no palheiro (**Needle in a Haystack**), que esconde uma frase isolada dentro de um texto enorme e pede ao modelo para recuperá-la. O problema é que esse teste mede busca literal e ficou fácil demais. Para cobrar uso real da janela, o conjunto **RULER** (arXiv 2404.06654) reúne tarefas mais variadas, como buscar várias agulhas ao mesmo tempo, rastrear variáveis que mudam de valor e agregar informações espalhadas pelo documento. Sob essas provas, o tamanho útil de vários modelos fica bem abaixo do número anunciado.

Os próprios relatórios técnicos recentes deixam essa diferença clara. No relatório do DeepSeek-V4-Pro, por exemplo, o desempenho no modo de raciocínio máximo no teste MRCR com $8$ agulhas, que esconde vários pedidos parecidos numa conversa longa e cobra a resposta de um deles, fica acima de $0{,}82$ até $256$ mil tokens, mas cai para $0{,}59$ quando o contexto alcança $1$ milhão de tokens. O dado ilustra o conceito que vale para qualquer família de modelos: quanto mais cruzamento de informações a tarefa pede, antes a qualidade começa a ceder.

Por isso, não decida a arquitetura olhando só o catálogo. Monte um teste pequeno com os documentos do seu trabalho, como contratos, prontuários ou registros de atendimento, coloque respostas conhecidas no início, no meio e no fim, e meça a taxa de acerto em tamanhos crescentes de entrada. Você descobre em poucos minutos até onde aquele modelo permanece confiável no seu caso.`,
      callout: {
        type: 'warning',
        title: 'Busca literal esconde falhas de raciocínio',
        content:
          'Um modelo pode acertar quase todas as perguntas de uma única agulha escondida em centenas de milhares de tokens e ainda assim misturar duas cláusulas parecidas de um contrato quando precisa comparar datas ou valores.',
      },
    },
    {
      title: 'Fazer o KV Cache caber na memória',
      body: `Como vimos na Aula 8.3, durante a geração token a token o servidor guarda na memória de vídeo (VRAM) as chaves $K$ e os valores $V$ de todos os tokens anteriores no KV Cache, cujo tamanho cresce linearmente com o contexto $S$, o lote $B$ e o número de camadas $L$. Em janelas de centenas de milhares de tokens, esse cache pode ultrapassar o espaço ocupado pelos próprios pesos do modelo, sobretudo em modelos densos pequenos ou com vários usuários ao mesmo tempo. Em vez de decorar técnicas soltas, ajuda mapear cada problema de memória à solução correspondente.

Quando o gargalo está nos bytes gastos por cada token, a saída mora na arquitetura de atenção. A atenção agrupada (GQA, vista nas Aulas 7.3 e 8.3) reduz as cabeças de chave e valor compartilhando-as entre grupos de consultas. Já a atenção latente (MLA, vista na Semana 7) comprime $K$ e $V$ num vetor latente menor antes de gravar no cache. Quando o excesso vem da quantidade de tokens guardados, entram a atenção em janela deslizante (que mantém atenção completa só sobre os tokens mais recentes, vista na Aula 7.5) e métodos de compressão de KV que descartam ou resumem tokens menos consultados.

Quando os números em si ocupam espaço demais (dois bytes cada em BF16), recorremos à **quantização do KV Cache**, reduzindo cada valor para $8$, $4$ ou até $2$ bits. Só que $K$ e $V$ têm distribuições diferentes. O método **KIVI** (arXiv 2402.02750) mostrou que nas chaves $K$ alguns canais específicos mantêm valores muito grandes ao longo de toda a sequência, enquanto nos valores $V$ não existe esse padrão fixo por canal. Por isso, o KIVI aplica quantização assimétrica em $2$ bits de jeitos distintos: quantiza $K$ por canal (isolando os canais extremos sem estragar os demais) e quantiza $V$ por token (permitindo comprimir cada token novo assim que chega).

Se mesmo comprimido o cache não cabe na VRAM da placa, o servidor pode fazer **offload**, descarregando partes do KV Cache ou dos pesos para a memória RAM do computador ou para o SSD, ideia organizada no **FlexGen** (arXiv 2303.06865). O custo aparece no relógio: mover dados pelo barramento PCIe ou pelo disco tem banda bem menor do que a memória interna da GPU, então o offload funciona melhor em tarefas em lote do que em conversas ao vivo.

Outros três gargalos têm respostas próprias. Para acabar com o espaço reservado à toa antes de saber o tamanho final da resposta, o PagedAttention (visto na Aula 8.3) aloca o cache em páginas fixas sob demanda. Para evitar recalcular e duplicar instruções repetidas em vários pedidos, o **cache de prefixo** (*Prefix Caching*, que aprofundaremos na Aula 13.1) compartilha as mesmas páginas iniciais de KV. Por fim, quando um documento único estoura a memória de uma GPU inteira, o **Ring Attention** (arXiv 2310.01889) divide a sequência entre várias GPUs ligadas em anel: cada placa calcula a atenção sobre sua fatia enquanto troca blocos de $K$ e $V$ com a vizinha em paralelo.`,
      callout: {
        type: 'math',
        title: 'Por que uma escala única estraga canais normais',
        content:
          'Se 127 canais vivem entre $-1$ e $1$, mas 1 canal chega a $20$, uma escala única em 4 bits precisa cobrir todo o intervalo até $20$ com apenas 16 degraus. Os 127 canais normais acabam esmagados em um ou dois níveis, perdendo quase toda a informação.',
      },
    },
    {
      title: 'Como ampliar o contexto e quando evitar janela enorme',
      body: `Quem abre o arquivo de configuração de um modelo aberto com RoPE (visto na Aula 7.2) às vezes tenta um atalho: alterar ` + '`max_position_embeddings`' + ` de um limite menor para um muito maior e rodar direto. O programa aceita o texto, mas a saída degrada depressa. O modelo só aprendeu a lidar com ângulos de rotação até o comprimento visto no treino; além desse ponto, as combinações de fase das frequências do RoPE caem em regiões inéditas e os produtos escalares da atenção perdem calibração.

Para ampliar o contexto de verdade, os laboratórios combinam extensão de posição com treino em etapas em documentos cada vez mais longos. Métodos como o YaRN (Peng et al., 2023, introduzido na Aula 7.2) ajustam cada faixa de frequência do RoPE de forma diferente, preservando as rotações rápidas que marcam vizinhos próximos e desacelerando as lentas para cobrir distâncias maiores sem sobreposição ambígua. Treinar primeiro em sequências curtas e fazer o ajuste longo só nas etapas finais economiza muito cálculo, pois a atenção padrão cresce de forma quadrática com o tamanho da entrada.

Mesmo com modelos capazes de ler centenas de milhares de tokens, mandar tudo numa janela gigante nem sempre é a melhor escolha de engenharia. Quando você tem um acervo grande de documentos, como normas internas, chamados antigos ou arquivos de clientes, três alternativas costumam sair mais baratas e confiáveis: buscar só os trechos pertinentes com RAG (Semana 12 e Aula 13.2), manter resumos progressivos da conversa em vez de reenviar tudo palavra por palavra, ou dividir um documento enorme em partes processadas separadamente e consolidadas no fim.

A diferença aparece na fatura e no tempo de espera. Entradas imensas alongam o prefill (tempo até o primeiro token), aumentam a memória ocupada por pedido no servidor e cobram por cada token lido, mesmo quando quase nada daquele texto ajuda a responder. A janela longa compensa de verdade quando a pergunta exige enxergar o documento inteiro ao mesmo tempo, como achar contradições entre o primeiro e o último capítulo de um contrato, ou quando o mesmo prefixo grande fica estável em cache durante muitas consultas seguidas.`,
      callout: {
        type: 'tip',
        title: 'RAG e contexto longo trabalham juntos',
        content:
          'Em vez de escolher entre recortes minúsculos de duas linhas ou despejar cem arquivos de uma vez, você pode usar busca para selecionar apenas os documentos certos e enviar seções completas ao modelo, preservando o fio do texto sem pagar pelo acervo inteiro.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Limite de tokens no KV Cache e quantização assimétrica',
    formulaLatex:
      'B_{\\text{tok}} = 2 L H_{kv} d_h b, \\qquad T_{\\max} = \\left\\lfloor \\frac{M_{\\text{livre}}}{B_{\\text{tok}}} \\right\\rfloor, \\qquad q = \\text{clip}\\!\\left(\\text{round}\\!\\left(\\frac{x - z}{s}\\right), \\; 0, \\; 2^k - 1\\right)',
    explanation:
      'A primeira equação conta quantos bytes um único token ocupa no KV Cache somando $K$ e $V$ em todas as camadas. A segunda divide a VRAM livre por esse gasto para achar o teto físico de tokens simultâneos. A terceira mostra a quantização inteira assimétrica de $k$ bits usada para encolher $b$, com escala $s = (x_{\\max} - x_{\\min})/(2^k - 1)$ e deslocamento $z = x_{\\min}$, reconstruindo $\\hat{x} = q \\cdot s + z$.',
    symbolGlossary: [
      {
        symbol: 'B_{\\text{tok}}',
        meaning: 'Bytes ocupados no KV Cache por um token em todas as camadas',
        intuition: 'É o aluguel de memória cobrado por cada token novo mantido na conversa.',
      },
      {
        symbol: 'T_{\\max}',
        meaning: 'Número máximo de tokens simultâneos que cabem no KV Cache',
        intuition: 'Soma de todos os prompts e respostas ativos ao mesmo tempo na GPU.',
      },
      {
        symbol: 'M_{\\text{livre}}',
        meaning: 'VRAM livre para o cache ($M_{\\text{GPU}} - M_{\\text{pesos}} - M_{\\text{reserva}}$), em bytes',
        intuition: 'Espaço que sobra depois de carregar os pesos e separar a folga de execução.',
      },
      {
        symbol: 'L, \\; H_{kv}, \\; d_h',
        meaning: 'Camadas do modelo, cabeças de KV (GQA) e dimensão de cada cabeça',
        intuition: 'Define quantos números de $K$ e $V$ existem por token em toda a rede.',
      },
      {
        symbol: 'b',
        meaning: 'Bytes por elemento no KV Cache ($2$ em BF16/FP16, $1$ em 8 bits, $0{,}5$ em 4 bits)',
        intuition: 'Baixar $b$ multiplica quase na mesma razão quantos tokens cabem na mesma placa.',
      },
      {
        symbol: 'k',
        meaning: 'Quantidade de bits da quantização inteira ($8$, $4$ ou $2$)',
        intuition: 'Com $k$ bits temos $2^k$ degraus inteiros entre o menor e o maior valor do bloco.',
      },
      {
        symbol: 's, \\; z',
        meaning: 'Escala $s = (x_{\\max} - x_{\\min})/(2^k - 1)$ e ponto mínimo $z = x_{\\min}$',
        intuition: 'Ajustam a régua de $2^k$ níveis à faixa real dos dados, sem desperdiçar degraus quando os valores são assimétricos.',
      },
    ],
    workedExample: {
      title: 'Quantos tokens do Qwen3-8B cabem numa GPU de 24 GiB',
      steps: [
        'Usamos a convenção binária $1\\text{ KiB} = 2^{10} = 1.024$ bytes e $1\\text{ GiB} = 2^{30} = 1.073.741.824$ bytes. Pela ficha publicada do Qwen3-8B (até dezembro de 2026), temos $L = 36$ camadas, $H_{kv} = 8$ cabeças de KV e dimensão $d_h = 128$.',
        'Com o KV Cache em BF16 ($b = 2$ bytes por número), cada token consome $B_{\\text{tok}} = 2 \\times 36 \\times 8 \\times 128 \\times 2 = 147.456$ bytes. Dividindo por $1.024$, isso dá exatamente $144\\text{ KiB}$ por token.',
        'Numa GPU de $24\\text{ GiB}$, se os pesos quantizados em $4$ bits ocuparem $5\\text{ GiB}$ e separarmos $1\\text{ GiB}$ de reserva para ativações e buffers, restam $M_{\\text{livre}} = 24 - 5 - 1 = 18\\text{ GiB} = 18 \\times 2^{30} = 19.327.352.832$ bytes.',
        'Dividindo a memória livre pelo custo por token, obtemos $T_{\\max} = \\frac{18 \\times 2^{30}}{147.456} = \\frac{19.327.352.832}{147.456} = 131.072$ tokens exatos.',
        'Se quantizarmos o KV Cache para $8$ bits ($b = 1$ byte, desprezando o pequeno custo extra das escalas), o gasto cai pela metade para $B_{\\text{tok}} = 73.728$ bytes ($72\\text{ KiB}$), e o teto físico dobra para $T_{\\max} = \\frac{18 \\times 2^{30}}{73.728} = 262.144$ tokens.',
      ],
      conclusion:
        'A placa de $24\\text{ GiB}$ comportaria $131.072$ tokens em BF16 e $262.144$ em $8$ bits (antes de contar escalas), mas memória física não basta sozinha: o modelo ainda respeita o limite de contexto para o qual foi configurado e treinado, que pode ser menor que o teto da GPU.',
    },
  },
  codeExample: {
    title: 'Quantização assimétrica de KV por canal e por tensor',
    language: 'python',
    description:
      'Simula um tensor de chaves K em BF16 com um canal de valores extremos e compara quantização assimétrica de 4 bits por tensor contra por canal, medindo erro relativo médio e economia real de memória com escalas.',
    code: `import numpy as np

# Semente fixa para reproduzir exatamente os mesmos numeros
rng = np.random.default_rng(42)

n_tokens = 256
d_head = 128
bits = 4
q_max = (1 << bits) - 1  # maior codigo: 16 niveis (0..15) em 4 bits

# Tensor de chaves K simulado: 127 canais normais e 1 canal com valores grandes
K = rng.normal(0.0, 0.5, size=(n_tokens, d_head))
K[:, 7] = rng.normal(24.0, 2.0, size=n_tokens)  # canal outlier deslocado


def quant_assimetrica(x, axis=None):
    x_min = np.min(x, axis=axis, keepdims=True)
    x_max = np.max(x, axis=axis, keepdims=True)
    faixa = x_max - x_min
    escala = np.where(faixa > 0, faixa / q_max, 1.0)
    q = np.clip(np.round((x - x_min) / escala), 0, q_max).astype(np.uint8)
    x_hat = q * escala + x_min
    return x_hat, escala.size, x_min.size


def erro_medio_relativo(orig, rec):
    # Erro relativo L2 medio por token (linha)
    norma_erro = np.linalg.norm(orig - rec, axis=1)
    norma_orig = np.linalg.norm(orig, axis=1)
    return float(np.mean(norma_erro / norma_orig))


K_tensor, n_esc_t, n_z_t = quant_assimetrica(K, axis=None)
K_canal, n_esc_c, n_z_c = quant_assimetrica(K, axis=0)

# Mascara para inspecionar tambem os 127 canais normais sem o outlier
normais = np.ones(d_head, dtype=bool)
normais[7] = False

err_t_total = erro_medio_relativo(K, K_tensor)
err_c_total = erro_medio_relativo(K, K_canal)
err_t_norm = erro_medio_relativo(K[:, normais], K_tensor[:, normais])
err_c_norm = erro_medio_relativo(K[:, normais], K_canal[:, normais])

# Contagem de memoria em bytes (original em BF16 = 2 bytes; escalas/z em BF16)
bytes_bf16 = n_tokens * d_head * 2
bytes_q4 = (n_tokens * d_head * bits) // 8
bytes_tensor = bytes_q4 + (n_esc_t + n_z_t) * 2
bytes_canal = bytes_q4 + (n_esc_c + n_z_c) * 2

econ_tensor = 100.0 * (1.0 - bytes_tensor / bytes_bf16)
econ_canal = 100.0 * (1.0 - bytes_canal / bytes_bf16)

print(f"Original BF16 : {bytes_bf16} bytes ({bytes_bf16 / 1024:.1f} KiB)")
print(f"Por tensor 4b : erro rel. medio = {err_t_total * 100:.2f}% (canais normais: {err_t_norm * 100:.2f}%)")
print(f"                memoria = {bytes_tensor} bytes | economia = {econ_tensor:.2f}%")
print(f"Por canal  4b : erro rel. medio = {err_c_total * 100:.2f}% (canais normais: {err_c_norm * 100:.2f}%)")
print(f"                memoria = {bytes_canal} bytes | economia = {econ_canal:.2f}%")`,
    expectedOutput: `Original BF16 : 65536 bytes (64.0 KiB)
Por tensor 4b : erro rel. medio = 22.17% (canais normais: 95.41%)
                memoria = 16388 bytes | economia = 74.99%
Por canal  4b : erro rel. medio = 2.65% (canais normais: 10.87%)
                memoria = 16896 bytes | economia = 74.22%`,
  },
  commonPitfalls: [
    {
      myth: 'Se um modelo anuncia 1 milhão de tokens de contexto, ele aproveita todo esse espaço com a mesma qualidade.',
      reality:
        'O número da ficha técnica indica o máximo que a interface aceita, não o tamanho útil. Estudos como Context Rot e RULER mostram queda irregular de desempenho conforme a entrada cresce, principalmente com distratores e em tarefas que exigem juntar vários fatos.',
    },
    {
      myth: 'Aumentar max_position_embeddings no arquivo de configuração basta para estender o contexto de um modelo aberto.',
      reality:
        'Sem ajustar também as frequências de posição (como no YaRN), o modelo recebe ângulos de RoPE inéditos e a qualidade cai além do comprimento de treino. Alguns modelos aceitam o YaRN só na configuração, como o Qwen3-8B, validado pelos autores até $131.072$ tokens; fora desses casos, espere precisar de treino em textos longos.',
    },
    {
      myth: 'Janelas de 1 milhão de tokens tornaram o RAG e os resumos obsoletos.',
      reality:
        'Enviar acervos inteiros em toda chamada sobe o custo de entrada, aumenta a latência do prefill e agrava a deterioração de contexto. Filtrar trechos relevantes com RAG ou dividir o trabalho costuma custar menos e errar menos.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Um modelo tem $L = 32$ camadas, $H_{kv} = 8$ cabeças de KV e $d_h = 128$, com KV Cache em BF16 ($b = 2$ bytes). Quantos tokens cabem em $8\\text{ GiB}$ livres ($1\\text{ GiB} = 2^{30}$ bytes)?',
      options: [
        '$131.072$ tokens, porque cada camada guarda chaves $K$ e valores $V$ juntos num único vetor de $128$ posições.',
        '$65.536$ tokens, pois cada token consome $128\\text{ KiB}$ somando $K$ e $V$ nas $32$ camadas.',
        '$32.768$ tokens, já que o cálculo multiplica o gasto mais uma vez para armazenar também as consultas $Q$.',
        '$262.144$ tokens, porque pesos quantizados em $4$ bits reduzem automaticamente o KV Cache para meio byte.',
      ],
      correctIndex: 1,
      explanation:
        'Cada token gasta $2 \\times 32 \\times 8 \\times 128 \\times 2 = 131.072$ bytes ($128\\text{ KiB}$). Dividindo $8 \\times 2^{30}$ bytes por $131.072$ bytes, obtemos exatamente $65.536$ tokens. O erro mais comum é esquecer o fator $2$ de $K$ e $V$ (ou o $b = 2$ do BF16) e achar $131.072$; já as consultas $Q$ não ficam guardadas no cache.',
    },
    {
      question:
        'Por que o KIVI quantiza as chaves $K$ por canal e os valores $V$ por token em vez de usar uma escala única no tensor inteiro?',
      options: [
        'Porque os vetores $K$ têm o dobro de dimensões de $V$ e exigem uma escala separada para cada metade.',
        'Porque quantizar $V$ por canal deixa de funcionar quando a arquitetura adota Grouped-Query Attention.',
        'Porque o tensor inteiro obriga a salvar escalas em FP32, enquanto o KIVI elimina completamente as escalas.',
        'Porque $K$ concentra extremos em canais fixos, enquanto $V$ não tem esse padrão e entra token a token.',
      ],
      correctIndex: 3,
      explanation:
        'Nas chaves $K$, poucos canais mantêm valores muito grandes em todos os tokens, então quantizar por canal isola esses extremos sem esmagar os canais normais; já em $V$ não há canais fixos extremos e quantizar por token permite comprimir cada token novo na hora. Um erro comum é achar que o KIVI dispensa escalas ou que $K$ e $V$ têm tamanhos diferentes.',
    },
    {
      question:
        'Qual limitação do teste tradicional da agulha no palheiro motivou avaliações mais completas como o RULER?',
      options: [
        'Ele mede busca literal de uma frase isolada, que continua fácil mesmo quando tarefas variadas já falham.',
        'Ele testa somente modelos fechados de grandes laboratórios e não roda em modelos abertos com atenção GQA.',
        'Ele avalia apenas o limite máximo de tokens de saída e ignora o tamanho da entrada enviada no prompt.',
        'Ele exige descarregar o KV Cache para o SSD com offload, o que impede medir a qualidade real em GPU.',
      ],
      correctIndex: 0,
      explanation:
        'A agulha no palheiro checa se o modelo encontra uma frase isolada fora de contexto, o que é fácil demais e gera gráficos enganosos; o RULER cobra múltiplas agulhas, rastreamento de variáveis e agregação, mostrando a queda real da janela útil. Um erro comum é achar que o teste mede só a saída; ele testa entradas longas, mas com uma tarefa rasa.',
    },
  ],
  references: [
    {
      title: 'DeepSeek-V4: contexto de 1 milhão de tokens e teste MRCR (Hugging Face, abril de 2026)',
      url: 'https://huggingface.co/blog/deepseekv4',
      kind: 'artigo',
    },
    {
      title: 'Context Rot: degradação de desempenho em contextos longos (Chroma, julho de 2025)',
      url: 'https://research.trychroma.com/context-rot',
      kind: 'artigo',
    },
    {
      title: 'RULER: avaliação de tamanho útil de contexto (arXiv 2404.06654)',
      url: 'https://arxiv.org/abs/2404.06654',
      kind: 'paper',
    },
    {
      title: 'KIVI: quantização assimétrica em 2 bits para KV Cache (arXiv 2402.02750)',
      url: 'https://arxiv.org/abs/2402.02750',
      kind: 'paper',
    },
    {
      title: 'FlexGen: inferência de LLMs com offload para RAM e disco (arXiv 2303.06865)',
      url: 'https://arxiv.org/abs/2303.06865',
      kind: 'paper',
    },
    {
      title: 'Ring Attention: atenção em anel distribuída entre GPUs (arXiv 2310.01889)',
      url: 'https://arxiv.org/abs/2310.01889',
      kind: 'paper',
    },
    {
      title: 'YaRN: Efficient Context Window Extension of Large Language Models (Peng et al., 2023)',
      url: 'https://arxiv.org/abs/2309.00071',
      kind: 'paper',
    },
    {
      title: 'Documentação sobre janelas de contexto (Claude)',
      url: 'https://platform.claude.com/docs/en/build-with-claude/context-windows',
      kind: 'docs',
    },
  ],
  exercises: [
    {
      prompt:
        'No mesmo cenário do exemplo resolvido (Qwen3-8B com $L = 36$, $H_{kv} = 8$, $d_h = 128$ e $18\\text{ GiB}$ livres para o KV Cache, com $1\\text{ GiB} = 2^{30}$ bytes), quantos tokens cabem por usuário se o servidor atender $B = 8$ pessoas simultâneas com KV em BF16 ($b = 2$ bytes)? E se o KV Cache descer para $4$ bits ($b = 0{,}5$ byte, desprezando os metadados de escala)?',
      hint: 'Use a capacidade total já calculada em BF16 ($131.072$ tokens) dividida por $B = 8$, e depois repita a conta reduzindo $B_{\\text{tok}}$ por um fator de $4$.',
      solution:
        'Em BF16 ($b = 2$), cada token ocupa $2 \\times 36 \\times 8 \\times 128 \\times 2 = 147.456$ bytes ($144\\text{ KiB}$), totalizando $\\frac{18 \\times 2^{30}}{147.456} = 131.072$ tokens no servidor. Dividindo igualmente entre $B = 8$ usuários, cabem $\\frac{131.072}{8} = 16.384$ tokens por pessoa. Em $4$ bits ($b = 0{,}5$, sem contar os metadados de escala), cada token cai para $36.864$ bytes ($36\\text{ KiB}$), elevando o total para $\\frac{18 \\times 2^{30}}{36.864} = 524.288$ tokens, ou $\\frac{524.288}{8} = 65.536$ tokens por pessoa. Na prática, as escalas de quantização reduzem um pouco esse número, e o modelo impõe outro teto: o `config.json` do Qwen3-8B traz `max_position_embeddings` de $40.960$. Sem configurar a extensão com YaRN, cada pessoa para nesse limite, mesmo com memória para $65.536$ tokens.',
    },
    {
      prompt:
        'Uma empresa quer responder perguntas jurídicas sobre um acervo de $500$ contratos em PDF que recebe alterações toda semana. Alguém propõe concatenar todos os PDFs num único prompt para aproveitar um modelo que anuncia $1$ milhão de tokens. Aponte três problemas práticos dessa abordagem e proponha uma alternativa melhor.',
      hint: 'Considere a deterioração de contexto com documentos parecidos, o custo e a latência do prefill, a quebra do cache de prefixo quando um arquivo muda e o papel do RAG.',
      solution:
        'Primeiro, qualidade: juntar centenas de contratos parecidos enche a janela de distratores e acentua o context rot, facilitando misturar prazos ou valores de contratos diferentes. Segundo, custo e latência: cada pergunta paga um prefill gigante, a menos que chegue antes de o cache de prefixo expirar, e alterar um contrato no meio obriga a gravar de novo tudo o que vem depois dele. Terceiro, escala: o acervo cresce com o tempo e logo ultrapassa a janela útil ou o teto do modelo. Uma alternativa melhor é indexar os contratos num sistema de RAG com metadados (cliente, versão e vigência), recuperar apenas os poucos contratos ou seções ligados à pergunta e reservar a janela longa para análises que precisem cruzar um contrato inteiro de uma vez, validando a taxa de acerto num conjunto próprio de testes.',
    },
  ],
};
