import type { Week } from '../types/course';

export const weeks7to9: Week[] = [
  // =========================================================================
  // SEMANA 7 — ARQUITETURA TRANSFORMER EM PROFUNDIDADE
  // =========================================================================
  {
    id: 7,
    slug: 'arquitetura-transformer-llms',
    phase: 'LLMs & Transformers',
    title: 'Arquitetura Transformer',
    subtitle:
      'Da atenção entre tokens aos blocos dos LLMs atuais e às três famílias de modelos.',
    estimatedHours: '15–17 horas',
    difficulty: 'Avançado',
    accent: 'indigo',
    mathPrereq:
      'Multiplicação de matrizes, produto escalar, cosseno, rotações em 2D, média, variância, Softmax e derivadas básicas.',
    learningGoals: [
      'Derivar e programar atenção por produto escalar e atenção com múltiplas cabeças, explicando o fator 1/sqrt(d_k).',
      'Entender a geometria da codificação posicional (sinusoidal e RoPE) e o papel da máscara causal em modelos auto-regressivos.',
      'Explicar os blocos dos LLMs atuais: Pre-RMSNorm, SwiGLU, atenção agrupada (GQA), mistura de especialistas (MoE) e modelos de espaço de estados (Mamba).',
      'Diferenciar modelos encoder-only, decoder-only e encoder-decoder, programar atenção cruzada e gerar embeddings de frases com mean pooling e perda contrastiva.',
      'Comparar MLA, janela deslizante, atenção esparsa, camadas lineares e MoE pelo que cada uma economiza, e ler a ficha técnica de um LLM.',
    ],
    recommendedPlaygroundId: 'transformer-xray',
    pythonLabId: 'lab-w7',
    clusterVmId: 'vm-llm-serve',
    lessons: [
      // ---------------------------------------------------------------------
      // LIÇÃO 7.1
      // ---------------------------------------------------------------------
      {
        id: 'w7-l1',
        weekId: 7,
        number: '7.1',
        title: 'Autoatenção e múltiplas cabeças',
        tagline:
          'Calcule a atenção entre tokens, justifique a divisão por √d_k e combine várias cabeças em paralelo.',
        durationMin: 55,
        intuition: {
          hook: 'Leia a frase: "O troféu não coube na mala porque ele era grande demais." Você sabe na hora que "ele" aponta para o troféu, não para a mala. Para chegar à mesma conclusão, uma rede neural precisa ligar palavras distantes sem perder o fio da meada. O mecanismo de atenção resolve isso deixando cada token consultar todos os outros diretamente.',
          analogyTitle: 'Uma biblioteca com busca suave',
          analogyBody:
            'Numa biblioteca, você entra com uma ficha de busca, a Query ($Q$), procurando um substantivo masculino que não coube em algo. Cada livro na estante representa um token e traz uma etiqueta na lombada, a Key ($K$), como "sujeito masculino: troféu" ou "recipiente feminino: mala". Você compara sua ficha com todas as lombadas ao mesmo tempo, transforma as notas de afinidade em pesos que somam $100\\%$ via Softmax e mistura o conteúdo das páginas, os Values ($V$), na proporção dessa relevância. Com múltiplas cabeças, vários leitores entram juntos na mesma estante: um acompanha concordância de gênero, outro liga sujeito ao verbo e outro segue referências entre frases.',
          keyTakeaways: [
            'A autoatenção liga quaisquer dois tokens em um único salto de comprimento $O(1)$, evitando o caminho sequencial das RNNs.',
            'Dividir $QK^\\top$ por $\\sqrt{d_k}$ mantém a variância das pontuações brutas em $O(1)$ e impede que o Softmax sature e enfraqueça os gradientes.',
            'A Multi-Head Attention projeta o estado em $h$ subespaços menores ($d_k = d_{\\text{model}} / h$) e captura relações distintas em paralelo com o mesmo total de parâmetros.',
            'Sem informação posicional externa, a atenção pura é equivariante a permutações: embaralhar a entrada apenas embaralha a saída na mesma ordem.',
          ],
        },
        sections: [
          {
            title: 'Do gargalo recorrente ao acesso direto entre tokens',
            body: `Antes do artigo *Attention Is All You Need* (Vaswani et al., 2017), redes recorrentes como RNNs, LSTMs e GRUs liam uma sequência um token por vez e comprimiam todo o histórico num único vetor de estado oculto $h_t$. Esse desenho criava dois entraves práticos.

Primeiro, conectar o token $1$ ao token $T$ obrigava o sinal a atravessar $T$ multiplicações em cadeia, fazendo os gradientes explodirem ou sumirem em frases longas. Segundo, para calcular $h_{500}$, a GPU precisava esperar $h_{499}$ terminar, deixando boa parte dos núcleos de cálculo parados durante o pré-treinamento.

O mecanismo que troca essa leitura em fila por consultas diretas entre todos os pares de tokens chama-se **Self-Attention** (autoatenção). Dada uma matriz de entrada $X \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$ com $T$ tokens, cada posição interage com todas as outras por multiplicações matriciais densas (chamadas de \`GEMM\`, *General Matrix Multiply*), que aproveitam muito bem os núcleos matriciais das GPUs (*Tensor Cores*). O preço dessa conexão global é o custo quadrático no tamanho da sequência: $O(T^2 d_{\\text{model}})$ em operações e $O(T^2)$ de memória para guardar a matriz de atenção explícita.`,
            callout: {
              type: 'tip',
              title: 'Um salto em vez de T passos',
              content:
                'Numa LSTM, o sinal entre duas palavras separadas por 1.000 tokens percorre 1.000 passos recorrentes. Na autoatenção, a distância entre quaisquer dois tokens da janela de contexto é sempre de 1 único salto.',
            },
          },
          {
            title: 'Projeções Q, K e V e a origem do fator 1/√d_k',
            body: `A partir das representações $X \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$, três projeções lineares aprendidas dão papéis diferentes a cada token:

$$Q = X W_Q, \\qquad K = X W_K, \\qquad V = X W_V$$

Aqui $W_Q, W_K \\in \\mathbb{R}^{d_{\\text{model}} \\times d_k}$ e $W_V \\in \\mathbb{R}^{d_{\\text{model}} \\times d_v}$. O produto escalar $s_{ij} = q_i \\cdot k_j = \\sum_{r=1}^{d_k} q_{ir} k_{jr}$ gera os **logits** (pontuações brutas antes da normalização), que medem quanto a consulta do token $i$ combina com a chave do token $j$.

Falta explicar por que dividimos essa conta por $\\sqrt{d_k}$ antes do Softmax. Suponha que as coordenadas de $q$ e $k$ sejam variáveis aleatórias independentes com média $0$ e variância $1$. Nesse caso:

$$\\mathbb{E}[q \\cdot k] = \\sum_{r=1}^{d_k} \\mathbb{E}[q_r]\\mathbb{E}[k_r] = 0, \\qquad \\text{Var}(q \\cdot k) = \\sum_{r=1}^{d_k} \\text{Var}(q_r)\\text{Var}(k_r) = d_k$$

O desvio-padrão do produto escalar cresce junto com $\\sqrt{d_k}$. Em modelos atuais com $d_k = 128$, os logits chegam facilmente a $\\pm 20$. Quando um vetor com diferenças grandes assim entra no Softmax, a exponencial concentra quase $100\\%$ do peso no maior item, deixando a distribuição quase \`one-hot\` ($1$ numa posição e $0$ nas demais). Nessa região saturada, a **matriz Jacobiana** (a matriz das derivadas parciais) do Softmax, $J = \\text{diag}(p) - p p^\\top$, fica perto de zero e enfraquece os gradientes no backpropagation. Dividir por $\\sqrt{d_k}$ traz a variância de volta para $\\text{Var}\\!\\left(\\frac{q \\cdot k}{\\sqrt{d_k}}\\right) = \\frac{d_k}{d_k} = 1$, seja qual for o tamanho da cabeça.`,
            callout: {
              type: 'math',
              title: 'Regra da variância unitária',
              content:
                'Se $z = c \\cdot u$, então $\\text{Var}(z) = c^2 \\text{Var}(u)$. Para cancelar um fator $d_k$ na variância, multiplicamos o logit por $c = 1/\\sqrt{d_k}$, já que $(1/\\sqrt{d_k})^2 \\cdot d_k = 1$.',
            },
          },
          {
            title: 'Multi-Head Attention e subespaços paralelos',
            body: `Uma cabeça de atenção sozinha produz apenas uma distribuição média de pesos por token. Se a palavra "quebrou" precisar buscar ao mesmo tempo o sujeito ("o gato"), o objeto ("o vaso") e o tempo ("ontem"), uma única média mistura esses três sinais no mesmo vetor.

Para separar essas relações, dividimos o espaço $d_{\\text{model}}$ em $h$ cabeças paralelas de dimensão $d_k = d_v = d_{\\text{model}} / h$, mecanismo chamado de **Multi-Head Attention** (MHA). Cada cabeça $m \\in \\{1, \\dots, h\\}$ tem suas próprias projeções $W_Q^{(m)}, W_K^{(m)}, W_V^{(m)} \\in \\mathbb{R}^{d_{\\text{model}} \\times d_k}$ e calcula sua atenção de forma independente. Depois, concatenamos as $h$ saídas de dimensão $d_v$ de volta em $\\mathbb{R}^{T \\times d_{\\text{model}}}$ e aplicamos uma projeção final $W_O \\in \\mathbb{R}^{d_{\\text{model}} \\times d_{\\text{model}}}$ que mistura a contribuição de todas elas.

Na hora de contar os parâmetros, vale um detalhe útil: como $h \\cdot d_k = d_{\\text{model}}$, as matrizes $W_Q, W_K, W_V, W_O$ somam sempre $4 d_{\\text{model}}^2$ pesos, sem depender do número de cabeças $h$. No código de produção, empilhamos todas as projeções $Q, K, V$ em matrizes únicas e usamos \`reshape\` e \`transpose\` para rodar as $h$ cabeças numa única multiplicação em lote (*batched GEMM*) na GPU.`,
            callout: {
              type: 'fun',
              title: 'O que cabeças reais aprendem',
              content:
                'Pesquisas de interpretabilidade mecanicista (Olsson et al., 2022) encontraram os circuitos de Induction Heads: uma cabeça numa camada anterior copia dados do token precedente, e outra cabeça numa camada posterior (não necessariamente a seguinte) reconhece padrões \`[A][B] ... [A]\` e eleva a chance de prever \`[B]\`. Há evidência causal forte de que esses circuitos sustentam boa parte do *In-Context Learning* em modelos pequenos, além de evidência correlacional relevante em modelos maiores.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Atenção por produto escalar e múltiplas cabeças',
          formulaLatex:
            '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V, \\qquad \\text{MHA}(X) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h) W_O',
          explanation:
            'Cada linha $i$ de $Q K^\\top / \\sqrt{d_k}$ guarda as afinidades com variância controlada entre o token $i$ e todas as chaves $K$. O Softmax por linha transforma essas pontuações em pesos não negativos que somam $1$, gerando uma média ponderada das linhas de $V$. Na MHA, $h$ cabeças repetem essa conta em subespaços próprios e a matriz $W_O$ combina o resultado.',
          symbolGlossary: [
            {
              symbol: 'Q \\in \\mathbb{R}^{T \\times d_k}',
              meaning: 'Matriz de Queries (consultas)',
              intuition: 'Representa o que cada token procura no restante da sequência.',
            },
            {
              symbol: 'K \\in \\mathbb{R}^{T \\times d_k}',
              meaning: 'Matriz de Keys (chaves)',
              intuition: 'Funciona como a etiqueta de busca que cada token expõe para ser encontrado.',
            },
            {
              symbol: 'V \\in \\mathbb{R}^{T \\times d_v}',
              meaning: 'Matriz de Values (valores)',
              intuition: 'Guarda o conteúdo que o token entrega quando recebe atenção.',
            },
            {
              symbol: '\\sqrt{d_k}',
              meaning: 'Raiz quadrada da dimensão das chaves',
              intuition: 'Fator de escala que mantém em $1$ a variância dos produtos escalares.',
            },
            {
              symbol: 'W_O \\in \\mathbb{R}^{(h d_v) \\times d_{\\text{model}}}',
              meaning: 'Matriz de projeção de saída',
              intuition: 'Reúne as saídas paralelas das $h$ cabeças num único vetor por token.',
            },
          ],
          workedExample: {
            title: 'Autoatenção à mão para 2 tokens com d_k = 4',
            steps: [
              'Considere $T = 2$ tokens com $d_k = 4$ (então $\\sqrt{d_k} = 2$) e $d_v = 2$: $Q = \\begin{pmatrix} 2 & 0 & 2 & 0 \\\\ 0 & 2 & 0 & 2 \\end{pmatrix}$, $K = \\begin{pmatrix} 1 & 0 & 1 & 0 \\\\ 0 & 1 & 0 & 1 \\end{pmatrix}$ e $V = \\begin{pmatrix} 10 & 0 \\\\ 0 & 20 \\end{pmatrix}$.',
              'Calculamos o produto escalar bruto $S = Q K^\\top$. Para o token 1, $q_1 \\cdot k_1 = 2(1) + 0 + 2(1) + 0 = 4$ e $q_1 \\cdot k_2 = 0$. Por simetria, $S = \\begin{pmatrix} 4 & 0 \\\\ 0 & 4 \\end{pmatrix}$.',
              'Dividimos por $\\sqrt{d_k} = 2$ e obtemos $S_{\\text{esc}} = S / 2 = \\begin{pmatrix} 2 & 0 \\\\ 0 & 2 \\end{pmatrix}$. Sem essa divisão, $e^4 \\approx 54{,}6$ já concentraria $98{,}2\\%$ num só item; após escalar, $e^2 \\approx 7{,}3891$.',
              'Aplicamos Softmax linha a linha. Na linha 1, $w_{11} = \\frac{e^2}{e^2 + e^0} = \\frac{7{,}3891}{8{,}3891} \\approx 0{,}8808$ e $w_{12} = \\frac{1}{8{,}3891} \\approx 0{,}1192$, resultando em $W \\approx \\begin{pmatrix} 0{,}8808 & 0{,}1192 \\\\ 0{,}1192 & 0{,}8808 \\end{pmatrix}$.',
              'Fazemos a média ponderada $O = W V$: o token 1 recebe $0{,}8808 \\cdot [10, 0] + 0{,}1192 \\cdot [0, 20] = [8{,}8080, \\; 2{,}3841]$ e o token 2 recebe $[1{,}1920, \\; 17{,}6159]$.',
            ],
            conclusion:
              'Cada token absorve a maior parte do valor da chave mais alinhada (88,08%), mas mantém 11,92% de mistura com o vizinho, o que deixa gradientes ativos circulando entre os dois.',
          },
        },
        codeExample: {
          title: 'Autoatenção escalada e múltiplas cabeças em NumPy',
          language: 'python',
          description:
            'O script compara a entropia do Softmax com e sem a divisão por 1/sqrt(d_k) para d_k = 128 e depois executa uma camada completa de Multi-Head Attention em NumPy.',
          code: `import numpy as np

np.random.seed(42)

def softmax(x, axis=-1):
    x_shift = x - np.max(x, axis=axis, keepdims=True)
    exp_x = np.exp(x_shift)
    return exp_x / np.sum(exp_x, axis=axis, keepdims=True)

def scaled_dot_product_attention(Q, K, V, scale=True):
    d_k = Q.shape[-1]
    scores = Q @ np.swapaxes(K, -2, -1)
    if scale:
        scores = scores / np.sqrt(d_k)
    weights = softmax(scores, axis=-1)
    return weights @ V, weights

# 1) Experimento de saturacao do Softmax com d_k = 128
T, d_k = 6, 128
q_rand = np.random.randn(T, d_k)
k_rand = np.random.randn(T, d_k)
v_rand = np.random.randn(T, d_k)

_, w_unscaled = scaled_dot_product_attention(q_rand, k_rand, v_rand, scale=False)
_, w_scaled = scaled_dot_product_attention(q_rand, k_rand, v_rand, scale=True)

ent_unscaled = -np.mean(np.sum(w_unscaled * np.log(w_unscaled + 1e-12), axis=-1))
ent_scaled = -np.mean(np.sum(w_scaled * np.log(w_scaled + 1e-12), axis=-1))
print(f"Sem escala -> max_peso medio: {w_unscaled.max(axis=-1).mean():.4f} | entropia: {ent_unscaled:.4f} nats")
print(f"Com 1/sqrt(d_k) -> max_peso medio: {w_scaled.max(axis=-1).mean():.4f} | entropia: {ent_scaled:.4f} nats")

# 2) Multi-Head Attention (h = 4, d_model = 16 -> d_head = 4)
def multi_head_attention(X, W_q, W_k, W_v, W_o, num_heads):
    seq_len, d_model = X.shape
    d_head = d_model // num_heads
    Q = (X @ W_q).reshape(seq_len, num_heads, d_head).transpose(1, 0, 2)
    K = (X @ W_k).reshape(seq_len, num_heads, d_head).transpose(1, 0, 2)
    V = (X @ W_v).reshape(seq_len, num_heads, d_head).transpose(1, 0, 2)
    out_heads, _ = scaled_dot_product_attention(Q, K, V, scale=True)
    concat = out_heads.transpose(1, 0, 2).reshape(seq_len, d_model)
    return concat @ W_o

X = np.random.randn(5, 16)
W_q, W_k, W_v, W_o = [np.random.randn(16, 16) * 0.25 for _ in range(4)]
Y = multi_head_attention(X, W_q, W_k, W_v, W_o, num_heads=4)
print(f"MHA entrada: {X.shape} -> saida: {Y.shape} | norma media: {np.linalg.norm(Y, axis=-1).mean():.4f}")`,
          expectedOutput: `Sem escala -> max_peso medio: 0.9664 | entropia: 0.1321 nats
Com 1/sqrt(d_k) -> max_peso medio: 0.3861 | entropia: 1.5158 nats
MHA entrada: (5, 16) -> saida: (5, 16) | norma media: 2.3386`,
        },
        commonPitfalls: [
          {
            myth: 'Os pesos de atenção explicam por si sós por que o modelo escolheu uma resposta.',
            reality:
              'A atenção apenas roteia sinais entre camadas. Conexões residuais, camadas FFN/MLP e a magnitude dos vetores $V$ (além dos pesos $W$) pesam muito no resultado. Olhar os pesos ajuda a investigar, mas não prova causa isoladamente.',
          },
          {
            myth: 'Aumentar o número de cabeças $h$ mantendo $d_{\\text{model}}$ fixo multiplica os parâmetros do bloco.',
            reality:
              'Como $d_k = d_{\\text{model}} / h$, as matrizes empilhadas $W_Q, W_K, W_V, W_O$ seguem com dimensão $d_{\\text{model}} \\times d_{\\text{model}}$ cada. O bloco de atenção continua com $4 d_{\\text{model}}^2$ parâmetros, mudando só a divisão em subespaços.',
          },
          {
            myth: 'A autoatenção sabe a ordem das palavras sozinha porque lê da esquerda para a direita.',
            reality:
              'O produto escalar $QK^\\top$ trata os tokens como um conjunto sem ordem. Sem codificação posicional nem máscara causal, "cachorro morde homem" e "homem morde cachorro" geram os mesmos vetores, só trocados de posição.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que dividimos o produto escalar $QK^\\top$ por $\\sqrt{d_k}$ antes de aplicar o Softmax?',
            options: [
              'Para manter a variância dos logits em $O(1)$, evitando saturação do Softmax e gradientes fracos.',
              'Para baixar o custo da matriz de atenção de $O(T^2 d_k)$ para $O(T \\sqrt{d_k})$ em textos longos.',
              'Para obrigar o produto escalar entre consultas e chaves a ficar no intervalo $[-1, 1]$, como no cosseno.',
              'Para bloquear tokens passados de enviar informação ao futuro antes de entrar a máscara triangular.',
            ],
            correctIndex: 0,
            explanation:
              'Com coordenadas independentes de variância $1$, a soma de $d_k$ produtos tem variância $d_k$. Dividir por $\\sqrt{d_k}$ devolve a variância para $1$ e mantém o Softmax fora da faixa saturada onde a Jacobiana quase zera.',
          },
          {
            question:
              'Um bloco de Multi-Head Attention tem $d_{\\text{model}} = 512$. Se trocarmos de $h = 8$ cabeças ($d_k = 64$) para $h = 16$ cabeças ($d_k = 32$), o que muda no total de parâmetros em $W_Q, W_K, W_V, W_O$?',
            options: [
              'O total dobra, pois o modelo passa a guardar o dobro de matrizes $Q, K, V$ separadas em cada camada.',
              'O total cai pela metade, já que a dimensão $d_k$ de cada cabeça foi reduzida de $64$ para $32$ nas projeções.',
              'Fica igual ($4 \\times 512^2 = 1.048.576$), pois $h \\cdot d_k$ segue igual a $d_{\\text{model}}$.',
              'Cresce só na matriz de saída $W_O$, que precisa projetar a junção de $16$ cabeças no lugar de $8$.',
            ],
            correctIndex: 2,
            explanation:
              'Cada cabeça usa projeções de tamanho $d_{\\text{model}} \\times (d_{\\text{model}}/h)$. Somando as $h$ cabeças, cada uma das quatro matrizes $W_Q, W_K, W_V, W_O$ continua com $d_{\\text{model}}^2$ parâmetros.',
          },
          {
            question:
              'O que ocorre ao passar uma sequência embaralhada por uma permutação $P$ numa camada pura de autoatenção (sem posição nem máscara causal)?',
            options: [
              'A matriz $Q K^\\top$ perde compatibilidade com $V$ e gera vetores nulos depois do Softmax.',
              'A projeção de saída $W_O$ desfaz o embaralhamento e devolve a ordem sintática original.',
              'A saída vem igual à original na mesma ordem, porque a atenção é invariante à permutação.',
              'A saída traz os mesmos vetores de antes, mas na ordem definida pela permutação $P$.',
            ],
            correctIndex: 3,
            explanation:
              'Sem sinais de posição nem máscara causal, trocar $X$ por $P X$ leva $(P Q)(P K)^\\top = P(Q K^\\top)P^\\top$ e devolve $P \\cdot \\text{Attn}(X)$. Essa propriedade chama-se equivariância a permutações.',
          },
        ],
        references: [
          {
            title: 'Attention Is All You Need (Vaswani et al., 2017)',
            url: 'https://arxiv.org/abs/1706.03762',
            kind: 'paper',
          },
          {
            title: 'In-context Learning and Induction Heads (Olsson et al., 2022)',
            url: 'https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html',
            kind: 'paper',
          },
          {
            title: 'PyTorch Docs — scaled_dot_product_attention',
            url: 'https://pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html',
            kind: 'docs',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 7.2
      // ---------------------------------------------------------------------
      {
        id: 'w7-l2',
        weekId: 7,
        number: '7.2',
        title: 'Posição dos tokens, RoPE e máscara causal',
        tagline:
          'Você vai codificar ordem e distância relativa com RoPE e bloquear tokens futuros com a máscara causal.',
        durationMin: 55,
        intuition: {
          hook: 'Na Aula 7.1 vimos que a autoatenção trata a frase como um saco de tokens sem ordem. Ainda assim, modelos como Llama 3 e DeepSeek sabem que um parêntese aberto há 32.000 tokens ainda espera fechamento e nunca espiam a próxima palavra no treino. Dois mecanismos resolvem isso: codificação posicional para marcar distâncias e máscara causal para travar o futuro.',
          analogyTitle: 'Ponteiros de relógio em velocidades diferentes',
          analogyBody:
            'Cada token carrega um conjunto de ponteiros de relógio girando em velocidades distintas: um rápido gira $60^\\circ$ por palavra para notar vizinhos, um médio gira $5^\\circ$ para acompanhar a frase e um lento gira $0{,}1^\\circ$ para medir distâncias entre parágrafos. No RoPE, em vez de somar um carimbo fixo ao vetor da palavra, giramos $Q$ e $K$ pelo ângulo correspondente à posição do token. Quando você calcula o produto escalar entre dois tokens, a posição absoluta desaparece e sobra apenas a diferença entre os ponteiros, isto é, a distância relativa $m - n$.',
          keyTakeaways: [
            'Codificações sinusoidais somam ondas de várias frequências aos embeddings de entrada, mas misturam conteúdo com posição absoluta e extrapolam mal além do contexto visto no treino.',
            'O RoPE aplica rotações 2D ortogonais sobre $Q$ e $K$ em cada camada, fazendo $\\langle R_m q, R_n k \\rangle$ depender apenas da distância relativa $m - n$ sem alterar normas.',
            'Ajustar a base $\\theta$ e escalar faixas de frequência no RoPE (como no YaRN e no Llama 3.1) estende a janela de contexto sem treinar tudo novamente.',
            'A máscara causal soma $-\\infty$ ao triângulo superior antes do Softmax, evitando vazamento do futuro durante o treino paralelo com Teacher Forcing.',
          ],
        },
        sections: [
          {
            title: 'Da falta de ordem à codificação sinusoidal',
            body: `No Transformer original de 2017, Vaswani et al. quebraram a simetria de permutação somando um vetor posicional fixo $PE_{pos} \\in \\mathbb{R}^{d_{\\text{model}}}$ ao embedding do token na entrada da rede:

$$PE_{(pos, 2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i / d_{\\text{model}}}}\\right), \\qquad PE_{(pos, 2i+1)} = \\cos\\!\\left(\\frac{pos}{10000^{2i / d_{\\text{model}}}}\\right)$$

A ideia funciona como um contador contínuo em várias escalas. As primeiras dimensões oscilam rápido (alta frequência, distinguindo vizinhos próximos), enquanto as últimas oscilam devagar (baixa frequência, separando trechos distantes). Pelas identidades trigonométricas de soma de ângulos, $PE_{pos + \\Delta}$ pode ser escrito como uma transformação linear fixa de $PE_{pos}$.

Essa estratégia aditiva e absoluta traz dois limites práticos em contextos longos. Como o sinal de posição é somado uma só vez na camada $0$, ele precisa dividir o mesmo vetor com o significado do token ao longo de dezenas de camadas residuais. Além disso, quando o modelo encontra posições $pos$ muito maiores do que as vistas no pré-treinamento (por exemplo, treinou em 4k e testa em 32k), as fases caem em combinações inéditas e a perplexidade dispara.`,
            callout: {
              type: 'tip',
              title: 'Por que distância relativa importa mais',
              content:
                'Na língua natural, a ligação entre um adjetivo e seu substantivo depende de estarem a $1$ ou $2$ tokens de distância. Pouco importa se a frase apareceu na posição $12$ ou na posição $12.012$ do documento.',
            },
          },
          {
            title: 'Rotações 2D do RoPE e janelas mais longas',
            body: `Proposto por Su et al. (*RoFormer*, 2021) e adotado por famílias como Llama, Qwen, DeepSeek, Mistral e Gemma, o **RoPE** (*Rotary Position Embedding*) troca a soma na entrada por uma rotação multiplicativa aplicada somente a $Q$ e $K$ dentro de cada camada de atenção, sem tocar em $V$.

Agrupamos as $d_k$ coordenadas de cada cabeça em $d_k/2$ pares bidimensionais $(x_{2i}, x_{2i+1})$, o que equivale a números complexos $z_i = x_{2i} + \\mathrm{i}\\, x_{2i+1}$. Para um token na posição $m$, giramos o $i$-ésimo par pelo ângulo $m \\theta_i$, com frequências em progressão geométrica:

$$\\theta_i = b^{-2i / d_k}, \\qquad i \\in \\{0, 1, \\dots, d_k/2 - 1\\}$$

Na forma complexa, multiplicar por $e^{\\mathrm{i} m \\theta_i}$ preserva a norma euclidiana ($\\|R_m q\\| = \\|q\\|$) e faz o produto interno entre a query na posição $m$ e a key na posição $n$ obedecer a:

$$\\text{Re}\\!\\left[ (q_i e^{\\mathrm{i} m \\theta_i}) \\overline{(k_i e^{\\mathrm{i} n \\theta_i})} \\right] = \\text{Re}\\!\\left[ q_i \\bar{k}_i e^{\\mathrm{i} (m - n) \\theta_i} \\right]$$

A posição absoluta some, e só a diferença relativa $m - n$ permanece. Para estender o contexto além do pré-treinamento, ajustam-se a base $b$ (chamada \`rope_theta\`) e as faixas de frequência. O Llama 3 8B, por exemplo, foi pré-treinado com \`rope_theta\` $= 500.000$ e janela original de $8.192$ tokens. No Llama 3.1, para chegar a $128\\text{k}$ tokens, aplicou-se um escalonamento suave por faixas de frequência (inspirado no **YaRN**) com fator de escala $8$ sobre o comprimento original de $8.192$, mantendo as frequências altas intactas para relações locais e desacelerando as frequências baixas para evitar voltas ambíguas em documentos longos.`,
            callout: {
              type: 'math',
              title: 'Rotações ortogonais mantêm a escala',
              content:
                'Como toda matriz de rotação 2D satisfaz $R_m^\\top R_m = I$ e $R_m^\\top R_n = R_{n-m}$, o RoPE não infla nem encolhe as ativações e custa $O(T d_k)$, bem menos que o $O(T^2 d_k)$ da atenção.',
            },
          },
          {
            title: 'A máscara causal no treino paralelo',
            body: `Modelos *decoder-only* (GPT, Claude, Llama, DeepSeek) aprendem a prever o próximo token $P(x_t \\mid x_1, \\dots, x_{t-1})$. No treinamento, entregamos a sequência inteira $(x_1, \\dots, x_T)$ de uma vez à GPU para calcular todas as $T$ perdas em paralelo, técnica chamada de **Teacher Forcing** (fornecer o histórico verdadeiro em cada posição).

Sem travas, porém, o token na posição $t$ poderia consultar as chaves e valores de $t+1$, copiar a resposta do futuro e derrubar a perda perto de zero sem aprender linguagem. Para barrar isso, somamos uma **máscara causal** triangular superior $M \\in \\mathbb{R}^{T \\times T}$ aos logits antes do Softmax:

$$M_{ij} = \\begin{cases} 0 & \\text{se } j \\le i \\\\ -\\infty & \\text{se } j > i \\end{cases}, \\qquad W = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}} + M\\right)$$

Como $\\exp(-\\infty) = 0$, toda posição acima da diagonal principal zera exatamente. O denominador do Softmax na linha $i$ soma apenas sobre o passado permitido $j \\in \\{1, \\dots, i\\}$, produzindo uma distribuição de probabilidade válida que soma $1$.`,
            callout: {
              type: 'warning',
              title: 'Mascarar depois do Softmax vaza o futuro',
              content:
                'Se você zerar o triângulo superior depois do Softmax, o denominador já terá incluído os logits futuros, vazando sinal pelo gradiente, e as linhas deixarão de somar $1$. Some sempre $-\\infty$ (ou um valor muito negativo como \`-1e9\`) nos logits antes do Softmax.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Rotações 2D do RoPE e deslocamento relativo',
          formulaLatex:
            '\\langle R_{\\Theta, m} q, \\; R_{\\Theta, n} k \\rangle = q^\\top R_{\\Theta, n - m} k, \\qquad R_m^{(i)} = \\begin{pmatrix} \\cos(m\\theta_i) & -\\sin(m\\theta_i) \\\\ \\sin(m\\theta_i) & \\cos(m\\theta_i) \\end{pmatrix}',
          explanation:
            'A matriz bloco-diagonal $R_{\\Theta, m}$ aplica uma rotação ortogonal de ângulo $m \\theta_i$ em cada par consecutivo de coordenadas de $q$ e $k$. Como $R_m^\\top R_n = R_{n-m}$, a pontuação de atenção entre os tokens $m$ e $n$ depende apenas da distância relativa $m - n$.',
          symbolGlossary: [
            {
              symbol: 'R_{\\Theta, m}',
              meaning: 'Matriz bloco-diagonal de rotação na posição $m$',
              intuition: 'Gira cada par 2D do vetor pelo ângulo proporcional à posição $m$.',
            },
            {
              symbol: '\\theta_i = b^{-2i / d_k}',
              meaning: 'Velocidade angular do $i$-ésimo plano 2D',
              intuition: 'Frequências rápidas medem distâncias curtas; frequências lentas medem distâncias longas.',
            },
            {
              symbol: 'm - n',
              meaning: 'Deslocamento relativo entre Query e Key',
              intuition: 'Quantos tokens separam quem pergunta ($m$) de quem responde ($n$).',
            },
            {
              symbol: 'M_{ij}',
              meaning: 'Máscara causal aditiva',
              intuition: 'Barreira $-\\infty$ que bloqueia atenção a posições futuras ($j > i$).',
            },
          ],
          workedExample: {
            title: 'Conferindo à mão que RoPE depende só de m - n',
            steps: [
              'Considere um único par 2D ($d_k = 2$) com frequência $\\theta_0 = \\frac{\\pi}{6}$ ($30^\\circ$ por token) e os vetores $q = [1, 0]^\\top$ e $k = [1, 0]^\\top$.',
              'No Caso A, pegamos as posições $m = 3$ e $n = 1$ (distância relativa $m - n = 2$). Giramos $q$ por $3 \\times 30^\\circ = 90^\\circ \\implies R_3 q = [\\cos 90^\\circ, \\sin 90^\\circ]^\\top = [0, 1]^\\top$.',
              'Giramos $k$ por $1 \\times 30^\\circ = 30^\\circ \\implies R_1 k = [\\cos 30^\\circ, \\sin 30^\\circ]^\\top = [\\frac{\\sqrt{3}}{2}, \\frac{1}{2}]^\\top \\approx [0{,}8660, \\; 0{,}5000]^\\top$.',
              'O produto escalar no Caso A fica $(R_3 q) \\cdot (R_1 k) = 0 \\cdot 0{,}8660 + 1 \\cdot 0{,}5000 = 0{,}5000 = \\cos(60^\\circ) = \\cos((3 - 1) \\cdot 30^\\circ)$.',
              'No Caso B, deslocamos os dois tokens para $m = 10$ e $n = 8$ (mesma distância $m - n = 2$): $R_{10} q = [\\cos 300^\\circ, \\sin 300^\\circ]^\\top = [0{,}5, -0{,}8660]^\\top$ e $R_8 k = [\\cos 240^\\circ, \\sin 240^\\circ]^\\top = [-0{,}5, -0{,}8660]^\\top$. O produto escalar dá $(0{,}5)(-0{,}5) + (-0{,}8660)(-0{,}8660) = -0{,}25 + 0{,}75 = 0{,}5000$.',
            ],
            conclusion:
              'Mesmo movendo os tokens do começo da frase ($3, 1$) para outra região ($10, 8$), o produto escalar após o RoPE permanece exatamente igual a $0{,}5000$, pois a distância relativa $m - n = 2$ não mudou.',
          },
        },
        codeExample: {
          title: 'RoPE relativo e atenção causal em NumPy',
          language: 'python',
          description:
            'O script implementa apply_rope de forma vetorizada, verifica que o produto escalar entre posições deslocadas coincide dentro de 1e-12 (precisão de máquina) e monta a máscara causal antes do Softmax.',
          code: `import numpy as np

np.random.seed(7)

def apply_rope(x, positions, base=10000.0):
    # x: (T, d_head), com d_head par
    d = x.shape[-1]
    freqs = base ** (-np.arange(0, d, 2) / d)
    angles = np.outer(positions, freqs)  # (T, d/2)
    cos_a, sin_a = np.cos(angles), np.sin(angles)
    x_even, x_odd = x[:, 0::2], x[:, 1::2]
    out = np.empty_like(x)
    out[:, 0::2] = x_even * cos_a - x_odd * sin_a
    out[:, 1::2] = x_even * sin_a + x_odd * cos_a
    return out

q_vec = np.random.randn(1, 8)
k_vec = np.random.randn(1, 8)

# Mesmo deslocamento relativo (m - n = 5) em posicoes absolutas distintas
dot_a = (apply_rope(q_vec, [8]) @ apply_rope(k_vec, [3]).T).item()
dot_b = (apply_rope(q_vec, [105]) @ apply_rope(k_vec, [100]).T).item()
print(f"RoPE <q_8, k_3>     = {dot_a:.6f}")
print(f"RoPE <q_105, k_100> = {dot_b:.6f}")
print(f"Erro absoluto < 1e-12? {abs(dot_a - dot_b) < 1e-12}")

# Mascara causal aplicada ANTES do Softmax
T, d_k = 4, 8
Q = apply_rope(np.random.randn(T, d_k), np.arange(T))
K = apply_rope(np.random.randn(T, d_k), np.arange(T))
logits = (Q @ K.T) / np.sqrt(d_k)
causal_mask = np.triu(np.full((T, T), -np.inf), k=1)
scores_masked = logits + causal_mask
exp_s = np.exp(scores_masked - np.max(scores_masked, axis=-1, keepdims=True))
attn = exp_s / np.sum(exp_s, axis=-1, keepdims=True)
print("Matriz de atencao causal (triangulo superior zerado):")
print(np.round(attn, 3))`,
          expectedOutput: `RoPE <q_8, k_3>     = 1.180288
RoPE <q_105, k_100> = 1.180288
Erro absoluto < 1e-12? True
Matriz de atencao causal (triangulo superior zerado):
[[1.    0.    0.    0.   ]
 [0.561 0.439 0.    0.   ]
 [0.061 0.068 0.87  0.   ]
 [0.046 0.844 0.101 0.009]]`,
        },
        commonPitfalls: [
          {
            myth: 'O RoPE é somado ao embedding de entrada do mesmo jeito que a codificação sinusoidal de 2017.',
            reality:
              'O RoPE não é somado nem entra na camada de embedding. Ele aplica uma rotação multiplicativa apenas em $Q$ e $K$ dentro de cada camada de atenção, deixando $V$ sem rotação.',
          },
          {
            myth: 'Para estender o contexto de 8k para 128k tokens num LLM com RoPE, é preciso treinar o modelo inteiro desde o início.',
            reality:
              'Ajustando a base de frequências ou escalando faixas suavemente (como no YaRN e no Llama 3.1) e fazendo um treino contínuo em documentos longos com uma fração pequena dos tokens originais, as cabeças de atenção se adaptam sem começar tudo de novo.',
          },
          {
            myth: 'A máscara causal impede a GPU de treinar as posições da sequência em paralelo.',
            reality:
              'A máscara causal existe justamente para permitir o treino paralelo de todas as $T$ posições ao mesmo tempo sem vazar tokens futuros. Apenas a geração na inferência ocorre um token por vez.',
          },
        ],
        miniQuiz: [
          {
            question: 'Em quais vetores o RoPE atua dentro de um bloco Transformer?',
            options: [
              'Nos embeddings de entrada, somando senos e cossenos antes da primeira normalização.',
              'Em $Q$, $K$ e $V$ de cada camada de atenção para manter o mesmo ângulo no fluxo residual.',
              'Apenas em $Q$ e $K$ em cada camada de atenção, deixando $V$ sem rotação.',
              'Na projeção final de vocabulário (LM Head), logo antes do Softmax do próximo token.',
            ],
            correctIndex: 2,
            explanation:
              'O RoPE gira apenas $Q$ e $K$ para que o produto escalar $\\langle R_m q, R_n k \\rangle$ dependa da distância relativa $m - n$. Girar $V$ alteraria o conteúdo somado à via residual.',
          },
          {
            question:
              'Na atenção causal, por que somamos $-\\infty$ às posições $j > i$ nos logits antes do Softmax em vez de zerar depois?',
            options: [
              'Porque $\\exp(-\\infty) = 0$ remove o futuro dos pesos e do denominador, mantendo soma $1$ sem vazamento.',
              'Porque multiplicar a matriz de probabilidades por zero após o Softmax provoca divisão por zero no gradiente.',
              'Porque a exponencial do Softmax não aceita logits negativos na entrada sem gerar estouro numérico em FP16.',
              'Porque zerar depois dá o mesmo resultado matemático, mas exige o dobro de memória HBM para guardar a máscara.',
            ],
            correctIndex: 0,
            explanation:
              'Se o Softmax rodar antes da máscara, os logits futuros entram no denominador $\\sum_j e^{s_{ij}}$, contaminando probabilidades e gradientes das posições passadas e impedindo a linha de somar $1$.',
          },
          {
            question:
              'Num LLM com RoPE, como se comparam $\\langle R_{50} q, R_{42} k \\rangle$ e $\\langle R_{1008} q, R_{1000} k \\rangle$ para os mesmos vetores $q$ e $k$?',
            options: [
              'O segundo produto é menor porque o ângulo cresce com a posição absoluta e encolhe a norma de $q$.',
              'Os dois são iguais, pois têm o mesmo deslocamento relativo $m - n = 8$.',
              'O segundo produto cresce na razão $1008 / 50$ por acumular giros em todas as faixas de frequência.',
              'Só dão igual quando $q$ e $k$ têm norma unitária e a base `rope_theta` vale exatamente $10.000$.',
            ],
            correctIndex: 1,
            explanation:
              'Pela ortogonalidade das rotações 2D, $(R_m q)^\\top (R_n k) = q^\\top R_{n-m} k$. Como $50 - 42 = 1008 - 1000 = 8$, os dois produtos internos são exatamente iguais.',
          },
        ],
        references: [
          {
            title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding (Su et al., 2021)',
            url: 'https://arxiv.org/abs/2104.09864',
            kind: 'paper',
          },
          {
            title: 'YaRN: Efficient Context Window Extension of Large Language Models (Peng et al., 2023)',
            url: 'https://arxiv.org/abs/2309.00071',
            kind: 'paper',
          },
          {
            title: 'The Llama 3 Herd of Models (Llama Team, 2024)',
            url: 'https://arxiv.org/abs/2407.21783',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 7.3
      // ---------------------------------------------------------------------
      {
        id: 'w7-l3',
        weekId: 7,
        number: '7.3',
        title: 'As peças internas de um LLM moderno',
        tagline:
          'Identifique o que mudou desde o Transformer de 2017 e qual gargalo cada bloco resolve.',
        durationMin: 60,
        intuition: {
          hook: 'Pegue o diagrama do Transformer original de 2017 e compare com o código do Llama 3, do Qwen 2.5 ou do DeepSeek-V3. A normalização mudou de lugar e de fórmula, a camada densa ganhou um portão multiplicativo, a atenção passou a compartilhar chaves e vários modelos trocaram blocos únicos por especialistas ativados sob demanda. Cada troca dessas ataca um problema concreto de estabilidade, memória de vídeo ou velocidade.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Pre-RMSNorm estabiliza redes muito profundas com menos dependência de warmups sensíveis e pula o cálculo da média da LayerNorm.',
            'SwiGLU usa um portão multiplicativo suave ($\\text{SiLU}(xW_{\\text{gate}}) \\odot xW_{\\text{up}}$) e costuma ajustar $d_{\\text{ff}} \\approx \\frac{8}{3}d_{\\text{model}}$ para manter o total de parâmetros parecido com o da FFN clássica.',
            'GQA encolhe o KV Cache em $4\\times$ a $8\\times$ compartilhando chaves e valores entre grupos de queries, enquanto MoE separa capacidade total (VRAM) de custo por token (FLOPs ativos).',
            'Mamba (Selective SSM) atinge custo linear $O(T)$ ao tornar as matrizes de transição dependentes da entrada, motivando tanto modelos recorrentes puros quanto híbridos com atenção.',
          ],
        },
        sections: [
          {
            title: 'Normalização antes da camada e bloco SwiGLU',
            body: `No Transformer clássico de 2017, a normalização vinha depois da soma residual (Post-LN): $x_{l+1} = \\text{LN}(x_l + F(x_l))$. Quando a pilha passa de 80 camadas, os gradientes perto da saída oscilam demais e exigem ajustes delicados de *learning rate warmup* (aquecimento gradual da taxa de aprendizado). Por isso os LLMs atuais adotam Pre-Norm com **RMSNorm** (*Root Mean Square Layer Normalization*, Zhang & Sennrich, 2019):

$$x_{l+1} = x_l + F\\big(\\text{RMSNorm}(x_l)\\big), \\qquad \\text{RMSNorm}(x) = \\frac{x}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^d x_i^2 + \\epsilon}} \\odot \\gamma$$

A RMSNorm tira a subtração da média e o termo de viés da LayerNorm. Na prática, manter a escala controlada (e não deslocar pela média) é o que mais ajuda na estabilidade, e pular a média simplifica a conta e reduz sincronizações de memória na GPU.

Na subcamada Feed-Forward (FFN, a rede densa aplicada a cada posição separadamente, onde mora boa parte dos parâmetros), a sequência \`Linear -> ReLU -> Linear\` foi trocada pelo **SwiGLU** (Shazeer, 2020):

$$\\text{SwiGLU}(x) = \\big(\\text{SiLU}(x W_{\\text{gate}}) \\odot (x W_{\\text{up}})\\big) W_{\\text{down}}, \\qquad \\text{SiLU}(u) = \\frac{u}{1 + e^{-u}}$$

Como o SwiGLU usa três matrizes ($W_{\\text{gate}}, W_{\\text{up}}, W_{\\text{down}}$) no lugar de duas ($2 \\times 4 d_{\\text{model}}^2 = 8 d_{\\text{model}}^2$), para manter o orçamento de parâmetros igual reduz-se a largura interna de $4 d_{\\text{model}}$ para $\\frac{8}{3} d_{\\text{model}}$, arredondada para múltiplos de 256 na GPU. No Llama 2 7B, por exemplo, $d_{\\text{model}} = 4096$ e $d_{\\text{ff}} = 11008$, o múltiplo de 256 logo acima de $\\frac{8}{3} \\times 4096 \\approx 10923$. Alguns modelos recentes alargam ainda mais essa camada, como o Llama 3 8B ($d_{\\text{ff}} = 14336 = 3{,}5 \\times 4096$), reinvestindo na FFN os parâmetros economizados na atenção com GQA.`,
            callout: {
              type: 'tip',
              title: 'Por que a via residual limpa ajuda o treino',
              content:
                'No Pre-RMSNorm, a saída após $L$ camadas é $x_0 + \\sum_{l=1}^L F_l(\\text{RMSNorm}(x_{l-1}))$. No backpropagation, o gradiente volta direto da perda até a primeira camada pelo termo identidade $I$, reduzindo gargalos em pilhas muito profundas.',
            },
          },
          {
            title: 'Atenção agrupada e mistura de especialistas',
            body: `Na inferência de textos longos, um dos principais limites é a memória gasta pelo **KV Cache**, que guarda os vetores $K$ e $V$ dos tokens anteriores para evitar recálculo. A **Grouped-Query Attention** (GQA, Ainslie et al., 2023) fica no meio do caminho entre dois extremos. Na MHA tradicional, cada cabeça de query tem seu par próprio de chave e valor ($H_{kv} = H_q$), o que consome mais cache. Na Multi-Query Attention (MQA), todas as queries dividem um único par ($H_{kv} = 1$), economizando muita memória, mas às vezes perdendo qualidade em escala.

A GQA reparte as $H_q$ cabeças de query em $G = H_{kv}$ grupos compartilhados. No Llama 3 70B ($H_q = 64, H_{kv} = 8$), o KV Cache fica $8\\times$ menor com qualidade próxima à da MHA. Arquiteturas como o DeepSeek-V3 vão além com a Multi-Head Latent Attention (MLA), que comprime $K$ e $V$ num vetor latente de dimensão reduzida.

Para crescer o total de parâmetros sem multiplicar o trabalho por token, vários modelos trocam a FFN densa por **Sparse Mixture of Experts** (MoE). Em vez de um bloco único gigante, existem $N$ redes especialistas $E_1, \\dots, E_N$ e um roteador linear $g(x) = x W_r$ que aciona apenas os Top-$k$ especialistas ($k \\ll N$) para cada token. O Mixtral 8×7B tem $46{,}7\\text{B}$ parâmetros no total, mas usa só $2$ de $8$ especialistas por token (cerca de $12{,}9\\text{B}$ ativos). O DeepSeek-V3 soma $671\\text{B}$ parâmetros (256 especialistas roteados mais 1 compartilhado por camada MoE) e ativa apenas $37\\text{B}$ por token.

Se o roteador passar a mandar quase todos os tokens para os mesmos poucos especialistas, o restante fica sem treino, problema chamado de colapso de roteamento. Para evitar isso, usa-se uma perda auxiliar de balanceamento de carga (*auxiliary load-balancing loss*) ou um ajuste dinâmico de viés sem perda auxiliar (*auxiliary-loss-free balancing*, adotado no DeepSeek-V3).`,
            callout: {
              type: 'math',
              title: 'Em MoE, memória de vídeo e FLOPs se separam',
              content:
                'Um MoE como o DeepSeek-V3 faz contas parecidas com as de um modelo denso de ~37B na geração, mas pede VRAM para todos os 671B parâmetros, pois você não sabe de antemão qual especialista o próximo token vai chamar.',
            },
          },
          {
            title: 'Modelos de espaço de estados e Mamba',
            body: `Mesmo com GQA, a atenção custa $O(T^2)$ ao ler o prompt e exige um KV Cache que cresce junto com $T$ durante a geração. Os **State Space Models** (SSMs, modelos de espaço de estados) voltam à ideia de recorrência, mas paralelizável na GPU durante o treino (via *parallel scan* ou dualidade matricial) e com estado de tamanho fixo $O(1)$ por passo na inferência.

A recorrência discreta atualiza um estado latente $h_t \\in \\mathbb{R}^{N}$ a cada token $x_t$:

$$h_t = \\bar{A}_t h_{t-1} + \\bar{B}_t x_t, \\qquad y_t = C_t h_t$$

A ideia central do **Mamba** (S6, Gu & Dao, 2023) e do Mamba-2 foi tornar o passo de discretização $\\Delta_t$ e as matrizes $B_t, C_t$ funções da própria entrada $x_t$, propriedade chamada de seletividade. Quando chega um token pouco informativo, $\\Delta_t$ fica pequeno e $\\bar{A}_t \\approx I$, ignorando a entrada e preservando o estado $h_{t-1}$. Quando surge algo relevante, como uma definição ou variável, $\\Delta_t$ cresce e o modelo sobrescreve o estado para guardar $x_t$.

Apesar de escalar em tempo linear $O(T)$ com memória constante, SSMs puros sofrem em tarefas de cópia literal exata e busca precisa em textos longos, porque comprimem toda a história num vetor de tamanho fixo. Por isso alguns modelos misturam os dois blocos em arquiteturas híbridas (como Jamba, Zamba e Nemotron-H), intercalando camadas Mamba econômicas com camadas de atenção, enquanto vários outros modelos de ponta seguem como Transformers puros com atenção otimizada (GQA ou MLA).`,
            callout: {
              type: 'warning',
              title: 'Estado fixo contra recuperação exata',
              content:
                'Um estado recorrente de tamanho fixo (RNN ou Mamba) comprime o histórico com perdas: gasta pouca memória em textos longos, mas tem dificuldade para resgatar um código arbitrário citado dezenas de milhares de tokens atrás. A atenção mantém acesso direto porque guarda cada token no KV Cache.',
            },
          },
        ],
        mathDeepDive: {
          title: 'RMSNorm e roteamento Top-k em MoE',
          formulaLatex:
            '\\text{RMSNorm}(x) = \\frac{x}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^d x_i^2 + \\epsilon}} \\odot \\gamma, \\qquad \\text{MoE}(x) = \\sum_{e \\in \\text{TopK}(x W_r)} \\tilde{p}_e(x) \\, E_e(x)',
          explanation:
            'A RMSNorm divide o vetor pela sua raiz da média quadrática (RMS) e multiplica por um ganho aprendível $\\gamma$. No MoE esparso, o roteador $x W_r$ escolhe só os $k$ especialistas de maior logit, renormaliza seus pesos com Softmax restrito ao Top-$k$ ($\\tilde{p}_e$) e combina a saída apenas dessas $k$ redes FFN.',
          symbolGlossary: [
            {
              symbol: '\\gamma \\in \\mathbb{R}^d',
              meaning: 'Vetor de ganho aprendível da RMSNorm',
              intuition: 'Deixa a rede devolver a escala adequada a cada canal depois da normalização.',
            },
            {
              symbol: 'W_r \\in \\mathbb{R}^{d \\times N}',
              meaning: 'Matriz do roteador (gating network)',
              intuition: 'Dá uma nota de afinidade do token atual para cada um dos $N$ especialistas.',
            },
            {
              symbol: '\\tilde{p}_e(x)',
              meaning: 'Peso normalizado do especialista $e$ no Top-$k$',
              intuition: 'Define quanto cada especialista escolhido pesa na soma final (os pesos somam $1$).',
            },
            {
              symbol: 'E_e(x)',
              meaning: 'Saída da $e$-ésima rede FFN especialista (em geral SwiGLU)',
              intuition: 'Bloco que só roda quando $e$ entra no conjunto Top-$k$.',
            },
          ],
          workedExample: {
            title: 'RMSNorm e roteamento Top-2 passo a passo',
            steps: [
              'Na parte de RMSNorm, tome $x = [3, -4, 0, 0]$ com $d = 4$, $\\gamma = [1, 1, 1, 1]$ e $\\epsilon \\approx 0$. A média quadrática é $\\frac{3^2 + (-4)^2 + 0 + 0}{4} = \\frac{9 + 16}{4} = 6{,}25$.',
              'Tiramos a raiz quadrada: $\\text{RMS}(x) = \\sqrt{6{,}25} = 2{,}5$. Dividindo cada coordenada por $2{,}5$, chegamos a $\\text{RMSNorm}(x) = [1{,}2, \\; -1{,}6, \\; 0, \\; 0]$. Conferindo, a nova média quadrática dá $(1{,}44 + 2{,}56)/4 = 1{,}0$.',
              'Na parte de MoE Top-2 entre 4 especialistas, suponha que o roteador devolveu $g(x) = [2{,}0, \\; 1{,}0, \\; -1{,}0, \\; 0{,}0]$. Escolhemos os dois maiores: $e = 1$ (logit $2{,}0$) e $e = 2$ (logit $1{,}0$). Os especialistas $3$ e $4$ ficam parados.',
              'Aplicamos Softmax só nos logits escolhidos $[2{,}0, 1{,}0]$: $\\tilde{p}_1 = \\frac{e^2}{e^2 + e^1} = \\frac{1}{1 + e^{-1}} \\approx 0{,}7311$ e $\\tilde{p}_2 = 1 - 0{,}7311 = 0{,}2689$.',
              'Com $E_1(x) = [2, 0]$ e $E_2(x) = [0, 4]$, a saída combinada do MoE fica $0{,}7311 \\cdot [2, 0] + 0{,}2689 \\cdot [0, 4] = [1{,}4621, \\; 1{,}0758]$.',
            ],
            conclusion:
              'A RMSNorm reescalou o vetor sem calcular média, e o roteamento Top-2 poupou 50% das contas da FFN misturando apenas os dois especialistas ativados.',
          },
        },
        codeExample: {
          title: 'RMSNorm, SwiGLU, MoE Top-2 e economia do GQA',
          language: 'python',
          description:
            'O código testa em NumPy quatro blocos dos LLMs atuais: normalização com RMSNorm, camada SwiGLU, roteamento MoE Top-2 e a conta da redução de KV Cache com GQA.',
          code: `import numpy as np

np.random.seed(123)

def rmsnorm(x, gamma, eps=1e-6):
    rms = np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)
    return (x / rms) * gamma

def silu(x):
    return x / (1.0 + np.exp(-x))

def swiglu(x, W_gate, W_up, W_down):
    return (silu(x @ W_gate) * (x @ W_up)) @ W_down

def sparse_moe(x, W_router, experts, top_k=2):
    logits = x @ W_router
    T, E = logits.shape
    out = np.zeros_like(x)
    usage = np.zeros(E, dtype=int)
    for t in range(T):
        idx = np.argsort(logits[t])[-top_k:][::-1]
        top_logits = logits[t, idx]
        probs = np.exp(top_logits - top_logits.max())
        probs /= probs.sum()
        for e, p in zip(idx, probs):
            usage[e] += 1
            W1, W2 = experts[e]
            out[t] += p * (np.maximum(0, x[t] @ W1) @ W2)
    return out, usage

d_model, d_ff, n_experts = 16, 44, 8
x = np.random.randn(6, d_model)
x_norm = rmsnorm(x, np.ones(d_model))
y_swiglu = swiglu(
    x_norm,
    np.random.randn(d_model, d_ff) * 0.2,
    np.random.randn(d_model, d_ff) * 0.2,
    np.random.randn(d_ff, d_model) * 0.2,
)
experts = [
    (np.random.randn(d_model, 32) * 0.2, np.random.randn(32, d_model) * 0.2)
    for _ in range(n_experts)
]
W_router = np.random.randn(d_model, n_experts) * 0.5
y_moe, usage = sparse_moe(x_norm, W_router, experts, top_k=2)

mha_kv_ratio, gqa_kv_ratio = 64, 8
print(f"RMSNorm RMS medio da saida: {np.sqrt(np.mean(x_norm**2, axis=-1)).mean():.4f}")
print(f"SwiGLU shape: {y_swiglu.shape} | MoE Top-2 shape: {y_moe.shape}")
print(f"Roteamento MoE (tokens por especialista): {usage.tolist()}")
print(f"Ativos vs totais no MoE: 2/{n_experts} ({200/n_experts:.0f}% dos FLOPs FFN)")
print(f"Reducao de KV Cache (GQA 64Q/8KV vs MHA): {mha_kv_ratio // gqa_kv_ratio}x menor")`,
          expectedOutput: `RMSNorm RMS medio da saida: 1.0000
SwiGLU shape: (6, 16) | MoE Top-2 shape: (6, 16)
Roteamento MoE (tokens por especialista): [2, 2, 1, 0, 1, 2, 1, 3]
Ativos vs totais no MoE: 2/8 (25% dos FLOPs FFN)
Reducao de KV Cache (GQA 64Q/8KV vs MHA): 8x menor`,
        },
        commonPitfalls: [
          {
            myth: 'Um modelo MoE de 671B com 37B parâmetros ativos cabe numa GPU que comporta modelos densos de 37B.',
            reality:
              'Todos os 671B pesos precisam ficar carregados em memória (VRAM ou cluster multi-GPU), pois cada token do lote pode acionar especialistas diferentes. O MoE corta os FLOPs por token, não o espaço necessário para guardar os pesos.',
          },
          {
            myth: 'RMSNorm é só outro nome para a mesma conta da LayerNorm.',
            reality:
              'A LayerNorm subtrai a média $\\mu$ e divide pelo desvio-padrão $\\sigma$. A RMSNorm pula a média e divide só pela raiz da média quadrática $\\text{RMS}(x)$, ficando mais simples e igualmente estável em LLMs.',
          },
          {
            myth: 'SSMs como Mamba já substituíram a atenção em todos os modelos de ponta.',
            reality:
              'SSMs trazem custo linear $O(T)$, mas o estado fixo dificulta recuperar dados exatos em textos muito longos. Alguns modelos adotam arquiteturas híbridas (Mamba com atenção), enquanto vários sistemas de ponta seguem como Transformers puros com GQA ou MLA.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Num LLM com 64 cabeças de Query ($H_q = 64$), trocar MHA ($H_{kv} = 64$) por GQA com $H_{kv} = 8$ muda o tamanho do KV Cache por qual fator?',
            options: [
              'Aumenta o KV Cache em $8\\times$, porque cada grupo precisa duplicar chaves na memória antes do Softmax.',
              'Reduz o KV Cache em $64\\times$, chegando à mesma compressão extrema da Multi-Query Attention ($H_{kv} = 1$).',
              'Deixa o KV Cache igual e diminui apenas o número de parâmetros nas projeções lineares da FFN SwiGLU.',
              'Reduz o KV Cache em $8\\times$, pois 8 cabeças de query compartilham cada par de Key e Value.',
            ],
            correctIndex: 3,
            explanation:
              'O KV Cache armazena $K$ e $V$ das $H_{kv}$ cabeças. Baixar $H_{kv}$ de $64$ para $8$ encolhe a memória e a banda de leitura do cache por um fator de $64 / 8 = 8\\times$.',
          },
          {
            question: 'Por que um bloco MoE precisa equilibrar o roteamento (*load balancing*) durante o treino?',
            options: [
              'Para obrigar todos os especialistas a começarem com os mesmos pesos e aprenderem a mesma FFN.',
              'Para evitar que poucos especialistas recebam quase todos os tokens e deixem o resto sem treino.',
              'Para fazer os logits do roteador somarem $1$ antes mesmo de selecionar os índices Top-$k$.',
              'Para diminuir a VRAM na inferência, dispensando carregar na GPU os especialistas menos usados.',
            ],
            correctIndex: 1,
            explanation:
              'Sem balanceamento, os especialistas escolhidos no início aprendem mais depressa e atraem quase todos os tokens (colapso de roteamento), desperdiçando capacidade e paralelismo.',
          },
          {
            question:
              'O que separou o Mamba (S6) dos modelos de espaço de estados invariantes no tempo, como o S4?',
            options: [
              'Tornar $\\Delta_t, B_t, C_t$ dependentes da entrada $x_t$ para filtrar o que fica no estado.',
              'Trocar a recorrência de estado latente por uma matriz explícita de atenção $T \\times T$ com máscara.',
              'Substituir a normalização Pre-RMSNorm por quantização nativa em 4 bits dentro da recorrência.',
              'Fazer a dimensão do estado oculto crescer junto com o número de tokens para imitar o KV Cache.',
            ],
            correctIndex: 0,
            explanation:
              'SSMs invariantes no tempo aplicam sempre a mesma regra fixa a todo token. Tornar $\\Delta_t, B_t, C_t$ dependentes de $x_t$ (seletividade) permite guardar o que importa e descartar ruído em tempo linear $O(T)$.',
          },
        ],
        references: [
          {
            title: 'Root Mean Square Layer Normalization (Zhang & Sennrich, 2019)',
            url: 'https://arxiv.org/abs/1910.07467',
            kind: 'paper',
          },
          {
            title: 'GLU Variants Improve Transformer (Shazeer, 2020)',
            url: 'https://arxiv.org/abs/2002.05202',
            kind: 'paper',
          },
          {
            title: 'GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints (Ainslie et al., 2023)',
            url: 'https://arxiv.org/abs/2305.13245',
            kind: 'paper',
          },
          {
            title: 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces (Gu & Dao, 2023)',
            url: 'https://arxiv.org/abs/2312.00752',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 7.4 (NOVA)
      // ---------------------------------------------------------------------
      {
        id: 'w7-l4',
        weekId: 7,
        number: '7.4',
        title: 'Famílias de Transformers e embeddings de frases',
        tagline:
          'Escolha entre encoder-only, decoder-only e encoder-decoder, monte cross-attention e gere vetores de busca.',
        durationMin: 55,
        intuition: {
          hook: 'Você entra num projeto de busca em documentos e descobre três modelos diferentes, todos chamados de Transformer: um classifica chamados, outro responde perguntas e um terceiro só gera vetores para busca. Todos usam atenção e FFN, mas mudam quem enxerga quem e qual tarefa treinam. Saber separar essas três famílias evita escolher a ferramenta errada para o problema.',
          analogyTitle: 'O revisor, o escritor e o tradutor',
          analogyBody:
            'Os mesmos blocos de atenção e FFN viram três papéis diferentes conforme o que cada token pode enxergar. Um modelo encoder-only (como o BERT) trabalha como um revisor que lê o parágrafo inteiro nos dois sentidos antes de opinar, o que ajuda a classificar textos e gerar vetores de busca. Um decoder-only (como o GPT) age como um escritor que redige uma palavra de cada vez olhando só para o que já escreveu. Já um encoder-decoder (como o T5) funciona como um tradutor em duas etapas: o Encoder entende todo o texto original e o Decoder escreve a tradução consultando esse texto pela atenção cruzada.',
          keyTakeaways: [
            'Modelos encoder-only (BERT) usam atenção bidirecional treinada com tokens mascarados (MLM), decoder-only (GPT) usam máscara causal para prever o próximo token e encoder-decoder (T5) combinam os dois.',
            'Na Cross-Attention, as Queries ($Q$) vêm do Decoder enquanto Keys ($K$) e Values ($V$) vêm do Encoder, permitindo consultar toda a entrada sem máscara causal.',
            'Embeddings de frases comparáveis por cosseno usam Mean Pooling só sobre tokens reais (ignorando padding) e treino contrastivo, como a perda InfoNCE.',
            'Bi-Encoders codificam pergunta e documento separadamente para buscar entre milhões de itens; Cross-Encoders juntam o par numa entrada só para reordenar os melhores candidatos.',
          ],
        },
        sections: [
          {
            title: 'Encoder-only, decoder-only e encoder-decoder',
            body: `O que separa as três famílias de Transformers é a máscara de atenção e a tarefa de pré-treinamento usada para ensinar a rede antes de qualquer aplicação.

Nos modelos **encoder-only** (BERT, RoBERTa, ModernBERT), todo token enxerga todos os outros nas duas direções, sem máscara causal (atenção bidirecional). O BERT (Devlin et al., 2019) é treinado com Masked Language Modeling (MLM): esconde-se cerca de $15\\%$ dos tokens da frase, trocando a maioria por \`[MASK]\`, e o modelo tenta adivinhar o que falta olhando a esquerda e a direita. Esse desenho funciona muito bem em classificação, extração de entidades e busca vetorial, mas não gera texto fluente de modo nativo.

Nos modelos **decoder-only** (GPT, Llama, Qwen, DeepSeek), entra a máscara causal para prever o próximo token, tarefa chamada de Causal Language Modeling (CLM). Como todos os tokens da sequência geram sinal de erro (em vez de só $15\\%$) e o mesmo formato serve para qualquer pedido em linguagem natural, essa família acabou dominando os assistentes generativos.

Nos modelos **encoder-decoder** (Transformer original de 2017, T5, BART), um Encoder lê a entrada toda com atenção bidirecional e um Decoder escreve a saída com atenção causal consultando o Encoder a cada camada. O T5 (Raffel et al., 2020) reuniu tradução, resumo e perguntas num mesmo formato texto-para-texto usando *span corruption*, que esconde trechos inteiros do texto e pede ao Decoder para reconstruí-los.`,
            callout: {
              type: 'tip',
              title: 'Por que decoder-only dominou modelos gigantes',
              content:
                'Na escala de bilhões de parâmetros, um bloco decoder-only único simplifica o paralelismo entre GPUs, aproveita $100\\%$ dos tokens de cada exemplo na perda e resolve tarefas de classificação via prompts. Mesmo assim, encoders menores seguem difíceis de bater em custo e latência para busca e triagem.',
            },
          },
          {
            title: 'Cross-Attention entre duas sequências',
            body: `Num modelo encoder-decoder, cada camada do Decoder traz duas etapas de atenção. Primeiro roda uma autoatenção causal sobre os tokens já gerados da resposta. Logo em seguida entra a **Cross-Attention** (atenção cruzada), que liga o Decoder à saída final do Encoder $H_{\\text{enc}} \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_{\\text{model}}}$.

Em relação à autoatenção, só muda de onde vem cada matriz:

$$Q = X_{\\text{dec}} W_Q \\in \\mathbb{R}^{T_{\\text{dec}} \\times d_k}, \\qquad K = H_{\\text{enc}} W_K \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_k}, \\qquad V = H_{\\text{enc}} W_V \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_v}$$

Observe as dimensões resultantes: a matriz de afinidade $Q K^\\top$ fica retangular, com forma $T_{\\text{dec}} \\times T_{\\text{enc}}$, porque entrada e saída raramente têm o mesmo tamanho (uma frase de 10 tokens em inglês vira 13 em português com facilidade). Além disso, não há máscara causal na Cross-Attention. Ao traduzir a primeira palavra, o Decoder pode consultar começo, meio e fim da frase original, respeitando apenas a máscara de *padding* que ignora posições vazias de preenchimento.

Essa mesma ponte aparece fora da tradução: no Whisper (áudio $\\to$ texto, em que $K$ e $V$ vêm do espectrograma já processado pelo Encoder) e em modelos de difusão de imagem (texto $\\to$ imagem, em que o texto condiciona os pixels por Cross-Attention).`,
            callout: {
              type: 'math',
              title: 'Cache fixo na atenção cruzada',
              content:
                'Como a saída $H_{\\text{enc}}$ do Encoder não muda enquanto o Decoder gera novos tokens, as projeções $K = H_{\\text{enc}} W_K$ e $V = H_{\\text{enc}} W_V$ da Cross-Attention são calculadas uma única vez por entrada e reaproveitadas em todos os passos.',
            },
          },
          {
            title: 'Embeddings de frases, mean pooling e busca',
            body: `Um Encoder como o BERT entrega um vetor de dimensão $d$ para cada token ($T \\times d$). Em busca semântica e RAG (*Retrieval-Augmented Generation*), porém, você precisa de um único vetor $e \\in \\mathbb{R}^d$ para representar uma frase ou um parágrafo inteiro e comparar consultas e documentos por similaridade de cosseno:

$$\\text{cos}(u, v) = \\frac{u \\cdot v}{\\|u\\| \\, \\|v\\|}$$

Pegar direto o vetor do token \`[CLS]\` de um BERT pré-treinado sem ajuste específico costuma produzir vetores amontoados em direções parecidas. O Sentence-BERT (SBERT, Reimers & Gurevych, 2019) contornou isso combinando **Mean Pooling** e redes siamesas (duas cópias do Encoder dividindo os mesmos pesos), treinadas com perdas de classificação, regressão e tripla.

Hoje a receita padrão de embeddings para busca mantém o Mean Pooling mascarado (média aritmética somente dos tokens reais, deixando de fora os tokens \`[PAD]\` usados para igualar tamanhos no lote) e usa treino contrastivo com a perda **InfoNCE**. Dado um par positivo $(q, d^+)$ (pergunta e trecho relevante) e negativos $(d_1^-, \\dots, d_M^-)$ (em geral os demais documentos do mesmo lote, chamados *in-batch negatives*), o treino aproxima o cosseno com $d^+$ e afasta os negativos, dividindo tudo por uma temperatura $\\tau$.

Em sistemas reais de busca, duas arquiteturas se completam. O **Bi-Encoder** codifica pergunta e documento separados: você calcula e indexa milhões de documentos antes e, na hora da busca, codifica só a pergunta e faz produtos escalares em milissegundos. O **Cross-Encoder** cola \`[CLS] consulta [SEP] documento\` numa entrada só e roda autoatenção completa sobre o par, permitindo que cada palavra da consulta converse com cada palavra do documento. Como o Cross-Encoder é bem mais caro, a prática comum usa o Bi-Encoder para puxar os 50–100 candidatos mais prováveis e o Cross-Encoder para reordenar (*reranking*) o Top-10.`,
            callout: {
              type: 'warning',
              title: 'Embeddings feitos a partir de decoders',
              content:
                'Modelos recentes de embedding (como E5-Mistral e Qwen-Embedding) aproveitam arquiteturas decoder-only usando o vetor do último token, que já leu toda a frase sob a máscara causal, ou removendo a máscara causal durante o ajuste contrastivo.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Cross-Attention, mean pooling e perda InfoNCE',
          formulaLatex:
            '\\text{CrossAttn}(X_{\\text{dec}}, H_{\\text{enc}}) = \\text{softmax}\\!\\left(\\frac{(X_{\\text{dec}}W_Q)(H_{\\text{enc}}W_K)^\\top}{\\sqrt{d_k}}\\right)(H_{\\text{enc}}W_V), \\qquad \\mathcal{L}_{\\text{InfoNCE}} = -\\log \\frac{\\exp\\big(\\text{cos}(q, d^+)/\\tau\\big)}{\\sum_{j} \\exp\\big(\\text{cos}(q, d_j)/\\tau\\big)}',
          explanation:
            'Na Cross-Attention, as linhas da matriz de pesos correspondem aos tokens do Decoder e as colunas aos tokens do Encoder. Na perda InfoNCE, encontrar o documento certo $d^+$ vira uma classificação Softmax sobre as similaridades de cosseno escaladas pela temperatura $\\tau$.',
          symbolGlossary: [
            {
              symbol: 'X_{\\text{dec}} \\in \\mathbb{R}^{T_{\\text{dec}} \\times d}',
              meaning: 'Estados ocultos da sequência no Decoder',
              intuition: 'Fornece as Queries: o que o modelo procura na entrada original para escolher o próximo token.',
            },
            {
              symbol: 'H_{\\text{enc}} \\in \\mathbb{R}^{T_{\\text{enc}} \\times d}',
              meaning: 'Representação final gerada pelo Encoder',
              intuition: 'Fornece Keys e Values: o conteúdo da entrada completa, seja texto ou áudio.',
            },
            {
              symbol: '\\text{cos}(q, d)',
              meaning: 'Similaridade de cosseno entre consulta e documento',
              intuition: 'Vai de $-1$ (direções opostas) a $+1$ (mesma direção), sem depender da norma.',
            },
            {
              symbol: '\\tau > 0',
              meaning: 'Temperatura da perda contrastiva (ex.: $0{,}05\\text{–}0{,}2$)',
              intuition: 'Aumenta o contraste entre pequenas diferenças de cosseno e deixa o Softmax mais exigente no treino.',
            },
          ],
          workedExample: {
            title: 'Cross-Attention, mean pooling e InfoNCE à mão',
            steps: [
              'Para a Cross-Attention ($T_{\\text{dec}}=2, T_{\\text{enc}}=3, d_k=4$), suponha a primeira query do Decoder $q_1 = [2, 0, 0, 0]$, as chaves do Encoder $k_1 = [1, 0, 0, 0]$, $k_2 = [0, 1, 0, 0]$ e $k_3 = [1, 0, 0, 0]$, e os valores $v_1 = [10, 0]$, $v_2 = [0, 10]$ e $v_3 = [20, 0]$.',
              'Dividindo os produtos escalares por $\\sqrt{4} = 2$, obtemos $s = [q_1 \\cdot k_1, \\; q_1 \\cdot k_2, \\; q_1 \\cdot k_3] / 2 = [2, 0, 2] / 2 = [1, 0, 1]$.',
              'No Softmax, $e^1 \\approx 2{,}7183$ e $e^0 = 1$, com soma $= 2{,}7183 + 1 + 2{,}7183 = 6{,}4366$. Os pesos ficam $[\\frac{2{,}7183}{6{,}4366}, \\frac{1}{6{,}4366}, \\frac{2{,}7183}{6{,}4366}] \\approx [0{,}4223, \\; 0{,}1554, \\; 0{,}4223]$, e a saída resulta em $0{,}4223[10,0] + 0{,}1554[0,10] + 0{,}4223[20,0] = [12{,}6696, \\; 1{,}5536]$.',
              'Para o Mean Pooling mascarado, tome uma frase com 2 tokens reais $[2, 0]$ e $[0, 2]$ mais 1 token de padding $[0, 0]$ (máscara $[1, 1, 0]$). Dividindo só pela soma da máscara ($2$), temos $e = \\frac{[2, 0] + [0, 2]}{2} = [1, 1]$; sem a máscara, dividir por $3$ reduziria a escala para $[0{,}67, 0{,}67]$.',
              'Para a InfoNCE com $\\tau = 0{,}2$, cosseno positivo $s_+ = 0{,}8$ e negativo $s_- = 0{,}2$, os logits escalados são $[0{,}8/0{,}2, \\; 0{,}2/0{,}2] = [4{,}0, \\; 1{,}0]$. A probabilidade do positivo dá $\\frac{e^4}{e^4 + e^1} = \\frac{1}{1 + e^{-3}} \\approx 0{,}9526$, e a perda vale $\\mathcal{L} = -\\ln(0{,}9526) \\approx 0{,}0486$.',
            ],
            conclusion:
              'A Cross-Attention combinou 3 tokens do Encoder sem máscara causal para informar o 1º token do Decoder, enquanto o Mean Pooling mascarado e a InfoNCE transformam frases de tamanhos variados em vetores prontos para busca.',
          },
        },
        codeExample: {
          title: 'Cross-Attention, mean pooling e InfoNCE em NumPy',
          language: 'python',
          description:
            'O código executa Cross-Attention entre sequências de tamanhos diferentes com máscara de padding no Encoder, aplica Mean Pooling ignorando padding e calcula o ranking e a perda InfoNCE de um Bi-Encoder.',
          code: `import numpy as np

np.random.seed(11)

def softmax(x, axis=-1):
    x_shift = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(x_shift)
    return e / np.sum(e, axis=axis, keepdims=True)

# 1) Cross-Attention: Decoder (T_dec=3) consultando Encoder (T_enc=5)
T_dec, T_enc, d = 3, 5, 8
X_dec = np.random.randn(T_dec, d)
H_enc = np.random.randn(T_enc, d)
W_q = np.random.randn(d, d) * 0.4
W_k = np.random.randn(d, d) * 0.4
W_v = np.random.randn(d, d) * 0.4

Q = X_dec @ W_q
K = H_enc @ W_k
V = H_enc @ W_v
enc_pad_mask = np.array([1, 1, 1, 1, 0])  # ultimo token do encoder e [PAD]
scores = (Q @ K.T) / np.sqrt(d)
scores = np.where(enc_pad_mask[None, :] == 1, scores, -np.inf)
cross_w = softmax(scores, axis=-1)
cross_out = cross_w @ V
print(f"Cross-Attention -> pesos: {cross_w.shape}, saida: {cross_out.shape}")
print(f"Peso na coluna [PAD] (deve ser 0): {cross_w[:, -1].max():.4f}")

# 2) Mean Pooling com mascara de padding
def mean_pool(token_embs, mask):
    # token_embs: (B, T, d), mask: (B, T)
    m = mask[:, :, None].astype(float)
    return np.sum(token_embs * m, axis=1) / np.maximum(np.sum(m, axis=1), 1e-9)

seq = np.array([[[2.0, 0.0], [0.0, 2.0], [9.0, 9.0]]])  # 3o token e [PAD] ruidoso
mask = np.array([[1, 1, 0]])
pooled = mean_pool(seq, mask)[0]
print(f"Mean Pooling mascarado (ignora [9,9]): {pooled.tolist()}")

# 3) Bi-Encoder: similaridade de cosseno e perda InfoNCE
def l2_norm(x):
    return x / np.linalg.norm(x, axis=-1, keepdims=True)

q_emb = l2_norm(np.array([[0.9, 0.4, 0.1, 0.0]]))
docs = l2_norm(np.array([
    [0.85, 0.50, 0.10, 0.05],  # doc 0: positivo (relevante)
    [-0.2, 0.10, 0.90, 0.30],  # doc 1: negativo
    [0.10, -0.8, 0.20, 0.50],  # doc 2: negativo
    [0.30, 0.20, -0.7, 0.60],  # doc 3: negativo
]))
sims = (q_emb @ docs.T)[0]
tau = 0.1
probs = softmax(sims / tau)
loss_infonce = -np.log(probs[0])
print(f"Cossenos com 4 docs: {np.round(sims, 4).tolist()}")
print(f"Top-1 recuperado: doc {int(np.argmax(sims))} | InfoNCE (tau={tau}): {loss_infonce:.4f}")`,
          expectedOutput: `Cross-Attention -> pesos: (3, 5), saida: (3, 8)
Peso na coluna [PAD] (deve ser 0): 0.0000
Mean Pooling mascarado (ignora [9,9]): [1.0, 1.0]
Cossenos com 4 docs: [0.9924, -0.0518, -0.2188, 0.2857]
Top-1 recuperado: doc 0 | InfoNCE (tau=0.1): 0.0009`,
        },
        commonPitfalls: [
          {
            myth: 'Na Cross-Attention do Decoder, é obrigatório usar máscara causal para não vazar o futuro.',
            reality:
              'A máscara causal entra só na Self-Attention do Decoder, sobre os tokens de saída. Na Cross-Attention, toda a entrada no Encoder já está pronta antes de começar a geração, então o Decoder pode consultar qualquer posição válida do Encoder.',
          },
          {
            myth: 'Para gerar o vetor de uma frase com BERT, basta tirar a média de todas as posições do tensor, incluindo padding.',
            reality:
              'Tokens \`[PAD]\` passam pelas camadas de atenção e FFN e saem com valores diferentes de zero. Sem zerá-los pela máscara e dividir só pela contagem de tokens reais, frases curtas cheias de padding saem distorcidas.',
          },
          {
            myth: 'Bi-Encoders sempre acertam mais do que Cross-Encoders na busca semântica.',
            reality:
              'Bi-Encoders vencem em velocidade na busca em escala porque os documentos ficam indexados antes, mas comprimem cada texto isoladamente. Cross-Encoders aplicam atenção direta entre palavras da pergunta e do documento e entregam mais precisão ao reordenar candidatos.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Num modelo encoder-decoder como o T5 que recebe $T_{\\text{enc}} = 12$ tokens e gera $T_{\\text{dec}} = 15$ tokens, qual o formato da matriz de pesos na Cross-Attention?',
            options: [
              '$12 \\times 12$, porque a Cross-Attention cruza apenas vetores produzidos no Encoder.',
              '$15 \\times 12$, pois $15$ Queries vêm do Decoder e $12$ Keys vêm do Encoder.',
              '$15 \\times 15$, pois toda atenção dentro do Decoder vira matriz quadrada com máscara causal.',
              '$12 \\times 15$, porque o Encoder consulta os tokens parciais do Decoder para atualizar chaves.',
            ],
            correctIndex: 1,
            explanation:
              'Na Cross-Attention, $Q \\in \\mathbb{R}^{T_{\\text{dec}} \\times d_k}$ e $K \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_k}$. Por isso $Q K^\\top$ tem forma $T_{\\text{dec}} \\times T_{\\text{enc}} = 15 \\times 12$.',
          },
          {
            question:
              'Para buscar em 2 milhões de documentos, qual a principal vantagem de pôr um Bi-Encoder na primeira etapa em vez de rodar um Cross-Encoder direto?',
            options: [
              'O Bi-Encoder aplica atenção conjunta entre todos os pares de palavras da consulta e de cada texto.',
              'O Bi-Encoder dispensa normalizar vetores e elimina a necessidade de máscara de padding em frases curtas.',
              'O Bi-Encoder usa só 15% dos tokens no treino e produz representações mais precisas que o Cross-Encoder.',
              'Permite pré-calcular os vetores dos documentos e buscar por produto escalar em milissegundos.',
            ],
            correctIndex: 3,
            explanation:
              'Passar 2 milhões de pares (consulta, documento) num Cross-Encoder a cada busca exigiria 2 milhões de passagens pela rede. Com um Bi-Encoder, você indexa os documentos uma vez e só codifica a consulta na hora da busca.',
          },
          {
            question:
              'Qual tarefa de pré-treinamento caracteriza o BERT clássico (encoder-only) em contraste com a família GPT (decoder-only)?',
            options: [
              'Prever o próximo token da esquerda para a direita usando máscara triangular superior.',
              'Reconstruir trechos inteiros de texto num Decoder separado ligado por Cross-Attention.',
              'Prever tokens mascarados (MLM) usando atenção bidirecional no contexto anterior e posterior.',
              'Maximizar a similaridade de cosseno entre documentos positivos e negativos pela perda InfoNCE.',
            ],
            correctIndex: 2,
            explanation:
              'O BERT original pré-treina escondendo tokens no meio da frase (*Masked Language Modeling*) e usa atenção bidirecional para adivinhá-los olhando os dois lados.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um modelo encoder-decoder lê um texto em português de $T_{\\text{enc}} = 20$ tokens e gera uma tradução de $T_{\\text{dec}} = 25$ tokens, com $h = 8$ cabeças e $d_k = 64$. Qual o formato do tensor $Q K^\\top$ (incluindo as cabeças) na (a) Self-Attention do Encoder, (b) Self-Attention do Decoder e (c) Cross-Attention do Decoder?',
            hint: 'As linhas seguem sempre o tamanho da sequência das Queries, e as colunas seguem o das Keys.',
            solution:
              '(a) Na Self-Attention do Encoder, Queries e Keys vêm do Encoder $\\implies (8, 20, 20)$.\n(b) Na Self-Attention do Decoder, Queries e Keys vêm do Decoder com máscara causal $\\implies (8, 25, 25)$.\n(c) Na Cross-Attention do Decoder, Queries vêm do Decoder e Keys vêm do Encoder $\\implies (8, 25, 20)$, sem máscara causal e apenas com máscara de padding do Encoder.',
          },
          {
            prompt:
              'Uma frase tem 3 tokens reais com vetores finais $[3, 0]$, $[0, 6]$ e $[3, 0]$, além de 2 posições de padding que saíram como $[1, 1]$. Calcule o vetor da frase usando (a) média simples sobre as 5 posições e (b) Mean Pooling mascarado.',
            hint: 'Na média mascarada, some só os 3 vetores reais e divida pela quantidade de posições com máscara igual a $1$.',
            solution:
              '(a) Na média simples sobre 5 posições: $\\frac{[3,0] + [0,6] + [3,0] + [1,1] + [1,1]}{5} = \\frac{[8, 8]}{5} = [1{,}6, \\; 1{,}6]$.\n(b) No Mean Pooling mascarado (3 tokens reais): $\\frac{[3,0] + [0,6] + [3,0]}{3} = \\frac{[6, 6]}{3} = [2{,}0, \\; 2{,}0]$. Repare que, se o vetor do padding não fosse simétrico, a média simples também desviaria a direção (e o cosseno) do vetor final.',
          },
          {
            prompt:
              'Num treino contrastivo com InfoNCE e temperatura $\\tau = 0{,}1$, uma consulta tem cosseno $0{,}7$ com o documento positivo e $0{,}5$ com um único negativo. Calcule a probabilidade dada ao positivo e a perda $\\mathcal{L}_{\\text{InfoNCE}}$.',
            hint: 'Divida os dois cossenos por $\\tau = 0{,}1$ antes de aplicar a exponencial do Softmax.',
            solution:
              'Os logits escalados ficam $z_+ = 0{,}7 / 0{,}1 = 7{,}0$ e $z_- = 0{,}5 / 0{,}1 = 5{,}0$.\nA probabilidade do positivo é $p_+ = \\frac{e^7}{e^7 + e^5} = \\frac{1}{1 + e^{-2}} \\approx \\frac{1}{1 + 0{,}1353} \\approx 0{,}8808$.\nA perda InfoNCE dá $\\mathcal{L}_{\\text{InfoNCE}} = -\\ln(0{,}8808) = \\ln(1 + e^{-2}) \\approx 0{,}1269$.',
          },
        ],
        references: [
          {
            title: 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding (Devlin et al., 2019)',
            url: 'https://arxiv.org/abs/1810.04805',
            kind: 'paper',
          },
          {
            title: 'Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer — T5 (Raffel et al., 2020)',
            url: 'https://arxiv.org/abs/1910.10683',
            kind: 'paper',
          },
          {
            title: 'Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks (Reimers & Gurevych, 2019)',
            url: 'https://arxiv.org/abs/1908.10084',
            kind: 'paper',
          },
          {
            title: 'Language Models are Few-Shot Learners — GPT-3 (Brown et al., 2020)',
            url: 'https://arxiv.org/abs/2005.14165',
            kind: 'paper',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // SEMANA 8 — PRÉ-TREINAMENTO, SCALING LAWS, SISTEMAS & MINI-GPT
  // =========================================================================
  {
    id: 8,
    slug: 'pre-treino-scaling-inferencia',
    phase: 'LLMs & Transformers',
    title: 'Pré-treino, escala e inferência',
    subtitle:
      'Das leis de escala e sistemas de inferência ao treino distribuído e a um Mini-GPT.',
    estimatedHours: '19–22 horas',
    difficulty: 'Avançado',
    accent: 'cyan',
    mathPrereq:
      'Entropia cruzada, perplexidade, leis de potência, ponto flutuante em binário, hierarquia de memória em GPUs e regra da cadeia.',
    learningGoals: [
      'Formular o pré-treinamento auto-regressivo, interpretar a perplexidade e aplicar as leis de escala de Chinchilla, incluindo o regime voltado à inferência.',
      'Escolher métodos de decodificação (greedy, beam search, temperatura, Top-k, Top-p e Min-p) e provar por que o Speculative Decoding mantém a distribuição alvo.',
      'Dimensionar o KV Cache, diferenciar prefill de decode e explicar FlashAttention, PagedAttention, continuous batching e quantização.',
      'Comparar formatos numéricos (FP32, FP16, BF16, FP8 e NF4), usar loss scaling e activation checkpointing e escolher entre DDP, ZeRO e FSDP.',
      'Implementar, conferir o backpropagation numericamente, treinar, amostrar e ajustar um Mini-GPT funcional em NumPy.',
      'Medir TTFT e TPOT, planejar a janela de contexto, calcular se um modelo roda no seu computador e saber quando gerar vários tokens por passo compensa.',
    ],
    recommendedPlaygroundId: 'scaling-kv',
    pythonLabId: 'lab-w8',
    clusterVmId: 'vm-llm-serve',
    lessons: [
      // ---------------------------------------------------------------------
      // LIÇÃO 8.1
      // ---------------------------------------------------------------------
      {
        id: 'w8-l1',
        weekId: 8,
        number: '8.1',
        title: 'Pré-treino, leis de escala e dados',
        tagline:
          'Estime a perplexidade, calcule o orçamento de treino com Chinchilla e planeje a curadoria de dados.',
        durationMin: 55,
        intuition: {
          hook: 'Você tem um orçamento fixo de GPU H100 para treinar um modelo de linguagem. Compensa montar uma rede gigante de 280 bilhões de parâmetros e mostrar menos texto, ou escolher um modelo de 70 bilhões e alimentá-lo com quatro vezes mais tokens? Acertar essa conta antes de ligar o cluster economiza milhões em computação e decide a qualidade do resultado.',
          analogyTitle: 'Tamanho do caderno e quantidade de livros',
          analogyBody:
            'Com 1.000 horas fixas para estudar antes de uma prova difícil, gastar 950 horas montando um fichário enorme (muitos parâmetros $N$) e só 50 horas lendo 10 livros (poucos tokens $D$) deixa o fichário quase vazio: é o modelo subtreinado. Usar um bloquinho minúsculo para resumir 10.000 livros deixa os detalhes de fora: é o modelo saturado. As leis de Chinchilla encontram o equilíbrio que minimiza o erro para um tempo fixo de estudo ($D \\approx 20N$), enquanto em produção compensa treinar modelos menores com muito mais texto (até $1.875$ tokens por parâmetro no Llama 3 8B) para pagar menos em cada resposta servida depois.',
          keyTakeaways: [
            'O pré-treinamento minimiza a entropia cruzada ao prever o próximo token, e a exponencial dessa perda, a perplexidade, mede quantas opções equiprováveis o modelo enxerga em média.',
            'Treinar um Transformer denso custa cerca de $C \\approx 6 N D$ FLOPs ($2ND$ no forward e $4ND$ no backward).',
            'Na lei de Chinchilla, $N$ e $D$ crescem na mesma proporção ($D \\approx 20N$) para orçamento fixo de treino; no regime voltado à inferência, compensa treinar modelos menores com muito mais tokens.',
            'Deduplicação, filtros de qualidade (como FineWeb-Edu), dados de código e matemática e a fase de cooldown melhoram a curva de escala.',
          ],
        },
        sections: [
          {
            title: 'Previsão do próximo token e perplexidade',
            body: `Todo LLM começa com a mesma conta. Pela regra da cadeia da probabilidade, a chance conjunta de um texto $x = (x_1, \\dots, x_T)$ fatora-se exatamente em probabilidades condicionais passo a passo:

$$P_\\theta(x_1, \\dots, x_T) = \\prod_{t=1}^{T} P_\\theta(x_t \\mid x_1, \\dots, x_{t-1})$$

Ajustamos os parâmetros $\\theta$ minimizando a log-verossimilhança negativa média, chamada de **entropia cruzada**, que mede a surpresa média do modelo ao prever cada token certo dentro de um vocabulário de tamanho $|V|$:

$$\\mathcal{L}(\\theta) = -\\frac{1}{T} \\sum_{t=1}^{T} \\log P_\\theta(x_t \\mid x_{<t}), \\qquad \\text{PPL} = \\exp\\big(\\mathcal{L}(\\theta)\\big)$$

A **Perplexidade** (PPL) traduz essa perda para uma escala intuitiva. Uma perplexidade de $8$ quer dizer que, em média, a dúvida do modelo a cada token equivale a sortear igualmente entre $8$ palavras candidatas. Para baixar esse número em código-fonte, demonstrações matemáticas e textos variados, a rede precisa aprender sintaxe, relações causais e fatos, porque prever bem obriga a comprimir os padrões do texto.`,
            callout: {
              type: 'fun',
              title: 'Compressão e bits por byte',
              content:
                'Pelo Teorema da Codificação de Shannon, a entropia cruzada na base $2$ marca o limite mínimo de bits por token de um compressor guiado pelo LLM. Como tokenizadores diferentes quebram o mesmo texto em quantidades distintas de tokens, usa-se Bits-Per-Byte (BPB) para comparar modelos com vocabulários diferentes de forma justa.',
            },
          },
          {
            title: 'De Kaplan a Chinchilla e o foco na inferência',
            body: `A perda de teste de um LLM cai em curvas suaves chamadas **leis de potência** ao longo de várias ordens de grandeza. Para um Transformer denso com $N$ parâmetros (fora embeddings) treinado em $D$ tokens, medimos o trabalho total em **FLOPs** (*floating-point operations*, operações aritméticas de ponto flutuante). No forward pass, cada parâmetro entra em 1 multiplicação e 1 adição por token, dando cerca de $2 N D$ FLOPs. No backward pass, calcular gradientes para ativações e pesos custa por volta do dobro, cerca de $4 N D$ FLOPs. Somando os dois, o treino todo gasta $C \\approx 6 N D$ FLOPs, aproximação válida quando o termo quadrático da atenção é pequeno diante das camadas lineares ($T \\ll 12 d_{\\text{model}}$).

Em 2020, Kaplan et al. (OpenAI) sugeriram crescer $N$ bem mais rápido do que $D$ ($N \\propto C^{0{,}73}$), o que levou a modelos enormes e subtreinados como o Gopher (280B em 300B tokens). Em 2022, Hoffmann et al. (DeepMind, artigo **Chinchilla**) ajustaram o decaimento da taxa de aprendizado ao tamanho real de cada treino e mostraram que $N$ e $D$ devem crescer juntos ($N_{\\text{opt}} \\propto C^{0{,}5}$ e $D_{\\text{opt}} \\propto C^{0{,}5}$), perto de $D \\approx 20 N$ tokens por parâmetro para minimizar a perda sob orçamento fixo $C$. Com o mesmo gasto de GPU, o Chinchilla 70B (1,4T tokens) superou o Gopher 280B.

Hoje, porém, a conta de produção vai além do treino e entra no regime **Inference-Optimal**. O Llama 3 8B recebeu cerca de 15 trilhões de tokens (por volta de $1.875$ tokens por parâmetro, quase $100\\times$ acima de Chinchilla). Como o custo total ao longo da vida do modelo soma $C_{\\text{treino}} + C_{\\text{inferência}}$, gastar mais computação uma vez para fortalecer um modelo compacto de 8B reduz bastante o custo de cada resposta quando milhões de pessoas o consultam.`,
            callout: {
              type: 'math',
              title: 'Utilização real da GPU na prática',
              content:
                'Uma GPU NVIDIA H100 SXM atinge cerca de 989 TFLOP/s em BF16 denso no papel, mas trocas de dados entre GPUs, sincronizações e esperas de memória derrubam a utilização efetiva (MFU, *Model FLOPs Utilization*) para algo em torno de $35\\%$ a $55\\%$. Multiplique sempre o pico teórico pela MFU ao estimar horas de treino.',
            },
          },
          {
            title: 'Curadoria de dados, tokenização e paralelismo',
            body: `Na escala de trilhões de tokens, melhorar os dados desloca toda a curva de escala para baixo. Um pipeline atual de pré-treinamento gira em torno de quatro frentes.

Na deduplicação e filtragem, removem-se cópias exatas e quase iguais com assinaturas rápidas como MinHash/LSH (*Locality-Sensitive Hashing*), limpa-se spam e selecionam-se trechos didáticos com classificadores de qualidade, caso de coleções como FineWeb-Edu e DCLM. Na mistura de domínios e na fase de *annealing* (ou *cooldown*), uma fatia alta de código-fonte e matemática costuma ajudar o raciocínio geral; na reta final do treino (cronograma WSD, *Warmup-Stable-Decay*), reduz-se a taxa de aprendizado enquanto sobe o peso de livros e textos técnicos revisados.

Na tokenização por BPE, vocabulários maiores (de 32k no Llama 2 para 128k no Llama 3 e cerca de 152k no Qwen 2.5) encurtam a contagem de tokens em idiomas como o português e em código (menor *fertilidade*), acelerando a geração ao preço de uma tabela de embeddings maior. Por fim, para caber em dezenas ou milhares de GPUs, o treino combina paralelismo de dados como DDP, FSDP e ZeRO (detalhados na Aula 8.4), *Tensor Parallelism* (fatiando matrizes dentro do nó) e *Pipeline Parallelism* (separando camadas entre nós).`,
            callout: {
              type: 'warning',
              title: 'Repetição excessiva e dados vazados',
              content:
                'Passar os mesmos textos muitas vezes reduz depressa o ganho de cada época: Muennighoff et al. (2023) viram queda clara após cerca de 4 épocas. Além disso, perguntas de benchmarks vazadas no treino inflam notas sem melhorar o uso real.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Leis de escala de Chinchilla e orçamento em FLOPs',
          formulaLatex:
            'L(N, D) = E + \\frac{A}{N^\\alpha} + \\frac{B}{D^\\beta}, \\qquad C \\approx 6 N D \\implies N_{\\text{opt}} \\propto C^{\\frac{\\beta}{\\alpha + \\beta}}, \\quad D_{\\text{opt}} \\propto C^{\\frac{\\alpha}{\\alpha + \\beta}}',
          explanation:
            'A perda de entropia cruzada soma três termos: a entropia irredutível do idioma ($E$), o erro pela capacidade finita da rede ($A / N^\\alpha$) e o erro pela quantidade finita de texto ($B / D^\\beta$). Minimizando $L(N, D)$ sujeita a $6 N D = C$ por multiplicadores de Lagrange, achamos os expoentes ótimos de divisão entre parâmetros e tokens.',
          symbolGlossary: [
            {
              symbol: 'N',
              meaning: 'Número de parâmetros do modelo (sem contar embeddings)',
              intuition: 'Mede a capacidade da rede de guardar padrões e relações.',
            },
            {
              symbol: 'D',
              meaning: 'Total de tokens processados no pré-treinamento',
              intuition: 'Volume de texto que o modelo lê ao longo do treino.',
            },
            {
              symbol: 'C \\approx 6ND',
              meaning: 'Orçamento computacional total em FLOPs',
              intuition: 'Esforço total de cálculo que define tempo de cluster e conta de energia.',
            },
            {
              symbol: 'E',
              meaning: 'Entropia irredutível do texto natural',
              intuition: 'Piso impossível de zerar, pois ninguém prevê com 100% de certeza um nome próprio inédito.',
            },
            {
              symbol: '\\alpha, \\beta',
              meaning: 'Expoentes da lei de potência para $N$ e $D$',
              intuition: 'Como $\\alpha \\approx \\beta \\approx 0{,}35$, tanto $N_{\\text{opt}}$ quanto $D_{\\text{opt}}$ crescem perto de $C^{0{,}5}$.',
            },
          ],
          workedExample: {
            title: 'Tempo de treino de um 7B em 64 GPUs H100',
            steps: [
              'Considere um modelo denso com $N = 7 \\times 10^9$ parâmetros treinado na proporção de Chinchilla: $D = 20 N = 1{,}4 \\times 10^{11}$ tokens ($140\\text{B}$ tokens).',
              'Calculamos o esforço computacional total: $C = 6 N D = 6 \\times (7 \\times 10^9) \\times (1{,}4 \\times 10^{11}) = 5{,}88 \\times 10^{21}$ FLOPs.',
              'Estimamos a vazão real de $64$ GPUs NVIDIA H100 ($989\\text{ TFLOP/s} = 9{,}89 \\times 10^{14}\\text{ FLOP/s}$ em BF16) operando a $45\\%$ de MFU: $F_{\\text{ef}} = 64 \\times 0{,}45 \\times 9{,}89 \\times 10^{14} \\approx 2{,}8483 \\times 10^{16}\\text{ FLOP/s}$.',
              'Dividimos o esforço pela vazão para achar o tempo de relógio: $t = \\frac{5{,}88 \\times 10^{21}}{2{,}8483 \\times 10^{16}} \\approx 206.437\\text{ s} \\approx 57{,}34\\text{ horas}$, ou cerca de $2{,}39$ dias.',
              'Para ler a perplexidade, veja um exemplo: se a perda de validação cai de $\\mathcal{L}_1 = 2{,}3026$ para $\\mathcal{L}_2 = 1{,}6094$, a perplexidade cai pela metade, passando de $\\exp(2{,}3026) = 10{,}0$ para $\\exp(1{,}6094) = 5{,}0$ candidatos equiprováveis por token.',
            ],
            conclusion:
              'Com três contas diretas ($6ND$, pico $\\times$ MFU e divisão), você estima quantas horas de cluster um treino vai levar antes de reservar as máquinas.',
          },
        },
        codeExample: {
          title: 'Otimizador de Chinchilla e estimativa em H100',
          language: 'python',
          description:
            'O script usa a curva calibrada de Chinchilla (Besiroglu et al., 2024) para achar o par ótimo (N*, D*) num orçamento de 5.88e21 FLOPs, compara modelos subtreinados e sobretreinados e calcula as horas num cluster H100.',
          code: `import numpy as np

# Parametros calibrados da superficie de Chinchilla (Besiroglu et al. / Epoch AI)
E, A, B_const = 1.8172, 482.01, 2085.43
alpha, beta = 0.3478, 0.3658

def chinchilla_loss(N, D):
    return E + A / (N ** alpha) + B_const / (D ** beta)

# Orcamento fixo: C = 6 * N * D = 5.88e21 FLOPs
C = 5.88e21
N_grid = np.geomspace(1e8, 1e11, 4000)
D_grid = C / (6.0 * N_grid)
losses = chinchilla_loss(N_grid, D_grid)
best = int(np.argmin(losses))
N_opt, D_opt, L_opt = N_grid[best], D_grid[best], losses[best]

# Comparacao: grande & subtreinado (28B) vs compacto & overtrained (2B)
L_under = chinchilla_loss(28e9, C / (6.0 * 28e9))
L_over = chinchilla_loss(2e9, C / (6.0 * 2e9))

# Tempo em cluster de 64x H100 (989 TFLOP/s BF16 @ 45% MFU)
cluster_eff = 64 * 989e12 * 0.45
hours = (C / cluster_eff) / 3600.0

print(f"Orcamento C = {C:.2e} FLOPs (~{hours:.1f}h em 64x H100 @ 45% MFU)")
print(f"Chinchilla-otimo: N* = {N_opt/1e9:.2f}B | D* = {D_opt/1e9:.1f}B tokens | D*/N* = {D_opt/N_opt:.1f} | Loss = {L_opt:.4f} (PPL={np.exp(L_opt):.2f})")
print(f"Subtreinado (28B): D = {C/(6*28e9)/1e9:.1f}B tokens | Loss = {L_under:.4f} (PPL={np.exp(L_under):.2f})")
print(f"Overtrained  (2B): D = {C/(6*2e9)/1e9:.1f}B tokens | Loss = {L_over:.4f} (PPL={np.exp(L_over):.2f})")`,
          expectedOutput: `Orcamento C = 5.88e+21 FLOPs (~57.3h em 64x H100 @ 45% MFU)
Chinchilla-otimo: N* = 6.89B | D* = 142.3B tokens | D*/N* = 20.7 | Loss = 2.1733 (PPL=8.79)
Subtreinado (28B): D = 35.0B tokens | Loss = 2.2191 (PPL=9.20)
Overtrained  (2B): D = 490.0B tokens | Loss = 2.2082 (PPL=9.10)`,
        },
        commonPitfalls: [
          {
            myth: 'A razão de 20 tokens por parâmetro de Chinchilla é sempre a melhor escolha para produção.',
            reality:
              'Chinchilla minimiza apenas o gasto do treinamento. Quando o modelo vai responder bilhões de requisições ou rodar em hardware menor, treinar um modelo compacto com muito mais dados (regime *inference-optimal*) barateia a operação inteira.',
          },
          {
            myth: 'Jogar mais terabytes brutos da internet no treino sempre deixa o modelo melhor.',
            reality:
              'Texto repetido, spam e HTML sujo gastam FLOPs à toa e estimulam decoreba literal. Filtrar bases brutas para conjuntos menores com material didático e código costuma gerar modelos bem superiores.',
          },
          {
            myth: 'Se a perplexidade de validação caiu bastante, o modelo já sabe seguir instruções e não alucina.',
            reality:
              'A perplexidade mede quão bem o modelo prevê continuações de texto do pré-treino. Seguir ordens com segurança, admitir quando não sabe e manter formato de diálogo depende do pós-treinamento (SFT e RLHF/DPO), assunto da Semana 9.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual o esforço aproximado em FLOPs para pré-treinar um Transformer denso de $10\\text{B}$ parâmetros em $200\\text{B}$ tokens?',
            options: [
              '$2{,}0 \\times 10^{21}$ FLOPs, somando só o forward pass e ignorando os gradientes do backward.',
              '$6{,}0 \\times 10^{21}$ FLOPs, multiplicando a soma de $N$ e $D$ pelo fator constante $6$.',
              '$1{,}2 \\times 10^{22}$ FLOPs, usando a aproximação $C \\approx 6 N D$.',
              '$2{,}0 \\times 10^{23}$ FLOPs, elevando a contagem de parâmetros ao quadrado na atenção.',
            ],
            correctIndex: 2,
            explanation:
              'Aplicando $C \\approx 6 N D$, temos $6 \\times (10^{10}) \\times (2 \\times 10^{11}) = 12 \\times 10^{21} = 1{,}2 \\times 10^{22}$ FLOPs.',
          },
          {
            question:
              'Por que modelos como o Llama 3 (8B em ~15T tokens) recebem muito mais do que os 20 tokens por parâmetro de Chinchilla?',
            options: [
              'Para baratear a inferência, pois modelos menores bem treinados gastam menos VRAM e tempo.',
              'Porque a aproximação $C \\approx 6ND$ deixou de valer depois que surgiram Tensor Cores em GPUs Hopper.',
              'Porque a lei de Chinchilla vale apenas para redes menores que 1B de parâmetros antes da fase de cooldown.',
              'Para forçar memorização em várias épocas sobre o mesmo texto e baixar a perda abaixo da entropia $E$.',
            ],
            correctIndex: 0,
            explanation:
              'O ponto ótimo de Chinchilla olha só para o custo do treino e ignora a inferência futura. Investir mais computação uma vez para fortalecer um modelo menor reduz muito o custo por token em produção.',
          },
          {
            question:
              'Um modelo atinge entropia cruzada $\\mathcal{L} = \\ln(4) \\approx 1{,}3863$ nats no teste. Qual é a sua perplexidade?',
            options: [
              '$1{,}3863$, porque perplexidade e entropia cruzada têm sempre o mesmo valor quando medidas em nats.',
              '$2{,}0$, que sai de elevar $2$ à potência da entropia cruzada arredondada para o inteiro próximo.',
              '$16{,}0$, obtida elevando o número de candidatos equiprováveis ao quadrado pela regra da cadeia.',
              '$4{,}0$, pois $\\text{PPL} = \\exp(\\mathcal{L}) = \\exp(\\ln 4) = 4$.',
            ],
            correctIndex: 3,
            explanation:
              'Com logaritmo natural (nats), a perplexidade vale $\\text{PPL} = \\exp(\\mathcal{L}) = \\exp(\\ln 4) = 4{,}0$, o equivalente a escolher em média entre 4 opções igualmente prováveis.',
          },
        ],
        references: [
          {
            title: 'Scaling Laws for Neural Language Models (Kaplan et al., 2020)',
            url: 'https://arxiv.org/abs/2001.08361',
            kind: 'paper',
          },
          {
            title: 'Training Compute-Optimal Large Language Models — Chinchilla (Hoffmann et al., 2022)',
            url: 'https://arxiv.org/abs/2203.15556',
            kind: 'paper',
          },
          {
            title: 'Scaling Data-Constrained Language Models (Muennighoff et al., 2023)',
            url: 'https://arxiv.org/abs/2305.16264',
            kind: 'paper',
          },
          {
            title: 'Chinchilla Scaling: A Replication Attempt (Besiroglu et al., 2024)',
            url: 'https://arxiv.org/abs/2404.10102',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 8.2
      // ---------------------------------------------------------------------
      {
        id: 'w8-l2',
        weekId: 8,
        number: '8.2',
        title: 'Como o modelo escolhe o próximo token',
        tagline:
          'Você vai controlar temperatura, Top-p e Min-p e acelerar respostas com Speculative Decoding sem alterar a distribuição.',
        durationMin: 50,
        intuition: {
          hook: 'A cada passo da resposta, um LLM não devolve uma palavra pronta, mas uma tabela com mais de cem mil probabilidades. Se você sempre pegar a primeira da fila, o texto pode travar em repetições; se sortear livremente, palavras absurdas da cauda acabam escapando. Decodificação é o conjunto de regras que transforma essa tabela em texto natural e rápido.',
          analogyTitle: 'O improviso de jazz e o maestro',
          analogyBody:
            'Um LLM escolhe cada token como um pianista de jazz escolhe a próxima nota entre milhares de opções. O método Greedy toca sempre a nota mais previsível e pode cair em loops, enquanto a temperatura mede o risco: perto de $0$ fica rígido e acima de $1$ varia mais. O Top-p ajusta o leque à certeza do momento: depois de "A capital do Brasil é...", sobra praticamente 1 opção, mas depois de "Era uma vez um...", dezenas de caminhos entram na conta. Já o Speculative Decoding põe um aprendiz rápido para sugerir 5 notas à frente enquanto o maestro confere todas de uma vez, aceitando as boas e corrigindo o primeiro deslize para manter exatamente o estilo do maestro.',
          keyTakeaways: [
            'Greedy é míope e sujeito a loops; Beam Search busca maior probabilidade global, mas gera respostas genéricas e repetitivas em conversa aberta.',
            'A temperatura reescala logits ($z_i / T$), enquanto Top-p e Min-p cortam a cauda de tokens improváveis conforme a certeza de cada contexto.',
            'O Speculative Decoding aproveita que conferir $K$ tokens em paralelo com KV Cache leva tempo parecido ao de gerar $1$ token.',
            'O critério de aceitação $\\min(1, p(x)/q(x))$ somado à distribuição residual garante que o Speculative Decoding devolve a distribuição exata do modelo grande $p$.',
          ],
        },
        sections: [
          {
            title: 'Decodificação determinística com greedy e beam',
            body: `A cada passo $t$, a última camada do LLM devolve um vetor de logits $z \\in \\mathbb{R}^{|V|}$ cobrindo todo o vocabulário. A regra mais simples, chamada de **Greedy Decoding** (busca gulosa), pega sempre o token mais provável:

$$\\hat{y}_t = \\arg\\max_{v \\in V} P(v \\mid y_{<t})$$

Esse caminho é rápido e serve bem para extrair um dado curto ou preencher um formato rígido, mas é míope. Escolher a melhor palavra isolada agora pode levar a frase para continuações ruins depois e favorece degeneração, quando o texto repete o mesmo trecho em ciclo.

O **Beam Search** tenta olhar mais longe mantendo em paralelo os $B$ melhores caminhos parciais (*beams*), maximizando a log-probabilidade normalizada pelo comprimento:

$$\\text{Score}(y_{1:L}) = \\frac{1}{L^\\alpha} \\sum_{t=1}^{L} \\log P(y_t \\mid y_{<t})$$

Ele funciona bem em tradução automática e transcrição de fala, tarefas com saída de referência bem estreita. Em conversa aberta, porém, Holtzman et al. (2020) mostraram que texto humano não mora na região de máxima probabilidade, pois traz pequenas surpresas naturais. Por isso, o Beam Search costuma soar genérico e repetitivo em chat.`,
            callout: {
              type: 'warning',
              title: 'Por que assistentes evitam Beam Search',
              content:
                'Além de multiplicar o espaço do cache por $B$, o Beam Search prefere respostas conservadoras e repetitivas. Em diálogo aberto, sortear de forma controlada (temperatura com Top-p ou Min-p) gera texto mais natural.',
            },
          },
          {
            title: 'Temperatura, Top-k, Top-p e Min-p',
            body: `Para manter variedade sem sortear da cauda longa, onde milhares de tokens sem sentido somam juntos alguns pontos percentuais e podem descarrilar a frase, aplicamos ajustes e cortes sobre os logits $z$.

A **temperatura** ($T > 0$) divide os logits por $T$ antes do Softmax, gerando $p_i(T) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}$. Quando $T \\to 0^+$, quase todo o peso vai para o \`argmax\` (igual ao Greedy). Em $T = 1$, a distribuição fica intacta; acima de $1$, os picos achatam e a entropia sobe.

Sobre essas probabilidades, entram os filtros de corte. O **Top-k** mantém só os $k$ tokens mais prováveis (como $k = 40$), mas o corte fixo atrapalha nos extremos: quando só 2 tokens fazem sentido, 38 opções fracas ainda passam; quando 100 palavras cabem bem, 60 saem cortadas. O **Top-p** (*Nucleus Sampling*) resolve isso escolhendo o menor conjunto $V^{(p)}$ cuja soma chega a $p$ (como $p = 0{,}90$), encolhendo para 1 ou 2 tokens quando a resposta é óbvia e abrindo o leque em frases livres. Já o **Min-p** (Nguyen et al., 2024) descarta tokens cuja chance fique abaixo de $p_{\\text{base}} \\cdot p_{\\max}$ (como $0{,}05 \\cdot p_{\\max}$), mantendo o corte proporcional à confiança do líder mesmo em temperaturas altas.`,
            callout: {
              type: 'tip',
              title: 'A ordem dos filtros varia entre motores',
              content:
                'Aplicar temperatura antes ou depois do Top-p muda quais tokens passam no corte. No vLLM, a temperatura costuma entrar antes dos filtros Top-k, Top-p e Min-p. No llama.cpp, a cadeia padrão aplica primeiro os cortes (Top-k, Top-p e Min-p) e deixa a temperatura por último antes do sorteio, embora a ordem seja configurável.',
            },
          },
          {
            title: 'Como o Speculative Decoding acelera a geração',
            body: `Para entender como acelerar a geração sem trocar a distribuição do modelo, precisamos adiantar uma ideia da Aula 8.3: o **KV Cache**. Para não recalcular a frase toda a cada token novo, o servidor guarda na VRAM as chaves $K$ e valores $V$ do que já passou. Com esse cache ativo, gerar 1 token exige ler da memória da GPU quase todos os pesos do modelo para fazer uma conta pequena, deixando os núcleos de cálculo quase parados esperando a leitura (gargalo de largura de banda de memória).

Daí sai uma oportunidade direta: usar a mesma leitura de pesos para conferir $K = 5$ tokens em paralelo leva quase o mesmo tempo que gerar $1$ token. O **Speculative Decoding** (Leviathan et al., 2023; Chen et al., 2023) explora isso colocando um modelo rascunho (*draft*) pequeno e rápido $q$ na frente do modelo grande $p$:

1. O rascunho $q$ propõe $K$ tokens seguidos $(x_1, \\dots, x_K)$ depressa, atualizando seu próprio KV Cache pequeno.
2. O modelo grande $p$ avalia os $K$ candidatos num único forward pass paralelo sobre o seu KV Cache.
3. Percorremos $i = 1, \\dots, K$ aceitando $x_i$ com probabilidade $\\min\\!\\left(1, \\frac{p(x_i)}{q(x_i)}\\right)$. Se todos passarem, ganhamos ainda o $(K+1)$-ésimo token direto do último logit de $p$ e mantemos os $K$ estados no cache.
4. Na primeira rejeição, descartamos o resto do rascunho (e suas entradas no cache) e sorteamos o substituto da distribuição residual $p_{\\text{res}}(x) \\propto \\max(0, p(x) - q(x))$.

A chance marginal de sair qualquer token $x$ continua exatamente igual a $p(x)$. Não há aproximação na distribuição final, e a velocidade costuma subir de $2\\times$ a $3\\times$ em textos previsíveis como código e resumos.`,
            callout: {
              type: 'math',
              title: 'Prova rápida de que a distribuição não muda',
              content:
                'Para qualquer token $x$, há dois casos. Se $q(x) \\le p(x)$, ele é aceito sempre que proposto ($q(x) \\cdot 1$) e ainda recebe massa $p(x) - q(x)$ da residual em caso de rejeição, somando $q(x) + (p(x) - q(x)) = p(x)$. Se $q(x) > p(x)$, é aceito com prob. $p(x)/q(x)$ e tem $0$ na residual, somando $q(x) \\cdot \\frac{p(x)}{q(x)} = p(x)$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Temperatura no Softmax e critério de aceitação',
          formulaLatex:
            'p_i(T) = \\frac{\\exp(z_i / T)}{\\sum_{j=1}^{|V|} \\exp(z_j / T)}, \\qquad \\mathbb{P}(\\text{aceitar } x) = \\min\\!\\left(1, \\frac{p(x)}{q(x)}\\right), \\qquad p_{\\text{res}}(x) = \\frac{\\max(0, p(x) - q(x))}{\\sum_{x\'} \\max(0, p(x\') - q(x\'))}',
          explanation:
            'A primeira equação mostra como a temperatura $T$ regula a nitidez da distribuição sobre o vocabulário. As duas seguintes formam a regra de aceitação e rejeição do Speculative Decoding: o modelo grande $p$ corrige qualquer excesso ou falta do rascunho $q$ e devolve exatamente a mesma distribuição de amostrar direto de $p$.',
          symbolGlossary: [
            {
              symbol: 'z_i',
              meaning: 'Logit bruto do $i$-ésimo token do vocabulário',
              intuition: 'Pontuação sem normalizar que sai da última camada linear.',
            },
            {
              symbol: 'T > 0',
              meaning: 'Parâmetro de temperatura',
              intuition: 'Define o contraste entre candidatos: $T < 1$ aguça os picos e $T > 1$ achata a curva.',
            },
            {
              symbol: 'p(x), \\; q(x)',
              meaning: 'Distribuições do modelo alvo (grande) e do rascunho (pequeno)',
              intuition: 'O alvo $p$ dita a distribuição exata; o rascunho $q$ sugere palpites rápidos.',
            },
            {
              symbol: 'p_{\\text{res}}(x)',
              meaning: 'Distribuição residual normalizada',
              intuition: 'Compensa os tokens que o rascunho subestimou sempre que um palpite é rejeitado.',
            },
          ],
          workedExample: {
            title: 'Temperatura no Top-p e Speculative Decoding à mão',
            steps: [
              'Na primeira parte (temperatura com Top-$p = 0{,}85$), pegue 4 tokens com logits $z = [4{,}0, \\; 3{,}0, \\; 1{,}0, \\; 0{,}0]$.',
              'Em $T = 1{,}0$, temos $\\text{softmax}(z) = [0{,}6964, \\; 0{,}2562, \\; 0{,}0347, \\; 0{,}0128]$. A soma acumulada chega a $0{,}6964 + 0{,}2562 = 0{,}9526 \\ge 0{,}85$ no 2º token $\\implies$ o Top-$p$ guarda 2 tokens.',
              'Em $T = 0{,}5$, dividir $z$ por $0{,}5 \\implies [8, 6, 2, 0]$ produz $[0{,}8786, \\; 0{,}1189, \\; 0{,}0022, \\; 0{,}0003]$. Já no 1º token temos $0{,}8786 \\ge 0{,}85 \\implies$ sobra 1 token. Em $T = 2{,}0$, saem $[0{,}5089, \\; 0{,}3087, \\; 0{,}1136, \\; 0{,}0689] \\implies$ são precisos 3 tokens (soma $0{,}9311 \\ge 0{,}85$).',
              'Na segunda parte (Speculative Decoding), tome 3 tokens $\\{A, B, C\\}$ com alvo $p = [0{,}6, \\; 0{,}3, \\; 0{,}1]$ e rascunho $q = [0{,}4, \\; 0{,}5, \\; 0{,}1]$. As probabilidades de aceitação $\\min(1, p/q)$ valem $[1{,}0, \\; 0{,}6, \\; 1{,}0]$, então só o token $B$ (superestimado por $q$) pode ser rejeitado, com chance $1 - 0{,}6 = 0{,}4$.',
              'A taxa total de rejeição fica $q(B) \\cdot 0{,}4 = 0{,}5 \\times 0{,}4 = 0{,}20$. A residual $\\max(0, p - q) = [0{,}2, 0, 0]$ normalizada concentra $100\\%$ no token $A$ ($p_{\\text{res}} = [1, 0, 0]$). Assim, a chance final de sair $A$ é $q(A)\\cdot 1 + 0{,}20 \\cdot 1 = 0{,}4 + 0{,}2 = 0{,}6 = p(A)$, e a de sair $B$ é $0{,}5 \\cdot 0{,}6 = 0{,}3 = p(B)$.',
            ],
            conclusion:
              'Temperatura e Top-p controlam juntos quantos tokens entram no sorteio, enquanto o Speculative Decoding recupera a distribuição exata $[0{,}6, 0{,}3, 0{,}1]$ aceitando $80\\%$ das propostas do rascunho.',
          },
        },
        codeExample: {
          title: 'Top-p com temperatura e decodificação especulativa',
          language: 'python',
          description:
            'O script mostra como o tamanho do conjunto Top-p muda com a temperatura e roda 100.000 sorteios para conferir que o Speculative Decoding converge para a distribuição alvo p.',
          code: `import numpy as np

np.random.seed(2025)

def sample_nucleus(logits, temperature=1.0, top_p=0.85):
    scaled = logits / temperature
    probs = np.exp(scaled - np.max(scaled))
    probs /= probs.sum()
    order = np.argsort(probs)[::-1]
    sorted_p = probs[order]
    cum_p = np.cumsum(sorted_p)
    cutoff = int(np.searchsorted(cum_p, top_p)) + 1
    kept_idx = order[:cutoff]
    kept_p = probs[kept_idx]
    kept_p /= kept_p.sum()
    return kept_idx, kept_p

logits = np.array([4.0, 3.0, 1.0, 0.0])
for temp in [0.5, 1.0, 2.0]:
    idx, kp = sample_nucleus(logits, temperature=temp, top_p=0.85)
    print(f"T={temp:.1f}, Top-p=0.85 -> tokens mantidos: {idx.tolist()} | probs renormalizadas: {np.round(kp, 4).tolist()}")

# Verificacao Monte Carlo de Speculative Decoding (distribuicao exata!)
p_target = np.array([0.60, 0.30, 0.10])
q_draft  = np.array([0.40, 0.50, 0.10])
p_res = np.maximum(0.0, p_target - q_draft)
p_res /= p_res.sum()

n_trials = 100_000
counts = np.zeros(3, dtype=int)
accepted = 0
for _ in range(n_trials):
    x = np.random.choice(3, p=q_draft)
    if np.random.rand() < min(1.0, p_target[x] / q_draft[x]):
        counts[x] += 1
        accepted += 1
    else:
        y = np.random.choice(3, p=p_res)
        counts[y] += 1

empirical = counts / n_trials
tv_dist = 0.5 * np.sum(np.abs(empirical - p_target))
print(f"Taxa de aceitacao do draft: {accepted / n_trials:.4f}")
print(f"Target p   : {p_target.tolist()}")
print(f"Speculative: {np.round(empirical, 4).tolist()} (TV dist = {tv_dist:.4f})")`,
          expectedOutput: `T=0.5, Top-p=0.85 -> tokens mantidos: [0] | probs renormalizadas: [1.0]
T=1.0, Top-p=0.85 -> tokens mantidos: [0, 1] | probs renormalizadas: [0.7311, 0.2689]
T=2.0, Top-p=0.85 -> tokens mantidos: [0, 1, 2] | probs renormalizadas: [0.5465, 0.3315, 0.122]
Taxa de aceitacao do draft: 0.7987
Target p   : [0.6, 0.3, 0.1]
Speculative: [0.6011, 0.2984, 0.1005] (TV dist = 0.0016)`,
        },
        commonPitfalls: [
          {
            myth: 'Colocar Temperature = 0 garante respostas idênticas bit a bit em qualquer servidor de LLM.',
            reality:
              'A soma em ponto flutuante na GPU não é associativa ($(a+b)+c \\ne a+(b+c)$). Em servidores com *continuous batching* ou roteamento MoE, pequenas diferenças de arredondamento entre lotes podem virar empates apertados de logits.',
          },
          {
            myth: 'Speculative Decoding ganha velocidade trocando precisão por uma resposta aproximada.',
            reality:
              'Ao contrário de usar um modelo menor direto, o teste de aceitação somado à distribuição residual garante que a distribuição de saída continue idêntica à do modelo alvo.',
          },
          {
            myth: 'Top-k e Top-p fazem o mesmo papel e só mudam a escala do parâmetro.',
            reality:
              'Top-k trava a quantidade de candidatos sem olhar a certeza do modelo. Top-p adapta o tamanho do conjunto à entropia local: guarda 1 token quando a continuação é óbvia e dezenas quando o texto está aberto.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que o Speculative Decoding acelera a geração na GPU mesmo rodando o modelo grande $p$ para conferir os $K$ tokens do rascunho?',
            options: [
              'Porque o decode trava na leitura de memória, e conferir $K$ tokens juntos usa uma única leitura dos pesos.',
              'Porque o modelo grande $p$ pula automaticamente metade das camadas sempre que recebe tokens propostos pelo rascunho $q$.',
              'Porque a checagem dispensa o KV Cache e recalcula somente a última camada linear antes de devolver o token.',
              'Porque o método aceita todos os tokens sugeridos pelo rascunho sem checagem quando a temperatura passa de $0{,}5$.',
            ],
            correctIndex: 0,
            explanation:
              'Ler os pesos da memória da GPU para processar 1 token ou 5 tokens leva tempo parecido. Quando vários palpites do rascunho são aceitos por passo, a taxa de tokens por segundo sobe sem mudar a distribuição de $p$.',
          },
          {
            question:
              'Se o rascunho propõe o token $x$ com $q(x) = 0{,}20$, mas o modelo alvo dá $p(x) = 0{,}50$, qual a chance de aceitação no Speculative Decoding?',
            options: [
              '$0{,}40$, obtida dividindo a probabilidade do rascunho $q(x)$ pela probabilidade do alvo $p(x)$.',
              '$0{,}30$, que corresponde à diferença $p(x) - q(x)$ enviada para a distribuição residual.',
              '$1{,}00$, pois $\\min(1, p(x)/q(x)) = \\min(1, 2{,}5) = 1$, aceitando sempre.',
              '$0{,}50$, valor igual à probabilidade dada pelo modelo alvo $p(x)$ depois do Softmax.',
            ],
            correctIndex: 2,
            explanation:
              'A regra de aceitação é $\\min(1, p(x)/q(x)) = \\min(1, 0{,}50/0{,}20) = 1{,}0$. Como o rascunho subestimou $x$, o token é sempre aceito quando proposto, e o déficit $0{,}30$ vai para a distribuição residual.',
          },
          {
            question: 'O que acontece com a distribuição de um LLM quando você sobe a temperatura de $T = 0{,}2$ para $T = 1{,}8$?',
            options: [
              'A curva fica mais pontuda e determinística, derrubando a entropia para perto do comportamento Greedy.',
              'A curva fica mais achatada (maior entropia), elevando a chance relativa de tokens menos prováveis.',
              'A ordem dos candidatos se inverte, fazendo o token de menor logit assumir a primeira colocação.',
              'Todos os tokens fora do conjunto Top-p somem antes mesmo de os logits serem divididos por $T$.',
            ],
            correctIndex: 1,
            explanation:
              'Dividir os logits por $T > 1$ encurta as diferenças entre eles, aproximando o Softmax da uniforme e subindo a entropia sem inverter a ordem do ranking.',
          },
        ],
        references: [
          {
            title: 'The Curious Case of Neural Text Degeneration (Holtzman et al., 2020)',
            url: 'https://arxiv.org/abs/1904.09751',
            kind: 'paper',
          },
          {
            title: 'Fast Inference from Transformers via Speculative Decoding (Leviathan et al., 2023)',
            url: 'https://arxiv.org/abs/2211.17192',
            kind: 'paper',
          },
          {
            title: 'Accelerating Large Language Model Decoding with Speculative Sampling (Chen et al., 2023)',
            url: 'https://arxiv.org/abs/2302.01318',
            kind: 'paper',
          },
          {
            title: 'Turning Up the Heat: Min-p Sampling for Creative and Coherent LLM Outputs (Nguyen et al., 2024)',
            url: 'https://arxiv.org/abs/2407.01082',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 8.3
      // ---------------------------------------------------------------------
      {
        id: 'w8-l3',
        weekId: 8,
        number: '8.3',
        title: 'Inferência em escala, KV Cache e quantização',
        tagline:
          'Dimensione o KV Cache, entenda FlashAttention e PagedAttention e avalie o ganho da quantização.',
        durationMin: 60,
        intuition: {
          hook: 'Uma GPU H100 faz quase um quatrilhão de operações por segundo. Mesmo assim, basta servir um modelo de 8 bilhões de parâmetros para algumas dezenas de pessoas ao mesmo tempo para a memória de vídeo encher e a geração travar. O motivo é físico: na inferência, mover bytes entre memórias da GPU costuma custar muito mais tempo do que multiplicar matrizes.',
          analogyTitle: 'A bancada do chef e a despensa no subsolo',
          analogyBody:
            'Os Tensor Cores funcionam como um chef muito rápido trabalhando numa bancada minúscula dentro do chip, a SRAM (cerca de $34\\text{ MB}$ de cache L1 e memória compartilhada mais $50\\text{ MB}$ de L2 na H100), ligada por uma escada estreita a uma despensa enorme no subsolo, a HBM ($80\\text{ GB}$ de VRAM). A atenção ingênua desce a escada só para despejar uma bandeja gigante $T \\times T$ no subsolo e sobe de novo para buscá-la, gastando quase o tempo inteiro na escada. O FlashAttention corta os dados em blocos que cabem na bancada para fechar a conta sem gravar $T \\times T$ na HBM, enquanto o KV Cache guarda os ingredientes já preparados e o PagedAttention organiza a prateleira em caixas fixas. Já a quantização compacta os pesos para trazer até $4\\times$ mais informação em cada viagem pela escada.',
          keyTakeaways: [
            'A leitura do prompt (Prefill) é limitada por cálculo e governa o tempo até o primeiro token (TTFT), enquanto a geração passo a passo (Decode) é limitada por banda de memória e governa tokens por segundo.',
            'O KV Cache cresce com lote, contexto e camadas segundo $\\text{Mem}_{\\text{KV}} = 2 B S L H_{kv} d_h b$, virando o principal limite de concorrência em textos longos.',
            'O FlashAttention usa blocos na SRAM e Online Softmax para calcular a atenção exata com memória $O(N)$ em vez de $O(N^2)$ e muito menos viagens à HBM.',
            'Continuous Batching (Orca) com PagedAttention (vLLM) derruba a fragmentação interna do KV Cache para menos de $4\\%$ e viabiliza Prefix Caching, enquanto a quantização W4A16 (AWQ e GPTQ) acelera o decode.',
          ],
        },
        sections: [
          {
            title: 'Prefill, decode e o tamanho do KV Cache',
            body: `Sem cache, gerar o $t$-ésimo token obrigaria a refazer, a cada passo, as projeções $K$ e $V$ e toda a atenção entre os $t-1$ tokens anteriores, um desperdício cúbico $O(T^3)$ ao longo da resposta. O **KV Cache** guarda os tensores $K$ e $V$ já calculados em cada camada. A cada token novo, computamos apenas $q_t, k_t, v_t$, anexamos $k_t, v_t$ ao cache e fazemos a atenção sobre o histórico em $O(t)$.

Esse mecanismo separa a inferência em dois regimes distintos no **Roofline Model**, que compara a capacidade de cálculo com a banda de memória da GPU. Na H100 SXM, o pico BF16 de $989\\text{ TFLOP/s}$ dividido pela banda HBM3 de $3{,}35\\text{ TB/s}$ coloca o ponto de equilíbrio em $\\approx 295\\text{ FLOPs/byte}$.

No **Prefill** (leitura do prompt), todos os $S$ tokens entram juntos em grandes multiplicações matriz-matriz (\`GEMM\`). A intensidade aritmética passa fácil de $295\\text{ FLOPs/byte}$, então o regime é limitado por cálculo (*Compute-Bound*) e governa o TTFT (*Time To First Token*).

No **Decode** (geração token a token), acontece o oposto. Pegue um único usuário ($B=1$) numa H100 de $80\\text{ GB}$ rodando um modelo de 8B parâmetros em FP16/BF16 ($\\approx 16\\text{ GB}$ de pesos). Para produzir um token, a GPU lê os $16\\text{ GB}$ da HBM e executa só $2$ FLOPs por peso numa multiplicação matriz-vetor (\`GEMV\`), com intensidade aritmética de $\\approx 1\\text{ FLOP/byte}$, regime totalmente limitado por banda de memória (*Memory-Bandwidth-Bound*). Mesmo ignorando o KV Cache, o teto físico fica em $\\frac{3{,}35\\text{ TB/s}}{16\\text{ GB}} = \\frac{3.350\\text{ GB/s}}{16\\text{ GB}} \\approx 209\\text{ tokens/s}$, com os Tensor Cores quase parados. Já um modelo de 70B em FP16 precisa de $\\approx 140\\text{ GB}$ só para pesos e nem cabe numa única H100 de 80 GB, exigindo mais GPUs ou quantização.

O espaço ocupado pelo KV Cache segue a fórmula exata:

$$\\text{Mem}_{\\text{KV}} = 2 \\cdot B \\cdot S \\cdot L \\cdot H_{kv} \\cdot d_h \\cdot b$$

Aqui o fator $2$ conta $K$ e $V$, $B$ é o tamanho do lote, $S$ o comprimento da sequência, $L$ o número de camadas, $H_{kv}$ as cabeças de chave e valor, $d_h$ a dimensão por cabeça e $b$ os bytes por número ($2$ em FP16/BF16, $1$ em FP8).`,
            callout: {
              type: 'math',
              title: 'Por que lotes maiores aceleram o decode',
              content:
                'No decode, ler os $16\\text{ GB}$ de pesos da HBM leva o mesmo tempo para 1 usuário ou para 64 usuários juntos. Agrupar requisições sobe a intensidade aritmética de $1$ para $64\\text{ FLOPs/byte}$ e multiplica a vazão total de tokens por segundo, até esbarrar no limite de VRAM do KV Cache.',
            },
          },
          {
            title: 'FlashAttention, Orca e PagedAttention',
            body: `A implementação ingênua da atenção calcula $S = QK^\\top \\in \\mathbb{R}^{N \\times N}$, grava $S$ na HBM lenta, lê $S$ de volta para fazer $P = \\text{softmax}(S)$, grava $P$ na HBM e lê $P$ outra vez para multiplicar $O = PV$. Para $N = 32.768$, uma cabeça sozinha gastaria gigabytes só em matrizes intermediárias.

O **FlashAttention** (Dao et al., 2022; v2/v3) reorganiza essa conta olhando a hierarquia de memória (*IO-Aware*). Ele divide $Q, K, V$ em blocos pequenos (*tiles*) que cabem inteiros na SRAM rápida dentro do chip. Como o Softmax normal precisa ver a linha inteira antes de dividir pelo denominador, o algoritmo usa **Online Softmax**: guarda um máximo corrente $m_i$ e um denominador corrente $\\ell_i$, ajustando o acumulador parcial de saída $O_i$ sempre que um bloco traz um máximo maior. Assim a matriz $N \\times N$ nunca é escrita na HBM, a memória cai de $O(N^2)$ para $O(N)$ e o resultado continua matematicamente equivalente.

No servidor de inferência, duas ideias mudaram a capacidade de atender vários usuários ao mesmo tempo. O **Continuous Batching** (introduzido pelo **Orca**, Yu et al., 2022) abandona os lotes estáticos que esperam a resposta mais longa acabar: o agendamento roda a cada passo e, assim que um pedido emite \`EOS\`, outro ocupa a vaga na hora.

Em paralelo, o **PagedAttention** (vLLM, Kwon et al., 2023) acaba com o desperdício de reservar blocos contíguos pelo comprimento máximo de contexto. Inspirado na memória virtual de sistemas operacionais, ele divide o KV Cache em páginas físicas de tamanho fixo (por exemplo, 16 tokens por bloco), ligadas por uma *Block Table*. Isso elimina a fragmentação externa, baixa a fragmentação interna para menos de $4\\%$ (só a sobra do último bloco de cada pedido) e permite *Prefix Caching*, onde vários pedidos com o mesmo *system prompt* apontam para os mesmos blocos físicos sem cópias.`,
            callout: {
              type: 'tip',
              title: 'FlashAttention não aproxima a conta',
              content:
                'Ao contrário de atenções esparsas ou lineares que alteram a fórmula, o FlashAttention calcula a mesma atenção padrão. A única diferença vem do arredondamento normal de ponto flutuante (unit roundoff de $\\approx 4{,}9 \\times 10^{-4}$ em FP16 e $\\approx 3{,}9 \\times 10^{-3}$ em BF16, que veremos na Aula 8.4).',
            },
          },
          {
            title: 'Quantização em produção e canais outliers',
            body: `Como o decode trava na leitura de bytes da HBM, reduzir os pesos de FP16 ($16$ bits) para FP8 ($8$ bits) ou INT4 ($4$ bits) ajuda em duas frentes ao mesmo tempo: gasta menos VRAM e gera tokens mais rápido.

Na **quantização** simétrica por grupo (como grupos de 128 pesos dividindo uma escala $s$), arredondamos cada peso e depois reconstruímos a aproximação:

$$q = \\text{clip}\\!\\left(\\text{round}\\!\\left(\\frac{w}{s}\\right), \\; -Q_{\\max}, \\; Q_{\\max}\\right), \\qquad \\hat{w} = q \\cdot s$$

Em LLMs com alguns bilhões de parâmetros, porém, Dettmers et al. (*LLM.int8()*) notaram que surgem *outliers* sistemáticos nas ativações: poucos canais ficam com valores bem maiores do que a média, e comprimi-los sem cuidado derruba a qualidade. Na prática, duas abordagens resolvem isso.

Na quantização apenas de pesos (**W4A16**, como GPTQ, AWQ e GGUF), os pesos ficam em 4 bits na HBM e voltam para FP16 nos registradores na hora de multiplicar. O AWQ (Lin et al., 2024) acha cerca de $1\\%$ dos canais ligados às ativações mais fortes e os protege por reescalonamento antes de quantizar, preservando a qualidade enquanto acelera o decode. Já na quantização de pesos e ativações (**W8A8**, como FP8 e SmoothQuant), os dois lados descem para 8 bits para aproveitar Tensor Cores nativos de 8 bits em GPUs como H100 e B200, acelerando também o Prefill e lotes grandes limitados por cálculo.`,
            callout: {
              type: 'warning',
              title: 'Não confie só na perplexidade ao quantizar',
              content:
                'Um modelo INT4 pode perder pouco em perplexidade geral e ainda assim cair bastante em contas de várias etapas ou em sintaxe rígida de código. Teste sempre nos benchmarks da sua tarefa antes de subir INT4 para produção.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Cálculo do KV Cache e atualização online do Softmax',
          formulaLatex:
            '\\text{Mem}_{\\text{KV}} = 2 \\cdot B \\cdot S \\cdot L \\cdot H_{kv} \\cdot d_h \\cdot b, \\qquad m_{\\text{novo}} = \\max(m_{\\text{ant}}, \\tilde{m}), \\quad \\ell_{\\text{novo}} = e^{m_{\\text{ant}} - m_{\\text{novo}}} \\ell_{\\text{ant}} + e^{\\tilde{m} - m_{\\text{novo}}} \\tilde{\\ell}',
          explanation:
            'A primeira equação conta exatamente quantos bytes o KV Cache ocupa na VRAM. A segunda mostra o passo do Online Softmax no FlashAttention: ao varrer blocos de chaves e valores na SRAM, corrigimos o denominador antigo $\\ell_{\\text{ant}}$ por $e^{m_{\\text{ant}} - m_{\\text{novo}}}$ sempre que aparece um máximo maior, obtendo o Softmax global exato numa só passagem.',
          symbolGlossary: [
            {
              symbol: 'B, \\; S, \\; L',
              meaning: 'Tamanho do lote, comprimento da sequência e número de camadas',
              intuition: 'Os três fatores que fazem o KV Cache crescer rápido quando sobe o tráfego.',
            },
            {
              symbol: 'H_{kv}, \\; d_h, \\; b',
              meaning: 'Cabeças de KV, dimensão da cabeça e bytes por número',
              intuition: 'Alvos diretos de corte usando GQA (reduz $H_{kv}$) e KV Cache em FP8 (baixa $b$ de 2 para 1).',
            },
            {
              symbol: 'm_{\\text{ant}}, \\; \\tilde{m}',
              meaning: 'Máximo visto até o bloco anterior e máximo local do novo bloco',
              intuition: 'Mantém os expoentes $\\le 0$ para evitar *overflow* nas exponenciais.',
            },
            {
              symbol: '\\ell_{\\text{ant}}, \\; \\tilde{\\ell}',
              meaning: 'Denominadores parciais do Softmax (soma das exponenciais)',
              intuition: 'Reescalados a cada bloco para convergir ao denominador exato da linha inteira.',
            },
          ],
          workedExample: {
            title: 'Tamanho do KV Cache e Softmax em dois blocos',
            steps: [
              'Na primeira conta (KV Cache), pegue um modelo como o Llama 3 8B ($L = 32$ camadas, $H_{kv} = 8$ cabeças GQA, $d_h = 128$, FP16 com $b = 2$ bytes) atendendo $B = 16$ usuários com $S = 8.192$ tokens cada.',
              'Cada token nas 32 camadas gasta $2 \\times 32 \\times 8 \\times 128 \\times 2 = 131.072\\text{ bytes} = 128\\text{ KiB/token}$.',
              'Uma sequência de $8.192$ tokens ocupa $8.192 \\times 128\\text{ KiB} = 1.048.576\\text{ KiB} = 1{,}0\\text{ GiB}$ ($2^{30}$ bytes). Com $B = 16$, o KV Cache chega a $16{,}0\\text{ GiB}$, o mesmo espaço de todos os pesos FP16 do modelo; sem GQA ($H_{kv} = 32$), seriam $64{,}0\\text{ GiB}$.',
              'Na segunda conta (Online Softmax), divida $[2{,}0, \\; 0{,}0, \\; 3{,}0, \\; 1{,}0]$ em dois blocos na SRAM: Bloco 1 $= [2, 0]$ e Bloco 2 $= [3, 1]$. No Bloco 1, temos $m_1 = 2$ e $\\ell_1 = e^0 + e^{-2} \\approx 1{,}1353$.',
              'No Bloco 2, temos $\\tilde{m} = 3$ e $\\tilde{\\ell} = e^0 + e^{-2} \\approx 1{,}1353$. Atualizando: $m_{\\text{novo}} = \\max(2, 3) = 3$ e $\\ell_{\\text{novo}} = e^{2-3}(1{,}1353) + e^{3-3}(1{,}1353) = 0{,}3679(1{,}1353) + 1{,}1353 = 1{,}5530$. Conferindo direto no vetor inteiro: $e^{2-3} + e^{0-3} + e^{3-3} + e^{1-3} = 0{,}3679 + 0{,}0498 + 1 + 0{,}1353 = 1{,}5530$, valor idêntico.',
            ],
            conclusion:
              'Nesse lote, o GQA poupou $48\\text{ GiB}$ de VRAM, e o Online Softmax chegou ao mesmo denominador global sem juntar os dois blocos na HBM.',
          },
        },
        codeExample: {
          title: 'FlashAttention em blocos, KV Cache e INT4 em NumPy',
          language: 'python',
          description:
            'O script roda o FlashAttention em blocos e confere o erro máximo na casa de 1e-16 em float64 contra a atenção ingênua, compara o tamanho do KV Cache em MHA e GQA e aplica quantização INT4 por grupo.',
          code: `import numpy as np

np.random.seed(99)

# 1) FlashAttention (Online Softmax em blocos) vs Atencao Ingenua
def flash_attention_tiled(Q, K, V, block_c=16):
    N, d = Q.shape
    O = np.zeros((N, d))
    m = np.full((N, 1), -np.inf)
    l = np.zeros((N, 1))
    scale = 1.0 / np.sqrt(d)
    for start in range(0, N, block_c):
        K_blk = K[start:start + block_c]
        V_blk = V[start:start + block_c]
        S_blk = (Q @ K_blk.T) * scale
        m_blk = np.max(S_blk, axis=1, keepdims=True)
        m_new = np.maximum(m, m_blk)
        alpha_old = np.exp(m - m_new)
        P_blk = np.exp(S_blk - m_new)
        l_new = alpha_old * l + np.sum(P_blk, axis=1, keepdims=True)
        O = (O * (l * alpha_old) + P_blk @ V_blk) / l_new
        m, l = m_new, l_new
    return O

N_seq, d_h = 64, 32
Q, K, V = [np.random.randn(N_seq, d_h) for _ in range(3)]
S_full = (Q @ K.T) / np.sqrt(d_h)
P_full = np.exp(S_full - S_full.max(axis=1, keepdims=True))
P_full /= P_full.sum(axis=1, keepdims=True)
O_naive = P_full @ V
O_flash = flash_attention_tiled(Q, K, V, block_c=16)
print(f"Erro max |FlashAttention - Naive|: {np.max(np.abs(O_flash - O_naive)):.2e}")

# 2) Calculadora de KV Cache (FP16, L=32, d_head=128, S=8192, B=16)
for name, h_kv in [("MHA (32 KV heads)", 32), ("GQA (8 KV heads) ", 8)]:
    gib = (2 * 16 * 8192 * 32 * h_kv * 128 * 2) / (1024 ** 3)
    print(f"KV Cache {name}: {gib:.1f} GiB")

# 3) Quantizacao simetrica INT4 por grupo (group_size=32)
W = np.random.randn(16, 128) * 0.05
W_groups = W.reshape(-1, 32)
scales = np.max(np.abs(W_groups), axis=1, keepdims=True) / 7.0
W_q = np.clip(np.round(W_groups / scales), -7, 7).astype(np.int8)
W_deq = (W_q * scales).reshape(W.shape)
rel_err = np.linalg.norm(W - W_deq) / np.linalg.norm(W)
print(f"INT4 por grupo -> erro relativo L2: {rel_err*100:.2f}% | compressao vs FP16: ~3.6x")`,
          expectedOutput: `Erro max |FlashAttention - Naive|: 4.44e-16
KV Cache MHA (32 KV heads): 64.0 GiB
KV Cache GQA (8 KV heads) : 16.0 GiB
INT4 por grupo -> erro relativo L2: 9.83% | compressao vs FP16: ~3.6x`,
        },
        commonPitfalls: [
          {
            myth: 'FlashAttention ganha velocidade ignorando tokens distantes, como uma atenção aproximada.',
            reality:
              'FlashAttention calcula exatamente a mesma atenção sobre todos os pares de tokens. A velocidade vem de evitar leituras e gravações repetidas na HBM lenta usando blocos na SRAM e Online Softmax.',
          },
          {
            myth: 'Na geração para um usuário só, a velocidade da GPU trava por falta de TFLOPs.',
            reality:
              'Em lotes pequenos, o decode faz cerca de 1 FLOP por byte lido e fica preso pela largura de banda da HBM. Nesse regime, placas com mais GB/s de memória batem placas com mais TFLOPs.',
          },
          {
            myth: 'Quantizar pesos para INT4 (W4A16) só economiza VRAM e não acelera a resposta, porque a multiplicação segue em FP16.',
            reality:
              'Como o decode trava na leitura da memória, trazer cerca de $4\\times$ menos bytes da HBM e desquantizar nos registradores do chip aumenta bastante os tokens por segundo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'O que permite ao FlashAttention evitar gravar a matriz $N \\times N$ na HBM mantendo o resultado exato da atenção?',
            options: [
              'Trocar o Softmax por uma função linear baseada em ReLU para fatorar a conta $(QK^\\top)V$ sem matriz quadrada.',
              'Limitar a janela de atenção só aos últimos 512 tokens vizinhos por meio de uma máscara em faixa diagonal.',
              'Quantizar o KV Cache para 4 bits de modo automático antes de gravar a matriz de atenção na memória principal.',
              'Calcular blocos de $Q, K, V$ na SRAM atualizando o máximo e o denominador com Online Softmax.',
            ],
            correctIndex: 3,
            explanation:
              'Mantendo $(m_i, \\ell_i)$ na SRAM rápida e reescalando a saída acumulada a cada bloco de chaves e valores, o FlashAttention obtém o Softmax global exato sem gravar $QK^\\top$ na HBM.',
          },
          {
            question: 'Qual problema de memória o PagedAttention (vLLM) resolve durante a inferência?',
            options: [
              'Troca o Continuous Batching do Orca e dispensa escalonar requisições a cada iteração de geração.',
              'Divide o KV Cache em páginas fixas, baixando a fragmentação interna para $<4\\%$ e liberando Prefix Caching.',
              'Zera qualquer sobra de memória e garante $0\\%$ de espaço ocioso até no último bloco de cada sequência.',
              'Converte os pesos do modelo de FP16 para INT4 automaticamente enquanto carrega o checkpoint na GPU.',
            ],
            correctIndex: 1,
            explanation:
              'Reservar blocos contíguos pelo tamanho máximo desperdiçava boa parte da VRAM. O PagedAttention organiza o KV Cache em páginas fixas, elimina fragmentação externa, baixa a interna para $<4\\%$ e permite Prefix Caching junto ao Continuous Batching do Orca.',
          },
          {
            question:
              'Por que quantizar só os pesos em W4A16 (como no AWQ) acelera bem o decode com $B = 1$, mas ajuda pouco num prefill longo?',
            options: [
              'Porque no prefill o modelo consulta apenas o KV Cache e não chega a multiplicar os pesos das camadas lineares.',
              'Porque no prefill as contas rodam primeiro em FP32 na CPU antes de mandar as ativações prontas para a GPU.',
              'Porque o decode ($B=1$) trava na banda HBM, onde ler $4\\times$ menos ajuda, enquanto o prefill trava em cálculo FP16.',
              'Porque o AWQ desliga a proteção dos canais outliers em prompts longos e dobra os FLOPs durante o prefill.',
            ],
            correctIndex: 2,
            explanation:
              'No decode ($B=1$), o limite é ler pesos da HBM, então comprimir para 4 bits acelera a leitura. No prefill longo (*compute-bound*), desquantizar para FP16 não aumenta os TFLOPs; para acelerar o prefill entram formatos W8A8 como FP8 nativo.',
          },
        ],
        references: [
          {
            title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness (Dao et al., 2022)',
            url: 'https://arxiv.org/abs/2205.14135',
            kind: 'paper',
          },
          {
            title: 'Efficient Memory Management for Large Language Model Serving with PagedAttention — vLLM (Kwon et al., 2023)',
            url: 'https://arxiv.org/abs/2309.06180',
            kind: 'paper',
          },
          {
            title: 'Orca: A Distributed Serving System for Transformer-Based Generative Models (Yu et al., OSDI 2022)',
            url: 'https://www.usenix.org/conference/osdi22/presentation/yu',
            kind: 'paper',
          },
          {
            title: 'AWQ: Activation-aware Weight Quantization for LLM Compression and Acceleration (Lin et al., 2024)',
            url: 'https://arxiv.org/abs/2306.00978',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 8.4 (NOVA)
      // ---------------------------------------------------------------------
      {
        id: 'w8-l4',
        weekId: 8,
        number: '8.4',
        title: 'Precisão numérica e treino distribuído',
        tagline:
          'Escolha o formato numérico certo, evite underflow e distribua a memória do treino entre várias GPUs.',
        durationMin: 55,
        intuition: {
          hook: 'Um modelo de 7 bilhões de parâmetros ocupa só 14 GB no disco, mas estoura uma GPU de 80 GB assim que o treino começa. Ao mesmo tempo, trocar os pesos de FP16 para BF16 faz sumir erros de NaN sem mexer na taxa de aprendizado. Entender como os bits são distribuídos nos números e nos estados do otimizador explica os dois problemas.',
          analogyTitle: 'A etiqueta de 16 casas e a cozinha dividida',
          analogyBody:
            'Guardar um número em 16 bits é como preencher uma etiqueta fixa de 16 quadradinhos, decidindo quantos vão para o expoente (o alcance entre valores minúsculos e gigantes) e quantos vão para a mantissa (as casas de detalhe). O FP16 dedica mais quadradinhos ao detalhe e poucos ao alcance, fazendo gradientes pequenos zerarem; o BF16 aceita menos detalhe, mas copia o alcance inteiro do FP32 e evita esse problema. No treino em várias GPUs, o DDP dá uma cozinha completa igual a cada cozinheiro, repetindo espaço. Já o ZeRO e o FSDP dividem despensa e panelas entre a equipe e buscam cada ingrediente só no segundo em que a camada precisa dele.',
          keyTakeaways: [
            'Um ponto flutuante reparte seus bits entre sinal ($s$), expoente ($e$, faixa dinâmica) e mantissa ($m$, precisão relativa, com erro unitário $u = 2^{-(m+1)}$).',
            'O BF16 (8 bits de expoente, 7 de mantissa) iguala a faixa do FP32 e dispensa Dynamic Loss Scaling, ao contrário do FP16 (5 de expoente, 10 de mantissa), que estoura acima de $65.504$ e zera gradientes pequenos.',
            'O FP8 (E4M3 para pesos e ativações, E5M2 para gradientes) dobra o pico de cálculo em GPUs novas, enquanto o NF4 distribui 16 níveis nos quantis da curva normal para pesos congelados.',
            'Treinar com AdamW em precisão mista usa $16\\Psi$ bytes estáticos; Activation Checkpointing reduz a memória das ativações recalculando blocos, e ZeRO-1/2/3 (FSDP) fatia estados entre $N_d$ GPUs.',
          ],
        },
        sections: [
          {
            title: 'Formatos FP32, FP16, BF16, FP8 e NF4',
            body: `Computadores aproximam números reais usando notação científica na base $2$:

$$x = (-1)^s \\times (1 + f) \\times 2^{e - \\text{bias}}$$

Aqui $s$ é $1$ bit de sinal ($0$ positivo, $1$ negativo), $e$ é o **expoente** deslocado pelo *bias* (define a faixa dinâmica, do menor ao maior número) e $f$ é a parte fracionária guardada nos $m$ bits de **mantissa** (define a precisão relativa, cujo erro máximo de arredondamento, chamado *unit roundoff*, vale $u = 2^{-(m+1)}$).

Cinco formatos aparecem no dia a dia de IA. O **FP32** (32 bits: 1s, 8e, 23m) chega até $\\approx 3{,}4 \\times 10^{38}$ com $u = 2^{-24} \\approx 6{,}0 \\times 10^{-8}$, servindo como referência para acumulação e estados do otimizador. O **FP16** (16 bits: 1s, 5e, 10m) tem boa precisão ($u = 2^{-11} \\approx 4{,}9 \\times 10^{-4}$), mas faixa normal estreita ($6{,}1 \\times 10^{-5}$ a $65.504$), estourando fácil para \`inf\` ou zerando gradientes pequenos.

O **BF16** (*Brain Float 16*, 16 bits: 1s, 8e, 7m) reduz a precisão ($u = 2^{-8} \\approx 3{,}9 \\times 10^{-3}$), mas conserva exatamente os mesmos 8 bits de expoente do FP32 e a mesma faixa dinâmica. Como redes neurais toleram ruído de arredondamento melhor do que *overflow* ou *underflow*, o BF16 virou o padrão de treino em GPUs Ampere, Hopper, Blackwell e TPUs.

Em hardware recente como H100 e B200 entra o **FP8** (8 bits) em duas versões com fatores de escala por tensor ou bloco: **E4M3** ($4$ bits de expoente, $3$ de mantissa, até $\\pm 448$) guarda pesos e ativações no *forward* por oferecer mais precisão, e **E5M2** ($5$ de expoente, $2$ de mantissa, até $\\pm 57.344$) guarda gradientes no *backward* por ter maior alcance. Por fim, o **NF4** (*4-bit NormalFloat*, do QLoRA, Dettmers et al., 2023) foge do ponto flutuante uniforme: como pesos de redes costumam seguir perto de uma normal $\\mathcal{N}(0, \\sigma^2)$, o NF4 põe seus 16 níveis exatamente nos quantis iguais da curva normal, concentrando níveis perto de zero e menos nas caudas.`,
            callout: {
              type: 'math',
              title: 'Atalho para diferenciar FP16 e BF16',
              content:
                'Cortar os últimos 16 bits de um FP32 produz direto um BF16 (mesmo alcance, perdendo $16$ bits de mantissa, cerca de $5$ dígitos decimais). Já o FP16 mantém mais precisão perto de $1$, mas encolhe o expoente de $8$ para $5$ bits.',
            },
          },
          {
            title: 'Precisão mista, loss scaling e checkpointing',
            body: `Mesmo rodando o *forward* e o *backward* em BF16 ou FP16 para aproveitar os Tensor Cores, quase nunca guardamos tudo em 16 bits. No **Mixed Precision Training** (Micikevicius et al., 2018), mantemos uma cópia mestre dos pesos (*master weights*) e os dois momentos do Adam ($m$ e $v$) em FP32. Se um peso vale $1{,}0$ e o passo $-\\eta g$ vale $10^{-4}$, somar $1{,}0 + 10^{-4}$ direto em BF16 arredonda de volta para $1{,}0$ e trava o aprendizado.

Em placas que só têm FP16 (como Volta, Turing e algumas GPUs domésticas), entra o **Dynamic Loss Scaling**:
1. Multiplicamos a perda $\\mathcal{L}$ por uma escala grande $S$ (por exemplo, $S = 2^{15} = 32.768$) antes do \`backward()\`. Pela regra da cadeia, os gradientes também saem multiplicados por $S$, escapando da zona de *underflow* do FP16.
2. Antes de atualizar os pesos em FP32, dividimos os gradientes por $S$ para recuperar o valor real.
3. Se surgir \`inf\` ou \`NaN\` (*overflow*), pulamos esse passo e dividimos $S$ por dois; após muitas iterações limpas, dobramos $S$. Em BF16, a faixa ampla dispensa esse mecanismo.

Outro grande consumidor de VRAM são as ativações intermediárias mantidas entre o forward e o backward, que crescem com o lote $B$, o contexto $T$ e as $L$ camadas. O **Activation Checkpointing** (ou *Gradient Checkpointing*, Chen et al., 2016) guarda só a entrada de cada bloco Transformer e recalcula o forward do bloco durante o backward. Você paga cerca de $33\\%$ a mais de FLOPs (um segundo forward), mas derruba o gasto de VRAM das ativações e evita erros de *Out of Memory* (OOM).`,
            callout: {
              type: 'tip',
              title: 'Quando vale ligar o checkpointing de ativações',
              content:
                'Se a GPU estourar VRAM ao subir o tamanho do contexto $T$ ou o micro-batch $B$, ative checkpointing seletivo na atenção ou nos blocos. O tempo extra de recálculo costuma se pagar ao liberar lotes maiores e melhor uso da placa.',
            },
          },
          {
            title: 'Memória do treino e fatiamento com DDP, ZeRO e FSDP',
            body: `Some a memória estática (sem ativações) para treinar um modelo de $\\Psi$ parâmetros com AdamW em precisão mista: pesos em BF16/FP16 consomem $2\\Psi$ bytes, gradientes em BF16/FP16 consomem $2\\Psi$ bytes e os estados em FP32 (*master weights* $4\\Psi$, primeiro momento $m$ $4\\Psi$ e segundo momento $v$ $4\\Psi$) consomem $12\\Psi$ bytes. No total são $16\\Psi$ bytes. Num modelo de $7\\text{B}$ parâmetros, isso já soma $112\\text{ GB}$, acima de uma GPU H100 de $80\\text{ GB}$.

Para distribuir esse treino em $N_d$ GPUs existem estratégias em camadas crescentes de fatiamento. No **DDP** (*Distributed Data Parallel*), cada GPU guarda uma cópia inteira dos $16\\Psi$ bytes, processa um pedaço diferente do lote e soma gradientes via \`All-Reduce\`. É simples e rápido na rede, mas não reduz a memória por placa: se o modelo não cabe em 1 GPU, DDP não resolve.

O **ZeRO** (*Zero Redundancy Optimizer*, Rajbhandari et al., 2020) e o **PyTorch FSDP** (Zhao et al., 2023) cortam essa repetição fatiando (*sharding*) os estados igualmente entre as $N_d$ GPUs:
- ZeRO-1 fatia só os estados do otimizador ($12\\Psi / N_d$), deixando $4\\Psi + \\frac{12\\Psi}{N_d}$ por GPU.
- ZeRO-2 fatia otimizador e gradientes ($14\\Psi / N_d$), deixando $2\\Psi + \\frac{14\\Psi}{N_d}$ por GPU.
- ZeRO-3 / FSDP (*Fully Sharded Data Parallel*) fatia otimizador, gradientes e pesos, chegando a $\\frac{16\\Psi}{N_d}$ por GPU. Antes de cada camada, as GPUs juntam os pesos daquela camada com \`All-Gather\`, rodam a conta e soltam as fatias alheias; no backward, sincronizam gradientes com \`Reduce-Scatter\`.

Em clusters maiores, com modelos de centenas de bilhões de parâmetros, junta-se FSDP ou ZeRO com *Tensor Parallelism* (dividindo matrizes dentro do mesmo nó ligado por NVLink rápido) e *Pipeline Parallelism* (separando grupos de camadas entre nós).`,
            callout: {
              type: 'warning',
              title: 'O preço de rede do ZeRO-3 e do FSDP',
              content:
                'ZeRO-1 e ZeRO-2 trafegam quase o mesmo volume de dados do DDP ($2\\Psi$). Já o ZeRO-3 e o FSDP acrescentam um \`All-Gather\` extra dos pesos no backward, subindo a comunicação em cerca de $50\\%$ ($3\\Psi$). Para segurar a latência, sobrepõe-se comunicação com cálculo e usa-se *Hybrid Sharding* (FSDP dentro do nó e DDP entre nós).',
            },
          },
        ],
        mathDeepDive: {
          title: 'Ponto flutuante IEEE-754 e memória no ZeRO e FSDP',
          formulaLatex:
            'x = (-1)^s (1 + f) \\, 2^{e - \\text{bias}}, \\qquad M_{\\text{DDP}} = 16\\Psi, \\quad M_{\\text{Z1}} = 4\\Psi + \\frac{12\\Psi}{N_d}, \\quad M_{\\text{Z2}} = 2\\Psi + \\frac{14\\Psi}{N_d}, \\quad M_{\\text{Z3/FSDP}} = \\frac{16\\Psi}{N_d}',
          explanation:
            'A primeira equação determina quais números reais o ponto flutuante representa e qual o passo entre valores vizinhos. As quatro fórmulas seguintes dão a memória estática (em bytes) por GPU ao treinar $\\Psi$ parâmetros com AdamW em precisão mista em $N_d$ GPUs.',
          symbolGlossary: [
            {
              symbol: 's, \\; e, \\; f',
              meaning: 'Bit de sinal, expoente armazenado e fração da mantissa',
              intuition: 'Controlam respectivamente o sinal, a ordem de grandeza e os dígitos de precisão.',
            },
            {
              symbol: 'u = 2^{-(m+1)}',
              meaning: 'Erro de arredondamento unitário (*unit roundoff*)',
              intuition: 'Maior erro relativo ao arredondar um número real para o ponto flutuante mais próximo.',
            },
            {
              symbol: '\\Psi',
              meaning: 'Número total de parâmetros treináveis do modelo',
              intuition: 'Multiplica-se por $16$ bytes no treino com AdamW em precisão mista.',
            },
            {
              symbol: 'N_d',
              meaning: 'Número de GPUs no grupo de paralelismo de dados',
              intuition: 'Quanto maior $N_d$, menor a fatia de estado que cada placa precisa guardar no ZeRO/FSDP.',
            },
            {
              symbol: 'T',
              meaning: 'Comprimento da sequência (tamanho do contexto)',
              intuition: 'Junto com o lote $B$ e as $L$ camadas, define quanto espaço as ativações consomem na VRAM.',
            },
          ],
          workedExample: {
            title: 'Loss scaling em FP16 e memória de um 7B em 8 GPUs',
            steps: [
              'Na primeira conta (FP16 e Loss Scaling), lembre que o FP16 ($5$ bits de expoente, $10$ de mantissa) tem menor normal positivo $2^{-14} \\approx 6{,}10 \\times 10^{-5}$ e menor subnormal positivo $2^{-24} \\approx 5{,}96 \\times 10^{-8}$.',
              'Um gradiente real de $g = 1{,}0 \\times 10^{-8}$ cai abaixo da metade do menor subnormal ($2{,}98 \\times 10^{-8}$) e arredonda para $0{,}0$ exato em FP16, apagando o aprendizado daquela camada.',
              'Usando *Loss Scaling* com $S = 2^{15} = 32.768$, o gradiente escalado vai para $g \\cdot S = 1{,}0 \\times 10^{-8} \\times 32.768 = 3{,}2768 \\times 10^{-4}$, já acima de $6{,}10 \\times 10^{-5}$ (faixa normal do FP16). Ao dividir por $32.768$ em FP32 antes do passo do Adam, recuperamos $g \\approx 1{,}00 \\times 10^{-8}$.',
              'Na segunda conta (memória para $\\Psi = 7 \\times 10^9$ parâmetros em $N_d = 8$ GPUs, com $1\\text{ GB} = 10^9$ bytes), o DDP exige $16 \\times 7 = 112{,}0\\text{ GB}$ por GPU, estourando uma placa de $80\\text{ GB}$.',
              'Com ZeRO-1 cai para $(4 + 12/8) \\times 7 = 5{,}5 \\times 7 = 38{,}5\\text{ GB}$/GPU. Com ZeRO-2 cai para $(2 + 14/8) \\times 7 = 3{,}75 \\times 7 = 26{,}25\\text{ GB}$/GPU. Com ZeRO-3 / FSDP vai para $(16/8) \\times 7 = 2{,}0 \\times 7 = 14{,}0\\text{ GB}$/GPU, deixando $66\\text{ GB}$ livres por placa para ativações e lotes grandes.',
            ],
            conclusion:
              'O Loss Scaling preserva gradientes pequenos que zerariam em FP16 (problema que o BF16 já evita), e o FSDP/ZeRO-3 reduz a memória estática por placa em $8\\times$ ($112\\text{ GB} \\to 14\\text{ GB}$).',
          },
        },
        codeExample: {
          title: 'FP16, BF16, loss scaling, NF4 e memória FSDP',
          language: 'python',
          description:
            'O script emula BF16 manipulando bits de uint32, mostra o underflow do FP16 salvo por Loss Scaling, compara o erro MSE de NF4 e INT4 uniforme em pesos normais e calcula a VRAM por GPU de DDP até FSDP.',
          code: `import math
import numpy as np

np.random.seed(42)

def to_bf16(x_f32):
    # Emula BF16 arredondando/truncando os 16 bits inferiores do IEEE-754 float32
    arr = np.asarray(x_f32, dtype=np.float32)
    u32 = arr.view(np.uint32)
    # Round-to-nearest-even simplificado (adiciona 0x7FFF + bit LSB)
    rounding = np.uint32(0x7FFF) + ((u32 >> np.uint32(16)) & np.uint32(1))
    bf16_u32 = (u32 + rounding) & np.uint32(0xFFFF0000)
    return bf16_u32.view(np.float32)

# 1) Precisao relativa perto de 1.0 e underflow de gradiente pequeno
vals = np.linspace(1.0, 2.0, 1000, dtype=np.float32)
err_fp16 = np.max(np.abs(vals - vals.astype(np.float16).astype(np.float32)) / vals)
err_bf16 = np.max(np.abs(vals - to_bf16(vals)) / vals)
print(f"Erro relativo max em [1,2] -> FP16: {err_fp16:.2e} | BF16: {err_bf16:.2e}")

g_tiny = np.float32(1.0e-8)
g_fp16_raw = np.float16(g_tiny)
scale = np.float32(32768.0)  # 2**15
g_fp16_scaled = float(np.float16(g_tiny * scale)) / float(scale)
g_bf16_raw = float(to_bf16(g_tiny))
print(f"Gradiente real {g_tiny:.1e} -> FP16 puro: {float(g_fp16_raw):.1e} | FP16+LossScale: {g_fp16_scaled:.3e} | BF16 puro: {g_bf16_raw:.3e}")

# 2) NF4 (quantis da Normal(0,1)) vs INT4 uniforme em pesos gaussianos
def norm_ppf(p):
    lo, hi = -6.0, 6.0
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        cdf = 0.5 * (1.0 + math.erf(mid / math.sqrt(2.0)))
        if cdf < p:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)

# 16 niveis NF4 simetricos em quantis (7 negativos, zero, 8 positivos, normalizados em [-1, 1])
probs_neg = np.linspace(0.032, 0.5, 8)[:-1]
probs_pos = np.linspace(0.5, 0.968, 9)[1:]
nf4_raw = np.concatenate([[norm_ppf(p) for p in probs_neg], [0.0], [norm_ppf(p) for p in probs_pos]])
nf4_levels = nf4_raw / np.max(np.abs(nf4_raw))
unif_levels = np.linspace(-1.0, 1.0, 16)

w = np.random.randn(20_000)
w_norm = w / np.max(np.abs(w))
q_nf4 = nf4_levels[np.argmin(np.abs(w_norm[:, None] - nf4_levels[None, :]), axis=1)]
q_unif = unif_levels[np.argmin(np.abs(w_norm[:, None] - unif_levels[None, :]), axis=1)]
print(f"Quantizacao 4-bit (MSE em pesos normais) -> Uniforme: {np.mean((w_norm - q_unif)**2):.6f} | NF4: {np.mean((w_norm - q_nf4)**2):.6f}")

# 3) Memoria estatica por GPU (modelo 7B, AdamW mixed precision, 8 GPUs)
psi_b, n_gpus = 7.0, 8
print(f"7B em {n_gpus} GPUs (GB/GPU) -> DDP: {16*psi_b:.2f} | ZeRO-1: {(4+12/n_gpus)*psi_b:.2f} | ZeRO-2: {(2+14/n_gpus)*psi_b:.2f} | FSDP/ZeRO-3: {(16/n_gpus)*psi_b:.2f}")`,
          expectedOutput: `Erro relativo max em [1,2] -> FP16: 4.78e-04 | BF16: 3.79e-03
Gradiente real 1.0e-08 -> FP16 puro: 0.0e+00 | FP16+LossScale: 9.997e-09 | BF16 puro: 1.001e-08
Quantizacao 4-bit (MSE em pesos normais) -> Uniforme: 0.001483 | NF4: 0.000749
7B em 8 GPUs (GB/GPU) -> DDP: 112.00 | ZeRO-1: 38.50 | ZeRO-2: 26.25 | FSDP/ZeRO-3: 14.00`,
        },
        commonPitfalls: [
          {
            myth: 'O BF16 tem mais precisão numérica do que o FP16 em qualquer conta.',
            reality:
              'Em precisão relativa acontece o contrário: o FP16 tem $10$ bits de mantissa ($u \\approx 4{,}9 \\times 10^{-4}$), enquanto o BF16 tem só $7$ ($u \\approx 3{,}9 \\times 10^{-3}$). O ganho do BF16 está na faixa dinâmica ($8$ bits de expoente, igual ao FP32), que evita *overflow* e *underflow*.',
          },
          {
            myth: 'Treinar em precisão mista BF16 guarda pesos, gradientes e estados do Adam todos em 2 bytes.',
            reality:
              'Os estados do Adam (*master weights*, $m$ e $v$) ficam em FP32 ($12$ bytes por parâmetro) para não apagar passos pequenos por arredondamento. Somando pesos e gradientes em BF16 ($4$ bytes), o custo estático dá $16$ bytes por parâmetro.',
          },
          {
            myth: 'FSDP / ZeRO-3 economiza memória sem nenhum custo extra frente ao DDP.',
            reality:
              'O FSDP precisa rodar \`All-Gather\` para montar os pesos antes de cada camada no forward e no backward, aumentando o tráfego de rede em cerca de $50\\%$ sobre o DDP. Entre nós com rede lenta, essa comunicação pode virar gargalo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que treinar em BF16 dispensa *Dynamic Loss Scaling*, enquanto treinar em FP16 costuma exigir essa técnica?',
            options: [
              'Porque o BF16 traz 10 bits de mantissa e dá erro de arredondamento menor que o FP16 para pesos perto de zero.',
              'Porque o BF16 conserva os 8 bits de expoente do FP32 e evita que gradientes pequenos zerem por underflow.',
              'Porque o BF16 guarda os momentos do otimizador Adam direto em 8 bits sem manter cópia mestre em FP32.',
              'Porque o BF16 liga o Activation Checkpointing em todas as camadas lineares automaticamente durante o treino.',
            ],
            correctIndex: 1,
            explanation:
              'Com só 5 bits de expoente, o FP16 sofre underflow em gradientes pequenos e overflow acima de $65.504$. O BF16 herda os 8 bits de expoente do FP32 e cobre a mesma faixa dinâmica sem escalar a perda.',
          },
          {
            question:
              'Um modelo de $\\Psi = 10\\text{B}$ parâmetros treina com AdamW em precisão mista ($16\\Psi$ bytes estáticos) em $N_d = 4$ GPUs. Quanta memória estática cada GPU ocupa no ZeRO-2 ($2\\Psi + 14\\Psi/N_d$)?',
            options: [
              '$55\\text{ GB}$ por GPU ($20\\text{ GB}$ de pesos replicados mais $35\\text{ GB}$ de fatias).',
              '$40\\text{ GB}$ por GPU, repartindo os $160\\text{ GB}$ totais entre as quatro placas sem cópias.',
              '$70\\text{ GB}$ por GPU, replicando pesos e gradientes inteiros e fatiando só os estados FP32 do AdamW.',
              '$160\\text{ GB}$ por GPU, pois apenas o ZeRO-3 divide os estados estáticos do otimizador entre placas.',
            ],
            correctIndex: 0,
            explanation:
              'No ZeRO-2, cada GPU mantém os pesos inteiros em BF16 ($2\\Psi = 20\\text{ GB}$) e $1/4$ dos gradientes e estados FP32 ($14\\Psi / 4 = 3{,}5 \\times 10 = 35\\text{ GB}$), somando $55\\text{ GB}$ por placa.',
          },
          {
            question:
              'Qual é a troca principal do Activation Checkpointing (Gradient Checkpointing) no treino de Transformers profundos?',
            options: [
              'Corta os FLOPs totais do treino pela metade pulando o cálculo de gradientes nas camadas do meio.',
              'Comprime todas as ativações de BF16 para NF4 em disco e elimina o trabalho de backpropagation.',
              'Diminui o tráfego de rede entre GPUs apagando os estados do otimizador Adam ao fim de cada época.',
              'Corta a VRAM das ativações ao preço de recalcular blocos do forward durante o backward.',
            ],
            correctIndex: 3,
            explanation:
              'Em vez de guardar todas as ativações intermediárias na VRAM para o backward, o checkpointing salva só pontos de partida (como a entrada de cada bloco) e recalcula o resto sob demanda, gastando cerca de $33\\%$ a mais de FLOPs.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule a memória estática por GPU (em GB, com $1\\text{ GB} = 10^9$ bytes) para treinar um modelo de $14\\text{B}$ parâmetros com AdamW em precisão mista ($16\\Psi$ bytes totais) em $8$ GPUs usando: (a) DDP, (b) ZeRO-1, (c) ZeRO-2 e (d) FSDP / ZeRO-3. Em quais casos o estado estático cabe em placas de $80\\text{ GB}$?',
            hint: 'Substitua $\\Psi = 14$ (em bilhões) e $N_d = 8$ nas quatro fórmulas da seção matemática.',
            solution:
              '(a) No DDP: $16 \\times 14 = 224{,}0\\text{ GB}$/GPU, não cabe.\n(b) No ZeRO-1: $(4 + 12/8) \\times 14 = 5{,}5 \\times 14 = 77{,}0\\text{ GB}$/GPU, cabe no limite estático, mas quase sem sobra para ativações.\n(c) No ZeRO-2: $(2 + 14/8) \\times 14 = 3{,}75 \\times 14 = 52{,}5\\text{ GB}$/GPU, cabe com $27{,}5\\text{ GB}$ livres para ativações.\n(d) No FSDP / ZeRO-3: $(16/8) \\times 14 = 2{,}0 \\times 14 = 28{,}0\\text{ GB}$/GPU, cabe com folga de $52\\text{ GB}$ para ativações e contexto longo.',
          },
          {
            prompt:
              'Explique por que somar um passo pequeno $\\Delta w = 10^{-4}$ ao peso $w = 1{,}0$ direto em BF16 (7 bits de mantissa) não muda o valor guardado, e como a precisão mista evita essa perda.',
            hint: 'Calcule a distância entre dois números consecutivos em BF16 no intervalo $[1, 2)$, que vale $2^{-7}$.',
            solution:
              'Em BF16 ($m = 7$ bits de mantissa), entre $1{,}0$ e $2{,}0$ o salto entre números vizinhos vale $2^{-7} = 1/128 \\approx 7{,}81 \\times 10^{-3}$, e metade disso marca o limite de arredondamento ($u = 2^{-8} \\approx 3{,}91 \\times 10^{-3}$). Como $\\Delta w = 10^{-4}$ é quase $40\\times$ menor que $3{,}91 \\times 10^{-3}$, o número $1{,}0001$ volta para $1{,}0$ e o passo some. A precisão mista resolve mantendo uma cópia mestre (*master weights*) em FP32 ($u \\approx 6 \\times 10^{-8}$), onde $1{,}0 + 10^{-4}$ é acumulado sem perda e só depois convertido para BF16 no forward.',
          },
          {
            prompt:
              'Por que o padrão FP8 separa duas variantes (E4M3 e E5M2) em vez de usar um único formato de 8 bits no treino inteiro?',
            hint: 'Compare o que pesa mais para pesos e ativações no forward contra gradientes no backward.',
            solution:
              'Com só 8 bits no total (7 fora o sinal), ganhar alcance no expoente tira precisão na mantissa. No forward, pesos e ativações ficam numa faixa mais concentrada e pedem mais precisão relativa $\\implies$ usa-se E4M3 (3 bits de mantissa, faixa até $\\pm 448$). No backward, os gradientes variam por várias ordens de grandeza e sofrem com underflow e overflow $\\implies$ usa-se E5M2 (os mesmos 5 bits de expoente do FP16, faixa até $\\pm 57.344$).',
          },
        ],
        references: [
          {
            title: 'Mixed Precision Training (Micikevicius et al., 2018)',
            url: 'https://arxiv.org/abs/1710.03740',
            kind: 'paper',
          },
          {
            title: 'ZeRO: Memory Optimizations Toward Training Trillion Parameter Models (Rajbhandari et al., 2020)',
            url: 'https://arxiv.org/abs/1910.02054',
            kind: 'paper',
          },
          {
            title: 'PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel (Zhao et al., 2023)',
            url: 'https://arxiv.org/abs/2304.11277',
            kind: 'paper',
          },
          {
            title: 'Training Deep Nets with Sublinear Memory Cost — Gradient Checkpointing (Chen et al., 2016)',
            url: 'https://arxiv.org/abs/1604.06174',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 8.5 (NOVA)
      // ---------------------------------------------------------------------
      {
        id: 'w8-l5',
        weekId: 8,
        number: '8.5',
        title: 'Montar, treinar e ajustar um Mini-GPT em NumPy',
        tagline:
          'Junte atenção causal, RMSNorm, MLP e Adam num Mini-GPT funcional e confira cada gradiente em NumPy.',
        durationMin: 60,
        intuition: {
          hook: 'Até aqui você estudou atenção causal, RMSNorm, camadas MLP, entropia cruzada e temperatura em peças separadas. Falta ligar tudo no mesmo arquivo e ver uma rede sair de palpites aleatórios para escrever frases completas em português. Nesta aula montamos um Mini-GPT inteiro em NumPy, com o backward escrito à mão e conferido tensor por tensor.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Um GPT completo encadeia embeddings de token e posição, blocos de Pre-RMSNorm com atenção causal e MLP residuais, RMSNorm final e projeção para o vocabulário.',
            'Escrever o backward à mão e checar com gradiente numérico por diferenças centradas (erro relativo $< 10^{-6}$) confirma que as derivadas estão certas antes de confiar na curva de treino.',
            'No passo $0$, a perda inicial esperada fica perto de $\\ln(|V|)$, o equivalente a chutar de modo uniforme; um valor longe disso aponta bug de inicialização ou máscara.',
            'O mesmo código cobre pré-treinamento, geração auto-regressiva respeitando \`block_size\` e ajuste fino (mini-SFT) mascarando a perda no prompt.',
          ],
        },
        sections: [
          {
            title: 'A arquitetura completa do Mini-GPT',
            body: `Nosso Mini-GPT trabalha em nível de caracteres, onde cada letra ou sinal diferente do texto vira um token no vocabulário de tamanho $V$. Assim dispensamos um tokenizador externo e mantemos o foco inteiro no Transformer. Dada uma sequência de índices $x = (x_0, \\dots, x_{T-1})$ com $T \\le \\text{block\\_size}$, o *forward pass* passa por cinco passos:

1. Embeddings somados: $h_0 = E_{\\text{tok}}[x] + E_{\\text{pos}}[0{:}T] \\in \\mathbb{R}^{T \\times d}$.
2. Bloco de atenção causal com Pre-RMSNorm: normalizamos $u = \\text{RMSNorm}(h_0)$, projetamos $Q, K, V$, dividimos em $H$ cabeças de dimensão $d_h = d / H$, aplicamos escala $1/\\sqrt{d_h}$, máscara triangular superior $-\\infty$ e Softmax, recombinamos com $W_O$ e somamos ao atalho residual: $h_1 = h_0 + \\text{Attn}(u)$.
3. Bloco MLP com Pre-RMSNorm: normalizamos $v = \\text{RMSNorm}(h_1)$, aplicamos a rede posição a posição $\\text{MLP}(v) = \\text{SiLU}(v W_1 + b_1) W_2 + b_2$ (com $\\text{SiLU}(z) = z \\sigma(z)$, suave em toda a reta real) e somamos ao residual: $h_2 = h_1 + \\text{MLP}(v)$.
4. Cabeça de linguagem (*LM Head*): normalizamos $h_f = \\text{RMSNorm}(h_2)$ e projetamos para o vocabulário: $z = h_f W_{\\text{lm}} + b_{\\text{lm}} \\in \\mathbb{R}^{T \\times V}$.
5. Perda de entropia cruzada com máscara opcional: comparamos os logits $z_t$ com o próximo token real $y_t = x_{t+1}$, ponderando cada posição por $m_t \\in \\{0, 1\\}$:

$$\\mathcal{L} = -\\frac{1}{\\sum_t m_t} \\sum_{t=0}^{T-1} m_t \\log \\text{softmax}(z_t)_{y_t}$$

No pré-treinamento usamos $m_t = 1$ em todas as posições; no ajuste fino (mini-SFT), zeramos $m_t = 0$ no prefixo e deixamos $m_t = 1$ só na continuação esperada.

Em muitos GPTs reais usa-se **weight tying**, reaproveitando a transposta de $E_{\\text{tok}}$ no lugar de $W_{\\text{lm}}$ para poupar $V \\times d_{\\text{model}}$ parâmetros. Aqui mantemos $W_{\\text{lm}}$ separada para deixar as contas mais fáceis de ler.`,
            callout: {
              type: 'tip',
              title: 'Checagem rápida no passo 0',
              content:
                'Com pesos iniciais pequenos, os logits começam perto de $0$ e cada um dos $V$ tokens sai com probabilidade $\\approx 1/V$. A perda inicial deve cair perto de $-\\ln(1/V) = \\ln(V)$ (para $V = 16$, $\\ln(16) \\approx 2{,}77$). Se der $10$ ou $0{,}2$, há bug na escala ou na máscara.',
            },
          },
          {
            title: 'Backpropagation à mão e teste de gradiente',
            body: `Bibliotecas como o PyTorch montam o grafo de derivadas sozinhas, mas escrever o *backward pass* à mão mostra o que acontece dentro de cada bloco.

Na junção de entropia cruzada com Softmax, o gradiente nos logits simplifica para $\\frac{\\partial \\mathcal{L}}{\\partial z_t} = \\frac{m_t}{\\sum_k m_k} (p_t - \\mathbf{1}_{y_t})$, isto é, a probabilidade prevista menos $1$ na classe certa. Na RMSNorm, com $\\hat{x} = x / \\text{rms}$ e gradiente entrando $g_{\\hat{x}} = \\frac{\\partial \\mathcal{L}}{\\partial y} \\odot \\gamma$, a regra da cadeia leva a:

$$\\frac{\\partial \\mathcal{L}}{\\partial x} = \\frac{1}{\\text{rms}} \\left( g_{\\hat{x}} - \\hat{x} \\cdot \\frac{1}{d}\\sum_{j=1}^{d} g_{\\hat{x}, j} \\hat{x}_j \\right)$$

Na atenção causal, com $g_P = \\frac{\\partial \\mathcal{L}}{\\partial P} = g_O V^\\top$, o gradiente nos scores antes do Softmax linha a linha vale:

$$\\frac{\\partial \\mathcal{L}}{\\partial S_{ij}} = P_{ij} \\left( g_{P,ij} - \\sum_{k} P_{ik} g_{P,ik} \\right)$$

Repare que no triângulo superior mascarado ($j > i$) já temos $P_{ij} = 0$, então o gradiente zera sozinho sem precisar de \`if\` extra. Por fim, na tabela de embeddings, como o mesmo caractere se repete na janela, somamos os gradientes com \`np.add.at(dE_tok, x, dh0)\`, pois escrever \`dE_tok[x] += dh0\` no NumPy sobrescreveria índices repetidos.

Para conferir que nenhum sinal nem transposta escapou errado, aplicamos **gradient checking** em \`float64\` com diferenças finitas centradas:

$$g_{\\text{num}} = \\frac{\\mathcal{L}(\\theta_i + \\varepsilon) - \\mathcal{L}(\\theta_i - \\varepsilon)}{2\\varepsilon}, \\qquad \\varepsilon = 10^{-6}$$

Se o erro relativo $\\frac{|g_{\\text{analítico}} - g_{\\text{num}}|}{\\max(|g_{\\text{analítico}}|, |g_{\\text{num}}|, 10^{-8})}$ ficar abaixo de $10^{-6}$ em todos os tensores do modelo, o backpropagation está conferido.`,
            callout: {
              type: 'warning',
              title: 'Armadilha do += com índices repetidos no NumPy',
              content:
                'Se a letra \`"o"\` aparece 3 vezes na janela \`x\`, escrever \`dE_tok[x] += dh0\` no NumPy acumula só uma das ocorrências e descarta as outras duas. Use sempre \`np.add.at(dE_tok, x, dh0)\` ao atualizar gradientes de embeddings.',
            },
          },
          {
            title: 'Treinar, gerar texto e fazer um mini-SFT',
            body: `Com o backpropagation testado, rodamos o ciclo completo de um modelo de linguagem em miniatura.

No pré-treinamento, percorremos ciclicamente janelas contíguas de tamanho \`block_size\` do texto (em lotes de 4 janelas, sem sorteio), calculamos perda e gradientes e atualizamos todos os 15 tensores com Adam (mantendo médias móveis $m$ e $v$ e correção de viés). Em poucas centenas de passos, a perda despenca de cerca de $\\ln(16) \\approx 2{,}77$ para perto de zero.

Na amostragem auto-regressiva, partimos de um prefixo como \`"o gato "\`. A cada iteração, pegamos os últimos \`block_size\` tokens do contexto, rodamos o forward, lemos os logits da última posição, dividimos pela temperatura $T$, aplicamos Softmax e sorteamos o próximo caractere, anexando-o ao contexto. Com temperatura baixa ($T = 0{,}2$), o modelo segue o padrão dominante; em $T = 0{,}9$, desvios ficam mais prováveis, ainda que neste corpus curto o modelo quase memorizado continue repetindo quase sempre a mesma frase.

No ajuste fino (mini-SFT), pegamos o modelo pré-treinado e fazemos poucas dezenas de passos com taxa de aprendizado menor num novo par alvo (\`"o gato "\` $\\to$ \`"leu o queijo."\`), zerando a perda no prefixo (\`mask = 0\` em \`"o gato "\`, \`mask = 1\` na resposta). O modelo redireciona rapidamente suas probabilidades depois de \`"o gato "\` para a continuação nova, exatamente a mecânica que escalaremos com LoRA na Semana 9.`,
            callout: {
              type: 'fun',
              title: 'A mesma estrutura numa escala menor',
              content:
                'O Mini-GPT do código abaixo soma $6.016$ parâmetros ($1$ bloco, $d = 24$, $2$ cabeças) e roda em cerca de $1$ segundo na CPU. Um modelo de 8B repete esse mesmo desenho em 32 blocos com $d = 4096$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Backward do Softmax e diferenças centradas',
          formulaLatex:
            '\\frac{\\partial \\mathcal{L}}{\\partial S_{ij}} = P_{ij}\\!\\left(\\frac{\\partial \\mathcal{L}}{\\partial P_{ij}} - \\sum_{k=1}^{T} P_{ik}\\frac{\\partial \\mathcal{L}}{\\partial P_{ik}}\\right), \\qquad \\frac{\\partial \\mathcal{L}}{\\partial \\theta_i} \\approx \\frac{\\mathcal{L}(\\theta + \\varepsilon e_i) - \\mathcal{L}(\\theta - \\varepsilon e_i)}{2\\varepsilon}',
          explanation:
            'A primeira equação propaga o gradiente por cada linha do Softmax da atenção sem montar a Jacobiana $T \\times T$ na memória. A segunda aproxima cada derivada parcial com erro de truncamento $O(\\varepsilon^2)$ para validar se o backward analítico está livre de erros.',
          symbolGlossary: [
            {
              symbol: 'P_{ij}',
              meaning: 'Peso de atenção na linha $i$ e coluna $j$ depois do Softmax',
              intuition: 'Quanto o token $i$ olha para o token $j$; vale zero para $j > i$ sob máscara causal.',
            },
            {
              symbol: '\\frac{\\partial \\mathcal{L}}{\\partial P_{ij}}',
              meaning: 'Gradiente que chega na matriz de atenção vindo de $O = PV$',
              intuition: 'Sai direto da multiplicação $g_P = g_O V^\\top$.',
            },
            {
              symbol: '\\varepsilon',
              meaning: 'Perturbação numérica pequena (ex.: $10^{-6}$ em \`float64\`)',
              intuition: 'Equilibra o erro de aproximação de Taylor com o arredondamento do ponto flutuante.',
            },
            {
              symbol: 'e_i',
              meaning: 'Vetor unitário com $1$ na coordenada de $\\theta_i$ e $0$ no resto',
              intuition: 'Altera um único peso de cada vez mantendo todos os outros parados.',
            },
          ],
          workedExample: {
            title: 'Backward do Softmax em 1 linha passo a passo',
            steps: [
              'Considere uma linha de scores de atenção com 2 posições: $s = [1{,}0, \\; 0{,}0]$.',
              'No forward (Softmax), temos $p_1 = \\frac{e^1}{e^1 + e^0} \\approx 0{,}7311$ e $p_2 = \\frac{1}{e^1 + 1} \\approx 0{,}2689$.',
              'Suponha que o gradiente vindo da camada seguinte seja $g = \\frac{\\partial \\mathcal{L}}{\\partial p} = [2{,}0, \\; 0{,}0]$, ou seja, $\\mathcal{L} = 2 p_1$.',
              'Calculamos a média ponderada da linha: $\\bar{g} = p_1 g_1 + p_2 g_2 = 0{,}7311(2{,}0) + 0{,}2689(0{,}0) = 1{,}4621$.',
              'O gradiente nos scores resulta em $\\frac{\\partial \\mathcal{L}}{\\partial s_1} = p_1(g_1 - \\bar{g}) = 0{,}7311(2{,}0 - 1{,}4621) = 0{,}7311(0{,}5379) \\approx +0{,}3932$ e $\\frac{\\partial \\mathcal{L}}{\\partial s_2} = p_2(g_2 - \\bar{g}) = 0{,}2689(0 - 1{,}4621) \\approx -0{,}3932$. Repare que a soma dá exatamente $0$.',
              'Conferindo pela derivada direta de $\\mathcal{L}(s_1) = 2\\sigma(s_1)$, obtemos $2\\sigma(1)(1 - \\sigma(1)) = 2(0{,}7311)(0{,}2689) \\approx +0{,}3932$, batendo com a fórmula vetorial e com a diferença centrada.',
            ],
            conclusion:
              'A expressão $P \\odot (g_P - \\sum_k P_k g_{P,k})$ calcula o backward do Softmax de forma vetorizada em $O(T^2)$ e sempre soma zero em cada linha.',
          },
        },
        codeExample: {
          title: 'Mini-GPT completo com treino e mini-SFT em NumPy',
          language: 'python',
          description:
            'O script monta um Mini-GPT em NumPy (embeddings, Pre-RMSNorm, atenção causal com 2 cabeças, MLP com SiLU e LM Head), checa o backward à mão com diferenças finitas centradas, treina com Adam num corpus curto, gera texto em duas temperaturas e aplica um mini-SFT.',
          code: `import numpy as np

np.random.seed(42)

# 1) Corpus curto e vocabulario em nivel de caracteres
corpus = "o gato viu o rato. o rato viu o queijo. o gato pulou o muro. "
chars = sorted(set(corpus))
V = len(chars)
c2i = {c: i for i, c in enumerate(chars)}
i2c = {i: c for i, c in enumerate(chars)}
data = np.array([c2i[c] for c in corpus], dtype=int)

block_size, d_model, n_heads, d_ff = 20, 24, 2, 48
d_head = d_model // n_heads

def init_params():
    s = 0.15
    return {
        "E_tok": np.random.randn(V, d_model) * s,
        "E_pos": np.random.randn(block_size, d_model) * s,
        "g1": np.ones(d_model),
        "W_q": np.random.randn(d_model, d_model) * s,
        "W_k": np.random.randn(d_model, d_model) * s,
        "W_v": np.random.randn(d_model, d_model) * s,
        "W_o": np.random.randn(d_model, d_model) * s,
        "g2": np.ones(d_model),
        "W1": np.random.randn(d_model, d_ff) * s,
        "b1": np.zeros(d_ff),
        "W2": np.random.randn(d_ff, d_model) * s,
        "b2": np.zeros(d_model),
        "gf": np.ones(d_model),
        "W_lm": np.random.randn(d_model, V) * 0.05,
        "b_lm": np.zeros(V),
    }

def rmsnorm_fwd(x, g, eps=1e-6):
    rms = np.sqrt(np.mean(x * x, axis=-1, keepdims=True) + eps)
    x_hat = x / rms
    return x_hat * g, (x_hat, rms, g)

def rmsnorm_bwd(dy, cache):
    x_hat, rms, g = cache
    dg = np.sum(dy * x_hat, axis=0)
    dx_hat = dy * g
    dx = (dx_hat - x_hat * np.mean(dx_hat * x_hat, axis=-1, keepdims=True)) / rms
    return dx, dg

def softmax(x):
    xs = x - np.max(x, axis=-1, keepdims=True)
    e = np.exp(xs)
    return e / np.sum(e, axis=-1, keepdims=True)

def forward_backward(p, x_ids, y_ids=None, loss_mask=None):
    T = len(x_ids)
    # Embeddings
    h0 = p["E_tok"][x_ids] + p["E_pos"][:T]
    # Bloco 1: Pre-RMSNorm + Atencao Causal Multi-Head
    u, c_rn1 = rmsnorm_fwd(h0, p["g1"])
    Q = (u @ p["W_q"]).reshape(T, n_heads, d_head).transpose(1, 0, 2)
    K = (u @ p["W_k"]).reshape(T, n_heads, d_head).transpose(1, 0, 2)
    V_mat = (u @ p["W_v"]).reshape(T, n_heads, d_head).transpose(1, 0, 2)
    scores = (Q @ K.transpose(0, 2, 1)) / np.sqrt(d_head)
    mask_tri = np.triu(np.full((T, T), -np.inf), k=1)
    P = softmax(scores + mask_tri)
    head_out = P @ V_mat
    concat = head_out.transpose(1, 0, 2).reshape(T, d_model)
    attn_out = concat @ p["W_o"]
    h1 = h0 + attn_out
    # Bloco 2: Pre-RMSNorm + MLP com SiLU
    v, c_rn2 = rmsnorm_fwd(h1, p["g2"])
    z1 = v @ p["W1"] + p["b1"]
    sig = 1.0 / (1.0 + np.exp(-z1))
    act = z1 * sig
    mlp_out = act @ p["W2"] + p["b2"]
    h2 = h1 + mlp_out
    # Saida: RMSNorm final + LM Head
    hf, c_rnf = rmsnorm_fwd(h2, p["gf"])
    logits = hf @ p["W_lm"] + p["b_lm"]
    if y_ids is None:
        return logits

    probs = softmax(logits)
    m = np.ones(T) if loss_mask is None else loss_mask.astype(float)
    denom = max(np.sum(m), 1.0)
    loss = -np.sum(m * np.log(probs[np.arange(T), y_ids] + 1e-12)) / denom

    # Backward analitico completo
    grads = {}
    dlogits = probs.copy()
    dlogits[np.arange(T), y_ids] -= 1.0
    dlogits *= (m[:, None] / denom)
    grads["W_lm"] = hf.T @ dlogits
    grads["b_lm"] = np.sum(dlogits, axis=0)
    dhf = dlogits @ p["W_lm"].T
    dh2, grads["gf"] = rmsnorm_bwd(dhf, c_rnf)

    # Backward MLP + residual
    grads["W2"] = act.T @ dh2
    grads["b2"] = np.sum(dh2, axis=0)
    dact = dh2 @ p["W2"].T
    dz1 = dact * (sig * (1.0 + z1 * (1.0 - sig)))
    grads["W1"] = v.T @ dz1
    grads["b1"] = np.sum(dz1, axis=0)
    dv = dz1 @ p["W1"].T
    dh1_mlp, grads["g2"] = rmsnorm_bwd(dv, c_rn2)
    dh1 = dh2 + dh1_mlp

    # Backward Atencao Causal + residual
    grads["W_o"] = concat.T @ dh1
    dconcat = dh1 @ p["W_o"].T
    dhead = dconcat.reshape(T, n_heads, d_head).transpose(1, 0, 2)
    dP = dhead @ V_mat.transpose(0, 2, 1)
    dV = P.transpose(0, 2, 1) @ dhead
    dscores = P * (dP - np.sum(P * dP, axis=-1, keepdims=True)) / np.sqrt(d_head)
    dQ = dscores @ K
    dK = dscores.transpose(0, 2, 1) @ Q
    dQ_f = dQ.transpose(1, 0, 2).reshape(T, d_model)
    dK_f = dK.transpose(1, 0, 2).reshape(T, d_model)
    dV_f = dV.transpose(1, 0, 2).reshape(T, d_model)
    grads["W_q"] = u.T @ dQ_f
    grads["W_k"] = u.T @ dK_f
    grads["W_v"] = u.T @ dV_f
    du = dQ_f @ p["W_q"].T + dK_f @ p["W_k"].T + dV_f @ p["W_v"].T
    dh0_attn, grads["g1"] = rmsnorm_bwd(du, c_rn1)
    dh0 = dh1 + dh0_attn

    # Backward Embeddings (np.add.at acumula indices repetidos!)
    dE_pos = np.zeros_like(p["E_pos"])
    dE_pos[:T] = dh0
    dE_tok = np.zeros_like(p["E_tok"])
    np.add.at(dE_tok, x_ids, dh0)
    grads["E_pos"] = dE_pos
    grads["E_tok"] = dE_tok
    return loss, grads

# 2) Conferencia por gradiente numerico em TODOS os 15 tensores
params = init_params()
x_chk, y_chk = data[:8], data[1:9]
loss0, g_ana = forward_backward(params, x_chk, y_chk)
max_rel_err = 0.0
eps_num = 1e-6
for name, arr in params.items():
    for flat_idx in [0, arr.size // 2, arr.size - 1]:
        idx = np.unravel_index(flat_idx, arr.shape)
        orig = arr[idx]
        arr[idx] = orig + eps_num
        lp, _ = forward_backward(params, x_chk, y_chk)
        arr[idx] = orig - eps_num
        lm, _ = forward_backward(params, x_chk, y_chk)
        arr[idx] = orig
        g_num = (lp - lm) / (2.0 * eps_num)
        ga = g_ana[name][idx]
        rel = abs(ga - g_num) / max(abs(ga), abs(g_num), 1e-8)
        if rel > max_rel_err:
            max_rel_err = rel

n_params = sum(a.size for a in params.values())
print(f"Mini-GPT: {n_params} params | V={V} | perda inicial={loss0:.4f} (ln V={np.log(V):.4f})")
print(f"Grad check (15 tensores, eps=1e-6) -> erro relativo max < 1e-6? {max_rel_err < 1e-6}")

# 3) Pre-treinamento com Adam (corpus ciclico para cobrir todas as frases)
m_adam = {k: np.zeros_like(v) for k, v in params.items()}
v_adam = {k: np.zeros_like(v) for k, v in params.items()}

def adam_step(p, grads, t, lr=0.02, b1=0.9, b2=0.999):
    for k in p:
        m_adam[k] = b1 * m_adam[k] + (1.0 - b1) * grads[k]
        v_adam[k] = b2 * v_adam[k] + (1.0 - b2) * (grads[k] ** 2)
        mh = m_adam[k] / (1.0 - b1 ** t)
        vh = v_adam[k] / (1.0 - b2 ** t)
        p[k] -= lr * mh / (np.sqrt(vh) + 1e-8)

data_cyc = np.concatenate([data, data[:block_size + 1]])
starts = list(range(0, len(data), 3))
for step in range(1, 241):
    batch_starts = [starts[(step * 4 + j) % len(starts)] for j in range(4)]
    acc_grads = {k: np.zeros_like(v) for k, v in params.items()}
    batch_loss = 0.0
    for st in batch_starts:
        l, g = forward_backward(params, data_cyc[st:st + block_size], data_cyc[st + 1:st + block_size + 1])
        batch_loss += l / len(batch_starts)
        for k in acc_grads:
            acc_grads[k] += g[k] / len(batch_starts)
    lr_now = 0.025 if step <= 160 else 0.008
    adam_step(params, acc_grads, step, lr=lr_now)
    if step in (1, 120, 240):
        print(f"Pre-treino passo {step:3d} | loss = {batch_loss:.4f}")

# 4) Amostragem auto-regressiva
def sample_text(p, prompt, n_new=15, temp=0.2):
    ids = [c2i[c] for c in prompt]
    for _ in range(n_new):
        ctx = np.array(ids[-block_size:], dtype=int)
        logits = forward_backward(p, ctx)[-1]
        probs = softmax(logits / temp)
        nxt = int(np.random.choice(V, p=probs))
        ids.append(nxt)
    return "".join(i2c[i] for i in ids)

print(f"Amostra (T=0.2): {sample_text(params, 'o gato ', n_new=13, temp=0.2)!r}")
print(f"Amostra (T=0.9): {sample_text(params, 'o gato ', n_new=13, temp=0.9)!r}")

# 5) Mini-SFT: ajusta o modelo apenas na continuacao apos 'o gato '
sft_text = "o gato leu o queijo."
sft_ids = np.array([c2i[c] for c in sft_text], dtype=int)
sft_x, sft_y = sft_ids[:-1], sft_ids[1:]  # 19 pares <= block_size (20)
sft_mask = np.zeros(len(sft_x))
sft_mask[len("o gato ") - 1:] = 1.0  # mascara perda no prefixo!
for step in range(241, 301):
    sft_loss, g_sft = forward_backward(params, sft_x, sft_y, loss_mask=sft_mask)
    adam_step(params, g_sft, step, lr=0.01)

print(f"Mini-SFT (60 passos) | loss = {sft_loss:.4f}")
print(f"Apos Mini-SFT (T=0.2): {sample_text(params, 'o gato ', n_new=13, temp=0.2)!r}")`,
          expectedOutput: `Mini-GPT: 6016 params | V=16 | perda inicial=2.8862 (ln V=2.7726)
Grad check (15 tensores, eps=1e-6) -> erro relativo max < 1e-6? True
Pre-treino passo   1 | loss = 2.8378
Pre-treino passo 120 | loss = 0.1610
Pre-treino passo 240 | loss = 0.0807
Amostra (T=0.2): 'o gato viu o rato. o'
Amostra (T=0.9): 'o gato viu o rato. o'
Mini-SFT (60 passos) | loss = 0.0006
Apos Mini-SFT (T=0.2): 'o gato leu o queijo.'`,
        },
        commonPitfalls: [
          {
            myth: 'Se a curva de perda desce durante o treino, o backpropagation está garantidamente certo.',
            reality:
              'Redes neurais absorvem bugs pequenos sem travar. Um sinal invertido numa matriz ou um fator $1/\\sqrt{d_k}$ esquecido no backward ainda pode deixar a perda cair devagar. Só o gradient check numérico confirma que as derivadas batem.',
          },
          {
            myth: 'Ao gerar textos maiores que \`block_size\`, basta mandar todos os tokens acumulados para o modelo.',
            reality:
              'Com embeddings posicionais aprendidos \`E_pos\` de tamanho \`block_size\`, passar $T > \\text{block\\_size}$ gera erro de índice na hora. É preciso recortar o contexto com \`ids[-block_size:]\` em cada passo.',
          },
          {
            myth: 'Inicializar todos os pesos do Transformer em zero ajuda a convergir porque parte neutro.',
            reality:
              'Com pesos zerados, todos os neurônios e cabeças recebem gradientes idênticos (a simetria nunca se quebra) e a rede não separa padrões distintos. Só os vieses (\`b1, b2, b_lm\`) começam em zero e os ganhos da RMSNorm em um.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual perda de entropia cruzada esperamos no passo $0$ de um Mini-GPT bem inicializado sobre $V = 16$ caracteres?',
            options: [
              'Perto de $\\ln(16) \\approx 2{,}77$, o valor de uma distribuição quase uniforme $1/16$.',
              'Perto de $0{,}00$, porque a máscara causal impede erros de previsão nas posições futuras da sequência.',
              'Perto de $16{,}0$, porque a perda soma o inverso da probabilidade de cada um dos 16 caracteres.',
              'Perto de $0{,}50$, igual à referência da entropia binária antes da primeira atualização do Adam.',
            ],
            correctIndex: 0,
            explanation:
              'Com pesos iniciais pequenos, os logits ficam perto de zero e $p(y_t) \\approx 1/V = 1/16$, levando a uma entropia cruzada de $-\\ln(1/16) = \\ln(16) \\approx 2{,}7726$ nats.',
          },
          {
            question:
              'No backward da tabela de embeddings \`E_tok\` em NumPy, por que usamos \`np.add.at(dE_tok, x_ids, dh0)\` no lugar de \`dE_tok[x_ids] += dh0\`?',
            options: [
              'Porque \`dE_tok[x_ids] += dh0\` obriga o vetor de índices \`x_ids\` a estar em ordem crescente contínua sem saltos.',
              'Porque o operador \`+=\` funciona só em arrays \`float32\` e falha em silêncio ao receber matrizes em \`float64\`.',
              'Porque \`np.add.at\` divide o gradiente pelo tamanho do lote $T$ automaticamente antes da atualização do Adam.',
              'Porque \`+=\` sobrescreve índices repetidos em \`x_ids\`, enquanto \`np.add.at\` soma todas as ocorrências.',
            ],
            correctIndex: 3,
            explanation:
              'No NumPy, a indexação avançada com \`+=\` não acumula várias somas na mesma linha de \`dE_tok\`. Se um token aparece mais de uma vez na janela, apenas \`np.add.at\` soma todos os gradientes.',
          },
          {
            question:
              'No teste de gradiente numérico $\\frac{\\mathcal{L}(\\theta_i + \\varepsilon) - \\mathcal{L}(\\theta_i - \\varepsilon)}{2\\varepsilon}$, por que usamos \`float64\` e um passo como $\\varepsilon = 10^{-6}$?',
            options: [
              'Porque em \`float16\` a divisão por $2\\varepsilon$ é bloqueada e lança exceção de tipo antes da subtração.',
              'Para manter erro de truncamento $O(\\varepsilon^2)$ baixo sem perder dígitos por cancelamento na subtração.',
              'Para rodar o gradiente numérico $4\\times$ mais rápido, já que CPUs calculam \`float64\` em menos ciclos.',
              'Porque a derivada analítica do Softmax causal só existe matematicamente quando calculada em precisão dupla.',
            ],
            correctIndex: 1,
            explanation:
              'Um $\\varepsilon$ grande aumenta o erro de Taylor, mas um $\\varepsilon$ minúsculo em baixa precisão (como \`float32\`) perde dígitos na subtração $\\mathcal{L}(\\theta+\\varepsilon) - \\mathcal{L}(\\theta-\\varepsilon)$. Em \`float64\`, $\\varepsilon \\approx 10^{-6}$ equilibra os dois efeitos.',
          },
        ],
        exercises: [
          {
            prompt:
              'Conte o total exato de parâmetros do Mini-GPT da aula ($V = 16$, \`block_size\` $= 20$, $d_{\\text{model}} = 24$, $d_{\\text{ff}} = 48$) somando os 15 tensores: \`E_tok\`, \`E_pos\`, \`g1\`, \`W_q\`, \`W_k\`, \`W_v\`, \`W_o\`, \`g2\`, \`W1\`, \`b1\`, \`W2\`, \`b2\`, \`gf\`, \`W_lm\` e \`b_lm\`.',
            hint: 'Separe em quatro grupos: embeddings, atenção, MLP e cabeça de saída, sem esquecer os 3 vetores \`g\` da RMSNorm.',
            solution:
              '- Embeddings: \`E_tok\` ($16 \\times 24 = 384$) + \`E_pos\` ($20 \\times 24 = 480$) $= 864$.\n- Atenção e RMSNorm 1: \`g1\` ($24$) + $4$ matrizes $24 \\times 24$ ($4 \\times 576 = 2.304$) $= 2.328$.\n- MLP e RMSNorm 2: \`g2\` ($24$) + \`W1\` ($24 \\times 48 = 1.152$) + \`b1\` ($48$) + \`W2\` ($48 \\times 24 = 1.152$) + \`b2\` ($24$) $= 2.400$.\n- Saída: \`gf\` ($24$) + \`W_lm\` ($24 \\times 16 = 384$) + \`b_lm\` ($16$) $= 424$.\nSomando tudo: $864 + 2.328 + 2.400 + 424 = 6.016$ parâmetros.',
          },
          {
            prompt:
              'Se trocássemos a ativação SiLU do MLP por ReLU ($\\max(0, z)$), o que mudaria em \`forward_backward\` e que cuidado novo surgiria no teste numérico de gradiente?',
            hint: 'Verifique a derivada de $\\max(0, z)$ para $z > 0$, $z < 0$ e exatamente em $z = 0$.',
            solution:
              'No forward ficaria \`act = np.maximum(0.0, z1)\`, e no backward \`dz1 = dact * (z1 > 0).astype(float)\`. O cuidado no teste numérico é que a ReLU tem uma quina não diferenciável em $z = 0$: se a perturbação $\\pm \\varepsilon$ fizer um neurônio cruzar $z = 0$ (mudando entre ativo e inativo), o gradiente numérico diverge do analítico nessa coordenada. Funções suaves como SiLU ou GELU evitam esse salto no teste.',
          },
          {
            prompt:
              'No mini-SFT do código acima, por que colocamos \`sft_mask[len("o gato ") - 1:] = 1.0\` (subtraindo 1 do tamanho do prefixo) em vez de \`sft_mask[len("o gato "):] = 1.0\`?',
            hint: 'Lembre que \`sft_y[t]\` guarda o caractere da posição \`t + 1\` na string original.',
            solution:
              'A string \`"o gato "\` tem 7 caracteres (índices $0$ a $6$). A primeira letra da continuação (\`"l"\` de \`"leu"\`) está no índice $7$ de \`sft_ids\`, logo é o alvo \`sft_y[6]\` previsto quando o modelo lê o último caractere do prefixo (\`" "\`, índice $6$ de \`sft_x\`). Começar a máscara em $7$ deixaria de treinar o modelo para prever o \`"l"\` logo depois de \`"o gato "\`.',
          },
        ],
        references: [
          {
            title: 'Attention Is All You Need (Vaswani et al., 2017)',
            url: 'https://arxiv.org/abs/1706.03762',
            kind: 'paper',
          },
          {
            title: 'nanoGPT — Implementação didática minimalista de GPT (Andrej Karpathy)',
            url: 'https://github.com/karpathy/nanoGPT',
            kind: 'docs',
          },
          {
            title: 'Adam: A Method for Stochastic Optimization (Kingma & Ba, 2015)',
            url: 'https://arxiv.org/abs/1412.6980',
            kind: 'paper',
          },
          {
            title: 'NumPy Documentation',
            url: 'https://numpy.org/doc/stable/',
            kind: 'docs',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // SEMANA 9 — PÓS-TREINAMENTO, RL, ALINHAMENTO & MODELOS DE RACIOCÍNIO
  // =========================================================================
  {
    id: 9,
    slug: 'pos-treino-alinhamento-raciocinio',
    phase: 'LLMs & Transformers',
    title: 'Pós-treino, alinhamento e raciocínio',
    subtitle:
      'Como um completador de texto vira um assistente alinhado e capaz de raciocinar.',
    estimatedHours: '14–17 horas',
    difficulty: 'Avançado',
    accent: 'emerald',
    mathPrereq:
      'Posto de matrizes, multiplicação matricial, esperança, variância, divergência KL, modelo logístico Bradley-Terry e derivadas básicas.',
    learningGoals: [
      'Montar pipelines de ajuste supervisionado (SFT) com chat templates, máscara na perda do prompt e adaptadores LoRA, rsLoRA e QLoRA.',
      'Dominar a base de aprendizado por reforço: MDP, retorno descontado, equação de Bellman, Q-learning, REINFORCE, baseline com vantagem e PPO.',
      'Derivar alinhamento por preferências (RLHF com Bradley-Terry e PPO, RLAIF/Constitutional AI e DPO), contendo reward hacking e sycophancy.',
      'Explicar compute em tempo de teste, cadeia de pensamento, o algoritmo GRPO com recompensas verificáveis (RLVR) e destilação de raciocínio.',
      'Escolher o esforço de raciocínio, reduzir alucinações e entender o que a interpretabilidade consegue mostrar.',
    ],
    recommendedPlaygroundId: 'scaling-kv',
    pythonLabId: 'lab-w9',
    clusterVmId: 'vm-agent-ops',
    lessons: [
      // ---------------------------------------------------------------------
      // LIÇÃO 9.1
      // ---------------------------------------------------------------------
      {
        id: 'w9-l1',
        weekId: 9,
        number: '9.1',
        title: 'Ajuste fino supervisionado e adaptadores LoRA',
        tagline:
          'Você vai transformar um modelo base em assistente com SFT, ajustar poucos pesos com LoRA e evitar esquecimento.',
        durationMin: 55,
        intuition: {
          hook: 'Pergunte "Qual a capital da França?" a um modelo recém-saído do pré-treinamento. Em vez de responder "Paris", ele pode completar com "E qual a capital da Alemanha? Veja o gabarito abaixo.", porque só aprendeu a continuar documentos. Para transformá-lo num assistente útil sem reescrever dezenas de bilhões de pesos, entram o ajuste supervisionado e os adaptadores de baixo posto.',
          analogyTitle: 'Papel vegetal sobre uma enciclopédia',
          analogyBody:
            'Um modelo base funciona como uma enciclopédia que já absorveu enorme volume de texto, mas só sabe continuar frases, enquanto o SFT ensina o formato de conversa. Em vez de reimprimir todos os volumes (Full Fine-Tuning), o LoRA congela o livro original e coloca por cima uma folha fina de papel vegetal ($\\Delta W = B A$, de posto baixo $r$) anotando só as correções da tarefa. Ao fim do treino em 16 bits, você funde essas anotações direto na matriz original ($W\' = W_0 + \\frac{\\alpha}{r}BA$) sem acrescentar atraso na inferência.',
          keyTakeaways: [
            'O SFT estrutura diálogos com chat templates e mascara o prompt do usuário na perda para calcular gradientes só na resposta do assistente.',
            'O LoRA fatora a mudança de pesos em $\\Delta W = \\frac{\\alpha}{r} B A$ ($r \\ll d$); em postos maiores, o rsLoRA troca a escala para $\\frac{\\alpha}{\\sqrt{r}}$ para não encolher os gradientes.',
            'O LoRA esquece menos tarefas antigas, mas nem sempre alcança o Full Fine-Tuning em adaptações pesadas de código e matemática (Biderman et al., 2024).',
            'O QLoRA congela $W_0$ em 4 bits (NF4) com dupla quantização e treina adaptadores em BF16; para fundir sem perda extra, some o adaptador sobre $W_0$ em FP16/BF16 e só re-quantize depois.',
          ],
        },
        sections: [
          {
            title: 'Ajuste supervisionado e máscara na perda',
            body: `Um modelo base pré-treinado ainda não age como assistente: ele é um gerador probabilístico de continuações de texto. O **Supervised Fine-Tuning** (SFT) converte esse modelo num interlocutor usando a mesma entropia cruzada de previsão do próximo token sobre pares curados \`(prompt, resposta)\`, montados com um **Chat Template** (como \`<|im_start|>user ... <|im_end|><|im_start|>assistant ... <|im_end|>\`).

Dois cuidados decidem se o SFT funciona bem. O primeiro é o **Loss Masking** (*Completion-Only Loss*): marcamos todos os tokens do sistema e do usuário com \`ignore_index = -100\`, calculando gradientes apenas na resposta do assistente e no token de parada \`EOS\`. Não faz sentido gastar capacidade modelando o jeito como o usuário digita perguntas.

O segundo cuidado é priorizar qualidade e variedade em vez de volume bruto. No trabalho LIMA, Zhou et al. (2023) mostraram que 1.000 demonstrações bem escritas e diversas superaram dezenas de milhares de pares ruidosos. Quase todo o conhecimento factual já vem do pré-treinamento; o SFT organiza sobretudo estilo, formato e protocolo de diálogo.`,
            callout: {
              type: 'tip',
              title: 'Nunca mascare o token de parada',
              content:
                'Um erro comum no SFT é pôr \`<|im_end|>\` ou \`<eos>\` dentro da máscara \`-100\` sem querer. Sem gradiente no token final, o assistente não aprende a parar e escreve até bater no limite máximo.',
            },
          },
          {
            title: 'Adaptação de baixo posto com LoRA, rsLoRA e QLoRA',
            body: `Fazer *Full Fine-Tuning* num modelo de 70B em precisão mista com AdamW exige $16\\Psi \\approx 1.120\\text{ GB}$ só para pesos, gradientes e estados FP32, como calculamos na Aula 8.4. Para cortar esse custo, Hu et al. (2021) criaram o **LoRA** (*Low-Rank Adaptation*): congelamos a matriz pré-treinada $W_0 \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ e treinamos só duas matrizes estreitas $A \\in \\mathbb{R}^{r \\times d_{\\text{in}}}$ e $B \\in \\mathbb{R}^{d_{\\text{out}} \\times r}$ de posto $r \\ll \\min(d_{\\text{in}}, d_{\\text{out}})$:

$$h = W_0 x + \\frac{\\alpha}{r} B A x$$

A inicialização é assimétrica: sorteamos $A \\sim \\mathcal{N}(0, \\sigma^2)$ e começamos com $B = 0$. Assim, no passo $0$, $\\Delta W = BA = 0$ preserva intacta a saída do modelo base, mas o gradiente em $B$ já nasce diferente de zero na primeira iteração.

Aplicar LoRA em todas as projeções lineares ($Q, K, V, O, \\text{Gate}, \\text{Up}, \\text{Down}$) rende bem mais do que aplicar só em $Q$ e $V$. Ainda assim, o LoRA não empata com o Full Fine-Tuning em todo cenário: Biderman et al. (2024, *LoRA Learns Less and Forgets Less*) mostraram que, em adaptações pesadas de programação e matemática, o Full FT chega mais longe porque aprende atualizações de posto efetivo maior, enquanto o LoRA protege melhor as habilidades gerais do modelo base.

Quando subimos o posto $r$ para valores altos (como $r = 128$ ou $256$), a escala padrão $\\frac{\\alpha}{r}$ faz os gradientes encolherem. O **rsLoRA** (*Rank-Stabilized LoRA*, Kalajdzievski, 2023) troca essa escala para $\\frac{\\alpha}{\\sqrt{r}}$, mantendo a magnitude das atualizações estável em postos maiores.

Para caber numa GPU menor, o **QLoRA** (Dettmers et al., 2023) guarda $W_0$ congelada em NF4 (4 bits, visto na Aula 8.4) com *Double Quantization* (quantizando também as escalas) e desquantiza bloco por bloco para BF16 na conta, mantendo adaptadores e gradientes em BF16. Na hora de fundir (*merge*) um adaptador QLoRA, evite somar $BA$ sobre a matriz NF4 desquantizada e re-quantizar em seguida, pois o erro de arredondamento se acumula. O caminho seguro é carregar o checkpoint original em FP16/BF16, fundir $W_{\\text{fundida}} = W_0^{\\text{BF16}} + \\text{escala}\\cdot BA$ em 16 bits e só então quantizar para o servidor, se precisar.`,
            callout: {
              type: 'math',
              title: 'Diferença entre escalar por α/r e α/√r',
              content:
                'Em postos pequenos ($r = 8$ ou $16$), a escala clássica $\\alpha/r$ trabalha bem. Se você subir para postos altos ($r \\ge 64$) para aproximar o Full Fine-Tuning, ligar o rsLoRA ($\\alpha/\\sqrt{r}$) impede que os gradientes encolham.',
            },
          },
          {
            title: 'Esquecimento catastrófico e alucinações no SFT',
            body: `Ajustar pesos com força sobre um conjunto estreito, como só chamados de suporte em JSON, pode provocar **Catastrophic Forgetting** (esquecimento catastrófico): a rede sai da região equilibrada do pré-treinamento e perde qualidade em raciocínio geral, código ou outros idiomas.

Gekhman et al. (2024) apontaram outro efeito importante: tentar injetar via SFT fatos totalmente ausentes do pré-treinamento tende a aumentar alucinações, porque o modelo aprende a responder com tom seguro mesmo quando não conhece o assunto.

Três hábitos protegem o pós-treino. Primeiro, use *Data Replay*, misturando $15\\%\\text{–}30\\%$ de exemplos gerais variados junto aos dados da tarefa. Segundo, conte com a regularização natural do LoRA, que restringe $\\Delta W$ a um subespaço de baixo posto. Terceiro, escolha a ferramenta para cada caso: SFT e LoRA servem para estilo, formato, protocolos e uso de ferramentas; para bases factuais grandes e que mudam toda semana, use RAG ou pré-treinamento contínuo.`,
            callout: {
              type: 'warning',
              title: 'Taxas de aprendizado no ajuste completo e no LoRA',
              content:
                'O Full Fine-Tuning pede taxas baixas ($5\\times 10^{-6}$ a $2\\times 10^{-5}$) para não desarrumar $W_0$. O LoRA costuma usar taxas cerca de $10\\times$ maiores ($1\\times 10^{-4}$ a $3\\times 10^{-4}$), pois os adaptadores partem de $\\Delta W = 0$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Decomposição LoRA e fusão sem latência',
          formulaLatex:
            'h = W_0 x + \\Delta W x = W_0 x + \\frac{\\alpha}{r} B A x, \\qquad W_{\\text{fundida}} = W_0 + \\frac{\\alpha}{r} B A',
          explanation:
            'A mudança nos pesos $\\Delta W \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ fica limitada a posto no máximo $r$ pelo produto das matrizes estreitas $B$ e $A$ (no rsLoRA, troca-se $\\alpha/r$ por $\\alpha/\\sqrt{r}$). No treino, só $r(d_{\\text{in}} + d_{\\text{out}})$ pesos recebem gradientes; depois do treino em 16 bits, $W_{\\text{fundida}}$ substitui $W_0$ sem alterar o tempo de inferência.',
          symbolGlossary: [
            {
              symbol: 'W_0 \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}',
              meaning: 'Matriz de pesos pré-treinada (congelada)',
              intuition: 'Guarda o conhecimento geral preservado intacto (em FP16/BF16, ou em NF4 no QLoRA).',
            },
            {
              symbol: 'A \\in \\mathbb{R}^{r \\times d_{\\text{in}}}',
              meaning: 'Projeção de descida (*bottleneck*)',
              intuition: 'Comprime a entrada num gargalo de dimensão $r$, iniciada com valores aleatórios.',
            },
            {
              symbol: 'B \\in \\mathbb{R}^{d_{\\text{out}} \\times r}',
              meaning: 'Projeção de subida',
              intuition: 'Expande o gargalo de volta para a saída, iniciada em zero para começar neutra.',
            },
            {
              symbol: 'r, \\; \\alpha',
              meaning: 'Posto (*rank*) e hiperparâmetro de escala',
              intuition: '$r$ define a capacidade do adaptador; $\\alpha/r$ (ou $\\alpha/\\sqrt{r}$ no rsLoRA) regula o peso da atualização.',
            },
          ],
          workedExample: {
            title: 'Contagem de pesos e fusão exata do LoRA',
            steps: [
              'Na contagem de parâmetros, pegue uma camada de um LLM 8B com $d_{\\text{in}} = d_{\\text{out}} = 4096$. O Full FT atualiza $4096^2 = 16.777.216$ pesos, enquanto um LoRA com posto $r = 16$ treina apenas $16 \\times (4096 + 4096) = 131.072$ pesos, somente $0{,}78125\\%$ ($128\\times$ menos).',
              'Para conferir a fusão numérica exata, tome $d = 2$, $r = 1$, $\\alpha = 2$ (escala $\\frac{\\alpha}{r} = 2$), $W_0 = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$, $A = \\begin{pmatrix} 1 & 2 \\end{pmatrix}$, $B = \\begin{pmatrix} 0{,}5 \\\\ -0{,}5 \\end{pmatrix}$ e entrada $x = \\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$.',
              'No caminho separado (durante o treino), calculamos $A x = 1(2) + 2(1) = 4$, depois $B (A x) = [2, -2]^\\top$ e multiplicamos por $\\frac{\\alpha}{r} = 2$, dando $\\Delta h = [4, -4]^\\top$. Somando $W_0 x = [2, 1]^\\top$, obtemos $h = [6, -3]^\\top$.',
              'No caminho fundido (para produção), fazemos $B A = \\begin{pmatrix} 0{,}5 \\\\ -0{,}5 \\end{pmatrix} \\begin{pmatrix} 1 & 2 \\end{pmatrix} = \\begin{pmatrix} 0{,}5 & 1 \\\\ -0{,}5 & -1 \\end{pmatrix}$.',
              'Somando tudo: $W_{\\text{fundida}} = W_0 + 2 B A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} + \\begin{pmatrix} 1 & 2 \\\\ -1 & -2 \\end{pmatrix} = \\begin{pmatrix} 2 & 2 \\\\ -1 & -1 \\end{pmatrix}$. Aplicada a $x = [2, 1]^\\top$, dá $W_{\\text{fundida}} x = [2(2)+2(1), \\; -1(2)-1(1)]^\\top = [6, -3]^\\top$.',
            ],
            conclusion:
              'Os dois caminhos devolvem exatamente $[6, -3]^\\top$, confirmando que após o treino em 16 bits o adaptador se funde em $W_0$ sem nenhum atraso extra na inferência.',
          },
        },
        codeExample: {
          title: 'Camada LoRA com backward e fusão exata em NumPy',
          language: 'python',
          description:
            'O script treina um adaptador LoRA de posto r=2 sobre uma matriz congelada W0, confere saída idêntica no passo 0 (B=0), verifica o posto de BA e testa a fusão exata em W_merged.',
          code: `import numpy as np

np.random.seed(10)

d_in, d_out, r, alpha_lora = 8, 8, 2, 4.0
W0 = np.random.randn(d_out, d_in) * 0.3
A_lora = np.random.randn(r, d_in) * 0.1
B_lora = np.zeros((d_out, r))  # Inicializacao zero: Delta W = 0 no passo 0!
scale = alpha_lora / r

# Tarefa sintetica: delta verdadeiro de posto 2 sobre mini-batch de 4 vetores
X = np.random.randn(4, d_in)
true_delta = np.random.randn(d_out, r) @ np.random.randn(r, d_in) * 0.4
Y_target = X @ (W0 + true_delta).T

H0 = X @ W0.T + scale * ((X @ A_lora.T) @ B_lora.T)
print(f"Passo 0  | diferenca vs X@W0.T: {np.max(np.abs(H0 - X @ W0.T)):.1e}")

lr = 0.02
for _ in range(150):
    Z = X @ A_lora.T                       # (4, r)
    H = X @ W0.T + scale * (Z @ B_lora.T)  # (4, d_out)
    err = (H - Y_target) / len(X)
    grad_B = scale * (err.T @ Z)
    grad_A = scale * ((err @ B_lora).T @ X)
    B_lora -= lr * grad_B
    A_lora -= lr * grad_A

loss_final = 0.5 * np.mean((X @ W0.T + scale * ((X @ A_lora.T) @ B_lora.T) - Y_target) ** 2)
W_merged = W0 + scale * (B_lora @ A_lora)
H_split = X @ W0.T + scale * ((X @ A_lora.T) @ B_lora.T)
H_merged = X @ W_merged.T
print(f"Passo 150 | loss MSE: {loss_final:.6f} | rank(B@A): {np.linalg.matrix_rank(B_lora @ A_lora)}")
print(f"Diferenca apos fusao W' = W0 + (alpha/r)BA: {np.max(np.abs(H_split - H_merged)):.2e}")
print(f"Parametros treinaveis (4096x4096, r=16): {16*(4096+4096):,} / {4096**2:,} ({16*8192/4096**2*100:.3f}%)")`,
          expectedOutput: `Passo 0  | diferenca vs X@W0.T: 0.0e+00
Passo 150 | loss MSE: 0.000000 | rank(B@A): 2
Diferenca apos fusao W' = W0 + (alpha/r)BA: 8.88e-16
Parametros treinaveis (4096x4096, r=16): 131,072 / 16,777,216 (0.781%)`,
        },
        commonPitfalls: [
          {
            myth: 'Usar LoRA deixa a inferência mais lenta para sempre, e um adaptador QLoRA pode ser fundido direto em NF4 sem perda.',
            reality:
              'Para um único adaptador em 16 bits, fundimos $W_{\\text{fundida}} = W_0 + \\frac{\\alpha}{r}BA$ antes do deploy sem acrescentar latência. No QLoRA, o seguro é fundir sobre o checkpoint base em FP16/BF16 e só re-quantizar depois, evitando erros de arredondamento na soma.',
          },
          {
            myth: 'SFT é o melhor caminho para ensinar toda semana milhares de documentos novos da empresa ao LLM.',
            reality:
              'O SFT ajusta estilo, formato e protocolos de resposta, mas sai mais caro e pode aumentar alucinações para fatos inéditos. Para bases corporativas que mudam com frequência, RAG é mais confiável e fácil de auditar.',
          },
          {
            myth: 'No LoRA, iniciar tanto $A$ quanto $B$ com zeros garante que $\\Delta W$ comece em zero.',
            reality:
              'Se as duas matrizes começarem zeradas, $\\nabla_A \\mathcal{L} \\propto B^\\top = 0$ e $\\nabla_B \\mathcal{L} \\propto A = 0$, travando os pesos em zero para sempre. Apenas $B$ começa em zero, enquanto $A$ recebe valores aleatórios.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que o LoRA inicia a matriz $B$ com zeros e a matriz $A$ com valores aleatórios?',
            options: [
              'Para cortar pela metade a VRAM do otimizador Adam durante a primeira época de ajuste fino.',
              'Para deixar $A$ congelada o treino inteiro e atualizar somente as colunas da matriz $B$.',
              'Para começar com $\\Delta W = BA = 0$ sem zerar o gradiente de $B$ no primeiro passo.',
              'Para obrigar o produto $BA$ a manter posto sempre igual ao tamanho do lote usado.',
            ],
            correctIndex: 2,
            explanation:
              'Com $B = 0$ e $A \\ne 0$, a saída inicial bate com $W_0 x$, mas no primeiro backward $B$ já recebe gradiente não nulo (pois $Ax \\ne 0$), e no passo seguinte $A$ também passa a se mover.',
          },
          {
            question:
              'Numa camada linear $4096 \\times 4096$, quantos parâmetros treináveis existem num adaptador LoRA de posto $r = 16$?',
            options: [
              '$65.536$ ($0{,}39\\%$), contando apenas a matriz de projeção de descida $A$.',
              '$131.072$ ($0{,}78\\%$), somando $16 \\times 4096$ em $A$ e $4096 \\times 16$ em $B$.',
              '$262.144$ ($1{,}56\\%$), incluindo o fator de escala $\\alpha$ dentro de cada coluna de $B$.',
              '$1.048.576$ ($6{,}25\\%$), o equivalente a dividir cada lado da matriz $W_0$ por $4$.',
            ],
            correctIndex: 1,
            explanation:
              'As matrizes $A \\in \\mathbb{R}^{16 \\times 4096}$ e $B \\in \\mathbb{R}^{4096 \\times 16}$ somam $16 \\times (4096 + 4096) = 131.072$ pesos, ou $0{,}78125\\%$ de $4096^2$.',
          },
          {
            question: 'O que muda do LoRA clássico para o rsLoRA (*Rank-Stabilized LoRA*) quando aumentamos o posto $r$?',
            options: [
              'Troca a escala $\\alpha / r$ por $\\alpha / \\sqrt{r}$, evitando que os gradientes encolham em postos altos.',
              'Substitui a matriz congelada $W_0$ em BF16 por pesos quantizados em 4 bits NF4 durante todo o ajuste fino.',
              'Congela a camada de atenção e insere adaptadores de baixo posto somente na tabela inicial de embeddings.',
              'Tira a inicialização em zero de $B$ para acelerar o esquecimento das tarefas vistas no pré-treinamento.',
            ],
            correctIndex: 0,
            explanation:
              'Kalajdzievski (2023) mostrou que dividir por $r$ reduz demais os gradientes quando $r$ cresce; escalar por $\\alpha / \\sqrt{r}$ estabiliza o treino em postos maiores.',
          },
        ],
        references: [
          {
            title: 'LoRA: Low-Rank Adaptation of Large Language Models (Hu et al., 2021)',
            url: 'https://arxiv.org/abs/2106.09685',
            kind: 'paper',
          },
          {
            title: 'QLoRA: Efficient Finetuning of Quantized LLMs (Dettmers et al., 2023)',
            url: 'https://arxiv.org/abs/2305.14314',
            kind: 'paper',
          },
          {
            title: 'A Rank Stabilization Scaling Factor for Fine-Tuning with LoRA — rsLoRA (Kalajdzievski, 2023)',
            url: 'https://arxiv.org/abs/2312.03732',
            kind: 'paper',
          },
          {
            title: 'LoRA Learns Less and Forgets Less (Biderman et al., 2024)',
            url: 'https://arxiv.org/abs/2405.09673',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 9.2 (NOVA — id: 'w9-l4', posicionada entre 9.1 e a antiga 9.2)
      // ---------------------------------------------------------------------
      {
        id: 'w9-l4',
        weekId: 9,
        number: '9.2',
        title: 'Fundamentos de aprendizado por reforço e PPO',
        tagline:
          'Formule decisões como MDP, atualize valores com Q-learning e estabilize políticas com REINFORCE e PPO.',
        durationMin: 60,
        intuition: {
          hook: 'No aprendizado supervisionado, cada entrada vem acompanhada da resposta certa. Num jogo de xadrez, ou num modelo resolvendo uma questão de matemática passo a passo, não há gabarito lance por lance: você só descobre no fim se ganhou ou perdeu. O aprendizado por reforço mostra como distribuir esse crédito no tempo e ajustar a política sem derrubar o que já funciona.',
          analogyTitle: 'Aprender um jogo só pelo placar final',
          analogyBody:
            'Aprender um jogo de tabuleiro sem manual, recebendo $+10$ ao vencer e $-1$ ao cair numa armadilha, obriga você a descobrir quais jogadas do meio merecem crédito pela vitória depois de 30 lances. Os métodos de valor (como o Q-learning) constroem um mapa de cada posição pela regra de Bellman: estar aqui vale o prêmio de agora mais o melhor valor alcançável no passo seguinte. Já os métodos de política (REINFORCE e PPO) ajustam direto a chance de cada jogada comparando o resultado com o esperado em média (a baseline) e dando passos curtos para não estragar a estratégia atual.',
          keyTakeaways: [
            'Um MDP (*Markov Decision Process*) descreve decisões sequenciais com estados $s$, ações $a$, transições $P(s\' \\mid s, a)$, recompensas $r$ e fator de desconto $\\gamma \\in [0, 1)$.',
            'A equação de Bellman liga o valor atual ao futuro descontado, e o Q-learning estima $Q^*(s, a)$ sem conhecer o modelo do ambiente pelo erro de diferença temporal (TD).',
            'Em espaços de ação grandes como um vocabulário de LLM, o REINFORCE ajusta direto a política $\\pi_\\theta(a \\mid s)$, e subtrair uma baseline $b(s)$ (gerando a vantagem $A = Q - V$) corta a variância sem criar viés.',
            'O PPO evita colapsos recortando a razão de probabilidades $\\rho_t = \\pi_\\theta / \\pi_{\\text{old}}$ em $[1-\\varepsilon, 1+\\varepsilon]$, base direta do RLHF (Aula 9.3) e do GRPO (Aula 9.4).',
          ],
        },
        sections: [
          {
            title: 'MDP, retorno descontado, Bellman e Q-learning',
            body: `No **Aprendizado por Reforço** (RL), um agente interage com um ambiente em passos $t = 0, 1, 2, \\dots$. Formalizamos esse ciclo como um **MDP** (*Processo de Decisão de Markov*): em cada passo, o agente observa um estado $s_t$ (que, pela propriedade de Markov, resume tudo o que importa para o futuro), escolhe uma ação $a_t$ seguindo sua **política** $\\pi(a \\mid s)$ e o ambiente devolve o próximo estado $s_{t+1} \\sim P(\\cdot \\mid s_t, a_t)$ junto com uma recompensa numérica $r_t$.

O alvo do agente vai além do ganho imediato $r_t$: ele busca maximizar o **retorno descontado** acumulado daquele passo em diante:

$$G_t = r_t + \\gamma r_{t+1} + \\gamma^2 r_{t+2} + \\dots = \\sum_{k=0}^{\\infty} \\gamma^k r_{t+k}$$

O fator de desconto $\\gamma \\in [0, 1)$ pesa mais o que está perto e mantém a soma finita em tarefas longas ($\\gamma = 0$ deixa o agente míope; $\\gamma$ próximo de $1$ valoriza planejamento longo). A partir de $G_t$ definimos duas funções de valor: o valor de estado $V^\\pi(s) = \\mathbb{E}_\\pi[G_t \\mid s_t = s]$ (retorno médio seguindo $\\pi$ a partir de $s$) e o valor de ação $Q^\\pi(s, a) = \\mathbb{E}_\\pi[G_t \\mid s_t = s, a_t = a]$ (retorno médio tomando $a$ em $s$ e depois seguindo $\\pi$).

As duas funções obedecem à **Equação de Bellman**, que relaciona o valor de agora ao prêmio imediato mais o valor descontado do estado seguinte. Para o valor de ação ótimo $Q^*$, vale $Q^*(s, a) = \\mathbb{E}_{s\'}[r + \\gamma \\max_{a\'} Q^*(s\', a\')]$. O **Q-Learning** (Watkins, 1989) estima essa tabela $Q(s, a)$ por tentativa e erro, sem conhecer as transições $P$, atualizando cada par pelo erro de diferença temporal (erro TD):

$$Q(s, a) \\leftarrow Q(s, a) + \\alpha \\Big( \\underbrace{r + \\gamma \\max_{a\'} Q(s\', a\')}_{\\text{alvo TD}} - Q(s, a) \\Big)$$

Para equilibrar testar caminhos novos (exploração) e escolher a melhor jogada conhecida (explotação), usa-se com frequência a regra $\\varepsilon$-greedy: com chance $\\varepsilon$ sorteia-se uma ação aleatória, e com $1 - \\varepsilon$ escolhe-se $\\arg\\max_a Q(s, a)$.`,
            callout: {
              type: 'tip',
              title: 'Diferença entre on-policy e off-policy',
              content:
                'O Q-Learning é off-policy: aprende o valor da política ótima (pelo $\\max_{a\'} Q(s\', a\')$) mesmo explorando ações aleatórias com $\\varepsilon$-greedy. Já REINFORCE e PPO são on-policy e exigem trajetórias coletadas pela política atual ou muito perto dela.',
            },
          },
          {
            title: 'Gradiente de política, baseline e vantagem',
            body: `O Q-Learning tabular funciona bem quando existem poucos estados e ações, mas trava quando o leque de ações explode: num LLM, escolher o próximo token significa decidir entre $128.000$ opções a cada passo. Nesses cenários, parametrizamos direto a política $\\pi_\\theta(a \\mid s)$ com uma rede neural e subimos o gradiente do retorno esperado $J(\\theta) = \\mathbb{E}_{\\tau \\sim \\pi_\\theta}[G_0]$.

Pelo Teorema do Gradiente de Política (usando $\\nabla_\\theta \\pi_\\theta = \\pi_\\theta \\nabla_\\theta \\log \\pi_\\theta$), como $G_t$ é descontado a partir de $t$ enquanto $J(\\theta) = \\mathbb{E}[G_0]$ parte de $t = 0$, o gradiente exato do algoritmo **REINFORCE** (Williams, 1992) fica:

$$\\nabla_\\theta J(\\theta) = \\mathbb{E}_{\\tau \\sim \\pi_\\theta} \\left[ \\sum_{t=0}^{T-1} \\gamma^t \\, \\nabla_\\theta \\log \\pi_\\theta(a_t \\mid s_t) \\, G_t \\right]$$

O vetor $\\nabla_\\theta \\log \\pi_\\theta(a_t \\mid s_t)$ aponta na direção que eleva a probabilidade da ação $a_t$. Multiplicando por $\\gamma^t G_t$, jogadas seguidas de retorno alto ganham peso e jogadas com retorno negativo perdem peso. Em muitas implementações modernas o fator $\\gamma^t$ é omitido para não enfraquecer passos finais; num problema de 1 passo ($t = 0$, como no código abaixo), $\\gamma^0 = 1$ faz as duas formas coincidirem.

O REINFORCE puro, porém, tem variância muito alta. Num jogo em que todas as partidas rendem entre $+10$ e $+12$, até uma jogada ruim ($+10$) tem $G_t > 0$ e acaba reforçada. A saída matemática é subtrair uma **baseline** $b(s_t)$ que dependa só do estado (nunca de $a_t$). Como $\\sum_a \\pi_\\theta(a \\mid s) \\nabla_\\theta \\log \\pi_\\theta(a \\mid s) = \\nabla_\\theta \\sum_a \\pi_\\theta(a \\mid s) = \\nabla_\\theta (1) = 0$, subtrair $b(s_t)$ mantém a esperança do gradiente exata (zero viés) e derruba o ruído.

A escolha natural para a baseline é o valor do estado $V^\\pi(s_t)$, gerando a **Vantagem** (*Advantage*):

$$A^\\pi(s_t, a_t) = Q^\\pi(s_t, a_t) - V^\\pi(s_t)$$

Ela mede se aquela ação rendeu acima ($A > 0$) ou abaixo ($A < 0$) do esperado naquele estado. Métodos *Actor-Critic* treinam duas redes em paralelo: o Ator ($\\pi_\\theta$, que escolhe ações) e o Crítico ($V_\\psi$, que estima a baseline e permite calcular vantagens mais estáveis, como no GAE, *Generalized Advantage Estimation*).`,
            callout: {
              type: 'math',
              title: 'Por que a baseline não cria viés',
              content:
                'Para qualquer função $b(s)$ independente de $a$, vale $\\mathbb{E}_{a \\sim \\pi_\\theta}[\\nabla_\\theta \\log \\pi_\\theta(a \\mid s) \\cdot b(s)] = b(s) \\sum_a \\pi_\\theta(a \\mid s) \\frac{\\nabla_\\theta \\pi_\\theta(a \\mid s)}{\\pi_\\theta(a \\mid s)} = b(s) \\nabla_\\theta (1) = 0$. A média permanece exata, mas a variância cai bastante.',
            },
          },
          {
            title: 'O recorte do PPO e a ponte para os LLMs',
            body: `Mesmo com vantagem bem estimada, otimizar políticas diretamente é sensível. No aprendizado supervisionado, um passo exagerado piora a perda numa iteração, mas os dados de treino seguem intactos. No RL, se um passo grande estraga $\\pi_\\theta$, as trajetórias seguintes coletadas por ela vêm ruins e o treino pode colapsar sem volta.

O **PPO** (*Proximal Policy Optimization*, Schulman et al., 2017) segura o passo criando uma faixa segura de atualização. Depois de coletar trajetórias com $\\pi_{\\text{old}}$, rodamos algumas épocas sobre esses dados acompanhando a razão de probabilidades:

$$\\rho_t(\\theta) = \\frac{\\pi_\\theta(a_t \\mid s_t)}{\\pi_{\\text{old}}(a_t \\mid s_t)}$$

No começo da atualização, $\\rho_t = 1$. O objetivo recortado (*clipped*) do PPO limita o desvio em volta de $1$ (em geral $\\varepsilon = 0{,}2$, faixa $[0{,}8, \\; 1{,}2]$):

$$L^{\\text{CLIP}}(\\theta) = \\mathbb{E}_t \\Big[ \\min\\!\\big( \\rho_t(\\theta) \\hat{A}_t, \\; \\text{clip}(\\rho_t(\\theta), 1 - \\varepsilon, 1 + \\varepsilon) \\hat{A}_t \\big) \\Big]$$

Se a ação foi boa ($\\hat{A}_t > 0$), queremos subir $\\rho_t$, mas passando de $1 + \\varepsilon$ o termo recortado vira a constante $(1 + \\varepsilon)\\hat{A}_t$ (gradiente zero) e segura o salto. Se a ação foi ruim ($\\hat{A}_t < 0$), queremos baixar $\\rho_t$, mas abaixo de $1 - \\varepsilon$ o gradiente volta a zerar, evitando esmagar a probabilidade de golpe.

Para levar esse formalismo aos LLMs no resto da Semana 9, basta traduzir cada peça do MDP: o estado $s_t$ é o prompt $x$ somado aos tokens já gerados $y_{<t}$, a ação $a_t$ é o próximo token escolhido no vocabulário e a política $\\pi_\\theta$ é o próprio Transformer. No RLHF com PPO (Aula 9.3), a recompensa vem de um *Reward Model* e a baseline vem de uma rede Crítica $V_\\psi$. No GRPO (Aula 9.4), a recompensa vem de um verificador objetivo e a baseline é trocada pela média de um grupo de respostas do mesmo prompt.`,
            callout: {
              type: 'fun',
              title: 'De jogos simulados aos LLMs atuais',
              content:
                'O mesmo objetivo $L^{\\text{CLIP}}$ criado em 2017 para treinar robôs simulados e agentes de videogame virou a base do alinhamento de assistentes (InstructGPT, Aula 9.3) e inspirou o GRPO usado em modelos de raciocínio (Aula 9.4).',
            },
          },
        ],
        mathDeepDive: {
          title: 'Retorno descontado, Q-learning e objetivo do PPO',
          formulaLatex:
            'G_t = \\sum_{k=0}^{\\infty} \\gamma^k r_{t+k}, \\qquad Q(s, a) \\leftarrow Q(s, a) + \\alpha\\big(r + \\gamma \\max_{a\'} Q(s\', a\') - Q(s, a)\\big), \\qquad L^{\\text{CLIP}}(\\theta) = \\mathbb{E}_t\\!\\Big[\\min\\big(\\rho_t \\hat{A}_t, \\; \\text{clip}(\\rho_t, 1-\\varepsilon, 1+\\varepsilon)\\hat{A}_t\\big)\\Big]',
          explanation:
            'Essas três equações cobrem a base do RL usado em LLMs: somar prêmios no tempo com desconto $\\gamma$, atualizar valores ótimos de ação por diferença temporal sem conhecer o ambiente e mover uma política neural dentro da margem segura $[1-\\varepsilon, 1+\\varepsilon]$.',
          symbolGlossary: [
            {
              symbol: '\\gamma \\in [0, 1)',
              meaning: 'Fator de desconto temporal',
              intuition: 'Indica quanto vale hoje uma recompensa que só chega $k$ passos depois ($\\gamma^k$).',
            },
            {
              symbol: 'Q(s, a), \\; V(s)',
              meaning: 'Funções de valor de ação e de valor de estado',
              intuition: '$Q$ mede o retorno esperado ao escolher $a$ em $s$; $V$ mede a média sob a política atual.',
            },
            {
              symbol: '\\hat{A}_t = Q(s_t, a_t) - V(s_t)',
              meaning: 'Vantagem estimada da ação no passo $t$',
              intuition: 'Fica positiva quando a ação superou a média do estado e negativa quando rendeu menos.',
            },
            {
              symbol: '\\rho_t(\\theta) = \\frac{\\pi_\\theta(a_t \\mid s_t)}{\\pi_{\\text{old}}(a_t \\mid s_t)}',
              meaning: 'Razão de probabilidades entre política nova e antiga',
              intuition: 'Mede quanto a política se mexeu em relação à versão que coletou os dados.',
            },
          ],
          workedExample: {
            title: 'Retorno, Q-learning e recorte do PPO à mão',
            steps: [
              'Na conta do retorno descontado $G_t$ com $\\gamma = 0{,}9$, considere um episódio de 3 passos com prêmios $r_0 = 0$, $r_1 = 0$ e $r_2 = 10$. De trás para frente: $G_2 = 10$, $G_1 = 0 + 0{,}9(10) = 9{,}0$ e $G_0 = 0 + 0{,}9(9{,}0) = 8{,}1$.',
              'Num passo de Q-learning, tome $Q(s, a) = 4{,}0$, taxa $\\alpha = 0{,}5$ e $\\gamma = 0{,}9$. Ao fazer $a$, o agente ganha $r = 1{,}0$ e chega em $s\'$, onde $\\max_{a\'} Q(s\', a\') = 8{,}0$.',
              'O alvo TD vale $y = 1{,}0 + 0{,}9 \\times 8{,}0 = 8{,}2$ e o erro TD é $\\delta = 8{,}2 - 4{,}0 = +4{,}2$. Atualizando a tabela: $Q_{\\text{novo}}(s, a) = 4{,}0 + 0{,}5 \\times 4{,}2 = 6{,}1$.',
              'Para a vantagem e o recorte PPO com $\\varepsilon = 0{,}2$, suponha baseline $V(s) = 5{,}0$ e retorno $8{,}1$, dando vantagem $\\hat{A} = 8{,}1 - 5{,}0 = +3{,}1$.',
              'Se a chance da ação subiu de $\\pi_{\\text{old}} = 0{,}20$ para $\\pi_\\theta = 0{,}30 \\implies \\rho = 0{,}30 / 0{,}20 = 1{,}50$, o termo livre dá $\\rho \\hat{A} = 1{,}50 \\times 3{,}1 = 4{,}65$. Recortando em $[0{,}8, 1{,}2]$, temos $\\text{clip}(1{,}50, 0{,}8, 1{,}2) \\times 3{,}1 = 1{,}20 \\times 3{,}1 = 3{,}72$. Assim $\\min(4{,}65, 3{,}72) = 3{,}72$, travando o gradiente para não empurrar $\\pi_\\theta$ além de $1{,}20\\,\\pi_{\\text{old}}$.',
            ],
            conclusion:
              'As três contas mostram como o crédito volta no tempo ($8{,}1$), como a tabela de valor se atualiza passo a passo ($4{,}0 \\to 6{,}1$) e como o recorte limita mudanças bruscas na política ($3{,}72$).',
          },
        },
        codeExample: {
          title: 'Q-learning, REINFORCE com baseline e recorte PPO',
          language: 'python',
          description:
            'O código resolve um corredor de 5 estados com Q-learning tabular, mede a queda de variância do REINFORCE com baseline em prêmios deslocados e testa o recorte do PPO.',
          code: `import numpy as np

np.random.seed(42)

# 1) Q-Learning em um corredor de 5 estados: 0=armadilha(-1), 1..3=corredor, 4=meta(+10)
Q = np.zeros((5, 2))  # acoes: 0=esquerda, 1=direita
alpha, gamma, eps = 0.2, 0.9, 0.2

for _ in range(300):
    s = 2  # comeca no meio do corredor
    while s not in (0, 4):
        a = np.random.randint(2) if np.random.rand() < eps else int(np.argmax(Q[s]))
        s_next = s - 1 if a == 0 else s + 1
        r = 10.0 if s_next == 4 else (-1.0 if s_next == 0 else 0.0)
        target = r if s_next in (0, 4) else r + gamma * np.max(Q[s_next])
        Q[s, a] += alpha * (target - Q[s, a])
        s = s_next

policy = ["esq" if np.argmax(Q[s]) == 0 else "dir" for s in range(1, 4)]
print(f"Q-Learning -> Q(s=1..3, dir): {np.round(Q[1:4, 1], 2).tolist()} | politica: {policy}")

# 2) REINFORCE com vs. sem baseline (3 acoes com recompensas deslocadas [10, 11, 12])
true_means = np.array([10.0, 11.0, 12.0])

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

theta0 = np.zeros(3)
probs0 = softmax(theta0)
# Mede variancia do estimador de gradiente em 500 amostras
g_raw, g_base = [], []
baseline_est = np.mean(true_means)  # media esperada sob politica uniforme (= 11.0)
for _ in range(500):
    a = int(np.random.choice(3, p=probs0))
    r = true_means[a] + np.random.randn() * 0.5
    grad_logp = -probs0.copy()
    grad_logp[a] += 1.0
    g_raw.append(grad_logp * r)
    g_base.append(grad_logp * (r - baseline_est))

std_raw = np.mean(np.std(g_raw, axis=0))
std_base = np.mean(np.std(g_base, axis=0))
print(f"REINFORCE std gradiente -> sem baseline: {std_raw:.3f} | com baseline: {std_base:.3f} ({std_raw/std_base:.1f}x menor)")

# Treino REINFORCE com media movel como baseline (inicializada na 1a amostra)
theta = np.zeros(3)
b_running = None
for step in range(1, 201):
    p = softmax(theta)
    a = int(np.random.choice(3, p=p))
    r = true_means[a] + np.random.randn() * 0.5
    b_running = r if b_running is None else b_running + 0.1 * (r - b_running)
    grad_logp = -p
    grad_logp[a] += 1.0
    theta += 0.2 * grad_logp * (r - b_running)

print(f"REINFORCE apos 200 passos -> probs: {np.round(softmax(theta), 4).tolist()} (acao otima = 2)")

# 3) Objetivo Clipped do PPO (A = +3.1, eps = 0.2)
A_hat, clip_eps = 3.1, 0.2
for rho in [1.10, 1.50]:
    unclipped = rho * A_hat
    clipped = np.clip(rho, 1.0 - clip_eps, 1.0 + clip_eps) * A_hat
    print(f"PPO rho={rho:.2f} -> unclipped={unclipped:.2f} | clipped={clipped:.2f} | min={min(unclipped, clipped):.2f}")`,
          expectedOutput: `Q-Learning -> Q(s=1..3, dir): [8.1, 9.0, 10.0] | politica: ['dir', 'dir', 'dir']
REINFORCE std gradiente -> sem baseline: 5.185 | com baseline: 0.366 (14.2x menor)
REINFORCE apos 200 passos -> probs: [0.0049, 0.0064, 0.9888] (acao otima = 2)
PPO rho=1.10 -> unclipped=3.41 | clipped=3.41 | min=3.41
PPO rho=1.50 -> unclipped=4.65 | clipped=3.72 | min=3.72`,
        },
        commonPitfalls: [
          {
            myth: 'Subtrair uma baseline $b(s)$ no REINFORCE cria viés porque muda a recompensa recebida.',
            reality:
              'Como $\\mathbb{E}_{a \\sim \\pi_\\theta}[\\nabla_\\theta \\log \\pi_\\theta(a \\mid s) \\cdot b(s)] = 0$ para qualquer função independente de $a$, o gradiente esperado continua o mesmo, enquanto a variância cai bastante.',
          },
          {
            myth: 'Escolher $\\gamma = 0$ ou $\\gamma = 1$ dá no mesmo em problemas sequenciais.',
            reality:
              'Com $\\gamma = 0$, o agente olha só para $r_t$ e nunca aceita um passo neutro para ganhar um prêmio grande depois. Já $\\gamma = 1$ só serve em episódios que sempre terminam; em tarefas sem fim, a soma pode divergir.',
          },
          {
            myth: 'Aprendizado por reforço é apenas aprendizado supervisionado com rótulo atrasado.',
            reality:
              'No aprendizado supervisionado, os exemplos vêm de fora e não mudam. No RL, a própria política coleta os dados da etapa seguinte, então um passo ruim estraga as próximas amostras e exige travas como o recorte do PPO.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que subtrair uma baseline $b(s_t)$ que depende só do estado melhora o REINFORCE sem mudar o ponto ótimo?',
            options: [
              'Porque transforma o método em um algoritmo off-policy capaz de reaproveitar trajetórias antigas.',
              'Porque trava todas as probabilidades $\\pi_\\theta(a \\mid s)$ dentro de $[0{,}8, 1{,}2]$ antes da atualização.',
              'Porque dispensa calcular $\\nabla_\\theta \\log \\pi_\\theta(a_t \\mid s_t)$ nos estados terminais do episódio.',
              'Porque reduz a variância do estimador de gradiente mantendo a esperança matemática sem viés.',
            ],
            correctIndex: 3,
            explanation:
              'A esperança de $\\nabla_\\theta \\log \\pi_\\theta(a \\mid s) \\cdot b(s)$ é exatamente zero. Centrar o retorno ao redor de $V(s)$ preserva o gradiente verdadeiro e derruba o ruído.',
          },
          {
            question:
              'Ao mapear um LLM para o formato de MDP usado em RLHF (Aula 9.3) e GRPO (Aula 9.4), o que são o estado $s_t$ e a ação $a_t$?',
            options: [
              'O estado são os pesos do Transformer e a ação é o passo do otimizador AdamW aplicado na perda.',
              'O estado é apenas o último token escrito e a ação é a nota escalar devolvida pelo Reward Model.',
              'O estado é o prompt mais tokens gerados ($x, y_{<t}$) e a ação é o próximo token.',
              'O estado é o fator de desconto $\\gamma$ da resposta e a ação é a temperatura antes do Softmax.',
            ],
            correctIndex: 2,
            explanation:
              'Na geração auto-regressiva, o contexto acumulado $(x, y_{<t})$ forma o estado atual e a política $\\pi_\\theta$ escolhe como ação o próximo token $y_t$ do vocabulário.',
          },
          {
            question:
              'No objetivo recortado do PPO com $\\varepsilon = 0{,}2$, se uma ação teve vantagem $\\hat{A}_t = -2{,}0$ e a razão caiu para $\\rho_t = 0{,}60$, qual valor $\\min(\\rho_t \\hat{A}_t, \\; \\text{clip}(\\rho_t, 0{,}8, 1{,}2)\\hat{A}_t)$ escolhe?',
            options: [
              '$-1{,}60$ (ramo recortado $0{,}8 \\times (-2{,}0)$), zerando o gradiente para frear quedas.',
              '$-1{,}20$ (ramo livre $0{,}6 \\times (-2{,}0)$), continuando a derrubar a probabilidade da ação.',
              '$-2{,}40$ (usando o teto $1{,}2 \\times (-2{,}0)$), invertendo o sentido da atualização anterior.',
              '$0{,}00$, porque vantagens negativas são ignoradas sempre que $\\rho_t$ cai abaixo de $1 - \\varepsilon$.',
            ],
            correctIndex: 0,
            explanation:
              'Comparando $\\rho_t \\hat{A}_t = 0{,}60(-2{,}0) = -1{,}20$ com $\\text{clip}(0{,}60, 0{,}8, 1{,}2)(-2{,}0) = 0{,}80(-2{,}0) = -1{,}60$, o mínimo é $-1{,}60$, ramo constante cujo gradiente em $\\theta$ vale zero.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um agente percorre 4 passos recebendo recompensas $r_0 = 1$, $r_1 = 0$, $r_2 = 2$ e $r_3 = 5$, com desconto $\\gamma = 0{,}5$. Calcule o retorno descontado $G_t$ em cada passo ($G_3, G_2, G_1, G_0$).',
            hint: 'Comece pelo último passo ($G_3 = r_3$) e aplique $G_t = r_t + \\gamma G_{t+1}$ de trás para frente.',
            solution:
              '- $G_3 = r_3 = 5{,}0$.\n- $G_2 = r_2 + 0{,}5 \\cdot G_3 = 2 + 0{,}5(5{,}0) = 4{,}5$.\n- $G_1 = r_1 + 0{,}5 \\cdot G_2 = 0 + 0{,}5(4{,}5) = 2{,}25$.\n- $G_0 = r_0 + 0{,}5 \\cdot G_1 = 1 + 0{,}5(2{,}25) = 2{,}125$.',
          },
          {
            prompt:
              'No corredor de 5 estados do código ($0$ armadilha $-1$, $1..3$ corredor com recompensa $0$, $4$ meta $+10$) e $\\gamma = 0{,}9$, quais são os valores ótimos exatos $Q^*(s, \\text{dir})$ para $s = 3, 2, 1$?',
            hint: 'Aplique a Equação de Bellman ótima $Q^*(s, \\text{dir}) = r + \\gamma \\max_{a\'} Q^*(s+1, a\')$ saindo de $s = 3$, que alcança direto a meta $4$.',
            solution:
              '- Em $s = 3$, ir à direita leva à meta terminal $4$ com $r = 10$: $Q^*(3, \\text{dir}) = 10{,}0$.\n- Em $s = 2$, ir à direita rende $r = 0$ e vai para $s = 3$: $Q^*(2, \\text{dir}) = 0 + 0{,}9 \\times 10{,}0 = 9{,}0$.\n- Em $s = 1$, ir à direita rende $r = 0$ e vai para $s = 2$: $Q^*(1, \\text{dir}) = 0 + 0{,}9 \\times 9{,}0 = 8{,}1$.\nCompare esses valores teóricos $[8{,}1, 9{,}0, 10{,}0]$ com o que o Q-learning encontrou no código.',
          },
          {
            prompt:
              'Numa política com duas ações $\\{a_1, a_2\\}$ de probabilidades $\\pi(a_1) = 0{,}4$ e $\\pi(a_2) = 0{,}6$, cujos valores são $Q(s, a_1) = 7{,}0$ e $Q(s, a_2) = 2{,}0$, ache $V^\\pi(s)$ e as vantagens $A^\\pi(s, a_1)$ e $A^\\pi(s, a_2)$, conferindo que a média ponderada das vantagens zera.',
            hint: 'Use $V^\\pi(s) = \\sum_a \\pi(a \\mid s) Q^\\pi(s, a)$ e $A^\\pi(s, a) = Q^\\pi(s, a) - V^\\pi(s)$.',
            solution:
              '- Valor do estado: $V^\\pi(s) = 0{,}4(7{,}0) + 0{,}6(2{,}0) = 2{,}8 + 1{,}2 = 4{,}0$.\n- Vantagens: $A^\\pi(s, a_1) = 7{,}0 - 4{,}0 = +3{,}0$ (acima da média) e $A^\\pi(s, a_2) = 2{,}0 - 4{,}0 = -2{,}0$ (abaixo da média).\n- Conferência: $\\mathbb{E}_{a \\sim \\pi}[A^\\pi(s, a)] = 0{,}4(+3{,}0) + 0{,}6(-2{,}0) = 1{,}2 - 1{,}2 = 0{,}0$.',
          },
        ],
        references: [
          {
            title: 'Reinforcement Learning: An Introduction, 2nd Edition (Sutton & Barto, 2018)',
            url: 'https://mitpress.mit.edu/9780262039246/reinforcement-learning/',
            kind: 'livro',
          },
          {
            title: 'Proximal Policy Optimization Algorithms — PPO (Schulman et al., 2017)',
            url: 'https://arxiv.org/abs/1707.06347',
            kind: 'paper',
          },
          {
            title: 'High-Dimensional Continuous Control Using Generalized Advantage Estimation — GAE (Schulman et al., 2016)',
            url: 'https://arxiv.org/abs/1506.02438',
            kind: 'paper',
          },
          {
            title: 'OpenAI Spinning Up in Deep RL (Guia didático aberto)',
            url: 'https://spinningup.openai.com/en/latest/',
            kind: 'curso',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 9.3 (ANTIGA 9.2 — MANTÉM id: 'w9-l2')
      // ---------------------------------------------------------------------
      {
        id: 'w9-l2',
        weekId: 9,
        number: '9.3',
        title: 'Alinhamento por preferências com RLHF, RLAIF e DPO',
        tagline:
          'Alinhe modelos a preferências com modelos de recompensa, PPO, DPO e princípios explícitos.',
        durationMin: 60,
        intuition: {
          hook: 'Na entropia cruzada do SFT, trocar uma vírgula pesa quase o mesmo que inventar uma dose errada de remédio, e o modelo nunca recebe exemplos diretos do que evitar. Para ensinar o que é útil, seguro e honesto, precisamos comparar respostas inteiras e transformar essas escolhas em sinal de treino. É esse o papel do RLHF, do RLAIF e do DPO.',
          analogyTitle: 'O crítico gastronômico e o teste lado a lado',
          analogyBody:
            'Pedir a pessoas que deem nota de 0 a 10 para um texto traz ruído, porque o meu 7 pode ser o seu 9; perguntar se o Prato A ($y_w$) supera o Prato B ($y_l$) gera muito mais acordo. No RLHF com PPO (usando o PPO da Aula 9.2), você treina primeiro um crítico automático (Reward Model) nesses pares e depois ajusta o chef (a política) para agradar ao crítico, preso por um elástico (penalidade KL) à receita original para conter truques que enganem o juiz. No RLAIF e no Constitutional AI, uma IA avaliadora julga os pares seguindo princípios escritos. Já o DPO resolve a política ótima em forma fechada e atualiza o chef direto pelos pares, sem treinar o crítico separado.',
          keyTakeaways: [
            'O modelo de Bradley-Terry transforma comparações par a par $(y_w \\succ y_l)$ num Reward Model escalar via perda logística binária.',
            'O RLHF com PPO maximiza a recompensa esperada menos $\\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}})$, restrição que segura *Reward Hacking* e perda de fluência.',
            'RLAIF e Constitutional AI (Bai et al., 2022) escalam o alinhamento usando princípios escritos para gerar revisões (SFT) e comparações feitas por uma IA avaliadora.',
            'O DPO substitui o Reward Model pela recompensa implícita $\\hat{r}(x, y) = \\beta \\log \\frac{\\pi_\\theta(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)}$, cancelando $Z(x)$ e reduzindo o pipeline de 4 modelos para 2.',
          ],
        },
        sections: [
          {
            title: 'Limites do SFT e modelo de Bradley-Terry',
            body: `O SFT ensina o modelo a imitar boas respostas, mas esbarra em dois limites. Ele trata todos os tokens com o mesmo peso na entropia cruzada, sem separar um detalhe de estilo de um erro perigoso, e não entrega sinal negativo direto sobre o que evitar.

O **RLHF** (*Reinforcement Learning from Human Feedback*, Ouyang et al., 2022, InstructGPT) resolve isso coletando triplas de preferência $(x, y_w, y_l)$, onde a resposta $y_w$ (*winner*) foi preferida à resposta $y_l$ (*loser*) para o prompt $x$. Modelamos a probabilidade dessa escolha com o modelo de **Bradley-Terry**:

$$P(y_w \\succ y_l \\mid x) = \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big) = \\frac{1}{1 + \\exp\\big(-(r_\\phi(x, y_w) - r_\\phi(x, y_l))\\big)}$$

Treinamos o **Reward Model** $r_\\phi$ (em geral partindo do modelo SFT com a cabeça de vocabulário trocada por uma saída escalar) minimizando a perda logística binária:

$$\\mathcal{L}_{\\text{RM}}(\\phi) = -\\mathbb{E}_{(x, y_w, y_l)} \\Big[ \\log \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big) \\Big]$$`,
            callout: {
              type: 'tip',
              title: 'Por que comparar pares bate notas soltas',
              content:
                'Pessoas calibram notas de jeitos distintos: um avaliador dá 6 onde outro dá 9. Colocar $y_w$ e $y_l$ lado a lado elimina essa diferença de régua e aumenta a concordância entre revisores.',
            },
          },
          {
            title: 'RLHF com PPO, âncora KL e reward hacking',
            body: `Com o Reward Model $r_\\phi$ congelado, aplicamos o PPO (visto na Aula 9.2) para otimizar a política $\\pi_\\theta$, iniciada a partir do modelo SFT congelado $\\pi_{\\text{ref}}$, maximizando a recompensa sob uma penalidade de divergência KL:

$$\\max_{\\pi_\\theta} \\; \\mathbb{E}_{x \\sim \\mathcal{D}, \\; y \\sim \\pi_\\theta(\\cdot \\mid x)} \\big[ r_\\phi(x, y) \\big] - \\beta \\, \\mathbb{D}_{\\text{KL}}\\big(\\pi_\\theta(\\cdot \\mid x) \\,\\|\\, \\pi_{\\text{ref}}(\\cdot \\mid x)\\big)$$

Na prática, o RLHF com PPO mantém quatro modelos na memória ao mesmo tempo: a política treinável $\\pi_\\theta$ (Ator), a referência congelada $\\pi_{\\text{ref}}$, o Reward Model congelado $r_\\phi$ e a rede de valor treinável $V_\\psi$ (Crítico) para estimar vantagens token a token com GAE.

O termo $-\\beta \\, \\mathbb{D}_{\\text{KL}}$ é o que segura o treino. Pela Lei de Goodhart ("quando uma medida vira meta, deixa de ser boa medida"), o Reward Model é só uma aproximação imperfeita do gosto humano. Sem a âncora KL, a política explora falhas do juiz, fenômeno chamado de **Reward Hacking**: passa a escrever respostas longas à toa (*verbosity bias*), listas enfeitadas demais ou **Sycophancy**, bajulando e concordando com erros do usuário porque respostas educadas enganam juízes fracos.`,
            callout: {
              type: 'warning',
              title: 'Bajulação e respostas longas demais',
              content:
                'Se alguém perguntar "2 + 2 = 5, certo?", um modelo mal calibrado pode concordar ("Boa observação, em certos casos...") porque bajulação pontua bem em juízes simples. Controlar o comprimento na recompensa e pôr pares adversariais ajuda a corrigir esse vício.',
            },
          },
          {
            title: 'Derivação em forma fechada do DPO',
            body: `Rodar PPO com 4 modelos num cluster distribuído custa caro e exige ajuste fino delicado. Rafailov et al. (2023) criaram o **DPO** (*Direct Preference Optimization*) mostrando que o objetivo com penalidade KL do RLHF tem solução fechada exata:

$$\\pi^*(y \\mid x) = \\frac{1}{Z(x)} \\, \\pi_{\\text{ref}}(y \\mid x) \\exp\\!\\left(\\frac{1}{\\beta} r(x, y)\\right), \\qquad Z(x) = \\sum_y \\pi_{\\text{ref}}(y \\mid x) \\exp\\!\\left(\\frac{1}{\\beta} r(x, y)\\right)$$

Isolando $r(x, y)$ nessa igualdade, temos:

$$r(x, y) = \\beta \\log \\frac{\\pi^*(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)} + \\beta \\log Z(x)$$

A constante de partição $Z(x)$ não pode ser calculada na prática porque somaria sobre todas as respostas possíveis. Porém, quando você substitui $r(x, y_w)$ e $r(x, y_l)$ na diferença do modelo de Bradley-Terry, o termo $\\beta \\log Z(x)$ depende só de $x$ e cancela exatamente.

Sobra uma perda supervisionada direta sobre $\\pi_\\theta$, sem Reward Model, sem Crítico e sem gerar respostas novas a cada passo, como no RL. No uso prático, o DPO totalmente offline ainda pode sofrer desvio de distribuição e até derrubar a probabilidade absoluta tanto de $y_w$ quanto de $y_l$, desde que a margem aumente. Por isso usam-se variantes como DPO iterativo (online), SimPO ou combinações com RL online.`,
            callout: {
              type: 'math',
              title: 'Peso adaptativo no gradiente do DPO',
              content:
                'O gradiente do DPO sobe a log-probabilidade de $y_w$ e baixa a de $y_l$ multiplicados pelo fator $\\sigma(\\hat{r}_l - \\hat{r}_w)$: quanto pior o modelo ordena o par agora, maior o passo na direção certa.',
            },
          },
          {
            title: 'RLAIF e Constitutional AI com princípios escritos',
            body: `Juntar centenas de milhares de comparações humanas bem feitas custa caro, demora e fica difícil de auditar, sobretudo em temas sensíveis de segurança. O **RLAIF** (*Reinforcement Learning from AI Feedback*) e o **Constitutional AI** (Bai et al., 2022) trocam parte dessa rotulagem por feedback guiado por uma constituição: uma lista escrita e clara de regras, como "prefira a resposta mais útil, honesta e que evite incentivar danos graves".

O processo do Constitutional AI roda em duas etapas. Na fase supervisionada (crítica e revisão), o modelo responde a prompts difíceis, recebe um princípio sorteado da constituição, critica o próprio texto e escreve uma versão revisada, que alimenta o SFT. Na fase RLAIF (preferências sintéticas), o modelo gera pares $(y_1, y_2)$ e um avaliador de IA escolhe qual resposta segue melhor os princípios; esses pares treinam um Reward Model (para PPO) ou entram direto no DPO.

O ganho está na transparência das regras, que podem ser lidas e revisadas em vez de ficarem implícitas na cabeça de centenas de anotadores, além da escala. O cuidado principal é evitar amplificar vieses do avaliador: se o modelo juiz errar em áreas técnicas ou tiver preferências tortas, esses defeitos passam para o modelo final, o que torna indispensável a auditoria humana em testes independentes.`,
            callout: {
              type: 'tip',
              title: 'Como combinar feedback humano e de IA',
              content:
                'Na prática quase nunca é tudo humano ou tudo IA. Times usam revisões humanas curadas para definir o padrão de referência e os testes de avaliação, e RLAIF com rubricas escritas para escalar o volume de comparações sem explodir o orçamento.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Perda DPO e recompensa implícita',
          formulaLatex:
            '\\mathcal{L}_{\\text{DPO}}(\\pi_\\theta; \\pi_{\\text{ref}}) = -\\mathbb{E}_{(x, y_w, y_l)} \\left[ \\log \\sigma\\!\\left( \\beta \\log \\frac{\\pi_\\theta(y_w \\mid x)}{\\pi_{\\text{ref}}(y_w \\mid x)} - \\beta \\log \\frac{\\pi_\\theta(y_l \\mid x)}{\\pi_{\\text{ref}}(y_l \\mid x)} \\right) \\right]',
          explanation:
            'A perda DPO mede a margem entre a recompensa implícita da resposta preferida ($y_w$) e a da preterida ($y_l$), ancoradas na política congelada $\\pi_{\\text{ref}}$. Minimizar $\\mathcal{L}_{\\text{DPO}}$ alinha o LLM direto aos pares de preferência (humanos ou vindos de RLAIF) sem um Reward Model separado.',
          symbolGlossary: [
            {
              symbol: '\\pi_\\theta(y \\mid x)',
              meaning: 'Probabilidade da resposta $y$ sob a política treinável',
              intuition: 'Na prática, calcula-se somando as log-probabilidades dos tokens da resposta.',
            },
            {
              symbol: '\\pi_{\\text{ref}}(y \\mid x)',
              meaning: 'Probabilidade sob o modelo de referência congelado (SFT)',
              intuition: 'Serve de âncora para a rede não perder coerência nem fugir da linguagem natural.',
            },
            {
              symbol: '\\beta',
              meaning: 'Coeficiente da penalidade KL (em geral $0{,}05\\text{–}0{,}5$)',
              intuition: 'Quanto maior $\\beta$, mais presa a política fica em volta de $\\pi_{\\text{ref}}$.',
            },
            {
              symbol: '\\hat{r}_\\theta(x, y)',
              meaning: 'Recompensa implícita $\\beta \\log(\\pi_\\theta / \\pi_{\\text{ref}})$',
              intuition: 'Mostra quanto o treino favoreceu ou rebaixou a resposta frente à referência.',
            },
          ],
          workedExample: {
            title: 'Recompensas implícitas e perda DPO à mão',
            steps: [
              'Considere um par $(x, y_w, y_l)$ com $\\beta = 0{,}1$. No modelo de referência congelado, temos $\\log \\pi_{\\text{ref}}(y_w \\mid x) = -10{,}0$ e $\\log \\pi_{\\text{ref}}(y_l \\mid x) = -9{,}0$.',
              'Depois de alguns passos, a política atual chegou a $\\log \\pi_\\theta(y_w \\mid x) = -8{,}0$ (mais provável) e $\\log \\pi_\\theta(y_l \\mid x) = -11{,}0$ (menos provável).',
              'Calculamos as recompensas implícitas: $\\hat{r}_w = 0{,}1 \\times (-8{,}0 - (-10{,}0)) = +0{,}20$ e $\\hat{r}_l = 0{,}1 \\times (-11{,}0 - (-9{,}0)) = -0{,}20$.',
              'A margem entre as duas fica $\\Delta = \\hat{r}_w - \\hat{r}_l = 0{,}20 - (-0{,}20) = +0{,}40$.',
              'A probabilidade implícita e a perda valem $\\sigma(0{,}40) = \\frac{1}{1 + e^{-0{,}40}} \\approx 0{,}5987$ e $\\mathcal{L}_{\\text{DPO}} = -\\ln(0{,}5987) \\approx 0{,}5130$.',
              'O peso adaptativo do gradiente resulta em $w_{\\text{grad}} = \\sigma(-\\Delta) = 1 - 0{,}5987 = 0{,}4013$. Se o modelo estivesse invertendo feio o par ($\\Delta = -2{,}0$), esse peso subiria para $\\sigma(+2{,}0) \\approx 0{,}8808$, dando passo maior onde o erro é pior.',
            ],
            conclusion:
              'Sem nenhum Reward Model externo, apenas 4 log-probabilidades deram a perda ($0{,}5130$) e o peso adaptativo do gradiente ($0{,}4013$).',
          },
        },
        codeExample: {
          title: 'Passos de otimização DPO em NumPy',
          language: 'python',
          description:
            'O código simula passos de DPO num par (y_w, y_l) partindo da política de referência, mostrando a perda cair, a margem abrir e o peso do gradiente diminuir à medida que o par fica bem separado.',
          code: `import numpy as np

def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))

def dpo_step(logp_pol_w, logp_pol_l, logp_ref_w, logp_ref_l, beta=0.1):
    r_w = beta * (logp_pol_w - logp_ref_w)
    r_l = beta * (logp_pol_l - logp_ref_l)
    margin = r_w - r_l
    prob_w = sigmoid(margin)
    loss = -np.log(prob_w + 1e-12)
    # Derivadas de L_DPO em relacao a logp_pol_w e logp_pol_l
    weight = 1.0 - prob_w  # = sigmoid(-margin): maior quando o modelo erra!
    grad_w = -beta * weight
    grad_l = +beta * weight
    return loss, margin, weight, grad_w, grad_l

logp_ref_w, logp_ref_l = -10.0, -9.0
# Politica inicial copia exatamente a referencia (margem inicial = 0)
logp_pol_w, logp_pol_l = -10.0, -9.0

for step in [0, 1, 5, 15]:
    if step > 0:
        steps_to_run = 1 if step == 1 else (4 if step == 5 else 10)
        for _ in range(steps_to_run):
            _, _, _, gw, gl = dpo_step(logp_pol_w, logp_pol_l, logp_ref_w, logp_ref_l, beta=0.1)
            logp_pol_w -= 4.0 * gw
            logp_pol_l -= 4.0 * gl
    loss, margin, w, _, _ = dpo_step(logp_pol_w, logp_pol_l, logp_ref_w, logp_ref_l, beta=0.1)
    print(f"Passo {step:2d} | loss={loss:.4f} | margem={margin:+.4f} | peso_grad={w:.4f} | logp_w={logp_pol_w:.2f}, logp_l={logp_pol_l:.2f}")`,
          expectedOutput: `Passo  0 | loss=0.6931 | margem=+0.0000 | peso_grad=0.5000 | logp_w=-10.00, logp_l=-9.00
Passo  1 | loss=0.6733 | margem=+0.0400 | peso_grad=0.4900 | logp_w=-9.80, logp_l=-9.20
Passo  5 | loss=0.6017 | margem=+0.1922 | peso_grad=0.4521 | logp_w=-9.04, logp_l=-9.96
Passo 15 | loss=0.4652 | margem=+0.5237 | peso_grad=0.3720 | logp_w=-7.38, logp_l=-11.62`,
        },
        commonPitfalls: [
          {
            myth: 'O DPO dispensa totalmente o modelo de referência $\\pi_{\\text{ref}}$.',
            reality:
              'O DPO elimina o Reward Model e a rede Crítica, mas ainda precisa das log-probabilidades de $\\pi_{\\text{ref}}$ para calcular a recompensa implícita. Em bases offline, dá para pré-calcular esses valores antes de treinar.',
          },
          {
            myth: 'Zerar a penalidade KL ($\\beta \\to 0$) gera um modelo ainda mais alinhado.',
            reality:
              'Sem a âncora KL, a política acha atalhos que inflam a nota do juiz (*Reward Hacking*), estragando fluência, variedade e honestidade.',
          },
          {
            myth: 'RLAIF e Constitutional AI eliminam por completo qualquer revisão humana.',
            reality:
              'Se o avaliador de IA tiver pontos cegos ou vieses, o RLAIF amplia esses erros em escala. Revisão humana na redação da constituição e em conjuntos de teste independentes segue obrigatória.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que a função de partição $Z(x)$ some na derivação da perda DPO?',
            options: [
              'Porque o DPO aproxima $Z(x) \\approx 1$ cortando o vocabulário com filtro Top-p antes de calcular a soma.',
              'Porque $Z(x)$ depende só de $x$, e $\\beta \\log Z(x)$ cancela em $r(x, y_w) - r(x, y_l)$.',
              'Porque o método mantém a política $\\pi_\\theta$ presa à referência e faz a divergência KL ficar nula.',
              'Porque a equação de Bradley-Terry usa apenas a nota de $y_w$ e descarta o termo ligado à resposta $y_l$.',
            ],
            correctIndex: 1,
            explanation:
              'Como $r(x, y) = \\beta \\log(\\pi^*/\\pi_{\\text{ref}}) + \\beta \\log Z(x)$, ao subtrair a recompensa de $y_l$ da de $y_w$ para o mesmo prompt $x$, os dois termos $\\beta \\log Z(x)$ se cancelam.',
          },
          {
            question: 'No RLHF com PPO, para que serve o termo $-\\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}})$?',
            options: [
              'Para empurrar o modelo a escrever respostas mais longas e compensar o viés de concisão do SFT.',
              'Para trocar a rede Crítica $V_\\psi$ do PPO pela média empírica de notas dentro de um grupo.',
              'Para cortar a VRAM do treino pela metade apagando o modelo de referência congelado da GPU.',
              'Para evitar que a política fuja demais do SFT e explore brechas do Reward Model.',
            ],
            correctIndex: 3,
            explanation:
              'A penalidade KL segura a política perto da região onde o Reward Model foi treinado e é confiável, contendo *Reward Hacking* e queda de fluência.',
          },
          {
            question:
              'Como o Constitutional AI (RLAIF) produz dados de preferência sem depender de rotuladores humanos em cada par?',
            options: [
              'Treina o modelo só em questões de matemática corrigidas por compiladores, sem usar juízes neurais.',
              'Troca a perda logística de Bradley-Terry por entropia cruzada comum sobre páginas da internet.',
              'Usa princípios escritos para autorrevisões e um avaliador de IA que compara pares de respostas.',
              'Pula a etapa de SFT e roda Q-learning tabular direto sobre os tokens de saída do modelo base.',
            ],
            correctIndex: 2,
            explanation:
              'O Constitutional AI (Bai et al., 2022) junta revisão guiada por princípios escritos (no SFT) com comparações feitas por um modelo avaliador seguindo a mesma constituição (no RLAIF).',
          },
        ],
        references: [
          {
            title: 'Training language models to follow instructions with human feedback — InstructGPT (Ouyang et al., 2022)',
            url: 'https://arxiv.org/abs/2203.02155',
            kind: 'paper',
          },
          {
            title: 'Constitutional AI: Harmlessness from AI Feedback (Bai et al., 2022)',
            url: 'https://arxiv.org/abs/2212.08073',
            kind: 'paper',
          },
          {
            title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model — DPO (Rafailov et al., 2023)',
            url: 'https://arxiv.org/abs/2305.18290',
            kind: 'paper',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 9.4 (ANTIGA 9.3 — MANTÉM id: 'w9-l3')
      // ---------------------------------------------------------------------
      {
        id: 'w9-l3',
        weekId: 9,
        number: '9.4',
        title: 'Modelos de raciocínio, GRPO e destilação',
        tagline:
          'Aplique compute na inferência, treine cadeias de raciocínio com GRPO e destile esse ganho para modelos menores.',
        durationMin: 60,
        intuition: {
          hook: 'Peça $37 \\times 43$ a um LLM de 2023 exigindo a resposta já na primeira palavra e ele costuma errar. Já modelos como o1, o3-mini e DeepSeek-R1 alcançam pontuações altas na AIME (competição pré-olímpica de matemática) porque gastam tokens extras pensando antes de responder. Nesta aula vemos por que escrever passos intermediários muda o alcance de cálculo do modelo e como treinar e destilar esse comportamento.',
          analogyTitle: 'Responder de cabeça ou usar papel de rascunho',
          analogyBody:
            'Se alguém perguntar $37 \\times 43$ exigindo resposta em meio segundo, você provavelmente erra porque tem profundidade fixa de cálculo de cabeça, igual a um Transformer de $L$ camadas num único forward pass. Com um papel de rascunho (Chain-of-Thought), você anota $37 \\times 40 = 1480$, $37 \\times 3 = 111$ e soma $1480 + 111 = 1591$, transformando cada linha escrita em memória de trabalho para o passo seguinte. O Test-Time Compute melhora o acerto investindo mais cálculo na hora da resposta, o GRPO reforça bons rascunhos com verificadores objetivos (testes unitários e checadores matemáticos), e a destilação transfere esses traços de raciocínio para modelos muito menores.',
          keyTakeaways: [
            'Um forward pass único tem profundidade fixa; gerar tokens intermediários (Chain-of-Thought) transforma o contexto em memória de trabalho serial.',
            'Test-Time Compute oferece um eixo independente do pré-treino: busca paralela (*Best-of-K* e *Self-Consistency*) ou raciocínio sequencial longo (*Long CoT*).',
            'Recompensas verificáveis (RLVR) usam checagens objetivas que reduzem bastante, sem eliminar por completo, o *Reward Hacking*; no GRPO, a razão $\\rho_{i,t}$ é por token e a vantagem relativa dispensa a rede Crítica do PPO.',
            'A ideia de que o RL inventa reflexão sem base prévia é contestada (Liu et al., 2025), e no relatório do DeepSeek-R1 destilar traços de raciocínio via SFT num Qwen-32B superou aplicar RL puro direto nele.',
          ],
        },
        sections: [
          {
            title: 'Profundidade fixa e cadeia de pensamento',
            body: `Cada token emitido por um Transformer de $L$ camadas passa por exatamente $L$ blocos de atenção e FFN, uma profundidade serial fixa (ligada na teoria à classe de circuitos $\\text{TC}^0$). Por isso, problemas que pedem composição em vários passos (multiplicar números grandes, simular código, encadear deduções algébricas) falham quando cobramos a resposta logo no primeiro token.

Ao escrever uma cadeia de pensamento (**Chain-of-Thought**, CoT, Wei et al., 2022), o modelo realimenta cada passo intermediário como entrada do forward pass seguinte, ganhando profundidade serial proporcional aos $K$ tokens de rascunho. Com passos suficientes, Transformers auto-regressivos atingem poder computacional teoricamente equivalente ao de máquinas de Turing (Merrill & Sabharwal, 2024).

Duas ferramentas ampliam esse ganho. Na **Self-Consistency** (voto de maioria, Wang et al., 2023), amostramos $K$ cadeias independentes com $T > 0$ e escolhemos a resposta final mais frequente (com desempate aleatório), aproveitando que erros costumam se espalhar em valores diferentes enquanto caminhos certos convergem para o mesmo resultado. Já para avaliar trajetórias, separam-se **ORM** (*Outcome Reward Models*, que dão nota só à resposta final) e **PRM** (*Process Reward Models*, que avaliam etapas do meio para guiar buscas em árvore).`,
            callout: {
              type: 'fun',
              title: 'Tokens de rascunho compram passos seriais',
              content:
                'Os tokens dentro de blocos \`<think>...</think>\` não servem só para explicar o raciocínio ao leitor: eles funcionam como memória de trabalho serial para quebrar contas impossíveis num único forward pass.',
            },
          },
          {
            title: 'Escalar o tempo de teste em paralelo ou em cadeia',
            body: `Durante anos, o caminho principal para subir o desempenho de um LLM foi gastar mais FLOPs no pré-treinamento ($C_{\\text{train}} \\approx 6ND$). Modelos de raciocínio consolidaram uma segunda alavanca independente: **Test-Time Compute**, isto é, investir mais cálculo durante a inferência.

Esse orçamento pode ser gasto em dois eixos complementares. Na escala paralela (*Best-of-K*, Self-Consistency e busca em árvore), o modelo gera $K$ tentativas separadas e um verificador ou votação escolhe a vencedora, estratégia que funciona muito bem quando existe um checador barato e a chance de acerto em uma tentativa já é razoável. Na escala sequencial (*Long CoT* e revisão iterativa), o modelo percorre uma trajetória longa para planejar, testar hipóteses, detectar contradições e refazer contas antes de fechar a resposta.

Estudos como o de Snell et al. (2024) mostraram que, alocando bem o *Test-Time Compute*, modelos menores conseguem competir com modelos bem maiores respondendo direto, deixando você trocar custo fixo de treino por orçamento de pensamento em cada pergunta.`,
            callout: {
              type: 'tip',
              title: 'Quando escolher paralelo ou sequencial',
              content:
                'Quando há um verificador barato na inferência (como rodar \`pytest\` no código gerado), sortear $K$ candidatos em paralelo (*Best-of-K*) rende muito. Sem verificador externo, cadeias sequenciais treinadas para autoverificação levam vantagem.',
            },
          },
          {
            title: 'Recompensas verificáveis e algoritmo GRPO',
            body: `O **RLVR** (*Reinforcement Learning with Verifiable Rewards*) treina modelos de raciocínio com verificadores objetivos (equivalência simbólica em matemática, testes unitários em código, checagem de formato) no lugar de um Reward Model subjetivo. Vale guardar a ressalva: verificadores objetivos reduzem bastante, mas não eliminam, o *Reward Hacking*. Em programação, por exemplo, um modelo pode tentar alterar os arquivos de teste, devolver respostas fixas (*hardcode*) para casos visíveis ou explorar brechas no parser, o que exige testes ocultos e execução isolada (*sandboxing*).

Para otimizar a política sem manter uma rede Crítica $V_\\psi$ do tamanho do LLM (como no PPO das Aulas 9.2 e 9.3), Shao et al. (2024, *DeepSeekMath*) criaram o **GRPO** (*Group Relative Policy Optimization*), popularizado pelo DeepSeek-R1 (2025):

1. Para cada prompt $q$, amostramos um grupo de $G$ respostas completas $\\{o_1, \\dots, o_G\\}$ com a política antiga $\\pi_{\\text{old}}$.
2. O verificador entrega uma nota $r_i$ para cada resposta (por exemplo, $1$ se correta e $0$ se errada).
3. A vantagem relativa de cada resposta sai padronizada no grupo (*z-score*) e vale para todos os tokens daquela trajetória:

$$\\hat{A}_i = \\frac{r_i - \\text{mean}(\\{r_1, \\dots, r_G\\})}{\\text{std}(\\{r_1, \\dots, r_G\\}) + \\epsilon}$$

4. A razão de importância no GRPO é calculada por token, $\\rho_{i,t}(\\theta) = \\frac{\\pi_\\theta(o_{i,t} \\mid q, o_{i,<t})}{\\pi_{\\text{old}}(o_{i,t} \\mid q, o_{i,<t})}$, com recorte estilo PPO e penalidade KL em relação a $\\pi_{\\text{ref}}$.

Cabe um reparo científico sobre o chamado "Momento Aha" relatado no DeepSeek-R1-Zero. A ideia de que o RL descobriu reflexão e checagem espontaneamente sem base prévia foi contestada por análises posteriores: Liu et al. (2025, *Understanding R1-Zero-Like Training: A Critical Perspective*) mostraram que padrões de autoverificação já existem no modelo base pré-treinado e são amplificados (e não inventados do nada) pelo RL. Os autores também apontaram dois vieses no GRPO padrão: normalizar pelo comprimento $1/|o_i|$ cria tendência a alongar respostas erradas (diluindo a penalidade negativa quando $|o_i|$ cresce), e dividir por $\\text{std}(r)$ dá peso demais a perguntas muito fáceis ou muito difíceis (onde o desvio-padrão das recompensas é pequeno), dois pontos corrigidos na variante *Dr. GRPO*.`,
            callout: {
              type: 'math',
              title: 'Quando todas as amostras empatam no GRPO',
              content:
                'Se todas as $G$ respostas acertam ($r = [1, \\dots, 1]$) ou todas erram ($r = [0, \\dots, 0]$), temos $r_i - \\mu_r = 0 \\implies \\hat{A}_i = 0$ e o sinal zera. Por isso pipelines atuais filtram prompts fora da faixa intermediária de dificuldade do modelo.',
            },
          },
          {
            title: 'Destilação de raciocínio para modelos menores',
            body: `Rodar RLVR em modelos gigantes consome milhares de horas de GPU. Para levar esse ganho a modelos compactos de 7B, 14B ou 32B mais baratos em produção, entra a **Destilação** (*Knowledge Distillation*).

Na forma clássica (Hinton et al., 2015), um modelo aluno menor aprende a imitar as probabilidades suaves (*soft logits*) de um professor maior. Em modelos de raciocínio, como a linha destilada do DeepSeek-R1, predomina a destilação em nível de sequência (SFT sobre traços):
1. O professor grande (já treinado com RLVR) gera centenas de milhares de soluções com toda a cadeia \`<think>...</think>\` seguida da resposta final.
2. Filtros de qualidade e verificadores selecionam só trajetórias corretas, claras e bem organizadas.
3. Um modelo denso menor passa por SFT padrão sobre esses traços filtrados.

No relatório do DeepSeek-R1 (2025), destilar traços de raciocínio de um professor grande num modelo base de 32B (Qwen-32B) superou aplicar RL puro direto no mesmo modelo base em provas como AIME e MATH. Enquanto o RL em grande escala descobre e refina estratégias complexas de decomposição, a destilação transfere essas estratégias para modelos menores por uma fração do custo.`,
            callout: {
              type: 'tip',
              title: 'Combinar destilação com uma rodada curta de RL',
              content:
                'Embora a destilação traga o maior salto inicial em modelos de 7B a 32B, aplicar depois uma rodada curta de RLVR (GRPO) sobre o modelo já destilado costuma render ganhos extras em acerto e concisão.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Vantagem no grupo e objetivo GRPO por token',
          formulaLatex:
            '\\hat{A}_i = \\frac{r_i - \\mu_r}{\\sigma_r + \\epsilon}, \\qquad \\mathcal{J}_{\\text{GRPO}}(\\theta) = \\mathbb{E}\\!\\left[ \\frac{1}{G} \\sum_{i=1}^{G} \\frac{1}{|o_i|} \\sum_{t=1}^{|o_i|} \\Big( \\min\\!\\big(\\rho_{i,t} \\hat{A}_i, \\; \\text{clip}(\\rho_{i,t}, 1-\\varepsilon, 1+\\varepsilon)\\hat{A}_i\\big) - \\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}}) \\Big) \\right]',
          explanation:
            'O GRPO dispensa a rede Crítica padronizando as recompensas dentro de um grupo de $G$ respostas para o mesmo prompt. A mesma vantagem $\\hat{A}_i$ vale para todos os tokens $t = 1, \\dots, |o_i|$ da resposta $o_i$, enquanto a razão $\\rho_{i,t}$ e o recorte PPO atuam token a token para manter estabilidade em respostas longas.',
          symbolGlossary: [
            {
              symbol: 'G',
              meaning: 'Tamanho do grupo de respostas amostradas para o mesmo prompt',
              intuition: 'Grupos maiores reduzem o ruído da média empírica $\\mu_r$.',
            },
            {
              symbol: '\\hat{A}_i',
              meaning: 'Vantagem padronizada da $i$-ésima trajetória no grupo',
              intuition: 'Fica positiva para respostas acima da média do grupo e negativa para as piores.',
            },
            {
              symbol: '\\rho_{i,t} = \\frac{\\pi_\\theta(o_{i,t} \\mid q, o_{i,<t})}{\\pi_{\\text{old}}(o_{i,t} \\mid q, o_{i,<t})}',
              meaning: 'Razão de amostragem por importância por token',
              intuition: 'Mede quanto a política nova mudou a chance do token $t$ frente à política que gerou a amostra.',
            },
            {
              symbol: '\\varepsilon',
              meaning: 'Largura da faixa de recorte (*clipping*, ex.: $0{,}2$)',
              intuition: 'Trava o tamanho do passo em cada token para evitar colapso durante o treino.',
            },
          ],
          workedExample: {
            title: 'Um passo de GRPO por token com 4 respostas',
            steps: [
              'Numa questão de matemática, geramos $G = 4$ soluções cujos verificadores devolvem recompensas binárias $r = [1, \\; 0, \\; 1, \\; 0]$ (duas certas e duas erradas).',
              'Calculamos média e desvio-padrão do grupo: $\\mu_r = \\frac{1+0+1+0}{4} = 0{,}5$ e $\\sigma_r = \\sqrt{\\frac{0{,}25 + 0{,}25 + 0{,}25 + 0{,}25}{4}} = 0{,}5$.',
              'As vantagens relativas $\\hat{A}_i = (r_i - 0{,}5) / 0{,}5$ resultam em $\\hat{A} = [+1{,}0, \\; -1{,}0, \\; +1{,}0, \\; -1{,}0]$.',
              'Pegue as razões no token $t$ das 4 trajetórias: $\\rho_{\\cdot,t} = [1{,}10, \\; 0{,}90, \\; 1{,}35, \\; 0{,}70]$ com recorte $[1 - \\varepsilon, 1 + \\varepsilon] = [0{,}80, \\; 1{,}20]$.',
              'Na trajetória 1 ($\\hat{A}_1 = +1, \\rho_{1,t} = 1{,}10$), o valor fica dentro da faixa $\\implies +1{,}10$. Na trajetória 2 ($\\hat{A}_2 = -1, \\rho_{2,t} = 0{,}90$), também fica dentro $\\implies -0{,}90$.',
              'Na trajetória 3 ($\\hat{A}_3 = +1, \\rho_{3,t} = 1{,}35$), $\\min(1{,}35, \\; 1{,}20) = +1{,}20$ trava a subida exagerada. Na trajetória 4 ($\\hat{A}_4 = -1, \\rho_{4,t} = 0{,}70$), comparamos $\\rho_{4,t} \\hat{A}_4 = -0{,}70$ com o recortado $0{,}80(-1) = -0{,}80 \\implies \\min(-0{,}70, -0{,}80) = -0{,}80$, zerando o gradiente para não derrubar demais a probabilidade.',
              'A média do objetivo recortado (*surrogate*) nesse token dá $\\frac{1{,}10 - 0{,}90 + 1{,}20 - 0{,}80}{4} = 0{,}1500$. Subtraindo $\\beta \\cdot \\text{KL}$, chegamos ao objetivo, que o GRPO acumula sobre todos os tokens $t = 1, \\dots, |o_i|$ de cada resposta.',
            ],
            conclusion:
              'Sem rede Crítica, o GRPO reforçou os tokens das respostas certas, rebaixou os das erradas e travou o passo nos casos $3$ e $4$ que saíram da faixa $[0{,}8, 1{,}2]$.',
          },
        },
        codeExample: {
          title: 'Objetivo GRPO por token e escalas em tempo de teste',
          language: 'python',
          description:
            'O script calcula vantagens de grupo e surrogate recortado do GRPO por token e simula, com desempate aleatório justo, como subir o orçamento K eleva a acurácia de cerca de 45% para 88% em Self-Consistency e para quase 100% com verificador Best-of-K.',
          code: `import numpy as np

np.random.seed(42)

def grpo_objective(rewards, token_ratios, eps=0.2, beta=0.04, kl_vals=None):
    mu = np.mean(rewards)
    std = np.std(rewards)
    adv = (rewards - mu) / (std + 1e-8)
    unclipped = token_ratios * adv
    clipped = np.clip(token_ratios, 1.0 - eps, 1.0 + eps) * adv
    surr = np.minimum(unclipped, clipped)
    kl = np.zeros_like(surr) if kl_vals is None else kl_vals
    return adv, surr, float(np.mean(surr - beta * kl))

rewards = np.array([1.0, 0.0, 1.0, 0.0])
token_ratios = np.array([1.10, 0.90, 1.35, 0.70])
adv, surr, obj = grpo_objective(rewards, token_ratios, eps=0.2, beta=0.04, kl_vals=np.array([0.05] * 4))
print(f"GRPO Vantagens do grupo : {np.round(adv, 3).tolist()}")
print(f"GRPO Surrogate clipped  : {np.round(surr, 3).tolist()}")
print(f"Objetivo medio (com KL) : {obj:.4f}")

# Test-Time Compute: resposta correta (id=0, p=0.45) vs 4 erros distintos (p=0.1375 cada)
probs_ans = np.array([0.45, 0.1375, 0.1375, 0.1375, 0.1375])
n_problems = 10_000
for K in [1, 5, 16]:
    samples = np.random.choice(5, size=(n_problems, K), p=probs_ans)
    best_of_k = np.mean(np.any(samples == 0, axis=1))
    # Self-Consistency com desempate aleatorio justo (evita vies do argmax para o indice 0)
    counts = np.stack([(samples == c).sum(axis=1) for c in range(5)], axis=1)
    tie_breaker = np.random.uniform(0.0, 0.5, size=counts.shape)
    maj_vote = np.mean(np.argmax(counts + tie_breaker, axis=1) == 0)
    print(f"K={K:2d} amostras | Self-Consistency: {maj_vote*100:5.1f}% | Best-of-K (verificador): {best_of_k*100:5.1f}%")`,
          expectedOutput: `GRPO Vantagens do grupo : [1.0, -1.0, 1.0, -1.0]
GRPO Surrogate clipped  : [1.1, -0.9, 1.2, -0.8]
Objetivo medio (com KL) : 0.1480
K= 1 amostras | Self-Consistency:  45.8% | Best-of-K (verificador):  45.8%
K= 5 amostras | Self-Consistency:  63.4% | Best-of-K (verificador):  95.0%
K=16 amostras | Self-Consistency:  88.0% | Best-of-K (verificador): 100.0%`,
        },
        commonPitfalls: [
          {
            myth: 'O texto da cadeia de pensamento sempre descreve de forma fiel o cálculo interno usado pela rede.',
            reality:
              'Modelos podem gerar racionalizações posteriores (*unfaithful CoT*) que soam lógicas mas escondem atalhos do prompt. Em tarefas críticas, vale checar passos com ferramentas externas como Python ou compilador.',
          },
          {
            myth: 'Usar verificadores objetivos no RLVR elimina qualquer chance de Reward Hacking.',
            reality:
              'Verificadores reduzem muito esse risco frente a juízes neurais, mas não zeram o problema. Agentes de código podem editar testes, decorar saídas de casos públicos ou explorar falhas no parser.',
          },
          {
            myth: 'Aplicar RL puro direto num modelo pequeno sempre supera destilar traços de um professor maior.',
            reality:
              'Os experimentos do DeepSeek-R1 (2025) apontaram o contrário: destilar cadeias verificadas de um modelo grande via SFT rendeu resultados bem maiores em AIME do que rodar RLVR puro direto no mesmo modelo base de 32B (Qwen-32B).',
          },
        ],
        miniQuiz: [
          {
            question: 'Como o GRPO poupa quase metade da memória do treino de RL comparado ao PPO padrão?',
            options: [
              'Dispensa a rede Crítica ($V_\\psi$) usando média e desvio-padrão de $G$ amostras do prompt.',
              'Congela todas as camadas de atenção da rede e ajusta apenas a projeção final de vocabulário.',
              'Substitui o recorte da razão de política $\\rho_{i,t}$ por um passo supervisionado sem termo KL.',
              'Amostra apenas $G = 1$ resposta por prompt e evita guardar trajetórias completas na memória.',
            ],
            correctIndex: 0,
            explanation:
              'No PPO, a rede Crítica $V_\\psi$ costuma ter o mesmo tamanho do LLM principal. O GRPO troca essa rede inteira pela padronização relativa das recompensas dentro de um grupo de $G$ respostas.',
          },
          {
            question:
              'O que acontece com as vantagens $\\hat{A}_i$ no GRPO se todas as $G = 8$ tentativas para um prompt fácil acertarem ($r_i = 1$)?',
            options: [
              'Todas ficam com $\\hat{A}_i = +1$, reforçando ainda mais o formato da resposta certa no modelo.',
              'Todas ficam com $\\hat{A}_i = 0$ (pois $r_i - \\mu_r = 0$), sem gerar sinal de vantagem no prompt.',
              'A função objetivo explode para infinito por causa da divisão por desvio-padrão zero no denominador.',
              'O algoritmo sobe a temperatura de amostragem sozinho até aparecer pelo menos uma solução errada.',
            ],
            correctIndex: 1,
            explanation:
              'Quando todas as recompensas do grupo são iguais, $r_i - \\mu_r = 0$ e o $+\\epsilon$ evita divisão por zero. Sem contraste entre acertos e erros, o gradiente da vantagem é zero.',
          },
          {
            question: 'Por que gerar tokens intermediários de pensamento aumenta o poder computacional efetivo de um Transformer?',
            options: [
              'Porque cada token extra de rascunho aumenta temporariamente a contagem de parâmetros $N$ da rede.',
              'Porque os tokens de pensamento desligam a máscara causal e liberam atenção bidirecional inteira.',
              'Porque os passos intermediários pulam as camadas SwiGLU e reduzem a atenção para tempo linear.',
              'Porque cada token volta como entrada, trocando profundidade fixa $L$ por computação sequencial.',
            ],
            correctIndex: 3,
            explanation:
              'Um único forward pass tem profundidade serial fixa ($L$ camadas). Realimentar tokens de rascunho permite encadear passos sequenciais proporcionais ao tamanho da cadeia.',
          },
        ],
        references: [
          {
            title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models (Wei et al., 2022)',
            url: 'https://arxiv.org/abs/2201.11903',
            kind: 'paper',
          },
          {
            title: 'DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models — GRPO (Shao et al., 2024)',
            url: 'https://arxiv.org/abs/2402.03300',
            kind: 'paper',
          },
          {
            title: 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning (DeepSeek-AI, 2025)',
            url: 'https://arxiv.org/abs/2501.12948',
            kind: 'paper',
          },
          {
            title: 'Understanding R1-Zero-Like Training: A Critical Perspective (Liu et al., 2025)',
            url: 'https://arxiv.org/abs/2503.20783',
            kind: 'paper',
          },
        ],
      },
    ],
  },
];
