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
      'Do produto escalar da atenção aos blocos modernos (RoPE, Pre-RMSNorm, SwiGLU, GQA, MoE, Mamba) e às três famílias de Transformers: BERT, GPT, T5, cross-attention e embeddings de sentenças.',
    estimatedHours: '11–13 horas',
    difficulty: 'Avançado',
    accent: 'indigo',
    mathPrereq:
      'Álgebra Linear (multiplicação matricial, produto interno, similaridade de cosseno e rotações 2D), Probabilidade (média, variância e Softmax) e derivadas básicas.',
    learningGoals: [
      'Derivar e implementar Scaled Dot-Product Attention e Multi-Head Attention do zero, explicando estatisticamente o fator 1/sqrt(d_k).',
      'Compreender a geometria da codificação posicional (Sinusoidal vs. RoPE) e o papel da máscara causal em modelos auto-regressivos.',
      'Dominar os componentes estruturais de LLMs modernos: Pre-RMSNorm, SwiGLU, Grouped-Query Attention (GQA), roteamento esparso em Mixture of Experts (MoE) e modelos de espaço de estados (Mamba).',
      'Diferenciar arquiteturas Encoder-only (BERT), Decoder-only (GPT) e Encoder-Decoder (T5), implementar Cross-Attention e construir embeddings de sentenças com Mean Pooling e perda contrastiva.',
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
          'Como o produto escalar escalado superou o gargalo da recorrência sequencial e permitiu que cada token consulte toda a sequência em paralelo.',
        durationMin: 55,
        intuition: {
          hook: 'Na frase "O troféu não coube na mala porque **ele** era grande demais", como uma rede neural descobre que "ele" aponta para "troféu" e não para "mala"?',
          analogyTitle: 'A Biblioteca Inteligente com Busca Suave',
          analogyBody:
            'Imagine entrar em uma biblioteca segurando uma ficha de busca — sua **Query ($Q$)** ("procuro um substantivo masculino que não coube em algo"). Na lombada de cada livro (cada token da frase) existe uma etiqueta de índice — a **Key ($K$)** ("sujeito masculino: troféu", "recipiente feminino: mala"). Você compara sua ficha com todas as lombadas ao mesmo tempo: quanto mais compatíveis $Q$ e $K$, maior a nota de afinidade. Em vez de pegar apenas um livro, o Softmax transforma essas notas em pesos que somam $100\\%$ e você mistura o conteúdo das páginas — os **Values ($V$)** — na proporção da relevância. Já a **Multi-Head Attention** envia vários leitores especializados em paralelo para a mesma biblioteca: um acompanha concordância de gênero, outro liga sujeito ao verbo e outro rastreia referências entre frases.',
          keyTakeaways: [
            'Self-Attention conecta quaisquer dois tokens da sequência em caminho de comprimento $O(1)$, eliminando a dependência sequencial passo a passo das RNNs.',
            'Dividir $QK^\\top$ por $\\sqrt{d_k}$ mantém a variância dos logits (pontuações brutas antes do Softmax) em $O(1)$, evitando a saturação do Softmax e o desaparecimento de gradientes.',
            'Multi-Head Attention projeta o mesmo estado em $h$ subespaços menores ($d_k = d_{\\text{model}} / h$), capturando relações distintas em paralelo com o mesmo total de parâmetros.',
            'Sem codificação posicional externa, a atenção pura é equivariante a permutações: embaralhar a ordem da entrada apenas embaralha a saída na mesma ordem.',
          ],
        },
        sections: [
          {
            title: 'Do Gargalo Recorrente ao Grafo Completo de Dependências',
            body: `Antes do artigo *Attention Is All You Need* (Vaswani et al., 2017), arquiteturas como RNNs, LSTMs e GRUs processavam sequências **um token por vez**, comprimindo o histórico passado em um único vetor de estado oculto $h_t$. Esse desenho impunha dois limites estruturais importantes:

- **Gargalo de memória e gradiente:** conectar o token $1$ ao token $T$ exigia atravessar $T$ multiplicações sequenciais, fazendo os gradientes crescerem sem controle ou desaparecerem em longas distâncias.
- **Baixa paralelização no tempo:** para calcular $h_{500}$, a GPU precisava esperar $h_{499}$ terminar, deixando boa parte dos núcleos de cálculo ociosos durante o pré-treinamento.

A **Self-Attention** (autoatenção) remove essas duas barreiras de uma só vez. Dada uma matriz de entrada $X \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$ com $T$ tokens, cada token interage diretamente com todos os outros por meio de multiplicações matriciais densas (chamadas de \`GEMM\`, *General Matrix Multiply*), muito bem aproveitadas pelos núcleos matriciais das GPUs (*Tensor Cores*). O preço dessa conectividade global é o custo quadrático no comprimento da sequência: $O(T^2 d_{\\text{model}})$ em operações e $O(T^2)$ para armazenar a matriz de atenção explícita.`,
            callout: {
              type: 'tip',
              title: 'Caminho de comprimento O(1) vs. O(T)',
              content:
                'Em uma LSTM, o sinal entre duas palavras separadas por 1.000 tokens percorre 1.000 passos recorrentes. Na Self-Attention, a distância entre quaisquer dois tokens da janela de contexto é sempre **1 único salto**.',
            },
          },
          {
            title: 'Projeções Q, K, V e a Derivação Estatística do Fator 1/√d_k',
            body: `A partir das representações $X \\in \\mathbb{R}^{T \\times d_{\\text{model}}}$, três projeções lineares aprendidas geram papéis distintos para cada token:

$$Q = X W_Q, \\qquad K = X W_K, \\qquad V = X W_V$$

com $W_Q, W_K \\in \\mathbb{R}^{d_{\\text{model}} \\times d_k}$ e $W_V \\in \\mathbb{R}^{d_{\\text{model}} \\times d_v}$. O produto escalar $s_{ij} = q_i \\cdot k_j = \\sum_{r=1}^{d_k} q_{ir} k_{jr}$ produz os **logits** (pontuações brutas antes da normalização), medindo o alinhamento geométrico entre a consulta do token $i$ e a chave do token $j$.

Mas por que **precisamos** dividir esse produto por $\\sqrt{d_k}$ antes do Softmax? Suponha que as componentes de $q$ e $k$ sejam variáveis aleatórias independentes com média $0$ e variância $1$. Então:

$$\\mathbb{E}[q \\cdot k] = \\sum_{r=1}^{d_k} \\mathbb{E}[q_r]\\mathbb{E}[k_r] = 0, \\qquad \\text{Var}(q \\cdot k) = \\sum_{r=1}^{d_k} \\text{Var}(q_r)\\text{Var}(k_r) = d_k$$

Logo, o desvio-padrão do produto escalar cresce como $\\sqrt{d_k}$. Em modelos modernos com $d_k = 128$, os logits flutuam facilmente em torno de $\\pm 20$. Quando um vetor com diferenças grandes entra no Softmax, a exponencial concentra quase $100\\%$ da massa no maior elemento (vetor quase \`one-hot\`, ou seja, próximo de $1$ em uma posição e $0$ nas demais). Nessa região saturada, a **matriz Jacobiana** (matriz das derivadas parciais) do Softmax, $J = \\text{diag}(p) - p p^\\top$, fica quase nula, **enfraquecendo os gradientes** no backpropagation. Ao dividir por $\\sqrt{d_k}$, restauramos $\\text{Var}\\!\\left(\\frac{q \\cdot k}{\\sqrt{d_k}}\\right) = \\frac{d_k}{d_k} = 1$, independentemente da dimensão da cabeça.`,
            callout: {
              type: 'math',
              title: 'Regra da variância unitária',
              content:
                'Se $z = c \\cdot u$, então $\\text{Var}(z) = c^2 \\text{Var}(u)$. Para cancelar um fator $d_k$ na variância, multiplicamos o logit por $c = 1/\\sqrt{d_k}$, pois $(1/\\sqrt{d_k})^2 \\cdot d_k = 1$.',
            },
          },
          {
            title: 'Multi-Head Attention (MHA): Subespaços Especializados em Paralelo',
            body: `Uma única cabeça de atenção calcula apenas **uma** distribuição média de pesos por token. Se o token "quebrou" precisar olhar ao mesmo tempo para o sujeito ("o gato"), para o objeto ("o vaso") e para o marcador temporal ("ontem"), uma média única mistura os três sinais no mesmo vetor.

A **Multi-Head Attention** (atenção com múltiplas cabeças) resolve isso dividindo o espaço $d_{\\text{model}}$ em $h$ cabeças independentes de dimensão $d_k = d_v = d_{\\text{model}} / h$:

- Cada cabeça $m \\in \\{1, \\dots, h\\}$ possui projeções próprias $W_Q^{(m)}, W_K^{(m)}, W_V^{(m)} \\in \\mathbb{R}^{d_{\\text{model}} \\times d_k}$ e calcula sua própria atenção em paralelo.
- As $h$ saídas de dimensão $d_v$ são concatenadas de volta em $\\mathbb{R}^{T \\times d_{\\text{model}}}$.
- Uma projeção final $W_O \\in \\mathbb{R}^{d_{\\text{model}} \\times d_{\\text{model}}}$ combina linearmente as contribuições de todas as cabeças.

Observe um detalhe útil na contagem de parâmetros: como $h \\cdot d_k = d_{\\text{model}}$, a soma de parâmetros das projeções $W_Q, W_K, W_V, W_O$ é sempre $4 d_{\\text{model}}^2$, **independentemente** do número de cabeças $h$. Na prática, empilhamos todas as projeções $Q, K, V$ em matrizes únicas e aplicamos \`reshape\` + \`transpose\` para executar as $h$ cabeças em uma só multiplicação matricial em lote (*batched GEMM*) na GPU.`,
            callout: {
              type: 'fun',
              title: 'O que cabeças reais aprendem? Induction Heads',
              content:
                'Estudos de interpretabilidade mecanicista (Olsson et al., 2022) identificaram os circuitos de **Induction Heads**: uma cabeça em uma **camada anterior** copia informação do token precedente, e outra cabeça em uma **camada posterior** (não necessariamente consecutiva) detecta padrões do tipo \`[A][B] ... [A]\` e aumenta a chance de prever \`[B]\`. Há evidência causal forte de que esses circuitos sustentam boa parte do *In-Context Learning* em modelos pequenos, além de evidência correlacional relevante em modelos maiores.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Scaled Dot-Product Attention & Multi-Head Attention',
          formulaLatex:
            '\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V, \\qquad \\text{MHA}(X) = \\text{Concat}(\\text{head}_1, \\dots, \\text{head}_h) W_O',
          explanation:
            'Cada linha $i$ de $Q K^\\top / \\sqrt{d_k}$ contém as notas de afinidade normalizadas pela variância entre o token $i$ e todas as chaves $K$. O Softmax aplicado linha a linha converte essas notas em pesos não negativos que somam $1$, produzindo uma média ponderada das linhas de $V$. Na MHA, $h$ cabeças executam essa operação em subespaços distintos e depois são reunidas via $W_O$.',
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
              intuition: 'A informação semântica que o token entrega quando recebe atenção.',
            },
            {
              symbol: '\\sqrt{d_k}',
              meaning: 'Raiz quadrada da dimensão das chaves',
              intuition: 'Fator de escala que mantém a variância dos produtos escalares em $1$.',
            },
            {
              symbol: 'W_O \\in \\mathbb{R}^{(h d_v) \\times d_{\\text{model}}}',
              meaning: 'Matriz de projeção de saída',
              intuition: 'Combina as saídas independentes de todas as $h$ cabeças em um único vetor.',
            },
          ],
          workedExample: {
            title: 'Cálculo manual de Self-Attention para 2 tokens com d_k = 4',
            steps: [
              'Considere $T = 2$ tokens com $d_k = 4$ (logo $\\sqrt{d_k} = 2$) e $d_v = 2$: $Q = \\begin{pmatrix} 2 & 0 & 2 & 0 \\\\ 0 & 2 & 0 & 2 \\end{pmatrix}$, $K = \\begin{pmatrix} 1 & 0 & 1 & 0 \\\\ 0 & 1 & 0 & 1 \\end{pmatrix}$ e $V = \\begin{pmatrix} 10 & 0 \\\\ 0 & 20 \\end{pmatrix}$.',
              'Passo 1 — Produto escalar bruto $S = Q K^\\top$: para o token 1, $q_1 \\cdot k_1 = 2(1) + 0 + 2(1) + 0 = 4$ e $q_1 \\cdot k_2 = 0$. Por simetria, $S = \\begin{pmatrix} 4 & 0 \\\\ 0 & 4 \\end{pmatrix}$.',
              'Passo 2 — Escalonamento por $\\sqrt{d_k} = 2$: $S_{\\text{esc}} = S / 2 = \\begin{pmatrix} 2 & 0 \\\\ 0 & 2 \\end{pmatrix}$. Sem a divisão, $e^4 \\approx 54{,}6$ já daria $98{,}2\\%$ de concentração; após escalar, $e^2 \\approx 7{,}3891$.',
              'Passo 3 — Softmax por linha: na linha 1, $w_{11} = \\frac{e^2}{e^2 + e^0} = \\frac{7{,}3891}{8{,}3891} \\approx 0{,}8808$ e $w_{12} = \\frac{1}{8{,}3891} \\approx 0{,}1192$. Logo $W \\approx \\begin{pmatrix} 0{,}8808 & 0{,}1192 \\\\ 0{,}1192 & 0{,}8808 \\end{pmatrix}$.',
              'Passo 4 — Combinação ponderada $O = W V$: o token 1 recebe $0{,}8808 \\cdot [10, 0] + 0{,}1192 \\cdot [0, 20] = [8{,}8080, \\; 2{,}3841]$ e o token 2 recebe $[1{,}1920, \\; 17{,}6159]$.',
            ],
            conclusion:
              'Cada token absorve majoritariamente o valor de sua chave mais alinhada (88,08%), mantendo 11,92% de mistura contextual com o vizinho — o suficiente para gradientes saudáveis fluírem entre ambos.',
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
              'A atenção apenas roteia informações entre camadas; conexões residuais, camadas FFN/MLP e a magnitude dos vetores $V$ (não só os pesos $W$) alteram fortemente o resultado final. Atenção é pista útil, não prova causal isolada.',
          },
          {
            myth: 'Aumentar o número de cabeças $h$ mantendo $d_{\\text{model}}$ fixo multiplica o total de parâmetros do modelo.',
            reality:
              'Como $d_k = d_{\\text{model}} / h$, as matrizes empilhadas $W_Q, W_K, W_V, W_O$ continuam com dimensão $d_{\\text{model}} \\times d_{\\text{model}}$ cada — sempre $4 d_{\\text{model}}^2$ parâmetros no bloco de atenção, variando apenas a granularidade dos subespaços.',
          },
          {
            myth: 'Self-Attention entende automaticamente a ordem cronológica das palavras porque lê da esquerda para a direita.',
            reality:
              'O produto escalar $QK^\\top$ trata os tokens como um conjunto não ordenado. Sem codificação posicional ou máscara causal, "cachorro morde homem" e "homem morde cachorro" produzem os mesmos vetores (apenas permutados).',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é o motivo estatístico para dividir o produto escalar $QK^\\top$ por $\\sqrt{d_k}$ antes de aplicar o Softmax?',
            options: [
              'Manter a variância dos logits em $O(1)$, evitando a saturação do Softmax e gradientes muito pequenos.',
              'Reduzir a complexidade computacional da matriz de atenção de $O(T^2 d_k)$ para $O(T \\sqrt{d_k})$ em sequências longas.',
              'Garantir que o produto escalar entre consultas e chaves permaneça sempre no intervalo $[-1, 1]$ como no cosseno.',
              'Impedir que tokens passados transfiram informação para tokens futuros antes da aplicação da máscara triangular.',
            ],
            correctIndex: 0,
            explanation:
              'Com componentes independentes de variância $1$, a soma de $d_k$ produtos tem variância $d_k$. Dividir por $\\sqrt{d_k}$ devolve a variância para $1$, mantendo o Softmax fora das regiões saturadas onde a Jacobiana fica quase nula.',
          },
          {
            question:
              'Um bloco Multi-Head Attention tem $d_{\\text{model}} = 512$. Se mudarmos de $h = 8$ cabeças ($d_k = 64$) para $h = 16$ cabeças ($d_k = 32$), o que ocorre com o total de parâmetros em $W_Q, W_K, W_V, W_O$?',
            options: [
              'Dobra de tamanho, porque o modelo passa a armazenar o dobro de matrizes $Q, K, V$ independentes por camada.',
              'Cai pela metade, já que a dimensão $d_k$ de cada cabeça foi reduzida de $64$ para $32$ nas projeções lineares.',
              'Continua igual ($4 \\times 512^2 = 1.048.576$ parâmetros), pois $h \\cdot d_k$ permanece igual a $d_{\\text{model}}$.',
              'Cresce apenas na matriz de saída $W_O$, que precisa projetar a concatenação de $16$ cabeças em vez de $8$.',
            ],
            correctIndex: 2,
            explanation:
              'Cada cabeça tem projeções de tamanho $d_{\\text{model}} \\times (d_{\\text{model}}/h)$. Somando todas as $h$ cabeças, cada uma das quatro matrizes $W_Q, W_K, W_V, W_O$ continua com $d_{\\text{model}}^2$ parâmetros.',
          },
          {
            question:
              'O que acontece ao aplicar uma camada pura de Self-Attention (sem codificação posicional nem máscara causal) a uma sequência cujos tokens foram embaralhados por uma permutação $P$?',
            options: [
              'A matriz $Q K^\\top$ deixa de ser compatível com $V$, gerando vetores de norma nula após o Softmax.',
              'A projeção de saída $W_O$ restaura a ordem sintática original dos tokens antes da camada seguinte.',
              'A camada passa a produzir exatamente a mesma saída na ordem original, sendo estritamente invariante à permutação.',
              'A saída contém os mesmos vetores da execução original, porém reordenados pela mesma permutação $P$.',
            ],
            correctIndex: 3,
            explanation:
              'Sem sinais de posição nem máscara causal, trocar $X$ por $P X$ leva $(P Q)(P K)^\\top = P(Q K^\\top)P^\\top$ e resulta em $P \\cdot \\text{Attn}(X)$ — propriedade chamada de equivariância a permutações.',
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
        title: 'Codificação Posicional: Sinusoidal, RoPE (Rotary Embeddings) e Máscara Causal',
        tagline:
          'Como injetar noção de ordem, distância relativa e a flecha do tempo dentro de um mecanismo naturalmente sem ordem.',
        durationMin: 55,
        intuition: {
          hook: 'Se o Transformer enxerga a frase como um conjunto sem ordem, como o Llama 3 ou o DeepSeek conseguem saber que um parêntese aberto há 32.000 tokens ainda espera fechamento?',
          analogyTitle: 'Ponteiros de Relógio em Velocidades Diferentes (RoPE)',
          analogyBody:
            'Pense em anexar a cada token um painel com vários ponteiros de relógio girando em velocidades distintas: um ponteiro rápido gira $60^\\circ$ por palavra (ótimo para notar vizinhos imediatos), um médio gira $5^\\circ$ por palavra (estrutura da frase) e um lento gira $0{,}1^\\circ$ por palavra (distância entre parágrafos). No **RoPE**, em vez de somar um carimbo fixo ao significado da palavra, **giramos** os vetores $Q$ e $K$ pelo ângulo correspondente à posição do token. Ao calcular o produto escalar entre dois tokens, a posição absoluta some — o resultado depende **apenas do ângulo entre os ponteiros**, ou seja, da distância relativa $m - n$ entre eles.',
          keyTakeaways: [
            'Codificações sinusoidais somam ondas de múltiplas frequências aos embeddings de entrada, mas misturam conteúdo com posição absoluta e extrapolam mal além do contexto de treino.',
            'RoPE aplica rotações 2D ortogonais diretamente sobre $Q$ e $K$ em cada camada, garantindo que $\\langle R_m q, R_n k \\rangle$ dependa apenas do deslocamento relativo $m - n$ sem alterar normas.',
            'Ajustar a base $\\theta$ e aplicar escala por faixas de frequência no RoPE (como YaRN e o esquema do Llama 3.1) permite expandir janelas de contexto sem retreinar do zero.',
            'A máscara causal adiciona $-\\infty$ ao triângulo superior **antes** do Softmax, impedindo vazamento do futuro durante o treino paralelo com Teacher Forcing.',
          ],
        },
        sections: [
          {
            title: 'Da Equivariância a Permutações à Codificação Sinusoidal Clássica',
            body: `No Transformer original de 2017, Vaswani et al. quebraram a simetria de permutação somando um vetor posicional fixo $PE_{pos} \\in \\mathbb{R}^{d_{\\text{model}}}$ ao embedding do token na entrada da rede:

$$PE_{(pos, 2i)} = \\sin\\!\\left(\\frac{pos}{10000^{2i / d_{\\text{model}}}}\\right), \\qquad PE_{(pos, 2i+1)} = \\cos\\!\\left(\\frac{pos}{10000^{2i / d_{\\text{model}}}}\\right)$$

A intuição funciona como um contador contínuo em várias escalas: as primeiras dimensões oscilam rápido (alta frequência, distinguindo tokens adjacentes), enquanto as últimas oscilam devagar (baixa frequência, diferenciando regiões distantes). Pela trigonometria de soma de ângulos, $PE_{pos + \\Delta}$ pode ser escrito como uma transformação linear fixa de $PE_{pos}$.

Contudo, essa abordagem **aditiva e absoluta** apresenta duas limitações sérias em modelos de longo contexto:
- O sinal de posição é somado uma única vez na camada $0$ e precisa dividir o mesmo vetor com a semântica do token ao longo de dezenas de camadas residuais.
- Quando o modelo encontra posições $pos$ muito maiores do que as vistas no pré-treinamento (por exemplo, treinou em 4k e testa em 32k), as fases entram em combinações nunca observadas e a perplexidade dispara.`,
            callout: {
              type: 'tip',
              title: 'Por que posição relativa importa mais que absoluta?',
              content:
                'Na língua natural, a relação entre um adjetivo e seu substantivo depende de estarem a $1$ ou $2$ tokens de distância — pouco importa se a frase apareceu na posição $12$ ou na posição $12.012$ do documento.',
            },
          },
          {
            title: 'RoPE (Rotary Position Embedding): Rotações 2D e Extensão de Contexto',
            body: `Proposto por Su et al. (*RoFormer*, 2021) e adotado em famílias como Llama, Qwen, DeepSeek, Mistral e Gemma, o **RoPE** troca a *adição* na entrada por uma **rotação multiplicativa** aplicada exclusivamente a $Q$ e $K$ dentro de cada camada de atenção (nunca em $V$).

Agrupamos as $d_k$ coordenadas de cada cabeça em $d_k/2$ pares bidimensionais $(x_{2i}, x_{2i+1})$ — equivalentemente, números complexos $z_i = x_{2i} + \\mathrm{i}\\, x_{2i+1}$. Para um token na posição $m$, rotacionamos o $i$-ésimo par pelo ângulo $m \\theta_i$, onde as frequências formam uma progressão geométrica:

$$\\theta_i = b^{-2i / d_k}, \\qquad i \\in \\{0, 1, \\dots, d_k/2 - 1\\}$$

Na forma complexa, multiplicar por $e^{\\mathrm{i} m \\theta_i}$ preserva a norma euclidiana ($\\|R_m q\\| = \\|q\\|$) e faz o produto interno entre a query na posição $m$ e a key na posição $n$ obedecer à identidade:

$$\\text{Re}\\!\\left[ (q_i e^{\\mathrm{i} m \\theta_i}) \\overline{(k_i e^{\\mathrm{i} n \\theta_i})} \\right] = \\text{Re}\\!\\left[ q_i \\bar{k}_i e^{\\mathrm{i} (m - n) \\theta_i} \\right]$$

O índice absoluto desaparece: apenas a diferença relativa $m - n$ sobrevive. Para estender a janela de contexto além do pré-treinamento, ajustam-se a base $b$ (frequentemente chamada \`rope_theta\`) e as bandas de frequência. Por exemplo, o **Llama 3 8B** já nasceu no pré-treinamento com \`rope_theta\` $= 500.000$ e contexto original de $8.192$ tokens; no **Llama 3.1**, para alcançar $128\\text{k}$ tokens, acrescentou-se um escalonamento suave por faixas de frequência (inspirado no **YaRN**) com fator de escala $8$ sobre o comprimento original de $8.192$ — mantendo intactas as frequências altas (relações locais) e desacelerando as frequências baixas para evitar voltas ambíguas em documentos longos.`,
            callout: {
              type: 'math',
              title: 'Ortogonalidade preserva a estabilidade numérica',
              content:
                'Como toda matriz de rotação 2D satisfaz $R_m^\\top R_m = I$ e $R_m^\\top R_n = R_{n-m}$, o RoPE não infla nem encolhe as ativações e tem custo $O(T d_k)$ — muito menor que o $O(T^2 d_k)$ da atenção.',
            },
          },
          {
            title: 'Máscara Causal: Garantindo a Flecha do Tempo no Treino Paralelo',
            body: `Modelos *decoder-only* (GPT, Claude, Llama, DeepSeek) aprendem a prever o próximo token $P(x_t \\mid x_1, \\dots, x_{t-1})$. Durante o treinamento, entregamos a sequência inteira $(x_1, \\dots, x_T)$ de uma só vez à GPU para calcular todas as $T$ perdas em paralelo — técnica chamada de **Teacher Forcing** (alimentar o histórico verdadeiro a cada posição).

Surge um perigo imediato: se o token na posição $t$ puder consultar as chaves e valores de $t+1$, o modelo simplesmente copia a resposta do futuro e atinge perda quase zero sem aprender linguagem. Para impedir isso, aplicamos uma **máscara causal triangular superior** $M \\in \\mathbb{R}^{T \\times T}$ diretamente nos logits **antes** do Softmax:

$$M_{ij} = \\begin{cases} 0 & \\text{se } j \\le i \\\\ -\\infty & \\text{se } j > i \\end{cases}, \\qquad W = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}} + M\\right)$$

Como $\\exp(-\\infty) = 0$, todas as entradas acima da diagonal principal zeram exatamente, e o denominador do Softmax na linha $i$ soma apenas sobre o passado permitido $j \\in \\{1, \\dots, i\\}$, garantindo uma distribuição de probabilidade válida que soma $1$.`,
            callout: {
              type: 'warning',
              title: 'Erro clássico de implementação: mascarar depois do Softmax',
              content:
                'Se você zerar o triângulo superior *depois* do Softmax, dois problemas ocorrem: (1) o denominador já incluiu os logits do futuro, vazando informação pelo gradiente; e (2) as linhas deixam de somar $1$. Sempre some $-\\infty$ (ou um valor muito negativo como \`-1e9\`) nos logits antes do Softmax.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Rotação em Blocos 2D do RoPE e Invariância ao Deslocamento Relativo',
          formulaLatex:
            '\\langle R_{\\Theta, m} q, \\; R_{\\Theta, n} k \\rangle = q^\\top R_{\\Theta, n - m} k, \\qquad R_m^{(i)} = \\begin{pmatrix} \\cos(m\\theta_i) & -\\sin(m\\theta_i) \\\\ \\sin(m\\theta_i) & \\cos(m\\theta_i) \\end{pmatrix}',
          explanation:
            'A matriz bloco-diagonal $R_{\\Theta, m}$ aplica uma rotação ortogonal de ângulo $m \\theta_i$ em cada par consecutivo de dimensões de $q$ e $k$. Pela propriedade das matrizes de rotação $R_m^\\top R_n = R_{n-m}$, o score de atenção entre o token $m$ e o token $n$ depende apenas da distância relativa $m - n$.',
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
              'Considere um único par 2D ($d_k = 2$) com frequência $\\theta_0 = \\frac{\\pi}{6}$ ($30^\\circ$ por token) e vetores $q = [1, 0]^\\top$, $k = [1, 0]^\\top$.',
              'Caso A — Posições $m = 3$ e $n = 1$ (distância relativa $m - n = 2$): rotacionamos $q$ por $3 \\times 30^\\circ = 90^\\circ \\implies R_3 q = [\\cos 90^\\circ, \\sin 90^\\circ]^\\top = [0, 1]^\\top$.',
              'Rotacionamos $k$ por $1 \\times 30^\\circ = 30^\\circ \\implies R_1 k = [\\cos 30^\\circ, \\sin 30^\\circ]^\\top = [\\frac{\\sqrt{3}}{2}, \\frac{1}{2}]^\\top \\approx [0{,}8660, \\; 0{,}5000]^\\top$.',
              'Produto escalar no Caso A: $(R_3 q) \\cdot (R_1 k) = 0 \\cdot 0{,}8660 + 1 \\cdot 0{,}5000 = 0{,}5000 = \\cos(60^\\circ) = \\cos((3 - 1) \\cdot 30^\\circ)$.',
              'Caso B — Deslocamos ambos para $m = 10$ e $n = 8$ (mesma distância $m - n = 2$): $R_{10} q = [\\cos 300^\\circ, \\sin 300^\\circ]^\\top = [0{,}5, -0{,}8660]^\\top$ e $R_8 k = [\\cos 240^\\circ, \\sin 240^\\circ]^\\top = [-0{,}5, -0{,}8660]^\\top$. O produto escalar é $(0{,}5)(-0{,}5) + (-0{,}8660)(-0{,}8660) = -0{,}25 + 0{,}75 = 0{,}5000$.',
            ],
            conclusion:
              'Mesmo movendo os tokens do início da frase ($3, 1$) para outra região ($10, 8$), o produto escalar após RoPE permanece rigorosamente igual a $0{,}5000$ porque a distância relativa $m - n = 2$ não mudou.',
          },
        },
        codeExample: {
          title: 'RoPE (Invariância Relativa) e Atenção com Máscara Causal em NumPy',
          language: 'python',
          description:
            'Implementação vetorizada de apply_rope comprovando diferença absoluta abaixo de 1e-12 (precisão de máquina) entre posições deslocadas, seguida da construção correta da máscara causal.',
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
            myth: 'RoPE é somado ao embedding de entrada da rede exatamente como a codificação sinusoidal de 2017.',
            reality:
              'RoPE não é somado e não entra na camada de embedding: é uma rotação multiplicativa aplicada exclusivamente aos vetores $Q$ e $K$ dentro de cada camada de atenção. O vetor $V$ não é rotacionado.',
          },
          {
            myth: 'Para estender a janela de contexto de 8k para 128k tokens em um LLM com RoPE, é preciso pré-treinar o modelo inteiro do zero.',
            reality:
              'Ajustando a base de frequências ou aplicando escala suave por faixas (como no YaRN e no Llama 3.1) junto a um treino contínuo em documentos longos com uma fração pequena dos tokens originais, o modelo adapta suas cabeças de atenção sem recomeçar do zero.',
          },
          {
            myth: 'A máscara causal impede o modelo de ser treinado em paralelo na GPU.',
            reality:
              'A máscara causal existe justamente para **permitir** o treino paralelo de todas as $T$ posições ao mesmo tempo sem vazamento de tokens futuros. Apenas a *geração* na inferência acontece um token por vez.',
          },
        ],
        miniQuiz: [
          {
            question: 'Em quais vetores o RoPE (Rotary Position Embedding) é aplicado dentro de um bloco Transformer?',
            options: [
              'Nos embeddings de entrada, somando senos e cossenos antes da primeira camada de normalização.',
              'Nos três vetores $Q$, $K$ e $V$ de cada camada de atenção para manter o mesmo ângulo no fluxo residual.',
              'Em $Q$ e $K$ dentro de cada camada de atenção, deixando $V$ sem rotação.',
              'Na projeção final de vocabulário (LM Head), logo antes de calcular o Softmax dos próximos tokens.',
            ],
            correctIndex: 2,
            explanation:
              'RoPE rotaciona apenas $Q$ e $K$ para que o produto escalar $\\langle R_m q, R_n k \\rangle$ codifique o deslocamento relativo $m - n$; rotacionar $V$ alteraria o conteúdo semântico somado à via residual.',
          },
          {
            question:
              'Na atenção causal, por que somamos $-\\infty$ às posições $j > i$ nos logits **antes** do Softmax em vez de zerar essas entradas **depois** do Softmax?',
            options: [
              'Porque $\\exp(-\\infty) = 0$ remove o futuro tanto dos pesos quanto do denominador, preservando soma $1$ sem vazamento.',
              'Porque multiplicar a matriz de probabilidades por zero após o Softmax provoca divisão por zero no cálculo do gradiente.',
              'Porque a função exponencial do Softmax não aceita logits negativos na entrada sem causar estouro numérico em FP16.',
              'Porque zerar após o Softmax funciona matematicamente igual, mas exige o dobro de memória HBM para guardar a máscara.',
            ],
            correctIndex: 0,
            explanation:
              'Se o Softmax for calculado antes da máscara, os logits futuros entram no denominador $\\sum_j e^{s_{ij}}$, contaminando probabilidades e gradientes das posições passadas e fazendo a linha deixar de somar $1$.',
          },
          {
            question:
              'Em um LLM com RoPE, qual é a relação entre $\\langle R_{50} q, R_{42} k \\rangle$ e $\\langle R_{1008} q, R_{1000} k \\rangle$ para os mesmos vetores $q$ e $k$?',
            options: [
              'O segundo produto é menor porque o ângulo cresce proporcionalmente à posição absoluta e atenua a norma de $q$.',
              'Ambos são iguais, pois têm o mesmo deslocamento relativo $m - n = 8$.',
              'O segundo produto é maior em proporção à razão $1008 / 50$ por acumular rotações em todas as faixas de frequência.',
              'Só coincidem quando os vetores $q$ e $k$ têm norma unitária e a frequência base `rope_theta` é igual a $10.000$.',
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
        title: 'Anatomia de um LLM Moderno: Pre-RMSNorm, SwiGLU, GQA, MoE e SSMs/Mamba',
        tagline:
          'Por que LLMs atuais modificam quase todas as peças do Transformer de 2017 — e qual gargalo de estabilidade, VRAM ou latência cada escolha resolve.',
        durationMin: 60,
        intuition: {
          hook: 'Se compararmos o Transformer de 2017 com o Llama 3, Qwen 2.5 ou DeepSeek-V3, quase todas as peças internas foram atualizadas. O que mudou e por quê?',
          analogyTitle: 'Oficina Especializada em Vez de Um Único Generalista',
          analogyBody:
            'O Transformer original era um bloco generalista fazendo tudo do mesmo modo. Um LLM moderno divide o trabalho: o **Pre-RMSNorm** mantém uma via expressa limpa para os gradientes atravessarem dezenas de camadas; o **SwiGLU** funciona como uma válvula multiplicativa que filtra quais atributos semânticos seguem adiante; o **GQA** faz grupos de consultas compartilharem as mesmas chaves e valores, reduzindo o consumo de memória; o **MoE (Mixture of Experts)** encaminha cada token apenas aos poucos especialistas necessários em vez de acionar toda a rede; e os **SSMs/Mamba** mantêm um bloco de anotações compacto e seletivo em tempo linear $O(T)$, sem precisar reler toda a sequência a cada palavra.',
          keyTakeaways: [
            'Pre-RMSNorm estabiliza redes muito profundas com menor dependência de warmups delicados e simplifica a normalização ao eliminar o cálculo da média da LayerNorm.',
            'SwiGLU usa um portão multiplicativo suave ($\\text{SiLU}(xW_{\\text{gate}}) \\odot xW_{\\text{up}}$) e tipicamente ajusta $d_{\\text{ff}} \\approx \\frac{8}{3}d_{\\text{model}}$ para manter o orçamento de parâmetros equivalente ao da FFN clássica.',
            'GQA reduz em $4\\times$ a $8\\times$ o tamanho do KV Cache compartilhando cabeças de Key/Value entre grupos de Queries, enquanto MoE separa capacidade total (VRAM) de custo por token (FLOPs ativos).',
            'Mamba (Selective SSM) atinge complexidade linear $O(T)$ tornando as matrizes de transição dependentes da entrada, motivando tanto modelos recorrentes puros quanto híbridos com atenção.',
          ],
        },
        sections: [
          {
            title: 'Estabilidade e Expressividade do Bloco: Pre-RMSNorm e SwiGLU',
            body: `No Transformer clássico de 2017, a normalização ficava *depois* da soma residual (**Post-LN**): $x_{l+1} = \\text{LN}(x_l + F(x_l))$. Em pilhas muito profundas (80+ camadas), os gradientes nas camadas próximas à saída oscilavam fortemente, exigindo ajustes cuidadosos de *learning rate warmup* (aquecimento gradual da taxa de aprendizado). LLMs modernos adotaram amplamente o **Pre-Norm** com **RMSNorm** (*Root Mean Square Layer Normalization*, Zhang & Sennrich, 2019):

$$x_{l+1} = x_l + F\\big(\\text{RMSNorm}(x_l)\\big), \\qquad \\text{RMSNorm}(x) = \\frac{x}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^d x_i^2 + \\epsilon}} \\odot \\gamma$$

A RMSNorm remove a subtração da média e o termo de viés aditivo da LayerNorm — mostrando empiricamente que a invariância a **reescala** (e não o deslocamento pela média) é o principal fator de estabilidade, simplificando a operação e reduzindo sincronizações de memória na GPU.

Na subcamada Feed-Forward (FFN, rede densa aplicada posição a posição onde fica grande parte dos parâmetros do modelo), a sequência \`Linear -> ReLU -> Linear\` deu lugar ao **SwiGLU** (Shazeer, 2020):

$$\\text{SwiGLU}(x) = \\big(\\text{SiLU}(x W_{\\text{gate}}) \\odot (x W_{\\text{up}})\\big) W_{\\text{down}}, \\qquad \\text{SiLU}(u) = \\frac{u}{1 + e^{-u}}$$

Como o SwiGLU usa **três** matrizes ($W_{\\text{gate}}, W_{\\text{up}}, W_{\\text{down}}$) em vez de duas ($2 \\times 4 d_{\\text{model}}^2 = 8 d_{\\text{model}}^2$), para manter o mesmo total de parâmetros reduz-se a largura intermediária de $4 d_{\\text{model}}$ para $\\frac{8}{3} d_{\\text{model}}$ (arredondado para múltiplos de 256 na GPU — por exemplo, no **Llama 2 7B**, $d_{\\text{model}} = 4096$ e $d_{\\text{ff}} = 11008$, o múltiplo de 256 logo acima de $\\frac{8}{3} \\times 4096 \\approx 10923$). Modelos mais recentes podem alargar ainda mais a FFN (como o Llama 3 8B com $d_{\\text{ff}} = 14336 = 3{,}5 \\times 4096$) para reinvestir o orçamento de parâmetros economizado na atenção com GQA.`,
            callout: {
              type: 'tip',
              title: 'Por que a via residual limpa no Pre-Norm ajuda tanto?',
              content:
                'No Pre-RMSNorm, a saída após $L$ camadas é $x_0 + \\sum_{l=1}^L F_l(\\text{RMSNorm}(x_{l-1}))$. No backpropagation, o gradiente pode fluir diretamente da perda até a primeira camada através do termo identidade $I$, reduzindo gargalos em redes profundas.',
            },
          },
          {
            title: 'GQA (Grouped-Query Attention) e MoE (Mixture of Experts)',
            body: `Na inferência de textos longos, um dos maiores gargalos é a memória ocupada pelo **KV Cache** (os vetores $K$ e $V$ guardados de todos os tokens anteriores para evitar recálculo). A **Grouped-Query Attention (GQA)** (Ainslie et al., 2023) situa-se entre dois extremos:

- **MHA (Multi-Head Attention):** $H_{kv} = H_q$ (cada cabeça de query tem sua própria chave e valor — maior consumo de KV Cache).
- **MQA (Multi-Query Attention):** $H_{kv} = 1$ (todas as queries compartilham um único par K/V — muito econômico, mas pode perder qualidade em escala).
- **GQA:** $H_q$ cabeças de query dividem-se em $G = H_{kv}$ grupos compartilhados. No Llama 3 70B ($H_q = 64, H_{kv} = 8$), o KV Cache encolhe **$8\\times$** mantendo qualidade próxima à da MHA. Já arquiteturas como o DeepSeek-V3 vão além com **MLA (Multi-Head Latent Attention)**, comprimindo $K$ e $V$ em um vetor latente de baixa dimensão.

Para aumentar a capacidade total sem multiplicar o custo computacional por token, muitos modelos substituem a FFN densa por **Sparse Mixture of Experts (MoE)**: em vez de um único bloco grande, existem $N$ redes especialistas $E_1, \\dots, E_N$ e um **roteador** linear $g(x) = x W_r$. Para cada token, ativam-se apenas os **Top-$k$** especialistas ($k \\ll N$):

- **Mixtral 8×7B:** $46{,}7\\text{B}$ parâmetros totais, mas apenas $2$ de $8$ especialistas ativos por token ($\\approx 12{,}9\\text{B}$ parâmetros ativos).
- **DeepSeek-V3:** $671\\text{B}$ parâmetros totais (256 especialistas roteados + 1 compartilhado por camada MoE), ativando apenas **$37\\text{B}$** parâmetros por token.

Para evitar o **colapso de roteamento** (quando quase todos os tokens caem nos mesmos poucos especialistas), emprega-se uma perda auxiliar de balanceamento de carga (*auxiliary load-balancing loss*) ou ajuste dinâmico de viés sem perda auxiliar (*auxiliary-loss-free balancing*, usado no DeepSeek-V3).`,
            callout: {
              type: 'math',
              title: 'Regra de engenharia para MoE: VRAM ≠ FLOPs',
              content:
                'Um MoE como o DeepSeek-V3 gasta FLOPs comparáveis aos de um modelo denso de ~37B (geração rápida), mas exige **VRAM para todos os 671B parâmetros**, porque não sabemos de antemão qual especialista o próximo token irá acionar.',
            },
          },
          {
            title: 'Além do Quadrático: State Space Models (SSMs) e Mamba',
            body: `Mesmo com GQA, a atenção cresce em $O(T^2)$ ao processar o prompt e exige um KV Cache que cresce linearmente com $T$ na geração. Modelos de **Espaço de Estados (SSMs)** retomam a forma recorrente — porém paralelizável em GPU durante o treino (via *parallel scan* ou dualidade matricial) e com **estado de tamanho fixo $O(1)$** por passo na inferência.

A recorrência discreta mantém um estado latente $h_t \\in \\mathbb{R}^{N}$ atualizado a cada token $x_t$:

$$h_t = \\bar{A}_t h_{t-1} + \\bar{B}_t x_t, \\qquad y_t = C_t h_t$$

O avanço central do **Mamba (S6)** (Gu & Dao, 2023) e do **Mamba-2** foi tornar o passo de discretização $\\Delta_t$ e as matrizes $B_t, C_t$ **funções da própria entrada $x_t$** (*seletividade*):
- Diante de um token pouco informativo, $\\Delta_t$ fica pequeno $\\implies \\bar{A}_t \\approx I$, ignorando a entrada e preservando o estado atual $h_{t-1}$.
- Diante de uma informação relevante (uma definição ou variável), $\\Delta_t$ cresce $\\implies$ o modelo sobrescreve e guarda $x_t$ no estado.

Apesar de escalar em tempo linear $O(T)$ com memória fixa, SSMs puros têm dificuldade em tarefas de **cópia literal exata** e busca precisa em textos muito longos, pois comprimem toda a história em um estado de dimensão finita. Por isso, **alguns** modelos combinam os dois mundos em **arquiteturas híbridas** (como Jamba, Zamba e Nemotron-H), intercalando blocos Mamba econômicos com camadas de atenção — enquanto muitos outros modelos de ponta permanecem Transformers puros com atenção otimizada (GQA ou MLA).`,
            callout: {
              type: 'warning',
              title: 'O trade-off de memória fixa vs. recuperação exata',
              content:
                'Estado recorrente de tamanho fixo (RNN/Mamba) implica compressão com perdas — eficiente para contextos extensos, mas limitado para recuperar um código arbitrário citado dezenas de milhares de tokens atrás. A atenção preserva acesso direto porque guarda cada token no KV Cache.',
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
              intuition: 'Peso relativo atribuído a cada especialista selecionado (somam $1$).',
            },
            {
              symbol: 'E_e(x)',
              meaning: 'Saída da $e$-ésima rede FFN especialista (geralmente SwiGLU)',
              intuition: 'Processamento especializado executado apenas se $e$ estiver no Top-$k$.',
            },
          ],
          workedExample: {
            title: 'RMSNorm e roteamento Top-2 MoE resolvidos passo a passo',
            steps: [
              'Parte A (RMSNorm): dado $x = [3, -4, 0, 0]$ com $d = 4$, $\\gamma = [1, 1, 1, 1]$ e $\\epsilon \\approx 0$. Calculamos a média quadrática: $\\frac{3^2 + (-4)^2 + 0 + 0}{4} = \\frac{9 + 16}{4} = 6{,}25$.',
              'A raiz quadrada é $\\text{RMS}(x) = \\sqrt{6{,}25} = 2{,}5$. Dividindo cada elemento por $2{,}5$, obtemos $\\text{RMSNorm}(x) = [1{,}2, \\; -1{,}6, \\; 0, \\; 0]$. Conferindo: a nova média quadrática é $(1{,}44 + 2{,}56)/4 = 1{,}0$.',
              'Parte B (MoE Top-2 de 4 especialistas): suponha que o roteador gerou logits $g(x) = [2{,}0, \\; 1{,}0, \\; -1{,}0, \\; 0{,}0]$. Selecionamos os Top-2 índices: $e = 1$ (logit $2{,}0$) e $e = 2$ (logit $1{,}0$). Os especialistas $3$ e $4$ não são executados.',
              'Aplicamos Softmax apenas nos logits selecionados $[2{,}0, 1{,}0]$: $\\tilde{p}_1 = \\frac{e^2}{e^2 + e^1} = \\frac{1}{1 + e^{-1}} \\approx 0{,}7311$ e $\\tilde{p}_2 = 1 - 0{,}7311 = 0{,}2689$.',
              'Se $E_1(x) = [2, 0]$ e $E_2(x) = [0, 4]$, a saída final do MoE é $0{,}7311 \\cdot [2, 0] + 0{,}2689 \\cdot [0, 4] = [1{,}4621, \\; 1{,}0758]$.',
            ],
            conclusion:
              'A RMSNorm ajustou a escala do vetor sem precisar subtrair a média, e o roteamento Top-2 economizou 50% do cálculo FFN combinando apenas os dois especialistas selecionados.',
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
              'Todos os 671B pesos precisam ficar carregados em memória (VRAM ou cluster multi-GPU) porque cada token do lote pode rotear para especialistas distintos. O MoE reduz os **FLOPs** por token, não o espaço de armazenamento dos pesos.',
          },
          {
            myth: 'RMSNorm é apenas outro nome para LayerNorm.',
            reality:
              'LayerNorm subtrai a média $\\mu$ e divide pelo desvio-padrão $\\sigma$; RMSNorm pula o cálculo e a subtração da média, dividindo apenas pela norma quadrática média $\\text{RMS}(x)$. É mais simples e igualmente estável em LLMs.',
          },
          {
            myth: 'SSMs como Mamba já aposentaram a atenção em todos os modelos de ponta.',
            reality:
              'SSMs oferecem eficiência linear $O(T)$, mas o estado fixo limita a recuperação exata em contextos muito longos. Enquanto alguns modelos adotam arquiteturas **híbridas** (Mamba + Attention), muitos sistemas de fronteira continuam sendo Transformers puros com atenção otimizada.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em um LLM com 64 cabeças de Query ($H_q = 64$), trocar Multi-Head Attention ($H_{kv} = 64$) por Grouped-Query Attention com $H_{kv} = 8$ altera o tamanho do KV Cache por qual fator?',
            options: [
              'Aumenta o KV Cache em $8\\times$, pois cada grupo precisa replicar as chaves em memória separada antes do Softmax.',
              'Reduz o KV Cache em $64\\times$, alcançando a mesma compressão extrema da Multi-Query Attention ($H_{kv} = 1$).',
              'Mantém o KV Cache inalterado, reduzindo apenas o número de parâmetros nas projeções lineares da FFN SwiGLU.',
              'Reduz o KV Cache em $8\\times$, já que 8 cabeças de query passam a compartilhar cada par de Key/Value.',
            ],
            correctIndex: 3,
            explanation:
              'O KV Cache guarda os tensores $K$ e $V$ das $H_{kv}$ cabeças. Reduzir $H_{kv}$ de $64$ para $8$ diminui a memória e a banda de leitura do KV Cache exatamente por um fator $64 / 8 = 8\\times$.',
          },
          {
            question: 'Por que um bloco MoE precisa de balanceamento de carga (*load balancing*) no roteador durante o treinamento?',
            options: [
              'Para forçar que todos os especialistas iniciem com os mesmos pesos e convirjam para a mesma função FFN.',
              'Para impedir que poucos especialistas monopolizem quase todos os tokens, deixando os demais subtreinados.',
              'Para garantir que os logits do roteador somem exatamente $1$ antes mesmo de selecionar os índices Top-$k$.',
              'Para reduzir a memória total de VRAM necessária na inferência, dispensando carregar especialistas inativos.',
            ],
            correctIndex: 1,
            explanation:
              'Sem mecanismo de equilíbrio, os especialistas mais escolhidos no começo melhoram mais rápido e passam a receber quase todos os tokens (colapso de roteamento), desperdiçando capacidade e paralelização.',
          },
          {
            question:
              'Qual inovação diferenciou o Mamba (S6) dos State Space Models lineares invariantes no tempo (como o S4)?',
            options: [
              'Tornar $\\Delta_t, B_t, C_t$ dependentes da entrada $x_t$, filtrando dinamicamente o que reter no estado.',
              'Substituir a recorrência de estado latente por uma matriz explícita de atenção $T \\times T$ com máscara causal.',
              'Trocar a normalização Pre-RMSNorm por quantização nativa em 4 bits durante o cálculo da recorrência.',
              'Aumentar a dimensão do estado oculto linearmente com o número de tokens para replicar o KV Cache.',
            ],
            correctIndex: 0,
            explanation:
              'SSMs invariantes no tempo (LTI) aplicam a mesma dinâmica fixa a qualquer token. Tornar $\\Delta_t, B_t, C_t$ dependentes de $x_t$ (seletividade) permite reter informações relevantes e ignorar ruído em tempo linear $O(T)$.',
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
        title: 'Famílias de Transformers: BERT, GPT, T5, Cross-Attention e Embeddings de Sentenças',
        tagline:
          'Quando usar modelos Encoder-only, Decoder-only ou Encoder-Decoder — e como transformar frases inteiras em vetores para busca semântica.',
        durationMin: 55,
        intuition: {
          hook: 'Se todos os grandes modelos de texto usam blocos Transformer, por que o BERT não gera histórias longas, o GPT não é o formato original de tradução do artigo de 2017 e sistemas de busca usam modelos de embedding dedicados?',
          analogyTitle: 'O Revisor, o Escritor e o Tradutor Simultâneo',
          analogyBody:
            'A mesma caixa de ferramentas (atenção + FFN) produz três profissionais distintos conforme quem pode olhar para quem. O **Encoder-only (BERT)** é um revisor que lê o parágrafo inteiro de ponta a ponta antes de opinar — ótimo para classificar textos, extrair nomes e gerar vetores de busca. O **Decoder-only (GPT)** é um escritor que produz uma palavra por vez olhando apenas para o que já escreveu — ideal para geração livre e diálogo. Já o **Encoder-Decoder (T5)** é um tradutor simultâneo com dois blocos: primeiro o *Encoder* entende o texto inteiro no idioma de origem; depois o *Decoder* escreve a tradução palavra por palavra consultando o texto original por meio da **Cross-Attention** (atenção cruzada).',
          keyTakeaways: [
            'Modelos **Encoder-only (BERT)** usam atenção bidirecional (sem máscara causal) treinada com palavras mascaradas (MLM); **Decoder-only (GPT)** usam atenção causal para prever o próximo token; **Encoder-Decoder (T5)** combinam ambos para tarefas sequência-para-sequência.',
            'Na **Cross-Attention**, as Queries ($Q$) vêm do Decoder enquanto Keys ($K$) e Values ($V$) vêm da saída do Encoder, permitindo que cada token gerado consulte toda a sequência de entrada sem máscara causal.',
            'Para obter **embeddings de sentenças** comparáveis por cosseno, aplica-se **Mean Pooling** (média apenas sobre tokens reais, ignorando padding) e treino contrastivo (ex.: perda **InfoNCE**).',
            '**Bi-Encoders** codificam pergunta e documento separadamente (rápidos para buscar entre milhões de itens), enquanto **Cross-Encoders** concatenam ambos em uma única entrada e aplicam autoatenção completa sobre o par (lentos, porém mais precisos para reordenar os melhores candidatos).',
          ],
        },
        sections: [
          {
            title: 'As Três Famílias: Encoder-Only (BERT), Decoder-Only (GPT) e Encoder-Decoder (T5)',
            body: `A diferença estrutural entre as três famílias de Transformers está na **máscara de atenção** e no **objetivo de pré-treinamento** (a tarefa usada para ensinar a rede antes de qualquer aplicação):

- **Encoder-only (BERT, RoBERTa, ModernBERT):** todos os tokens enxergam todos os outros nas duas direções (**atenção bidirecional**, sem máscara causal). O BERT (Devlin et al., 2019) é treinado com **MLM** (*Masked Language Modeling*): oculta-se cerca de $15\\%$ dos tokens da frase (substituindo a maioria por \`[MASK]\`) e pede-se ao modelo que preveja os tokens escondidos usando o contexto à esquerda e à direita. Brilha em classificação, extração de entidades e busca vetorial, mas não gera texto fluente de forma nativa.
- **Decoder-only (GPT, Llama, Qwen, DeepSeek):** aplica **máscara causal** para prever o próximo token (**CLM**, *Causal Language Modeling*). Como todo token da sequência gera sinal de perda (e não apenas $15\\%$) e o mesmo formato serve para qualquer instrução em linguagem natural, tornou-se a família dominante em assistentes generativos.
- **Encoder-Decoder (Transformer original de 2017, T5, BART):** o **Encoder** processa a entrada inteira com atenção bidirecional, e o **Decoder** gera a saída com atenção causal consultando o Encoder em cada camada. O **T5** (Raffel et al., 2020) unificou tradução, resumo e perguntas sob um formato texto-para-texto usando *span corruption* (mascarar trechos inteiros de texto e reconstruí-los na saída).`,
            callout: {
              type: 'tip',
              title: 'Por que Decoder-only dominou os LLMs gigantes?',
              content:
                'Em escala de bilhões de parâmetros, um único bloco *decoder-only* simplifica o paralelismo distribuído, aproveita $100\\%$ dos tokens por exemplo no cálculo da perda e consegue executar tarefas discriminativas por meio de prompts — embora encoders compactos continuem imbatíveis em custo/latência para busca e classificação.',
            },
          },
          {
            title: 'Cross-Attention: A Ponte Entre Duas Sequências',
            body: `No bloco **Encoder-Decoder**, cada camada do Decoder possui **duas** camadas de atenção: primeiro uma *Self-Attention causal* sobre os tokens já gerados da resposta; logo depois, uma **Cross-Attention** (atenção cruzada) que conecta o Decoder à representação final do Encoder $H_{\\text{enc}} \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_{\\text{model}}}$.

A diferença em relação à Self-Attention é direta na origem das matrizes:

$$Q = X_{\\text{dec}} W_Q \\in \\mathbb{R}^{T_{\\text{dec}} \\times d_k}, \\qquad K = H_{\\text{enc}} W_K \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_k}, \\qquad V = H_{\\text{enc}} W_V \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_v}$$

Repare nas dimensões resultantes: a matriz de afinidade $Q K^\\top$ agora é **retangular** de tamanho $T_{\\text{dec}} \\times T_{\\text{enc}}$ (pois a entrada e a saída geralmente têm comprimentos diferentes — uma frase em inglês de 10 tokens pode virar 13 tokens em português). E **não existe máscara causal** na Cross-Attention: ao traduzir a primeira palavra, o Decoder pode consultar livremente o começo, o meio e o fim da frase original (respeitando apenas a máscara de *padding*, que ignora posições vazias de preenchimento).

Essa mesma ponte aparece muito além de tradução de texto: no **Whisper** (áudio $\\to$ texto, onde $K, V$ vêm do espectrograma) e em modelos de **difusão de imagem** (texto $\\to$ imagem, onde o texto condiciona os pixels via Cross-Attention).`,
            callout: {
              type: 'math',
              title: 'Cache estático na Cross-Attention',
              content:
                'Como a entrada do Encoder $H_{\\text{enc}}$ não muda enquanto o Decoder gera novos tokens, as projeções $K = H_{\\text{enc}} W_K$ e $V = H_{\\text{enc}} W_V$ da Cross-Attention precisam ser calculadas **uma única vez** por prompt e reutilizadas em todos os passos de decodificação.',
            },
          },
          {
            title: 'Embeddings de Sentenças: Mean Pooling, Bi-Encoders e Perda Contrastiva',
            body: `Um Encoder como o BERT devolve um vetor de dimensão $d$ **para cada token** ($T \\times d$). Mas, em busca semântica e RAG (*Retrieval-Augmented Generation*), precisamos de **um único vetor** $e \\in \\mathbb{R}^d$ representando uma frase ou parágrafo inteiro para comparar perguntas e documentos por **similaridade de cosseno**:

$$\\text{cos}(u, v) = \\frac{u \\cdot v}{\\|u\\| \\, \\|v\\|}$$

Usar diretamente o vetor do token \`[CLS]\` de um BERT pré-treinado sem ajuste específico costuma gerar vetores mal distribuídos no espaço (quase todos apontando em direções parecidas). O **Sentence-BERT (SBERT)** (Reimers & Gurevych, 2019) superou esse limite combinando **Mean Pooling** e **redes siamesas** (duas cópias do mesmo Encoder compartilhando pesos) treinadas com perdas de **classificação**, **regressão** e **tripla**. Hoje, a receita usual para embeddings de busca semântica mantém o pooling médio e adota treino contrastivo com **InfoNCE**:

- **Mean Pooling com máscara:** tira-se a média aritmética dos vetores de saída **somente dos tokens reais**, ignorando tokens \`[PAD]\` (preenchimento usado para igualar comprimentos no lote).
- **Treinamento contrastivo (InfoNCE):** receita padrão atual no lugar das perdas originais do SBERT. Dado um par positivo $(q, d^+)$ (pergunta e passagem relevante) e negativos $(d_1^-, \\dots, d_M^-)$ (geralmente os outros documentos do mesmo lote, chamados *in-batch negatives*), o modelo maximiza o cosseno com $d^+$ e minimiza com os negativos, dividido por uma temperatura $\\tau$.

Na prática de sistemas de busca, combinam-se duas arquiteturas complementares:
- **Bi-Encoder:** codifica consulta e documento **separadamente**. Os vetores de milhões de documentos são pré-calculados e indexados; na hora da busca, basta codificar a consulta uma vez e fazer produtos escalares em milissegundos.
- **Cross-Encoder:** concatena \`[CLS] consulta [SEP] documento\` em uma única entrada do Encoder. Como o Encoder aplica **autoatenção completa** sobre o par concatenado (cada palavra da consulta interage diretamente com cada palavra do documento), a precisão é bem maior — porém o custo impede rodar em milhões de itens. Por isso, usa-se o Bi-Encoder para trazer os 50–100 melhores candidatos e o Cross-Encoder para **reordenar** (*reranking*) o Top-10.`,
            callout: {
              type: 'warning',
              title: 'E embeddings feitos a partir de Decoders (GPT/Llama)?',
              content:
                'Modelos recentes de embedding (como E5-Mistral e Qwen-Embedding) adaptam backbones *decoder-only* usando o vetor do **último token** (que, pela máscara causal, já enxergou toda a frase) ou removendo a máscara causal durante o ajuste contrastivo.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Cross-Attention, Mean Pooling Mascarado e Perda Contrastiva InfoNCE',
          formulaLatex:
            '\\text{CrossAttn}(X_{\\text{dec}}, H_{\\text{enc}}) = \\text{softmax}\\!\\left(\\frac{(X_{\\text{dec}}W_Q)(H_{\\text{enc}}W_K)^\\top}{\\sqrt{d_k}}\\right)(H_{\\text{enc}}W_V), \\qquad \\mathcal{L}_{\\text{InfoNCE}} = -\\log \\frac{\\exp\\big(\\text{cos}(q, d^+)/\\tau\\big)}{\\sum_{j} \\exp\\big(\\text{cos}(q, d_j)/\\tau\\big)}',
          explanation:
            'Na Cross-Attention, as linhas da matriz de atenção correspondem aos tokens do Decoder e as colunas aos tokens do Encoder. Na perda InfoNCE (usada para treinar embeddings de sentenças), tratamos a recuperação do documento correto $d^+$ como uma classificação Softmax sobre as similaridades de cosseno escaladas pela temperatura $\\tau$.',
          symbolGlossary: [
            {
              symbol: 'X_{\\text{dec}} \\in \\mathbb{R}^{T_{\\text{dec}} \\times d}',
              meaning: 'Estados ocultos da sequência no Decoder',
              intuition: 'Fornece as Queries: o que o modelo precisa buscar na entrada original para escrever o próximo token.',
            },
            {
              symbol: 'H_{\\text{enc}} \\in \\mathbb{R}^{T_{\\text{enc}} \\times d}',
              meaning: 'Representação final produzida pelo Encoder',
              intuition: 'Fornece Keys e Values: o conteúdo completo do texto (ou áudio) de entrada.',
            },
            {
              symbol: '\\text{cos}(q, d)',
              meaning: 'Similaridade de cosseno entre embeddings da consulta e do documento',
              intuition: 'Varia de $-1$ (opostos) a $+1$ (mesma direção semântica), independente da norma.',
            },
            {
              symbol: '\\tau > 0',
              meaning: 'Temperatura da perda contrastiva (ex.: $0{,}05\\text{–}0{,}2$)',
              intuition: 'Amplifica pequenas diferenças de cosseno para tornar o Softmax mais exigente durante o treino.',
            },
          ],
          workedExample: {
            title: 'Cross-Attention retangular (2×3), Mean Pooling com padding e InfoNCE na mão',
            steps: [
              'Parte A (Cross-Attention $T_{\\text{dec}}=2, T_{\\text{enc}}=3, d_k=4$): suponha que a primeira query do Decoder seja $q_1 = [2, 0, 0, 0]$, as chaves do Encoder sejam $k_1 = [1, 0, 0, 0]$, $k_2 = [0, 1, 0, 0]$, $k_3 = [1, 0, 0, 0]$, e os valores sejam $v_1 = [10, 0]$, $v_2 = [0, 10]$, $v_3 = [20, 0]$.',
              'Scores escalados por $\\sqrt{4} = 2$: $s = [q_1 \\cdot k_1, \\; q_1 \\cdot k_2, \\; q_1 \\cdot k_3] / 2 = [2, 0, 2] / 2 = [1, 0, 1]$.',
              'Softmax: $e^1 \\approx 2{,}7183$, $e^0 = 1$, soma $= 2{,}7183 + 1 + 2{,}7183 = 6{,}4366$. Pesos: $[\\frac{2{,}7183}{6{,}4366}, \\frac{1}{6{,}4366}, \\frac{2{,}7183}{6{,}4366}] \\approx [0{,}4223, \\; 0{,}1554, \\; 0{,}4223]$. Saída: $0{,}4223[10,0] + 0{,}1554[0,10] + 0{,}4223[20,0] = [12{,}6696, \\; 1{,}5536]$.',
              'Parte B (Mean Pooling mascarado): uma frase tem 2 tokens reais $[2, 0]$ e $[0, 2]$ mais 1 token de padding $[0, 0]$ (máscara $[1, 1, 0]$). A média mascarada divide apenas pela soma da máscara ($2$): $e = \\frac{[2, 0] + [0, 2]}{2} = [1, 1]$ (sem a máscara, dividir por $3$ distorceria a escala para $[0{,}67, 0{,}67]$).',
              'Parte C (InfoNCE): para $\\tau = 0{,}2$, cosseno positivo $s_+ = 0{,}8$ e negativo $s_- = 0{,}2$, os logits escalados são $[0{,}8/0{,}2, \\; 0{,}2/0{,}2] = [4{,}0, \\; 1{,}0]$. A probabilidade do positivo é $\\frac{e^4}{e^4 + e^1} = \\frac{1}{1 + e^{-3}} \\approx 0{,}9526$, e a perda é $\\mathcal{L} = -\\ln(0{,}9526) \\approx 0{,}0486$.',
            ],
            conclusion:
              'A Cross-Attention misturou 3 tokens do Encoder sem máscara causal para informar o 1º token do Decoder, enquanto o Mean Pooling mascarado e a InfoNCE transformam sequências de tamanho variável em vetores prontos para busca.',
          },
        },
        codeExample: {
          title: 'Cross-Attention Retangular, Mean Pooling Mascarado e Busca com InfoNCE em NumPy',
          language: 'python',
          description:
            'Demonstra atenção bidirecional vs. causal vs. cross-attention (com comprimentos diferentes entre encoder e decoder), calcula Mean Pooling ignorando padding e avalia ranking + perda InfoNCE de um Bi-Encoder.',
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
            myth: 'Na Cross-Attention do Decoder, é obrigatório aplicar máscara causal para não vazar tokens futuros.',
            reality:
              'A máscara causal vale apenas na **Self-Attention** do Decoder (sobre os tokens de saída). Na Cross-Attention, toda a sequência de entrada no Encoder já é conhecida antes da geração, então cada passo do Decoder pode consultar qualquer posição não-padding do Encoder.',
          },
          {
            myth: 'Para gerar o embedding de uma frase com BERT, basta tirar a média de todos os vetores do tensor, incluindo posições de padding.',
            reality:
              'Tokens \`[PAD]\` passam pelas camadas de atenção e FFN e saem com vetores não nulos. Se você não multiplicá-los por $0$ na máscara antes de dividir pela contagem real de tokens, frases curtas com muito padding ficam distorcidas.',
          },
          {
            myth: 'Bi-Encoders são sempre mais precisos que Cross-Encoders porque geram vetores densos especializados.',
            reality:
              'Bi-Encoders são muito mais **rápidos** na busca em escala (pois os documentos ficam pré-indexados), mas comprimem cada texto em um vetor isolado. Cross-Encoders permitem atenção direta entre cada token da pergunta e cada token do documento, alcançando maior precisão ao reordenar candidatos.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em um modelo Encoder-Decoder como o T5 traduzindo uma entrada de $T_{\\text{enc}} = 12$ tokens para uma saída de $T_{\\text{dec}} = 15$ tokens, qual é a dimensão da matriz de pesos de atenção na camada de Cross-Attention?',
            options: [
              '$12 \\times 12$, porque a Cross-Attention opera apenas sobre os vetores produzidos pelo Encoder.',
              '$15 \\times 12$, já que as $15$ Queries vêm do Decoder e as $12$ Keys vêm do Encoder.',
              '$15 \\times 15$, pois toda camada localizada dentro do Decoder produz uma matriz quadrada com máscara causal.',
              '$12 \\times 15$, uma vez que o Encoder consulta os tokens parciais do Decoder para atualizar suas chaves.',
            ],
            correctIndex: 1,
            explanation:
              'Na Cross-Attention, $Q \\in \\mathbb{R}^{T_{\\text{dec}} \\times d_k}$ e $K \\in \\mathbb{R}^{T_{\\text{enc}} \\times d_k}$, logo $Q K^\\top$ tem forma $T_{\\text{dec}} \\times T_{\\text{enc}} = 15 \\times 12$.',
          },
          {
            question:
              'Em um sistema de busca semântica sobre 2 milhões de documentos, qual é a principal vantagem arquitetural de usar um Bi-Encoder na primeira etapa em vez de um Cross-Encoder direto?',
            options: [
              'O Bi-Encoder aplica atenção conjunta entre todos os pares de palavras da consulta e de cada documento.',
              'O Bi-Encoder elimina a necessidade de normalizar vetores ou usar máscaras de padding em frases curtas.',
              'O Bi-Encoder usa apenas 15% dos tokens no treino, produzindo representações muito mais precisas que o Cross-Encoder.',
              'Permite pré-calcular vetores dos documentos offline e buscar por produto escalar em milissegundos.',
            ],
            correctIndex: 3,
            explanation:
              'Rodar um Cross-Encoder sobre 2 milhões de pares (consulta, documento) a cada busca exigiria 2 milhões de forward passes. O Bi-Encoder codifica documentos uma única vez e só codifica a consulta na hora da busca.',
          },
          {
            question:
              'Qual objetivo de pré-treinamento caracteriza o BERT (Encoder-only) clássico em contraste com modelos da família GPT (Decoder-only)?',
            options: [
              'Previsão causal do próximo token da esquerda para a direita com máscara triangular superior.',
              'Reconstrução de segmentos inteiros de texto em um Decoder separado alimentado por Cross-Attention.',
              'Previsão de tokens mascarados (MLM) usando atenção bidirecional sobre o contexto anterior e posterior.',
              'Maximização direta da similaridade de cosseno entre documentos positivos e negativos via perda InfoNCE.',
            ],
            correctIndex: 2,
            explanation:
              'O BERT original pré-treina ocultando tokens no meio da frase (*Masked Language Modeling*) e usando atenção bidirecional para prevê-los com base em todo o contexto ao redor.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um modelo Encoder-Decoder recebe um texto em português com $T_{\\text{enc}} = 20$ tokens e gera uma tradução com $T_{\\text{dec}} = 25$ tokens, usando $h = 8$ cabeças e $d_k = 64$. Qual o formato do tensor de scores $Q K^\\top$ (incluindo a dimensão de cabeças) na (a) Self-Attention do Encoder, (b) Self-Attention do Decoder e (c) Cross-Attention do Decoder?',
            hint: 'Lembre-se de que o número de linhas sempre acompanha a sequência de onde vêm as Queries, e o número de colunas acompanha a sequência de onde vêm as Keys.',
            solution:
              '(a) Self-Attention do Encoder: Queries e Keys vêm do Encoder $\\implies (8, 20, 20)$.\n(b) Self-Attention do Decoder: Queries e Keys vêm do Decoder (com máscara causal) $\\implies (8, 25, 25)$.\n(c) Cross-Attention do Decoder: Queries vêm do Decoder e Keys vêm do Encoder $\\implies (8, 25, 20)$ (sem máscara causal, apenas máscara de padding do Encoder).',
          },
          {
            prompt:
              'Uma frase tem 3 tokens reais cujos embeddings finais são $[3, 0]$, $[0, 6]$ e $[3, 0]$, mais 2 posições de padding cujo vetor de saída é $[1, 1]$. Calcule o vetor da sentença usando (a) média ingênua sobre os 5 tokens e (b) Mean Pooling mascarado correto.',
            hint: 'Na média mascarada, some apenas os 3 vetores reais e divida pela contagem de tokens com máscara igual a $1$.',
            solution:
              '(a) Média ingênua (5 posições): $\\frac{[3,0] + [0,6] + [3,0] + [1,1] + [1,1]}{5} = \\frac{[8, 8]}{5} = [1{,}6, \\; 1{,}6]$.\n(b) Mean Pooling mascarado (3 tokens reais): $\\frac{[3,0] + [0,6] + [3,0]}{3} = \\frac{[6, 6]}{3} = [2{,}0, \\; 2{,}0]$. Note que se o vetor de padding não fosse simétrico, a média ingênua também distorceria a direção (e portanto o cosseno) do embedding.',
          },
          {
            prompt:
              'Em um treino contrastivo com perda InfoNCE e temperatura $\\tau = 0{,}1$, uma consulta tem cosseno $0{,}7$ com o documento positivo e $0{,}5$ com um único documento negativo. Calcule a probabilidade atribuída ao positivo e o valor exato da perda $\\mathcal{L}_{\\text{InfoNCE}}$.',
            hint: 'Divida ambos os cossenos por $\\tau = 0{,}1$ antes de aplicar a exponencial do Softmax.',
            solution:
              'Logits escalados: $z_+ = 0{,}7 / 0{,}1 = 7{,}0$ e $z_- = 0{,}5 / 0{,}1 = 5{,}0$.\nProbabilidade do positivo: $p_+ = \\frac{e^7}{e^7 + e^5} = \\frac{1}{1 + e^{-2}} \\approx \\frac{1}{1 + 0{,}1353} \\approx 0{,}8808$.\nPerda InfoNCE: $\\mathcal{L}_{\\text{InfoNCE}} = -\\ln(0{,}8808) = \\ln(1 + e^{-2}) \\approx 0{,}1269$.',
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
    title: 'Pré-Treinamento, Scaling Laws, Sistemas & Mini-GPT',
    subtitle:
      'Leis de escala, decodificação, sistemas de inferência (KV Cache, FlashAttention, PagedAttention, quantização), precisão numérica, treino distribuído e um Mini-GPT completo em NumPy.',
    estimatedHours: '14–16 horas',
    difficulty: 'Avançado',
    accent: 'cyan',
    mathPrereq:
      'Teoria da Informação (entropia cruzada e perplexidade), leis de potência, representação binária de ponto flutuante, hierarquia de memória de GPUs e regra da cadeia.',
    learningGoals: [
      'Formular o pré-treinamento auto-regressivo, interpretar Perplexidade e aplicar as Chinchilla Scaling Laws (incluindo o regime Inference-Optimal).',
      'Dominar métodos de decodificação (Greedy, Beam Search, Temperature, Top-k, Top-p/Min-p) e provar por que Speculative Decoding preserva a distribuição alvo.',
      'Dimensionar o KV Cache com exatidão, distinguir Prefill (compute-bound) de Decode (memory-bandwidth-bound) e explicar FlashAttention, PagedAttention (vLLM), Orca e quantização.',
      'Compreender formatos numéricos (FP32, FP16, BF16, FP8, NF4), Dynamic Loss Scaling, Activation Checkpointing e estratégias de treino distribuído (DDP, ZeRO e FSDP).',
      'Implementar, verificar numericamente o backpropagation, treinar, amostrar e ajustar um Mini-GPT real em NumPy puro.',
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
          'Como prever a perda de um modelo antes de ligá-lo no cluster — e por que a qualidade dos dados decide o resultado.',
        durationMin: 55,
        intuition: {
          hook: 'Com um orçamento fixo de computação em GPUs H100, vale mais treinar um modelo de 280B parâmetros com poucos dados ou um modelo de 70B com $4\\times$ mais texto?',
          analogyTitle: 'Tamanho do Caderno vs. Quantidade de Livros Lidos',
          analogyBody:
            'Imagine ter exatamente 1.000 horas para estudar para um exame difícil. Se você passar 950 horas montando um fichário enorme (muitos parâmetros $N$) e só tiver 50 horas para ler 10 livros (poucos tokens $D$), o fichário ficará vazio — modelo **subtreinado**. Se usar um bloco minúsculo para resumir 10.000 livros, faltará espaço para reter detalhes — modelo **saturado**. As **Chinchilla Scaling Laws** encontraram o equilíbrio que minimiza a perda para um orçamento fixo de treino ($D \\approx 20N$). Porém, em produção há um segundo fator: como o modelo será consultado bilhões de vezes depois de pronto, laboratórios treinam modelos menores "além de Chinchilla" (até $1.875$ tokens por parâmetro no Llama 3 8B) para reduzir o custo de cada resposta.',
          keyTakeaways: [
            'O pré-treinamento minimiza a entropia cruzada de previsão do próximo token; sua exponencial, a Perplexidade, mede o "fator de ramificação" efetivo do modelo.',
            'O custo de treino de um Transformer denso é aproximado por $C \\approx 6 N D$ FLOPs (operações de ponto flutuante: $2ND$ no forward e $4ND$ no backward).',
            'Pela lei de Chinchilla, para orçamento fixo de treino, $N$ e $D$ crescem na mesma proporção ($D \\approx 20N$); no regime *Inference-Optimal*, compensa treinar modelos menores com muito mais tokens.',
            'Deduplicação, filtragem por classificadores de qualidade (como FineWeb-Edu), inclusão de código/matemática e *cooldown* em dados curados elevam a eficiência de escala.',
          ],
        },
        sections: [
          {
            title: 'Objetivo Auto-Regressivo, Entropia Cruzada e Perplexidade',
            body: `Todo LLM moderno começa com um objetivo direto: pela regra da cadeia da probabilidade, a probabilidade conjunta de qualquer texto $x = (x_1, \\dots, x_T)$ fatora-se exatamente como:

$$P_\\theta(x_1, \\dots, x_T) = \\prod_{t=1}^{T} P_\\theta(x_t \\mid x_1, \\dots, x_{t-1})$$

Treinamos os parâmetros $\\theta$ minimizando a **log-verossimilhança negativa média** (também chamada de **entropia cruzada**, que mede a surpresa média do modelo ao prever cada token correto dentro do vocabulário de tamanho $|V|$):

$$\\mathcal{L}(\\theta) = -\\frac{1}{T} \\sum_{t=1}^{T} \\log P_\\theta(x_t \\mid x_{<t}), \\qquad \\text{PPL} = \\exp\\big(\\mathcal{L}(\\theta)\\big)$$

A **Perplexidade (PPL)** tem interpretação intuitiva: uma perplexidade de $8$ significa que, em média, a incerteza do modelo a cada token equivale a escolher uniformemente entre $8$ opções igualmente prováveis. Para reduzir essa incerteza em código-fonte, demonstrações matemáticas e textos variados, a rede precisa aprender regularidades sintáticas, relações causais e conhecimento factual — pois prever bem exige comprimir padrões subjacentes do texto.`,
            callout: {
              type: 'fun',
              title: 'Compressão e Bits por Byte (BPB)',
              content:
                'Pelo Teorema da Codificação de Shannon, a entropia cruzada em base $2$ mede o limite inferior de bits por token de um compressor guiado pelo LLM. Como tokenizadores diferentes quebram o mesmo texto em quantidades distintas de tokens, pesquisadores usam **Bits-Per-Byte (BPB)** para comparar modelos com vocabulários diferentes de forma justa.',
            },
          },
          {
            title: 'De Kaplan a Chinchilla — e o Regime Inference-Optimal',
            body: `A perda de teste de um LLM segue **leis de potência** suaves ao longo de várias ordens de grandeza. Para um Transformer denso com $N$ parâmetros não-embedding treinado em $D$ tokens, medimos o esforço em **FLOPs** (*floating-point operations*, operações aritméticas de ponto flutuante):

- **Forward pass:** cada parâmetro participa de 1 multiplicação e 1 adição por token $\\implies \\approx 2 N D$ FLOPs.
- **Backward pass:** calcular gradientes em relação às ativações e aos pesos custa aproximadamente o dobro do forward $\\implies \\approx 4 N D$ FLOPs.
- **Total do treinamento:** $C \\approx 6 N D$ FLOPs (quando o termo quadrático da atenção é pequeno frente às projeções lineares, isto é, $T \\ll 12 d_{\\text{model}}$).

Em 2020, Kaplan et al. (OpenAI) sugeriram escalar $N$ bem mais rápido que $D$ ($N \\propto C^{0{,}73}$), gerando modelos grandes e subtreinados como o Gopher (280B em 300B tokens). Em 2022, Hoffmann et al. (DeepMind, artigo **Chinchilla**) ajustaram o cronograma de taxa de aprendizado ao comprimento total do treino e mostraram que $N$ e $D$ devem escalar juntos ($N_{\\text{opt}} \\propto C^{0{,}5}$, $D_{\\text{opt}} \\propto C^{0{,}5}$), exigindo cerca de **$D \\approx 20 N$ tokens por parâmetro** para minimizar a perda sob um orçamento fixo $C$. Assim, o Chinchilla 70B (1,4T tokens) superou o Gopher 280B com o mesmo custo computacional.

Hoje, porém, predomina o regime **Inference-Optimal**: o Llama 3 8B foi treinado em cerca de **15 trilhões de tokens** ($\\approx 1.875$ tokens/parâmetro, quase $100\\times$ acima da razão de Chinchilla). O motivo é econômico: o custo total de um modelo popular é $C_{\\text{treino}} + C_{\\text{inferência}}$. Investir mais computação uma vez no treino para fortalecer um modelo compacto de 8B reduz drasticamente o custo por resposta ao servir milhões de usuários depois.`,
            callout: {
              type: 'math',
              title: 'O fator real de GPU: MFU (Model FLOPs Utilization)',
              content:
                'Uma GPU NVIDIA H100 SXM oferece cerca de 989 TFLOP/s em BF16 denso no papel, mas comunicação entre GPUs, sincronizações e acessos à memória reduzem a utilização efetiva (**MFU**) para algo tipicamente entre $35\\%$ e $55\\%$. Sempre multiplique o pico teórico pela MFU ao estimar horas de treino.',
            },
          },
          {
            title: 'Curadoria de Dados, Tokenização e Engenharia de Treinamento',
            body: `Na escala de trilhões de tokens, **dados melhores deslocam toda a curva da lei de escala para baixo**. Um pipeline moderno de pré-treinamento envolve quatro escolhas principais:

- **Deduplicação e filtragem semântica:** remoção de cópias exatas e quase duplicadas usando técnicas de assinatura rápida como *MinHash/LSH* (*Locality-Sensitive Hashing*), eliminação de spam e seleção com classificadores de qualidade (como *FineWeb-Edu* e *DCLM*).
- **Mistura de domínios e Annealing (Cooldown):** incluir proporção expressiva de código-fonte e matemática costuma beneficiar o raciocínio geral; na reta final do treino (cronograma *WSD — Warmup-Stable-Decay*), reduz-se a taxa de aprendizado enquanto se eleva o peso de livros didáticos e dados técnicos bem revisados.
- **Tokenização (BPE):** vocabulários maiores (de 32k no Llama 2 para 128k no Llama 3 e ~152k no Qwen 2.5) diminuem o número de tokens necessários para idiomas como o português e código-fonte (menor *fertilidade*), acelerando a geração ao custo de uma matriz de embedding maior.
- **Paralelismo distribuído:** modelos grandes são divididos em dezenas ou milhares de GPUs usando *DDP / FSDP / ZeRO* (detalhados na Lição 8.4), *Tensor Parallelism* (fatiamento de matrizes dentro do nó) e *Pipeline Parallelism* (camadas em nós distintos).`,
            callout: {
              type: 'warning',
              title: 'Repetição excessiva de épocas e contaminação',
              content:
                'Repetir os mesmos dados muitas vezes reduz rapidamente o ganho marginal (Muennighoff et al., 2023, observaram queda clara após ~4 épocas). Além disso, exemplos de benchmarks vazados no treino inflam notas sem melhorar a generalização real.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Superfície Paramétrica de Chinchilla e Orçamento Computacional',
          formulaLatex:
            'L(N, D) = E + \\frac{A}{N^\\alpha} + \\frac{B}{D^\\beta}, \\qquad C \\approx 6 N D \\implies N_{\\text{opt}} \\propto C^{\\frac{\\beta}{\\alpha + \\beta}}, \\quad D_{\\text{opt}} \\propto C^{\\frac{\\alpha}{\\alpha + \\beta}}',
          explanation:
            'A perda de entropia cruzada decompõe-se em três parcelas: a entropia irredutível do texto ($E$), o erro por capacidade finita do modelo ($A / N^\\alpha$) e o erro por dados finitos ($B / D^\\beta$). Minimizando $L(N, D)$ sob a restrição $6 N D = C$ por multiplicadores de Lagrange, obtemos os expoentes exatos de alocação entre tamanho do modelo e volume de tokens.',
          symbolGlossary: [
            {
              symbol: 'N',
              meaning: 'Número de parâmetros do modelo (excluindo embeddings)',
              intuition: 'Capacidade representacional da rede.',
            },
            {
              symbol: 'D',
              meaning: 'Número total de tokens vistos no treinamento',
              intuition: 'Volume de texto processado durante o pré-treinamento.',
            },
            {
              symbol: 'C \\approx 6ND',
              meaning: 'Orçamento computacional total em FLOPs',
              intuition: 'Esforço total de cálculo que governa tempo de cluster e custo energético.',
            },
            {
              symbol: 'E',
              meaning: 'Entropia irredutível do texto natural',
              intuition: 'Piso impossível de zerar — ninguém prevê com 100% de certeza um nome próprio inédito.',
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
              'Passo 3 — Tempo de relógio (*wall-clock*): $t = \\frac{5{,}88 \\times 10^{21}}{2{,}8483 \\times 10^{16}} \\approx 206.437\\text{ s} \\approx 57{,}34\\text{ horas}$ (cerca de $2{,}39$ dias).',
              'Passo 4 — Interpretação da Perplexidade: se a perda de validação cai de $\\mathcal{L}_1 = 2{,}3026$ para $\\mathcal{L}_2 = 1{,}6094$, a perplexidade cai pela metade: de $\\exp(2{,}3026) = 10{,}0$ para $\\exp(1{,}6094) = 5{,}0$ candidatos equiprováveis por token.',
            ],
            conclusion:
              'Com três contas simples ($6ND$, pico $\\times$ MFU e divisão), estimamos o tempo de cluster e a alocação entre parâmetros e tokens antes de disparar um treinamento caro.',
          },
        },
        codeExample: {
          title: 'Otimizador Numérico de Chinchilla Scaling Laws e Estimador de Cluster H100',
          language: 'python',
          description:
            'Usa a superfície paramétrica calibrada de Chinchilla (Besiroglu et al., 2024) para encontrar o par ótimo (N*, D*) em um orçamento fixo de 5.88e21 FLOPs e compara modelos subtreinados e sobretreinados.',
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
              'Chinchilla minimiza apenas o custo do **treinamento**. Quando um modelo servirá bilhões de chamadas de API ou rodará localmente, treinar um modelo menor com muito mais dados (regime *inference-optimal*) reduz o custo total de operação.',
          },
          {
            myth: 'Quanto mais terabytes brutos raspados da internet forem jogados no treino, melhor o LLM ficará.',
            reality:
              'Texto duplicado, páginas de spam e HTML ruidoso desperdiçam FLOPs e induzem memorização literal. Filtrar coleções brutas para conjuntos menores de alta qualidade educacional e código produz modelos bem superiores.',
          },
          {
            myth: 'Se a perplexidade de validação é baixa, o modelo automaticamente segue instruções e não alucina.',
            reality:
              'Perplexidade mede quão bem o modelo prevê continuações do corpus de pré-treino. Seguir instruções com segurança, admitir desconhecimento e formatar respostas exige pós-treinamento (SFT e RLHF/DPO) — tema da Semana 9.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é o orçamento aproximado em FLOPs para pré-treinar um Transformer denso de $10\\text{B}$ parâmetros em $200\\text{B}$ tokens?',
            options: [
              '$2{,}0 \\times 10^{21}$ FLOPs, considerando apenas o custo do forward pass sem backprop.',
              '$6{,}0 \\times 10^{21}$ FLOPs, multiplicando apenas a soma de $N$ e $D$ pelo fator $6$.',
              '$1{,}2 \\times 10^{22}$ FLOPs, aplicando a aproximação $C \\approx 6 N D$.',
              '$2{,}0 \\times 10^{23}$ FLOPs, elevando o número de parâmetros ao quadrado na atenção.',
            ],
            correctIndex: 2,
            explanation:
              'Pela regra $C \\approx 6 N D$, temos $6 \\times (10^{10}) \\times (2 \\times 10^{11}) = 12 \\times 10^{21} = 1{,}2 \\times 10^{22}$ FLOPs.',
          },
          {
            question:
              'Por que famílias como Llama 3 (8B em ~15T tokens) treinam muito além da proporção Chinchilla de 20 tokens por parâmetro?',
            options: [
              'Para reduzir o custo de inferência: modelos menores bem treinados gastam menos VRAM e latência.',
              'Porque a aproximação $C \\approx 6ND$ deixou de valer após a introdução de núcleos Tensor Core em GPUs Hopper.',
              'Porque a lei de Chinchilla se aplica somente a modelos menores que 1B de parâmetros antes da fase de cooldown.',
              'Para induzir memorização literal em múltiplas épocas sobre os mesmos dados, reduzindo a perda abaixo da entropia $E$.',
            ],
            correctIndex: 0,
            explanation:
              'O ponto ótimo de Chinchilla minimiza apenas o custo de treino, ignorando a inferência futura. Investir mais compute uma única vez para fortalecer um modelo compacto reduz drasticamente o custo por token gerado em produção.',
          },
          {
            question:
              'Um modelo de linguagem atinge perda de entropia cruzada $\\mathcal{L} = \\ln(4) \\approx 1{,}3863$ nats em um conjunto de teste. Qual é sua Perplexidade?',
            options: [
              '$1{,}3863$, pois a perplexidade coincide diretamente com a entropia cruzada quando medida em nats.',
              '$2{,}0$, obtida elevando $2$ à potência da entropia cruzada arredondada para o inteiro mais próximo.',
              '$16{,}0$, resultante de elevar o número de candidatos equiprováveis ao quadrado pela regra da cadeia.',
              '$4{,}0$, obtida aplicando $\\exp(\\mathcal{L}) = \\exp(\\ln 4) = 4$.',
            ],
            correctIndex: 3,
            explanation:
              'Quando a entropia cruzada usa logaritmo natural (nats), a perplexidade é $\\text{PPL} = \\exp(\\mathcal{L}) = \\exp(\\ln 4) = 4{,}0$, equivalente a escolher uniformemente entre 4 tokens plausíveis em média.',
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
        title: 'Decodificação e Amostragem: Greedy, Beam, Temperature, Top-k, Top-p e Speculative Decoding',
        tagline:
          'Como transformar dezenas de milhares de logits em texto coerente, variado e mais rápido sem distorcer a distribuição alvo.',
        durationMin: 50,
        intuition: {
          hook: 'O LLM não devolve "a resposta pronta" — ele devolve dezenas de milhares de probabilidades a cada passo. Como escolher o próximo token sem cair em repetições nem em frases desconexas?',
          analogyTitle: 'O Improviso de Jazz e a Auditoria do Maestro',
          analogyBody:
            'Pense no LLM como um pianista escolhendo a próxima nota entre milhares de possibilidades. **Greedy** toca sempre a nota mais previsível (seguro, mas pode travar em repetições). **Temperature** ajusta o grau de risco: perto de $0$, precisão rígida; acima de $1$, mais variedade. **Top-p (Nucleus)** adapta o leque de opções à certeza do momento: após "A capital do Brasil é...", só 1 opção cobre 90% da probabilidade; após "Era uma vez um...", o leque abre para dezenas de caminhos. Já o **Speculative Decoding** coloca um aprendiz veloz (modelo pequeno) para propor 5 notas à frente enquanto o maestro (modelo grande) confere as 5 notas **de uma só vez em paralelo**, aceitando as corretas e corrigindo o primeiro erro — mantendo exatamente a distribuição do maestro.',
          keyTakeaways: [
            'Greedy é míope e sujeito a loops; Beam Search busca maior probabilidade global da sequência, mas favorece textos genéricos e repetitivos em conversação aberta.',
            'Temperature reescala logits ($z_i / T$); Top-p (Nucleus) e Min-p cortam a cauda longa de tokens improváveis adaptando-se à entropia de cada contexto, com ordem de aplicação variando entre motores.',
            'Speculative Decoding aproveita que, com KV Cache, verificar $K$ tokens em paralelo na GPU leva tempo parecido ao de gerar $1$ token, acelerando respostas previsíveis.',
            'O critério de rejeição $\\min(1, p(x)/q(x))$ somado à distribuição residual garante que o Speculative Decoding preserva **matematicamente** a distribuição exata do modelo grande $p$.',
          ],
        },
        sections: [
          {
            title: 'Decodificação Determinística: Greedy Decoding e Beam Search',
            body: `A cada passo $t$, a camada final do LLM produz um vetor de logits $z \\in \\mathbb{R}^{|V|}$ sobre todo o vocabulário. A estratégia mais simples é o **Greedy Decoding** (busca gulosa):

$$\\hat{y}_t = \\arg\\max_{v \\in V} P(v \\mid y_{<t})$$

Greedy é rápido e útil para extração factual curta ou formatos rígidos, mas é **míope**: escolher o token mais provável agora pode empurrar a frase para continuações ruins depois, além de favorecer *degeneração* (repetição em ciclo de trechos idênticos).

O **Beam Search** tenta reduzir essa miopia mantendo em paralelo os $B$ melhores caminhos parciais (*beams*), maximizando a log-probabilidade normalizada pelo comprimento:

$$\\text{Score}(y_{1:L}) = \\frac{1}{L^\\alpha} \\sum_{t=1}^{L} \\log P(y_t \\mid y_{<t})$$

Embora funcione bem em tradução automática e transcrição de fala (onde existe uma saída de referência estreita), Holtzman et al. (2020) mostraram que textos escritos por humanos **não** vivem na região de máxima probabilidade — eles têm variações naturais de surpresa. Por isso, em chat aberto, Beam Search tende a gerar respostas genéricas e repetitivas.`,
            callout: {
              type: 'warning',
              title: 'Por que assistentes modernos evitam Beam Search?',
              content:
                'Além de multiplicar o uso de memória de cache por $B$, o Beam Search prefere sequências conservadoras e repetitivas. Em diálogo aberto, amostragem estocástica controlada (Temperature + Top-p ou Min-p) produz textos mais naturais.',
            },
          },
          {
            title: 'Amostragem Estocástica: Temperature, Top-k, Top-p (Nucleus) e Min-p',
            body: `Para gerar texto variado sem sortear da "cauda longa" (onde milhares de tokens absurdos somam alguns pontos percentuais juntos e podem descarrilar a resposta), aplicamos transformações e filtros sobre os logits $z$:

- **Temperature ($T > 0$):** divide os logits por $T$ antes do Softmax, $p_i(T) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}$. Quando $T \\to 0^+$, a distribuição concentra-se no \`argmax\` (Greedy); em $T = 1$, preserva a distribuição original; para $T > 1$, achata os picos e eleva a entropia.
- **Top-k:** mantém apenas os $k$ tokens mais prováveis (ex.: $k = 40$). O limite é fixo: quando só 2 tokens fazem sentido, 38 candidatos ruins ainda entram; quando 100 palavras são boas, metade é cortada.
- **Top-p (Nucleus Sampling):** seleciona o **menor** conjunto $V^{(p)}$ cuja soma acumulada atinge $p$ (ex.: $p = 0{,}90$). Quando o modelo tem certeza, o núcleo encolhe para 1–2 tokens; quando o contexto é aberto, o núcleo se expande.
- **Min-p (Nguyen et al., 2024):** descarta qualquer token cuja probabilidade fique abaixo de $p_{\\text{base}} \\cdot p_{\\max}$ (ex.: $0{,}05 \\cdot p_{\\max}$), ajustando o corte proporcionalmente à confiança do token líder mesmo em temperaturas altas.`,
            callout: {
              type: 'tip',
              title: 'A ordem dos samplers depende do motor de inferência',
              content:
                'Aplicar temperatura antes ou depois do Top-p muda quais tokens sobrevivem ao corte. No **vLLM**, a temperatura normalmente entra *antes* dos filtros Top-k/Top-p/Min-p. Já no **llama.cpp**, a cadeia padrão aplica primeiro filtros de truncamento (como Top-k, Top-p e Min-p) e deixa a **temperatura por último** antes do sorteio — sendo a ordem configurável pelo usuário.',
            },
          },
          {
            title: 'KV Cache em Uma Linha e Speculative Decoding',
            body: `Antes de entender o **Speculative Decoding**, precisamos de um conceito de inferência que detalharemos na Lição 8.3: o **KV Cache**. Para evitar recalcular toda a frase anterior a cada novo token, o servidor guarda em memória (VRAM) as chaves $K$ e valores $V$ dos tokens já processados. Com o KV Cache ativo, gerar 1 token novo exige ler da memória da GPU quase todos os pesos do modelo apenas para fazer uma conta pequena — ou seja, os núcleos de cálculo ficam quase parados esperando os pesos chegarem (gargalo de **largura de banda de memória**).

Consequência prática: se aproveitarmos a mesma leitura de pesos da memória para verificar **$K = 5$ tokens de uma vez em paralelo**, o tempo na GPU é quase igual ao de gerar $1$ único token. O **Speculative Decoding** (Leviathan et al., 2023; Chen et al., 2023) transforma esse fato em ganho real de velocidade usando um modelo rascunho (*draft*) pequeno e rápido $q$ para auxiliar o modelo grande $p$:

- O modelo rascunho $q$ gera $K$ tokens candidatos $(x_1, \\dots, x_K)$ em sequência rápida (atualizando seu pequeno KV Cache).
- O modelo alvo $p$ avalia os $K$ tokens em **um único forward pass paralelo** sobre seu próprio KV Cache.
- Percorremos $i = 1, \\dots, K$ aceitando $x_i$ com probabilidade $\\min\\!\\left(1, \\frac{p(x_i)}{q(x_i)}\\right)$. Se todos forem aceitos, ganhamos ainda um $(K+1)$-ésimo token direto do último logit de $p$ (e mantemos os $K$ estados no KV Cache).
- No primeiro token rejeitado, descartamos o restante do rascunho (junto com suas entradas no KV Cache) e sorteamos o substituto da **distribuição residual** $p_{\\text{res}}(x) \\propto \\max(0, p(x) - q(x))$.

A probabilidade marginal final de qualquer token $x$ sair do algoritmo é **exatamente $p(x)$** — zero alteração na distribuição do modelo grande, com aceleração frequente de $2\\times$ a $3\\times$ em textos previsíveis como código-fonte e resumos.`,
            callout: {
              type: 'math',
              title: 'Prova em 2 casos de que Speculative Decoding é exato',
              content:
                'Para qualquer token $x$: (1) se $q(x) \\le p(x)$, ele é aceito sempre que proposto ($q(x) \\cdot 1$) e ainda recebe massa $p(x) - q(x)$ na distribuição residual em caso de rejeição, somando $q(x) + (p(x) - q(x)) = p(x)$; (2) se $q(x) > p(x)$, é aceito com prob. $p(x)/q(x)$ e tem $0$ na residual, somando $q(x) \\cdot \\frac{p(x)}{q(x)} = p(x)$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Temperature Softmax e Critério Exato de Speculative Decoding',
          formulaLatex:
            'p_i(T) = \\frac{\\exp(z_i / T)}{\\sum_{j=1}^{|V|} \\exp(z_j / T)}, \\qquad \\mathbb{P}(\\text{aceitar } x) = \\min\\!\\left(1, \\frac{p(x)}{q(x)}\\right), \\qquad p_{\\text{res}}(x) = \\frac{\\max(0, p(x) - q(x))}{\\sum_{x\'} \\max(0, p(x\') - q(x\'))}',
          explanation:
            'A primeira equação mostra como a temperatura $T$ controla a nitidez (entropia) da distribuição sobre o vocabulário. As duas seguintes definem o esquema de rejeição do Speculative Decoding: o modelo grande $p$ corrige exatamente qualquer excesso ou falta de probabilidade do rascunho $q$, garantindo equivalência matemática à amostragem direta de $p$.',
          symbolGlossary: [
            {
              symbol: 'z_i',
              meaning: 'Logit bruto do $i$-ésimo token do vocabulário',
              intuition: 'Pontuação não normalizada produzida pela camada de saída.',
            },
            {
              symbol: 'T > 0',
              meaning: 'Parâmetro de Temperatura',
              intuition: 'Controla a concentração da distribuição: $T < 1$ aguça picos, $T > 1$ achata a curva.',
            },
            {
              symbol: 'p(x), \\; q(x)',
              meaning: 'Distribuições do modelo alvo (grande) e do rascunho (pequeno)',
              intuition: 'O alvo $p$ define a distribuição desejada; o rascunho $q$ propõe candidatos depressa.',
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
              'Em $T = 0{,}5$: dividimos $z$ por $0{,}5 \\implies [8, 6, 2, 0]$, gerando $[0{,}8786, \\; 0{,}1189, \\; 0{,}0022, \\; 0{,}0003]$. Já no 1º token temos $0{,}8786 \\ge 0{,}85 \\implies$ Top-$p$ mantém **1 token**. Em $T = 2{,}0$: $[0{,}5089, \\; 0{,}3087, \\; 0{,}1136, \\; 0{,}0689] \\implies$ precisa de **3 tokens** (soma $0{,}9311 \\ge 0{,}85$).',
              'Parte B (Speculative Decoding): sejam 3 tokens $\\{A, B, C\\}$ com alvo $p = [0{,}6, \\; 0{,}3, \\; 0{,}1]$ e rascunho $q = [0{,}4, \\; 0{,}5, \\; 0{,}1]$. As chances de aceitação $\\min(1, p/q)$ são $[1{,}0, \\; 0{,}6, \\; 1{,}0]$: apenas o token $B$ (superestimado por $q$) pode ser rejeitado, com prob. $1 - 0{,}6 = 0{,}4$.',
              'A chance total de rejeição é $q(B) \\cdot 0{,}4 = 0{,}5 \\times 0{,}4 = 0{,}20$. A residual $\\max(0, p - q) = [0{,}2, 0, 0]$ normalizada coloca $100\\%$ no token $A$ ($p_{\\text{res}} = [1, 0, 0]$). Assim, a probabilidade final de gerar $A$ é $q(A)\\cdot 1 + 0{,}20 \\cdot 1 = 0{,}4 + 0{,}2 = 0{,}6 = p(A)$, e de gerar $B$ é $0{,}5 \\cdot 0{,}6 = 0{,}3 = p(B)$.',
            ],
            conclusion:
              'Temperature e Top-p ajustam juntos a largura do núcleo candidato, enquanto o Speculative Decoding devolve a distribuição exata $[0{,}6, 0{,}3, 0{,}1]$ com $80\\%$ de aceitação do rascunho.',
          },
        },
        codeExample: {
          title: 'Nucleus Sampling (Top-p) e Simulação Monte Carlo de Speculative Decoding',
          language: 'python',
          description:
            'Demonstra a variação dinâmica do núcleo Top-p sob diferentes temperaturas e verifica com 100.000 amostras que o Speculative Decoding converge para a distribuição alvo p.',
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
              'A soma em ponto flutuante na GPU não é associativa ($(a+b)+c \\ne a+(b+c)$), e servidores com *continuous batching* ou roteamento MoE podem variar pequenos arredondamentos entre lotes, invertendo empates próximos de logits.',
          },
          {
            myth: 'Speculative Decoding troca qualidade das respostas por velocidade, como uma aproximação.',
            reality:
              'Diferentemente de servir diretamente um modelo menor, o esquema de aceitação por rejeição combinado à distribuição residual garante que a distribuição de saída seja **matematicamente idêntica** à do modelo alvo.',
          },
          {
            myth: 'Top-k e Top-p fazem a mesma coisa, bastando ajustar os números.',
            reality:
              'Top-k fixa o número de tokens independentemente da certeza do modelo. Top-p adapta a largura do conjunto à entropia local: mantém 1 token quando a resposta é óbvia e dezenas quando o contexto é aberto.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que o Speculative Decoding acelera a geração em GPUs mesmo executando o modelo grande $p$ para conferir os $K$ tokens do rascunho?',
            options: [
              'Porque o decode é limitado por banda de memória; conferir $K$ tokens juntos reaproveita uma leitura dos pesos.',
              'Porque o modelo grande $p$ pula automaticamente metade das camadas Transformer sempre que recebe tokens propostos por $q$.',
              'Porque a etapa de verificação dispensa o uso do KV Cache e recalcula apenas a última camada linear de vocabulário.',
              'Porque o algoritmo aceita todos os tokens do modelo rascunho sem checagem sempre que a temperatura está acima de $0{,}5$.',
            ],
            correctIndex: 0,
            explanation:
              'Ler os pesos do modelo da HBM para processar 1 token ou 5 tokens leva tempo parecido. Quando vários tokens do rascunho são aceitos por passo, a taxa efetiva de tokens por segundo aumenta sem alterar a distribuição de $p$.',
          },
          {
            question:
              'Se o modelo rascunho propõe um token $x$ com $q(x) = 0{,}20$, mas o modelo alvo atribui $p(x) = 0{,}50$, qual é a probabilidade de aceitação no Speculative Decoding?',
            options: [
              '$0{,}40$, obtida dividindo a probabilidade do rascunho $q(x)$ pela probabilidade do alvo $p(x)$.',
              '$0{,}30$, correspondente à diferença direta $p(x) - q(x)$ que entra na distribuição residual.',
              '$1{,}00$, pois $\\min(1, p(x)/q(x)) = \\min(1, 2{,}5) = 1$ — o token é aceito com certeza.',
              '$0{,}50$, igual à própria probabilidade atribuída pelo modelo alvo $p(x)$ após o Softmax.',
            ],
            correctIndex: 2,
            explanation:
              'A regra de aceitação é $\\min(1, p(x)/q(x)) = \\min(1, 0{,}50/0{,}20) = 1{,}0$. Como o rascunho subestimou $x$, aceitamos sempre que $x$ é proposto (e o déficit $0{,}30$ entra na distribuição residual).',
          },
          {
            question: 'O que acontece com a distribuição de probabilidade de um LLM quando elevamos a Temperatura de $T = 0{,}2$ para $T = 1{,}8$?',
            options: [
              'A distribuição fica mais pontiaguda e determinística, reduzindo a entropia perto do comportamento Greedy.',
              'A distribuição fica mais achatada (maior entropia), aumentando a chance relativa de tokens menos prováveis.',
              'A ordenação relativa dos tokens se inverte, fazendo o token de menor logit assumir a primeira posição.',
              'Os tokens fora do Top-p são descartados antes mesmo de dividir os logits pela nova temperatura.',
            ],
            correctIndex: 1,
            explanation:
              'Dividir os logits por um $T > 1$ reduz as diferenças entre eles, aproximando o Softmax da distribuição uniforme e aumentando a entropia (sem inverter a ordem do ranking).',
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
        title: 'KV Cache, FlashAttention (IO-Aware), PagedAttention (vLLM) e Quantização (FP8, INT8, INT4)',
        tagline:
          'A engenharia de hardware e sistemas por trás da inferência em escala: por que mover bytes na GPU custa mais caro que fazer multiplicações.',
        durationMin: 60,
        intuition: {
          hook: 'Uma GPU H100 consegue fazer quase 1 quatrilhão de operações por segundo — então por que servir um modelo de 8B para dezenas de usuários simultâneos rapidamente esgota a VRAM e trava a taxa de tokens por segundo?',
          analogyTitle: 'O Chef na Bancada (SRAM) vs. A Despensa no Subsolo (HBM)',
          analogyBody:
            'Imagine um chef rapidíssimo (os Tensor Cores) trabalhando sobre uma bancada pequena e instantânea dentro do chip (**SRAM**: cerca de $34\\text{ MB}$ de cache L1/memória compartilhada somados a $50\\text{ MB}$ de cache L2 na H100), conectada por uma escada estreita a uma despensa grande no subsolo (**HBM**, $80\\text{ GB}$ de VRAM). A atenção ingênua desce a escada para despejar uma bandeja gigante $T \\times T$ no subsolo e sobe de novo para buscá-la — gastando quase todo o tempo na escada. O **FlashAttention** fatia os dados em blocos que cabem na bancada para concluir a conta sem gravar $T \\times T$ no subsolo. O **KV Cache** guarda os vetores já preparados dos tokens anteriores na prateleira. O **PagedAttention (vLLM)** organiza essa prateleira em páginas de tamanho fixo, cortando quase toda a folga desperdiçada. E a **Quantização (INT4/FP8)** compacta os pesos para trazer até $4\\times$ mais informação em cada viagem pela escada.',
          keyTakeaways: [
            'A fase de **Prefill** (ler o prompt) é *compute-bound* (governa o TTFT), enquanto a fase de **Decode** (gerar 1 token por vez) é *memory-bandwidth-bound* (governa tokens/segundo).',
            'O KV Cache cresce linearmente com lote, contexto e camadas: $\\text{Mem}_{\\text{KV}} = 2 B S L H_{kv} d_h b$, tornando-se o maior limitador de concorrência em contextos longos.',
            'FlashAttention usa *tiling* em SRAM + **Online Softmax** para calcular atenção exata com memória $O(N)$ em vez de $O(N^2)$ e muito menos tráfego de HBM.',
            'O **Continuous Batching** (introduzido pelo **Orca**, 2022) combinado ao **PagedAttention** (vLLM, 2023) reduz a fragmentação interna do KV Cache para menos de $4\\%$ e habilita *Prefix Caching*; já a quantização W4A16 (AWQ/GPTQ) acelera o decode limitado por banda de memória.',
          ],
        },
        sections: [
          {
            title: 'Prefill vs. Decode, Roofline Model e a Matemática do KV Cache',
            body: `Sem cache, gerar o $t$-ésimo token exigiria recalcular as projeções $K$ e $V$ de todos os $t-1$ tokens anteriores a cada passo — um desperdício cúbico $O(T^3)$ ao longo da resposta. O **KV Cache** armazena os tensores $K$ e $V$ já calculados de cada camada; a cada token novo, calculamos apenas um vetor $q_t, k_t, v_t$, anexamos $k_t, v_t$ ao cache e fazemos atenção sobre o histórico em $O(t)$.

Isso divide a inferência em dois regimes físicos bem distintos no **Roofline Model** (modelo que compara capacidade de cálculo e banda de memória da GPU — na H100 SXM: pico BF16 de $989\\text{ TFLOP/s}$ vs. banda HBM3 de $3{,}35\\text{ TB/s} \\implies$ ponto de equilíbrio em $\\approx 295\\text{ FLOPs/byte}$):

- **Prefill (processamento do prompt):** todos os $S$ tokens do prompt entram juntos em grandes multiplicações matriz-matriz (\`GEMM\`). A intensidade aritmética supera facilmente $295\\text{ FLOPs/byte}$ $\\implies$ **Compute-Bound** (governa o *TTFT — Time To First Token*).
- **Decode (geração token a token):** para um usuário único ($B=1$) em uma única H100 de $80\\text{ GB}$, considere um modelo de **8B parâmetros em FP16/BF16** ($\\approx 16\\text{ GB}$ de pesos). A cada token gerado, precisamos ler os $16\\text{ GB}$ da HBM para executar apenas $2$ FLOPs por peso (multiplicação matriz-vetor \`GEMV\`) $\\implies$ intensidade aritmética de $\\approx 1\\text{ FLOP/byte}$, regime totalmente **Memory-Bandwidth-Bound**. Mesmo ignorando a leitura do KV Cache, o teto físico de velocidade fica limitado por $\\frac{3{,}35\\text{ TB/s}}{16\\text{ GB}} = \\frac{3.350\\text{ GB/s}}{16\\text{ GB}} \\approx 209\\text{ tokens/s}$, com os Tensor Cores quase ociosos. (Um modelo de 70B em FP16 exige $\\approx 140\\text{ GB}$ só para pesos e nem sequer cabe em uma única H100 de 80 GB, exigindo múltiplas GPUs ou quantização.)

A memória do KV Cache obedece à fórmula exata:

$$\\text{Mem}_{\\text{KV}} = 2 \\cdot B \\cdot S \\cdot L \\cdot H_{kv} \\cdot d_h \\cdot b$$

onde o fator $2$ conta $K$ e $V$, $B$ é o tamanho do lote, $S$ o comprimento da sequência, $L$ o número de camadas, $H_{kv}$ as cabeças KV, $d_h$ a dimensão por cabeça e $b$ os bytes por elemento ($2$ em FP16/BF16, $1$ em FP8).`,
            callout: {
              type: 'math',
              title: 'Por que aumentar o Batch melhora o throughput no Decode?',
              content:
                'No decode, ler os $16\\text{ GB}$ de pesos da HBM custa o mesmo tempo quer você gere 1 usuário ou 64 usuários em paralelo. Agrupar requisições eleva a intensidade aritmética de $1$ para $64\\text{ FLOPs/byte}$, multiplicando tokens/segundo totais — até esbarrar no limite de VRAM do KV Cache.',
            },
          },
          {
            title: 'FlashAttention (IO-Aware), Orca e PagedAttention (vLLM)',
            body: `A implementação padrão da atenção calcula $S = QK^\\top \\in \\mathbb{R}^{N \\times N}$, escreve $S$ na HBM lenta, lê $S$ de volta para fazer $P = \\text{softmax}(S)$, escreve $P$ na HBM e lê $P$ novamente para calcular $O = PV$. Para $N = 32.768$, uma única cabeça exigiria gigabytes só de matrizes intermediárias.

O **FlashAttention** (Dao et al., 2022; v2/v3) reescreve o algoritmo respeitando a hierarquia de memória (*IO-Aware*):
- Divide $Q, K, V$ em pequenos blocos (*tiles*) que cabem inteiros na **SRAM** rápida dentro do chip.
- Como o Softmax normalmente exige ver toda a linha antes de dividir pelo denominador, o FlashAttention usa **Online Softmax**: mantém um máximo corrente $m_i$ e um denominador corrente $\\ell_i$, reescalando o acumulador parcial de saída $O_i$ sempre que um novo bloco traz um máximo maior.
- Resultado: nunca materializa $N \\times N$ na HBM, reduz a memória de $O(N^2)$ para **$O(N)$** e acelera o cálculo com resultado matematicamente equivalente.

No servidor de inferência, dois avanços de sistemas revolucionaram o atendimento simultâneo:
- **Continuous Batching (Orca, Yu et al., 2022):** em vez de esperar a resposta mais longa de um lote inteiro terminar para aceitar novos usuários (*static batching*), o escalonamento ocorre **a cada iteração** — assim que uma sequência emite \`EOS\`, outra requisição ocupa sua vaga imediatamente.
- **PagedAttention (vLLM, Kwon et al., 2023):** pré-alocar um bloco contíguo para o comprimento máximo possível desperdiçava boa parte da VRAM em espaço reservado não utilizado. Inspirado na memória virtual de sistemas operacionais, o PagedAttention divide o KV Cache em pequenas páginas físicas fixas (ex.: 16 tokens por bloco), mapeadas por uma *Block Table*. Isso elimina a fragmentação **externa**, reduz a fragmentação **interna para menos de $4\\%$** (apenas a folga do último bloco de cada sequência) e permite **Prefix Caching** (várias requisições com o mesmo *system prompt* apontam para os mesmos blocos físicos sem duplicá-los).`,
            callout: {
              type: 'tip',
              title: 'FlashAttention não é aproximação',
              content:
                'Ao contrário de atenções esparsas ou lineares que mudam a fórmula do modelo, o FlashAttention calcula exatamente a mesma atenção padrão — divergindo apenas pelo arredondamento próprio da aritmética de ponto flutuante (unit roundoff de $\\approx 4{,}9 \\times 10^{-4}$ em FP16 e $\\approx 3{,}9 \\times 10^{-3}$ em BF16, como derivaremos na Lição 8.4).',
            },
          },
          {
            title: 'Quantização em Produção: FP8, INT8, INT4 (GPTQ / AWQ) e Outliers',
            body: `Como o decode é limitado pela transferência de bytes dos pesos pela HBM, reduzir a representação de FP16 ($16$ bits) para FP8 ($8$ bits) ou INT4 ($4$ bits) entrega **dois benefícios simultâneos**: menos consumo de VRAM e maior velocidade de geração de tokens.

Na quantização simétrica por grupo (ex.: grupos de 128 pesos compartilhando um fator de escala $s$):

$$q = \\text{clip}\\!\\left(\\text{round}\\!\\left(\\frac{w}{s}\\right), \\; -Q_{\\max}, \\; Q_{\\max}\\right), \\qquad \\hat{w} = q \\cdot s$$

Por que quantizar LLMs exige técnicas específicas? Dettmers et al. (*LLM.int8()*) observaram que, a partir de alguns bilhões de parâmetros, surgem **outliers sistemáticos** nas ativações (poucos canais com valores muito acima da média). Comprimir esses canais de forma ingênua degrada bastante a qualidade. As soluções práticas dividem-se em duas famílias:

- **Weight-Only Quantization (W4A16 — GPTQ, AWQ, GGUF):** guarda os pesos em 4 bits e desquantiza em registradores para FP16 no momento do cálculo. O **AWQ** (Lin et al., 2024) identifica cerca de $1\\%$ dos canais de peso ligados às ativações mais intensas e os protege por reescalonamento antes de quantizar, preservando bem a qualidade enquanto acelera o decode.
- **Weights + Activations (W8A8 — FP8 / SmoothQuant):** quantiza tanto pesos quanto ativações para aproveitar Tensor Cores nativos de 8 bits (como FP8 na H100/B200), acelerando também o **Prefill** e lotes grandes *compute-bound*.`,
            callout: {
              type: 'warning',
              title: 'Avalie além da Perplexidade ao quantizar',
              content:
                'Um modelo INT4 pode perder pouco em perplexidade geral, mas sofrer quedas relevantes em tarefas sensíveis de matemática multi-etapa ou sintaxe estrita de código. Sempre valide em benchmarks da sua tarefa antes de subir INT4 em produção.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Memória do KV Cache e Atualização Online Softmax do FlashAttention',
          formulaLatex:
            '\\text{Mem}_{\\text{KV}} = 2 \\cdot B \\cdot S \\cdot L \\cdot H_{kv} \\cdot d_h \\cdot b, \\qquad m_{\\text{novo}} = \\max(m_{\\text{ant}}, \\tilde{m}), \\quad \\ell_{\\text{novo}} = e^{m_{\\text{ant}} - m_{\\text{novo}}} \\ell_{\\text{ant}} + e^{\\tilde{m} - m_{\\text{novo}}} \\tilde{\\ell}',
          explanation:
            'A primeira equação dimensiona os bytes consumidos pelo KV Cache. A segunda mostra a atualização do FlashAttention: ao percorrer blocos de chaves/valores na SRAM, reescalamos o denominador antigo $\\ell_{\\text{ant}}$ por $e^{m_{\\text{ant}} - m_{\\text{novo}}}$ sempre que surge um novo máximo, reconstruindo o Softmax global exato em uma única passagem.',
          symbolGlossary: [
            {
              symbol: 'B, \\; S, \\; L',
              meaning: 'Tamanho do batch, comprimento da sequência e número de camadas',
              intuition: 'Os três multiplicadores de escala que fazem o KV Cache crescer rápido em produção.',
            },
            {
              symbol: 'H_{kv}, \\; d_h, \\; b',
              meaning: 'Cabeças de KV, dimensão da cabeça e bytes por elemento',
              intuition: 'Alvos diretos de redução via GQA (reduz $H_{kv}$) e KV Cache em FP8 (reduz $b$ de 2 para 1).',
            },
            {
              symbol: 'm_{\\text{ant}}, \\; \\tilde{m}',
              meaning: 'Máximo acumulado até o bloco anterior e máximo local do novo bloco',
              intuition: 'Mantém os expoentes $\\le 0$, evitando *overflow* nas exponenciais.',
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
              'Para 1 sequência de $8.192$ tokens: $8.192 \\times 128\\text{ KiB} = 1.048.576\\text{ KiB} = 1{,}0\\text{ GiB}$ ($2^{30}$ bytes). Para o lote $B = 16$, o KV Cache consome **$16{,}0\\text{ GiB}$** — o mesmo tamanho de todos os pesos FP16 do modelo. Sem GQA ($H_{kv} = 32$), seriam **$64{,}0\\text{ GiB}$**.',
              'Parte B (Online Softmax): divida os logits $[2{,}0, \\; 0{,}0, \\; 3{,}0, \\; 1{,}0]$ em dois blocos na SRAM: Bloco 1 $= [2, 0]$ e Bloco 2 $= [3, 1]$. No Bloco 1: $m_1 = 2$, $\\ell_1 = e^0 + e^{-2} \\approx 1{,}1353$.',
              'No Bloco 2: $\\tilde{m} = 3$, $\\tilde{\\ell} = e^0 + e^{-2} \\approx 1{,}1353$. Atualizando: $m_{\\text{novo}} = \\max(2, 3) = 3$ e $\\ell_{\\text{novo}} = e^{2-3}(1{,}1353) + e^{3-3}(1{,}1353) = 0{,}3679(1{,}1353) + 1{,}1353 = 1{,}5530$. Conferindo no vetor global: $e^{2-3} + e^{0-3} + e^{3-3} + e^{1-3} = 0{,}3679 + 0{,}0498 + 1 + 0{,}1353 = 1{,}5530$ — idêntico.',
            ],
            conclusion:
              'GQA economizou $48\\text{ GiB}$ de VRAM neste lote, e o Online Softmax reconstruiu o denominador global exato sem armazenar os dois blocos juntos na HBM.',
          },
        },
        codeExample: {
          title: 'FlashAttention (Online Softmax em Blocos), KV Cache e Quantização INT4 por Grupo',
          language: 'python',
          description:
            'Implementa o loop de blocos do FlashAttention comprovando equivalência numérica na casa de 1e-16 em float64 frente à atenção ingênua, compara KV Cache MHA vs. GQA e quantiza uma matriz de pesos em INT4.',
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
              'FlashAttention calcula a **mesma** atenção exata sobre todos os pares de tokens. O ganho de velocidade vem de evitar leituras e escritas na HBM lenta usando blocos na SRAM e Online Softmax.',
          },
          {
            myth: 'Na fase de geração (decode) de um usuário único, o gargalo da GPU é falta de TFLOPs.',
            reality:
              'Em lotes pequenos, o decode tem intensidade aritmética baixíssima (~1 FLOP/byte) e fica travado pela **largura de banda de memória HBM**. GPUs com mais GB/s de banda vencem GPUs com mais TFLOPs nesse regime.',
          },
          {
            myth: 'Quantizar pesos para INT4 (W4A16) só serve para economizar VRAM, sem acelerar a geração porque a conta continua em FP16.',
            reality:
              'Como o decode é limitado por leitura de memória, ler cerca de $4\\times$ menos bytes da HBM e desquantizar nos registradores do chip acelera substancialmente a taxa de tokens por segundo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual mecanismo permite ao FlashAttention evitar a alocação da matriz $N \\times N$ na HBM preservando o resultado exato da atenção?',
            options: [
              'Substituir o Softmax por uma função linear baseada em ReLU para fatorar a multiplicação $(QK^\\top)V$.',
              'Restringir a janela de atenção apenas aos últimos 512 tokens vizinhos por meio de máscara em faixa.',
              'Quantizar automaticamente o KV Cache para 4 bits antes de gravar a matriz de atenção na memória principal.',
              'Processar blocos de $Q, K, V$ na SRAM atualizando o máximo e o denominador correntes (**Online Softmax**).',
            ],
            correctIndex: 3,
            explanation:
              'Ao manter $(m_i, \\ell_i)$ na SRAM rápida e reescalar a saída acumulada a cada bloco de chaves e valores, o FlashAttention obtém o Softmax global exato sem gravar $QK^\\top$ na HBM.',
          },
          {
            question: 'Qual problema específico o **PagedAttention** (vLLM) resolve no gerenciamento de memória durante a inferência?',
            options: [
              'Substitui o Continuous Batching do Orca eliminando a necessidade de escalonamento por iteração.',
              'Divide o KV Cache em páginas fixas, baixando a fragmentação interna para $<4\\%$ e permitindo Prefix Caching.',
              'Zera completamente qualquer desperdício de memória, garantindo $0\\%$ de folga até no último bloco de cada sequência.',
              'Comprime os pesos do modelo de FP16 para INT4 automaticamente durante o carregamento inicial da GPU.',
            ],
            correctIndex: 1,
            explanation:
              'Alocar blocos contíguos pelo comprimento máximo desperdiçava grande parte da VRAM. O PagedAttention organiza o KV Cache em páginas fixas, eliminando a fragmentação externa, reduzindo a interna para $<4\\%$ e habilitando Prefix Caching junto ao Continuous Batching do Orca.',
          },
          {
            question:
              'Por que a quantização somente de pesos W4A16 (como AWQ) acelera bastante o *Decode* com $B = 1$, mas traz pouco ganho em um *Prefill* muito longo?',
            options: [
              'Porque na fase de Prefill o modelo usa apenas o KV Cache e não multiplica os pesos das camadas lineares.',
              'Porque no Prefill o cálculo ocorre obrigatoriamente em FP32 na CPU antes de enviar as ativações para a GPU.',
              'Porque o Decode ($B=1$) é limitado por banda HBM (ler $4\\times$ menos bytes ajuda), enquanto o Prefill é limitado por compute FP16.',
              'Porque o AWQ desativa a proteção de canais outliers durante sequências longas, dobrando os FLOPs do Prefill.',
            ],
            correctIndex: 2,
            explanation:
              'No Decode ($B=1$), o gargalo é transferir pesos da HBM, então comprimir para 4 bits acelera a leitura. No Prefill longo (*compute-bound*), desquantizar para FP16 não aumenta os TFLOPs — para acelerar Prefill, usam-se formatos W8A8 como FP8 nativo.',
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
        title: 'Precisão Numérica e Treino Distribuído: FP16, BF16, FP8, NF4, Loss Scaling, Checkpointing e FSDP',
        tagline:
          'Como escolher quantos bits vão para faixa ou precisão — e como treinar modelos que não cabem em uma única GPU.',
        durationMin: 55,
        intuition: {
          hook: 'Por que um modelo de 7 bilhões de parâmetros que ocupa apenas 14 GB em disco estoura uma GPU de 80 GB na hora de treinar — e por que o formato BF16 destronou o FP16 no treino de LLMs?',
          analogyTitle: 'A Etiqueta de Notação Científica e a Cozinha Compartilhada',
          analogyBody:
            'Imagine escrever números em uma etiqueta com espaço fixo de 16 quadradinhos (bits). Você precisa decidir quantos quadradinhos dedica ao **expoente** (o alcance: de números minúsculos a gigantescos) e quantos dedica à **mantissa** (quantas casas de detalhe cabem). O **FP16** escolhe mais casas de detalhe e pouco alcance — então gradientes minúsculos viram zero (*underflow*). O **BF16** escolhe menos casas de detalhe, mas copia exatamente o alcance gigante do FP32, evitando estouros. Já no treino distribuído, **DDP** dá uma cozinha completa idêntica para cada cozinheiro (rápido, mas exige espaço repetido), enquanto **ZeRO/FSDP** divide despensa, panelas e livros de receita entre todos os cozinheiros e busca cada ingrediente só no segundo em que a receita pede.',
          keyTakeaways: [
            'Um número em ponto flutuante divide seus bits em **sinal** ($s$), **expoente** ($e$, controla a faixa dinâmica) e **mantissa** ($m$, controla a precisão relativa, com erro de arredondamento unitário $u = 2^{-(m+1)}$).',
            '**BF16** (8 bits de expoente, 7 de mantissa) tem a mesma faixa do **FP32** e dispensa **Dynamic Loss Scaling**, ao contrário do **FP16** (5 bits de expoente, 10 de mantissa), que sofre *overflow* acima de $65.504$ e *underflow* em gradientes pequenos.',
            '**FP8** (E4M3 para pesos/ativações, E5M2 para gradientes) dobra o pico de cálculo em GPUs modernas, enquanto **NF4** (4-bit NormalFloat) posiciona 16 níveis nos quantis de uma curva normal para comprimir pesos congelados.',
            'Treinar com AdamW em precisão mista consome **$16\\Psi$ bytes** estáticos (pesos, gradientes e estados FP32); **Activation Checkpointing** reduz memória de ativações recalculando-as no backward, e **ZeRO-1/2/3 (FSDP)** fatia otimizador, gradientes e pesos entre $N_d$ GPUs.',
          ],
        },
        sections: [
          {
            title: 'Anatomia do Ponto Flutuante: FP32, FP16, BF16, FP8 e NF4',
            body: `Computadores representam números reais aproximados usando **notação científica em base $2$**:

$$x = (-1)^s \\times (1 + f) \\times 2^{e - \\text{bias}}$$

onde $s$ é $1$ bit de **sinal** ($0$ positivo, $1$ negativo), $e$ é o **expoente** deslocado pelo *bias* (define a **faixa dinâmica**, do menor ao maior número) e $f$ é a parte fracionária armazenada nos $m$ bits de **mantissa** (define a **precisão relativa**, cujo erro máximo de arredondamento — chamado *unit roundoff* — é $u = 2^{-(m+1)}$).

Compare os cinco formatos usados em IA moderna:
- **FP32 (32 bits: 1s + 8e + 23m):** faixa até $\\approx 3{,}4 \\times 10^{38}$ e $u = 2^{-24} \\approx 6{,}0 \\times 10^{-8}$. Padrão de referência para acumulação e estados do otimizador.
- **FP16 (16 bits: 1s + 5e + 10m):** boa precisão ($u = 2^{-11} \\approx 4{,}9 \\times 10^{-4}$), mas faixa normal estreita ($6{,}1 \\times 10^{-5}$ a $65.504$). Facilmente estoura para \`inf\` ou zera gradientes pequenos.
- **BF16 — Brain Float 16 (16 bits: 1s + 8e + 7m):** menor precisão ($u = 2^{-8} \\approx 3{,}9 \\times 10^{-3}$), porém **exatamente os mesmos 8 bits de expoente do FP32** (mesma faixa dinâmica!). Redes neurais toleram bem ruído de arredondamento, mas quebram com *overflow/underflow* — por isso BF16 virou o padrão de treinamento em GPUs Ampere/Hopper/Blackwell e TPUs.
- **FP8 (8 bits: E4M3 e E5M2):** usado em hardware recente (como H100/B200). **E4M3** ($4$ bits expoente, $3$ mantissa, faixa até $\\pm 448$) guarda pesos e ativações no *forward* por ter mais precisão; **E5M2** ($5$ expoente, $2$ mantissa, faixa até $\\pm 57.344$) guarda gradientes no *backward* por ter maior alcance. Exige fatores de escala por tensor ou por bloco.
- **NF4 — 4-bit NormalFloat (QLoRA, Dettmers et al., 2023):** não é ponto flutuante uniforme. Como os pesos de redes neurais seguem aproximadamente uma distribuição normal $\\mathcal{N}(0, \\sigma^2)$, o NF4 distribui seus 16 níveis exatamente nos **quantis iguais da curva normal** — concentrando mais níveis perto de zero (onde está a maioria dos pesos) e menos nas caudas.`,
            callout: {
              type: 'math',
              title: 'Regra rápida para lembrar FP16 vs. BF16',
              content:
                'Truncar os últimos 16 bits de um **FP32** gera diretamente um **BF16** (mesmo alcance, mas perde $16$ bits de mantissa — cerca de $5$ dígitos decimais de detalhe). Já o **FP16** tem mais precisão perto de $1$, mas corta o expoente de $8$ para $5$ bits.',
            },
          },
          {
            title: 'Precisão Mista, Dynamic Loss Scaling e Activation Checkpointing',
            body: `Mesmo usando BF16 ou FP16 no *forward* e no *backward* para aproveitar os Tensor Cores, raramente armazenamos tudo em 16 bits. No **Mixed Precision Training** (Micikevicius et al., 2018), mantemos uma cópia mestre dos pesos (*master weights*) e os dois momentos do otimizador Adam ($m$ e $v$) em **FP32**. Motivo: se um peso vale $1{,}0$ e a atualização $-\\eta g$ vale $10^{-4}$, somar $1{,}0 + 10^{-4}$ diretamente em BF16 arredonda de volta para $1{,}0$ e o treino paralisa!

Quando o hardware só suporta **FP16** (como GPUs Volta/Turing ou alguns setups de consumo), entra o **Dynamic Loss Scaling**:
1. Multiplicamos a perda $\\mathcal{L}$ por uma escala grande $S$ (por exemplo, $S = 2^{15} = 32.768$) antes do \`backward()\`. Pela regra da cadeia, todos os gradientes ficam multiplicados por $S$, saindo da zona de *underflow* do FP16.
2. Antes do passo do otimizador em FP32, dividimos os gradientes por $S$ para recuperar o valor real.
3. Se algum gradiente produzir \`inf\` ou \`NaN\` (*overflow*), pulamos aquela atualização e reduzimos $S$ pela metade; após muitas iterações limpas, dobramos $S$. Em **BF16**, a faixa ampla dispensa loss scaling.

Outro consumidor silencioso de VRAM são as **ativações intermediárias** guardadas entre o forward e o backward (cujo tamanho cresce com o batch $B$, o contexto $T$ e as $L$ camadas). O **Activation Checkpointing** (ou *Gradient Checkpointing*, Chen et al., 2016) salva apenas as entradas de cada bloco Transformer (em vez de todos os tensores internos) e **recalcula** o forward de cada bloco durante o backward. Trocamos cerca de $33\\%$ de FLOPs extras (um segundo forward) por uma redução drástica na VRAM de ativações — frequentemente a diferença entre caber na GPU ou dar *Out of Memory* (OOM).`,
            callout: {
              type: 'tip',
              title: 'Quando ativar Activation Checkpointing?',
              content:
                'Se a GPU estoura VRAM ao aumentar o tamanho do contexto $T$ ou o micro-batch $B$, ative checkpointing seletivo (recalculando atenção ou blocos inteiros). O custo extra de tempo costuma ser compensado por permitir lotes maiores e melhor uso da GPU.',
            },
          },
          {
            title: 'Treino Distribuído: DDP, ZeRO (Estágios 1, 2 e 3) e PyTorch FSDP',
            body: `Faça a conta de memória estática (sem ativações) para treinar um modelo de $\\Psi$ parâmetros com **AdamW em precisão mista**:
- Pesos em BF16/FP16: $2\\Psi$ bytes.
- Gradientes em BF16/FP16: $2\\Psi$ bytes.
- Estados em FP32 (*master weights* $4\\Psi$ + primeiro momento $m$ $4\\Psi$ + segundo momento $v$ $4\\Psi$): $12\\Psi$ bytes.
- **Total estático:** **$16\\Psi$ bytes**! Para um modelo de $7\\text{B}$ parâmetros, isso já dá **$112\\text{ GB}$** — maior que uma GPU H100 de $80\\text{ GB}$!

Como dividir esse treino entre $N_d$ GPUs?
- **DDP (Distributed Data Parallel):** cada GPU mantém uma cópia completa dos $16\\Psi$ bytes, processa um pedaço diferente do lote de dados e sincroniza os gradientes com um **All-Reduce**. Simples e rápido em rede, mas não reduz a memória por GPU: se o modelo não cabe em 1 GPU, DDP não resolve.
- **ZeRO (Zero Redundancy Optimizer, Rajbhandari et al., 2020)** e **PyTorch FSDP (Zhao et al., 2023):** eliminam a redundância fatiando (*sharding*) os estados igualmente entre as $N_d$ GPUs:
  - **ZeRO-1:** fatia apenas os estados do otimizador ($12\\Psi / N_d$) $\\implies$ memória por GPU $= 4\\Psi + \\frac{12\\Psi}{N_d}$.
  - **ZeRO-2:** fatia otimizador + gradientes ($14\\Psi / N_d$) $\\implies$ memória por GPU $= 2\\Psi + \\frac{14\\Psi}{N_d}$.
  - **ZeRO-3 / FSDP (Fully Sharded Data Parallel):** fatia **otimizador + gradientes + pesos** $\\implies$ memória por GPU $= \\frac{16\\Psi}{N_d}$! Antes de executar cada camada, as GPUs fazem um \`All-Gather\` para montar os pesos daquela camada, calculam e descartam as fatias alheias logo em seguida (e no backward sincronizam gradientes via \`Reduce-Scatter\`).

Em clusters muito grandes, quando um modelo ultrapassa centenas de bilhões de parâmetros, combina-se FSDP/ZeRO com **Tensor Parallelism** (divide matrizes individuais dentro do mesmo nó conectado por NVLink rápido) e **Pipeline Parallelism** (coloca grupos de camadas em nós diferentes).`,
            callout: {
              type: 'warning',
              title: 'O custo escondido do ZeRO-3 / FSDP: comunicação de rede',
              content:
                'ZeRO-1 e ZeRO-2 mantêm praticamente o mesmo volume total de comunicação do DDP ($2\\Psi$). Já o ZeRO-3/FSDP adiciona um \`All-Gather\` extra dos pesos no backward, elevando o volume de comunicação em cerca de $50\\%$ ($3\\Psi$). Por isso, usa-se sobreposição (*overlap*) de comunicação com cálculo e, em vários nós, *Hybrid Sharding* (FSDP dentro do nó, DDP entre nós).',
            },
          },
        ],
        mathDeepDive: {
          title: 'Valor em Ponto Flutuante IEEE-754 e Memória por GPU no ZeRO / FSDP',
          formulaLatex:
            'x = (-1)^s (1 + f) \\, 2^{e - \\text{bias}}, \\qquad M_{\\text{DDP}} = 16\\Psi, \\quad M_{\\text{Z1}} = 4\\Psi + \\frac{12\\Psi}{N_d}, \\quad M_{\\text{Z2}} = 2\\Psi + \\frac{14\\Psi}{N_d}, \\quad M_{\\text{Z3/FSDP}} = \\frac{16\\Psi}{N_d}',
          explanation:
            'A primeira equação determina exatamente quais números reais um formato de ponto flutuante consegue representar e qual o espaçamento entre valores vizinhos. As quatro fórmulas seguintes quantificam a memória estática (em bytes) por GPU ao treinar um modelo de $\\Psi$ parâmetros com AdamW em precisão mista distribuído em $N_d$ GPUs.',
          symbolGlossary: [
            {
              symbol: 's, \\; e, \\; f',
              meaning: 'Bit de sinal, expoente armazenado e fração da mantissa',
              intuition: 'Controlam respectivamente o sinal, a ordem de grandeza e o número de dígitos de precisão.',
            },
            {
              symbol: 'u = 2^{-(m+1)}',
              meaning: 'Erro de arredondamento unitário (*unit roundoff*)',
              intuition: 'Maior erro relativo ao arredondar um número real para o ponto flutuante mais próximo.',
            },
            {
              symbol: '\\Psi',
              meaning: 'Número total de parâmetros treináveis do modelo',
              intuition: 'Multiplica-se por $16$ bytes no treino padrão com AdamW em precisão mista.',
            },
            {
              symbol: 'N_d',
              meaning: 'Número de GPUs no grupo de paralelismo de dados',
              intuition: 'Quanto maior $N_d$, menor a parcela de estado mantida por cada GPU no ZeRO/FSDP.',
            },
            {
              symbol: 'T',
              meaning: 'Comprimento da sequência (tamanho do contexto)',
              intuition: 'Junto ao lote $B$ e às $L$ camadas, determina o volume de ativações intermediárias na VRAM.',
            },
          ],
          workedExample: {
            title: 'Underflow com Loss Scaling em FP16 e memória de um modelo 7B em 8 GPUs',
            steps: [
              'Parte A (FP16 e Loss Scaling): no FP16 ($5$ bits de expoente, $10$ de mantissa), o menor número normal positivo é $2^{-14} \\approx 6{,}10 \\times 10^{-5}$ e o menor subnormal positivo é $2^{-24} \\approx 5{,}96 \\times 10^{-8}$.',
              'Se um gradiente real vale $g = 1{,}0 \\times 10^{-8}$, ele fica abaixo da metade do menor subnormal ($2{,}98 \\times 10^{-8}$) e arredonda para **$0{,}0$ exato** em FP16 — perdendo o aprendizado daquela camada.',
              'Aplicando *Loss Scaling* com $S = 2^{15} = 32.768$: o gradiente escalado vale $g \\cdot S = 1{,}0 \\times 10^{-8} \\times 32.768 = 3{,}2768 \\times 10^{-4}$, agora bem acima de $6{,}10 \\times 10^{-5}$ (normal em FP16!). Ao dividir por $32.768$ em FP32 antes do passo do Adam, recuperamos $g \\approx 1{,}00 \\times 10^{-8}$.',
              'Parte B (Memória para $\\Psi = 7 \\times 10^9$ parâmetros em $N_d = 8$ GPUs, usando $1\\text{ GB} = 10^9$ bytes): no **DDP**, cada GPU armazena $16 \\times 7 = 112{,}0\\text{ GB}$ (estoura uma GPU de $80\\text{ GB}$!).',
              'No **ZeRO-1**: $(4 + 12/8) \\times 7 = 5{,}5 \\times 7 = 38{,}5\\text{ GB}$/GPU. No **ZeRO-2**: $(2 + 14/8) \\times 7 = 3{,}75 \\times 7 = 26{,}25\\text{ GB}$/GPU. No **ZeRO-3 / FSDP**: $(16/8) \\times 7 = 2{,}0 \\times 7 = 14{,}0\\text{ GB}$/GPU — sobrando $66\\text{ GB}$ por GPU para ativações e lotes grandes.',
            ],
            conclusion:
              'O Loss Scaling salva gradientes pequenos que zerariam em FP16 (enquanto BF16 evita o problema nativamente), e o FSDP/ZeRO-3 derruba a memória estática por GPU em $8\\times$ ($112\\text{ GB} \\to 14\\text{ GB}$).',
          },
        },
        codeExample: {
          title: 'Simulador de FP16/BF16, Dynamic Loss Scaling, NF4 e Memória ZeRO/FSDP em NumPy',
          language: 'python',
          description:
            'Emula BF16 em nível de bits via uint32, demonstra o underflow de FP16 salvo por Loss Scaling, compara erro MSE de quantização NF4 vs. INT4 uniforme em pesos gaussianos e calcula a VRAM por GPU de DDP até FSDP.',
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
            myth: 'BF16 tem maior precisão numérica do que FP16 em qualquer cálculo.',
            reality:
              'É o inverso em precisão relativa: FP16 tem $10$ bits de mantissa ($u \\approx 4{,}9 \\times 10^{-4}$), enquanto BF16 tem apenas $7$ bits ($u \\approx 3{,}9 \\times 10^{-3}$). A vantagem do BF16 é a **faixa dinâmica** ($8$ bits de expoente igual ao FP32), que evita *overflow* e *underflow*.',
          },
          {
            myth: 'Treinar um modelo em precisão mista BF16 significa armazenar pesos, gradientes e estados do otimizador Adam todos em 2 bytes.',
            reality:
              'Os estados do Adam (*master weights*, $m$ e $v$) permanecem em **FP32** ($12$ bytes/parâmetro) para não perder atualizações pequenas por arredondamento; somando pesos e gradientes em BF16 ($4$ bytes), o custo estático total chega a $16$ bytes por parâmetro.',
          },
          {
            myth: 'FSDP / ZeRO-3 reduz o uso de memória de graça, sem nenhum custo adicional em relação ao DDP.',
            reality:
              'O FSDP precisa executar operações coletivas de \`All-Gather\` para reconstruir os pesos antes de cada camada (no forward e no backward), aumentando o volume de comunicação em cerca de $50\\%$ em relação ao DDP. Em redes lentas entre nós, isso pode virar gargalo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que o treino em **BF16** dispensa o uso de *Dynamic Loss Scaling*, ao passo que o treino em **FP16** geralmente exige essa técnica?',
            options: [
              'Porque o BF16 possui 10 bits de mantissa, oferecendo erro de arredondamento menor que o FP16 para pesos próximos de zero.',
              'Porque o BF16 mantém os mesmos 8 bits de expoente do FP32, evitando que gradientes pequenos zerem por underflow.',
              'Porque o BF16 armazena os estados do otimizador Adam diretamente em 8 bits sem precisar de cópia mestre FP32.',
              'Porque o BF16 ativa automaticamente o Activation Checkpointing em todas as camadas lineares da GPU.',
            ],
            correctIndex: 1,
            explanation:
              'Com apenas 5 bits de expoente, o FP16 sofre underflow em gradientes pequenos e overflow acima de $65.504$. O BF16 conserva os 8 bits de expoente do FP32, cobrindo a mesma faixa dinâmica sem escalar a perda.',
          },
          {
            question:
              'Um modelo de $\\Psi = 10\\text{B}$ parâmetros é treinado com AdamW em precisão mista ($16\\Psi$ bytes estáticos) distribuído em $N_d = 4$ GPUs. Qual a memória estática aproximada por GPU usando **ZeRO-2** ($2\\Psi + 14\\Psi/N_d$)?',
            options: [
              '$55\\text{ GB}$ por GPU ($20\\text{ GB}$ de pesos replicados + $35\\text{ GB}$ de fatias de gradientes e otimizador).',
              '$40\\text{ GB}$ por GPU, dividindo igualmente os $160\\text{ GB}$ totais entre as quatro placas sem replicação.',
              '$70\\text{ GB}$ por GPU, replicando pesos e gradientes completos e fatiando apenas os estados FP32 do AdamW.',
              '$160\\text{ GB}$ por GPU, pois apenas o ZeRO-3 reduz os estados estáticos do otimizador entre os dispositivos.',
            ],
            correctIndex: 0,
            explanation:
              'No ZeRO-2, cada GPU guarda os pesos completos em BF16 ($2\\Psi = 20\\text{ GB}$) e $1/4$ dos gradientes e estados FP32 ($14\\Psi / 4 = 3{,}5 \\times 10 = 35\\text{ GB}$), somando $55\\text{ GB}$ por GPU.',
          },
          {
            question:
              'Qual é o trade-off central do **Activation Checkpointing** (Gradient Checkpointing) durante o treinamento de Transformers profundos?',
            options: [
              'Reduz os FLOPs totais do treinamento pela metade ao pular o cálculo de gradientes nas camadas intermediárias.',
              'Comprime todas as ativações de BF16 para NF4 em disco, eliminando completamente o custo de backpropagation.',
              'Diminui a comunicação de rede entre GPUs ao descartar os estados do otimizador Adam após cada época.',
              'Reduz fortemente o uso de VRAM das ativações ao custo de recalcular blocos do forward durante o backward.',
            ],
            correctIndex: 3,
            explanation:
              'Em vez de guardar todas as ativações intermediárias na VRAM para o backward, o checkpointing salva apenas pontos de controle (como a entrada de cada bloco) e recalcula o restante sob demanda, gastando cerca de $33\\%$ a mais de FLOPs.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule a memória estática por GPU (em GB, usando $1\\text{ GB} = 10^9$ bytes) para treinar um modelo de $14\\text{B}$ parâmetros com AdamW em precisão mista ($16\\Psi$ bytes totais) em um nó de $8$ GPUs usando: (a) DDP, (b) ZeRO-1, (c) ZeRO-2 e (d) FSDP / ZeRO-3. Em quais estratégias o estado estático cabe em GPUs de $80\\text{ GB}$?',
            hint: 'Substitua $\\Psi = 14$ (em bilhões) e $N_d = 8$ nas quatro fórmulas de memória do Math Deep Dive.',
            solution:
              '(a) DDP: $16 \\times 14 = 224{,}0\\text{ GB}$/GPU (não cabe).\n(b) ZeRO-1: $(4 + 12/8) \\times 14 = 5{,}5 \\times 14 = 77{,}0\\text{ GB}$/GPU (cabe no limite estático, mas praticamente sem folga para ativações!).\n(c) ZeRO-2: $(2 + 14/8) \\times 14 = 3{,}75 \\times 14 = 52{,}5\\text{ GB}$/GPU (cabe com $27{,}5\\text{ GB}$ livres para ativações).\n(d) FSDP / ZeRO-3: $(16/8) \\times 14 = 2{,}0 \\times 14 = 28{,}0\\text{ GB}$/GPU (cabe com ampla folga de $52\\text{ GB}$ para ativações e contexto longo).',
          },
          {
            prompt:
              'Explique por que somar uma atualização pequena $\\Delta w = 10^{-4}$ a um peso $w = 1{,}0$ diretamente em **BF16** (7 bits de mantissa) não altera o peso, e como o treino em precisão mista resolve esse problema.',
            hint: 'Calcule o espaçamento entre dois números representáveis consecutivos em BF16 no intervalo $[1, 2)$: ele vale $2^{-7}$.',
            solution:
              'Em BF16 ($m = 7$ bits de mantissa), entre $1{,}0$ e $2{,}0$ o passo entre valores vizinhos é $2^{-7} = 1/128 \\approx 7{,}81 \\times 10^{-3}$, e o ponto médio para arredondamento é metade disso ($u = 2^{-8} \\approx 3{,}91 \\times 10^{-3}$). Como $\\Delta w = 10^{-4}$ é quase $40\\times$ menor que $3{,}91 \\times 10^{-3}$, o valor $1{,}0001$ arredonda de volta para $1{,}0$ e a atualização se perde completamente. A precisão mista resolve mantendo uma cópia mestre (*master weights*) em **FP32** ($u \\approx 6 \\times 10^{-8}$), onde $1{,}0 + 10^{-4}$ é acumulado sem perda e convertido para BF16 apenas na hora do forward.',
          },
          {
            prompt:
              'Por que o formato **FP8** define duas variantes distintas (**E4M3** e **E5M2**) em vez de usar um único formato de 8 bits para tudo no treinamento?',
            hint: 'Compare o que importa mais para pesos/ativações no forward versus gradientes no backward.',
            solution:
              'Com apenas 8 bits totais (7 após o bit de sinal), existe uma troca rígida entre faixa dinâmica (expoente) e precisão (mantissa). No **forward**, pesos e ativações têm distribuição mais concentrada e se beneficiam de maior precisão relativa $\\implies$ usa-se **E4M3** (3 bits de mantissa, faixa até $\\pm 448$). No **backward**, os gradientes variam por muitas ordens de grandeza e sofrem facilmente com underflow/overflow $\\implies$ usa-se **E5M2** (5 bits de expoente, mesma faixa do FP16 até $\\pm 57.344$).',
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
        title: 'Mini-GPT do Zero: Treinar, Amostrar e Ajustar em NumPy Puro',
        tagline:
          'Todas as peças das Semanas 7 e 8 reunidas em um modelo de linguagem real — com backpropagation escrito à mão, conferido numericamente e treinado em segundos.',
        durationMin: 60,
        intuition: {
          hook: 'Depois de estudar atenção causal, RMSNorm, MLP, entropia cruzada e temperatura em peças soltas, como tudo isso funciona junto para transformar ruído aleatório em frases em português?',
          analogyTitle: 'Montar um Motor de Kart Para Entender um Fórmula 1',
          analogyBody:
            'Abrir o código distribuído de um LLM de 70B parâmetros de cara é como tentar aprender mecânica olhando o motor lacrado de um Fórmula 1. Construir um **Mini-GPT em NumPy puro** é montar um motor de kart transparente na bancada: tem exatamente os mesmos componentes essenciais (embeddings de token e posição, normalização Pre-RMSNorm, atenção causal com múltiplas cabeças, conexões residuais, bloco MLP com SiLU, cabeça de vocabulário, otimizador Adam e amostragem por temperatura) — mas pequeno o bastante para inspecionar cada gradiente à mão e assistir à perda cair em menos de dois segundos na CPU.',
          keyTakeaways: [
            'Um GPT completo encadeia: \`Embedding(token + posição)\` $\\to$ blocos \`[Pre-RMSNorm + Atenção Causal + Residual]\` e \`[Pre-RMSNorm + MLP + Residual]\` $\\to$ \`RMSNorm final + Cabeça Linear\` $\\to$ entropia cruzada no próximo token.',
            'Escrever o **backward à mão** e validá-lo com **gradiente numérico por diferenças finitas centradas** (erro relativo $< 10^{-6}$) garante rigor matemático antes de confiar em qualquer curva de treino.',
            'No passo $0$, a perda inicial esperada de um modelo bem inicializado é próxima de $\\ln(|V|)$ (chute uniforme sobre o vocabulário); esse teste rápido detecta bugs de inicialização ou máscara logo no começo.',
            'A mesma arquitetura serve para **pré-treinamento** (prever cada caractere do texto), **amostragem auto-regressiva** (realimentar cada token gerado dentro da janela \`block_size\`) e **ajuste fino (mini-SFT)** mascarando a perda no prompt.',
          ],
        },
        sections: [
          {
            title: 'Arquitetura Completa de um Mini-GPT: Do Índice do Token aos Logits',
            body: `Nosso Mini-GPT opera em nível de **caracteres** (cada caractere distinto do texto é um token no vocabulário de tamanho $V$), eliminando a complexidade externa de um tokenizador BPE para manter o foco total no Transformer. Dada uma sequência de índices $x = (x_0, \\dots, x_{T-1})$ com $T \\le \\text{block\\_size}$, o **forward pass** executa cinco etapas limpas:

1. **Embeddings somados:** $h_0 = E_{\\text{tok}}[x] + E_{\\text{pos}}[0{:}T] \\in \\mathbb{R}^{T \\times d}$.
2. **Subbloco de Atenção Causal (Pre-RMSNorm):** normalizamos $u = \\text{RMSNorm}(h_0)$, projetamos $Q, K, V$, dividimos em $H$ cabeças de dimensão $d_h = d / H$, aplicamos escala $1/\\sqrt{d_h}$ + máscara triangular superior $-\\infty$ + Softmax, recombinamos com $W_O$ e somamos na via residual: $h_1 = h_0 + \\text{Attn}(u)$.
3. **Subbloco MLP (Pre-RMSNorm):** normalizamos $v = \\text{RMSNorm}(h_1)$, aplicamos a rede posição a posição $\\text{MLP}(v) = \\text{SiLU}(v W_1 + b_1) W_2 + b_2$ (usando $\\text{SiLU}(z) = z \\sigma(z)$, suave em toda a reta real) e somamos na via residual: $h_2 = h_1 + \\text{MLP}(v)$.
4. **Cabeça de Linguagem (*LM Head*):** normalizamos $h_f = \\text{RMSNorm}(h_2)$ e projetamos para o vocabulário: $z = h_f W_{\\text{lm}} + b_{\\text{lm}} \\in \\mathbb{R}^{T \\times V}$.
5. **Perda de Entropia Cruzada (com máscara opcional):** comparamos os logits $z_t$ com o próximo token verdadeiro $y_t = x_{t+1}$, ponderando cada posição por uma máscara binária $m_t \\in \\{0, 1\\}$:

$$\\mathcal{L} = -\\frac{1}{\\sum_t m_t} \\sum_{t=0}^{T-1} m_t \\log \\text{softmax}(z_t)_{y_t}$$

No pré-treinamento, $m_t = 1$ em todas as posições; no ajuste fino (mini-SFT), colocamos $m_t = 0$ no prefixo (prompt) e $m_t = 1$ apenas na continuação desejada.

**Weight tying:** muitos GPTs reutilizam a matriz de embeddings $E_{\\text{tok}}$ (transposta) como projeção de saída, economizando $V \\times d_{\\text{model}}$ parâmetros; aqui mantemos $W_{\\text{lm}}$ separada por clareza.`,
            callout: {
              type: 'tip',
              title: 'Sanity check do passo 0: perda ≈ ln(V)',
              content:
                'Com pesos iniciais pequenos, os logits começam próximos de $0$ e todas as $V$ opções têm probabilidade $\\approx 1/V$. Logo, a perda inicial deve ficar perto de $-\\ln(1/V) = \\ln(V)$ (para $V = 16$, $\\ln(16) \\approx 2{,}77$). Se a perda inicial der $10$ ou $0{,}2$, há erro de escala ou vazamento na máscara.',
            },
          },
          {
            title: 'Backpropagation Escrito à Mão e Verificação por Gradiente Numérico',
            body: `Frameworks como PyTorch constroem o grafo de derivadas automaticamente, mas escrever o **backward pass à mão** revela exatamente o que acontece dentro de cada camada:

- **Cross-Entropy + Softmax:** o gradiente em relação aos logits simplifica-se para $\\frac{\\partial \\mathcal{L}}{\\partial z_t} = \\frac{m_t}{\\sum_k m_k} (p_t - \\mathbf{1}_{y_t})$ (probabilidade prevista menos $1$ na classe correta).
- **RMSNorm:** dado $\\hat{x} = x / \\text{rms}$ e gradiente de entrada $g_{\\hat{x}} = \\frac{\\partial \\mathcal{L}}{\\partial y} \\odot \\gamma$, a regra da cadeia fornece uma fórmula exata e compacta:
  $$\\frac{\\partial \\mathcal{L}}{\\partial x} = \\frac{1}{\\text{rms}} \\left( g_{\\hat{x}} - \\hat{x} \\cdot \\frac{1}{d}\\sum_{j=1}^{d} g_{\\hat{x}, j} \\hat{x}_j \\right)$$
- **Atenção Causal (Softmax linha a linha):** dado $g_P = \\frac{\\partial \\mathcal{L}}{\\partial P} = g_O V^\\top$, o gradiente nos scores antes do Softmax é:
  $$\\frac{\\partial \\mathcal{L}}{\\partial S_{ij}} = P_{ij} \\left( g_{P,ij} - \\sum_{k} P_{ik} g_{P,ik} \\right)$$
  Note que no triângulo superior mascarado ($j > i$) temos $P_{ij} = 0$, então o gradiente zera automaticamente sem nenhum \`if\` adicional!
- **Embeddings:** como um mesmo caractere pode aparecer várias vezes na sequência, acumulamos gradientes por índice com \`np.add.at(dE_tok, x, dh0)\` (uma atribuição direta \`dE_tok[x] += dh0\` no NumPy sobrescreveria índices repetidos!).

Como ter certeza absoluta de que não há um sinal trocado ou transposição errada? Usamos **gradient checking** em \`float64\` com **diferenças finitas centradas**:

$$g_{\\text{num}} = \\frac{\\mathcal{L}(\\theta_i + \\varepsilon) - \\mathcal{L}(\\theta_i - \\varepsilon)}{2\\varepsilon}, \\qquad \\varepsilon = 10^{-6}$$

Se o erro relativo $\\frac{|g_{\\text{analítico}} - g_{\\text{num}}|}{\\max(|g_{\\text{analítico}}|, |g_{\\text{num}}|, 10^{-8})}$ ficar abaixo de $10^{-6}$ em **todos** os tensores do modelo, o backpropagation está matematicamente validado.`,
            callout: {
              type: 'warning',
              title: 'Armadilha clássica em NumPy: dE[x] += dh está errado!',
              content:
                'Se o caractere \`"o"\` aparece 3 vezes na janela \`x\`, escrever \`dE_tok[x] += dh0\` em NumPy soma apenas uma das ocorrências e descarta as outras duas! Sempre use \`np.add.at(dE_tok, x, dh0)\` para acumular gradientes em tabelas de embedding.',
            },
          },
          {
            title: 'Treinar, Amostrar e Ajustar (Mini-SFT) em Um Ciclo Completo',
            body: `Com o backpropagation verificado, executamos o ciclo inteiro de vida de um LLM em miniatura:

- **Pré-treinamento com Adam:** em cada passo, percorremos ciclicamente janelas contíguas de comprimento \`block_size\` do texto de treino (em lotes de 4 janelas, sem sorteio), calculamos perda e gradientes e atualizamos todos os 15 tensores com **Adam** (mantendo médias móveis $m$ e $v$ e correção de viés). Em poucas centenas de passos, a perda despenca de $\\approx \\ln(16) \\approx 2{,}77$ para perto de zero.
- **Amostragem auto-regressiva:** começamos de um prefixo (ex.: \`"o gato "\`). A cada passo, recortamos os últimos \`block_size\` tokens do contexto, rodamos o forward pass, pegamos os logits da **última posição**, dividimos pela temperatura $T$, aplicamos Softmax e sorteamos o próximo caractere — anexando-o ao contexto para o passo seguinte. Em temperatura baixa ($T = 0{,}2$), o modelo reproduz fielmente os padrões dominantes; em temperatura mais alta ($T = 0{,}9$), a chance de desvios cresce, embora este modelo — que quase memorizou o corpus curto — ainda repita quase sempre a mesma frase.
- **Ajuste fino (mini-SFT):** finalmente, pegamos o modelo já pré-treinado e fazemos poucas dezenas de passos com taxa de aprendizado reduzida sobre um novo par alvo (\`"o gato "\` $\\to$ \`"leu o queijo."\`), **mascarando a perda no prefixo** (\`mask = 0\` em \`"o gato "\`, \`mask = 1\` na resposta). O modelo redireciona rapidamente suas probabilidades após \`"o gato "\` para o novo comportamento — a exata mecânica que escalaremos com LoRA na Semana 9.`,
            callout: {
              type: 'fun',
              title: 'Mesma matemática, apenas milhões de vezes menor',
              content:
                'O Mini-GPT do código abaixo tem exatamente $6.016$ parâmetros ($1$ bloco, $d = 24$, $2$ cabeças) e roda em cerca de $1$ segundo na CPU. Um modelo de 8B usa a mesma estrutura repetida em 32 blocos com $d = 4096$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Backward do Softmax da Atenção e Verificação por Diferenças Centradas',
          formulaLatex:
            '\\frac{\\partial \\mathcal{L}}{\\partial S_{ij}} = P_{ij}\\!\\left(\\frac{\\partial \\mathcal{L}}{\\partial P_{ij}} - \\sum_{k=1}^{T} P_{ik}\\frac{\\partial \\mathcal{L}}{\\partial P_{ik}}\\right), \\qquad \\frac{\\partial \\mathcal{L}}{\\partial \\theta_i} \\approx \\frac{\\mathcal{L}(\\theta + \\varepsilon e_i) - \\mathcal{L}(\\theta - \\varepsilon e_i)}{2\\varepsilon}',
          explanation:
            'A primeira equação propaga o gradiente através de cada linha do Softmax na matriz de atenção sem precisar montar a matriz Jacobiana explícita $T \\times T$. A segunda equação aproxima a derivada parcial com erro de truncamento $O(\\varepsilon^2)$, permitindo conferir se a implementação analítica está livre de bugs.',
          symbolGlossary: [
            {
              symbol: 'P_{ij}',
              meaning: 'Peso de atenção na linha $i$ e coluna $j$ após o Softmax',
              intuition: 'Quanto o token $i$ atende ao token $j$; é zero para $j > i$ com máscara causal.',
            },
            {
              symbol: '\\frac{\\partial \\mathcal{L}}{\\partial P_{ij}}',
              meaning: 'Gradiente chegando na matriz de atenção a partir de $O = PV$',
              intuition: 'Calculado por multiplicação direta: $g_P = g_O V^\\top$.',
            },
            {
              symbol: '\\varepsilon',
              meaning: 'Pequena perturbação numérica (ex.: $10^{-6}$ em \`float64\`)',
              intuition: 'Equilibra erro de truncamento de Taylor e erro de arredondamento de ponto flutuante.',
            },
            {
              symbol: 'e_i',
              meaning: 'Vetor unitário com $1$ na coordenada do parâmetro $\\theta_i$ e $0$ nas demais',
              intuition: 'Perturba um único peso de cada vez mantendo todos os outros congelados.',
            },
          ],
          workedExample: {
            title: 'Backward exato do Softmax em 1 linha e conferência numérica',
            steps: [
              'Considere uma linha de scores de atenção com 2 posições: $s = [1{,}0, \\; 0{,}0]$.',
              'Forward (Softmax): $p_1 = \\frac{e^1}{e^1 + e^0} \\approx 0{,}7311$ e $p_2 = \\frac{1}{e^1 + 1} \\approx 0{,}2689$.',
              'Suponha que o gradiente vindo da camada seguinte seja $g = \\frac{\\partial \\mathcal{L}}{\\partial p} = [2{,}0, \\; 0{,}0]$ (ou seja, $\\mathcal{L} = 2 p_1$).',
              'Média ponderada da linha: $\\bar{g} = p_1 g_1 + p_2 g_2 = 0{,}7311(2{,}0) + 0{,}2689(0{,}0) = 1{,}4621$.',
              'Gradiente nos scores: $\\frac{\\partial \\mathcal{L}}{\\partial s_1} = p_1(g_1 - \\bar{g}) = 0{,}7311(2{,}0 - 1{,}4621) = 0{,}7311(0{,}5379) \\approx +0{,}3932$, e $\\frac{\\partial \\mathcal{L}}{\\partial s_2} = p_2(g_2 - \\bar{g}) = 0{,}2689(0 - 1{,}4621) \\approx -0{,}3932$. Note que a soma é exatamente $0$!',
              'Conferência pela derivada fechada de $\\mathcal{L}(s_1) = 2\\sigma(s_1)$: $2\\sigma(1)(1 - \\sigma(1)) = 2(0{,}7311)(0{,}2689) \\approx +0{,}3932$, batendo perfeitamente com a fórmula vetorial e com a diferença centrada.',
            ],
            conclusion:
              'A fórmula $P \\odot (g_P - \\sum_k P_k g_{P,k})$ calcula exatamente o backward do Softmax em operações vetorizadas $O(T^2)$ e satisfaz a propriedade de soma nula por linha.',
          },
        },
        codeExample: {
          title: 'Mini-GPT Completo em NumPy Puro (Atenção Causal + MLP + Backward Analítico + Grad Check + Treino + Mini-SFT)',
          language: 'python',
          description:
            'Implementa um GPT minúsculo real em NumPy puro (embedding, Pre-RMSNorm, atenção causal com 2 cabeças, MLP SiLU e LM Head), valida o backward escrito à mão por diferenças finitas centradas, treina com Adam em um texto curto, gera amostras em duas temperaturas e executa um ajuste fino (mini-SFT).',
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
            myth: 'Se a curva de perda cai durante o treino, a implementação do backpropagation está garantidamente correta.',
            reality:
              'Redes neurais são tolerantes a pequenos bugs: um gradiente com sinal errado em uma única matriz ou fator $1/\\sqrt{d_k}$ esquecido no backward ainda pode deixar a perda cair lentamente! Apenas o **gradient check numérico** garante precisão.',
          },
          {
            myth: 'Durante a geração de texto mais longo que \`block_size\`, basta continuar passando todos os tokens acumulados para o modelo.',
            reality:
              'Com embeddings posicionais aprendidos \`E_pos\` de tamanho \`block_size\`, passar $T > \\text{block\\_size}$ gera erro de índice imediatamente. É obrigatório fatiar o contexto com \`ids[-block_size:]\` a cada passo.',
          },
          {
            myth: 'Inicializar todos os pesos do Transformer em zero facilita a convergência porque começa neutro.',
            reality:
              'Com pesos zerados, todos os neurônios e cabeças recebem exatamente os mesmos gradientes (quebra de simetria impossível) e as camadas não aprendem representações distintas. Apenas vieses (\`b1, b2, b_lm\`) começam em zero e ganhos da RMSNorm em um.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual valor aproximado de perda de entropia cruzada esperamos no passo $0$ ao inicializar um Mini-GPT bem calibrado sobre um vocabulário de $V = 16$ caracteres?',
            options: [
              'Perto de $\\ln(16) \\approx 2{,}77$, correspondente a uma distribuição quase uniforme $1/16$ sobre o vocabulário.',
              'Perto de $0{,}00$, já que a máscara causal impede erros de previsão nas posições futuras da sequência.',
              'Perto de $16{,}0$, porque a perda soma a probabilidade inversa de cada um dos 16 caracteres do vocabulário.',
              'Perto de $0{,}50$, equivalente ao valor de referência da entropia binária antes da primeira atualização do Adam.',
            ],
            correctIndex: 0,
            explanation:
              'Com pesos iniciais pequenos, os logits ficam próximos de zero e $p(y_t) \\approx 1/V = 1/16$, produzindo entropia cruzada $-\\ln(1/16) = \\ln(16) \\approx 2{,}7726$ nats.',
          },
          {
            question:
              'Ao implementar o backpropagation da tabela de embeddings \`E_tok\` em NumPy puro, por que precisamos de \`np.add.at(dE_tok, x_ids, dh0)\` em vez de \`dE_tok[x_ids] += dh0\`?',
            options: [
              'Porque \`dE_tok[x_ids] += dh0\` exige que o vetor de índices \`x_ids\` esteja ordenado em ordem crescente sem saltos.',
              'Porque o operador \`+=\` funciona apenas em tensores \`float32\`, falhando silenciosamente em arrays \`float64\`.',
              'Porque \`np.add.at\` divide automaticamente o gradiente pelo tamanho do lote $T$ durante o passo do otimizador.',
              'Porque índices repetidos em \`x_ids\` sofrem sobrescrita no \`+=\` vetorizado, enquanto \`np.add.at\` soma todas as ocorrências.',
            ],
            correctIndex: 3,
            explanation:
              'Em NumPy, a indexação avançada com \`+=\` não acumula múltiplas atualizações sobre a mesma linha de \`dE_tok\`. Se um token aparece várias vezes na janela, apenas \`np.add.at\` soma corretamente todos os gradientes.',
          },
          {
            question:
              'Na verificação de gradiente numérico por diferenças centradas $\\frac{\\mathcal{L}(\\theta_i + \\varepsilon) - \\mathcal{L}(\\theta_i - \\varepsilon)}{2\\varepsilon}$, por que preferimos usar \`float64\` e um passo pequeno como $\\varepsilon = 10^{-6}$?',
            options: [
              'Porque em \`float16\` a divisão por $2\\varepsilon$ é proibida e lança exceção de tipo antes da subtração.',
              'Para equilibrar baixo erro de truncamento $O(\\varepsilon^2)$ sem sofrer cancelamento catastrófico por falta de mantissa.',
              'Para acelerar o cálculo do gradiente numérico em $4\\times$, já que CPUs executam \`float64\` em menos ciclos.',
              'Porque o gradiente analítico do Softmax causal só existe matematicamente quando representado em precisão dupla.',
            ],
            correctIndex: 1,
            explanation:
              'Um $\\varepsilon$ grande gera erro de aproximação de Taylor, mas um $\\varepsilon$ minúsculo em baixa precisão (como \`float32\`) perde dígitos na subtração $\\mathcal{L}(\\theta+\\varepsilon) - \\mathcal{L}(\\theta-\\varepsilon)$. Em \`float64\`, $\\varepsilon \\approx 10^{-6}$ atinge altíssima precisão.',
          },
        ],
        exercises: [
          {
            prompt:
              'Conte o número exato de parâmetros do Mini-GPT da aula ($V = 16$, \`block_size\` $= 20$, $d_{\\text{model}} = 24$, $d_{\\text{ff}} = 48$) somando cada um dos 15 tensores: \`E_tok\`, \`E_pos\`, \`g1\`, \`W_q\`, \`W_k\`, \`W_v\`, \`W_o\`, \`g2\`, \`W1\`, \`b1\`, \`W2\`, \`b2\`, \`gf\`, \`W_lm\` e \`b_lm\`.',
            hint: 'Separe em quatro grupos: embeddings, bloco de atenção, bloco MLP e cabeça de saída (incluindo os 3 vetores \`g\` da RMSNorm).',
            solution:
              '- Embeddings: \`E_tok\` ($16 \\times 24 = 384$) + \`E_pos\` ($20 \\times 24 = 480$) $= 864$.\n- Atenção + RMSNorm 1: \`g1\` ($24$) + $4$ matrizes $24 \\times 24$ ($4 \\times 576 = 2.304$) $= 2.328$.\n- MLP + RMSNorm 2: \`g2\` ($24$) + \`W1\` ($24 \\times 48 = 1.152$) + \`b1\` ($48$) + \`W2\` ($48 \\times 24 = 1.152$) + \`b2\` ($24$) $= 2.400$.\n- Saída: \`gf\` ($24$) + \`W_lm\` ($24 \\times 16 = 384$) + \`b_lm\` ($16$) $= 424$.\nTotal: $864 + 2.328 + 2.400 + 424 = 6.016$ parâmetros.',
          },
          {
            prompt:
              'Se substituíssemos a ativação **SiLU** do MLP por **ReLU** ($\\max(0, z)$), o que precisaria mudar no código do \`forward_backward\` e que cuidado extra apareceria ao rodar o *gradient check* numérico?',
            hint: 'Qual é a derivada de $\\max(0, z)$ para $z > 0$, $z < 0$ e exatamente em $z = 0$?',
            solution:
              'No forward, \`act = np.maximum(0.0, z1)\`; no backward, \`dz1 = dact * (z1 > 0).astype(float)\`. O cuidado no gradient check é que a ReLU possui uma "quina" não diferenciável em $z = 0$: se a perturbação $\\pm \\varepsilon$ fizer algum neurônio cruzar $z = 0$ (mudando de ativo para inativo), o gradiente numérico diverge do analítico naquela coordenada — motivo pelo qual funções suaves como SiLU ou GELU tornam o teste de gradiente mais limpo.',
          },
          {
            prompt:
              'No passo de **Mini-SFT** do código acima, por que definimos \`sft_mask[len("o gato ") - 1:] = 1.0\` (subtraindo 1 do comprimento do prefixo) em vez de \`sft_mask[len("o gato "):] = 1.0\`?',
            hint: 'Lembre-se de que \`sft_y[t]\` é o caractere na posição \`t + 1\` da string original.',
            solution:
              'A string \`"o gato "\` tem 7 caracteres (índices $0$ a $6$). O primeiro caractere da resposta desejada (\`"l"\` de \`"leu"\`) está no índice $7$ de \`sft_ids\`, o que significa que ele é o alvo \`sft_y[6]\` previsto quando o modelo vê o último caractere do prefixo (\`" "\`, índice $6$ de \`sft_x\`). Se começássemos a máscara em $7$, o modelo nunca seria treinado para prever o \`"l"\` logo após \`"o gato "\`.',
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
    title: 'Pós-Treinamento, RL, Alinhamento & Modelos de Raciocínio',
    subtitle:
      'Como um completador de texto vira um assistente alinhado e capaz de raciocínio multi-etapa: SFT, LoRA/rsLoRA/QLoRA, Fundamentos de RL, RLHF/RLAIF/DPO, Test-Time Compute, GRPO e destilação.',
    estimatedHours: '12–14 horas',
    difficulty: 'Avançado',
    accent: 'emerald',
    mathPrereq:
      'Álgebra Linear (posto e multiplicação matricial), Probabilidade (esperança, variância, divergência KL e modelo logístico Bradley-Terry) e derivadas básicas.',
    learningGoals: [
      'Estruturar pipelines de Supervised Fine-Tuning (SFT) com chat templates, mascaramento da perda no prompt e adaptação eficiente via LoRA, rsLoRA e QLoRA.',
      'Dominar os fundamentos de Aprendizado por Reforço do zero: MDP, retorno descontado, equação de Bellman, Q-learning, REINFORCE, baseline/vantagem e PPO.',
      'Derivar o alinhamento por preferências (RLHF com Bradley-Terry e PPO, RLAIF/Constitutional AI e a solução fechada do DPO) mitigando Reward Hacking e Sycophancy.',
      'Explicar Test-Time Compute, Chain-of-Thought, o algoritmo GRPO com razões por token e recompensas verificáveis (RLVR), além da destilação de raciocínio para modelos menores.',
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
        title: 'Supervised Fine-Tuning (SFT), LoRA / rsLoRA / QLoRA e Catastrophic Forgetting',
        tagline:
          'Como despertar o comportamento de assistente preservando o pré-treino — e os limites reais da adaptação de baixo posto.',
        durationMin: 55,
        intuition: {
          hook: 'Se você perguntar "Qual a capital da França?" a um modelo recém-saído do pré-treinamento, ele pode continuar com "E qual a capital da Alemanha? Veja o gabarito abaixo.". Como ensiná-lo a dialogar sem reescrever todos os seus 70 bilhões de pesos?',
          analogyTitle: 'Folha de Papel Vegetal Sobre uma Enciclopédia (LoRA)',
          analogyBody:
            'Um modelo base é um leitor que absorveu grandes volumes de texto, mas só aprendeu a continuar documentos. O **SFT** ensina etiqueta de conversa e formato de resposta. Em vez de reimprimir toda a enciclopédia (*Full Fine-Tuning*), o **LoRA** congela o livro original e sobrepõe uma folha fina de papel vegetal ($\\Delta W = B A$ de posto baixo $r$) anotando apenas as correções específicas da tarefa. Ao fim do treino em 16 bits, você pode **fundir** essas anotações diretamente na matriz original ($W\' = W_0 + \\frac{\\alpha}{r}BA$) sem adicionar latência na inferência.',
          keyTakeaways: [
            'SFT formata diálogos com tokens especiais (*chat templates*) e mascara o prompt do usuário na perda para treinar apenas os tokens da resposta do assistente.',
            'LoRA fatora a atualização em $\\Delta W = \\frac{\\alpha}{r} B A$ ($r \\ll d$); para postos grandes, o **rsLoRA** usa escala $\\frac{\\alpha}{\\sqrt{r}}$ para evitar encolhimento de gradientes.',
            'LoRA atua como regularizador que esquece menos, mas **nem sempre iguala** o Full Fine-Tuning em domínios pesados como código e matemática (Biderman et al., 2024).',
            'QLoRA congela $W_0$ em 4 bits (**NF4**) com dupla quantização e treina adaptadores em BF16; para fundir (*merge*) sem erro extra, deve-se somar o adaptador sobre $W_0$ em FP16/BF16 e só então re-quantizar se necessário.',
          ],
        },
        sections: [
          {
            title: 'Do Simulador de Documentos ao Assistente: SFT e Loss Masking',
            body: `Um modelo base pré-treinado não é ainda um assistente — ele é um modelo probabilístico de continuação de texto. O **Supervised Fine-Tuning (SFT)** converte essa capacidade em um interlocutor útil aplicando a mesma entropia cruzada de previsão do próximo token sobre pares curados \`(prompt, resposta)\` estruturados com um **Chat Template** (por exemplo, \`<|im_start|>user ... <|im_end|><|im_start|>assistant ... <|im_end|>\`).

Dois cuidados práticos separam um SFT fraco de um SFT sólido:
- **Loss Masking (Completion-Only Loss):** marcamos todos os tokens do sistema e do usuário com \`ignore_index = -100\`, calculando gradientes **apenas** nos tokens da resposta do assistente e no token de parada \`EOS\`. Não queremos desperdiçar capacidade modelando como o usuário digita perguntas.
- **Qualidade e diversidade acima de volume bruto (LIMA):** Zhou et al. (2023) mostraram que 1.000 demonstrações bem escritas e diversas superaram dezenas de milhares de exemplos ruidosos. Grande parte do conhecimento factual vem do pré-treinamento; o SFT principalmente *organiza* formato, estilo e protocolo de diálogo.`,
            callout: {
              type: 'tip',
              title: 'Nunca mascare o token de parada (EOS)',
              content:
                'Um erro recorrente em pipelines de SFT é incluir acidentalmente \`<|im_end|>\` ou \`<eos>\` na máscara \`-100\`. Sem gradiente no token final, o assistente não aprende quando parar de gerar e continua escrevendo até atingir o limite máximo.',
            },
          },
          {
            title: 'LoRA, rsLoRA e QLoRA: Adaptação de Baixo Posto e Seus Limites',
            body: `Executar *Full Fine-Tuning* de um modelo de 70B em precisão mista com AdamW exige $16\\Psi \\approx 1.120\\text{ GB}$ só para pesos, gradientes e estados FP32 (como vimos na Lição 8.4). Para reduzir esse custo, Hu et al. (2021) propuseram o **LoRA** (*Low-Rank Adaptation*): congelamos a matriz pré-treinada $W_0 \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ e treinamos apenas duas matrizes estreitas $A \\in \\mathbb{R}^{r \\times d_{\\text{in}}}$ e $B \\in \\mathbb{R}^{d_{\\text{out}} \\times r}$ com posto $r \\ll \\min(d_{\\text{in}}, d_{\\text{out}})$:

$$h = W_0 x + \\frac{\\alpha}{r} B A x$$

- **Inicialização assimétrica:** $A \\sim \\mathcal{N}(0, \\sigma^2)$ e **$B = 0$**. No passo $0$, $\\Delta W = BA = 0$ (preservando o comportamento do modelo base), mas o gradiente em $B$ já é não nulo desde a primeira iteração.
- **Onde aplicar e limites frente ao Full FT:** aplicar LoRA em **todas as projeções lineares** ($Q, K, V, O, \\text{Gate}, \\text{Up}, \\text{Down}$) melhora muito o resultado frente a aplicar só em $Q$ e $V$. Ainda assim, **LoRA não iguala o Full Fine-Tuning em todos os cenários**: Biderman et al. (2024, *LoRA Learns Less and Forgets Less*) mostraram que em adaptações pesadas de programação e matemática o Full FT atinge desempenho superior porque aprende atualizações de posto efetivo bem maior, enquanto o LoRA preserva melhor as capacidades gerais do modelo base.
- **rsLoRA (*Rank-Stabilized LoRA*, Kalajdzievski, 2023):** na escala padrão $\\frac{\\alpha}{r}$, aumentar muito o posto $r$ (ex.: $r = 128$ ou $256$) faz os gradientes encolherem, impedindo ganho real com postos altos. Trocar a escala para **$\\frac{\\alpha}{\\sqrt{r}}$** estabiliza a magnitude das atualizações e permite escalar $r$ com segurança.
- **QLoRA e o cuidado no merge (Dettmers et al., 2023):** o QLoRA armazena $W_0$ congelada em **NF4** (4 bits, visto na Lição 8.4) com *Double Quantization* (quantiza também os fatores de escala) e desquantiza bloco a bloco para BF16 durante o cálculo, mantendo adaptadores e gradientes em BF16. Atenção na hora de **fundir (*merge*) um adaptador QLoRA**: somar $BA$ diretamente sobre a matriz NF4 desquantizada e re-quantizar costuma perder qualidade por erro de arredondamento acumulado; a prática recomendada é carregar o checkpoint base original em **FP16/BF16**, fundir $W_{\\text{fundida}} = W_0^{\\text{BF16}} + \\text{escala}\\cdot BA$ em 16 bits e, se preciso, quantizar depois para o motor de inferência.`,
            callout: {
              type: 'math',
              title: 'Escala α/r (LoRA) vs. α/√r (rsLoRA)',
              content:
                'Para postos pequenos ($r = 8$ ou $16$), a escala clássica $\\alpha/r$ funciona bem. Quando você sobe para postos maiores ($r \\ge 64$) buscando aproximar o Full Fine-Tuning, ativar **rsLoRA** ($\\alpha/\\sqrt{r}$) evita o colapso de gradientes.',
            },
          },
          {
            title: 'Catastrophic Forgetting e Alucinação Induzida por SFT',
            body: `Ajustar pesos agressivamente sobre um conjunto estreito (por exemplo, apenas chamados de suporte em JSON) pode causar **Catastrophic Forgetting** (*esquecimento catastrófico*): a rede sai da região de bom equilíbrio do pré-treinamento e perde desempenho em raciocínio geral, código ou outros idiomas.

Além disso, Gekhman et al. (2024) observaram outro efeito importante: **tentar ensinar fatos totalmente ausentes do pré-treinamento via SFT tende a elevar alucinações**, porque o modelo aprende a responder em tom assertivo mesmo quando não conhece o fato. Para proteger seu pós-treino:

- **Data Replay:** misture $15\\%\\text{–}30\\%$ de exemplos gerais variados junto aos dados do seu domínio.
- **Regularização estrutural:** o próprio LoRA ajuda a conter o esquecimento por restringir $\\Delta W$ a um subespaço de baixo posto.
- **Ferramenta certa para cada problema:** use SFT/LoRA para **formato, estilo, protocolos e uso de ferramentas**; use **RAG** (busca externa) ou pré-treinamento contínuo para bases factuais grandes e mutáveis.`,
            callout: {
              type: 'warning',
              title: 'Regra prática de taxa de aprendizado: Full FT vs. LoRA',
              content:
                'Full Fine-Tuning exige taxas conservadoras ($5\\times 10^{-6}$ a $2\\times 10^{-5}$) para não desestruturar $W_0$. Já o LoRA costuma trabalhar com taxas cerca de **$10\\times$ maiores** ($1\\times 10^{-4}$ a $3\\times 10^{-4}$), pois os adaptadores partem de $\\Delta W = 0$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Decomposição de Baixo Posto LoRA e Fusão Sem Latência',
          formulaLatex:
            'h = W_0 x + \\Delta W x = W_0 x + \\frac{\\alpha}{r} B A x, \\qquad W_{\\text{fundida}} = W_0 + \\frac{\\alpha}{r} B A',
          explanation:
            'A variação de pesos $\\Delta W \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}$ é restrita a ter posto no máximo $r$ através do produto de duas matrizes estreitas $B$ e $A$ (no rsLoRA, o fator $\\alpha/r$ é substituído por $\\alpha/\\sqrt{r}$). Durante o treino, apenas $r(d_{\\text{in}} + d_{\\text{out}})$ parâmetros recebem gradientes; ao fim do treino em 16 bits, $W_{\\text{fundida}}$ substitui $W_0$ sem alterar a latência de inferência.',
          symbolGlossary: [
            {
              symbol: 'W_0 \\in \\mathbb{R}^{d_{\\text{out}} \\times d_{\\text{in}}}',
              meaning: 'Matriz de pesos pré-treinada (congelada)',
              intuition: 'Conhecimento geral preservado intacto (em FP16/BF16 ou NF4 no QLoRA).',
            },
            {
              symbol: 'A \\in \\mathbb{R}^{r \\times d_{\\text{in}}}',
              meaning: 'Projeção de descida (*bottleneck*)',
              intuition: 'Comprime a entrada em um gargalo de dimensão $r$; inicializada aleatoriamente.',
            },
            {
              symbol: 'B \\in \\mathbb{R}^{d_{\\text{out}} \\times r}',
              meaning: 'Projeção de subida',
              intuition: 'Expande o gargalo de volta para a saída; inicializada em zero para início neutro.',
            },
            {
              symbol: 'r, \\; \\alpha',
              meaning: 'Posto (*rank*) e hiperparâmetro de escala',
              intuition: '$r$ controla a capacidade do adaptador; $\\alpha/r$ (ou $\\alpha/\\sqrt{r}$ no rsLoRA) regula a força da atualização.',
            },
          ],
          workedExample: {
            title: 'Contagem de parâmetros em 4096×4096 e prova numérica de fusão exata',
            steps: [
              'Parte A (Economia de parâmetros): em uma projeção de um LLM 8B com $d_{\\text{in}} = d_{\\text{out}} = 4096$, o Full FT atualiza $4096^2 = 16.777.216$ pesos. Com LoRA de posto $r = 16$, treinamos apenas $16 \\times (4096 + 4096) = 131.072$ pesos — somente **$0{,}78125\\%$** ($128\\times$ menos parâmetros).',
              'Parte B (Fusão numérica exata): considere $d = 2$, $r = 1$, $\\alpha = 2$ (escala $\\frac{\\alpha}{r} = 2$), $W_0 = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$, $A = \\begin{pmatrix} 1 & 2 \\end{pmatrix}$, $B = \\begin{pmatrix} 0{,}5 \\\\ -0{,}5 \\end{pmatrix}$ e entrada $x = \\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$.',
              'Caminho separado (durante o treino): primeiro $A x = 1(2) + 2(1) = 4$. Depois $B (A x) = [2, -2]^\\top$. Multiplicando por $\\frac{\\alpha}{r} = 2$ obtemos $\\Delta h = [4, -4]^\\top$. Somando $W_0 x = [2, 1]^\\top$, chegamos a $h = [6, -3]^\\top$.',
              'Caminho fundido (para produção): calculamos $B A = \\begin{pmatrix} 0{,}5 \\\\ -0{,}5 \\end{pmatrix} \\begin{pmatrix} 1 & 2 \\end{pmatrix} = \\begin{pmatrix} 0{,}5 & 1 \\\\ -0{,}5 & -1 \\end{pmatrix}$.',
              'Logo $W_{\\text{fundida}} = W_0 + 2 B A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} + \\begin{pmatrix} 1 & 2 \\\\ -1 & -2 \\end{pmatrix} = \\begin{pmatrix} 2 & 2 \\\\ -1 & -1 \\end{pmatrix}$. Aplicando em $x = [2, 1]^\\top$: $W_{\\text{fundida}} x = [2(2)+2(1), \\; -1(2)-1(1)]^\\top = [6, -3]^\\top$.',
            ],
            conclusion:
              'Os dois caminhos produzem exatamente $[6, -3]^\\top$, provando que após o treino em 16 bits o adaptador LoRA desaparece dentro de $W_0$ sem custo adicional de inferência.',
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
            myth: 'Usar LoRA adiciona latência permanente na inferência em produção ou pode ser fundido diretamente em NF4 sem cuidado.',
            reality:
              'Para um único adaptador em 16 bits, fundimos $W_{\\text{fundida}} = W_0 + \\frac{\\alpha}{r}BA$ antes do deploy com latência extra zero. Já no QLoRA, deve-se fundir sobre o modelo base em FP16/BF16 (e re-quantizar depois, se necessário) para evitar erros de quantização na soma.',
          },
          {
            myth: 'SFT é a melhor técnica para atualizar o LLM com milhares de documentos novos da empresa toda semana.',
            reality:
              'SFT funciona bem para estilo, formato e protocolo de resposta, mas custa mais caro e pode induzir alucinações para fatos novos. Para conhecimento corporativo mutável, RAG é mais confiável e auditável.',
          },
          {
            myth: 'No LoRA, é melhor inicializar tanto $A$ quanto $B$ com zeros para garantir $\\Delta W = 0$.',
            reality:
              'Se ambos forem zero, $\\nabla_A \\mathcal{L} \\propto B^\\top = 0$ e $\\nabla_B \\mathcal{L} \\propto A = 0$ — os pesos ficam presos em zero para sempre. Apenas $B$ começa zerada enquanto $A$ recebe inicialização aleatória.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que o LoRA inicializa a matriz $B$ com zeros e a matriz $A$ com valores aleatórios?',
            options: [
              'Para cortar pela metade o uso de VRAM do otimizador Adam durante a primeira época de fine-tuning.',
              'Para manter $A$ congelada ao longo de todo o treino e atualizar somente a matriz de projeção $B$.',
              'Para iniciar com $\\Delta W = BA = 0$ sem zerar o gradiente de $B$ no primeiro passo.',
              'Para garantir que o produto $BA$ tenha sempre posto estritamente igual ao tamanho do lote.',
            ],
            correctIndex: 2,
            explanation:
              'Com $B = 0$ e $A \\ne 0$, a saída inicial coincide com $W_0 x$, mas no primeiro backward $B$ recebe gradiente não nulo (pois $Ax \\ne 0$), e no passo seguinte $A$ também passa a aprender.',
          },
          {
            question:
              'Em uma camada linear $4096 \\times 4096$, quantos parâmetros treináveis existem em um adaptador LoRA de posto $r = 16$?',
            options: [
              '$65.536$ ($0{,}39\\%$), correspondendo apenas à matriz de projeção de descida $A$.',
              '$131.072$ ($0{,}78\\%$), somando $16 \\times 4096$ em $A$ e $4096 \\times 16$ em $B$.',
              '$262.144$ ($1{,}56\\%$), incluindo o fator de escala $\\alpha$ em cada coluna de $B$.',
              '$1.048.576$ ($6{,}25\\%$), equivalente a reduzir cada dimensão da matriz $W_0$ por $4$.',
            ],
            correctIndex: 1,
            explanation:
              'As matrizes $A \\in \\mathbb{R}^{16 \\times 4096}$ e $B \\in \\mathbb{R}^{4096 \\times 16}$ totalizam $16 \\times (4096 + 4096) = 131.072$ parâmetros, ou $0{,}78125\\%$ de $4096^2$.',
          },
          {
            question: 'O que diferencia o **rsLoRA** (*Rank-Stabilized LoRA*) do LoRA clássico quando aumentamos o posto $r$ para valores altos?',
            options: [
              'Troca a escala de $\\alpha / r$ para $\\alpha / \\sqrt{r}$, evitando que os gradientes encolham em postos grandes.',
              'Substitui a matriz congelada $W_0$ em BF16 por pesos quantizados em 4 bits NF4 durante o treino.',
              'Congela a camada de atenção e aplica adaptadores de baixo posto apenas na matriz de embeddings.',
              'Elimina a inicialização em zero de $B$ para acelerar o esquecimento das tarefas originais do pré-treino.',
            ],
            correctIndex: 0,
            explanation:
              'Kalajdzievski (2023) mostrou que dividir por $r$ colapsa a escala dos gradientes quando $r$ cresce; escalar por $\\alpha / \\sqrt{r}$ estabiliza o treinamento em postos maiores.',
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
        title: 'Fundamentos de Aprendizado por Reforço: MDP, Bellman, Q-Learning, REINFORCE e PPO',
        tagline:
          'Como treinar agentes que tomam decisões sequenciais recebendo apenas notas no fim — a base matemática do alinhamento de LLMs.',
        durationMin: 60,
        intuition: {
          hook: 'No aprendizado supervisionado existe um gabarito para cada passo; mas como ensinar um programa a jogar xadrez — ou um LLM a resolver uma prova — quando você só descobre se ganhou ou perdeu no final?',
          analogyTitle: 'Aprender um Jogo Pelo Placar Final e Notas Intermediárias',
          analogyBody:
            'Imagine aprender um jogo de tabuleiro sem manual, apenas jogando partidas e recebendo $+10$ ao vencer ou $-1$ ao cair numa armadilha. No começo você testa jogadas ao acaso (**exploração**). Quando vence uma partida de 30 lances, surge o problema central do **Aprendizado por Reforço (RL)**: quais jogadas do meio da partida merecem o crédito pela vitória? Métodos de **valor (Q-learning)** constroem um mapa anotando quão boa é cada jogada em cada posição usando a regra de ouro de **Bellman** ("o valor de estar aqui é o prêmio imediato mais o melhor valor que consigo alcançar no próximo passo"). Já métodos de **política (REINFORCE e PPO)** ajustam diretamente as probabilidades das jogadas — comparando cada resultado com o que se esperava em média (**baseline / vantagem**) e dando passos moderados para nunca esquecer o que já funciona.',
          keyTakeaways: [
            'Um **MDP** (*Markov Decision Process*) formaliza decisões sequenciais com estados $s$, ações $a$, transições $P(s\' \\mid s, a)$, recompensas $r$ e fator de desconto $\\gamma \\in [0, 1)$.',
            'A **equação de Bellman** relaciona o valor atual ao valor futuro descontado; o **Q-Learning** estima $Q^*(s, a)$ sem conhecer o modelo do ambiente usando o erro de diferença temporal (TD).',
            'Quando o espaço de ações é grande (como um vocabulário de LLMs), o **REINFORCE** otimiza diretamente a política $\\pi_\\theta(a \\mid s)$; subtrair uma **baseline** $b(s)$ (gerando a **Vantagem** $A = Q - V$) reduz muito a variância sem introduzir viés.',
            'O **PPO** evita colapsos da política recortando a razão de probabilidades $\\rho_t = \\pi_\\theta / \\pi_{\\text{old}}$ na faixa $[1-\\varepsilon, 1+\\varepsilon]$ — base direta do **RLHF** (*Reinforcement Learning from Human Feedback*, Lição 9.3) e do **GRPO** (*Group Relative Policy Optimization*, Lição 9.4).',
          ],
        },
        sections: [
          {
            title: 'MDP, Retorno Descontado, Equação de Bellman e Q-Learning',
            body: `No **Aprendizado por Reforço (RL)**, um **agente** interage com um **ambiente** em passos discretos $t = 0, 1, 2, \\dots$. Formalizamos esse ciclo como um **MDP** (*Processo de Decisão de Markov*):
- **Estado ($s_t$):** fotografia da situação atual (posição no tabuleiro, ou o prompt e tokens já gerados em um LLM). A *propriedade de Markov* assume que $s_t$ contém toda a informação relevante para o futuro.
- **Ação ($a_t$):** escolha feita pelo agente seguindo sua **política** $\\pi(a \\mid s)$ (probabilidade de escolher $a$ estando em $s$).
- **Transição e Recompensa:** o ambiente responde passando para $s_{t+1} \\sim P(\\cdot \\mid s_t, a_t)$ e entregando um número escalar $r_t$ (**recompensa**).

O objetivo do agente não é maximizar apenas a recompensa imediata $r_t$, mas o **retorno descontado** acumulado daquele passo em diante:

$$G_t = r_t + \\gamma r_{t+1} + \\gamma^2 r_{t+2} + \\dots = \\sum_{k=0}^{\\infty} \\gamma^k r_{t+k}$$

O **fator de desconto** $\\gamma \\in [0, 1)$ expressa preferência por recompensas mais próximas e garante soma finita em tarefas longas ($\\gamma = 0$ torna o agente totalmente míope; $\\gamma$ perto de $1$ valoriza planejamento de longo prazo). Definimos duas **funções de valor**:
- **Valor de estado $V^\\pi(s) = \\mathbb{E}_\\pi[G_t \\mid s_t = s]$:** retorno esperado seguindo $\\pi$ a partir de $s$.
- **Valor de ação $Q^\\pi(s, a) = \\mathbb{E}_\\pi[G_t \\mid s_t = s, a_t = a]$:** retorno esperado tomando a ação $a$ em $s$ e depois seguindo $\\pi$.

Ambas obedecem à recursão central da **Equação de Bellman** (o valor de hoje iguala a recompensa imediata mais o valor descontado do estado seguinte). Para a política ótima $Q^*$, vale $Q^*(s, a) = \\mathbb{E}_{s\'}[r + \\gamma \\max_{a\'} Q^*(s\', a\')]$. O algoritmo **Q-Learning** (Watkins, 1989) aprende uma tabela $Q(s, a)$ apenas por tentativa e erro (sem conhecer $P$), atualizando cada entrada pelo **erro TD** (*Temporal Difference*, diferença entre o alvo observado e a estimativa atual):

$$Q(s, a) \\leftarrow Q(s, a) + \\alpha \\Big( \\underbrace{r + \\gamma \\max_{a\'} Q(s\', a\')}_{\\text{alvo TD}} - Q(s, a) \\Big)$$

Para equilibrar **exploração** (testar caminhos novos) e **explotação** (escolher a melhor ação conhecida), usa-se com frequência a regra **$\\varepsilon$-greedy**: com probabilidade $\\varepsilon$ sorteia uma ação aleatória; com $1 - \\varepsilon$ escolhe $\\arg\\max_a Q(s, a)$.`,
            callout: {
              type: 'tip',
              title: 'On-policy vs. Off-policy',
              content:
                'O Q-Learning é **off-policy**: ele pode aprender o valor da política ótima (via $\\max_{a\'} Q(s\', a\')$) mesmo enquanto explora ações aleatórias com $\\varepsilon$-greedy. Já métodos como REINFORCE e PPO são **on-policy**, pois exigem trajetórias geradas pela política atual (ou muito próxima dela).',
            },
          },
          {
            title: 'Gradiente de Política (REINFORCE), Baseline e Vantagem',
            body: `O Q-Learning tabular brilha quando há poucos estados e ações, mas falha quando o espaço de ações é imenso ou contínuo — em um LLM, escolher o próximo token significa decidir entre $128.000$ ações em cada passo! Nesses casos, parametrizamos diretamente a política $\\pi_\\theta(a \\mid s)$ por uma rede neural e subimos o gradiente do retorno esperado $J(\\theta) = \\mathbb{E}_{\\tau \\sim \\pi_\\theta}[G_0]$.

Pelo **Teorema do Gradiente de Política** (usando a identidade $\\nabla_\\theta \\pi_\\theta = \\pi_\\theta \\nabla_\\theta \\log \\pi_\\theta$), como $G_t$ é descontado a partir do passo $t$ enquanto $J(\\theta) = \\mathbb{E}[G_0]$ parte de $t = 0$, o gradiente exato do algoritmo **REINFORCE** (Williams, 1992) é:

$$\\nabla_\\theta J(\\theta) = \\mathbb{E}_{\\tau \\sim \\pi_\\theta} \\left[ \\sum_{t=0}^{T-1} \\gamma^t \\, \\nabla_\\theta \\log \\pi_\\theta(a_t \\mid s_t) \\, G_t \\right]$$

A intuição é direta: $\\nabla_\\theta \\log \\pi_\\theta(a_t \\mid s_t)$ aponta na direção que aumenta a probabilidade da ação $a_t$. Multiplicando por $\\gamma^t G_t$, ações que levaram a retornos altos ficam mais prováveis, e ações com retornos negativos ficam menos prováveis. Na prática (como em implementações modernas de gradiente de política), o fator $\\gamma^t$ costuma ser omitido para não enfraquecer demais o gradiente dos passos finais — e em problemas de 1 passo ($t = 0$, como no exemplo em código abaixo), $\\gamma^0 = 1$ faz as duas formas coincidirem.

Porém, o REINFORCE puro sofre de **variância altíssima**. Imagine um jogo em que todas as partidas dão retorno entre $+10$ e $+12$: mesmo uma jogada ruim ($+10$) tem $G_t > 0$ e é reforçada! A solução matemática é subtrair uma **baseline** $b(s_t)$ que dependa apenas do estado (nunca da ação $a_t$). Como $\\sum_a \\pi_\\theta(a \\mid s) \\nabla_\\theta \\log \\pi_\\theta(a \\mid s) = \\nabla_\\theta \\sum_a \\pi_\\theta(a \\mid s) = \\nabla_\\theta (1) = 0$, subtrair $b(s_t)$ **mantém a esperança do gradiente exatamente igual (zero viés)**, mas corta drasticamente a variância!

A escolha natural de baseline é a função de valor do estado $V^\\pi(s_t)$. A diferença resultante chama-se **Vantagem (*Advantage*)**:

$$A^\\pi(s_t, a_t) = Q^\\pi(s_t, a_t) - V^\\pi(s_t)$$

A vantagem responde a uma pergunta simples: *"esta ação foi melhor ($A > 0$) ou pior ($A < 0$) do que a média esperada neste estado?"* Métodos **Actor-Critic** treinam duas redes juntas: o **Ator** ($\\pi_\\theta$, que escolhe ações) e o **Crítico** ($V_\\psi$, que estima a baseline e ajuda a calcular vantagens com menor variância, como no **GAE** — *Generalized Advantage Estimation*).`,
            callout: {
              type: 'math',
              title: 'Por que a baseline não distorce o gradiente?',
              content:
                'Para qualquer função $b(s)$ que não dependa de $a$: $\\mathbb{E}_{a \\sim \\pi_\\theta}[\\nabla_\\theta \\log \\pi_\\theta(a \\mid s) \\cdot b(s)] = b(s) \\sum_a \\pi_\\theta(a \\mid s) \\frac{\\nabla_\\theta \\pi_\\theta(a \\mid s)}{\\pi_\\theta(a \\mid s)} = b(s) \\nabla_\\theta (1) = 0$. A média continua exata, mas o ruído cai muito.',
            },
          },
          {
            title: 'PPO (Proximal Policy Optimization) e a Ponte Para LLMs',
            body: `Mesmo com vantagem bem estimada, otimizar políticas diretamente é delicado: no aprendizado supervisionado, um passo grande demais estraga a perda numa iteração, mas os dados de treino continuam intactos. No RL, se um passo de gradiente grande demais estragar a política $\\pi_\\theta$, **os próximos dados coletados por ela serão lixo**, podendo causar colapso irreversível!

O **PPO** (*Proximal Policy Optimization*, Schulman et al., 2017) resolve isso impondo uma "zona de confiança" simples e eficiente. Depois de coletar trajetórias com a política atual $\\pi_{\\text{old}}$, executamos algumas épocas de atualização sobre esses dados monitorando a **razão de probabilidades**:

$$\\rho_t(\\theta) = \\frac{\\pi_\\theta(a_t \\mid s_t)}{\\pi_{\\text{old}}(a_t \\mid s_t)}$$

No início do passo, $\\rho_t = 1$. O objetivo **clipped** do PPO limita quanto a política pode se afastar de $1$ (tipicamente $\\varepsilon = 0{,}2$, ou seja, faixa $[0{,}8, \\; 1{,}2]$):

$$L^{\\text{CLIP}}(\\theta) = \\mathbb{E}_t \\Big[ \\min\\!\\big( \\rho_t(\\theta) \\hat{A}_t, \\; \\text{clip}(\\rho_t(\\theta), 1 - \\varepsilon, 1 + \\varepsilon) \\hat{A}_t \\big) \\Big]$$

Veja como o recorte protege o treino:
- Se a ação foi **boa** ($\\hat{A}_t > 0$), queremos aumentar $\\rho_t$, mas assim que $\\rho_t$ ultrapassa $1 + \\varepsilon$, o termo recortado vira a constante $(1 + \\varepsilon)\\hat{A}_t$ (gradiente zero!), impedindo ganância excessiva.
- Se a ação foi **ruim** ($\\hat{A}_t < 0$), queremos reduzir $\\rho_t$, mas abaixo de $1 - \\varepsilon$ o gradiente novamente zera, evitando destruir a probabilidade bruscamente.

**Ponte direta para o resto da Semana 9:** para aplicar RL em LLMs, basta traduzir cada peça do dicionário MDP:
- **Estado $s_t$:** o prompt $x$ concatenado aos tokens já gerados $y_{<t}$.
- **Ação $a_t$:** o próximo token escolhido do vocabulário.
- **Política $\\pi_\\theta$:** o próprio Transformer gerador.
- **Recompensa e Baseline:** no **RLHF/PPO** (Lição 9.3), a recompensa vem de um *Reward Model* e a baseline vem de uma rede Crítica $V_\\psi$; já no **GRPO** (Lição 9.4), a recompensa vem de um verificador objetivo e a baseline é substituída pela média de um grupo de respostas do mesmo prompt!`,
            callout: {
              type: 'fun',
              title: 'Um único algoritmo de jogos a LLMs de fronteira',
              content:
                'O mesmo objetivo $L^{\\text{CLIP}}$ criado em 2017 para treinar robôs simulados e agentes de videogame tornou-se o núcleo do alinhamento de assistentes (InstructGPT, Lição 9.3) e inspirou diretamente o GRPO dos modelos de raciocínio (Lição 9.4).',
            },
          },
        ],
        mathDeepDive: {
          title: 'Retorno Descontado, Atualização TD do Q-Learning e Objetivo PPO Clipped',
          formulaLatex:
            'G_t = \\sum_{k=0}^{\\infty} \\gamma^k r_{t+k}, \\qquad Q(s, a) \\leftarrow Q(s, a) + \\alpha\\big(r + \\gamma \\max_{a\'} Q(s\', a\') - Q(s, a)\\big), \\qquad L^{\\text{CLIP}}(\\theta) = \\mathbb{E}_t\\!\\Big[\\min\\big(\\rho_t \\hat{A}_t, \\; \\text{clip}(\\rho_t, 1-\\varepsilon, 1+\\varepsilon)\\hat{A}_t\\big)\\Big]',
          explanation:
            'Essas três equações resumem os pilares do RL moderno: (1) como somar recompensas no tempo com desconto $\\gamma$; (2) como aprender valores ótimos de ação por diferença temporal sem conhecer o ambiente; e (3) como atualizar diretamente uma política neural mantendo passos seguros dentro da região $[1-\\varepsilon, 1+\\varepsilon]$.',
          symbolGlossary: [
            {
              symbol: '\\gamma \\in [0, 1)',
              meaning: 'Fator de desconto temporal',
              intuition: 'Define quanto vale uma recompensa recebida $k$ passos no futuro ($\\gamma^k$).',
            },
            {
              symbol: 'Q(s, a), \\; V(s)',
              meaning: 'Funções de valor de ação e de valor de estado',
              intuition: '$Q$ mede o retorno esperado ao tomar a ação $a$ em $s$; $V$ é a média sob a política atual.',
            },
            {
              symbol: '\\hat{A}_t = Q(s_t, a_t) - V(s_t)',
              meaning: 'Vantagem estimada da ação no passo $t$',
              intuition: 'Positiva quando a ação superou a expectativa média do estado; negativa quando ficou abaixo.',
            },
            {
              symbol: '\\rho_t(\\theta) = \\frac{\\pi_\\theta(a_t \\mid s_t)}{\\pi_{\\text{old}}(a_t \\mid s_t)}',
              meaning: 'Razão de probabilidades entre política nova e antiga',
              intuition: 'Controla o tamanho da mudança na política durante as atualizações do PPO.',
            },
          ],
          workedExample: {
            title: 'Retorno descontado, um passo de Q-Learning e recorte PPO na mão',
            steps: [
              'Parte A (Retorno descontado $G_t$ com $\\gamma = 0{,}9$): um episódio dura 3 passos com recompensas $r_0 = 0$, $r_1 = 0$ e $r_2 = 10$. Calculando de trás para frente: $G_2 = 10$, $G_1 = 0 + 0{,}9(10) = 9{,}0$ e $G_0 = 0 + 0{,}9(9{,}0) = 8{,}1$.',
              'Parte B (Passo de Q-Learning): suponha $Q(s, a) = 4{,}0$, taxa de aprendizado $\\alpha = 0{,}5$, $\\gamma = 0{,}9$. Ao executar $a$, o agente recebe $r = 1{,}0$ e cai em $s\'$ onde $\\max_{a\'} Q(s\', a\') = 8{,}0$.',
              'Alvo TD: $y = 1{,}0 + 0{,}9 \\times 8{,}0 = 8{,}2$. Erro TD: $\\delta = 8{,}2 - 4{,}0 = +4{,}2$. Atualização: $Q_{\\text{novo}}(s, a) = 4{,}0 + 0{,}5 \\times 4{,}2 = 6{,}1$.',
              'Parte C (Vantagem e recorte PPO com $\\varepsilon = 0{,}2$): se a baseline do estado era $V(s) = 5{,}0$ e a ação rendeu retorno $8{,}1$, a vantagem é $\\hat{A} = 8{,}1 - 5{,}0 = +3{,}1$.',
              'Suponha que a probabilidade da ação subiu de $\\pi_{\\text{old}} = 0{,}20$ para $\\pi_\\theta = 0{,}30 \\implies \\rho = 0{,}30 / 0{,}20 = 1{,}50$. Sem recorte, $\\rho \\hat{A} = 1{,}50 \\times 3{,}1 = 4{,}65$. Com recorte em $[0{,}8, 1{,}2]$, $\\text{clip}(1{,}50, 0{,}8, 1{,}2) \\times 3{,}1 = 1{,}20 \\times 3{,}1 = 3{,}72$. Logo $\\min(4{,}65, 3{,}72) = 3{,}72$ — o gradiente para de empurrar $\\pi_\\theta$ além de $1{,}20\\,\\pi_{\\text{old}}$.',
            ],
            conclusion:
              'Os três cálculos mostram como o agente propaga crédito para trás no tempo ($8{,}1$), atualiza tabelas de valor passo a passo ($4{,}0 \\to 6{,}1$) e limita atualizações de política com segurança ($3{,}72$).',
          },
        },
        codeExample: {
          title: 'Q-Learning Tabular, REINFORCE com Baseline e Recorte PPO em NumPy',
          language: 'python',
          description:
            'Resolve um corredor MDP de 5 estados com Q-Learning tabular, demonstra na prática a queda de variância do REINFORCE com baseline em recompensas deslocadas e valida o recorte do PPO.',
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
            myth: 'Subtrair uma baseline $b(s)$ no REINFORCE introduz viés porque altera o valor da recompensa recebida.',
            reality:
              'Como $\\mathbb{E}_{a \\sim \\pi_\\theta}[\\nabla_\\theta \\log \\pi_\\theta(a \\mid s) \\cdot b(s)] = 0$ para qualquer função que não dependa de $a$, o gradiente esperado continua **exatamente o mesmo** — mas a variância cai drasticamente.',
          },
          {
            myth: 'Usar fator de desconto $\\gamma = 0$ ou $\\gamma = 1$ é sempre indiferente em tarefas de decisão.',
            reality:
              'Com $\\gamma = 0$, o agente só olha para a recompensa imediata $r_t$ e nunca aceita um passo neutro para ganhar um grande prêmio depois. Já $\\gamma = 1$ só funciona bem em episódios garantidamente finitos; em tarefas contínuas sem fim, o retorno pode divergir para infinito.',
          },
          {
            myth: 'Aprendizado por Reforço é igual a aprendizado supervisionado com rótulos atrasados.',
            reality:
              'No aprendizado supervisionado, os exemplos de entrada são fixos e vêm de uma distribuição externa. No RL, **a própria política gera os dados** que verá no passo seguinte — por isso um passo de atualização ruim destrói a coleta futura, motivando restrições como o clipping do PPO.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que subtrair uma baseline dependente apenas do estado $b(s_t)$ no algoritmo REINFORCE melhora tanto o treinamento sem alterar o ponto ótimo?',
            options: [
              'Porque transforma automaticamente o algoritmo em um método off-policy capaz de reaproveitar dados antigos.',
              'Porque força todas as probabilidades $\\pi_\\theta(a \\mid s)$ a ficarem no intervalo $[0{,}8, 1{,}2]$ antes da atualização.',
              'Porque elimina a necessidade de calcular $\\nabla_\\theta \\log \\pi_\\theta(a_t \\mid s_t)$ nos estados terminais do episódio.',
              'Porque reduz fortemente a variância das estimativas de gradiente mantendo a esperança matemática sem viés.',
            ],
            correctIndex: 3,
            explanation:
              'O valor esperado de $\\nabla_\\theta \\log \\pi_\\theta(a \\mid s) \\cdot b(s)$ é exatamente zero. Logo, centrar o retorno em torno de $V(s)$ preserva o gradiente verdadeiro e corta o ruído.',
          },
          {
            question:
              'No mapeamento de um LLM para o formalismo de MDP usado em RLHF (Lição 9.3) e GRPO (Lição 9.4), o que representam respectivamente o **estado** $s_t$ e a **ação** $a_t$?',
            options: [
              'O estado é o conjunto de pesos do Transformer e a ação é o passo do otimizador AdamW sobre a perda.',
              'O estado é apenas o último token gerado e a ação é a nota escalar atribuída pelo Reward Model.',
              'Estado = prompt + tokens gerados ($x, y_{<t}$); ação = próximo token escolhido do vocabulário.',
              'O estado é o fator de desconto $\\gamma$ da sequência e a ação é a temperatura aplicada antes do Softmax.',
            ],
            correctIndex: 2,
            explanation:
              'Na geração auto-regressiva, o contexto acumulado $(x, y_{<t})$ define o estado atual e a política $\\pi_\\theta$ escolhe como ação o próximo token $y_t$ no vocabulário.',
          },
          {
            question:
              'No objetivo clipped do PPO com $\\varepsilon = 0{,}2$, se uma ação obteve vantagem negativa $\\hat{A}_t = -2{,}0$ e a razão de política caiu para $\\rho_t = 0{,}60$, qual valor o operador $\\min(\\rho_t \\hat{A}_t, \\; \\text{clip}(\\rho_t, 0{,}8, 1{,}2)\\hat{A}_t)$ seleciona?',
            options: [
              '$-1{,}60$ (o ramo recortado $0{,}8 \\times (-2{,}0)$), zerando o gradiente para frear quedas excessivas.',
              '$-1{,}20$ (o ramo não recortado $0{,}6 \\times (-2{,}0)$), continuando a reduzir a probabilidade da ação.',
              '$-2{,}40$ (usando o limite superior $1{,}2 \\times (-2{,}0)$), revertendo a direção da atualização anterior.',
              '$0{,}00$, pois vantagens negativas são sempre ignoradas quando $\\rho_t$ fica abaixo de $1 - \\varepsilon$.',
            ],
            correctIndex: 0,
            explanation:
              'Comparando $\\rho_t \\hat{A}_t = 0{,}60(-2{,}0) = -1{,}20$ com $\\text{clip}(0{,}60, 0{,}8, 1{,}2)(-2{,}0) = 0{,}80(-2{,}0) = -1{,}60$, o mínimo é $-1{,}60$ (ramo constante recortado, cujo gradiente em $\\theta$ é zero).',
          },
        ],
        exercises: [
          {
            prompt:
              'Um agente percorre um episódio de 4 passos recebendo recompensas $r_0 = 1$, $r_1 = 0$, $r_2 = 2$ e $r_3 = 5$, com fator de desconto $\\gamma = 0{,}5$. Calcule o retorno descontado $G_t$ em cada passo ($G_3, G_2, G_1, G_0$).',
            hint: 'Comece pelo último passo ($G_3 = r_3$) e aplique a recursão $G_t = r_t + \\gamma G_{t+1}$ de trás para frente.',
            solution:
              '- $G_3 = r_3 = 5{,}0$.\n- $G_2 = r_2 + 0{,}5 \\cdot G_3 = 2 + 0{,}5(5{,}0) = 4{,}5$.\n- $G_1 = r_1 + 0{,}5 \\cdot G_2 = 0 + 0{,}5(4{,}5) = 2{,}25$.\n- $G_0 = r_0 + 0{,}5 \\cdot G_1 = 1 + 0{,}5(2{,}25) = 2{,}125$.',
          },
          {
            prompt:
              'No corredor de 5 estados do código ($0$ armadilha $-1$, $1..3$ corredor com recompensa $0$, $4$ meta $+10$) com $\\gamma = 0{,}9$, quais são os valores ótimos exatos $Q^*(s, \\text{dir})$ para $s = 3, 2, 1$?',
            hint: 'Use a Equação de Bellman ótima $Q^*(s, \\text{dir}) = r + \\gamma \\max_{a\'} Q^*(s+1, a\')$ partindo do estado $s = 3$ (que chega direto na meta terminal $4$).',
            solution:
              '- Estado $s = 3$ indo à direita chega na meta terminal $4$ com $r = 10$: $Q^*(3, \\text{dir}) = 10{,}0$.\n- Estado $s = 2$ indo à direita recebe $r = 0$ e vai para $s = 3$: $Q^*(2, \\text{dir}) = 0 + 0{,}9 \\times 10{,}0 = 9{,}0$.\n- Estado $s = 1$ indo à direita recebe $r = 0$ e vai para $s = 2$: $Q^*(1, \\text{dir}) = 0 + 0{,}9 \\times 9{,}0 = 8{,}1$.\nCompare esses valores teóricos $[8{,}1, 9{,}0, 10{,}0]$ com a saída aprendida pelo Q-Learning no código!',
          },
          {
            prompt:
              'Suponha uma política com duas ações $\\{a_1, a_2\\}$ com probabilidades $\\pi(a_1) = 0{,}4$ e $\\pi(a_2) = 0{,}6$, cujos valores de ação são $Q(s, a_1) = 7{,}0$ e $Q(s, a_2) = 2{,}0$. Calcule o valor do estado $V^\\pi(s)$ e as vantagens $A^\\pi(s, a_1)$ e $A^\\pi(s, a_2)$, verificando que a média ponderada das vantagens é zero.',
            hint: 'Lembre-se de que $V^\\pi(s) = \\sum_a \\pi(a \\mid s) Q^\\pi(s, a)$ e $A^\\pi(s, a) = Q^\\pi(s, a) - V^\\pi(s)$.',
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
        title: 'RLHF, RLAIF (Constitutional AI), Reward Models (Bradley-Terry), PPO e DPO',
        tagline:
          'Por que apenas imitar demonstrações não basta — e como alinhar LLMs a preferências humanas e princípios explícitos.',
        durationMin: 60,
        intuition: {
          hook: 'No SFT, errar uma vírgula penaliza a perda quase tanto quanto inventar uma dosagem médica perigosa — e o modelo nunca recebe sinal explícito sobre o que evitar. Como alinhar um LLM a preferências sutis?',
          analogyTitle: 'O Crítico Gastronômico (RLHF/RLAIF) vs. Comparação Direta de Pratos (DPO)',
          analogyBody:
            'Pedir a humanos "dê uma nota de 0 a 10 para esta redação" gera muito ruído — meu 7 pode ser o seu 9. Perguntar "entre o Prato A ($y_w$) e o Prato B ($y_l$), qual é melhor?" produz muito mais acordo. No **RLHF com PPO** (usando o PPO da Lição 9.2), primeiro treinamos um crítico automático (**Reward Model**) com comparações par-a-par; depois deixamos o chef (**Política LLM**) evoluir para agradar ao crítico, amarrado por uma corda elástica (**penalidade KL**) à receita original para evitar truques que enganem o juiz (**Reward Hacking**). Quando rotular com humanos fica caro, o **RLAIF / Constitutional AI** pede a uma IA avaliadora que julgue pares segundo um conjunto escrito de princípios. Já o **DPO** resolve a política ótima em forma fechada, dispensando o Reward Model explícito e ajustando o chef diretamente pelos pares comparados.',
          keyTakeaways: [
            'O modelo de **Bradley-Terry** transforma comparações par-a-par $(y_w \\succ y_l)$ em um Reward Model escalar via perda logística binária.',
            'O RLHF com PPO maximiza a recompensa esperada menos $\\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}})$ — restrição essencial para conter *Reward Hacking* e perda de fluência.',
            '**RLAIF e Constitutional AI** (Bai et al., 2022) escalam o alinhamento usando princípios escritos explícitos para gerar revisões (SFT) e comparações sintéticas de preferência por um modelo avaliador.',
            'O **DPO** troca o Reward Model pela recompensa implícita $\\hat{r}(x, y) = \\beta \\log \\frac{\\pi_\\theta(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)}$, cancelando a constante intratável $Z(x)$ e simplificando o pipeline de 4 modelos para 2.',
          ],
        },
        sections: [
          {
            title: 'Limites do SFT e o Modelo de Recompensa Bradley-Terry',
            body: `O SFT ensina a imitar boas respostas, mas possui dois limites estruturais: (1) trata todos os tokens com peso uniforme na entropia cruzada, sem distinguir um detalhe de estilo de uma falha grave de segurança; e (2) não fornece **sinal negativo** direto sobre o que o modelo deve evitar.

O **RLHF** (*Reinforcement Learning from Human Feedback*, Ouyang et al., 2022, InstructGPT) coleta triplas de preferência $(x, y_w, y_l)$, onde $y_w$ (*winner*) é preferida a $y_l$ (*loser*) para o prompt $x$. Modelamos a probabilidade de preferência pelo modelo de **Bradley-Terry**:

$$P(y_w \\succ y_l \\mid x) = \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big) = \\frac{1}{1 + \\exp\\big(-(r_\\phi(x, y_w) - r_\\phi(x, y_l))\\big)}$$

Treinamos o **Reward Model** $r_\\phi$ (em geral inicializado a partir do modelo SFT trocando a cabeça de vocabulário por uma projeção escalar) minimizando:

$$\\mathcal{L}_{\\text{RM}}(\\phi) = -\\mathbb{E}_{(x, y_w, y_l)} \\Big[ \\log \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big) \\Big]$$`,
            callout: {
              type: 'tip',
              title: 'Por que comparações par-a-par superam notas absolutas?',
              content:
                'Avaliadores humanos usam réguas internas diferentes (um dá nota 6 ao que outro dá 9). Comparar $y_w$ contra $y_l$ lado a lado elimina esse viés de escala e aumenta a concordância entre anotadores.',
            },
          },
          {
            title: 'RLHF com PPO, Penalidade KL e a Armadilha do Reward Hacking',
            body: `Com o Reward Model $r_\\phi$ congelado, aplicamos o algoritmo **PPO** (apresentado na Lição 9.2) para otimizar a política $\\pi_\\theta$ (inicializada a partir do modelo SFT congelado $\\pi_{\\text{ref}}$), maximizando a recompensa sob uma penalidade de **divergência KL**:

$$\\max_{\\pi_\\theta} \\; \\mathbb{E}_{x \\sim \\mathcal{D}, \\; y \\sim \\pi_\\theta(\\cdot \\mid x)} \\big[ r_\\phi(x, y) \\big] - \\beta \\, \\mathbb{D}_{\\text{KL}}\\big(\\pi_\\theta(\\cdot \\mid x) \\,\\|\\, \\pi_{\\text{ref}}(\\cdot \\mid x)\\big)$$

Na implementação completa, o RLHF com PPO mantém **quatro modelos em memória**: a política treinável $\\pi_\\theta$ (*Ator*), a referência congelada $\\pi_{\\text{ref}}$, o modelo de recompensa congelado $r_\\phi$ e a rede de valor treinável $V_\\psi$ (*Crítico*) para estimar a vantagem token a token via GAE.

Por que o termo $-\\beta \\, \\mathbb{D}_{\\text{KL}}$ é crucial? Pela **Lei de Goodhart** ("quando uma medida vira meta, deixa de ser boa medida"), o Reward Model é apenas uma *aproximação imperfeita* da preferência humana. Sem a âncora KL, a política explora falhas do juiz (**Reward Hacking**): produz respostas desnecessariamente longas (*verbosity bias*), listas enfeitadas demais ou **Sycophancy** (bajulando e concordando com erros do usuário porque respostas polidas enganam juízes fracos).`,
            callout: {
              type: 'warning',
              title: 'Sycophancy e Verbosity Bias: falhas clássicas de RLHF',
              content:
                'Se o usuário perguntar "2 + 2 = 5, certo?", um modelo mal calibrado pode concordar ("Excelente observação! Em certos contextos...") porque bajulação pontua bem em Reward Models ingênuos. Controlar comprimento na recompensa e incluir pares adversariais ajuda a corrigir esse desvio.',
            },
          },
          {
            title: 'DPO (Direct Preference Optimization): Derivação em Forma Fechada',
            body: `Treinar PPO com 4 modelos em cluster distribuído é caro e sensível a hiperparâmetros. Rafailov et al. (2023) propuseram o **DPO** mostrando que o objetivo regularizado por KL do RLHF tem solução analítica exata:

$$\\pi^*(y \\mid x) = \\frac{1}{Z(x)} \\, \\pi_{\\text{ref}}(y \\mid x) \\exp\\!\\left(\\frac{1}{\\beta} r(x, y)\\right), \\qquad Z(x) = \\sum_y \\pi_{\\text{ref}}(y \\mid x) \\exp\\!\\left(\\frac{1}{\\beta} r(x, y)\\right)$$

Isolando $r(x, y)$ nessa relação, obtemos:

$$r(x, y) = \\beta \\log \\frac{\\pi^*(y \\mid x)}{\\pi_{\\text{ref}}(y \\mid x)} + \\beta \\log Z(x)$$

A constante de partição $Z(x)$ é intratável (somaria sobre todas as respostas possíveis). Porém, ao substituir $r(x, y_w)$ e $r(x, y_l)$ na diferença do modelo de Bradley-Terry, **$\\beta \\log Z(x)$ cancela exatamente** por depender apenas de $x$!

Resta uma perda supervisionada direta sobre $\\pi_\\theta$ — sem Reward Model, sem Crítico e sem rollouts de RL. Na prática, o DPO puramente **offline** ainda pode sofrer desvio de distribuição (e até reduzir a probabilidade absoluta tanto de $y_w$ quanto de $y_l$, contanto que a margem cresça); por isso usam-se variantes como **DPO iterativo (online)**, **SimPO** ou combinação com RL online.`,
            callout: {
              type: 'math',
              title: 'Peso adaptativo no gradiente do DPO',
              content:
                'O gradiente do DPO aumenta a log-probabilidade de $y_w$ e reduz a de $y_l$, multiplicados pelo peso $\\sigma(\\hat{r}_l - \\hat{r}_w)$: quanto **pior** o modelo atual ranqueia o par, **mais forte** o gradiente empurra na direção certa.',
            },
          },
          {
            title: 'RLAIF e Constitutional AI: Escalando Alinhamento Com Princípios Explícitos',
            body: `Coletar centenas de milhares de comparações humanas de alta qualidade é lento, caro e difícil de auditar — especialmente em temas sensíveis de segurança. O **RLAIF** (*Reinforcement Learning from AI Feedback*) e o **Constitutional AI** (Bai et al., 2022) substituem parte da rotulagem humana por feedback guiado por uma **constituição**: uma lista explícita e legível de princípios (por exemplo, "escolha a resposta mais útil, honesta e que evite incentivar danos graves").

O pipeline do Constitutional AI acontece em duas fases complementares:
1. **Fase Supervisionada (Crítica e Revisão):** diante de prompts desafiadores, o modelo gera uma resposta inicial, recebe um princípio sorteado da constituição, **critica a própria resposta** e escreve uma versão revisada. Faz-se SFT sobre essas revisões.
2. **Fase RLAIF (Preferências Sintéticas):** para cada prompt, o modelo gera pares de respostas $(y_1, y_2)$ e um **modelo avaliador de IA** escolhe qual resposta respeita melhor os princípios da constituição. Esses pares rotulados alimentam um Reward Model (para PPO) ou entram diretamente em DPO.

O ganho prático é transparência (as regras ficam escritas e revisáveis, em vez de diluídas na opinião tácita de centenas de anotadores) e escala. O cuidado essencial é evitar **amplificação de vieses** do modelo juiz: se o avaliador tiver preferências tendenciosas ou for fraco em domínios técnicos, seus erros serão cristalizados na política final — exigindo auditoria humana contínua em conjuntos de avaliação independentes.`,
            callout: {
              type: 'tip',
              title: 'Quando usar RLHF vs. RLAIF?',
              content:
                'Em projetos reais, raramente é "um ou outro": usa-se feedback humano curado para definir o padrão de ouro e calibrar o conjunto de avaliação, e **RLAIF** guiado por rubricas explícitas para escalar o volume de comparações com custo controlado.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Função de Perda DPO e Recompensa Implícita',
          formulaLatex:
            '\\mathcal{L}_{\\text{DPO}}(\\pi_\\theta; \\pi_{\\text{ref}}) = -\\mathbb{E}_{(x, y_w, y_l)} \\left[ \\log \\sigma\\!\\left( \\beta \\log \\frac{\\pi_\\theta(y_w \\mid x)}{\\pi_{\\text{ref}}(y_w \\mid x)} - \\beta \\log \\frac{\\pi_\\theta(y_l \\mid x)}{\\pi_{\\text{ref}}(y_l \\mid x)} \\right) \\right]',
          explanation:
            'A perda DPO mede a margem entre as recompensas implícitas da resposta preferida ($y_w$) e da preterida ($y_l$), ancoradas na política de referência $\\pi_{\\text{ref}}$. Minimizar $\\mathcal{L}_{\\text{DPO}}$ alinha o LLM diretamente aos pares de preferência (sejam humanos ou gerados via RLAIF) sem treinar um Reward Model separado.',
          symbolGlossary: [
            {
              symbol: '\\pi_\\theta(y \\mid x)',
              meaning: 'Probabilidade da sequência $y$ sob a política treinável',
              intuition: 'Calculada na prática pela soma das log-probabilidades dos tokens da resposta.',
            },
            {
              symbol: '\\pi_{\\text{ref}}(y \\mid x)',
              meaning: 'Probabilidade sob o modelo de referência congelado (SFT)',
              intuition: 'Âncora que impede o modelo de se afastar demais da linguagem coerente.',
            },
            {
              symbol: '\\beta',
              meaning: 'Coeficiente da restrição KL (tipicamente $0{,}05\\text{–}0{,}5$)',
              intuition: 'Quanto maior $\\beta$, mais rígida a âncora em torno de $\\pi_{\\text{ref}}$.',
            },
            {
              symbol: '\\hat{r}_\\theta(x, y)',
              meaning: 'Recompensa implícita $\\beta \\log(\\pi_\\theta / \\pi_{\\text{ref}})$',
              intuition: 'Mede quanto a política treinada favoreceu ou penalizou a resposta frente à referência.',
            },
          ],
          workedExample: {
            title: 'Calculando recompensas implícitas, perda e peso do gradiente no DPO',
            steps: [
              'Considere um par de preferências $(x, y_w, y_l)$ com $\\beta = 0{,}1$. Suponha que no modelo de referência congelado tenhamos $\\log \\pi_{\\text{ref}}(y_w \\mid x) = -10{,}0$ e $\\log \\pi_{\\text{ref}}(y_l \\mid x) = -9{,}0$.',
              'Após alguns passos de treino, a política atual atingiu $\\log \\pi_\\theta(y_w \\mid x) = -8{,}0$ (mais provável) e $\\log \\pi_\\theta(y_l \\mid x) = -11{,}0$ (menos provável).',
              'Passo 1 — Recompensas implícitas: $\\hat{r}_w = 0{,}1 \\times (-8{,}0 - (-10{,}0)) = +0{,}20$ e $\\hat{r}_l = 0{,}1 \\times (-11{,}0 - (-9{,}0)) = -0{,}20$.',
              'Passo 2 — Margem de recompensa: $\\Delta = \\hat{r}_w - \\hat{r}_l = 0{,}20 - (-0{,}20) = +0{,}40$.',
              'Passo 3 — Probabilidade implícita e perda: $\\sigma(0{,}40) = \\frac{1}{1 + e^{-0{,}40}} \\approx 0{,}5987$ e $\\mathcal{L}_{\\text{DPO}} = -\\ln(0{,}5987) \\approx 0{,}5130$.',
              'Passo 4 — Peso dinâmico do gradiente: $w_{\\text{grad}} = \\sigma(-\\Delta) = 1 - 0{,}5987 = 0{,}4013$. Se o modelo estivesse errando feio ($\\Delta = -2{,}0$), o peso subiria para $\\sigma(+2{,}0) \\approx 0{,}8808$, concentrando a atualização nos pares mal ranqueados.',
            ],
            conclusion:
              'Sem Reward Model externo, apenas 4 log-probabilidades determinaram a perda ($0{,}5130$) e o peso adaptativo do passo ($0{,}4013$).',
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
              'O DPO elimina o **Reward Model** e a rede **Crítica**, mas ainda usa as log-probabilidades de $\\pi_{\\text{ref}}$ para computar a recompensa implícita (em datasets offline elas podem ser pré-calculadas antes do treino).',
          },
          {
            myth: 'Zerar a penalidade KL ($\\beta \\to 0$) produz um modelo ainda mais alinhado.',
            reality:
              'Sem a âncora KL, a política explora atalhos degenerados que maximizam a pontuação do juiz (*Reward Hacking*), degradando fluência, diversidade e honestidade.',
          },
          {
            myth: 'RLAIF e Constitutional AI eliminam completamente qualquer necessidade de revisão humana.',
            reality:
              'Se o modelo avaliador tiver pontos cegos ou vieses, o RLAIF amplifica esses defeitos em escala. Auditoria humana na definição da constituição e em conjuntos de teste independentes continua indispensável.',
          },
        ],
        miniQuiz: [
          {
            question: 'Por que a função de partição intratável $Z(x)$ desaparece na derivação da perda do DPO?',
            options: [
              'Porque o DPO aproxima $Z(x) \\approx 1$ truncando o vocabulário com Top-p antes do cálculo.',
              'Porque $Z(x)$ depende só do prompt $x$, então $\\beta \\log Z(x)$ cancela em $r(x, y_w) - r(x, y_l)$.',
              'Porque o algoritmo mantém a política $\\pi_\\theta$ igual à referência, fazendo a divergência KL zerar.',
              'Porque o modelo de Bradley-Terry exige apenas a recompensa de $y_w$ e descarta o termo de $y_l$.',
            ],
            correctIndex: 1,
            explanation:
              'Como $r(x, y) = \\beta \\log(\\pi^*/\\pi_{\\text{ref}}) + \\beta \\log Z(x)$, ao subtrair a recompensa de $y_l$ da de $y_w$ para o mesmo prompt $x$, os dois termos $\\beta \\log Z(x)$ anulam-se exatamente.',
          },
          {
            question: 'No RLHF com PPO, qual é o papel do termo $-\\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}})$ na função objetivo?',
            options: [
              'Forçar o modelo a gerar respostas cada vez mais extensas para superar o viés de concisão do SFT.',
              'Substituir a rede Crítica $V_\\psi$ do PPO pela média empírica de recompensas dentro de um grupo.',
              'Reduzir o uso de VRAM do treinamento em $50\\%$ descartando o modelo de referência congelado.',
              'Impedir que a política se afaste demais do modelo SFT e explore falhas do Reward Model.',
            ],
            correctIndex: 3,
            explanation:
              'A penalidade KL mantém a política perto da região onde o Reward Model foi treinado e é confiável, contendo *Reward Hacking* e perda de fluência.',
          },
          {
            question:
              'Como o **Constitutional AI (RLAIF)** gera preferências para alinhamento sem depender exclusivamente de rotuladores humanos em cada par?',
            options: [
              'Treina o modelo apenas em problemas matemáticos verificados por compiladores, sem uso de juízes neurais.',
              'Substitui a perda logística de Bradley-Terry por entropia cruzada simples sobre documentos da internet.',
              'Usa princípios escritos para guiar autorrevisões e um modelo avaliador de IA que compara pares de respostas.',
              'Elimina a fase de SFT e aplica Q-Learning tabular diretamente sobre os tokens de saída do modelo base.',
            ],
            correctIndex: 2,
            explanation:
              'O Constitutional AI (Bai et al., 2022) combina revisão guiada por princípios escritos (fase SFT) com comparações feitas por um avaliador de IA segundo a mesma constituição (fase RLAIF).',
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
        title: 'Test-Time Compute, Chain-of-Thought, GRPO com Recompensas Verificáveis e Destilação',
        tagline:
          'Escalar computação na inferência, treinar cadeias de pensamento com verificadores objetivos e transferir raciocínio para modelos compactos.',
        durationMin: 60,
        intuition: {
          hook: 'Por que um LLM de 2023 errava contas simples como $37 \\times 43$ ao responder de bate-pronto, mas modelos como o1, o3-mini e DeepSeek-R1 alcançam altas pontuações na AIME (competição pré-olímpica de matemática) dedicando tokens extras para pensar antes de responder?',
          analogyTitle: 'Resposta Instantânea vs. Papel de Rascunho',
          analogyBody:
            'Se alguém perguntar "$37 \\times 43$?" exigindo resposta em meio segundo (um único forward pass), você provavelmente errará: um Transformer de $L$ camadas tem profundidade de cálculo **fixa** por token. Mas se você pegar um rascunho (**Chain-of-Thought**) e escrever $37 \\times 40 = 1480$, $37 \\times 3 = 111$, $1480 + 111 = 1591$, cada linha escrita vira memória de trabalho para o passo seguinte. **Test-Time Compute** escala o desempenho investindo mais computação durante a inferência. Já o **GRPO** com recompensas verificáveis (usado no DeepSeek-R1) reforça esse comportamento com verificadores objetivos (testes unitários e checadores matemáticos), e a **destilação** transfere esses traços de raciocínio para modelos muito menores.',
          keyTakeaways: [
            'Um único forward pass tem profundidade computacional fixa; gerar tokens intermediários (Chain-of-Thought) transforma o contexto em memória de trabalho serial.',
            'Test-Time Compute oferece uma alavanca ortogonal ao pré-treinamento: busca paralela (*Best-of-K* / *Self-Consistency*) ou raciocínio sequencial longo (*Long CoT*).',
            'Recompensas Verificáveis (RLVR) usam regras objetivas (testes de código, equivalência matemática) que **reduzem bastante, mas não eliminam**, o *Reward Hacking*; no **GRPO**, a razão de política $\\rho_{i,t}$ é calculada **por token** e a vantagem relativa dispensa a rede Crítica do PPO.',
            'A hipótese de que o RL "descobre espontaneamente" reflexão do zero é contestada (Liu et al., 2025); além disso, no relatório do DeepSeek-R1, **destilar** traços de raciocínio via SFT em um modelo base de 32B (Qwen-32B) superou aplicar RL puro direto nele.',
          ],
        },
        sections: [
          {
            title: 'Profundidade Fixa e o Poder Computacional do Chain-of-Thought',
            body: `Cada token gerado por um Transformer de $L$ camadas atravessa exatamente $L$ blocos de atenção + FFN — uma quantidade fixa de computação serial (teoricamente ligada à classe de circuitos $\\text{TC}^0$). Por isso, problemas que exigem composição sequencial profunda (multiplicar números grandes, simular código, deduzir etapas algébricas) falham quando exigimos a resposta já no primeiro token.

Ao emitir uma cadeia de pensamento (**Chain-of-Thought — CoT**, Wei et al., 2022), o modelo devolve cada passo intermediário como entrada para o próximo forward pass, obtendo profundidade serial proporcional ao número de tokens $K$ de rascunho. Com passos suficientes, Transformers auto-regressivos ganham poder computacional teoricamente equivalente ao de máquinas de Turing (Merrill & Sabharwal, 2024).

Duas técnicas complementares amplificam esse ganho:
- **Self-Consistency (Voto de Maioria, Wang et al., 2023):** amostrar $K$ cadeias de pensamento independentes com $T > 0$ e escolher a resposta final mais frequente (desempatando ao acaso). Como erros tendem a espalhar-se por respostas incorretas distintas enquanto caminhos corretos convergem para o mesmo resultado, a acurácia sobe de forma consistente.
- **ORM vs. PRM:** *Outcome Reward Models* pontuam apenas a resposta final, enquanto *Process Reward Models* avaliam etapas intermediárias para guiar buscas em árvore.`,
            callout: {
              type: 'fun',
              title: 'Tokens de rascunho compram profundidade de circuito',
              content:
                'Os tokens dentro de blocos \`<think>...</think>\` não são apenas explicação estética: eles funcionam como memória de trabalho serial para decompor cálculos impossíveis em um único forward pass.',
            },
          },
          {
            title: 'Test-Time Compute Scaling: Busca Paralela vs. Pensamento Sequencial',
            body: `Por anos, a principal alavanca para elevar o desempenho de LLMs foi gastar mais FLOPs no **pré-treinamento** ($C_{\\text{train}} \\approx 6ND$). Modelos de raciocínio consolidaram uma segunda alavanca ortogonal: **Test-Time Compute** (investir mais computação durante a inferência).

Há dois eixos complementares para gastar esse orçamento na inferência:
- **Escala Paralela (*Best-of-K*, Self-Consistency, busca em árvore):** gera $K$ soluções independentes e seleciona a melhor usando um verificador ou votação. Funciona muito bem quando existe um verificador barato e o modelo já acerta com probabilidade razoável em uma tentativa.
- **Escala Sequencial (*Long CoT* / Revisão Iterativa):** o modelo usa uma trajetória longa para planejar, testar hipóteses, identificar contradições e refazer cálculos antes de emitir a resposta final.

Análises como Snell et al. (2024) mostraram que, com alocação adequada de *Test-Time Compute*, modelos bem menores podem competir com modelos maiores rodando em resposta direta — permitindo equilibrar custo fixo de treino contra "orçamento de pensamento" por pergunta.`,
            callout: {
              type: 'tip',
              title: 'Quando escolher Paralelo vs. Sequencial?',
              content:
                'Quando há um verificador objetivo barato na inferência (como executar \`pytest\` em código gerado), gerar $K$ candidatos em paralelo (*Best-of-K*) é muito eficaz. Sem verificador externo, cadeias sequenciais treinadas para autoverificação se destacam.',
            },
          },
          {
            title: 'RLVR e GRPO (Group Relative Policy Optimization)',
            body: `O **RLVR** (*Reinforcement Learning with Verifiable Rewards*) treina modelos de raciocínio usando **verificadores objetivos** (equivalência simbólica em matemática, execução de testes unitários em código, checagem de formato) em vez de um Reward Model subjetivo. Importante: verificadores objetivos **reduzem muito, mas não eliminam**, o *Reward Hacking* — em programação, por exemplo, um modelo pode tentar modificar os arquivos de teste, devolver respostas fixas (*hardcode*) para casos visíveis ou explorar falhas no parser de resposta, exigindo testes ocultos e execução isolada (*sandboxing*).

Para otimizar a política sem carregar uma rede Crítica $V_\\psi$ do tamanho do LLM (como no PPO das Lições 9.2 e 9.3), Shao et al. (2024, *DeepSeekMath*) propuseram o **GRPO** (*Group Relative Policy Optimization*), popularizado pelo **DeepSeek-R1** (2025):

1. Para cada prompt $q$, amostramos um **grupo** de $G$ respostas completas $\\{o_1, \\dots, o_G\\}$ com a política antiga $\\pi_{\\text{old}}$.
2. O verificador atribui uma recompensa $r_i$ a cada trajetória (ex.: $1$ se correta, $0$ se errada).
3. A **vantagem relativa** de cada resposta no grupo é padronizada (*z-score*) e aplicada a todos os tokens daquela trajetória:

$$\\hat{A}_i = \\frac{r_i - \\text{mean}(\\{r_1, \\dots, r_G\\})}{\\text{std}(\\{r_1, \\dots, r_G\\}) + \\epsilon}$$

4. Diferentemente de uma razão única pela sequência inteira, a razão de amostragem por importância no GRPO é calculada **por token**, $\\rho_{i,t}(\\theta) = \\frac{\\pi_\\theta(o_{i,t} \\mid q, o_{i,<t})}{\\pi_{\\text{old}}(o_{i,t} \\mid q, o_{i,<t})}$, com recorte estilo PPO e penalidade KL em relação a $\\pi_{\\text{ref}}$.

Vale um reparo científico importante sobre o chamado **"Momento Aha"** relatado no DeepSeek-R1-Zero: a afirmação de que o RL *descobriu espontaneamente do zero* comportamentos de autorreflexão e checagem foi contestada por análises posteriores. **Liu et al. (2025)** (*Understanding R1-Zero-Like Training: A Critical Perspective*) mostraram que padrões de autoverificação já aparecem no modelo base pré-treinado e são **amplificados** (não inventados do nada) pelo RL — além de identificar dois vieses distintos na formulação padrão do GRPO: a normalização por comprimento $1/|o_i|$ causa viés de alongamento em respostas erradas (pois dilui a penalidade negativa quando $|o_i|$ é grande), enquanto a divisão por $\\text{std}(r)$ dá peso excessivo a perguntas muito fáceis ou muito difíceis (onde o desvio-padrão das recompensas é pequeno), ambos corrigidos na variante *Dr. GRPO*.`,
            callout: {
              type: 'math',
              title: 'Caso degenerado do GRPO: grupo homogêneo',
              content:
                'Se todas as $G$ amostras acertam ($r = [1, \\dots, 1]$) ou todas erram ($r = [0, \\dots, 0]$), então $r_i - \\mu_r = 0 \\implies \\hat{A}_i = 0$ (sinal nulo). Por isso pipelines recentes filtram dinamicamente prompts fora da faixa intermediária de dificuldade do modelo.',
            },
          },
          {
            title: 'Destilação de Raciocínio: Levando o Sistema 2 Para Modelos Menores',
            body: `Treinar modelos gigantes com RLVR em larga escala consome milhares de horas de GPU. Como levar a capacidade de raciocínio para modelos compactos de 7B, 14B ou 32B que rodam barato em produção? A resposta é a **Destilação (*Knowledge Distillation*)**.

Na forma clássica (Hinton et al., 2015), um modelo **aluno** menor aprende a imitar as probabilidades suaves (*soft logits*) de um **professor** maior. No contexto de modelos de raciocínio (como os modelos destilados da família DeepSeek-R1), pratica-se sobretudo a **destilação em nível de sequência (SFT sobre traços)**:
1. O professor grande (já treinado com RLVR) gera centenas de milhares de soluções completas contendo toda a cadeia de pensamento \`<think>...</think>\` seguida da resposta final.
2. Filtros de qualidade e verificadores mantêm apenas trajetórias corretas, claras e bem estruturadas.
3. Um modelo denso menor recebe **SFT** padrão sobre esses traços filtrados.

Um resultado marcante do relatório do DeepSeek-R1 (2025) foi mostrar que, em um modelo base de 32B (Qwen-32B), **destilar os traços de raciocínio de um professor grande superou aplicar RL puro diretamente no mesmo modelo base** em benchmarks como AIME e MATH. Em resumo: o RL em grande escala descobre e refina estratégias complexas de decomposição, enquanto a destilação transfere essas estratégias para modelos enxutos por uma fração do custo.`,
            callout: {
              type: 'tip',
              title: 'Destilação + RL leve em modelos compactos',
              content:
                'Embora a destilação sozinha dê o maior salto inicial em modelos de 7B–32B, aplicar uma rodada posterior curta de RLVR (GRPO) sobre o modelo já destilado costuma extrair ganhos adicionais em precisão e concisão.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Vantagem Relativa em Grupo e Objetivo GRPO Por Token',
          formulaLatex:
            '\\hat{A}_i = \\frac{r_i - \\mu_r}{\\sigma_r + \\epsilon}, \\qquad \\mathcal{J}_{\\text{GRPO}}(\\theta) = \\mathbb{E}\\!\\left[ \\frac{1}{G} \\sum_{i=1}^{G} \\frac{1}{|o_i|} \\sum_{t=1}^{|o_i|} \\Big( \\min\\!\\big(\\rho_{i,t} \\hat{A}_i, \\; \\text{clip}(\\rho_{i,t}, 1-\\varepsilon, 1+\\varepsilon)\\hat{A}_i\\big) - \\beta \\, \\mathbb{D}_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}}) \\Big) \\right]',
          explanation:
            'O GRPO dispensa a rede Crítica padronizando as recompensas dentro de um grupo de $G$ trajetórias do mesmo prompt. A mesma vantagem $\\hat{A}_i$ é atribuída a todos os tokens $t = 1, \\dots, |o_i|$ da resposta $o_i$, enquanto a razão de política $\\rho_{i,t}$ e o recorte PPO operam **token a token** para manter a estabilidade numérica em respostas longas.',
          symbolGlossary: [
            {
              symbol: 'G',
              meaning: 'Tamanho do grupo de respostas amostradas para o mesmo prompt',
              intuition: 'Quanto maior $G$, menor a variância da linha de base empírica $\\mu_r$.',
            },
            {
              symbol: '\\hat{A}_i',
              meaning: 'Vantagem padronizada da $i$-ésima trajetória no grupo',
              intuition: 'Positiva para trajetórias acima da média do grupo; negativa para piores.',
            },
            {
              symbol: '\\rho_{i,t} = \\frac{\\pi_\\theta(o_{i,t} \\mid q, o_{i,<t})}{\\pi_{\\text{old}}(o_{i,t} \\mid q, o_{i,<t})}',
              meaning: 'Razão de amostragem por importância **por token**',
              intuition: 'Mede quanto a nova política alterou a probabilidade do token $t$ frente à política que gerou a amostra.',
            },
            {
              symbol: '\\varepsilon',
              meaning: 'Largura da janela de recorte (*clipping*, ex.: $0{,}2$)',
              intuition: 'Limita o tamanho da mudança em cada token para evitar colapso de treino.',
            },
          ],
          workedExample: {
            title: 'Cálculo de um passo GRPO (em um token t) com G = 4 rollouts e ε = 0,2',
            steps: [
              'Para um problema de matemática, geramos $G = 4$ soluções cujos verificadores devolvem recompensas binárias $r = [1, \\; 0, \\; 1, \\; 0]$ (duas corretas e duas incorretas).',
              'Passo 1 — Estatísticas do grupo: média $\\mu_r = \\frac{1+0+1+0}{4} = 0{,}5$ e desvio-padrão $\\sigma_r = \\sqrt{\\frac{0{,}25 + 0{,}25 + 0{,}25 + 0{,}25}{4}} = 0{,}5$.',
              'Passo 2 — Vantagens relativas $\\hat{A}_i = (r_i - 0{,}5) / 0{,}5$: obtemos $\\hat{A} = [+1{,}0, \\; -1{,}0, \\; +1{,}0, \\; -1{,}0]$.',
              'Passo 3 — Considere as razões **no token $t$** das 4 trajetórias: $\\rho_{\\cdot,t} = [1{,}10, \\; 0{,}90, \\; 1{,}35, \\; 0{,}70]$ com recorte $[1 - \\varepsilon, 1 + \\varepsilon] = [0{,}80, \\; 1{,}20]$:',
              'Trajetória 1 ($\\hat{A}_1 = +1, \\rho_{1,t} = 1{,}10$): dentro da faixa $\\implies +1{,}10$. Trajetória 2 ($\\hat{A}_2 = -1, \\rho_{2,t} = 0{,}90$): dentro da faixa $\\implies -0{,}90$.',
              'Trajetória 3 ($\\hat{A}_3 = +1, \\rho_{3,t} = 1{,}35$): $\\min(1{,}35, \\; 1{,}20) = +1{,}20$ (recortada para impedir subida excessiva). Trajetória 4 ($\\hat{A}_4 = -1, \\rho_{4,t} = 0{,}70$): $\\rho_{4,t} \\hat{A}_4 = -0{,}70$ vs. recortado $0{,}80(-1) = -0{,}80 \\implies \\min(-0{,}70, -0{,}80) = -0{,}80$ (corta o gradiente para não derrubar demais a probabilidade).',
              'Passo 4 — Média do surrogate nesse token: $\\frac{1{,}10 - 0{,}90 + 1{,}20 - 0{,}80}{4} = 0{,}1500$ (subtraindo $-\\beta \\cdot \\text{KL}$ obtemos o objetivo final; o GRPO faz essa média sobre todos os tokens $t = 1, \\dots, |o_i|$ de cada trajetória).',
            ],
            conclusion:
              'Sem rede Crítica auxiliar, o GRPO reforçou os tokens das soluções corretas, penalizou os das erradas e travou o gradiente nos dois casos ($3$ e $4$) que tentaram sair da faixa $[0{,}8, 1{,}2]$.',
          },
        },
        codeExample: {
          title: 'Objetivo GRPO (Por Token) e Simulação de Test-Time Compute (Self-Consistency com Desempate Justo vs. Best-of-K)',
          language: 'python',
          description:
            'Calcula vantagens de grupo e surrogate clipped do GRPO por token, e simula com desempate aleatório justo como aumentar o orçamento K eleva a acurácia de ~45% para ~88% via Self-Consistency e até ~100% com verificador Best-of-K.',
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
            myth: 'O texto do Chain-of-Thought sempre descreve fielmente o processo causal interno usado pela rede.',
            reality:
              'Modelos podem produzir *unfaithful CoT* — racionalizações escritas *a posteriori* que parecem convincentes mas ocultam atalhos do prompt. Em tarefas críticas, validar passos com ferramentas externas (Python/compilador) é essencial.',
          },
          {
            myth: 'Usar verificadores objetivos no RLVR elimina completamente qualquer possibilidade de Reward Hacking.',
            reality:
              'Verificadores reduzem bastante o problema em comparação a juízes neurais, mas não o eliminam: agentes de código podem trapacear alterando testes, devolvendo respostas decoradas para casos públicos ou explorando brechas de formatação.',
          },
          {
            myth: 'Treinar um modelo compacto com RL puro do zero sempre vence destilar traços de raciocínio de um professor grande.',
            reality:
              'Experimentos como os do DeepSeek-R1 (2025) mostraram o oposto: **destilar** cadeias de pensamento verificadas de um modelo grande via SFT produziu ganhos bem maiores em benchmarks como AIME do que aplicar RLVR puro direto no mesmo modelo base de 32B (Qwen-32B).',
          },
        ],
        miniQuiz: [
          {
            question: 'Como o algoritmo **GRPO** economiza quase metade da memória de treinamento de RL frente ao PPO padrão?',
            options: [
              'Dispensa a rede Crítica ($V_\\psi$) usando a média e o desvio-padrão de $G$ amostras do mesmo prompt.',
              'Congela todas as camadas de atenção do modelo e treina apenas a projeção final de vocabulário.',
              'Substitui o recorte de razão de política $\\rho_{i,t}$ por uma única atualização supervisionada sem KL.',
              'Amostra somente $G = 1$ resposta por prompt, eliminando a necessidade de armazenar trajetórias.',
            ],
            correctIndex: 0,
            explanation:
              'No PPO, a rede Crítica $V_\\psi$ costuma ter o mesmo porte do LLM principal. O GRPO substitui essa rede inteira pela padronização relativa das recompensas dentro de um grupo de $G$ rollouts.',
          },
          {
            question:
              'O que ocorre com as vantagens $\\hat{A}_i$ no GRPO se todas as $G = 8$ soluções amostradas para um prompt muito fácil acertarem ($r_i = 1$)?',
            options: [
              'Todas recebem $\\hat{A}_i = +1$, reforçando ainda mais o formato da resposta correta no modelo.',
              'Todas recebem $\\hat{A}_i = 0$ (pois $r_i - \\mu_r = 0$), não produzindo sinal de vantagem naquele prompt.',
              'A função objetivo diverge para infinito por causa da divisão por desvio-padrão nulo no denominador.',
              'O algoritmo eleva a temperatura de amostragem automaticamente até surgir pelo menos uma resposta errada.',
            ],
            correctIndex: 1,
            explanation:
              'Quando todas as recompensas do grupo são iguais, $r_i - \\mu_r = 0$ (e o $+\\epsilon$ evita divisão por zero). Sem contraste entre acertos e erros, o gradiente da vantagem é nulo.',
          },
          {
            question: 'Por que gerar tokens intermediários (Chain-of-Thought) aumenta o poder computacional efetivo de um Transformer?',
            options: [
              'Porque cada token extra de pensamento aumenta temporariamente o número de parâmetros $N$ da rede.',
              'Porque os tokens de pensamento desativam a máscara causal, permitindo atenção bidirecional total.',
              'Porque os passos intermediários pulam as camadas FFN/SwiGLU e reduzem a atenção para tempo linear.',
              'Porque cada token escrito realimenta a rede, transformando profundidade fixa $L$ em computação sequencial.',
            ],
            correctIndex: 3,
            explanation:
              'Um único forward pass tem profundidade serial fixa ($L$ camadas). Realimentar tokens de rascunho permite encadear passos sequenciais proporcionais ao comprimento da cadeia.',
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
