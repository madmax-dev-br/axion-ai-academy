import type { Week } from '../types/course';

export const weeks7to9: Week[] = [
  // =========================================================================
  // SEMANA 7 — ARQUITETURA TRANSFORMER EM PROFUNDIDADE
  // =========================================================================
  {
    id: 7,
    slug: 'arquitetura-transformer-llms',
    phase: 'LLMs & Transformers',
    title: 'Arquitetura Transformer em Profundidade',
    subtitle:
      'Do produto escalar da atenção aos blocos modernos de fronteira: RoPE, Pre-RMSNorm, SwiGLU, GQA, Mixture of Experts e State Space Models (Mamba).',
    estimatedHours: '9–11 horas',
    difficulty: 'Avançado',
    accent: 'indigo',
    mathPrereq:
      'Álgebra Linear (multiplicação matricial, produto interno e rotações ortogonais), Probabilidade (variância e Softmax) e Cálculo Multivariável.',
    learningGoals: [
      'Derivar e implementar Scaled Dot-Product Attention e Multi-Head Attention do zero, explicando estatisticamente o fator 1/sqrt(d_k).',
      'Compreender a geometria da codificação posicional (Sinusoidal vs. RoPE) e o papel da máscara causal em modelos auto-regressivos.',
      'Dominar os componentes estruturais de LLMs modernos: Pre-RMSNorm, SwiGLU, Grouped-Query Attention (GQA) e roteamento esparso em Mixture of Experts (MoE).',
      'Comparar a complexidade quadrática da atenção com arquiteturas de tempo linear baseadas em espaços de estados seletivos (SSMs / Mamba).',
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
        title: 'Self-Attention & Multi-Head Attention: Q, K, V e por que dividir por √d_k',
        tagline:
          'Como o produto escalar escalado substituiu a recorrência sequencial e permitiu que cada token consulte toda a sequência em paralelo.',
        durationMin: 55,
        intuition: {
          hook: 'Na frase "O troféu não coube na mala porque **ele** era grande demais", como uma rede neural descobre instantaneamente que "ele" aponta para "troféu" e não para "mala"?',
          analogyTitle: 'A Biblioteca Inteligente com Busca Suave',
          analogyBody:
            'Imagine entrar em uma biblioteca enorme segurando uma ficha de busca — sua **Query ($Q$)** ("estou procurando um substantivo masculino que não coube em algo"). Na lombada de cada livro (cada token da frase) existe uma etiqueta de índice — a **Key ($K$)** ("sou sujeito masculino: troféu", "sou recipiente feminino: mala"). Você compara sua ficha com todas as lombadas ao mesmo tempo: quanto mais compatíveis $Q$ e $K$, maior a nota de afinidade. Em vez de pegar apenas um livro, o Softmax transforma essas notas em porcentagens e você mistura o conteúdo real das páginas — os **Values ($V$)** — na proporção exata da relevância. Já a **Multi-Head Attention** é enviar 8 especialistas simultâneos para a mesma biblioteca: um rastreia concordância de gênero, outro resolve pronomes, outro liga sujeito ao verbo e outro mede o tom emocional.',
          keyTakeaways: [
            'Self-Attention conecta quaisquer dois tokens da sequência em caminho de comprimento $O(1)$, eliminando o gargalo sequencial das RNNs.',
            'Dividir $QK^\\top$ por $\\sqrt{d_k}$ mantém a variância dos logits em $O(1)$, evitando a saturação do Softmax e o desaparecimento de gradientes.',
            'Multi-Head Attention projeta o mesmo estado em $h$ subespaços menores ($d_k = d_{\\text{model}} / h$), capturando relações distintas em paralelo com o mesmo custo total de parâmetros.',
            'Sem codificação posicional externa, a camada de atenção pura é equivariante a permutações: embaralhar a entrada apenas embaralha a saída na mesma ordem.',
          ],
        },
        sections: [
          {
            title: '1. Do Gargalo Recorrente ao Grafo Completo de Dependências',
            body: `Antes do artigo *Attention Is All You Need* (Vaswani et al., 2017), arquiteturas como RNNs, LSTMs e GRUs processavam sequências **um token por vez**, comprimindo todo o histórico passado em um único vetor de estado oculto $h_t$. Esse design impunha dois gargalos estruturais severos:

- **Gargalo de memória e gradiente:** conectar o token $1$ ao token $T$ exigia atravessar $T$ multiplicações sequenciais, fazendo gradientes explodirem ou desaparecerem a longas distâncias.
- **Impossibilidade de paralelizar no tempo:** para calcular $h_{500}$, a GPU precisava esperar $h_{499}$ terminar, deixando milhares de núcleos de cálculo ociosos durante o pré-treinamento.

A **Self-Attention** derruba essas duas barreiras de uma só vez. Dada uma matriz de entrada $X \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$ contendo $T$ tokens, cada token interage diretamente com todos os outros em uma única multiplicação matricial densa (\`GEMM\`), altamente otimizada nos Tensor Cores das GPUs. O preço dessa conectividade global é o custo computacional e de memória quadrático no comprimento da sequência: $O(T^2 d_{\\text{model}})$ em operações e $O(T^2)$ para armazenar a matriz de atenção explícita.`,
            callout: {
              type: 'tip',
              title: 'Caminho de comprimento O(1) vs. O(T)',
              content:
                'Em uma LSTM, o sinal entre duas palavras separadas por 1.000 tokens percorre 1.000 passos recorrentes. Na Self-Attention, a distância máxima entre quaisquer dois tokens da janela de contexto é sempre **1 único salto**.',
            },
          },
          {
            title: '2. Projeções Q, K, V e a Derivação Estatística do Fator 1/√d_k',
            body: `A partir das representações $X \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$, três projeções lineares aprendidas geram papéis distintos para cada token:

$$Q = X W_Q, \\qquad K = X W_K, \\qquad V = X W_V$$

com $W_Q, W_K \\in \\mathbb{R}^{d_{\\text{model}} \\times d_k}$ e $W_V \\in \\mathbb{R}^{d_{\\text{model}} \\times d_v}$. O produto escalar $s_{ij} = q_i \\cdot k_j = \\sum_{r=1}^{d_k} q_{ir} k_{jr}$ mede o alinhamento geométrico entre a consulta do token $i$ e a chave do token $j$.

Mas por que **precisamos** dividir esse produto por $\\sqrt{d_k}$ antes do Softmax? Suponha que as componentes de $q$ e $k$ sejam variáveis aleatórias independentes com média $0$ e variância $1$. Então:

$$\\mathbb{E}[q \\cdot k] = \\sum_{r=1}^{d_k} \\mathbb{E}[q_r]\\mathbb{E}[k_r] = 0, \\qquad \\text{Var}(q \\cdot k) = \\sum_{r=1}^{d_k} \\text{Var}(q_r)\\text{Var}(k_r) = d_k$$

Logo, o desvio-padrão do produto escalar cresce como $\\sqrt{d_k}$. Em modelos modernos com $d_k = 128$, os logits flutuam facilmente em torno de $\\pm 20$. Quando um vetor com diferenças grandes entra no Softmax, a exponencial concentra quase $100\\%$ da massa no maior elemento (comportamento próximo de \`one-hot\`). Nessa região saturada, a matriz Jacobiana do Softmax $J = \\text{diag}(p) - p p^\\top$ fica quase identicamente nula, **matando os gradientes** durante o backpropagation. Ao dividir por $\\sqrt{d_k}$, restauramos $\\text{Var}\\!\\left(\\frac{q \\cdot k}{\\sqrt{d_k}}\\right) = \\frac{d_k}{d_k} = 1$, independentemente da dimensão da cabeça!`,
            callout: {
              type: 'math',
              title: 'Regra de ouro da variância unitária',
              content:
                'Se $z = c \\cdot u$, então $\\text{Var}(z) = c^2 \\text{Var}(u)$. Para cancelar um fator $d_k$ na variância, multiplicamos o logit por $c = 1/\\sqrt{d_k}$, pois $(1/\\sqrt{d_k})^2 \\cdot d_k = 1$.',
            },
          },
          {
            title: '3. Multi-Head Attention (MHA): Subespaços Especializados em Paralelo',
            body: `Uma única cabeça de atenção calcula apenas **uma** distribuição média de pesos por token. Se o token "quebrou" precisar olhar simultaneamente para o sujeito ("o gato"), para o objeto ("o vaso") e para o marcador temporal ("ontem"), uma média única dilui os três sinais no mesmo vetor.

A **Multi-Head Attention** resolve isso particionando o espaço $d_{\\text{model}}$ em $h$ cabeças independentes de dimensão $d_k = d_v = d_{\\text{model}} / h$:

- Cada cabeça $m \\in \\{1, \\dots, h\\}$ possui projeções próprias $W_Q^{(m)}, W_K^{(m)}, W_V^{(m)} \\in \\mathbb{R}^{d_{\\text{model}} \\times d_k}$ e calcula sua própria atenção em paralelo.
- As $h$ saídas de dimensão $d_v$ são concatenadas de volta em $\\mathbb{R}^{T \\times d_{\\text{model}}}$.
- Uma projeção final $W_O \\in \\mathbb{R}^{d_{\\text{model}} \\times d_{\\text{model}}}$ mistura linearmente as descobertas de todas as cabeças.

Observe um fato elegante de contabilidade de parâmetros: como $h \\cdot d_k = d_{\\text{model}}$, a soma de parâmetros das projeções $W_Q, W_K, W_V, W_O$ é sempre $4 d_{\\text{model}}^2$, **independentemente** do número de cabeças $h$! Na prática, empilhamos todas as projeções $Q, K, V$ em tensores grandes e fazemos um simples \`reshape\` + \`transpose\` para executar as $h$ cabeças em um único *batched GEMM* na GPU.`,
            callout: {
              type: 'fun',
              title: 'O que cabeças reais aprendem? Induction Heads!',
              content:
                'Estudos de interpretabilidade mecanicista descobriram as famosas **Induction Heads**: pares de cabeças em camadas consecutivas que detectam o padrão `[A][B] ... [A]` e copiam `[B]` como próxima previsão. Elas são o motor central do *In-Context Learning* (aprendizado few-shot no prompt)!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Scaled Dot-Product Attention & Multi-Head Attention',
          formulaLatex:
            '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V, \\qquad \\text{MHA}(X) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h) W_O',
          explanation:
            'Cada linha $i$ de $Q K^\\top / \\sqrt{d_k}$ contém as notas de afinidade normalizadas pela variância entre o token $i$ e todas as chaves $K$. O Softmax aplicado linha a linha converte essas notas em pesos convexos que somam $1$, produzindo uma combinação ponderada das linhas de $V$. Na MHA, $h$ cabeças executam essa operação em subespaços distintos e depois são reunidas via $W_O$.',
          symbolGlossary: [
            {
              symbol: 'Q \\in \\mathbb{R}^{T \\times d_k}',
              meaning: 'Matriz de Queries (consultas)',
              intuition: 'O que cada token está procurando no restante da sequência.',
            },
            {
              symbol: 'K \\in \\mathbb{R}^{T \\times d_k}',
              meaning: 'Matriz de Keys (chaves)',
              intuition: 'O rótulo de busca que cada token expõe para ser encontrado.',
            },
            {
              symbol: 'V \\in \\mathbb{R}^{T \\times d_v}',
              meaning: 'Matriz de Values (valores)',
              intuition: 'A informação semântica real que o token entrega quando recebe atenção.',
            },
            {
              symbol: '\\sqrt{d_k}',
              meaning: 'Raiz quadrada da dimensão das chaves',
              intuition: 'Fator de escala que mantém a variância dos produtos escalares em $1$.',
            },
            {
              symbol: 'W_O \\in \\mathbb{R}^{(h d_v) \\times d_{\\text{model}}}',
              meaning: 'Matriz de projeção de saída',
              intuition: 'Funde os insights independentes de todas as $h$ cabeças em um vetor coeso.',
            },
          ],
          workedExample: {
            title: 'Cálculo manual de Self-Attention para 2 tokens com d_k = 4',
            steps: [
              'Considere $T = 2$ tokens com $d_k = 4$ (logo $\\sqrt{d_k} = 2$) e $d_v = 2$: $Q = \\begin{pmatrix} 2 & 0 & 2 & 0 \\\\ 0 & 2 & 0 & 2 \\end{pmatrix}$, $K = \\begin{pmatrix} 1 & 0 & 1 & 0 \\\\ 0 & 1 & 0 & 1 \\end{pmatrix}$ e $V = \\begin{pmatrix} 10 & 0 \\\\ 0 & 20 \\end{pmatrix}$.',
              'Passo 1 — Produto escalar bruto $S = Q K^\\top$: para o token 1, $q_1 \\cdot k_1 = 2(1) + 0 + 2(1) + 0 = 4$ e $q_1 \\cdot k_2 = 0$. Por simetria, $S = \\begin{pmatrix} 4 & 0 \\\\ 0 & 4 \\end{pmatrix}$.',
              'Passo 2 — Escalonamento por $\\sqrt{d_k} = 2$: $S_{\\text{esc}} = S / 2 = \\begin{pmatrix} 2 & 0 \\\\ 0 & 2 \\end{pmatrix}$. Note que sem a divisão, $e^4 \\approx 54{,}6$ já produziria $98{,}2\\%$ de concentração; após escalar, $e^2 \\approx 7{,}3891$.',
              'Passo 3 — Softmax por linha: na linha 1, $w_{11} = \\frac{e^2}{e^2 + e^0} = \\frac{7{,}3891}{8{,}3891} \\approx 0{,}8808$ e $w_{12} = \\frac{1}{8{,}3891} \\approx 0{,}1192$. Logo $W \\approx \\begin{pmatrix} 0{,}8808 & 0{,}1192 \\\\ 0{,}1192 & 0{,}8808 \\end{pmatrix}$.',
              'Passo 4 — Combinação ponderada $O = W V$: o token 1 recebe $0{,}8808 \\cdot [10, 0] + 0{,}1192 \\cdot [0, 20] = [8{,}8080, \\; 2{,}3841]$ e o token 2 recebe $[1{,}1920, \\; 17{,}6159]$.',
            ],
            conclusion:
              'Cada token absorve majoritariamente o valor de sua chave mais alinhada (88,08%), mas mantém 11,92% de mistura contextual com o vizinho — exatamente o suficiente para gradientes saudáveis fluírem entre ambos.',
          },
        },
        codeExample: {
          title: 'Scaled Dot-Product Attention, Saturação do Softmax e Multi-Head Attention em NumPy',
          language: 'python',
          description:
            'Implementação do zero em NumPy comparando a entropia do Softmax com e sem 1/sqrt(d_k) para d_k = 128, seguida de uma camada Multi-Head Attention completa.',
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
            myth: 'Os pesos de atenção são sempre uma explicação causal fiel do porquê o modelo gerou certa resposta.',
            reality:
              'A atenção apenas roteia informações entre camadas; conexões residuais, camadas FFN/MLP e a própria magnitude dos vetores $V$ (e não só os pesos $W$) alteram fortemente o resultado final. Atenção é pista útil, não prova causal isolada.',
          },
          {
            myth: 'Aumentar o número de cabeças $h$ mantendo $d_{\\text{model}}$ fixo multiplica o total de parâmetros do modelo.',
            reality:
              'Como $d_k = d_{\\text{model}} / h$, as matrizes empilhadas $W_Q, W_K, W_V, W_O$ continuam com dimensão $d_{\\text{model}} \\times d_{\\text{model}}$ cada — sempre $4 d_{\\text{model}}^2$ parâmetros no bloco de atenção, variando apenas a granularidade dos subespaços.',
          },
          {
            myth: 'Self-Attention entende automaticamente a ordem cronológica das palavras porque lê da esquerda para a direita.',
            reality:
              'O produto escalar $QK^\\top$ trata os tokens como um conjunto não ordenado. Sem codificação posicional ou máscara causal, "cachorro morde homem" e "homem morde cachorro" produzem exatamente os mesmos vetores (apenas permutados).',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a principal razão matemática para dividir o produto escalar $QK^\\top$ por $\\sqrt{d_k}$ antes de aplicar o Softmax?',
            options: [
              'Reduzir a complexidade assintótica de $O(T^2)$ para $O(T \\log T)$.',
              'Impedir que a variância dos logits cresça proporcionalmente a $d_k$, evitando saturação do Softmax e gradientes próximos de zero.',
              'Forçar que os pesos de atenção sejam sempre estritamente positivos e somem $d_k$.',
              'Garantir que o token $i$ não consiga atender a tokens futuros $j > i$.',
            ],
            correctIndex: 1,
            explanation:
              'Com componentes independentes de variância $1$, a soma de $d_k$ termos tem variância $d_k$. Dividir por $\\sqrt{d_k}$ devolve a variância para $1$, mantendo o Softmax fora das regiões saturadas onde seus gradientes desaparecem.',
          },
          {
            question:
              'Um bloco Multi-Head Attention tem $d_{\\text{model}} = 512$. Se mudarmos de $h = 8$ cabeças ($d_k = 64$) para $h = 16$ cabeças ($d_k = 32$), o que acontece com o total de parâmetros em $W_Q, W_K, W_V, W_O$?',
            options: [
              'Dobra, pois agora há o dobro de matrizes de atenção.',
              'Cai pela metade, porque $d_k$ foi reduzido pela metade.',
              'Permanece exatamente o mesmo ($4 \\times 512^2 = 1.048.576$ parâmetros).',
              'Quadruplica devido à concatenação antes de $W_O$.',
            ],
            correctIndex: 2,
            explanation:
              'Como cada cabeça tem projeções de tamanho $d_{\\text{model}} \\times (d_{\\text{model}}/h)$, somar as $h$ cabeças resulta sempre em $d_{\\text{model}}^2$ parâmetros para cada uma das matrizes $W_Q, W_K, W_V$ e $W_O$.',
          },
          {
            question:
              'O que acontece se aplicarmos uma camada pura de Self-Attention (sem codificação posicional nem máscara causal) a uma frase cujos tokens foram embaralhados por uma permutação $P$?',
            options: [
              'A saída colapsa para o vetor nulo porque o Softmax diverge.',
              'A saída é idêntica à saída original, porém embaralhada pela mesma permutação $P$ (equivariância a permutações).',
              'A camada ainda preserva a ordem original graças à multiplicação por $W_O$.',
              'Atenção só funciona quando $T$ é potência de $2$.',
            ],
            correctIndex: 1,
            explanation:
              'Sem sinais de posição ou máscara triangular, a operação $P X$ produz $(P Q)(P K)^\\top = P(Q K^\\top)P^\\top$, fazendo a saída virar $P \\cdot \\text{Attn}(X)$. Por isso codificações posicionais como RoPE são indispensáveis.',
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
        title: 'Codificação Posicional: Sinusoidal, RoPE (Rotary Embeddings) e Máscara Causal',
        tagline:
          'Como injetar noção de ordem, distância relativa e a flecha do tempo dentro de um mecanismo naturalmente sem ordem.',
        durationMin: 55,
        intuition: {
          hook: 'Se o Transformer enxerga a frase como um conjunto sem ordem, como o Llama 3 ou o DeepSeek conseguem saber exatamente que um parêntese aberto há 32.000 tokens ainda espera fechamento?',
          analogyTitle: 'Ponteiros de Relógio em Velocidades Diferentes (RoPE)',
          analogyBody:
            'Pense em anexar a cada token um painel com vários ponteiros de relógio girando em frequências distintas: um ponteiro ultrarrápido gira $60^\\circ$ por palavra (excelente para perceber vizinhos imediatos), um ponteiro médio gira $5^\\circ$ por palavra (estrutura da oração) e um ponteiro lentíssimo gira $0{,}1^\\circ$ por palavra (distância entre capítulos). No **RoPE**, em vez de somar um carimbo fixo ao significado da palavra, **giramos** os vetores $Q$ e $K$ pelo ângulo correspondente à posição do token. Ao calcular o produto escalar entre dois tokens, a hora absoluta na parede some — o resultado depende **apenas do ângulo entre os ponteiros**, ou seja, da distância relativa $m - n$ entre eles!',
          keyTakeaways: [
            'Codificações sinusoidais somam ondas de múltiplas frequências aos embeddings de entrada, mas misturam conteúdo com posição absoluta e extrapolam mal além do contexto de treino.',
            'RoPE aplica rotações 2D ortogonais diretamente sobre $Q$ e $K$ em cada camada, garantindo que $\\langle R_m q, R_n k \\rangle$ dependa apenas do deslocamento relativo $m - n$ sem distorcer normas.',
            'Ajustar a frequência base $\\theta$ do RoPE (como YaRN e NTK-aware scaling) permite expandir janelas de contexto de 4k para 128k+ tokens sem retreinar do zero.',
            'A máscara causal adiciona $-\\infty$ ao triângulo superior **antes** do Softmax, impedindo vazamento do futuro durante o treino paralelo com Teacher Forcing.',
          ],
        },
        sections: [
          {
            title: '1. Da Equivariância a Permutações à Codificação Sinusoidal Clássica',
            body: `No Transformer original de 2017, Vaswani et al. quebraram a simetria de permutação somando um vetor posicional fixo $PE_{pos} \\in \\mathbb{R}^{d_{\\text{model}}}$ ao embedding do token na entrada da rede:

$$PE_{(pos, 2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i / d_{\\text{model}}}}\\right), \\qquad PE_{(pos, 2i+1)} = \\cos\\!\\left(\\frac{pos}{10000^{2i / d_{\\text{model}}}}\\right)$$

A intuição era genial: como um contador binário contínuo, as primeiras dimensões oscilam rápido (alta frequência, distinguindo tokens adjacentes) enquanto as últimas oscilam devagar (baixa frequência, marcando macro-regiões). Além disso, pela trigonometria de soma de ângulos, $PE_{pos + \\Delta}$ pode ser escrito como uma transformação linear fixa de $PE_{pos}$.

Contudo, essa abordagem **aditiva e absoluta** apresenta duas limitações sérias em LLMs de longo contexto:
- O sinal de posição é somado uma única vez na camada $0$ e precisa competir com a semântica do token ao longo de dezenas de camadas residuais.
- Quando o modelo encontra posições $pos$ muito maiores do que as vistas no pré-treinamento (ex.: treinou em 4k e testa em 32k), as fases entram em regiões nunca observadas e a perplexidade explode.`,
            callout: {
              type: 'tip',
              title: 'Por que posição relativa importa mais que absoluta?',
              content:
                'Na língua natural, a relação entre um adjetivo e seu substantivo depende de estarem a $1$ ou $2$ tokens de distância — pouco importa se a frase apareceu na posição $12$ ou na posição $12.012$ do documento!',
            },
          },
          {
            title: '2. RoPE (Rotary Position Embedding): Rotações 2D e Extensão de Contexto',
            body: `Proposto por Su et al. (*RoFormer*, 2021) e hoje padrão absoluto em Llama, Qwen, DeepSeek, Mistral e Gemma, o **RoPE** troca a *adição* na entrada por uma **rotação multiplicativa** aplicada exclusivamente a $Q$ e $K$ dentro de cada camada de atenção (nunca em $V$!).

Agrupamos as $d_k$ coordenadas de cada cabeça em $d_k/2$ pares bidimensionais $(x_{2i}, x_{2i+1})$ — equivalentemente, números complexos $z_i = x_{2i} + \\mathrm{i}\\, x_{2i+1}$. Para um token na posição $m$, rotacionamos o $i$-ésimo par pelo ângulo $m \\theta_i$, onde as frequências formam uma progressão geométrica:

$$\\theta_i = b^{-2i / d_k}, \\qquad i \\in \\{0, 1, \\dots, d_k/2 - 1\\}$$

Na forma complexa, multiplicar por $e^{\\mathrm{i} m \\theta_i}$ preserva a norma euclidiana ($\\|R_m q\\| = \\|q\\|$) e faz o produto interno entre a query na posição $m$ e a key na posição $n$ obedecer à identidade fundamental:

$$\\text{Re}\\!\\left[ (q_i e^{\\mathrm{i} m \\theta_i}) \\overline{(k_i e^{\\mathrm{i} n \\theta_i})} \\right] = \\text{Re}\\!\\left[ q_i \\bar{k}_i e^{\\mathrm{i} (m - n) \\theta_i} \\right]$$

O índice absoluto desaparece! Apenas a diferença relativa $m - n$ sobrevive. E para estender o contexto de 8k para 128k tokens (como fez o Llama 3.1 aumentando a base $b$ de $10.000$ para $500.000$ e aplicando escalonamento suave tipo **YaRN**), basta desacelerar as frequências baixas para que os ponteiros lentos não completem voltas ambíguas em documentos extensos.`,
            callout: {
              type: 'math',
              title: 'Ortogonalidade preserva a estabilidade numérica',
              content:
                'Como toda matriz de rotação 2D satisfaz $R_m^\\top R_m = I$ e $R_m^\\top R_n = R_{n-m}$, o RoPE não infla nem encolhe as ativações e exige custo de computação $O(T d_k)$ — desprezível frente ao $O(T^2 d_k)$ da atenção.',
            },
          },
          {
            title: '3. Máscara Causal: Garantindo a Flecha do Tempo no Treino Paralelo',
            body: `Modelos *decoder-only* (GPT, Claude, Llama, DeepSeek) aprendem a prever o próximo token $P(x_t \\mid x_1, \\dots, x_{t-1})$. Durante o treinamento, entregamos a sequência inteira $(x_1, \\dots, x_T)$ de uma vez à GPU para calcular todas as $T$ perdas em paralelo (*Teacher Forcing*).

Mas há um perigo imediato: se o token na posição $t$ puder consultar as chaves e valores de $t+1$, o modelo simplesmente "cola" a resposta do futuro e atinge perda zero sem aprender linguagem alguma! Para impedir isso, aplicamos uma **máscara causal triangular superior** $M \\in \\mathbb{R}^{T \\times T}$ diretamente nos logits **antes** do Softmax:

$$M_{ij} = \\begin{cases} 0 & \\text{se } j \\le i \\\\ -\\infty & \\text{se } j > i \\end{cases}, \\qquad W = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}} + M\\right)$$

Como $\\exp(-\\infty) = 0$, todas as entradas acima da diagonal principal zeram exatamente, e o denominador do Softmax na linha $i$ soma apenas sobre o passado permitido $j \\in \\{1, \\dots, i\\}$, garantindo uma distribuição de probabilidade válida que soma $1$.`,
            callout: {
              type: 'warning',
              title: 'Erro clássico de implementação: mascarar depois do Softmax!',
              content:
                'Se você zerar o triângulo superior *depois* do Softmax, dois desastres acontecem: (1) o denominador já usou os logits do futuro, vazando informação pelo gradiente; e (2) as linhas deixam de somar $1$. Sempre adicione $-\\infty$ (ou um valor muito negativo como \`-1e9\`) nos logits antes do Softmax!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Rotação em Blocos 2D do RoPE e Invariância ao Deslocamento Relativo',
          formulaLatex:
            '\\langle R_{\\Theta, m} q, \\; R_{\\Theta, n} k \\rangle = q^\\top R_{\\Theta, n - m} k, \\qquad R_m^{(i)} = \\begin{pmatrix} \\cos(m\\theta_i) & -\\sin(m\\theta_i) \\\\ \\sin(m\\theta_i) & \\cos(m\\theta_i) \\end{pmatrix}',
          explanation:
            'A matriz bloco-diagonal $R_{\\Theta, m}$ aplica uma rotação ortogonal de ângulo $m \\theta_i$ em cada par consecutivo de dimensões de $q$ e $k$. Pela identidade trigonométrica das matrizes de rotação $R_m^\\top R_n = R_{n-m}$, o score de atenção entre o token $m$ e o token $n$ codifica naturalmente a distância relativa $m - n$.',
          symbolGlossary: [
            {
              symbol: 'R_{\\Theta, m}',
              meaning: 'Matriz bloco-diagonal de rotação na posição $m$',
              intuition: 'Gira cada par 2D do vetor pelo ângulo proporcional à posição $m$.',
            },
            {
              symbol: '\\theta_i = b^{-2i / d_k}',
              meaning: 'Velocidade angular do $i$-ésimo plano 2D',
              intuition: 'Frequências rápidas medem distância curta; frequências lentas medem distância longa.',
            },
            {
              symbol: 'm - n',
              meaning: 'Deslocamento relativo entre Query e Key',
              intuition: 'Quantos tokens separam quem pergunta ($m$) de quem responde ($n$).',
            },
            {
              symbol: 'M_{ij}',
              meaning: 'Máscara causal aditiva',
              intuition: 'Barreira $-\\infty$ que bloqueia qualquer atenção a posições futuras ($j > i$).',
            },
          ],
          workedExample: {
            title: 'Verificando na mão que RoPE depende apenas de m - n',
            steps: [
              'Considere um único par 2D ($d_k = 2$) com frequência $\\theta_0 = \\frac{\\pi}{6}$ ($30^\\circ$ por token) e vetores idênticos $q = [1, 0]^\\top$, $k = [1, 0]^\\top$.',
              'Caso A — Posições $m = 3$ e $n = 1$ (distância relativa $m - n = 2$): rotacionamos $q$ por $3 \\times 30^\\circ = 90^\\circ \\implies R_3 q = [\\cos 90^\\circ, \\sin 90^\\circ]^\\top = [0, 1]^\\top$.',
              'Rotacionamos $k$ por $1 \\times 30^\\circ = 30^\\circ \\implies R_1 k = [\\cos 30^\\circ, \\sin 30^\\circ]^\\top = [\\frac{\\sqrt{3}}{2}, \\frac{1}{2}]^\\top \\approx [0{,}8660, 0{,}5000]^\\top$.',
              'Produto escalar no Caso A: $(R_3 q) \\cdot (R_1 k) = 0 \\cdot 0{,}8660 + 1 \\cdot 0{,}5000 = 0{,}5000 = \\cos(60^\\circ) = \\cos((3 - 1) \\cdot 30^\\circ)$.',
              'Caso B — Deslocamos ambos para $m = 10$ e $n = 8$ (mesma distância $m - n = 2$): $R_{10} q = [\\cos 300^\\circ, \\sin 300^\\circ]^\\top = [0{,}5, -0{,}8660]^\\top$ e $R_8 k = [\\cos 240^\\circ, \\sin 240^\\circ]^\\top = [-0{,}5, -0{,}8660]^\\top$. O produto escalar é $(0{,}5)(-0{,}5) + (-0{,}8660)(-0{,}8660) = -0{,}25 + 0{,}75 = 0{,}5000$!',
            ],
            conclusion:
              'Mesmo movendo os tokens do início da frase ($3, 1$) para outra região ($10, 8$), o produto escalar após RoPE permanece rigorosamente igual a $0{,}5000$ porque a distância relativa $m - n = 2$ foi mantida.',
          },
        },
        codeExample: {
          title: 'RoPE (Invariância Relativa) e Atenção com Máscara Causal em NumPy',
          language: 'python',
          description:
            'Implementação vetorizada de apply_rope comprovando erro numérico da ordem de 1e-16 entre posições deslocadas, seguida da construção correta da máscara causal.',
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
print(f"Erro relativo       = {abs(dot_a - dot_b):.2e}")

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
Erro relativo       = 4.44e-16
Matriz de atencao causal (triangulo superior zerado):
[[1.    0.    0.    0.   ]
 [0.561 0.439 0.    0.   ]
 [0.061 0.068 0.87  0.   ]
 [0.046 0.844 0.101 0.009]]`,
        },
        commonPitfalls: [
          {
            myth: 'RoPE é somado ao embedding de entrada da rede exatamente como a codificação sinusoidal de 2017.',
            reality:
              'RoPE não é somado e não entra na camada de embedding: é uma rotação multiplicativa aplicada exclusivamente aos vetores $Q$ e $K$ dentro de cada camada de atenção. O vetor $V$ não é rotacionado.',
          },
          {
            myth: 'Para estender a janela de contexto de 8k para 128k tokens em um LLM com RoPE, é preciso pré-treinar o modelo inteiro do zero.',
            reality:
              'Aumentando a base de frequências $b$ (ou aplicando interpolação por bandas de frequência como YaRN) e fazendo um pós-treino curto em documentos longos (menos de 1% dos tokens originais), o modelo adapta rapidamente suas cabeças de atenção.',
          },
          {
            myth: 'A máscara causal impede o modelo de ser treinado em paralelo na GPU.',
            reality:
              'Pelo contrário! A máscara causal existe justamente para **permitir** o treino paralelo de todas as $T$ posições ao mesmo tempo sem vazamento de dados futuros. Apenas a *inferência* é sequencial token a token.',
          },
        ],
        miniQuiz: [
          {
            question: 'Sobre quais vetores o RoPE (Rotary Position Embedding) é aplicado dentro de um bloco Transformer?',
            options: [
              'Apenas nos embeddings de entrada antes da primeira camada.',
              'Em $Q$, $K$ e $V$ igualmente em todas as camadas.',
              'Apenas em $Q$ e $K$ dentro de cada camada de atenção, deixando $V$ intacto.',
              'Apenas na projeção final de vocabulário (LM Head).',
            ],
            correctIndex: 2,
            explanation:
              'RoPE rotaciona apenas $Q$ e $K$ para que seu produto interno $\\langle R_m q, R_n k \\rangle$ capture o deslocamento relativo $m - n$; rotacionar $V$ corromperia o conteúdo semântico que será somado na conexão residual.',
          },
          {
            question:
              'Ao implementar atenção causal, por que somamos $-\\infty$ às posições $j > i$ nos logits **antes** do Softmax em vez de multiplicar a matriz de atenção por $0$ **depois** do Softmax?',
            options: [
              'Porque multiplicar por zero depois do Softmax gera erro de divisão por zero.',
              'Porque antes do Softmax $\\exp(-\\infty) = 0$ remove o futuro tanto dos pesos quanto do denominador de normalização, garantindo soma $1$ e zero vazamento de gradiente.',
              'Porque o Softmax não aceita números negativos na entrada.',
              'Não há diferença matemática; é apenas uma convenção de desempenho em CUDA.',
            ],
            correctIndex: 1,
            explanation:
              'Se o Softmax for calculado antes da máscara, os logits futuros entram na soma do denominador $\\sum_j e^{s_{ij}}$, contaminando probabilidades e gradientes das posições passadas.',
          },
          {
            question:
              'Em um LLM com RoPE, qual é a relação entre $\\langle R_{50} q, R_{42} k \\rangle$ e $\\langle R_{1008} q, R_{1000} k \\rangle$ para os mesmos vetores $q$ e $k$?',
            options: [
              'O segundo é sempre menor devido ao decaimento exponencial da posição absoluta.',
              'São matematicamente idênticos, pois ambos compartilham a mesma distância relativa $m - n = 8$.',
              'O segundo é aproximadamente $20\\times$ maior porque a posição cresceu $20\\times$.',
              'Só são iguais se $q$ e $k$ forem ortogonais.',
            ],
            correctIndex: 1,
            explanation:
              'Pela ortogonalidade das rotações 2D, $(R_m q)^\\top (R_n k) = q^\\top R_{n-m} k$. Como $50 - 42 = 1008 - 1000 = 8$, os dois produtos escalares são exatamente iguais.',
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
        title: 'Anatomia de um LLM Moderno: Pre-RMSNorm, SwiGLU, GQA, MoE e SSMs/Mamba',
        tagline:
          'Por que nenhum LLM de fronteira hoje usa o Transformer cru de 2017 — e como cada peça moderna resolve um gargalo real de estabilidade, VRAM ou latência.',
        durationMin: 60,
        intuition: {
          hook: 'Se compararmos o Transformer de 2017 com o Llama 3, Qwen 2.5 ou DeepSeek-V3, quase todas as peças internas foram trocadas. O que exatamente mudou e por quê?',
          analogyTitle: 'A Equipe de Cirurgia Especializada em Fórmula 1',
          analogyBody:
            'O Transformer original era um mecânico generalista fazendo tudo em sequência. Um LLM moderno funciona como uma equipe de elite: o **Pre-RMSNorm** cria uma via expressa limpa para os gradientes atravessarem 100 camadas sem engarrafamento; o **SwiGLU** atua como uma válvula inteligente que filtra quais atributos semânticos merecem passar; o **GQA** faz grupos de consultas compartilharem as mesmas plantas técnicas (Keys/Values), cortando drasticamente o peso da memória; o **MoE (Mixture of Experts)** encaminha cada palavra apenas para os 2 médicos especialistas necessários em vez de acionar o hospital inteiro; e os **SSMs/Mamba** mantêm um bloco de anotações compacto e seletivo em tempo linear $O(T)$, sem precisar reler toda a biblioteca a cada nova palavra.',
          keyTakeaways: [
            'Pre-RMSNorm estabiliza redes muito profundas sem exigir warmups frágeis e elimina o cálculo de média da LayerNorm, acelerando a normalização.',
            'SwiGLU usa um portão multiplicativo suave ($\\text{SiLU}(xW_{\\text{gate}}) \\odot xW_{\\text{up}}$) e ajusta $d_{\\text{ff}} \\approx \\frac{8}{3}d_{\\text{model}}$ para preservar o orçamento de parâmetros.',
            'GQA reduz em $4\\times$ a $8\\times$ o tamanho do KV Cache compartilhando cabeças de Key/Value entre grupos de Queries, enquanto MoE separa capacidade total de parâmetros (VRAM) de custo por token (FLOPs ativos).',
            'Mamba (Selective SSM) atinge complexidade linear $O(T)$ tornando as matrizes de transição dependentes da entrada, inspirando modelos híbridos SSM + Attention.',
          ],
        },
        sections: [
          {
            title: '1. Estabilidade e Expressividade do Bloco: Pre-RMSNorm e SwiGLU',
            body: `No Transformer clássico de 2017, a normalização ficava *depois* da soma residual (**Post-LN**): $x_{l+1} = \\text{LN}(x_l + F(x_l))$. Em pilhas profundas (80+ camadas), os gradientes nas camadas próximas à saída amplificavam de forma instável, exigindo ajustes delicados de *learning rate warmup*. LLMs modernos migraram universalmente para **Pre-Norm** com **RMSNorm** (*Root Mean Square Layer Normalization*):

$$x_{l+1} = x_l + F\\big(\\text{RMSNorm}(x_l)\\big), \\qquad \\text{RMSNorm}(x) = \\frac{x}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^d x_i^2 + \\epsilon}} \\odot \\gamma$$

A RMSNorm remove a subtração da média e o viés aditivo da LayerNorm — mostrando empiricamente que a invariância a **reescala** (e não a translação) é o que realmente estabiliza o treinamento, economizando ~10–15% de tempo na operação de normalização.

Já na subcamada Feed-Forward (onde mora a maior parte do conhecimento factual do modelo), a dupla \`Linear -> ReLU -> Linear\` deu lugar ao **SwiGLU** (Shazeer, 2020):

$$\\text{SwiGLU}(x) = \\big(\\text{SiLU}(x W_{\\text{gate}}) \\odot (x W_{\\text{up}})\\big) W_{\\text{down}}, \\qquad \\text{SiLU}(u) = \\frac{u}{1 + e^{-u}}$$

Como o SwiGLU emprega **três** matrizes em vez de duas, os arquitetos reduzem a largura intermediária de $4 d_{\\text{model}}$ para $\\approx \\frac{8}{3} d_{\\text{model}}$ (arredondado para múltiplos de 256 na GPU — ex.: no Llama 3 8B, $d_{\\text{model}} = 4096$ e $d_{\\text{ff}} = 14336$), mantendo o total de parâmetros equivalente com qualidade consistentemente superior.`,
            callout: {
              type: 'tip',
              title: 'Por que a via residual limpa no Pre-Norm é tão poderosa?',
              content:
                'No Pre-RMSNorm, a saída final é literalmente $x_0 + \\sum_{l=1}^L F_l(\\text{RMSNorm}(x_{l-1}))$. No backpropagation, o gradiente flui em linha reta da perda até a primeira camada através do termo identidade $I$, eliminando gargalos de profundidade.',
            },
          },
          {
            title: '2. GQA (Grouped-Query Attention) e MoE (Mixture of Experts)',
            body: `Na inferência de LLMs longos, o maior inimigo não é o número de multiplicações — é a memória ocupada pelo **KV Cache** (os vetores $K$ e $V$ salvos de todos os tokens anteriores). A **Grouped-Query Attention (GQA)** resolve esse gargalo situando-se entre os dois extremos:

- **MHA (Multi-Head Attention):** $H_{kv} = H_q$ (cada cabeça de query tem sua própria chave e valor — máximo consumo de KV Cache).
- **MQA (Multi-Query Attention):** $H_{kv} = 1$ (todas as queries compartilham um único par K/V — ultra econômico, mas pode degradar qualidade em escala).
- **GQA:** $H_q$ cabeças de query são divididas em $G = H_{kv}$ grupos compartilhados. No Llama 3 70B ($H_q = 64, H_{kv} = 8$), o KV Cache encolhe **$8\\times$** com qualidade praticamente indistinguível de MHA! (Modelos como o DeepSeek-V3 vão além com **MLA — Multi-Head Latent Attention**, comprimindo K e V em um vetor latente de baixo posto.)

Para escalar a capacidade de conhecimento sem explodir o custo computacional por token, arquiteturas de fronteira substituem a FFN densa por **Sparse Mixture of Experts (MoE)**: em vez de um único bloco gigante, temos $N$ redes especialistas $E_1, \\dots, E_N$ e um **Roteador** linear leve $g(x) = x W_r$. Para cada token, ativamos apenas os **Top-$k$** especialistas ($k \\ll N$):

- **Mixtral 8×7B:** $46{,}7\\text{B}$ parâmetros totais, mas apenas $2$ de $8$ especialistas ativos por token ($\\approx 12{,}9\\text{B}$ parâmetros ativos).
- **DeepSeek-V3:** $671\\text{B}$ parâmetros totais em 256 especialistas roteados + 1 compartilhado, ativando apenas **$37\\text{B}$** parâmetros por token!

Para impedir o **colapso de roteamento** (quando o roteador envia 95% dos tokens para o mesmo especialista), usa-se uma perda auxiliar de balanceamento de carga (*auxiliary load-balancing loss*) ou viés dinâmico sem perda auxiliar (*auxiliary-loss-free balancing*).`,
            callout: {
              type: 'math',
              title: 'Regra vital de engenharia para MoE: VRAM ≠ FLOPs',
              content:
                'Um MoE como o DeepSeek-V3 gasta FLOPs de um modelo denso de ~37B (inferência rápida!), mas exige **VRAM para todos os 671B parâmetros**, porque nunca sabemos de antemão qual especialista o próximo token irá acionar.',
            },
          },
          {
            title: '3. Além do Quadrático: State Space Models (SSMs) e Mamba',
            body: `Mesmo com GQA, a atenção ainda cresce em $O(T^2)$ durante o processamento do prompt e exige um KV Cache que cresce linearmente com $T$ na geração. Modelos de **Espaço de Estados (SSMs)** propõem um retorno inteligente à recorrência — porém paralelizável em GPU durante o treino e de **memória constante $O(1)$** por passo na inferência!

A recorrência discreta clássica mantém um estado latente $h_t \\in \\mathbb{R}^{N}$ atualizado a cada token $x_t$:

$$h_t = \\bar{A}_t h_{t-1} + \\bar{B}_t x_t, \\qquad y_t = C_t h_t$$

O salto revolucionário do **Mamba (S6)** (Gu & Dao, 2023) e do **Mamba-2 (SSD)** foi tornar o passo de discretização $\\Delta_t$ e as matrizes $B_t, C_t$ **funções da própria entrada $x_t$** (*seletividade*). Intuitivamente:
- Quando surge um token irrelevante (preenchimento ou ruído), $\\Delta_t$ fica pequeno $\\implies \\bar{A}_t \\approx I$, ignorando a entrada e preservando a memória atual $h_{t-1}$.
- Quando surge uma informação crucial (uma variável ou definição), $\\Delta_t$ cresce $\\implies$ o modelo sobrescreve/armazena $x_t$ no estado.

Apesar de processar sequências de 1 milhão de tokens em tempo linear $O(T)$ com estado fixo, SSMs puros sofrem em tarefas de **cópia literal exata** e busca *needle-in-a-haystack* (porque comprimem tudo em um vetor de tamanho finito). Por isso, a fronteira atual combina o melhor dos dois mundos em **arquiteturas híbridas** (como Jamba, Zamba e Nemotron-H), intercalando blocos Mamba econômicos com algumas camadas de Atenção para recuperação cirúrgica.`,
            callout: {
              type: 'warning',
              title: 'O trade-off fundamental da teoria da informação',
              content:
                'Memória de tamanho fixo (RNN/Mamba) implica compressão com perdas — ótima para fluência e contexto gigantesco, mas limitada para lembrar um número de série aleatório citado 50 mil tokens atrás. A Atenção resolve isso justamente porque guarda cada token no KV Cache.',
            },
          },
        ],
        mathDeepDive: {
          title: 'RMSNorm e Roteamento Esparso Top-k em Mixture of Experts (MoE)',
          formulaLatex:
            '\\text{RMSNorm}(x) = \\frac{x}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^d x_i^2 + \\epsilon}} \\odot \\gamma, \\qquad \\text{MoE}(x) = \\sum_{e \\in \\text{TopK}(x W_r)} \\tilde{p}_e(x) \\, E_e(x)',
          explanation:
            'A RMSNorm normaliza o vetor apenas pela sua raiz da média quadrática (RMS) e aplica um ganho aprendível $\\gamma$. No MoE esparso, o roteador $x W_r$ seleciona apenas os $k$ especialistas com maiores logits, renormaliza suas probabilidades via Softmax restrito ao conjunto Top-$k$ ($\\tilde{p}_e$) e calcula a combinação ponderada apenas dessas $k$ redes FFN.',
          symbolGlossary: [
            {
              symbol: '\\gamma \\in \\mathbb{R}^d',
              meaning: 'Vetor de ganho aprendível da RMSNorm',
              intuition: 'Permite à rede restaurar a escala ideal de cada canal após a normalização.',
            },
            {
              symbol: 'W_r \\in \\mathbb{R}^{d \\times N}',
              meaning: 'Matriz do roteador (gating network)',
              intuition: 'Atribui uma nota de afinidade do token atual para cada um dos $N$ especialistas.',
            },
            {
              symbol: '\\tilde{p}_e(x)',
              meaning: 'Peso normalizado do especialista $e$ no Top-$k$',
              intuition: 'Confiança relativa atribuída a cada especialista selecionado (somam $1$).',
            },
            {
              symbol: 'E_e(x)',
              meaning: 'Saída da $e$-ésima rede FFN especialista (geralmente SwiGLU)',
              intuition: 'Processamento especializado que só é executado se $e$ estiver no Top-$k$.',
            },
          ],
          workedExample: {
            title: 'RMSNorm e roteamento Top-2 MoE resolvidos passo a passo',
            steps: [
              'Parte A (RMSNorm): dado $x = [3, -4, 0, 0]$ com $d = 4$, $\\gamma = [1, 1, 1, 1]$ e $\\epsilon \\approx 0$. Calculamos a média quadrática: $\\frac{3^2 + (-4)^2 + 0 + 0}{4} = \\frac{9 + 16}{4} = 6{,}25$.',
              'A raiz quadrada é $\\text{RMS}(x) = \\sqrt{6{,}25} = 2{,}5$. Dividindo cada elemento por $2{,}5$, obtemos $\\text{RMSNorm}(x) = [1{,}2, \\; -1{,}6, \\; 0, \\; 0]$. Confira: a nova média quadrática é $(1{,}44 + 2{,}56)/4 = 1{,}0$!',
              'Parte B (MoE Top-2 de 4 especialistas): suponha que o roteador gerou logits $g(x) = [2{,}0, \\; 1{,}0, \\; -1{,}0, \\; 0{,}0]$. Selecionamos os Top-2 índices: $e = 1$ (logit $2{,}0$) e $e = 2$ (logit $1{,}0$). Os especialistas $3$ e $4$ nem são executados!',
              'Aplicamos Softmax apenas nos logits selecionados $[2{,}0, 1{,}0]$: $\\tilde{p}_1 = \\frac{e^2}{e^2 + e^1} = \\frac{1}{1 + e^{-1}} \\approx 0{,}7311$ e $\\tilde{p}_2 = 1 - 0{,}7311 = 0{,}2689$.',
              'Se $E_1(x) = [2, 0]$ e $E_2(x) = [0, 4]$, a saída final do MoE é $0{,}7311 \\cdot [2, 0] + 0{,}2689 \\cdot [0, 4] = [1{,}4621, \\; 1{,}0758]$.',
            ],
            conclusion:
              'A RMSNorm estabilizou a escala do vetor em 2 operações aritméticas simples (sem precisar subtrair a média), e o roteamento Top-2 economizou 50% do cálculo FFN combinando apenas os dois especialistas mais compatíveis.',
          },
        },
        codeExample: {
          title: 'Bloco Moderno: RMSNorm, SwiGLU, Sparse MoE Top-2 e Economia de GQA',
          language: 'python',
          description:
            'Implementação enxuta em NumPy dos quatro pilares arquiteturais de LLMs modernos (RMSNorm, SwiGLU, MoE Top-2 e cálculo de redução de KV Cache com GQA).',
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
            myth: 'Um modelo MoE de 671B com 37B parâmetros ativos cabe em uma GPU que comporta modelos densos de 37B.',
            reality:
              'Falso! Todos os 671B pesos precisam estar carregados em memória (VRAM ou cluster multi-GPU) porque cada token do batch pode rotear para especialistas diferentes. O MoE reduz os **FLOPs** por token, não o espaço de armazenamento dos pesos.',
          },
          {
            myth: 'RMSNorm é apenas outro nome para LayerNorm.',
            reality:
              'LayerNorm subtrai a média $\\mu$ e divide pelo desvio-padrão $\\sigma$; RMSNorm pula completamente o cálculo e a subtração da média, dividindo apenas pela norma quadrática média $\\text{RMS}(x)$. É mais simples, mais rápida e igualmente eficaz em LLMs.',
          },
          {
            myth: 'SSMs como Mamba já aposentaram completamente a Self-Attention em todas as tarefas.',
            reality:
              'SSMs brilham em eficiência linear $O(T)$, mas sofrem para recuperar fatos literais arbitrários de contextos muito longos devido ao estado de dimensão fixa. Por isso os modelos de ponta atuais adotam designs **híbridos** (Mamba + Attention).',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em um LLM com 64 cabeças de Query ($H_q = 64$), trocar Multi-Head Attention ($H_{kv} = 64$) por Grouped-Query Attention com $H_{kv} = 8$ altera o tamanho do KV Cache por qual fator?',
            options: [
              'Reduz o KV Cache em $8\\times$, pois 8 cabeças de query compartilham cada cabeça de Key/Value.',
              'Aumenta o KV Cache em $8\\times$ devido ao agrupamento.',
              'Não altera o KV Cache, apenas reduz os pesos da camada SwiGLU.',
              'Reduz o KV Cache em $64\\times$, equivalente a MQA.',
            ],
            correctIndex: 0,
            explanation:
              'O KV Cache armazena apenas os tensores $K$ e $V$ das $H_{kv}$ cabeças. Reduzir $H_{kv}$ de $64$ para $8$ encolhe diretamente a memória e a largura de banda de leitura do KV Cache por um fator exato de $64/8 = 8\\times$.',
          },
          {
            question: 'Por que um bloco MoE precisa de balanceamento de carga (*load balancing*) no roteador durante o treinamento?',
            options: [
              'Para garantir que todos os especialistas recebam os mesmos pesos iniciais.',
              'Para evitar o colapso de roteamento, em que poucos especialistas monopolizam quase todos os tokens e o restante fica subtreinado (e gera gargalos de comunicação entre GPUs).',
              'Para impedir que a máscara causal vaze tokens futuros.',
              'Porque o Softmax não funciona com mais de 8 especialistas sem perda auxiliar.',
            ],
            correctIndex: 1,
            explanation:
              'Sem incentivo de equilíbrio, ocorre um efeito "rico fica mais rico": os especialistas escolhidos no início melhoram mais rápido e passam a ser selecionados sempre, desperdiçando a capacidade e a paralelização dos demais.',
          },
          {
            question:
              'Qual inovação chave diferenciou o Mamba (S6) dos State Space Models lineares anteriores (como S4)?',
            options: [
              'Substituir a recorrência por uma matriz de atenção $T \\times T$.',
              'Tornar os parâmetros $\\Delta_t, B_t, C_t$ dependentes da entrada $x_t$ (mecanismo seletivo), permitindo decidir dinamicamente o que reter ou esquecer no estado.',
              'Usar quantização INT4 nativa durante o forward pass.',
              'Eliminar completamente a necessidade de embeddings de tokens.',
            ],
            correctIndex: 1,
            explanation:
              'SSMs clássicos eram invariantes no tempo (LTI), tratando todos os tokens com a mesma dinâmica fixa. Tornar $\\Delta_t, B_t, C_t$ dependentes da entrada deu ao Mamba filtragem dependente de conteúdo em tempo linear $O(T)$.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // SEMANA 8 — PRÉ-TREINAMENTO, SCALING LAWS & INFERÊNCIA EM ESCALA
  // =========================================================================
  {
    id: 8,
    slug: 'pre-treino-scaling-inferencia',
    phase: 'LLMs & Transformers',
    title: 'Pré-Treinamento, Scaling Laws & Inferência em Escala',
    subtitle:
      'Como leis de escala governam trilhões de tokens, algoritmos de decodificação e a engenharia de sistemas (KV Cache, FlashAttention, vLLM e Quantização) que torna LLMs viáveis em produção.',
    estimatedHours: '9–11 horas',
    difficulty: 'Avançado',
    accent: 'cyan',
    mathPrereq:
      'Teoria da Informação (entropia cruzada e perplexidade), Leis de Potência, Otimização com Restrições e hierarquia de memória de GPUs (HBM vs. SRAM).',
    learningGoals: [
      'Formular o pré-treinamento auto-regressivo, interpretar Perplexidade e aplicar as Chinchilla Scaling Laws (incluindo o regime moderno Inference-Optimal).',
      'Dominar métodos de decodificação (Greedy, Beam Search, Temperature, Top-k, Top-p/Min-p) e provar por que Speculative Decoding acelera a geração sem alterar a distribuição alvo.',
      'Dimensionar o KV Cache com exatidão e analisar a diferença entre Prefill (compute-bound) e Decode (memory-bandwidth-bound).',
      'Explicar o tiling IO-aware do FlashAttention (Online Softmax), paginação virtual no PagedAttention (vLLM) e quantização em produção (FP8, INT8, INT4/AWQ/GPTQ).',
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
        title: 'Pré-Treinamento Auto-Regressivo, Chinchilla Scaling Laws e Curadoria de Dados',
        tagline:
          'Como prever a inteligência de um modelo antes mesmo de ligá-lo no cluster — e por que a qualidade dos dados decide a corrida.',
        durationMin: 55,
        intuition: {
          hook: 'Se você tiver um orçamento fixo de 5 milhões de reais em GPUs H100, é melhor treinar um modelo gigante de 280B parâmetros com poucos dados ou um modelo de 70B com $4\\times$ mais texto?',
          analogyTitle: 'Tamanho do Caderno vs. Quantidade de Livros Lidos',
          analogyBody:
            'Imagine ter exatamente 1.000 horas para estudar para o exame mais difícil do mundo. Se você passar 950 horas construindo um fichário gigantesco (muitos parâmetros $N$) e só tiver 50 horas para ler 10 livros (poucos tokens $D$), o fichário ficará quase vazio — modelo **subtreinado**. Se usar um post-it minúsculo e tentar resumir 10.000 livros, faltará espaço para reter nuance — modelo **saturado**. As **Chinchilla Scaling Laws** encontraram o equilíbrio matematicamente ótimo entre tamanho do cérebro ($N$) e horas de leitura ($D \\approx 20N$). Mas há uma reviravolta prática: hoje, como o modelo será consultado bilhões de vezes depois de pronto, laboratórios treinam modelos menores "além de Chinchilla" (até $1.800$ tokens por parâmetro!) para baratear drasticamente cada resposta em produção.',
          keyTakeaways: [
            'O pré-treinamento minimiza a entropia cruzada de previsão do próximo token; sua exponencial, a Perplexidade, mede o "fator de ramificação" efetivo do modelo.',
            'O custo de treino de um Transformer denso é bem aproximado por $C \\approx 6 N D$ FLOPs ($2ND$ no forward e $4ND$ no backward).',
            'Pela lei de Chinchilla, para orçamento fixo de treino, $N$ e $D$ devem crescer na mesma proporção ($D \\approx 20N$); porém, no regime *Inference-Optimal* (Llama 3 8B em 15T tokens), vale a pena "sobretreinar" modelos compactos.',
            'Deduplicação rigorosa, filtragem por classificadores de qualidade (ex.: FineWeb-Edu), boa mistura de código/matemática e *cooldown* em dados nobres superam volume bruto da web.',
          ],
        },
        sections: [
          {
            title: '1. Objetivo Auto-Regressivo, Entropia Cruzada e Perplexidade',
            body: `Todo LLM moderno começa com um único objetivo de aparência enganosamente simples: pela regra da cadeia da probabilidade, a probabilidade conjunta de qualquer texto $x = (x_1, \\dots, x_T)$ fatora-se exatamente como:

$$P_\\theta(x_1, \\dots, x_T) = \\prod_{t=1}^{T} P_\\theta(x_t \\mid x_1, \\dots, x_{t-1})$$

Treinamos os parâmetros $\\theta$ minimizando a **log-verossimilhança negativa média** (entropia cruzada sobre o vocabulário de tamanho $|V|$):

$$\\mathcal{L}(\\theta) = -\\frac{1}{T} \\sum_{t=1}^{T} \\log P_\\theta(x_t \\mid x_{<t}), \\qquad \\text{PPL} = \\exp\\big(\\mathcal{L}(\\theta)\\big)$$

A **Perplexidade (PPL)** tem uma interpretação cristalina: uma perplexidade de $8$ significa que, em média, a incerteza do modelo a cada palavra equivale a escolher aleatoriamente entre $8$ candidatos igualmente prováveis. Para prever com precisão o próximo token em código Python, provas matemáticas, artigos científicos e romances históricos, a rede é forçada a construir modelos internos de sintaxe, lógica causal, física cotidiana e conhecimento de mundo — pois **comprimir bem uma sequência exige compreendê-la**.`,
            callout: {
              type: 'fun',
              title: 'Inteligência como compressão (Bits por Byte)',
              content:
                'Pelo Teorema da Codificação de Shannon, a entropia cruzada em base $2$ mede exatamente quantos bits por token um compressor aritmético guiado pelo LLM gastaria. Como tokenizadores diferentes mudam o número de tokens por texto, pesquisadores usam **Bits-Per-Byte (BPB)** para comparar modelos de vocabulários distintos de forma justa.',
            },
          },
          {
            title: '2. De Kaplan a Chinchilla — e o Salto para o Regime Inference-Optimal',
            body: `Uma das descobertas mais impressionantes do Deep Learning é que a perda de teste de um LLM obedece a **leis de potência** suaves e previsíveis ao longo de muitas ordens de grandeza. Para um Transformer denso com $N$ parâmetros não-embedding treinado em $D$ tokens:

- **Forward pass:** cada parâmetro participa de 1 multiplicação e 1 adição por token $\\implies \\approx 2 N D$ FLOPs.
- **Backward pass:** computar gradientes em relação às ativações e aos pesos custa o dobro do forward $\\implies \\approx 4 N D$ FLOPs.
- **Total do treinamento:** $C \\approx 6 N D$ FLOPs (ignorando o termo de atenção quadrática quando $T \\ll 12 d_{\\text{model}}$).

Em 2020, Kaplan et al. (OpenAI) sugeriram escalar $N$ muito mais rápido que $D$ ($N \\propto C^{0{,}73}$), gerando modelos gigantes e subtreinados como Gopher (280B em 300B tokens). Em 2022, Hoffmann et al. (DeepMind, artigo **Chinchilla**) corrigiram o cronograma de *learning rate* e mostraram que $N$ e $D$ têm expoentes quase idênticos ($N_{\\text{opt}} \\propto C^{0{,}5}$, $D_{\\text{opt}} \\propto C^{0{,}5}$), exigindo aproximadamente **$D \\approx 20 N$ tokens por parâmetro** para minimizar a perda sob um orçamento fixo $C$. Assim, o Chinchilla 70B (1,4T tokens) superou o Gopher 280B usando o *mesmo* custo computacional!

Hoje, entretanto, vivemos a era **Inference-Optimal**: o Llama 3 8B foi treinado em **15 trilhões de tokens** ($\\approx 1.875$ tokens/parâmetro, quase $100\\times$ acima de Chinchilla!). Por quê? Porque o custo total de um modelo popular é $C_{\\text{treino}} + C_{\\text{inferência}}$. Gastar mais compute uma única vez no treino para tornar um modelo de 8B tão inteligente quanto um antigo de 70B economiza milhões de dólares servindo bilhões de requisições depois.`,
            callout: {
              type: 'math',
              title: 'O fator real de GPU: MFU (Model FLOPs Utilization)',
              content:
                'Uma GPU NVIDIA H100 SXM oferece ~989 TFLOP/s em BF16 denso no papel, mas comunicações de rede, sincronização e operações de memória reduzem a utilização efetiva (**MFU**) para cerca de $40\\%\\text{–}55\\%$. Sempre multiplique o pico teórico pela MFU ao estimar dias de treino!',
            },
          },
          {
            title: '3. Curadoria de Dados, Tokenização e Engenharia de Treinamento',
            body: `Na escala de trilhões de tokens, **dados melhores deslocam a curva inteira da lei de escala para baixo**. Um pipeline moderno de pré-treinamento envolve cinco decisões críticas:

- **Deduplicação e filtragem semântica:** remoção de duplicatas exatas e aproximadas (via *MinHash/LSH*), eliminação de lixo de SEO e seleção guiada por classificadores de qualidade educacional (como *FineWeb-Edu* e *DCLM*).
- **Mistura de domínios e Annealing (Cooldown):** incluir alta proporção de código-fonte e matemática impulsiona o raciocínio geral mesmo fora de programação; nos últimos 5–10% do treino, cai-se a taxa de aprendizado (cronograma *WSD — Warmup-Stable-Decay*) enquanto se injeta uma mistura ultra-curada de dados sintéticos e livros didáticos.
- **Tokenização (BPE):** vocabulários maiores (de 32k no Llama 2 para 128k no Llama 3 e 152k no Qwen 2.5) reduzem o número de tokens necessários para idiomas como o português e código-fonte (menor *fertilidade*), acelerando a inferência ao custo de uma matriz de embedding maior.
- **Paralelismo 3D:** distribuir modelos gigantes em milhares de GPUs combinando *Data Parallelism / FSDP* (sharding de pesos e otimizador), *Tensor Parallelism* (fatiamento de matrizes dentro do nó NVLink) e *Pipeline Parallelism* (camadas em nós diferentes).`,
            callout: {
              type: 'warning',
              title: 'Cuidado com multi-epoch excessivo e contaminação',
              content:
                'Repetir os mesmos dados mais de ~4 épocas degrada rapidamente o ganho marginal (Muennighoff et al., *Data-Constrained Scaling Laws*). Além disso, dados de benchmarks vazados no corpus inflam notas falsamente sem melhorar o desempenho real.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Superfície Paramétrica de Chinchilla e Orçamento Computacional',
          formulaLatex:
            'L(N, D) = E + \\frac{A}{N^\\alpha} + \\frac{B}{D^\\beta}, \\qquad C \\approx 6 N D \\implies N_{\\text{opt}} \\propto C^{\\frac{\\beta}{\\alpha + \\beta}}, \\quad D_{\\text{opt}} \\propto C^{\\frac{\\alpha}{\\alpha + \\beta}}',
          explanation:
            'A perda de entropia cruzada decompõe-se em três parcelas: a entropia irredutível da linguagem natural ($E$), o erro por capacidade finita do modelo ($A / N^\\alpha$) e o erro por dados finitos ($B / D^\\beta$). Minimizando $L(N, D)$ sujeito à restrição $6 N D = C$ por multiplicadores de Lagrange, obtemos os expoentes exatos de alocação ótima entre tamanho do modelo e volume de tokens.',
          symbolGlossary: [
            {
              symbol: 'N',
              meaning: 'Número de parâmetros do modelo (excluindo embeddings)',
              intuition: 'Capacidade representacional ("tamanho do cérebro").',
            },
            {
              symbol: 'D',
              meaning: 'Número total de tokens vistos no treinamento',
              intuition: 'Volume de experiência de leitura acumulado.',
            },
            {
              symbol: 'C \\approx 6ND',
              meaning: 'Orçamento computacional total em FLOPs',
              intuition: 'Custo energético e financeiro do pré-treinamento.',
            },
            {
              symbol: 'E',
              meaning: 'Entropia irredutível do texto natural',
              intuition: 'Piso teórico impossível de zerar — ninguém adivinha um nome próprio inédito com 100% de certeza.',
            },
            {
              symbol: '\\alpha, \\beta',
              meaning: 'Expoentes da lei de potência para $N$ e $D$',
              intuition: 'Como $\\alpha \\approx \\beta \\approx 0{,}35$, $N_{\\text{opt}}$ e $D_{\\text{opt}}$ crescem aproximadamente como $C^{0{,}5}$.',
            },
          ],
          workedExample: {
            title: 'Dimensionando o treino Chinchilla-ótimo de um modelo de 7B em 64× H100',
            steps: [
              'Considere um modelo denso com $N = 7 \\times 10^9$ parâmetros treinado na razão clássica de Chinchilla: $D = 20 N = 1{,}4 \\times 10^{11}$ tokens ($140\\text{B}$ tokens).',
              'Passo 1 — Custo computacional total: $C = 6 N D = 6 \\times (7 \\times 10^9) \\times (1{,}4 \\times 10^{11}) = 5{,}88 \\times 10^{21}$ FLOPs.',
              'Passo 2 — Vazão efetiva de um cluster com $64$ GPUs NVIDIA H100 ($989\\text{ TFLOP/s} = 9{,}89 \\times 10^{14}\\text{ FLOP/s}$ em BF16) operando a $45\\%$ de MFU: $F_{\\text{ef}} = 64 \\times 0{,}45 \\times 9{,}89 \\times 10^{14} \\approx 2{,}8483 \\times 10^{16}\\text{ FLOP/s}$.',
              'Passo 3 — Tempo de relógio (*wall-clock*): $t = \\frac{5{,}88 \\times 10^{21}}{2{,}8483 \\times 10^{16}} \\approx 206.437\\text{ s} \\approx 57{,}34\\text{ horas}$ (cerca de $2{,}39$ dias!).',
              'Passo 4 — Interpretação da Perplexidade: se a perda de validação cai de $\\mathcal{L}_1 = 2{,}3026$ para $\\mathcal{L}_2 = 1{,}6094$, a perplexidade cai pela metade: de $\\exp(2{,}3026) = 10{,}0$ para $\\exp(1{,}6094) = 5{,}0$ candidatos equiprováveis por token.',
            ],
            conclusion:
              'Com apenas três multiplicações ($6ND$, pico $\\times$ MFU e divisão), um engenheiro prevê com precisão o tempo de cluster, o orçamento em nuvem e a alocação ideal entre parâmetros e tokens antes de disparar o job.',
          },
        },
        codeExample: {
          title: 'Otimizador Numérico de Chinchilla Scaling Laws e Estimador de Cluster H100',
          language: 'python',
          description:
            'Usa a superfície paramétrica calibrada de Chinchilla para encontrar o par ótimo (N*, D*) em um orçamento fixo de 5.88e21 FLOPs e compara modelos subtreinados e sobretreinados.',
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
            myth: 'A proporção de 20 tokens por parâmetro de Chinchilla é sempre a melhor escolha para colocar um modelo em produção.',
            reality:
              'Chinchilla minimiza apenas o custo do **treinamento**. Quando um modelo servirá bilhões de chamadas de API ou rodará localmente em notebooks, treinar um modelo $4\\times$ menor com $10\\times$ mais dados (regime *inference-optimal*) reduz drasticamente o custo total de propriedade.',
          },
          {
            myth: 'Quanto mais terabytes brutos raspados da internet forem jogados no treino, melhor o LLM ficará.',
            reality:
              'Texto duplicado, páginas geradas por spam e HTML ruidoso desperdiçam FLOPs e induzem memorização literal. Filtrar agressivamente 10T tokens para 1T–2T de alta qualidade educacional e código produz modelos muito superiores.',
          },
          {
            myth: 'Se a perplexidade de validação é baixa, o modelo automaticamente segue instruções e não alucina.',
            reality:
              'Perplexidade mede quão bem o modelo prevê distribuições de texto do corpus de pré-treino. Seguir instruções com segurança, admitir ignorância e formatar respostas exige pós-treinamento (SFT, RLHF/DPO) — tema da Semana 9.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é o orçamento aproximado em FLOPs para pré-treinar um Transformer denso de $10\\text{B}$ parâmetros em $200\\text{B}$ tokens?',
            options: [
              '$2 \\times 10^{21}$ FLOPs.',
              '$6 \\times 10^{21}$ FLOPs.',
              '$1{,}2 \\times 10^{22}$ FLOPs.',
              '$2 \\times 10^{23}$ FLOPs.',
            ],
            correctIndex: 2,
            explanation:
              'Pela regra $C \\approx 6 N D$, temos $6 \\times (10^{10}) \\times (2 \\times 10^{11}) = 12 \\times 10^{21} = 1{,}2 \\times 10^{22}$ FLOPs.',
          },
          {
            question:
              'Por que famílias modernas como Llama 3 (8B em 15T tokens) e Qwen 2.5 treinam muito além da proporção Chinchilla de 20 tokens por parâmetro?',
            options: [
              'Porque a equação $C \\approx 6ND$ deixou de valer em GPUs H100.',
              'Para otimizar o custo de inferência em produção: um modelo menor treinado por muito mais tempo entrega qualidade alta com latência e VRAM muito menores para bilhões de usuários.',
              'Porque a lei de Chinchilla só se aplica a modelos com menos de 1B de parâmetros.',
              'Para aumentar propositalmente o overfitting no conjunto de validação.',
            ],
            correctIndex: 1,
            explanation:
              'O ponto ótimo de Chinchilla ignora o custo de inferência pós-treinamento. Investir mais compute uma vez no treino de um modelo compacto barateia cada token gerado em produção.',
          },
          {
            question:
              'Um modelo de linguagem atinge perda de entropia cruzada $\\mathcal{L} = \\ln(4) \\approx 1{,}3863$ nats em um texto de teste. Qual é sua Perplexidade?',
            options: [
              '$1{,}3863$',
              '$2{,}0$',
              '$4{,}0$',
              '$16{,}0$',
            ],
            correctIndex: 2,
            explanation:
              'Como $\\text{PPL} = \\exp(\\mathcal{L})$ quando a entropia cruzada usa logaritmo natural, $\\exp(\\ln 4) = 4{,}0$ — equivalente a escolher uniformemente entre 4 tokens plausíveis em média.',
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
        title: 'Decodificação e Amostragem: Greedy, Beam, Temperature, Top-k, Top-p e Speculative Decoding',
        tagline:
          'A arte de transformar 128 mil logits em linguagem fluente, controlada e até 3× mais rápida sem perder um único bit de fidelidade.',
        durationMin: 50,
        intuition: {
          hook: 'O LLM não devolve "a resposta" — ele devolve 128.000 probabilidades a cada token. Como escolher o próximo token sem cair em repetições robóticas nem em delírios desconexos?',
          analogyTitle: 'O Improviso de Jazz e a Auditoria do Maestro',
          analogyBody:
            'Pense no LLM como um pianista de jazz escolhendo a próxima nota entre 128 mil teclas. **Greedy** toca sempre a nota mais clichê (seguro, mas pode travar em loops). **Temperature** controla a ousadia do músico: perto de $0$, precisão cirúrgica; acima de $1$, improviso livre. **Top-p (Nucleus)** adapta dinamicamente o leque de notas válidas: quando a frase é "A capital do Brasil é...", só 1 opção cobre 90% da probabilidade; quando é "Era uma vez um...", o leque abre para dezenas de caminhos criativos. Já o **Speculative Decoding** coloca um aprendiz veloz (modelo pequeno) para rabiscar 5 compassos à frente enquanto o maestro (modelo gigante) audita os 5 compassos **em paralelo de uma só vez**, aceitando todos os corretos e corrigindo o primeiro erro — entregando exatamente a mesma música do maestro em metade do tempo!',
          keyTakeaways: [
            'Greedy é míope e sujeito a loops; Beam Search busca maior probabilidade global da sequência, mas favorece textos genéricos e repetitivos em diálogo aberto.',
            'Temperature reescala logits ($z_i / T$) antes do Softmax; Top-p (Nucleus) e Min-p truncam a cauda longa de tokens improváveis adaptando-se à entropia de cada contexto.',
            'Speculative Decoding explora o fato de que verificar $K$ tokens em paralelo na GPU custa quase o mesmo tempo que gerar $1$ token, atingindo ganhos de $2\\times\\text{–}3\\times$ na latência.',
            'Graças ao critério exato de amostragem por rejeição $\\min(1, p(x)/q(x))$ mais reamostragem residual, Speculative Decoding preserva **matematicamente** a distribuição exata do modelo grande $p$.',
          ],
        },
        sections: [
          {
            title: '1. Decodificação Determinística: Greedy Decoding e Beam Search',
            body: `A cada passo $t$, a camada final do LLM produz um vetor de logits $z \\in \\mathbb{R}^{|V|}$ sobre todo o vocabulário. A estratégia mais simples é o **Greedy Decoding**:

$$\\hat{y}_t = \\arg\\max_{v \\in V} P(v \\mid y_{<t})$$

Greedy é rápido e excelente para extração de fatos curtos ou JSON rígido, mas é **míope**: escolher o melhor token agora pode empurrar a frase para um beco sem saída de baixa probabilidade global, além de sofrer frequentemente com *degeneração* (loops infinitos de frases repetidas).

O **Beam Search** tenta corrigir essa miopia mantendo em paralelo os $B$ melhores caminhos parciais (*beams*), maximizando a log-probabilidade normalizada pelo comprimento:

$$\\text{Score}(y_{1:L}) = \\frac{1}{L^\\alpha} \\sum_{t=1}^{L} \\log P(y_t \\mid y_{<t})$$

Embora brilhe em tradução automática e reconhecimento de fala (onde existe uma tradução "canônica"), Holtzman et al. (*The Curious Case of Neural Text Degeneration*) demonstraram que textos humanos **não** vivem na região de máxima probabilidade — textos naturais têm picos de surpresa! Por isso, Beam Search em conversação aberta produz respostas insossas e repetitivas.`,
            callout: {
              type: 'warning',
              title: 'Por que chatbots modernos evitam Beam Search?',
              content:
                'Além de multiplicar o consumo de KV Cache por $B$, o Beam Search busca frases "seguras demais" e repetições de alta verossimilhança. Em assistentes de chat, amostragem estocástica controlada (Temperature + Top-p/Min-p) vence em naturalidade e diversidade.',
            },
          },
          {
            title: '2. Amostragem Estocástica: Temperature, Top-k, Top-p (Nucleus) e Min-p',
            body: `Para gerar texto natural sem cair na "cauda longa" (onde milhares de tokens absurdos somam $5\\%$ de massa coletiva e podem descarrilar a resposta), aplicamos um pipeline em etapas sobre os logits $z$:

1. **Temperature ($T > 0$):** divide os logits por $T$ antes do Softmax, $p_i(T) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}$. Quando $T \\to 0^+$, a distribuição colapsa no \`argmax\` (Greedy); em $T = 1$, preserva a calibração original; para $T > 1$, achata picos e aumenta a entropia.
2. **Top-k:** mantém apenas os $k$ tokens mais prováveis (ex.: $k = 40$). O defeito é ser rígido: se apenas 2 tokens fazem sentido, $k = 40$ deixa entrar 38 absurdos; se 100 palavras são boas, $k = 40$ corta criatividade válida.
3. **Top-p (Nucleus Sampling):** seleciona o **menor** conjunto $V^{(p)}$ cuja soma acumulada atinge $p$ (ex.: $p = 0{,}90$). Quando o modelo tem certeza, o núcleo encolhe para 1–2 tokens; quando há ambiguidade criativa, o núcleo expande automaticamente!
4. **Min-p (moderno):** descarta qualquer token cuja probabilidade seja menor que $p_{\\text{base}} \\cdot p_{\\max}$ (ex.: $0{,}05 \\cdot p_{\\max}$), mantendo coerência notável mesmo em temperaturas mais altas ($T = 1{,}2\\text{–}1{,}5$).`,
            callout: {
              type: 'tip',
              title: 'Ordem importa no pipeline de amostragem',
              content:
                'A sequência padrão em motores como vLLM e llama.cpp é: penalidades de repetição $\\to$ Temperature ($z/T$) $\\to$ Softmax $\\to$ truncamento (Top-k / Top-p / Min-p) $\\to$ renormalização para soma $1$ $\\to$ sorteio multinomial.',
            },
          },
          {
            title: '3. Speculative Decoding: 2–3× Mais Rápido Sem Perda de Qualidade',
            body: `Como veremos na Lição 8.3, gerar 1 token na fase de *decode* é limitado pela largura de banda da memória da GPU — os Tensor Cores ficam quase ociosos esperando os pesos chegarem da HBM. Consequência surpreendente: passar **$K = 5$ tokens de uma vez** pelo modelo gigante $p$ leva praticamente o **mesmo tempo** que passar $1$ único token!

O **Speculative Decoding** (Leviathan et al.; Chen et al., 2023) transforma esse fato físico em velocidade pura usando um modelo rascunho (*draft*) muito menor $q$ (ex.: um 1B ou cabeças *EAGLE/Medusa* para acelerar um 70B):

- O modelo rápido $q$ gera $K$ tokens candidatos $(x_1, \\dots, x_K)$ em sequência curtíssima.
- O modelo alvo $p$ avalia todos os $K$ tokens em **um único forward pass paralelo**.
- Percorremos $i = 1, \\dots, K$ aceitando $x_i$ com probabilidade $\\min\\!\\left(1, \\frac{p(x_i)}{q(x_i)}\\right)$. Se todos forem aceitos, ainda ganhamos um $(K+1)$-ésimo token grátis do último logit de $p$!
- No primeiro token rejeitado, descartamos o restante do rascunho e sorteamos o substituto da **distribuição residual** $p_{\\text{res}}(x) \\propto \\max(0, p(x) - q(x))$.

O resultado é mágico: a probabilidade marginal final de qualquer token $x$ sair do algoritmo é **rigorosamente igual a $p(x)$** — zero degradação de qualidade, com aceleração típica de $2\\times$ a $3{,}5\\times$ em código, resumos e RAG (onde muitos tokens são previsíveis)!`,
            callout: {
              type: 'math',
              title: 'Prova em 3 linhas de que Speculative Decoding é 100% exato',
              content:
                'Para qualquer token $x$: (1) se $q(x) \\le p(x)$, ele é sempre aceito quando proposto ($q(x) \\cdot 1$) e ainda recebe massa $p(x) - q(x)$ via distribuição residual em rejeições, somando $q(x) + (p(x) - q(x)) = p(x)$; (2) se $q(x) > p(x)$, é aceito com prob. $p(x)/q(x)$ e tem $0$ na residual, somando $q(x) \\cdot \\frac{p(x)}{q(x)} = p(x)$!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Temperature Softmax e Critério Exato de Speculative Decoding',
          formulaLatex:
            'p_i(T) = \\frac{\\exp(z_i / T)}{\\sum_{j=1}^{|V|} \\exp(z_j / T)}, \\qquad \\mathbb{P}(\\text{aceitar } x) = \\min\\!\\left(1, \\frac{p(x)}{q(x)}\\right), \\qquad p_{\\text{res}}(x) = \\frac{\\max(0, p(x) - q(x))}{\\sum_{x\'} \\max(0, p(x\') - q(x\'))}',
          explanation:
            'A primeira equação mostra como a temperatura $T$ controla a nitidez (entropia) da distribuição sobre o vocabulário. As duas seguintes definem o esquema de rejeição do Speculative Decoding: o modelo grande $p$ corrige exatamente qualquer excesso ou falta de probabilidade do rascunho $q$, garantindo equivalência exata à amostragem direta de $p$.',
          symbolGlossary: [
            {
              symbol: 'z_i',
              meaning: 'Logit bruto do $i$-ésimo token do vocabulário',
              intuition: 'Pontuação não-normalizada produzida pela cabeça de linguagem.',
            },
            {
              symbol: 'T > 0',
              meaning: 'Parâmetro de Temperatura',
              intuition: 'Termostato de criatividade: $T < 1$ aguça picos, $T > 1$ achata a curva.',
            },
            {
              symbol: 'p(x), \\; q(x)',
              meaning: 'Distribuições do modelo alvo (grande) e do rascunho (pequeno)',
              intuition: 'O alvo $p$ define a verdade; o rascunho $q$ aposta rápido nos próximos tokens.',
            },
            {
              symbol: 'p_{\\text{res}}(x)',
              meaning: 'Distribuição residual normalizada',
              intuition: 'Compensa exatamente os tokens que o rascunho subestimou quando ocorre uma rejeição.',
            },
          ],
          workedExample: {
            title: 'Efeito da Temperatura no Top-p e verificação exata de Speculative Decoding',
            steps: [
              'Parte A (Temperature + Top-$p = 0{,}85$): considere 4 tokens com logits $z = [4{,}0, \\; 3{,}0, \\; 1{,}0, \\; 0{,}0]$.',
              'Em $T = 1{,}0$: $\\text{softmax}(z) = [0{,}6964, \\; 0{,}2562, \\; 0{,}0347, \\; 0{,}0128]$. A soma acumulada atinge $0{,}6964 + 0{,}2562 = 0{,}9526 \\ge 0{,}85$ no 2º token $\\implies$ Top-$p$ mantém **2 tokens**.',
              'Em $T = 0{,}5$: dividimos $z$ por $0{,}5 \\implies [8, 6, 2, 0]$, gerando $[0{,}8786, \\; 0{,}1189, \\; 0{,}0022, \\; 0{,}0003]$. Já no 1º token temos $0{,}8786 \\ge 0{,}85 \\implies$ Top-$p$ mantém apenas **1 token**! Em $T = 2{,}0$: $[0{,}5089, \\; 0{,}3087, \\; 0{,}1136, \\; 0{,}0689] \\implies$ precisa de **3 tokens** ($0{,}9311 \\ge 0{,}85$).',
              'Parte B (Speculative Decoding): sejam 3 tokens $\\{A, B, C\\}$ com alvo $p = [0{,}6, \\; 0{,}3, \\; 0{,}1]$ e rascunho $q = [0{,}4, \\; 0{,}5, \\; 0{,}1]$. As chances de aceitação $\\min(1, p/q)$ são $[1{,}0, \\; 0{,}6, \\; 1{,}0]$: apenas o token $B$ (superestimado por $q$) pode ser rejeitado, com prob. $1 - 0{,}6 = 0{,}4$.',
              'A chance total de rejeição é $q(B) \\cdot 0{,}4 = 0{,}5 \\times 0{,}4 = 0{,}20$. A residual $\\max(0, p - q) = [0{,}2, 0, 0]$ normalizada coloca $100\\%$ no token $A$ ($p_{\\text{res}} = [1, 0, 0]$). Logo, a probabilidade final de gerar $A$ é $q(A)\\cdot 1 + 0{,}20 \\cdot 1 = 0{,}4 + 0{,}2 = 0{,}6 = p(A)$, e de gerar $B$ é $0{,}5 \\cdot 0{,}6 = 0{,}3 = p(B)$!',
            ],
            conclusion:
              'A mesma lógica garante que Temperature + Top-p adaptam o tamanho do conjunto candidato à confiança do modelo, enquanto o Speculative Decoding devolve a distribuição exata $[0{,}6, 0{,}3, 0{,}1]$ com 80% de taxa de aceitação!',
          },
        },
        codeExample: {
          title: 'Nucleus Sampling (Top-p) e Simulação Monte Carlo de Speculative Decoding',
          language: 'python',
          description:
            'Demonstra a variação dinâmica do núcleo Top-p sob diferentes temperaturas e verifica com 100.000 amostras que o Speculative Decoding converge exatamente para a distribuição alvo p.',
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
            myth: 'Definir Temperature = 0 garante respostas 100% idênticas bit a bit em qualquer API de LLM.',
            reality:
              'Na prática, a soma em ponto flutuante na GPU não é associativa ($(a+b)+c \\ne a+(b+c)$), e servidores com *continuous batching* ou roteamento MoE podem variar micro-arredondamentos entre lotes, invertendo empates muito próximos de logits.',
          },
          {
            myth: 'Speculative Decoding troca qualidade das respostas por velocidade, como uma destilação aproximada.',
            reality:
              'Falso! Diferentemente de servir diretamente um modelo menor, o esquema de rejeição + distribuição residual garante que a distribuição de saída é **matematicamente idêntica** à do modelo alvo gigante.',
          },
          {
            myth: 'Top-k e Top-p fazem a mesma coisa, bastando ajustar os números.',
            reality:
              'Top-k fixa a quantidade de tokens independentemente da certeza do modelo. Top-p adapta a largura do conjunto à entropia local: usa 1 token quando a resposta é óbvia e dezenas quando o contexto é aberto.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que o Speculative Decoding consegue acelerar a geração em GPUs mesmo executando o modelo grande $p$ para verificar os $K$ tokens do rascunho?',
            options: [
              'Porque o modelo grande $p$ só verifica metade das camadas quando recebe um rascunho.',
              'Porque a fase de decode é limitada pela largura de banda de memória (ler pesos da HBM); verificar $K$ tokens em paralelo amortiza uma única leitura dos pesos no mesmo tempo aproximado de gerar $1$ token.',
              'Porque o modelo rascunho $q$ substitui definitivamente o modelo $p$ sempre que $T > 0{,}5$.',
              'Porque a verificação dispensa o uso de KV Cache.',
            ],
            correctIndex: 1,
            explanation:
              'Carregar 70B pesos da HBM para processar 1 token ou 5 tokens consome quase o mesmo tempo de transferência de memória. Se 3 ou 4 tokens do rascunho forem aceitos por passo, o throughput de geração multiplica sem sacrificar a distribuição de $p$.',
          },
          {
            question:
              'Se o rascunho propõe um token $x$ com $q(x) = 0{,}20$, mas o modelo alvo atribui $p(x) = 0{,}50$, qual é a probabilidade de aceitação no Speculative Decoding?',
            options: [
              '$0{,}40$',
              '$0{,}50$',
              '$1{,}00$ (aceito com certeza)',
              '$0{,}30$',
            ],
            correctIndex: 2,
            explanation:
              'A probabilidade de aceitação é $\\min(1, p(x)/q(x)) = \\min(1, 0{,}50/0{,}20) = \\min(1, 2{,}5) = 1{,}0$. Como o rascunho subestimou $x$, sempre aceitamos quando ele aparece (e o déficit $0{,}30$ entra na residual).',
          },
          {
            question: 'O que ocorre com a distribuição de probabilidade de um LLM quando elevamos a Temperatura de $T = 0{,}2$ para $T = 1{,}8$?',
            options: [
              'A distribuição fica mais pontiaguda e determinística (menor entropia).',
              'A distribuição fica mais achatada (maior entropia), dando mais chance relativa a tokens menos prováveis.',
              'A ordem do token mais provável (argmax) é invertida.',
              'O número de tokens no vocabulário é reduzido por $1{,}8\\times$.',
            ],
            correctIndex: 1,
            explanation:
              'Dividir os logits por um $T > 1$ comprime as diferenças entre eles, aproximando o Softmax da distribuição uniforme e elevando a entropia (embora a ordenação dos tokens continue a mesma).',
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
        title: 'KV Cache, FlashAttention (IO-Aware), PagedAttention (vLLM) e Quantização (FP8, INT8, INT4)',
        tagline:
          'A engenharia de hardware e sistemas por trás da inferência de alta vazão: por que movimentar bytes na GPU custa muito mais caro que fazer conta.',
        durationMin: 60,
        intuition: {
          hook: 'Uma GPU H100 consegue fazer quase 1 quatrilhão de operações por segundo — então por que servir um modelo de 70B para 30 usuários simultâneos rapidamente esgota a VRAM e trava a velocidade?',
          analogyTitle: 'O Chef na Bancada (SRAM) vs. A Despensa no Subsolo (HBM)',
          analogyBody:
            'Imagine um chef sobre-humano (os Tensor Cores) trabalhando sobre uma bancada de mármore minúscula, porém instantânea (**SRAM**, ~20 MB dentro do chip), conectada por uma escada estreita a uma despensa gigante no subsolo (**HBM**, 80 GB de VRAM). A atenção ingênua desce a escada para despejar uma bandeja gigante $T \\times T$ no subsolo e sobe de novo só para buscá-la — gastando 90% do tempo na escada! O **FlashAttention** fatia os ingredientes em blocos pequenos para concluir a receita inteira na bancada sem nunca salvar $T \\times T$ no subsolo. O **KV Cache** guarda os ingredientes já picados dos tokens passados na prateleira. O **PagedAttention (vLLM)** organiza essa prateleira como páginas de memória virtual do sistema operacional, sem deixar buracos vazios. E a **Quantização (INT4/FP8)** embala tudo a vácuo para carregar $4\\times$ mais ingredientes em cada viagem pela escada!',
          keyTakeaways: [
            'A fase de **Prefill** (ler o prompt) é *compute-bound* (define o TTFT), enquanto a fase de **Decode** (gerar 1 token por vez) é *memory-bandwidth-bound* (define tokens/segundo).',
            'O KV Cache cresce linearmente com batch, contexto e camadas: $\\text{Mem}_{\\text{KV}} = 2 B S L H_{kv} d_h b$, tornando-se o principal limitador de concorrência em contextos longos.',
            'FlashAttention usa *tiling* em SRAM + **Online Softmax** para calcular atenção **100% exata** com memória $O(N)$ em vez de $O(N^2)$ e drasticamente menos tráfego de HBM.',
            'PagedAttention (vLLM) elimina a fragmentação de memória do KV Cache e habilita *Continuous Batching* e *Prefix Caching*; já a quantização W4A16 (AWQ/GPTQ) acelera diretamente o decode limitado por largura de banda.',
          ],
        },
        sections: [
          {
            title: '1. Prefill vs. Decode, Roofline Model e a Matemática do KV Cache',
            body: `Sem cache, gerar o $t$-ésimo token exigiria recalcular as projeções $K$ e $V$ de todos os $t-1$ tokens anteriores repetidas vezes — um desperdício cúbico $O(T^3)$ ao longo da resposta. O **KV Cache** armazena os tensores $K$ e $V$ já calculados de cada camada; a cada novo token gerado, calculamos apenas um vetor $q_t, k_t, v_t$, anexamos $k_t, v_t$ ao cache e fazemos atenção sobre o histórico em $O(t)$!

Isso divide a inferência em dois regimes físicos completamente distintos no **Roofline Model** de uma GPU (na H100: pico BF16 de $989\\text{ TFLOP/s}$ vs. banda HBM3 de $3{,}35\\text{ TB/s} \\implies$ ponto de joelho em $\\approx 295\\text{ FLOPs/byte}$):

- **Prefill (processamento do prompt):** todos os $S$ tokens do prompt entram juntos em grandes multiplicações matriz-matriz (\`GEMM\`). A intensidade aritmética supera facilmente $295\\text{ FLOPs/byte}$ $\\implies$ **Compute-Bound** (governa o *TTFT — Time To First Token*).
- **Decode (geração token a token):** para um usuário único ($B=1$), lemos todos os pesos do modelo da HBM (ex.: $140\\text{ GB}$ num 70B FP16) para realizar apenas $2$ FLOPs por peso (multiplicação matriz-vetor \`GEMV\`) $\\implies$ intensidade aritmética $\\approx 1\\text{ FLOP/byte}$, **Memory-Bandwidth-Bound**! A velocidade teto teórica em FP16 é limitada por $\\frac{3{,}35\\text{ TB/s}}{140\\text{ GB}} \\approx 24\\text{ tokens/s}$, mesmo com os Tensor Cores $99\\%$ ociosos!

E a memória do KV Cache cresce rapidamente conforme a fórmula exata:

$$\\text{Mem}_{\\text{KV}} = 2 \\cdot B \\cdot S \\cdot L \\cdot H_{kv} \\cdot d_h \\cdot b$$

onde o fator $2$ contabiliza $K$ e $V$, $B$ é o tamanho do lote, $S$ o comprimento da sequência, $L$ o número de camadas, $H_{kv}$ as cabeças KV, $d_h$ a dimensão por cabeça e $b$ o número de bytes por elemento ($2$ em FP16/BF16, $1$ em FP8).`,
            callout: {
              type: 'math',
              title: 'Por que aumentar o Batch melhora tanto o throughput no Decode?',
              content:
                'No decode, ler os pesos do modelo da HBM custa o mesmo quer você gere 1 usuário ou 64 usuários em paralelo! Agrupar requisições eleva a intensidade aritmética de $1$ para $64\\text{ FLOPs/byte}$, multiplicando tokens/segundo totais — até esbarrar no limite de VRAM do KV Cache.',
            },
          },
          {
            title: '2. FlashAttention (IO-Aware) e PagedAttention (vLLM)',
            body: `A implementação padrão da atenção calcula $S = QK^\\top \\in \\mathbb{R}^{N \\times N}$, escreve $S$ na HBM lenta, lê $S$ de volta para calcular $P = \\text{softmax}(S)$, escreve $P$ na HBM e lê $P$ novamente para fazer $O = PV$. Para $N = 32.768$, uma única cabeça exigiria gigabytes só de matrizes temporárias!

O **FlashAttention** (Dao et al., 2022; v2/v3) redesenha o algoritmo pensando na hierarquia de memória (*IO-Aware*):
- Divide $Q, K, V$ em pequenos ladrilhos (*tiles*) que cabem inteiramente na **SRAM** ultrarrápida dentro do chip.
- Como o Softmax normalmente exige ver toda a linha antes de normalizar, o FlashAttention usa **Online Softmax**: mantém um máximo corrente $m_i$ e um denominador corrente $\\ell_i$, reescalando o acumulador parcial de saída $O_i$ toda vez que um novo bloco traz um máximo maior!
- Resultado: nunca materializa a matriz $N \\times N$ na HBM, derruba o uso de memória de $O(N^2)$ para **$O(N)$** e acelera a atenção em $2\\times\\text{–}4\\times$ com **resultado matematicamente exato**!

No servidor de inferência, surge outro problema: como não sabemos quantos tokens cada resposta terá, motores antigos pré-alocavam um bloco contíguo máximo (ex.: 4096 tokens) para cada requisição, desperdiçando **60% a 80% da VRAM** em fragmentação interna! Inspirado na memória virtual dos sistemas operacionais, o **PagedAttention (vLLM)** divide o KV Cache em pequenas páginas fixas (ex.: 16 tokens por bloco físico), mapeadas por uma *Block Table* lógica. Assim:
- A fragmentação cai para menos de $4\\%$, permitindo lotes muito maiores com **Continuous Batching** (novos usuários entram no batch assim que uma resposta termina, sem esperar o usuário mais lento).
- Requisições que compartilham o mesmo *system prompt* longo ou documento RAG apontam para os **mesmos blocos físicos de KV** (**Prefix Caching**), zerando recálculo e economizando VRAM!`,
            callout: {
              type: 'tip',
              title: 'FlashAttention não é aproximação!',
              content:
                'Ao contrário de atenções esparsas ou lineares que alteram o modelo, FlashAttention produz o mesmíssimo tensor da atenção padrão (a menos de arredondamentos de $10^{-6}$ em FP16/BF16) — por isso é habilitado por padrão em PyTorch (\`SDPA\`), vLLM e TensorRT-LLM.',
            },
          },
          {
            title: '3. Quantização em Produção: FP8, INT8, INT4 (GPTQ / AWQ) e Outliers',
            body: `Se o decode é limitado pela transferência de bytes dos pesos pela HBM, reduzir a precisão de FP16 ($16$ bits) para FP8 ($8$ bits) ou INT4 ($4$ bits) entrega **dois ganhos simultâneos**: o modelo ocupa $2\\times\\text{–}4\\times$ menos VRAM **e** gera tokens muito mais rápido!

Na quantização simétrica por grupo (ex.: blocos de 128 pesos compartilhando um fator de escala $s$):

$$q = \\text{clip}\\!\\left(\\text{round}\\!\\left(\\frac{w}{s}\\right), \\; -Q_{\\max}, \\; Q_{\\max}\\right), \\qquad \\hat{w} = q \\cdot s$$

Por que quantizar LLMs grandes exige técnicas especializadas? Dettmers et al. (*LLM.int8()*) descobriram que acima de ~6B parâmetros surgem **outliers sistemáticos** nas ativações (canais específicos com valores $100\\times$ maiores que a média). Se esses canais forem esmagados em 4 ou 8 bits sem cuidado, a qualidade colapsa! As soluções modernas se dividem em duas famílias:

- **Weight-Only Quantization (W4A16 — GPTQ, AWQ, GGUF):** armazena pesos em 4 bits e desquantiza em registradores para FP16 na hora do cálculo. O **AWQ** (*Activation-Aware Weight Quantization*) observa quais ~1% dos canais de peso interagem com ativações de grande magnitude e os protege por escalonamento antes de quantizar, preservando quase toda a acurácia enquanto acelera o decode em até $3\\times$.
- **Weights + Activations (W8A8 — FP8 / SmoothQuant):** quantiza tanto pesos quanto ativações para usar Tensor Cores nativos de 8 bits (ex.: FP8 E4M3 na H100/B200, dobrando o pico de TFLOP/s!), acelerando também o **Prefill** e lotes grandes *compute-bound*.`,
            callout: {
              type: 'warning',
              title: 'Avalie além da Perplexidade ao quantizar!',
              content:
                'Um modelo INT4 pode perder apenas $0{,}05$ de perplexidade geral, mas sofrer quedas perceptíveis em tarefas sensíveis de raciocínio matemático multi-etapa ou sintaxe estrita de código. Sempre rode benchmarks de tarefa (e não só PPL) antes de subir INT4 em produção.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Memória do KV Cache e Atualização Online Softmax do FlashAttention',
          formulaLatex:
            '\\text{Mem}_{\\text{KV}} = 2 \\cdot B \\cdot S \\cdot L \\cdot H_{kv} \\cdot d_h \\cdot b, \\qquad m_{\\text{novo}} = \\max(m_{\\text{ant}}, \\tilde{m}), \\quad \\ell_{\\text{novo}} = e^{m_{\\text{ant}} - m_{\\text{novo}}} \\ell_{\\text{ant}} + e^{\\tilde{m} - m_{\\text{novo}}} \\tilde{\\ell}',
          explanation:
            'A primeira equação dimensiona exatamente os bytes consumidos pelo KV Cache. A segunda mostra o coração matemático do FlashAttention: ao processar os blocos de chaves/valores sequencialmente na SRAM, corrigimos o denominador antigo $\\ell_{\\text{ant}}$ pelo fator $e^{m_{\\text{ant}} - m_{\\text{novo}}}$ sempre que surge um novo valor máximo, obtendo o Softmax global exato em uma única passagem.',
          symbolGlossary: [
            {
              symbol: 'B, \\; S, \\; L',
              meaning: 'Tamanho do batch, comprimento da sequência e número de camadas',
              intuition: 'Os três multiplicadores de escala que fazem o KV Cache explodir em produção.',
            },
            {
              symbol: 'H_{kv}, \\; d_h, \\; b',
              meaning: 'Cabeças de KV, dimensão da cabeça e bytes por elemento',
              intuition: 'Alvos diretos de otimização via GQA (reduz $H_{kv}$) e FP8 KV Cache (reduz $b$ de 2 para 1).',
            },
            {
              symbol: 'm_{\\text{ant}}, \\; \\tilde{m}',
              meaning: 'Máximo acumulado até o bloco anterior e máximo local do novo bloco',
              intuition: 'Mantém os expoentes $\\le 0$ garantindo estabilidade numérica sem *overflow*.',
            },
            {
              symbol: '\\ell_{\\text{ant}}, \\; \\tilde{\\ell}',
              meaning: 'Denominadores parciais do Softmax (soma de exponenciais)',
              intuition: 'Reescalados dinamicamente para convergir ao denominador exato da linha inteira.',
            },
          ],
          workedExample: {
            title: 'Dimensionando o KV Cache de um 8B (GQA vs. MHA) e Online Softmax em 2 blocos',
            steps: [
              'Parte A (KV Cache): considere um modelo estilo Llama 3 8B ($L = 32$ camadas, $H_{kv} = 8$ cabeças GQA, $d_h = 128$, FP16 $b = 2$ bytes) servindo $B = 16$ usuários com $S = 8.192$ tokens cada.',
              'Memória por token em todas as 32 camadas: $2 \\times 32 \\times 8 \\times 128 \\times 2 = 131.072\\text{ bytes} = 128\\text{ KiB/token}$.',
              'Para 1 sequência de $8.192$ tokens: $8.192 \\times 128\\text{ KiB} = 1.048.576\\text{ KiB} = 1{,}0\\text{ GiB}$ exatos ($2^{30}$ bytes). Para o lote $B = 16$, o KV Cache consome **$16{,}0\\text{ GiB}$** — o mesmo tamanho de todos os pesos FP16 do modelo! Sem GQA ($H_{kv} = 32$), seriam **$64{,}0\\text{ GiB}$**.',
              'Parte B (Online Softmax): divida os logits $[2{,}0, \\; 0{,}0, \\; 3{,}0, \\; 1{,}0]$ em dois blocos na SRAM: Bloco 1 $= [2, 0]$ e Bloco 2 $= [3, 1]$. No Bloco 1: $m_1 = 2$, $\\ell_1 = e^0 + e^{-2} \\approx 1{,}1353$.',
              'No Bloco 2: $\\tilde{m} = 3$, $\\tilde{\\ell} = e^0 + e^{-2} \\approx 1{,}1353$. Atualizando: $m_{\\text{novo}} = \\max(2, 3) = 3$ e $\\ell_{\\text{novo}} = e^{2-3}(1{,}1353) + e^{3-3}(1{,}1353) = 0{,}3679(1{,}1353) + 1{,}1353 = 1{,}5530$. Confira com o global: $e^{2-3} + e^{0-3} + e^{3-3} + e^{1-3} = 0{,}3679 + 0{,}0498 + 1 + 0{,}1353 = 1{,}5530$ — **exatamente igual**!',
            ],
            conclusion:
              'GQA reduziu a memória de atendimento em $48\\text{ GiB}$ neste lote, e o Online Softmax reconstruiu o denominador global exato sem jamais armazenar os dois blocos simultaneamente na HBM.',
          },
        },
        codeExample: {
          title: 'FlashAttention (Online Softmax em Blocos), KV Cache e Quantização INT4 por Grupo',
          language: 'python',
          description:
            'Implementa o loop de blocos do FlashAttention comprovando equivalência numérica na casa de 1e-16 frente à atenção ingênua, compara KV Cache MHA vs. GQA e quantiza uma matriz de pesos em INT4.',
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
            myth: 'FlashAttention acelera o modelo descartando atenção a tokens distantes (atenção aproximada).',
            reality:
              'FlashAttention calcula a **mesmíssima** matriz de atenção exata sobre todos os pares de tokens. Sua velocidade vem de evitar leituras/escritas na HBM lenta usando blocos na SRAM e Online Softmax.',
          },
          {
            myth: 'Na fase de geração (decode) de um usuário único, o gargalo da GPU é falta de TFLOPs.',
            reality:
              'Em lotes pequenos, o decode tem baixíssima intensidade aritmética (~1 FLOP/byte) e fica totalmente travado pela **largura de banda de memória HBM**. GPUs com mais GB/s de banda vencem GPUs com mais TFLOPs nesse regime.',
          },
          {
            myth: 'Quantizar pesos para INT4 (W4A16) só serve para economizar VRAM, sem acelerar a geração porque a conta continua em FP16.',
            reality:
              'Justamente porque o decode é limitado por leitura de memória, ler $4\\times$ menos bytes da HBM e desquantizar nos registradores dentro do chip acelera os tokens/segundo em $2{,}5\\times\\text{–}3{,}5\\times$!',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é o mecanismo central que permite ao FlashAttention evitar a alocação da matriz $N \\times N$ na HBM mantendo o resultado exato?',
            options: [
              'Substituir o Softmax por ReLU linear.',
              'Processar blocos de $Q, K, V$ na SRAM rápida atualizando estatísticas correntes de máximo e denominador (**Online Softmax**).',
              'Comprimir o KV Cache para 1 bit antes da multiplicação.',
              'Calcular atenção apenas nos últimos 512 tokens.',
            ],
            correctIndex: 1,
            explanation:
              'Ao manter $(m_i, \\ell_i)$ em registradores/SRAM e reescalar a saída acumulada a cada bloco de chaves/valores, FlashAttention conclui o Softmax global em uma passagem sem jamais gravar $QK^\\top$ na HBM.',
          },
          {
            question: 'Que problema específico o **PagedAttention** (popularizado pelo vLLM) resolve na inferência em produção?',
            options: [
              'Elimina a necessidade de codificação posicional RoPE.',
              'Elimina a fragmentação interna e externa do KV Cache dividindo-o em blocos físicos fixos (páginas), habilitando Continuous Batching e compartilhamento de prefixos.',
              'Reduz os pesos do modelo de 16 bits para 4 bits automaticamente.',
              'Treina um modelo rascunho para Speculative Decoding.',
            ],
            correctIndex: 1,
            explanation:
              'Alocar memória contígua pelo comprimento máximo possível desperdiçava 60–80% da VRAM. Páginas não contíguas mapeadas por uma tabela de blocos liberam VRAM para lotes muito maiores e permitem compartilhar o KV de prompts de sistema.',
          },
          {
            question:
              'Por que a quantização somente de pesos W4A16 (como AWQ) acelera tanto o *Decode* com $B = 1$, enquanto traz pouco ganho (ou até leve overhead) em um *Prefill* enorme?',
            options: [
              'Porque o Prefill não usa as matrizes de pesos das camadas lineares.',
              'Porque o Decode ($B=1$) é limitado por banda de memória HBM (beneficiando-se de ler $4\\times$ menos bytes), enquanto o Prefill longo é limitado por compute (e W4A16 ainda calcula em FP16 após desquantizar).',
              'Porque AWQ só funciona em CPUs, nunca em GPUs.',
              'Porque no Prefill o KV Cache já está quantizado em INT2.',
            ],
            correctIndex: 1,
            explanation:
              'Quando o gargalo é largura de banda (Decode), comprimir os pesos em 4 bits acelera drasticamente a transferência da HBM. Quando o gargalo é poder de cálculo (Prefill compute-bound), desquantizar para FP16 não aumenta os TFLOPs — para acelerar Prefill, usa-se W8A8 (ex.: FP8 nativo).',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // SEMANA 9 — PÓS-TREINAMENTO, ALINHAMENTO & MODELOS DE RACIOCÍNIO
  // =========================================================================
  {
    id: 9,
    slug: 'pos-treino-alinhamento-raciocinio',
    phase: 'LLMs & Transformers',
    title: 'Pós-Treinamento, Alinhamento & Modelos de Raciocínio',
    subtitle:
      'Como um completador de texto bruto se transforma em assistente útil, alinhado e capaz de raciocínio profundo: SFT, LoRA/QLoRA, RLHF, DPO, Test-Time Compute e GRPO.',
    estimatedHours: '9–11 horas',
    difficulty: 'Avançado',
    accent: 'emerald',
    mathPrereq:
      'Álgebra Linear (posto de matrizes e decomposição de baixo posto), Probabilidade (divergência KL e modelo logístico Bradley-Terry) e Aprendizado por Reforço (policy gradient e vantagem).',
    learningGoals: [
      'Estruturar pipelines de Supervised Fine-Tuning (SFT) com chat templates, mascaramento da perda no prompt e adaptação eficiente por parâmetros via LoRA e QLoRA.',
      'Derivar o alinhamento por preferências humanas: modelo de recompensa Bradley-Terry, PPO regularizado por divergência KL e a solução fechada do DPO.',
      'Explicar a escala de computação em tempo de teste (Test-Time Compute), o poder computacional do Chain-of-Thought e o algoritmo GRPO com recompensas verificáveis (RLVR).',
      'Diagnosticar e mitigar patologias de pós-treino: Catastrophic Forgetting, Reward Hacking, Sycophancy e overthinking.',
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
        title: 'Supervised Fine-Tuning (SFT), LoRA / QLoRA (Baixo Posto) e Catastrophic Forgetting',
        tagline:
          'Como despertar o comportamento de assistente sem destruir o conhecimento do pré-treino — adaptando modelos de 70B em uma única GPU.',
        durationMin: 55,
        intuition: {
          hook: 'Se você perguntar "Qual a capital da França?" a um modelo recém-saído do pré-treinamento, ele pode responder "E qual a capital da Alemanha? Clique aqui para o gabarito!". Como ensiná-lo a dialogar sem precisar reescrever todos os seus 70 bilhões de pesos?',
          analogyTitle: 'Folha de Papel Vegetal Sobre uma Enciclopédia (LoRA)',
          analogyBody:
            'Um modelo base é um erudito que leu toda a internet, mas só aprendeu a continuar documentos. O **SFT** ensina etiqueta de conversa e formato de resposta. Em vez de mandar reimprimir todos os 70 bilhões de verbetes da enciclopédia toda vez que você quer adaptar o modelo para medicina ou direito (*Full Fine-Tuning*), o **LoRA** congela o livro original e grampeia uma folha fina e translúcida de papel vegetal ($\\Delta W = B A$ de posto baixíssimo $r$) sobre as páginas-chave, anotando apenas as correções específicas da tarefa. Melhor ainda: na hora de colocar em produção, você pode **fundir** as anotações direto nos pesos originais ($W\' = W_0 + \\frac{\\alpha}{r}BA$) com **zero milissegundos de latência extra**!',
          keyTakeaways: [
            'SFT formata diálogos com tokens especiais de controle (*chat templates*) e mascara o prompt do usuário na função de perda para treinar apenas os tokens do assistente.',
            'LoRA fatora a atualização de pesos em $\\Delta W = \\frac{\\alpha}{r} B A$ ($r \\ll d$), reduzindo em $>99\\%$ os parâmetros treináveis e os estados do otimizador Adam, podendo ser fundido a $W_0$ sem custo na inferência.',
            'QLoRA congela $W_0$ em 4 bits (**NF4**) com dupla quantização e treina adaptadores LoRA em BF16, cabendo modelos de 65B–70B em uma única GPU de 48 GB.',
            'Ajustes agressivos em domínios estreitos causam *Catastrophic Forgetting*; misturar dados gerais (*replay*), usar LR baixa e aplicar LoRA em todas as camadas lineares mitiga o esquecimento.',
          ],
        },
        sections: [
          {
            title: '1. Do Simulador de Documentos ao Assistente: SFT e Loss Masking',
            body: `Um modelo base pré-treinado não "sabe" que é um assistente — ele é um simulador probabilístico de textos da internet. O **Supervised Fine-Tuning (SFT)** converte essa capacidade bruta em um interlocutor útil treinando o modelo com a mesma entropia cruzada de previsão do próximo token sobre pares curados \`(prompt, resposta)\` envolvidos em um **Chat Template** estruturado (ex.: \`<|im_start|>user ... <|im_end|><|im_start|>assistant ... <|im_end|>\`).

Dois detalhes práticos fazem toda a diferença entre um SFT medíocre e um excelente:
- **Loss Masking (Completion-Only Loss):** marcamos todos os tokens do sistema e do usuário com \`ignore_index = -100\`, calculando gradientes **exclusivamente** sobre os tokens da resposta do assistente e do token de parada \`EOS\`. Não queremos gastar capacidade modelando como o usuário escreve perguntas!
- **Qualidade e diversidade vencem volume (Hipótese do Alinhamento Superficial — LIMA):** Zhou et al. (2023) mostraram que 1.000 demonstrações impecáveis, diversas e bem escritas superaram dezenas de milhares de exemplos ruidosos. Quase todo o conhecimento factual já foi absorvido no pré-treinamento; o SFT principalmente *elicita* formato, estilo e protocolo de diálogo.`,
            callout: {
              type: 'tip',
              title: 'Nunca esqueça o token de parada (EOS) na perda!',
              content:
                'Um bug clássico em pipelines de SFT é mascarar acidentalmente o token \`<|im_end|>\` ou \`<eos>\`. Sem gradiente nesse token, o assistente nunca aprende quando encerrar a resposta e continua tagarelando até estourar o limite máximo de tokens!',
            },
          },
          {
            title: '2. LoRA e QLoRA: Adaptação de Baixo Posto em Memória Reduzida',
            body: `Fazer *Full Fine-Tuning* de um modelo de 70B em precisão mista com AdamW exige armazenar pesos, gradientes e dois momentos em FP32 — mais de **1.100 GB de VRAM**! Inspirados pela observação de que adaptações a tarefas vivem em uma **dimensão intrínseca minúscula**, Hu et al. (2021) propuseram o **LoRA** (*Low-Rank Adaptation*).

Congelamos a matriz pré-treinada $W_0 \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ e injetamos em paralelo duas matrizes finas $A \\in \\mathbb{R}^{r \\times d_{\\text{in}}}$ e $B \\in \\mathbb{R}^{d_{\\text{out}} \\times r}$ com posto $r \\ll \\min(d_{\\text{in}}, d_{\\text{out}})$ (tipicamente $r \\in \\{8, 16, 32, 64\\}$):

$$h = W_0 x + \\frac{\\alpha}{r} B A x$$

- **Inicialização assimétrica crucial:** $A \\sim \\mathcal{N}(0, \\sigma^2)$ e **$B = 0$**. Assim, no passo $0$, $\\Delta W = BA = 0$ e o modelo inicia **exatamente** no comportamento pré-treinado, mas o gradiente em $B$ ($\\propto (A x)^\\top$) já é não-nulo! (Se ambos $A$ e $B$ fossem zero, haveria ponto de sela estacionário sem aprendizado!)
- **Onde aplicar?** Embora o artigo original aplicasse LoRA apenas em $W_Q$ e $W_V$, estudos posteriores (incluindo QLoRA) comprovaram que aplicar adaptadores em **todas as projeções lineares** ($Q, K, V, O, \\text{Gate}, \\text{Up}, \\text{Down}$) iguala o desempenho do Full Fine-Tuning na imensa maioria das tarefas.
- **QLoRA (Dettmers et al., 2023):** armazena $W_0$ congelada em **NF4** (*4-bit NormalFloat*, quantil teoricamente ótimo para pesos normalmente distribuídos), usa *Double Quantization* (quantiza até os fatores de escala!) e desquantiza bloco a bloco para BF16 durante o cálculo, mantendo os gradientes e adaptadores LoRA em BF16.`,
            callout: {
              type: 'math',
              title: 'Por que o fator de escala α / r existe?',
              content:
                'Ao escalar a atualização por $\\alpha / r$, quando você decide testar um novo posto (por exemplo dobrar $r$ de $16$ para $32$), a magnitude da contribuição $\\Delta W$ permanece aproximadamente estável — economizando ter que re-ajustar toda a taxa de aprendizado do zero.',
            },
          },
          {
            title: '3. Catastrophic Forgetting e Alucinação Induzida por SFT',
            body: `Mesmo em modelos gigantes, ajustar pesos agressivamente sobre um conjunto estreito (ex.: apenas tickets de suporte em JSON) pode desencadear **Catastrophic Forgetting** (*esquecimento catastrófico*): a rede desloca seus pesos para fora da bacia original do pré-treinamento e perde abruptamente raciocínio lógico, programação ou idiomas secundários.

Além disso, um achado fundamental de Gekhman et al. (2024) revelou outro risco sutil: **ensinar fatos completamente desconhecidos pelo modelo base via SFT aumenta a taxa de alucinações**! O modelo aprende que, diante de perguntas difíceis, deve responder com tom confiante mesmo chutando. Para blindar seu pós-treino:

- **Data Replay:** misture $15\\%\\text{–}30\\%$ de instruções gerais de alta qualidade junto aos dados do seu domínio específico.
- **Regularização estrutural:** LoRA naturalmente atua como regularizador por restringir $\\Delta W$ a um subespaço de posto $r$ ("LoRA aprende menos e esquece menos", Biderman et al., 2024).
- **Use a ferramenta certa:** SFT/LoRA para **estilo, formato, ferramentas e raciocínio estruturado**; **RAG** ou pré-treinamento contínuo para injetar grandes bases de fatos novos e mutáveis.`,
            callout: {
              type: 'warning',
              title: 'Regra prática de Taxa de Aprendizado: Full FT vs. LoRA',
              content:
                'Enquanto Full Fine-Tuning exige *learning rates* conservadoras ($5\\times 10^{-6}$ a $2\\times 10^{-5}$) para não desestruturar os pesos base, LoRA tipicamente exige taxas **$10\\times$ maiores** ($1\\times 10^{-4}$ a $3\\times 10^{-4}$), pois os adaptadores começam do zero.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Decomposição de Baixo Posto LoRA e Fusão Sem Latência',
          formulaLatex:
            'h = W_0 x + \\Delta W x = W_0 x + \\frac{\\alpha}{r} B A x, \\qquad W_{\\text{fundida}} = W_0 + \\frac{\\alpha}{r} B A',
          explanation:
            'A variação de pesos $\\Delta W \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ é restrita a ter posto no máximo $r$ através do produto de duas matrizes estreitas $B$ e $A$. Durante o treino, apenas $r(d_{\\text{in}} + d_{\\text{out}})$ parâmetros recebem gradientes; ao fim do treino, pela distributividade da multiplicação matricial, $W_{\\text{fundida}}$ substitui $W_0$ sem alterar a arquitetura de inferência.',
          symbolGlossary: [
            {
              symbol: 'W_0 \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}',
              meaning: 'Matriz de pesos pré-treinada (congelada)',
              intuition: 'Conhecimento geral preservado intacto (em FP16/BF16 ou NF4 no QLoRA).',
            },
            {
              symbol: 'A \\in \\mathbb{R}^{r \\times d_{\\text{in}}}',
              meaning: 'Projeção de descida (bottleneck)',
              intuition: 'Comprime o vetor de entrada em um gargalo de dimensão $r$; inicializada aleatoriamente.',
            },
            {
              symbol: 'B \\in \\mathbb{R}^{d_{\\text{out}} \\times r}',
              meaning: 'Projeção de subida',
              intuition: 'Expande o gargalo de volta para a saída; inicializada em zero para início idêntico ao modelo base.',
            },
            {
              symbol: 'r, \\; \\alpha',
              meaning: 'Posto (rank) e hiperparâmetro de escala',
              intuition: '$r$ controla a capacidade do adaptador; $\\alpha / r$ controla a força de sua contribuição.',
            },
          ],
          workedExample: {
            title: 'Contagem de parâmetros em 4096×4096 e prova numérica de fusão exata',
            steps: [
              'Parte A (Economia de parâmetros): em uma projeção típica de um LLM 8B com $d_{\\text{in}} = d_{\\text{out}} = 4096$, o Full FT atualiza $4096^2 = 16.777.216$ pesos. Com LoRA de posto $r = 16$, treinamos apenas $16 \\times (4096 + 4096) = 131.072$ pesos — somente **$0{,}78125\\%$** ($128\\times$ menos parâmetros!).',
              'Parte B (Fusão numérica exata): considere $d = 2$, $r = 1$, $\\alpha = 2$ (escala $\\frac{\\alpha}{r} = 2$), $W_0 = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$, $A = \\begin{pmatrix} 1 & 2 \\end{pmatrix}$, $B = \\begin{pmatrix} 0{,}5 \\\\ -0{,}5 \\end{pmatrix}$ e entrada $x = \\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$.',
              'Caminho separado (durante o treino): primeiro o gargalo $A x = 1(2) + 2(1) = 4$. Depois $B (A x) = [2, -2]^\\top$. Multiplicando por $\\frac{\\alpha}{r} = 2$ obtemos $\\Delta h = [4, -4]^\\top$. Somando $W_0 x = [2, 1]^\\top$, chegamos a $h = [6, -3]^\\top$.',
              'Caminho fundido (para produção): calculamos $B A = \\begin{pmatrix} 0{,}5 \\\\ -0{,}5 \\end{pmatrix} \\begin{pmatrix} 1 & 2 \\end{pmatrix} = \\begin{pmatrix} 0{,}5 & 1 \\\\ -0{,}5 & -1 \\end{pmatrix}$.',
              'Logo $W_{\\text{fundida}} = W_0 + 2 B A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} + \\begin{pmatrix} 1 & 2 \\\\ -1 & -2 \\end{pmatrix} = \\begin{pmatrix} 2 & 2 \\\\ -1 & -1 \\end{pmatrix}$. Aplicando em $x = [2, 1]^\\top$: $W_{\\text{fundida}} x = [2(2)+2(1), \\; -1(2)-1(1)]^\\top = [6, -3]^\\top$!',
            ],
            conclusion:
              'Os dois caminhos produzem exatamente $[6, -3]^\\top$, provando que após o treino o adaptador LoRA pode desaparecer dentro de $W_0$ sem adicionar nenhum FLOP ou latência na inferência.',
          },
        },
        codeExample: {
          title: 'Camada LoRA com Backprop Analítico e Fusão Sem Latência em NumPy',
          language: 'python',
          description:
            'Treina um adaptador LoRA de posto r=2 sobre uma camada linear congelada W0, verifica identidade no passo 0 (B=0), mede o posto de BA e comprova fusão exata em W_merged.',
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
            myth: 'Usar LoRA adiciona latência permanente na inferência em produção.',
            reality:
              'Para um único adaptador implantado, somamos $W_{\\text{fundida}} = W_0 + \\frac{\\alpha}{r} B A$ antes do deploy: o custo de inferência fica **exatamente zero**. Apenas servidores multi-tenant que alternam centenas de LoRAs diferentes no mesmo batch (como *S-LoRA*) mantêm os ramos separados.',
          },
          {
            myth: 'SFT é a melhor técnica para atualizar o LLM com milhares de documentos novos da empresa toda semana.',
            reality:
              'SFT brilha em comportamento, estilo, formato e uso de ferramentas, mas é caro e propenso a alucinação para fatos novos. Para conhecimento corporativo dinâmico, RAG (busca + contexto) é muito mais confiável e auditável.',
          },
          {
            myth: 'No LoRA, é sempre melhor inicializar tanto $A$ quanto $B$ com zeros para garantir $\\Delta W = 0$.',
            reality:
              'Se ambos forem zero, $\\nabla_A \\mathcal{L} \\propto B^\\top = 0$ e $\\nabla_B \\mathcal{L} \\propto A = 0$ — os pesos ficam eternamente presos em zero! Apenas uma das matrizes ($B$) recebe zeros enquanto $A$ recebe inicialização aleatória.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que o LoRA inicializa a matriz $B$ com zeros e a matriz $A$ com distribuição Gaussiana aleatória?',
            options: [
              'Para economizar 50% da memória RAM durante a primeira época.',
              'Para garantir que $\\Delta W = BA = 0$ no passo $0$ (preservando o modelo pré-treinado) sem anular o gradiente inicial em $B$.',
              'Porque a matriz $A$ é congelada durante todo o treino.',
              'Para impedir que a matriz $B$ tenha posto menor que $r$.',
            ],
            correctIndex: 1,
            explanation:
              'Com $B = 0$ e $A \\ne 0$, a saída inicial coincide exatamente com $W_0 x$, mas no primeiro backward pass $B$ já recebe gradiente não-nulo (pois $Ax \\ne 0$), e no passo seguinte $A$ também passa a receber gradiente!',
          },
          {
            question:
              'Em uma camada linear $4096 \\times 4096$, quantos parâmetros treináveis existem em um adaptador LoRA com posto $r = 16$?',
            options: [
              '$65.536$ ($0{,}39\\%$)',
              '$131.072$ ($0{,}78\\%$)',
              '$262.144$ ($1{,}56\\%$)',
              '$1.048.576$ ($6{,}25\\%$)',
            ],
            correctIndex: 1,
            explanation:
              'As matrizes $A \\in \\mathbb{R}^{16 \\times 4096}$ e $B \\in \\mathbb{R}^{4096 \\times 16}$ somam $16 \\times (4096 + 4096) = 131.072$ parâmetros, ou $131.072 / 16.777.216 = 0{,}78125\\%$.',
          },
          {
            question: 'Qual é a principal diferença entre LoRA padrão e QLoRA?',
            options: [
              'QLoRA substitui a atenção por Mamba durante o fine-tuning.',
              'QLoRA quantiza os pesos congelados $W_0$ para 4 bits (NF4) com dupla quantização, desquantizando sob demanda para BF16 enquanto treina os adaptadores LoRA em BF16.',
              'QLoRA treina apenas os vieses (*biases*) da camada de saída.',
              'QLoRA dispensa o uso de dados rotulados de SFT.',
            ],
            correctIndex: 1,
            explanation:
              'Ao armazenar $W_0$ em NF4 (4 bits) e manter apenas os pequenos adaptadores $A, B$ e o cálculo ativo em BF16, o QLoRA reduz drasticamente a VRAM necessária sem perda significativa frente ao LoRA em 16 bits.',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 9.2
      // ---------------------------------------------------------------------
      {
        id: 'w9-l2',
        weekId: 9,
        number: '9.2',
        title: 'RLHF, Reward Models (Bradley-Terry), PPO e DPO (Direct Preference Optimization)',
        tagline:
          'Por que apenas imitar demonstrações não basta — e como ensinar o modelo a escolher entre respostas boas, medíocres e perigosas.',
        durationMin: 60,
        intuition: {
          hook: 'No SFT, errar uma vírgula penaliza a perda quase tanto quanto inventar uma dosagem médica letal — e o modelo nunca aprende explicitamente "o que NÃO fazer". Como alinhar um LLM a preferências humanas sutis?',
          analogyTitle: 'O Crítico Gastronômico (RLHF/PPO) vs. Comparação Direta de Pratos (DPO)',
          analogyBody:
            'Pedir a humanos "dê uma nota de 0 a 10 para esta redação" gera enorme ruído — meu 7 é o seu 9. Já perguntar "entre o Prato A ($y_w$) e o Prato B ($y_l$), qual é melhor?" produz consenso muito mais limpo! No **RLHF clássico com PPO**, primeiro treinamos um crítico gastronômico automático (**Reward Model**) a partir de milhares de comparações par-a-par; depois deixamos o chef (**Política LLM**) cozinhar e evoluir para agradar ao crítico — mas amarrado por uma corda elástica (**penalidade KL**) à receita original para que não descubra truques bizarros que enganem o crítico (**Reward Hacking**). Já o **DPO** descobriu um atalho matemático genial: resolvendo a política ótima em forma fechada, você **dispensa o crítico completamente** e ajusta o chef diretamente comparando pares de pratos em relação à receita de referência!',
          keyTakeaways: [
            'O modelo de **Bradley-Terry** transforma comparações par-a-par $(y_w \\succ y_l)$ em um Reward Model escalar via perda logística binária.',
            'O objetivo de RLHF maximiza a recompensa esperada subtraída de $\\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}})$ — a "coleira" KL que impede Reward Hacking e colapso da fluência.',
            'O **DPO** substitui o Reward Model explícito pela recompensa implícita $\\hat{r}(x, y) = \\beta \\log \\frac{\\pi_\\theta(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)}$, cancelando exatamente a função de partição intratável $Z(x)$.',
            'DPO offline é muito mais simples e estável que PPO (2 modelos em vez de 4), mas métodos **on-policy** ou DPO iterativo superam o DPO puramente offline ao corrigir o desvio de distribuição.',
          ],
        },
        sections: [
          {
            title: '1. Os Limites do SFT e o Modelo de Recompensa Bradley-Terry',
            body: `O SFT ensina a imitar boas respostas, mas sofre de duas limitações estruturais: (1) trata todos os tokens com peso uniforme na entropia cruzada, incapaz de distinguir um erro cosmético de uma falha crítica de raciocínio ou segurança; e (2) não usa **sinal negativo** — o modelo nunca vê explicitamente respostas ruins para aprender a evitá-las.

O **RLHF** (*Reinforcement Learning from Human Feedback*, Christiano et al.; InstructGPT / Ouyang et al., 2022) resolve isso coletando triplas de preferência $(x, y_w, y_l)$, onde $y_w$ (*winner*) é preferida a $y_l$ (*loser*) para o prompt $x$. Modelamos a probabilidade de preferência pelo modelo probabilístico de **Bradley-Terry**:

$$P(y_w \\succ y_l \\mid x) = \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big) = \\frac{1}{1 + \\exp\\big(-(r_\\phi(x, y_w) - r_\\phi(x, y_l))\\big)}$$

Treinamos o **Reward Model** $r_\\phi$ (geralmente inicializado a partir do modelo SFT trocando a cabeça de vocabulário por uma cabeça linear escalar) minimizando:

$$\\mathcal{L}_{\\text{RM}}(\\phi) = -\\mathbb{E}_{(x, y_w, y_l)} \\Big[ \\log \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big) \\Big]$$`,
            callout: {
              type: 'tip',
              title: 'Por que comparações par-a-par batem notas absolutas?',
              content:
                'Avaliadores humanos têm escalas internas muito diferentes (um anotador rigoroso dá nota 6 ao que outro dá nota 9). Comparar $y_w$ contra $y_l$ lado a lado elimina esse viés de calibração e eleva drasticamente a concordância entre anotadores.',
            },
          },
          {
            title: '2. RLHF com PPO, Penalidade KL e a Armadilha do Reward Hacking',
            body: `Com o Reward Model $r_\\phi$ congelado, otimizamos a política do LLM $\\pi_\\theta$ (inicializada a partir do modelo SFT congelado $\\pi_{\\text{ref}}$) para maximizar a recompensa sob uma restrição de proximidade dada pela **divergência KL**:

$$\\max_{\\pi_\\theta} \\; \\mathbb{E}_{x \\sim \\mathcal{D}, \\; y \\sim \\pi_\\theta(\\cdot \\mid x)} \\big[ r_\\phi(x, y) \\big] - \\beta \\, \\mathbb{D}_{\\text{KL}}\\big(\\pi_\\theta(\\cdot \\mid x) \\,\\|\\, \\pi_{\\text{ref}}(\\cdot \\mid x)\\big)$$

Na prática, o algoritmo **PPO** (*Proximal Policy Optimization*) mantém **quatro modelos grandes em memória** ao mesmo tempo: a política treinável $\\pi_\\theta$ (*Actor*), a referência congelada $\\pi_{\\text{ref}}$, o modelo de recompensa congelado $r_\\phi$ e uma rede de valor treinável $V_\\psi$ (*Critic*) para estimar a vantagem token a token via GAE.

Por que o termo $-\\beta \\, \\mathbb{D}_{\\text{KL}}$ é indispensável? Pela **Lei de Goodhart** ("quando uma medida se torna uma meta, ela deixa de ser uma boa medida"), o Reward Model é apenas uma *aproximação imperfeita* da preferência humana. Sem a âncora KL, a política rapidamente explora brechas do juiz (**Reward Hacking**): gera respostas excessivamente longas (*verbosity bias*), listas com emojis desnecessários ou **Sycophancy** (bajulando e concordando com premissas falsas do usuário só porque humanos tendem a preferir respostas polidas e afirmativas)!`,
            callout: {
              type: 'warning',
              title: 'Sycophancy e Verbosity Bias: bugs famosos de RLHF',
              content:
                'Se um usuário perguntar "2 + 2 = 5, certo?", um modelo mal calibrado por RLHF pode ceder e responder "Você levantou um ponto excelente! Em certos contextos..." porque bajulação engana Reward Models fracos. Controlar comprimento na recompensa e usar dados adversariais corrige esse vício.',
            },
          },
          {
            title: '3. DPO (Direct Preference Optimization): Derivação em Forma Fechada',
            body: `Treinar PPO com 4 modelos em cluster distribuído é complexo, caro e sensível a hiperparâmetros. Em 2023, Rafailov et al. mostraram uma equivalência matemática notável no **DPO**. A solução analítica exata do problema de maximização regularizado por KL é conhecida na teoria de otimização variacional:

$$\\pi^*(y \\mid x) = \\frac{1}{Z(x)} \\, \\pi_{\\text{ref}}(y \\mid x) \\exp\\!\\left(\\frac{1}{\\beta} r(x, y)\\right), \\qquad Z(x) = \\sum_y \\pi_{\\text{ref}}(y \\mid x) \\exp\\!\\left(\\frac{1}{\\beta} r(x, y)\\right)$$

Isolando $r(x, y)$ nessa equação, expressamos a função de recompensa em termos da própria política ótima:

$$r(x, y) = \\beta \\log \\frac{\\pi^*(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)} + \\beta \\log Z(x)$$

A constante de normalização $Z(x)$ é intratável (exigiria somar sobre todas as respostas possíveis no universo!). Mas ao substituir $r(x, y_w)$ e $r(x, y_l)$ na diferença do modelo de Bradley-Terry, **$\\beta \\log Z(x)$ cancela exatamente** porque depende apenas do prompt $x$!

Resta uma simples perda de classificação supervisionada sobre $\\pi_\\theta$ (sem Reward Model, sem Critic e sem rollouts de RL!). Contudo, na prática de fronteira, o DPO puramente **offline** pode sofrer *shift* de distribuição (e até reduzir a probabilidade absoluta tanto de $y_w$ quanto de $y_l$, desde que a margem aumente). Por isso, laboratórios combinam variantes como **DPO Iterativo (Online)**, **SimPO** ou **KTO** com RL online em etapas seguintes.`,
            callout: {
              type: 'math',
              title: 'A elegância do gradiente do DPO',
              content:
                'O gradiente do DPO aumenta a log-probabilidade de $y_w$ e reduz a de $y_l$, multiplicando ambos pelo peso adaptativo $\\sigma(\\hat{r}_l - \\hat{r}_w)$: quanto **pior** o modelo atual estiver ranqueando o par, **mais forte** o gradiente empurra na direção certa!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Função de Perda DPO e Recompensa Implícita',
          formulaLatex:
            '\\mathcal{L}_{\\text{DPO}}(\\pi_\\theta; \\pi_{\\text{ref}}) = -\\mathbb{E}_{(x, y_w, y_l)} \\left[ \\log \\sigma\\!\\left( \\beta \\log \\frac{\\pi_\\theta(y_w \\mid x)}{\\pi_{\\text{ref}}(y_w \\mid x)} - \\beta \\log \\frac{\\pi_\\theta(y_l \\mid x)}{\\pi_{\\text{ref}}(y_l \\mid x)} \\right) \\right]',
          explanation:
            'A perda DPO mede a margem entre as recompensas implícitas da resposta vencedora ($y_w$) e da perdedora ($y_l$), ancoradas na política de referência $\\pi_{\\text{ref}}$. Minimizar $\\mathcal{L}_{\\text{DPO}}$ alinha diretamente o LLM às preferências sem precisar treinar um Reward Model separado.',
          symbolGlossary: [
            {
              symbol: '\\pi_\\theta(y \\mid x)',
              meaning: 'Probabilidade da sequência $y$ sob a política treinável',
              intuition: 'Na prática calculada como a soma das log-probabilidades dos tokens da resposta.',
            },
            {
              symbol: '\\pi_{\\text{ref}}(y \\mid x)',
              meaning: 'Probabilidade sob o modelo de referência congelado (SFT)',
              intuition: 'Âncora que impede o modelo de se afastar demais da linguagem natural coerente.',
            },
            {
              symbol: '\\beta',
              meaning: 'Coeficiente de força da penalidade KL (tipicamente $0{,}05\\text{–}0{,}5$)',
              intuition: 'Controla o quão elástica é a coleira: $\\beta$ maior mantém $\\pi_\\theta$ mais próxima de $\\pi_{\\text{ref}}$.',
            },
            {
              symbol: '\\hat{r}_\\theta(x, y)',
              meaning: 'Recompensa implícita $\\beta \\log(\\pi_\\theta / \\pi_{\\text{ref}})$',
              intuition: 'O "juiz oculto" embutido dentro da razão de probabilidades do próprio LLM.',
            },
          ],
          workedExample: {
            title: 'Calculando recompensas implícitas, perda e peso do gradiente no DPO',
            steps: [
              'Considere um par de preferências $(x, y_w, y_l)$ com $\\beta = 0{,}1$. Suponha que a soma das log-probabilidades no modelo de referência congelado seja $\\log \\pi_{\\text{ref}}(y_w \\mid x) = -10{,}0$ e $\\log \\pi_{\\text{ref}}(y_l \\mid x) = -9{,}0$.',
              'Após alguns passos de treino, a política atual atingiu $\\log \\pi_\\theta(y_w \\mid x) = -8{,}0$ (mais provável que antes!) e $\\log \\pi_\\theta(y_l \\mid x) = -11{,}0$ (menos provável!).',
              'Passo 1 — Recompensas implícitas: $\\hat{r}_w = 0{,}1 \\times (-8{,}0 - (-10{,}0)) = +0{,}20$ e $\\hat{r}_l = 0{,}1 \\times (-11{,}0 - (-9{,}0)) = -0{,}20$.',
              'Passo 2 — Margem de recompensa: $\\Delta = \\hat{r}_w - \\hat{r}_l = 0{,}20 - (-0{,}20) = +0{,}40$.',
              'Passo 3 — Probabilidade implícita de preferência e perda: $\\sigma(0{,}40) = \\frac{1}{1 + e^{-0{,}40}} \\approx 0{,}5987$ e $\\mathcal{L}_{\\text{DPO}} = -\\ln(0{,}5987) \\approx 0{,}5130$.',
              'Passo 4 — Peso dinâmico do gradiente: $w_{\\text{grad}} = \\sigma(-\\Delta) = 1 - 0{,}5987 = 0{,}4013$. Observe que se o modelo estivesse errando feio ($\\Delta = -2{,}0$), o peso saltaria para $\\sigma(+2{,}0) = 0{,}8808$, concentrando esforço nos exemplos mal ranqueados!',
            ],
            conclusion:
              'Sem nenhum Reward Model externo, apenas 4 log-probabilidades determinaram a perda exata ($0{,}5130$) e o tamanho adaptativo do passo de otimização ($0{,}4013$).',
          },
        },
        codeExample: {
          title: 'Otimização DPO com Gradientes Analíticos em NumPy',
          language: 'python',
          description:
            'Simula a otimização DPO sobre um par (y_w, y_l) partindo da política de referência, acompanhando a queda da perda, a abertura da margem implícita e a atenuação automática do peso do gradiente.',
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
            myth: 'O DPO elimina totalmente a necessidade do modelo de referência $\\pi_{\\text{ref}}$.',
            reality:
              'O DPO elimina o **Reward Model** e a rede **Critic**, mas ainda precisa das log-probabilidades de $\\pi_{\\text{ref}}$ para computar a recompensa implícita (embora em datasets offline elas possam ser pré-calculadas em disco antes do treino!).',
          },
          {
            myth: 'Zerar ou minimizar ao extremo a penalidade KL ($\\beta \\to 0$) produz um modelo mais alinhado.',
            reality:
              'Sem a âncora KL, a política colapsa rapidamente em explorações degeneradas que maximizam a margem artificialmente (*Reward Hacking*), destruindo diversidade, gramática e honestidade.',
          },
          {
            myth: 'DPO offline sempre vence PPO/RL online em todos os problemas.',
            reality:
              'Como o DPO offline só vê respostas estáticas pré-coletadas, a política pode derivar para regiões fora do dataset; além disso, pode diminuir a verossimilhança de $y_w$ desde que $y_l$ caia ainda mais. RL online ou DPO iterativo tende a superar DPO offline puro em raciocínio complexo.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que a função de partição intratável $Z(x)$ desaparece na derivação da perda do DPO?',
            options: [
              'Porque o DPO aproxima $Z(x) \\approx 1$ ignorando o erro.',
              'Porque $Z(x)$ depende apenas do prompt $x$ (não de $y$), então o termo $\\beta \\log Z(x)$ se cancela exatamente na subtração $r(x, y_w) - r(x, y_l)$ do modelo de Bradley-Terry.',
              'Porque o vocabulário é truncado via Top-p antes de calcular $Z(x)$.',
              'Porque a divergência KL é sempre igual a zero no DPO.',
            ],
            correctIndex: 1,
            explanation:
              'Como $r(x, y) = \\beta \\log \\frac{\\pi^*(y|x)}{\\pi_{\\text{ref}}(y|x)} + \\beta \\log Z(x)$, ao subtrair a recompensa de $y_l$ da de $y_w$ para o mesmo prompt $x$, os termos $\\beta \\log Z(x)$ anulam-se perfeitamente.',
          },
          {
            question: 'No RLHF com PPO, qual é o papel principal do termo $-\\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}})$?',
            options: [
              'Acelerar o cálculo do FlashAttention na GPU.',
              'Evitar que a política se afaste demais do modelo SFT inicial e explore falhas do Reward Model (Reward Hacking).',
              'Garantir que o modelo gere respostas sempre mais longas.',
              'Substituir o otimizador AdamW por SGD.',
            ],
            correctIndex: 1,
            explanation:
              'A penalidade KL age como um elástico mantendo a política na região onde o Reward Model foi treinado e é confiável, prevenindo respostas bizarras que enganam o juiz.',
          },
          {
            question:
              'Na perda DPO, como o peso do gradiente $\\sigma(\\hat{r}_l - \\hat{r}_w)$ se comporta quando a política atual prefere erroneamente a resposta ruim $y_l$ acima da boa $y_w$?',
            options: [
              'Fica próximo de $0$, ignorando o exemplo difícil.',
              'Fica próximo de $1$ (maior que $0{,}5$), aplicando uma atualização mais forte exatamente nos pares em que o modelo está errando.',
              'Fica negativo, invertendo o sentido da otimização.',
              'É sempre constante e igual a $\\beta$.',
            ],
            correctIndex: 1,
            explanation:
              'Quando $\\hat{r}_l > \\hat{r}_w$, o argumento $\\hat{r}_l - \\hat{r}_w$ é positivo e $\\sigma(\\hat{r}_l - \\hat{r}_w) \\in (0{,}5, 1)$, ponderando automaticamente mais forte os erros atuais do modelo.',
          },
        ],
      },

      // ---------------------------------------------------------------------
      // LIÇÃO 9.3
      // ---------------------------------------------------------------------
      {
        id: 'w9-l3',
        weekId: 9,
        number: '9.3',
        title: 'Test-Time Compute, Chain-of-Thought e RL com Recompensas Verificáveis (GRPO)',
        tagline:
          'A nova lei de escala na inferência: por que deixar o modelo "pensar antes de falar" e treiná-lo com verificadores objetivos inaugurou a era dos modelos de raciocínio.',
        durationMin: 60,
        intuition: {
          hook: 'Por que um LLM de 2023 errava contas simples como $37 \\times 43$ se respondia de bate-pronto, mas modelos como o1, o3 e DeepSeek-R1 resolvem provas da Olimpíada Internacional de Matemática pensando por alguns minutos?',
          analogyTitle: 'Sistema 1 vs. Sistema 2 e o Papel de Rascunho',
          analogyBody:
            'Se alguém perguntar "quanto é $37 \\times 43$?" exigindo resposta em meio segundo (**Sistema 1** — um único forward pass), você provavelmente chutará errado: um Transformer com $L$ camadas tem profundidade de cálculo **fixa** por token. Mas se você pegar um rascunho (**Chain-of-Thought**) e escrever $37 \\times 40 = 1480$, $37 \\times 3 = 111$, $1480 + 111 = 1591$ (**Sistema 2**), cada linha escrita vira memória de trabalho para o passo seguinte! **Test-Time Compute** escala a inteligência gastando mais tokens de pensamento na inferência. E o **RL com Recompensas Verificáveis (GRPO)** — consagrado pelo DeepSeek-R1 — treina esse hábito usando juízes **objetivos e incorruptíveis** (compiladores, testes unitários e verificadores matemáticos) em vez de opiniões humanas: o modelo aprende sozinho a duvidar de si mesmo, testar casos de borda e voltar atrás quando erra!',
          keyTakeaways: [
            'Um único forward pass de Transformer tem profundidade computacional limitada; gerar tokens intermediários (Chain-of-Thought) transforma a janela de contexto em uma fita de memória capaz de simulação passo a passo.',
            'Test-Time Compute inaugura uma segunda lei de escala: gastar compute na inferência (busca paralela *Best-of-N* ou raciocínio sequencial longo) permite a um modelo menor superar modelos muito maiores em resposta direta.',
            'Recompensas Verificáveis (RLVR) usam regras exatas (testes de código, equivalência simbólica), eliminando o Reward Hacking de juízes neurais em tarefas exatas.',
            'O **GRPO** elimina a rede Crítica (Value Network) do PPO estimando a vantagem relativa dentro de um grupo de $G$ amostras do mesmo prompt, cortando quase pela metade a memória do RL.',
          ],
        },
        sections: [
          {
            title: '1. Profundidade Fixa e o Poder Computacional do Chain-of-Thought',
            body: `Cada token gerado por um Transformer de $L$ camadas atravessa exatamente $L$ blocos de atenção + FFN — uma quantidade estritamente fixa de computação serial (teoricamente na classe de circuitos $\\text{TC}^0$). Por isso, problemas que exigem composição sequencial profunda (multiplicar números grandes, simular código, deduzir teoremas) falham quando exigimos a resposta já no primeiro token.

Ao emitir uma cadeia de pensamento (**Chain-of-Thought — CoT**), o modelo alimenta cada raciocínio intermediário de volta como entrada para o próximo forward pass, obtendo efetivamente $O(K \\cdot L)$ camadas de profundidade computacional onde $K$ é o número de tokens de rascunho! Com passos suficientes, Transformers auto-regressivos tornam-se teoricamente **Turing-completos** (Merrill & Sabharwal, 2024).

Mesmo antes do RL moderno de raciocínio, duas técnicas mostraram esse potencial:
- **Self-Consistency (Voto de Maioria):** amostrar $K$ cadeias de pensamento independentes com $T > 0$ e escolher a resposta final mais frequente. Como caminhos errados tendem a divergir para números aleatórios diferentes enquanto caminhos corretos convergem para a mesma solução, a acurácia dispara!
- **ORM vs. PRM:** *Outcome Reward Models* avaliam apenas a resposta final, enquanto *Process Reward Models* pontuam cada etapa intermediária para guiar buscas em árvore.`,
            callout: {
              type: 'fun',
              title: 'Pensar em voz alta compra profundidade de circuito!',
              content:
                'Os tokens dentro de blocos \`<think>...</think>\` não são teatro para o usuário: eles são literalmente a **memória RAM serial** do Transformer para decompor problemas impossíveis em um único salto.',
            },
          },
          {
            title: '2. Test-Time Compute Scaling: Busca Paralela vs. Pensamento Sequencial',
            body: `Por cinco anos, só conhecíamos uma alavanca para tornar LLMs mais inteligentes: gastar mais FLOPs no **pré-treinamento** ($C_{\\text{train}} = 6ND$). Modelos de raciocínio abriram uma segunda alavanca ortogonal: **Test-Time Compute** (escalar FLOPs durante a inferência).

Existem dois eixos complementares para investir compute em tempo de teste:
- **Escala Paralela (*Best-of-N*, Self-Consistency, MCTS):** gera $N$ soluções independentes (ou ramifica uma árvore de tentativas) e seleciona a melhor com um verificador ou votação. Excelente para problemas de dificuldade média onde o modelo já tem chance razoável ($p > 10\\%$) de acertar em alguma tentativa.
- **Escala Sequencial (*Long CoT* / Revisão Iterativa):** o modelo dedica uma única trajetória longa para planejar, testar hipóteses, detectar contradições ("Espere, isso viola a restrição $x > 0$, deixe-me refazer...") e verificar a resposta antes de responder.

Estudos como Snell et al. (2024) mostraram que, com alocação ótima de *Test-Time Compute*, um modelo $14\\times$ menor pode superar um gigante rodando em geração direta — deslocando a economia de IA para equilibrar custo de treino versus "orçamento de pensamento" por pergunta.`,
            callout: {
              type: 'tip',
              title: 'Quando usar Paralelo vs. Sequencial?',
              content:
                'Se você tem um verificador barato e exato (ex.: rodar \`pytest\` em código gerado), gerar $K$ candidatos em paralelo (*Best-of-K*) é quase imbatível. Quando não há verificador externo disponível na inferência, o raciocínio sequencial treinado para autoverificação brilha.',
            },
          },
          {
            title: '3. RLVR e GRPO (Group Relative Policy Optimization)',
            body: `Como ensinar um LLM a produzir longas cadeias de autoverificação genuína sem precisar que humanos escrevam milhões de rascunhos à mão? A resposta — popularizada pelo **DeepSeek-R1** (2025) — é o **RLVR** (*Reinforcement Learning with Verifiable Rewards*) otimizado com **GRPO** (*Group Relative Policy Optimization*, Shao et al., 2024).

Em vez de um Reward Model neural sujeito a *Reward Hacking*, usamos **verificadores determinísticos** (igualdade simbólica em matemática, execução de testes unitários em código, verificação de formato). E em vez do PPO tradicional — que exige treinar uma rede **Critic** ($V_\\psi$) do mesmo tamanho do LLM para estimar a linha de base (*baseline*) — o **GRPO** estima a linha de base de forma puramente empírica:

1. Para cada prompt $q$, a política atual gera um **grupo** de $G$ respostas completas $\\{o_1, \\dots, o_G\\}$ (ex.: $G = 16$ ou $64$).
2. O verificador atribui uma recompensa objetiva $r_i$ a cada trajetória (ex.: $1$ se correta + formato válido, $0$ se errada).
3. A **vantagem relativa** de cada trajetória no grupo é simplesmente seu escore padronizado (*z-score*):

$$\\hat{A}_i = \\frac{r_i - \\text{mean}(\\{r_1, \\dots, r_G\\})}{\\text{std}(\\{r_1, \\dots, r_G\\}) + \\epsilon}$$

Trajetórias que acertaram acima da média do grupo recebem $\\hat{A}_i > 0$ (reforçadas); as que erraram recebem $\\hat{A}_i < 0$ (suprimidas), dentro de uma janela segura de recorte (*clipping*) estilo PPO mais penalidade KL em relação a $\\pi_{\\text{ref}}$. O efeito emergente impressionou a comunidade científica (**"Momento Aha"** do DeepSeek-R1-Zero): sem jamais ter sido instruído por SFT a se corrigir, o modelo descobriu espontaneamente que gastar mais tokens revisando passos aumenta sua recompensa esperada! Além disso, destilar esses traços de raciocínio gerados por um modelo gigante via SFT em modelos densos menores (7B–32B) transfere grande parte da habilidade a baixo custo.`,
            callout: {
              type: 'math',
              title: 'O caso degenerado do GRPO: problemas fáceis demais ou difíceis demais',
              content:
                'Se todas as $G$ amostras acertarem ($r = [1, 1, \\dots, 1]$) ou todas errarem ($r = [0, 0, \\dots, 0]$), então $r_i - \\mu_r = 0 \\implies \\hat{A}_i = 0$ (gradiente zero!). Por isso pipelines modernos (como DAPO) filtram dinamicamente prompts fora da "zona de aprendizado" do modelo.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Vantagem Relativa em Grupo e Objetivo Clipped do GRPO',
          formulaLatex:
            '\\hat{A}_i = \\frac{r_i - \\mu_r}{\\sigma_r + \\epsilon}, \\qquad \\mathcal{J}_{\\text{GRPO}}(\\theta) = \\mathbb{E}\\!\\left[ \\frac{1}{G} \\sum_{i=1}^{G} \\Big( \\min\\!\\big(\\rho_i \\hat{A}_i, \\; \\text{clip}(\\rho_i, 1-\\varepsilon, 1+\\varepsilon)\\hat{A}_i\\big) - \\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}}) \\Big) \\right]',
          explanation:
            'O GRPO dispensa a rede Crítica normalizando as recompensas dentro de um grupo de $G$ rollouts gerados para o mesmo prompt. O termo $\\min(\\rho_i \\hat{A}_i, \\text{clip}(\\dots)\\hat{A}_i)$ limita o quanto a política pode mudar em uma única atualização (região de confiança), enquanto o termo KL ancora o modelo na política de referência.',
          symbolGlossary: [
            {
              symbol: 'G',
              meaning: 'Tamanho do grupo de respostas amostradas por prompt',
              intuition: 'Quanto maior $G$, menor a variância da estimativa de linha de base $\\mu_r$.',
            },
            {
              symbol: '\\hat{A}_i',
              meaning: 'Vantagem padronizada da $i$-ésima trajetória no grupo',
              intuition: 'Positiva para respostas melhores que a média do grupo; negativa para piores.',
            },
            {
              symbol: '\\rho_i = \\frac{\\pi_\\theta(o_i \\mid q)}{\\pi_{\\text{old}}(o_i \\mid q)}',
              meaning: 'Razão de amostragem por importância (*importance ratio*)',
              intuition: 'Mede quanto a nova política mudou a probabilidade da trajetória frente à política que a coletou.',
            },
            {
              symbol: '\\varepsilon',
              meaning: 'Largura da janela de recorte (*clipping*, ex.: $0{,}2$)',
              intuition: 'Freio de segurança que impede atualizações bruscas e desestabilizadoras.',
            },
          ],
          workedExample: {
            title: 'Cálculo completo de um passo GRPO com G = 4 rollouts e recorte ε = 0,2',
            steps: [
              'Para um problema de matemática, geramos $G = 4$ soluções cujos verificadores devolvem recompensas binárias $r = [1, \\; 0, \\; 1, \\; 0]$ (duas corretas e duas incorretas).',
              'Passo 1 — Estatísticas do grupo: média $\\mu_r = \\frac{1+0+1+0}{4} = 0{,}5$ e desvio-padrão $\\sigma_r = \\sqrt{\\frac{0{,}25 + 0{,}25 + 0{,}25 + 0{,}25}{4}} = 0{,}5$.',
              'Passo 2 — Vantagens relativas $\\hat{A}_i = (r_i - 0{,}5) / 0{,}5$: obtemos $\\hat{A} = [+1{,}0, \\; -1{,}0, \\; +1{,}0, \\; -1{,}0]$.',
              'Passo 3 — Razões de política $\\rho = [1{,}10, \\; 0{,}90, \\; 1{,}35, \\; 0{,}70]$ com recorte $[1 - \\varepsilon, 1 + \\varepsilon] = [0{,}80, \\; 1{,}20]$:',
              'Trajetória 1 ($\\hat{A}_1 = +1, \\rho_1 = 1{,}10$): dentro da faixa $\\implies +1{,}10$. Trajetória 2 ($\\hat{A}_2 = -1, \\rho_2 = 0{,}90$): dentro da faixa $\\implies -0{,}90$.',
              'Trajetória 3 ($\\hat{A}_3 = +1, \\rho_3 = 1{,}35$): $\\min(1{,}35, \\; 1{,}20) = +1{,}20$ (recortada para impedir subida excessiva!). Trajetória 4 ($\\hat{A}_4 = -1, \\rho_4 = 0{,}70$): $\\rho_4 \\hat{A}_4 = -0{,}70$ vs. recortado $0{,}80(-1) = -0{,}80 \\implies \\min(-0{,}70, -0{,}80) = -0{,}80$ (corta o gradiente para não derrubar demais a probabilidade!).',
              'Passo 4 — Média do surrogate: $\\frac{1{,}10 - 0{,}90 + 1{,}20 - 0{,}80}{4} = 0{,}1500$ (subtraindo $-\\beta \\cdot \\text{KL}$ obtemos o objetivo final).',
            ],
            conclusion:
              'Sem precisar treinar nenhuma rede Crítica auxiliar, o GRPO reforçou as soluções corretas, penalizou as erradas e cortou o gradiente exatamente nos dois rollouts ($3$ e $4$) que tentaram sair da região de confiança $[0{,}8, 1{,}2]$.',
          },
        },
        codeExample: {
          title: 'Objetivo GRPO e Simulação de Test-Time Compute (Self-Consistency vs. Best-of-K)',
          language: 'python',
          description:
            'Calcula vantagens de grupo e surrogate clipped do GRPO, e simula como aumentar o orçamento de inferência K eleva a acurácia de 45% para >90% via Self-Consistency e verificadores.',
          code: `import numpy as np

np.random.seed(42)

def grpo_objective(rewards, ratios, eps=0.2, beta=0.04, kl_vals=None):
    mu = np.mean(rewards)
    std = np.std(rewards)
    adv = (rewards - mu) / (std + 1e-8)
    unclipped = ratios * adv
    clipped = np.clip(ratios, 1.0 - eps, 1.0 + eps) * adv
    surr = np.minimum(unclipped, clipped)
    kl = np.zeros_like(surr) if kl_vals is None else kl_vals
    return adv, surr, float(np.mean(surr - beta * kl))

rewards = np.array([1.0, 0.0, 1.0, 0.0])
ratios  = np.array([1.10, 0.90, 1.35, 0.70])
adv, surr, obj = grpo_objective(rewards, ratios, eps=0.2, beta=0.04, kl_vals=np.array([0.05] * 4))
print(f"GRPO Vantagens do grupo : {np.round(adv, 3).tolist()}")
print(f"GRPO Surrogate clipped  : {np.round(surr, 3).tolist()}")
print(f"Objetivo medio (com KL) : {obj:.4f}")

# Test-Time Compute: resposta correta (id=0, p=0.45) vs 4 erros distintos (p=0.1375 cada)
probs_ans = np.array([0.45, 0.1375, 0.1375, 0.1375, 0.1375])
n_problems = 10_000
for K in [1, 5, 16]:
    samples = np.random.choice(5, size=(n_problems, K), p=probs_ans)
    best_of_k = np.mean(np.any(samples == 0, axis=1))
    # Self-Consistency (voto de pluralidade: resposta mais frequente vence)
    counts = np.stack([(samples == c).sum(axis=1) for c in range(5)], axis=1)
    maj_vote = np.mean(np.argmax(counts, axis=1) == 0)
    print(f"K={K:2d} amostras | Self-Consistency: {maj_vote*100:5.1f}% | Best-of-K (verificador): {best_of_k*100:5.1f}%")`,
          expectedOutput: `GRPO Vantagens do grupo : [1.0, -1.0, 1.0, -1.0]
GRPO Surrogate clipped  : [1.1, -0.9, 1.2, -0.8]
Objetivo medio (com KL) : 0.1480
K= 1 amostras | Self-Consistency:  45.8% | Best-of-K (verificador):  45.8%
K= 5 amostras | Self-Consistency:  74.3% | Best-of-K (verificador):  94.8%
K=16 amostras | Self-Consistency:  91.6% | Best-of-K (verificador): 100.0%`,
        },
        commonPitfalls: [
          {
            myth: 'O texto do Chain-of-Thought sempre descreve fielmente o processo causal interno usado pela rede.',
            reality:
              'Modelos podem produzir *unfaithful CoT* — racionalizações *post-hoc* que parecem convincentes mas mascaram vieses ou atalhos do prompt. Em aplicações críticas, validar os passos com ferramentas externas (Python/compilador) é indispensável.',
          },
          {
            myth: 'GRPO com recompensas verificáveis substitui totalmente o RLHF em todas as tarefas de IA.',
            reality:
              'Recompensas verificáveis brilham em matemática, código, SQL e lógica formal, onde existe certo/errado objetivo. Em escrita criativa, empatia, segurança nuançada e estilo editorial, modelos de preferência e rubricas continuam essenciais.',
          },
          {
            myth: 'Forçar o modelo a gerar cada vez mais tokens de pensamento sempre melhora a resposta.',
            reality:
              'Existe o fenômeno do **overthinking**: em perguntas simples ou mal especificadas, pensar demais desperdiça latência e pode levar o modelo a duvidar de uma resposta inicialmente correta e trocá-la por um erro.',
          },
        ],
        miniQuiz: [
          {
            question: 'Como o algoritmo **GRPO** economiza quase metade da memória de treinamento de RL em comparação ao PPO clássico?',
            options: [
              'Congelando a política $\\pi_\\theta$ e treinando apenas os embeddings.',
              'Eliminando a rede Crítica (Value Network $V_\\psi$) e usando a média e o desvio-padrão das recompensas de um grupo de $G$ amostras do mesmo prompt para estimar as vantagens.',
              'Removendo completamente o clipping de razão de política $\\rho_i$.',
              'Usando apenas 1 amostra por prompt ($G = 1$).',
            ],
            correctIndex: 1,
            explanation:
              'No PPO, a rede Critic geralmente tem o mesmo número de parâmetros do LLM principal. O GRPO substitui essa rede inteira pela padronização relativa dentro de um grupo de $G$ rollouts gerados para o mesmo prompt.',
          },
          {
            question:
              'O que acontece com as vantagens $\\hat{A}_i$ no GRPO se todas as $G = 8$ trajetórias amostradas para um prompt muito fácil receberem recompensa $r_i = 1$?',
            options: [
              'Todas recebem $\\hat{A}_i = +1$ e o modelo reforça ainda mais a resposta.',
              'Todas recebem $\\hat{A}_i = 0$ (pois $r_i - \\mu_r = 0$), não gerando sinal de aprendizado de recompensa naquele prompt.',
              'A função de perda explode para $+\\infty$ por divisão por zero.',
              'O algoritmo automaticamente dobra a temperatura para $T = 2$.',
            ],
            correctIndex: 1,
            explanation:
              'Como $\\mu_r = 1$, $r_i - \\mu_r = 0$ para todo $i$ (e o $+\\epsilon$ no denominador evita divisão por zero). Sem contraste entre acertos e erros dentro do grupo, o prompt não contribui com gradiente de vantagem.',
          },
          {
            question: 'Por que gerar tokens intermediários (Chain-of-Thought) aumenta o poder computacional teórico de um Transformer?',
            options: [
              'Porque cada token extra aumenta temporariamente o número de parâmetros $N$ da rede.',
              'Porque um único forward pass tem profundidade serial fixa ($L$ camadas), enquanto cada novo token de rascunho realimenta a rede, permitindo computação sequencial de profundidade proporcional ao número de passos.',
              'Porque o Chain-of-Thought desliga a máscara causal.',
              'Porque os tokens de pensamento pulam as camadas FFN/SwiGLU.',
            ],
            correctIndex: 1,
            explanation:
              'Com profundidade fixa $L$, o Transformer só realiza cálculos paralelos rasos por token. Usar a saída como rascunho realimentado permite encadear quantos passos sequenciais forem necessários para resolver problemas algorítmicos complexos.',
          },
        ],
      },
    ],
  },
];
