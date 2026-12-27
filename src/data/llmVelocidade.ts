import type { Lesson } from '../types/course';

export const aulaVelocidade: Lesson = {
  id: 'w8-l9',
  weekId: 8,
  number: '8.9',
  title: 'Gerar vários tokens por passo',
  tagline:
    'Compare estratégias para propor blocos de tokens, calcule o ganho esperado e avalie LLMs de difusão.',
  durationMin: 55,
  intuition: {
    hook: 'Você pede ao assistente para atualizar uma função de 60 linhas e acompanha o texto aparecer palavra por palavra na tela. Enquanto isso, a maior parte dos circuitos de cálculo da GPU fica parada esperando a leitura dos pesos na memória a cada token. Como ler a memória para conferir vários tokens leva quase o mesmo tempo que conferir um, boa parte da engenharia de inferência tenta produzir blocos de tokens por passo sem perder qualidade.',
    analogyTitle: 'Revisar um rascunho pronto em vez de ditar',
    analogyBody:
      'Escrever um contrato com um advogado sênior ditando uma palavra por vez desperdiça o tempo dele em trechos previsíveis como datas e cabeçalhos. Se um assistente escreve uma frase inteira de rascunho e o sênior revisa tudo numa única leitura, o trabalho avança rápido sempre que o assistente acerta o padrão. Quando o assistente erra quase toda frase ou o escritório já está lotado de clientes esperando revisão, o rascunho vira retrabalho e o ganho desaparece.',
    keyTakeaways: [
      'No decode com poucos usuários, ler os pesos da HBM domina o tempo; propor vários tokens e conferi-los juntos aproveita a sobra de cálculo sem mudar a distribuição do modelo alvo.',
      'O rascunho pode vir de um modelo separado, de cabeças sobre estados internos (EAGLE), de cabeças de Multi-Token Prediction (MTP) ou de n-gramas copiados do contexto.',
      'O ganho cai quando a taxa de aceitação é baixa, em escrita aberta com temperatura alta ou com lote cheio, onde tokens rejeitados gastam FLOPs úteis.',
      'LLMs de difusão discreta, como o LLaDA, substituem a escrita da esquerda para a direita por preenchimento iterativo de máscaras, mas ainda enfrentam limites em passos, KV Cache e qualidade.',
    ],
  },
  sections: [
    {
      title: 'Por que um token por vez desperdiça a GPU',
      body: `Na aula 8.3 vimos que a geração passo a passo (*decode*) de um LLM tem um gargalo físico claro. Para emitir um único token quando há poucos usuários conectados, a GPU precisa carregar da memória HBM quase todos os pesos do modelo para executar uma conta pequena de matriz por vetor. A largura de banda de memória enche antes de os núcleos de cálculo trabalharem perto da capacidade máxima.

Essa sobra de cálculo cria uma saída direta para todos os métodos desta aula. Ler os mesmos pesos da HBM uma única vez para avaliar um bloco pequeno de $k$ tokens candidatos custa quase o mesmo tempo de relógio do que avaliar um único token. Em vez de fazer o modelo grande criar cada palavra em fila, um mecanismo bem mais barato propõe $k$ tokens à frente e o modelo grande confere todos em paralelo numa única passagem.

Como vimos na aula 8.2, a versão clássica dessa ideia é o **Speculative Decoding** (decodificação especulativa, Leviathan et al., 2023, arXiv 2211.17192), em que um modelo pequeno de rascunho (*draft*) $q$ sugere $k$ tokens e o modelo grande $p$ valida o bloco inteiro de uma vez. Cada token sugerido $x$ passa com probabilidade $\\min(1, p(x)/q(x))$, e na primeira rejeição o substituto é sorteado da distribuição residual proporcional a $\\max(0, p(x) - q(x))$, o que preserva exatamente a mesma distribuição de amostrar direto de $p$. Quando todos os $k$ tokens passam, ainda ganhamos um token extra do último passo de verificação.

A regra de aceitação garante a equivalência matemática, mas deixa aberta a escolha mais prática em engenharia: de onde vem o rascunho? Carregar um segundo modelo inteiro nem sempre compensa em memória nem em manutenção, e surgiram formas bem mais leves de propor bons candidatos.`,
      callout: {
        type: 'math',
        title: 'Conferir k tokens usa a mesma lógica do prefill',
        content:
          'Durante a verificação, o modelo grande aplica a máscara causal sobre os $k$ tokens propostos em paralelo, como num pequeno prefill. Uma única passagem pelos pesos devolve todas as $k + 1$ distribuições condicionais necessárias para aceitar, corrigir ou ganhar o token bônus.',
      },
    },
    {
      title: 'Quem propõe o rascunho na prática',
      body: `A primeira família usa um **modelo de rascunho separado**, bem menor do que o modelo alvo e treinado com o mesmo tokenizador. Essa combinação funciona bem quando o fornecedor publica modelos da mesma linhagem em tamanhos diferentes, mas obriga a gerenciar dois conjuntos de pesos, dois *KV Caches* e duas atualizações sempre que o modelo principal muda.

A segunda família elimina o modelo separado treinando cabeças pequenas diretamente sobre os estados internos do modelo grande. No **EAGLE** (*Extrapolation Algorithm for Greater Language-Model Efficiency*, Li et al., 2024, arXiv 2401.15077), uma cabeça leve combina os vetores ocultos da penúltima camada (o estado que entra na camada final de logits) com os tokens já confirmados para prever os próximos passos. Como ela aproveita a representação rica que o modelo grande acabou de calcular, costuma atingir aceitação mais alta do que um modelo pequeno isolado usando pouca memória extra.

A terceira família prepara o rascunho já durante o pré-treinamento. No **Multi-Token Prediction** (MTP, Gloeckle et al., 2024, arXiv 2404.19737), o modelo aprende cabeças adicionais para prever mais de um token à frente em cada posição da frase. Na ficha publicada até dezembro de 2026 do DeepSeek-V3 (arXiv 2412.19437), módulos MTP entram no pré-treinamento para enriquecer o sinal de aprendizado e, na inferência, a cabeça extra pode propor tokens de rascunho sem depender de outro modelo. Em laboratórios fechados, como nas famílias GPT, Claude e Gemini, tamanho, arquitetura interna e uso de cabeças MTP não são públicos, então estudamos o conceito pelos trabalhos abertos.

A quarta família dispensa rede neural para propor: ela copia sequências do próprio contexto. No rascunho por **n-gramas**, o servidor pega os últimos $n$ tokens gerados, procura onde esse trecho curto já apareceu no prompt ou no histórico e sugere os tokens que vinham logo depois. Em edição de código, preenchimento de formulários ou resumos que reaproveitam frases do documento original, esse método quase não gasta cálculo nem memória e pode confirmar blocos inteiros de uma vez.

Na inferência local, motores como o \`llama.cpp\` reúnem essas famílias sob a mesma camada de verificação especulativa, expondo opções como \`draft-simple\` (modelo separado), \`draft-eagle3\` (cabeças sobre estados internos), \`draft-mtp\` (cabeças de Multi-Token Prediction) e variantes \`ngram-*\` (cópia do contexto). A escolha depende dos pesos disponíveis no modelo e da previsibilidade da tarefa.`,
      callout: {
        type: 'tip',
        title: 'Onde o rascunho por n-gramas rende mais',
        content:
          'Quando você pede para ajustar uma regra no meio de um arquivo de 80 linhas, quase todo o restante do arquivo se repete idêntico na resposta. O rascunho por n-grama devolve blocos inteiros do prompt original para o modelo grande apenas confirmar.',
      },
    },
    {
      title: 'Quando a especulação ajuda e quando atrapalha',
      body: `Propor vários tokens por passo não entrega aceleração automática em qualquer serviço. O ganho efetivo depende de três fatores: a taxa de aceitação dos palpites, a previsibilidade do texto gerado e o grau de ocupação da GPU naquele instante.

A **taxa de aceitação** $\\alpha$ varia bastante conforme o pedido. Em tarefas previsíveis como completar código, formatar JSON a partir de um documento ou reescrever um contrato enviado no prompt, a probabilidade se concentra em poucos caminhos e o rascunho acerta a maioria dos tokens. Já em escrita criativa com temperatura alta, tradução literária ou perguntas factuais difíceis que o rascunho não domina, as distribuições $p$ e $q$ se afastam, a rejeição ocorre logo no primeiro ou segundo token e o trabalho de propor quase não se paga.

O segundo limite aparece quando o servidor opera com **lote cheio**. Como vimos na aula 8.3, juntar dezenas de requisições em paralelo aumenta a intensidade aritmética do decode e tira a GPU do regime limitado por memória, levando-a ao limite de cálculo (*compute-bound*). Nesse ponto não existe mais folga ociosa: conferir $k$ propostas por pedido multiplica os FLOPs do lote, e cada proposta rejeitada consome cálculo que atrasa todos os outros usuários na fila.

Há ainda o preço em VRAM e em código de infraestrutura. Um modelo de rascunho separado ocupa memória com pesos próprios e seu *KV Cache*, reduzindo o espaço livre para atender mais sessões simultâneas ou contextos longos. Mesmo cabeças leves como EAGLE ou MTP adicionam um pequeno custo por passo de proposta e exigem aparar o *KV Cache* do modelo principal toda vez que o sufixo do rascunho é rejeitado.`,
      callout: {
        type: 'warning',
        title: 'Teste com a concorrência real do serviço',
        content:
          'Medir só com um usuário ($B = 1$) pode mostrar grande ganho e mascarar perda de desempenho no horário de pico. Meça latência e vazão tanto em carga baixa quanto em lote cheio, e reduza $k$ ou desligue a especulação quando a fila crescer.',
      },
    },
    {
      title: 'LLMs de difusão e geração fora de ordem',
      body: `Todas as variantes especulativas continuam presas à geração autorregressiva da esquerda para a direita: o modelo grande ainda confirma os tokens em sequência causal. Uma frente diferente de pesquisa tenta quebrar essa ordem fixa usando modelos de **difusão discreta** em texto, representados pelo **LLaDA** (*Large Language Diffusion with mAsking*, Nie et al., 2025, arXiv 2502.09992), ficha publicada até dezembro de 2026.

Na difusão de imagem que veremos em detalhe na aula 10.2, o treino corrompe pixels ou vetores latentes somando ruído gaussiano contínuo, e a rede aprende a limpar esse ruído aos poucos. Em texto, porém, os tokens são símbolos discretos de um vocabulário, e não faz sentido somar ruído contínuo a um identificador de palavra. O LLaDA troca o ruído contínuo por **mascaramento**: no treino, uma fração aleatória dos tokens (do texto todo no pré-treino, só da resposta no ajuste fino) vira o símbolo \`[MASK]\`, e um Transformer bidirecional (sem máscara causal) aprende a prever todos os tokens escondidos de uma vez olhando o restante do texto.

Na hora de gerar, o modelo parte de um bloco inteiro preenchido com \`[MASK]\` no tamanho escolhido para a resposta. Em cada iteração de limpeza, a rede calcula probabilidades para todas as posições mascaradas em paralelo, fixa os tokens em que tem maior confiança e mantém o restante mascarado para o passo seguinte, repetindo até revelar o texto todo. Assim o modelo pode preencher início, meio e fim em qualquer ordem.

Esse desenho traz vantagens potenciais: revelar vários tokens confiantes no mesmo passo paralelo, editar ou preencher lacunas no meio de um texto já existente olhando os dois lados e reduzir certas dificuldades de modelos que só olham para trás.

Ao mesmo tempo, existem limites claros que mantêm os LLMs de difusão como linha de pesquisa e de produtos iniciais, e não como substituto certo dos autorregressivos. Como a atenção é bidirecional e posições \`[MASK]\` viram palavras ao longo das etapas, o **KV Cache** padrão não se aplica direto, pois chaves e valores anteriores mudam quando outros trechos são revelados. Além disso, o bloco de geração exige controle de tamanho, reduzir demais o número de passos derruba a fluência e a comparação de qualidade e custo frente a modelos autorregressivos acelerados segue em disputa.`,
      callout: {
        type: 'fun',
        title: 'Ligação com os encoders da aula 7.4',
        content:
          'Na aula 7.4 vimos o BERT treinando com cerca de 15% dos tokens mascarados para entender texto. O LLaDA amplia essa ideia variando a fração de máscaras ao longo de todo o intervalo entre quase zero e cem por cento, o que permite começar de uma frase toda mascarada e gerar texto completo.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Tokens esperados por verificação e ganho real',
    formulaLatex:
      '\\mathbb{E}[N] = \\sum_{j=0}^{k} \\alpha^j = \\frac{1 - \\alpha^{k+1}}{1 - \\alpha}, \\qquad S = \\frac{\\mathbb{E}[N]}{1 + k c}',
    explanation:
      'Quando o rascunho propõe $k$ tokens e cada proposta tem chance independente $\\alpha \\in [0, 1)$ de passar na verificação, o modelo grande sempre devolve ao menos $1$ token (o substituto na primeira rejeição) e chega a $k + 1$ tokens se todas passarem. A média dessa série geométrica é $\\mathbb{E}[N]$. Para estimar o ganho real de velocidade $S$, dividimos $\\mathbb{E}[N]$ pelo tempo relativo $1 + k c$ de propor $k$ tokens e conferir o bloco.',
    symbolGlossary: [
      {
        symbol: 'k',
        meaning: 'Quantidade de tokens propostos pelo rascunho em cada rodada',
        intuition: 'Blocos maiores aumentam o teto de ganho, mas desperdiçam tempo se a rejeição vier cedo.',
      },
      {
        symbol: '\\alpha',
        meaning: 'Taxa média de aceitação de cada token proposto ($0 \\le \\alpha < 1$)',
        intuition: 'Mede quanto o rascunho concorda com o modelo grande; sobe em texto previsível e cai em texto aberto.',
      },
      {
        symbol: '\\mathbb{E}[N]',
        meaning: 'Número esperado de tokens confirmados em uma rodada de verificação',
        intuition: 'Vai de $1$ (quando $\\alpha = 0$) até $k + 1$ (quando $\\alpha \\to 1$, contando o token bônus).',
      },
      {
        symbol: 'c',
        meaning: 'Custo relativo de gerar 1 token de rascunho em fração de 1 passo do modelo grande',
        intuition: 'Vale perto de $0$ em n-gramas, pequeno em cabeças leves e maior em um modelo de rascunho separado.',
      },
      {
        symbol: '1 + k c',
        meaning: 'Tempo relativo total de uma rodada (verificação paralela mais $k$ propostas)',
        intuition: 'Assume que a verificação de $k$ tokens em lote pequeno custa perto de $1$ passo do modelo grande.',
      },
      {
        symbol: 'S',
        meaning: 'Ganho esperado de velocidade (*speedup*) sobre a geração comum',
        intuition: 'Valores abaixo de $1$ indicam que a especulação deixou a resposta mais lenta em vez de acelerar.',
      },
    ],
    workedExample: {
      title: 'Comparando aceitação alta e baixa com k = 4',
      steps: [
        'Suponha um rascunho que propõe $k = 4$ tokens por rodada e cujo custo por proposta vale $c = 0{,}1$ de um passo do modelo grande. O tempo relativo de cada rodada é $1 + k c = 1 + 4 \\times 0{,}1 = 1{,}4$.',
        'No primeiro cenário (edição previsível), temos $\\alpha = 0{,}8$. Calculamos $\\alpha^{k+1} = 0{,}8^5 = 0{,}32768$.',
        'Substituindo na fórmula: $\\mathbb{E}[N] = \\frac{1 - 0{,}32768}{1 - 0{,}8} = \\frac{0{,}67232}{0{,}2} = 3{,}3616$ tokens por verificação.',
        'Dividindo pelo tempo relativo da rodada, o ganho fica $S = \\frac{3{,}3616}{1 + 0{,}4} = \\frac{3{,}3616}{1{,}4} \\approx 2{,}40\\times$.',
        'No segundo cenário (tarefa aberta com desalinhamento), a aceitação cai para $\\alpha = 0{,}3$. Agora $\\alpha^5 = 0{,}3^5 = 0{,}00243$.',
        'Os tokens esperados caem para $\\mathbb{E}[N] = \\frac{1 - 0{,}00243}{1 - 0{,}3} = \\frac{0{,}99757}{0{,}7} = 1{,}4251 \\approx 1{,}425$, e o ganho despenca para $S = \\frac{1{,}4251}{1{,}4} \\approx 1{,}02\\times$, praticamente nenhum benefício.',
      ],
      conclusion:
        'Com os mesmos modelos e o mesmo custo $c = 0{,}1$, cair de $\\alpha = 0{,}8$ para $\\alpha = 0{,}3$ reduz o ganho de $2{,}40\\times$ para $1{,}02\\times$. Na prática, as aceitações entre posições consecutivas não são totalmente independentes, mas a fórmula mostra rápido quando o método se paga.',
    },
  },
  codeExample: {
    title: 'Rascunho por n-grama em texto repetitivo e novo',
    language: 'python',
    description:
      'Simula decodificação especulativa por n-grama buscando a última ocorrência dos 2 últimos tokens no histórico para propor até 4 tokens seguintes, verificados por um modelo grande determinístico.',
    code: `# Rascunho por n-grama (n=2, k=4) com modelo grande deterministico simulado
def propor_ngrama(historico, n=2, k=4):
    if len(historico) < n:
        return []
    chave = historico[-n:]
    # Procura a ultima ocorrencia anterior da chave no texto ja lido
    for i in range(len(historico) - n - 1, -1, -1):
        if historico[i : i + n] == chave:
            return historico[i + n : i + n + k]
    return []

def modelo_grande(sequencia_certa, pos):
    # Simula o alvo deterministico que conhece o proximo token certo
    return sequencia_certa[pos]

def gerar_com_ngrama(prompt_tokens, alvo_tokens, n=2, k=4):
    historico = list(prompt_tokens)
    pos, passos_alvo, total_propostos, total_aceitos = 0, 0, 0, 0
    while pos < len(alvo_tokens):
        propostas = propor_ngrama(historico, n=n, k=k)
        passos_alvo += 1
        total_propostos += len(propostas)
        rejeitou = False
        for tok in propostas:
            if pos >= len(alvo_tokens):
                break
            esperado = modelo_grande(alvo_tokens, pos)
            if tok == esperado:
                historico.append(tok)
                pos += 1
                total_aceitos += 1
            else:
                # Na primeira rejeicao, o modelo grande emite o token certo
                historico.append(esperado)
                pos += 1
                rejeitou = True
                break
        # Se todas as propostas passaram (ou nada foi proposto), ganha token bonus
        if not rejeitou and pos < len(alvo_tokens):
            historico.append(modelo_grande(alvo_tokens, pos))
            pos += 1
    taxa = (total_aceitos / total_propostos) if total_propostos else 0.0
    ganho = len(alvo_tokens) / passos_alvo
    return passos_alvo, total_propostos, total_aceitos, taxa, ganho

# Cenario 1: edicao de codigo (prompt contem a funcao; resposta muda so a taxa)
prompt_codigo = (
    "def calcular_frete ( peso , valor ) : if valor >= 200 : return 0.0 "
    "taxa = 0.05 total = peso * 2.5 + valor * taxa return round ( total , 2 ) "
    "REESCREVA COM taxa = 0.08 : def calcular_frete"
).split()
alvo_codigo = (
    "( peso , valor ) : if valor >= 200 : return 0.0 "
    "taxa = 0.08 total = peso * 2.5 + valor * taxa return round ( total , 2 )"
).split()

# Cenario 2: texto sem repeticao de pares do prompt
prompt_livre = "explique em uma frase curta como funciona o transporte por onibus eletrico".split()
alvo_livre = (
    "baterias recarregaveis alimentam motores silenciosos reduzindo ruido urbano "
    "emissao local poluentes gasto manutencao frotas municipais diarias"
).split()

for nome, prompt, alvo in [
    ("Edicao de codigo", prompt_codigo, alvo_codigo),
    ("Texto sem repeticao", prompt_livre, alvo_livre),
]:
    passos, prop, aceit, taxa, ganho = gerar_com_ngrama(prompt, alvo, n=2, k=4)
    print(
        f"{nome:19s} | tokens={len(alvo):2d} | passos={passos:2d} | "
        f"propostos={prop:2d} | aceitos={aceit:2d} ({taxa*100:5.1f}%) | ganho={ganho:.2f}x"
    )`,
    expectedOutput: `Edicao de codigo    | tokens=32 | passos= 8 | propostos=28 | aceitos=25 ( 89.3%) | ganho=4.00x
Texto sem repeticao | tokens=16 | passos=16 | propostos= 0 | aceitos= 0 (  0.0%) | ganho=1.00x`,
  },
  commonPitfalls: [
    {
      myth: 'Decodificação especulativa troca qualidade por velocidade e devolve texto parecido com o do modelo pequeno.',
      reality:
        'Com o critério de aceitação e a distribuição residual vistos na aula 8.2, a distribuição gerada é exatamente igual à do modelo grande. A escolha do rascunho muda a velocidade, não a distribuição final.',
    },
    {
      myth: 'Ligar especulação sempre acelera a API, tanto para um usuário quanto no horário de pico.',
      reality:
        'O ganho existe enquanto o decode está limitado por leitura de memória. Com lote cheio, a GPU entra em regime limitado por cálculo e conferir propostas rejeitadas consome FLOPs que atrasam o lote inteiro.',
    },
    {
      myth: 'LLMs de difusão já substituem modelos autorregressivos porque criam o texto todo em um único passo.',
      reality:
        'Modelos como o LLaDA ainda precisam de vários passos iterativos de limpeza para manter qualidade, não usam o KV Cache padrão diretamente e ainda estão em disputa técnica frente a modelos autorregressivos.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Numa verificação especulativa com $k = 4$ propostas, taxa de aceitação $\\alpha = 0{,}8$ e custo relativo $c = 0{,}1$ por proposta, qual é o ganho esperado de velocidade $S$?',
      options: [
        'Cerca de $3{,}36\\times$, valor igual ao número esperado de tokens sem descontar o custo do rascunho.',
        'Cerca de $2{,}40\\times$, dividindo $3{,}3616$ tokens esperados pelo tempo $1{,}4$ da rodada.',
        'Cerca de $4{,}00\\times$, pois quatro propostas aceitas garantem quatro vezes menos tempo por resposta.',
        'Cerca de $1{,}40\\times$, já que cada proposta de custo $0{,}1$ reduz o ganho proporcionalmente ao bloco.',
      ],
      correctIndex: 1,
      explanation:
        'A média de tokens confirmados é $(1 - 0{,}8^5)/(1 - 0{,}8) = 3{,}3616$, e o tempo relativo de propor e verificar é $1 + 4 \\times 0{,}1 = 1{,}4$, dando $S = 3{,}3616 / 1{,}4 \\approx 2{,}40$. O erro mais comum é marcar $3{,}36\\times$ esquecendo de dividir pelo tempo gasto pelo rascunho.',
    },
    {
      question:
        'Qual gerador de rascunho aproveita repetições numa edição de arquivo de código sem carregar nenhum peso extra na memória da GPU?',
      options: [
        'Um modelo de rascunho separado da mesma família rodando em paralelo com seu próprio KV Cache.',
        'Cabeças EAGLE treinadas sobre os estados ocultos da penúltima camada do modelo principal.',
        'Rascunho por n-gramas, que copia continuações diretamente do prompt e do histórico recente.',
        'Cabeças de Multi-Token Prediction adicionadas ao modelo principal durante o pré-treinamento.',
      ],
      correctIndex: 2,
      explanation:
        'A busca por n-gramas consulta apenas os tokens já lidos no prompt ou gerados antes, propondo blocos repetidos sem nenhum parâmetro neural extra. O erro mais comum é escolher EAGLE ou MTP, que são bem leves em comparação a um modelo separado, mas ainda carregam cabeças treinadas adicionais.',
    },
    {
      question:
        'Por que o KV Cache tradicional dos modelos autorregressivos não se aplica diretamente a um LLM de difusão como o LLaDA?',
      options: [
        'Porque a atenção é bidirecional e tokens revelados depois mudam chaves e valores de posições anteriores.',
        'Porque o LLaDA revela todas as posições mascaradas em um único passo e descarta os estados da atenção.',
        'Porque a difusão discreta injeta ruído gaussiano contínuo nas matrizes de atenção a cada passo reverso.',
        'Porque modelos de difusão em texto usam camadas recorrentes que dispensam consultas, chaves e valores.',
      ],
      correctIndex: 0,
      explanation:
        'No LLaDA, cada token enxerga toda a sequência nos dois sentidos e posições `[MASK]` mudam de valor a cada iteração, então chaves e valores antigos deixam de ser válidos nos passos seguintes. O erro mais comum é supor que a difusão termina em um único passo, quando ela ainda depende de várias etapas de limpeza.',
    },
  ],
  references: [
    {
      title: 'Fast Inference from Transformers via Speculative Decoding (Leviathan et al., 2023)',
      url: 'https://arxiv.org/abs/2211.17192',
      kind: 'paper',
    },
    {
      title: 'EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty (Li et al., 2024)',
      url: 'https://arxiv.org/abs/2401.15077',
      kind: 'paper',
    },
    {
      title: 'Better & Faster Large Language Models via Multi-token Prediction (Gloeckle et al., 2024)',
      url: 'https://arxiv.org/abs/2404.19737',
      kind: 'paper',
    },
    {
      title: 'DeepSeek-V3 Technical Report (DeepSeek-AI, 2024)',
      url: 'https://arxiv.org/abs/2412.19437',
      kind: 'paper',
    },
    {
      title: 'Large Language Diffusion Models (Nie et al., 2025)',
      url: 'https://arxiv.org/abs/2502.09992',
      kind: 'paper',
    },
  ],
  exercises: [
    {
      prompt:
        'Um servidor usa decodificação especulativa com $k = 3$ propostas por rodada e custo relativo $c = 0{,}05$ por proposta. Calcule $\\mathbb{E}[N]$ e o ganho de velocidade $S$ em dois cenários: (a) edição previsível com $\\alpha = 0{,}9$ e (b) resposta aberta com $\\alpha = 0{,}2$. Em qual cenário o ganho justifica a complexidade extra?',
      hint: 'Use $\\mathbb{E}[N] = \\frac{1 - \\alpha^{k+1}}{1 - \\alpha}$ com $k + 1 = 4$ e divida pelo tempo relativo $1 + k c = 1{,}15$.',
      solution:
        'O tempo relativo da rodada é $1 + 3 \\times 0{,}05 = 1{,}15$. No cenário (a) com $\\alpha = 0{,}9$: $\\alpha^4 = 0{,}6561$, logo $\\mathbb{E}[N] = \\frac{1 - 0{,}6561}{0{,}1} = 3{,}439$ tokens por verificação e $S = \\frac{3{,}439}{1{,}15} \\approx 2{,}99\\times$. No cenário (b) com $\\alpha = 0{,}2$: $\\alpha^4 = 0{,}0016$, logo $\\mathbb{E}[N] = \\frac{1 - 0{,}0016}{0{,}8} = 1{,}248$ tokens e $S = \\frac{1{,}248}{1{,}15} \\approx 1{,}09\\times$. Apenas o cenário (a) traz ganho expressivo; no (b), menos de $9\\%$ de ganho teórico se perde fácil no custo de gerenciar o cache.',
    },
    {
      prompt:
        'Uma equipe ligou um modelo de rascunho separado para acelerar um LLM em uma API de suporte. Nos testes com 1 usuário a geração ficou bem mais rápida, mas no horário de pico, com dezenas de requisições juntas, a latência piorou e cabiam menos sessões na VRAM. Explique as duas causas desse resultado e proponha como ajustar o serviço.',
      hint: 'Relacione o aumento do lote com a mudança de regime da aula 8.3 e considere a memória ocupada pelo rascunho.',
      solution:
        'Há duas causas diretas. Primeiro, com o lote cheio no horário de pico, o decode sai do regime limitado por banda de memória e fica limitado por cálculo (*compute-bound*); conferir tokens especulados que acabam rejeitados consome FLOPs úteis e atrasa todos os pedidos do lote. Segundo, o modelo de rascunho separado gasta VRAM extra com seus pesos e seu próprio KV Cache, reduzindo a memória disponível para sessões concorrentes. Para corrigir, reduza $k$ ou desative a especulação de forma adaptativa quando o tamanho do lote subir, e em tarefas com repetição de contexto prefira rascunho por n-gramas ou cabeças leves integradas (como EAGLE ou MTP), que ocupam muito menos memória.',
    },
  ],
};
