import type { Lesson } from '../types/course';

export const aulaMoe: Lesson = {
  id: 'w7-l6',
  weekId: 7,
  number: '7.6',
  title: 'Mixture of Experts por dentro',
  tagline:
    'Calcule a velocidade e a memória de um MoE, equilibre o roteador sem perda auxiliar e avalie como servir ou rodar esse modelo em casa.',
  durationMin: 55,
  intuition: {
    hook: 'Um modelo tem 21 bilhões de parâmetros, ocupa cerca de 10,5 GB na memória em 4 bits e, no limite teórico, pode gerar texto quase seis vezes mais rápido do que um modelo comum do mesmo tamanho. O truque está em guardar várias redes menores lado a lado e acionar apenas uma fração delas para cada palavra. Entender o que cai e o que não cai nessa conta evita comprar hardware errado ou montar um servidor travado.',
    analogyTitle: 'Um posto de saúde com vários consultórios',
    analogyBody:
      'Pense numa unidade do SUS com 32 salas de atendimento e uma triagem na porta. Cada paciente que entra passa por apenas 4 salas, nunca pelas 32, então o tempo de consulta por pessoa cai bastante. O prédio, porém, continua precisando ter espaço físico para todas as 32 salas prontas, porque ninguém sabe qual porta o próximo paciente vai precisar abrir.',
    keyTakeaways: [
      'Um MoE reduz o cálculo por token e os bytes lidos da memória durante a geração, mas não diminui a memória total necessária para carregar todos os pesos.',
      'Os especialistas não correspondem a temas humanos como medicina ou direito; a divisão é aprendida por token e por camada e costuma seguir padrões locais de baixo nível.',
      'O balanceamento por viés dinâmico sem perda auxiliar evita o colapso do roteador ajustando só a seleção top-$k$, sem disputar gradientes com a perda de linguagem.',
      'Servir MoE em lote grande sofre com comunicação entre GPUs (expert parallelism), enquanto rodar em casa para um usuário aproveita ler apenas os especialistas ativos, inclusive da RAM.',
    ],
  },
  sections: [
    {
      title: 'O que o MoE economiza e o que não economiza',
      body: `Na Aula 7.3 vimos que um bloco **Mixture of Experts** (MoE) troca a camada FFN densa única por $N$ redes menores chamadas especialistas e um roteador que escolhe apenas os top-$k$ para cada token. Agora vamos abrir o que essa escolha muda de verdade na conta de hardware, tanto no treino quanto na hora de gerar respostas.

Duas coisas caem bastante. A primeira é o cálculo por token (FLOPs): cada token atravessa apenas as camadas compartilhadas (como atenção e embeddings) somadas aos $k$ especialistas escolhidos em cada camada MoE. A segunda é a banda de memória gasta para gerar um token. Como veremos em detalhe na Aula 8.3, ao responder para um usuário só, a geração trava na velocidade com que o chip consegue ler os pesos da memória. Se o token precisa ler só $3{,}6$ bilhões de pesos em vez de $21$ bilhões, o teto de tokens por segundo sobe na mesma proporção.

O que não cai é a memória total. Todos os $N$ especialistas precisam ficar carregados na VRAM da GPU ou na RAM do computador, pois antes de calcular o roteador de cada camada o sistema não sabe quais especialistas serão chamados pelo próximo token. Guardar $117$ bilhões de parâmetros ainda exige espaço para $117$ bilhões, mesmo quando cada token ativa apenas $5{,}1$ bilhões.

Também convém desfazer uma confusão causada pelo próprio nome. Um especialista de MoE não é um especialista em medicina, outro em direito e outro em história. O roteador toma uma decisão separada para cada token e para cada camada, guiado apenas pela redução da perda de treino. Quando pesquisadores inspecionam essas rotas, encontram divisões de baixo nível: um especialista captura pontuação e fechamento de parênteses, outro trata conjugações verbais comuns, outro responde a números ou indentação de código.

Como na Aula 7.5, é útil separar o que foi publicado do que permanece fechado. Laboratórios de modelos proprietários não divulgam o tamanho nem se GPT, Claude ou Gemini usam MoE ou quantos especialistas teriam. Os números concretos desta aula vêm de fichas abertas publicadas até dezembro de 2026.`,
      callout: {
        type: 'warning',
        title: 'Memória total segue o tamanho cheio',
        content:
          'Antes de escolher um modelo MoE para uma GPU, confira sempre o total de parâmetros para saber se ele cabe na memória e use os parâmetros ativos para estimar o custo de cálculo e a velocidade por token.',
      },
    },
    {
      title: 'Roteador, balanceamento e especialistas menores',
      body: `Como vimos na Aula 7.3, o roteador aplica uma projeção linear $g(x) = x W_r$ sobre o vetor do token e seleciona os $k$ maiores escores. Sem nenhuma trava, esse processo cai fácil em colapso de roteamento: por puro acaso inicial, dois ou três especialistas recebem mais tokens, aprendem mais rápido, passam a produzir saídas melhores e atraem quase todos os tokens seguintes. O resto da rede fica parado e subtreinado, desperdiçando toda a memória paga pelos especialistas ociosos.

A solução clássica, consolidada no **Switch Transformer** (arXiv 2101.03961), soma uma **perda auxiliar** (*auxiliary load-balancing loss*) ao objetivo principal do treino. Essa penalidade cresce quando a fração de tokens e a probabilidade média do roteador ficam concentradas em poucos especialistas. O problema é que essa penalidade pode puxar os pesos numa direção diferente da perda de linguagem: se o peso da perda auxiliar for pequeno demais, o roteador colapsa; se for grande demais, atrapalha a qualidade do texto.

Para evitar esse cabo de guerra, surgiu o **balanceamento por viés dinâmico sem perda auxiliar** (*auxiliary-loss-free load balancing*, arXiv 2408.15664). Cada especialista $e$ ganha um escalar de viés $b_e$ somado ao escore do roteador apenas na hora de decidir quem entra no top-$k$. Depois de cada lote, o treino compara a carga de cada especialista com a média ideal: quem recebeu tokens abaixo da média ganha um pequeno incremento $+\\gamma$ no seu viés; quem recebeu acima da média perde $-\\gamma$. Como $b_e$ não entra nos pesos que multiplicam a saída dos especialistas, os gradientes da tarefa principal ficam limpos enquanto a carga se equilibra ao longo dos passos.

Além do balanceamento, o desenho interno dos blocos MoE mudou em duas direções desde o **Mixtral** (arXiv 2401.04088), que usava $8$ especialistas grandes por camada com $2$ ativos por token. A primeira mudança foi adicionar um **especialista compartilhado** (*shared expert*), sempre ligado para todo token, que absorve padrões gerais da língua e libera os especialistas roteados para funções mais específicas sem repetir conhecimento básico em vários deles.

A segunda mudança foi trocar poucos especialistas grandes por muitos especialistas pequenos (*fine-grained experts*). Dividir cada especialista em fatias menores mantém o mesmo orçamento de parâmetros ativos e multiplica o número de combinações possíveis por camada. Escolher $2$ entre $8$ gera $28$ combinações. Se cada um dos $8$ for dividido em $4$, ficam $32$ especialistas com $8$ ativos, e as combinações passam a $10.518.300$.`,
      callout: {
        type: 'math',
        title: 'Por que o viés dinâmico fica fora da soma final',
        content:
          'No balanceamento sem perda auxiliar, o viés $b_e$ entra só na seleção dos índices top-$k$. Os pesos que combinam as saídas dos $k$ especialistas continuam vindo dos escores originais do roteador, preservando o sinal da perda de linguagem.',
      },
    },
    {
      title: 'Fichas publicadas até dezembro de 2026',
      body: `Arquiteturas e modelos mudam depressa, então não faz sentido decorar rankings. O que fica útil por anos é saber ler a ficha técnica de um MoE e entender o compromisso entre capacidade guardada e trabalho ativo por token. Quando você vê um nome como \`35B-A3B\`, o primeiro número indica o total de parâmetros da rede principal ($35$ bilhões, base para estimar o espaço em disco e na memória, a que se somam tabelas extras quando a ficha as declara) e o trecho com \`A\` indica os parâmetros ativos por token ($3$ bilhões, que governa os FLOPs e os bytes lidos a cada passo da geração).

Veja como esse padrão aparece em cinco fichas abertas publicadas até dezembro de 2026:

- O gpt-oss-20b soma $21\\text{B}$ parâmetros totais e $3{,}6\\text{B}$ ativos por token, divididos em $32$ especialistas com $4$ escolhidos por token.
- O gpt-oss-120b soma $117\\text{B}$ parâmetros totais e $5{,}1\\text{B}$ ativos por token, com $128$ especialistas e $4$ escolhidos por token.
- O DeepSeek-V4-Flash reúne $284\\text{B}$ parâmetros totais com $13\\text{B}$ ativos por token.
- O DeepSeek-V4-Pro chega a $1{,}6\\text{T}$ parâmetros totais com $49\\text{B}$ ativos por token, usando $384$ especialistas roteados mais $1$ compartilhado, com $6$ roteados acionados por token.
- O Qwen4-35B-A3B traz $35\\text{B}$ parâmetros na rede principal e $3\\text{B}$ ativos por token, com $256$ especialistas roteados, $8$ escolhidos por token, e $1$ compartilhado. A ficha soma à parte $20\\text{B}$ de embeddings de $n$-gramas e $2\\text{B}$ de MTP (cabeça que prevê tokens à frente, vista na Aula 7.7).

Repare na direção comum dessas fichas. Comparando com os $2$ ativos em $8$ do Mixtral, a fração ativa por token caiu bastante: cerca de $17{,}1\\%$ no gpt-oss-20b ($3{,}6 / 21$), $8{,}6\\%$ no Qwen4-35B-A3B ($3 / 35$), $4{,}6\\%$ no DeepSeek-V4-Flash ($13 / 284$), $4{,}4\\%$ no gpt-oss-120b ($5{,}1 / 117$) e $3{,}1\\%$ no DeepSeek-V4-Pro ($49 / 1.600$). Em paralelo, o número de especialistas cresceu para dezenas ou centenas, confirmando a aposta em especialistas menores e mais numerosos.

Lembre mais uma vez que esses números refletem apenas modelos com ficha pública até dezembro de 2026. Os grandes modelos fechados (como GPT, Claude e Gemini) não publicam se adotam proporções parecidas nem quantos parâmetros mantêm no total ou ativos.`,
      callout: {
        type: 'tip',
        title: 'Duas perguntas ao olhar qualquer ficha de MoE',
        content:
          'Olhe primeiro o total de parâmetros para calcular se os pesos cabem nas suas GPUs ou na sua RAM. Olhe depois os parâmetros ativos e a razão entre ativos e totais para estimar velocidade com um usuário e custo por token.',
      },
    },
    {
      title: 'Consequências práticas e outras formas de esparsidade',
      body: `A separação entre pesos totais e pesos ativos gera efeitos bem diferentes conforme o ambiente onde o modelo roda. Ao servir muitos usuários ao mesmo tempo num cluster de API, cada token do lote escolhe especialistas diferentes. Se o lote tem dezenas ou centenas de tokens em paralelo, quase todos os especialistas acabam acionados na mesma etapa, reduzindo a vantagem de leitura sobre um modelo denso. A economia de cálculo por token continua valendo. Além disso, para fazer modelos de centenas de bilhões caberem em várias GPUs, os clusters somam às técnicas da Aula 8.4 o **expert parallelism** (paralelismo de especialistas): cada GPU guarda um subconjunto de especialistas e troca tokens pela rede via comunicação *All-to-All* antes e depois da camada MoE. Se o roteador desequilibrar a carga, uma GPU sobrecarregada atrasa o lote inteiro.

Ao rodar em casa para uma única pessoa, a conta se inverte a favor do MoE. Como um único token lê poucos especialistas, você pode manter as camadas compartilhadas (embeddings, atenção e KV Cache) na VRAM da GPU e deixar os especialistas na RAM comum do computador, onde a própria CPU calcula só os $k$ escolhidos em cada passo. Em máquinas com memória unificada, modelos como o gpt-oss-20b ou o Qwen4-35B-A3B quantizados em 4 bits cabem na memória e entregam velocidades que seriam impossíveis com modelos densos do mesmo tamanho total.

No ajuste fino (*fine-tuning*), modelos MoE pedem mais cuidado do que modelos densos. Como cada especialista vê apenas a parcela de tokens enviada a ele pelo roteador, um conjunto pequeno de exemplos específicos de domínio deixa alguns especialistas com poucos dados e propensos a decorar (*overfitting*), além de poder desequilibrar o roteamento. Na prática, equipes costumam usar regularização mais cuidadosa, conjuntos mais variados ou congelar o roteador durante ajustes curtos.

O MoE é a forma mais madura de computação condicional, mas não a única em pesquisa. No **Mixture-of-Depths** (arXiv 2404.02258), um roteador decide por camada quais tokens passam pelo bloco Transformer completo e quais pulam direto pela conexão residual, economizando trabalho em tokens fáceis de prever como artigos ou pontuação.

Outra linha separa conhecimento estático do cálculo neural. A **memória condicional Engram** (arXiv 2601.07372) mantém uma tabela grande de $n$-gramas consultada em tempo $O(1)$ por índice direto. Como cada token busca apenas poucas linhas fixas da tabela sem multiplicar matrizes gigantes, essa memória pode ficar fora da GPU (por exemplo na RAM do servidor) com impacto baixo na latência. Na ficha publicada até dezembro de 2026, o próprio Qwen4-35B-A3B já traz $20\\text{B}$ parâmetros extras em embeddings de $n$-gramas além dos $35\\text{B}$ da rede principal.`,
      callout: {
        type: 'fun',
        title: 'Por que um MoE grande cabe num computador comum',
        content:
          'Para um usuário só, a maioria dos especialistas fica dormindo em cada passo. Deixar os especialistas na RAM do computador e a atenção na GPU permite rodar redes de dezenas de bilhões de parâmetros sem precisar de um servidor de data center.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Teto de tokens por segundo em modelos densos e MoE',
    formulaLatex:
      'M_{\\text{total}} = N_{\\text{total}} \\, b_w, \\qquad M_{\\text{ativo}} = N_{\\text{ativo}} \\, b_w, \\qquad \\text{TPS}_{\\text{teto}} \\approx \\frac{BW}{M_{\\text{ativo}}}',
    explanation:
      'Na geração para um único usuário ($B = 1$), o tempo de produzir cada token é limitado pela velocidade com que a memória entrega os pesos necessários ao chip (banda $BW$). Tanto o modelo denso quanto o MoE precisam manter $M_{\\text{total}}$ carregado, mas o MoE lê apenas $M_{\\text{ativo}}$ por token. Essa conta é um teto teórico: ela ignora a leitura do KV Cache, metadados de quantização, ativações e sobrecargas de roteamento ou de comunicação.',
    symbolGlossary: [
      {
        symbol: 'N_{\\text{total}}',
        meaning: 'Total de parâmetros armazenados no modelo',
        intuition: 'Inclui camadas compartilhadas e todos os especialistas; determina quanto o modelo ocupa na memória.',
      },
      {
        symbol: 'N_{\\text{ativo}}',
        meaning: 'Parâmetros acionados para gerar um único token',
        intuition: 'Num modelo denso coincide com $N_{\\text{total}}$; num MoE é uma fração bem menor.',
      },
      {
        symbol: 'b_w',
        meaning: 'Bytes médios por parâmetro conforme a quantização',
        intuition: 'Vale $2$ em BF16, $1$ em FP8 e $0{,}5$ em quantização de 4 bits.',
      },
      {
        symbol: 'M_{\\text{total}}',
        meaning: 'Espaço ocupado por todos os pesos na memória (usando $1\\text{ GB} = 10^9$ bytes)',
        intuition: 'Marca o piso de VRAM ou RAM só para carregar o arquivo de pesos.',
      },
      {
        symbol: 'M_{\\text{ativo}}',
        meaning: 'Bytes de pesos lidos da memória para gerar um token ($B = 1$)',
        intuition: 'Quanto menor for essa leitura, maior fica o teto de tokens por segundo.',
      },
      {
        symbol: 'BW',
        meaning: 'Largura de banda da memória em GB/s',
        intuition: 'Quantos gigabytes por segundo a memória consegue entregar ao processador ou à GPU.',
      },
    ],
    workedExample: {
      title: 'Denso de 21B contra MoE 21B com 3,6B ativos em 4 bits',
      steps: [
        'Compare um modelo denso de $N_{\\text{total}} = 21\\text{B}$ ($21 \\times 10^9$) com um MoE do mesmo tamanho total ($21\\text{B}$) e $N_{\\text{ativo}} = 3{,}6\\text{B}$ ($3{,}6 \\times 10^9$), como na ficha do gpt-oss-20b. Ambos estão quantizados em $4$ bits, isto é, com cada peso arredondado para caber em meio byte ($b_w = 0{,}5$; veremos como na Aula 8.3), rodando numa memória com banda $BW = 100\\text{ GB/s}$, usando unidade decimal ($1\\text{ GB} = 10^9$ bytes).',
        'Calcule primeiro a memória ocupada pelos pesos carregados: nos dois modelos, $M_{\\text{total}} = 21 \\times 10^9 \\times 0{,}5 = 10{,}5 \\times 10^9\\text{ bytes} = 10{,}5\\text{ GB}$. Os dois exigem exatamente o mesmo espaço para os pesos.',
        'No modelo denso, cada token gerado lê todos os pesos: $M_{\\text{ativo, denso}} = 10{,}5\\text{ GB}$. O teto teórico de velocidade fica em $\\text{TPS}_{\\text{teto, denso}} = \\frac{100\\text{ GB/s}}{10{,}5\\text{ GB/tok}} = \\frac{200}{21} \\approx 9{,}5\\text{ tok/s}$.',
        'No MoE, cada token lê apenas os $3{,}6\\text{B}$ pesos ativos: $M_{\\text{ativo, MoE}} = 3{,}6 \\times 10^9 \\times 0{,}5 = 1{,}8\\text{ GB}$. O teto teórico sobe para $\\text{TPS}_{\\text{teto, MoE}} = \\frac{100\\text{ GB/s}}{1{,}8\\text{ GB/tok}} = \\frac{500}{9} \\approx 55{,}6\\text{ tok/s}$.',
        'Dividindo os dois tetos ($55{,}56 / 9{,}52 = 21 / 3{,}6 \\approx 5{,}83$), o MoE atinge um teto teórico $5{,}8\\times$ mais alto ocupando os mesmos $10{,}5\\text{ GB}$ de pesos. Na prática, a velocidade real fica abaixo desse teto porque essa conta ignora o KV Cache, fatores de escala da quantização e outras sobrecargas.',
      ],
      conclusion:
        'Com os mesmos $10{,}5\\text{ GB}$ ocupados em $4$ bits e $100\\text{ GB/s}$ de banda, o teto teórico salta de $9{,}5\\text{ tok/s}$ no denso para $55{,}6\\text{ tok/s}$ no MoE, sempre lembrando que é um limite superior sem KV Cache nem sobrecargas.',
    },
  },
  codeExample: {
    title: 'MoE top-2 em NumPy com ajuste dinâmico de viés',
    language: 'python',
    description:
      'Executa uma camada MoE top-2 em NumPy com 8 especialistas partindo de um roteador desbalanceado e aplica o ajuste de viés dinâmico sem perda auxiliar (soma quando a carga está abaixo da média e subtrai quando está acima) até a carga se equilibrar.',
    code: `import numpy as np

# Semente fixa para garantir resultados reproduziveis
rng = np.random.default_rng(42)

N_EXPERTS = 8
TOP_K = 2
D_MODEL = 16
D_HIDDEN = 24
N_TOKENS = 256
AVG_LOAD = (N_TOKENS * TOP_K) / N_EXPERTS  # media ideal = 64.0 tokens/especialista

# Pesos do roteador e dos 8 especialistas FFN
W_router = rng.normal(0.0, 0.35, size=(D_MODEL, N_EXPERTS))
# Desequilibrio inicial proposital (simula inicio de colapso de roteamento)
vies_inicial = np.array([1.2, 0.9, 0.3, 0.0, -0.4, -0.6, -0.7, -0.7])
experts = [
    (rng.normal(0.0, 0.25, size=(D_MODEL, D_HIDDEN)), rng.normal(0.0, 0.25, size=(D_HIDDEN, D_MODEL)))
    for _ in range(N_EXPERTS)
]


def moe_top2_forward(X, bias_balance):
    # Escores originais usados nos pesos finais (nao sofrem interferencia do vies)
    raw_scores = X @ W_router + vies_inicial
    # O vies dinamico entra apenas na escolha dos indices top-2
    select_scores = raw_scores + bias_balance
    top_idx = np.argpartition(select_scores, -TOP_K, axis=1)[:, -TOP_K:]

    out = np.zeros_like(X)
    cargas = np.zeros(N_EXPERTS, dtype=int)
    for t in range(X.shape[0]):
        idx = top_idx[t]
        logits = raw_scores[t, idx]
        pesos = np.exp(logits - np.max(logits))
        pesos /= np.sum(pesos)
        for e, p in zip(idx, pesos):
            cargas[e] += 1
            W1, W2 = experts[e]
            out[t] += p * (np.maximum(0.0, X[t] @ W1) @ W2)
    return out, cargas


def relatorio(rotulo, cargas):
    razao = cargas.max() / AVG_LOAD
    print(f"{rotulo:<12} | cargas={cargas.tolist()} | min={cargas.min():>2} max={cargas.max():>3} | max/media={razao:.2f}x")


# Lotes fixos de tokens para medir o equilibrio ao longo dos passos
lotes = [rng.normal(0.0, 1.0, size=(N_TOKENS, D_MODEL)) for _ in range(26)]
bias = np.zeros(N_EXPERTS)
gamma = 0.08  # passo de atualizacao do vies dinamico

out_antes, cargas_antes = moe_top2_forward(lotes[0], bias)
relatorio("Antes (p=0)", cargas_antes)

for passo in range(1, 26):
    _, cargas = moe_top2_forward(lotes[passo], bias)
    # Soma gamma quando o especialista esta abaixo da media; subtrai quando esta acima
    bias += gamma * np.sign(AVG_LOAD - cargas)
    if passo in (5, 15, 25):
        relatorio(f"Passo {passo:<2}", cargas)

out_depois, cargas_depois = moe_top2_forward(lotes[0], bias)
relatorio("Depois (p=0)", cargas_depois)
print(f"Vies aprendido: {np.round(bias, 2).tolist()}")
print(f"Saida MoE shape: {out_depois.shape} | norma media: {np.linalg.norm(out_depois, axis=1).mean():.4f}")`,
    expectedOutput: `Antes (p=0)  | cargas=[161, 123, 72, 39, 41, 24, 38, 14] | min=14 max=161 | max/media=2.52x
Passo 5      | cargas=[116, 98, 67, 65, 57, 37, 49, 23] | min=23 max=116 | max/media=1.81x
Passo 15     | cargas=[72, 61, 59, 58, 54, 82, 74, 52] | min=52 max= 82 | max/media=1.28x
Passo 25     | cargas=[74, 65, 66, 62, 51, 68, 59, 67] | min=51 max= 74 | max/media=1.16x
Depois (p=0) | cargas=[55, 64, 64, 75, 67, 71, 64, 52] | min=52 max= 75 | max/media=1.17x
Vies aprendido: [-1.12, -0.88, -0.08, 0.32, 0.48, 0.72, 0.56, 0.72]
Saida MoE shape: (256, 16) | norma media: 2.5592`,
  },
  commonPitfalls: [
    {
      myth: 'Num MoE, cada especialista aprende uma área do conhecimento humano, como saúde, finanças ou programação.',
      reality:
        'A escolha do especialista acontece token por token e camada por camada durante o treino. Os especialistas costumam se dividir em padrões de baixo nível, como pontuação, estruturas sintáticas, formatos numéricos ou contexto imediato, não em profissões.',
    },
    {
      myth: 'Um MoE de 35B com 3B ativos cabe na mesma memória de vídeo que um modelo denso de 3B.',
      reality:
        'Apenas o cálculo por token e a leitura de pesos por passo caem para o patamar de $3\\text{B}$. Todos os $35\\text{B}$ parâmetros continuam precisando de espaço na VRAM ou na RAM porque qualquer especialista pode ser chamado no token seguinte.',
    },
    {
      myth: 'Um MoE mantém a mesma vantagem de velocidade sobre um modelo denso quando o servidor atende centenas de usuários em paralelo.',
      reality:
        'Num lote grande, tokens de pedidos diferentes acionam especialistas diferentes ao mesmo tempo, despertando quase a rede inteira por passo. A economia de leitura de pesos quase some, embora cada token continue custando menos FLOPs. Quando os especialistas ficam repartidos entre GPUs (*expert parallelism*), entra ainda o custo de rede *All-to-All*.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Na ficha publicada até dezembro de 2026 do Qwen4-35B-A3B, o que indicam os trechos `35B` e `A3B` no nome do modelo?',
      options: [
        'São $35\\text{B}$ tokens usados no pré-treino e $3\\text{B}$ camadas de atenção com janela deslizante ativada no modelo.',
        'O modelo ocupa memória equivalente a $3\\text{B}$ parâmetros na GPU e alcança velocidade de um modelo denso de $35\\text{B}$.',
        'O modelo guarda $35\\text{B}$ parâmetros na rede e ativa $3\\text{B}$ deles para gerar cada token.',
        'O modelo usa $35\\text{B}$ parâmetros no prefill do prompt e corta permanentemente para $3\\text{B}$ ao salvar o arquivo.',
      ],
      correctIndex: 2,
      explanation:
        'Na notação de modelos MoE, o primeiro número ($35\\text{B}$) informa os parâmetros totais da rede (que definem a memória ocupada, além dos $20\\text{B}$ de embeddings de $n$-gramas citados à parte) e o número após `A` ($3\\text{B}$) indica os parâmetros ativos por token. O erro mais comum é inverter os papéis achando que a memória cai para $3\\text{B}$.',
    },
    {
      question:
        'Um MoE tem $40\\text{B}$ parâmetros totais e $4\\text{B}$ ativos em $4$ bits ($0{,}5$ byte por peso), rodando com banda de memória de $200\\text{ GB/s}$ ($1\\text{ GB} = 10^9$ bytes, $B = 1$). Qual é o teto teórico de tokens por segundo e quanta memória os pesos ocupam?',
      options: [
        '$100\\text{ tok/s}$ de teto teórico e $20\\text{ GB}$ ocupados pelos pesos carregados.',
        '$10\\text{ tok/s}$ de teto teórico e $20\\text{ GB}$ ocupados, pois o hardware lê todos os $40\\text{B}$ pesos.',
        '$100\\text{ tok/s}$ de teto teórico e apenas $2\\text{ GB}$ ocupados na memória pelos pesos ativos.',
        '$50\\text{ tok/s}$ de teto teórico e $40\\text{ GB}$ ocupados, contando $1$ byte por parâmetro em $4$ bits.',
      ],
      correctIndex: 0,
      explanation:
        'Todos os $40\\text{B}$ pesos em $0{,}5$ byte ocupam $40 \\times 0{,}5 = 20\\text{ GB}$. Como cada token lê apenas os $4\\text{B}$ ativos ($4 \\times 0{,}5 = 2\\text{ GB}$), o teto teórico fica em $200 / 2 = 100\\text{ tok/s}$. Os erros mais comuns são achar que só os $2\\text{ GB}$ ativos ficam na memória ou dividir $200$ pelos $20\\text{ GB}$ totais ($10\\text{ tok/s}$).',
    },
    {
      question:
        'Qual é a vantagem do balanceamento por viés dinâmico sem perda auxiliar em relação à perda auxiliar do Switch Transformer?',
      options: [
        'Elimina a necessidade de manter todos os especialistas na memória, pois apaga automaticamente os menos escolhidos.',
        'Dispensa o roteador linear $x W_r$ e passa a distribuir os tokens em rodízio fixo para cada especialista da camada.',
        'Reduz o número de especialistas ativos para $k = 1$ sem precisar treinar pesos compartilhados em nenhuma camada.',
        'Equilibra a carga ajustando só o viés da seleção top-$k$, sem interferir nos gradientes da tarefa principal.',
      ],
      correctIndex: 3,
      explanation:
        'Somar um viés dinâmico apenas na decisão de quem entra no top-$k$ corrige desigualdades de carga sem colocar uma penalidade competindo com a perda de linguagem. O erro comum de achar que isso apaga especialistas da memória falha porque todos os $N$ especialistas continuam carregados e recebendo tráfego.',
    },
  ],
  references: [
    {
      title: 'Switch Transformers (arXiv 2101.03961)',
      url: 'https://arxiv.org/abs/2101.03961',
      kind: 'paper',
    },
    {
      title: 'Mixtral of Experts (arXiv 2401.04088)',
      url: 'https://arxiv.org/abs/2401.04088',
      kind: 'paper',
    },
    {
      title: 'Balanceamento sem perda auxiliar em MoE (arXiv 2408.15664)',
      url: 'https://arxiv.org/abs/2408.15664',
      kind: 'paper',
    },
    {
      title: 'Mixture-of-Depths (arXiv 2404.02258)',
      url: 'https://arxiv.org/abs/2404.02258',
      kind: 'paper',
    },
    {
      title: 'Engram, memória condicional em O(1) (arXiv 2601.07372)',
      url: 'https://arxiv.org/abs/2601.07372',
      kind: 'paper',
    },
  ],
  exercises: [
    {
      prompt:
        'Use a ficha publicada até dezembro de 2026 do gpt-oss-120b ($117\\text{B}$ parâmetros totais, $5{,}1\\text{B}$ ativos) quantizado em $4$ bits ($0{,}5$ byte por parâmetro, $1\\text{ GB} = 10^9$ bytes) e compare com um modelo denso hipotético de $117\\text{B}$ rodando em uma máquina com $64\\text{ GB}$ de memória unificada e banda $BW = 400\\text{ GB/s}$ ($B = 1$, ignorando KV Cache e sobrecargas). Calcule para ambos: (a) a memória ocupada pelos pesos; (b) os bytes lidos por token; (c) o teto teórico em tokens por segundo.',
      hint: 'Multiplique $N_{\\text{total}}$ por $0{,}5$ para a memória ocupada e divida $400\\text{ GB/s}$ por $N_{\\text{ativo}} \\times 0{,}5$ para o teto teórico de velocidade.',
      solution:
        '(a) Memória dos pesos: nos dois modelos, $M_{\\text{total}} = 117 \\times 10^9 \\times 0{,}5 = 58{,}5\\text{ GB}$. Nessa conta ideal os pesos caberiam nos $64\\text{ GB}$ com $5{,}5\\text{ GB}$ de sobra. O arquivo oficial em MXFP4, porém, tem cerca de $65{,}2\\text{ GB}$, porque atenção, roteador e embeddings não são quantizados e os blocos de 4 bits carregam escalas. Na prática, ele não cabe nessa máquina, e a OpenAI indica uma GPU de $80\\text{ GB}$.\n(b) Bytes lidos por token: o denso lê todos os $58{,}5\\text{ GB}$; o gpt-oss-120b lê apenas $5{,}1 \\times 10^9 \\times 0{,}5 = 2{,}55\\text{ GB}$.\n(c) Teto teórico em $400\\text{ GB/s}$: o denso chega a $400 / 58{,}5 \\approx 6{,}84\\text{ tok/s}$, enquanto o MoE chega a $400 / 2{,}55 \\approx 156{,}86\\text{ tok/s}$ (teto $22{,}9\\times$ maior, lembrando que a taxa real será menor por causa do KV Cache e das sobrecargas).',
    },
    {
      prompt:
        'Explique por que um MoE com $256$ especialistas e $8$ ativos por token se comporta de forma muito diferente em dois cenários: (a) rodando localmente para $1$ pessoa, com os especialistas na RAM do computador e atenção na GPU; (b) servindo $200$ usuários simultâneos num cluster com várias GPUs usando expert parallelism. Relacione essa mesma lógica de separar armazenamento e leitura ao papel da tabela de $n$-gramas do Engram.',
      hint: 'Compare quantos especialistas distintos são acionados quando o lote tem $1$ token versus $200$ tokens, e pense em quanto de uma tabela $O(1)$ precisa ser lido por token.',
      solution:
        '(a) Com $1$ pessoa ($B = 1$), cada camada aciona apenas $8$ dos $256$ especialistas por token. Mesmo mantendo os especialistas na RAM mais lenta do computador e deixando atenção e KV Cache na GPU, o sistema lê só uma pequena fração dos pesos a cada passo.\n(b) Com $200$ usuários simultâneos no mesmo lote, cada token escolhe um grupo diferente de $8$ especialistas, despertando quase todos os $256$ na mesma iteração. Dividindo os especialistas entre GPUs (*expert parallelism*), cada passo exige trocas *All-to-All* pela rede entre placas, e qualquer desequilíbrio no roteamento cria filas na GPU mais carregada.\nA memória condicional Engram leva a mesma lógica ainda mais longe: uma tabela grande de $n$-gramas (como os $20\\text{B}$ extras do Qwen4-35B-A3B) pode ficar fora da GPU porque a consulta em $O(1)$ lê apenas poucas linhas indexadas por token, sem multiplicar matrizes inteiras.',
    },
  ],
};
