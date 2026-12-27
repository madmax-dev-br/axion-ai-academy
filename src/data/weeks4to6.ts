import type { Week } from '../types/course';

export const weeks4to6: Week[] = [
  // ============================================================================
  // SEMANA 4 — DEEP LEARNING: NEURÔNIOS, MLP & BACKPROPAGATION
  // ============================================================================
  {
    id: 4,
    slug: 'deep-learning-mlp-backprop',
    phase: 'Deep Learning',
    title: 'Deep Learning: Neurônios, MLP & Backpropagation',
    subtitle:
      'De um único neurônio linear a redes profundas treináveis: do paradoxo do XOR ao motor de diferenciação automática construído do zero.',
    estimatedHours: '8–10 horas',
    difficulty: 'Intermediário',
    accent: 'violet',
    mathPrereq: 'Multiplicação de matrizes, derivadas parciais e regra da cadeia (Semanas 1 e 2)',
    learningGoals: [
      'Entender geometricamente por que um único Perceptron falha no XOR e como camadas ocultas + não-linearidades dobram o espaço de entrada.',
      'Interpretar o Teorema da Aproximação Universal e por que profundidade vence largura extrema na prática.',
      'Escolher funções de ativação modernas (ReLU, GELU, SiLU/SwiGLU/GeGLU) e inicializações (Xavier/He) preservando a variância dos sinais.',
      'Construir um motor de diferenciação automática (Autograd / Backpropagation) em grafos computacionais e validá-lo com gradientes numéricos.',
      'Estruturar um pipeline completo em PyTorch com tensores, nn.Module, Dataset/DataLoader, laço de treino e validação, checkpoints, depuração em um lote e early stopping.',
    ],
    recommendedPlaygroundId: 'neural-net',
    pythonLabId: 'lab-w4',
    clusterVmId: 'vm-train-h100',
    lessons: [
      // ------------------------------------------------------------------------
      // AULA 4.1
      // ------------------------------------------------------------------------
      {
        id: 'w4-l1',
        weekId: 4,
        number: '4.1',
        title:
          'Do Perceptron ao MLP e o Teorema da Aproximação Universal (Por que o XOR Mudou Tudo)',
        tagline:
          'Como empilhar transformações lineares com pequenas dobras não-lineares transforma retas rígidas em aproximadores universais de funções.',
        durationMin: 45,
        intuition: {
          hook: 'Em 1969, um único quebra-cabeça de 4 pontos — a porta lógica XOR — congelou o financiamento de redes neurais por mais de uma década. Entender por que o XOR derrotou o Perceptron é entender o coração geométrico de toda rede neural moderna.',
          analogyTitle: 'Dobrar a Folha Antes de Cortar com a Tesoura',
          analogyBody:
            'Imagine quatro adesivos colados nos cantos de uma folha de papel: dois azuis em cantos opostos da diagonal e dois vermelhos na outra diagonal. Seu desafio é separar os azuis dos vermelhos com **um único corte reto de tesoura**. Em uma folha plana, é matematicamente impossível! Um Perceptron é exatamente essa tesoura reta. O que um **MLP (Multi-Layer Perceptron)** faz? Antes de cortar, a camada oculta *dobra e ergue* a folha no espaço, aproximando os cantos iguais e afastando os diferentes. Depois que o papel foi dobrado no formato certo, o único corte reto da camada final separa as duas classes sem esforço.',
          keyTakeaways: [
            'Um neurônio linear só traça um único hiperplano $\\mathbf{w}^\\top \\mathbf{x} + b = 0$; problemas como XOR não são linearmente separáveis.',
            'Empilhar camadas lineares sem ativação não-linear colapsa em uma única matriz ($W_2(W_1\\mathbf{x}) = W_{\\text{eq}}\\mathbf{x}$), não ganhando poder algum.',
            'Cada camada oculta do MLP realiza uma **mudança de coordenadas não-linear** que torna os dados linearmente separáveis na última camada.',
            'O Teorema da Aproximação Universal garante expressividade com 1 camada oculta larga, mas profundidade entrega eficiência exponencial na composição de padrões.',
          ],
        },
        sections: [
          {
            title: 'O Perceptron de Rosenblatt e o Muro do XOR',
            body: `Em 1958, Frank Rosenblatt propôs o **Perceptron**, um modelo inspirado em neurônios biológicos que calcula uma soma ponderada das entradas $\\mathbf{x} \\in \\mathbb{R}^d$, soma um viés (*bias*) $b$ e aplica uma função degrau:

$$\\hat{y} = \\mathbf{1}\\!\\left(\\mathbf{w}^\\top \\mathbf{x} + b \\ge 0\\right)$$

Geometricamente, a equação $\\mathbf{w}^\\top \\mathbf{x} + b = 0$ define um **hiperplano** (uma reta em 2D, um plano em 3D) que corta o espaço em dois semiespaços. Para portas lógicas como \`AND\` e \`OR\`, existe uma reta separando claramente as saídas $0$ das saídas $1$.

Porém, considere a porta **XOR** (OU exclusivo), onde a saída é $1$ apenas quando as entradas diferem:
- $(0, 0) \\to 0$ e $(1, 1) \\to 0$ (uma diagonal)
- $(0, 1) \\to 1$ e $(1, 0) \\to 1$ (a diagonal oposta)

Tente satisfazer simultaneamente as quatro desigualdades lineares $w_1 x_1 + w_2 x_2 + b$: para $(0,0)$ precisamos $b < 0$; para $(0,1)$ e $(1,0)$ precisamos $w_2 + b \\ge 0$ e $w_1 + b \\ge 0$. Somando as duas últimas, obtemos $w_1 + w_2 + 2b \\ge 0$; como $b < 0$, segue obrigatoriamente que $w_1 + w_2 + b > 0$, forçando $(1,1)$ a sair $1$ — contradição pura!

E se apenas empilharmos duas camadas lineares sem ativação? A álgebra linear destrói o plano:

$$W^{(2)}\\!\\left(W^{(1)}\\mathbf{x} + \\mathbf{b}^{(1)}\\right) + \\mathbf{b}^{(2)} = \\underbrace{\\left(W^{(2)} W^{(1)}\\right)}_{W_{\\text{eq}}}\\mathbf{x} + \\underbrace{\\left(W^{(2)}\\mathbf{b}^{(1)} + \\mathbf{b}^{(2)}\\right)}_{\\mathbf{b}_{\\text{eq}}}$$

Sem uma função não-linear entre as matrizes, uma rede de 100 camadas colapsa matematicamente em uma única regressão linear.`,
            callout: {
              type: 'fun',
              title: 'O Primeiro Inverno da IA (1969)',
              content:
                'No famoso livro *Perceptrons*, Marvin Minsky e Seymour Papert provaram rigorosamente que um Perceptron de camada única não resolve XOR nem detecta conectividade em imagens. Embora eles soubessem que redes multicamadas resolviam XOR, faltava um algoritmo prático para treiná-las — e os financiadores cortaram verbas por mais de uma década até a popularização do Backpropagation nos anos 1980.',
            },
          },
          {
            title: 'A Arquitetura MLP: Dobrando o Espaço de Representação',
            body: `Um **Multi-Layer Perceptron (MLP)** — também chamado de rede *Feedforward* densa — intercala projeções afins com funções de ativação não-lineares elemento a elemento $\\phi(\\cdot)$:

$$\\mathbf{h}^{(l)} = \\phi\\!\\left(W^{(l)} \\mathbf{h}^{(l-1)} + \\mathbf{b}^{(l)}\\right), \\qquad l = 1, \\dots, L-1$$

Onde $\\mathbf{h}^{(0)} = \\mathbf{x} \\in \\mathbb{R}^{d_0}$ é o vetor de entrada, $W^{(l)} \\in \\mathbb{R}^{d_l \\times d_{l-1}}$ é a matriz de pesos da camada $l$ e $\\mathbf{b}^{(l)} \\in \\mathbb{R}^{d_l}$ é o vetor de vieses.

O papel da camada oculta é atuar como um **extrator automático de features**:
- No problema do XOR, cada neurônio oculto traça seu próprio corte reto no plano original $(x_1, x_2)$ e "dobra" metade do plano para zero com a função $\\operatorname{ReLU}(z) = \\max(0, z)$.
- No novo espaço de coordenadas $(h_1, h_2)$, os dois pontos de classe $1$, $(0,1)$ e $(1,0)$, são mapeados para o **mesmo ponto** $(1, 0)$, enquanto $(0,0) \\mapsto (0,0)$ e $(1,1) \\mapsto (2,1)$.
- Agora todos os pontos da classe $0$ ficam em uma linha e o ponto da classe $1$ fica fora dela — uma única camada linear final resolve o XOR com erro exatamente zero!

Essa mesma geometria escala para milhões de neurônios: cada camada de um Transformer ou de uma rede de visão contém blocos MLP que dobram o espaço de representações repetidamente até que a tarefa final vire uma separação linear simples.`,
            callout: {
              type: 'math',
              title: 'Contagem de Parâmetros de uma Camada Densa',
              content:
                'Uma camada linear que mapeia $d_{\\text{in}}$ para $d_{\\text{out}}$ neurônios possui $d_{\\text{out}} \\cdot d_{\\text{in}}$ pesos na matriz $W$ e $d_{\\text{out}}$ vieses em $\\mathbf{b}$, totalizando $d_{\\text{out}}(d_{\\text{in}} + 1)$ parâmetros. Em LLMs modernos, os blocos MLP (FFN) respondem por cerca de **dois terços** de todos os parâmetros do modelo!',
            },
          },
          {
            title: 'O Teorema da Aproximação Universal: Largura vs. Profundidade',
            body: `O **Teorema da Aproximação Universal** nasceu em etapas: George Cybenko (1989) provou o resultado para funções de ativação sigmoidais, Kurt Hornik (1991) o estendeu a ativações contínuas, limitadas e não constantes, e **Moshe Leshno, Vladimir Lin, Allan Pinkus e Shimon Schocken (1993)** estabeleceram a caracterização geral necessária e suficiente — a rede é aproximadora universal se, e somente se, a ativação for **não polinomial** (o que inclui a ReLU). Informalmente:

> Qualquer função contínua $f: [0,1]^d \\to \\mathbb{R}$ pode ser aproximada com erro máximo $\\varepsilon > 0$ arbitrariamente pequeno por um MLP com **apenas uma camada oculta** e ativação não polinomial, desde que o número de neurônios $M$ seja grande o suficiente:
> $$\\sup_{\\mathbf{x} \\in [0,1]^d} \\left| f(\\mathbf{x}) - \\sum_{i=1}^{M} v_i \\, \\phi(\\mathbf{w}_i^\\top \\mathbf{x} + b_i) \\right| < \\varepsilon$$

Se uma única camada oculta já é "universal", por que construímos redes **profundas** (*Deep Learning*) em vez de redes rasas e gigantes?
- **Eficiência exponencial de composição:** Uma rede ReLU rasa com $M$ neurônios divide o espaço em um número polinomial de regiões lineares em $M$ (para $d$ fixo). Já **Montúfar et al. (2014)** provaram um **limite inferior** para o número máximo de regiões lineares de uma rede ReLU profunda com $L$ camadas ocultas de largura $M \\ge d$: ele cresce pelo menos como $\\Omega\\!\\left((M/d)^{d(L-1)}\\right)$ — um crescimento **exponencial na profundidade**!
- **Hierarquia natural do mundo real:** Imagens são compostas de bordas $\\to$ texturas $\\to$ partes $\\to$ objetos; linguagem é composta de tokens $\\to$ sintagmas $\\to$ cláusulas $\\to$ argumentos. Camadas profundas refletem essa estrutura composicional.
- **Generalização:** Memorizar cada região com um neurônio dedicado em uma camada rasa exige dados astronômicos; reutilizar features intermediárias em camadas profundas generaliza muito melhor.`,
            callout: {
              type: 'warning',
              title: 'Existência Não Garante Aprendizado!',
              content:
                'O Teorema da Aproximação Universal é um teorema de **existência**, não de otimização nem de generalização. Ele afirma que *existem* pesos capazes de aproximar $f$, mas não garante que o SGD encontrará esses pesos nem que a rede acertará dados fora do treino.',
            },
          },
        ],
        mathDeepDive: {
          title: 'MLP de 2 Camadas com Ativação ReLU',
          formulaLatex:
            '\\mathbf{h} = \\operatorname{ReLU}\\!\\left(W^{(1)}\\mathbf{x} + \\mathbf{b}^{(1)}\\right), \\qquad \\hat{y} = \\mathbf{w}^{(2)\\top}\\mathbf{h} + b^{(2)}',
          explanation:
            'A primeira camada aplica uma transformação afim seguida da dobra não-linear $\\operatorname{ReLU}(z) = \\max(0, z)$, projetando a entrada $\\mathbf{x}$ em um novo espaço de coordenadas $\\mathbf{h}$. A segunda camada combina linearmente essas novas coordenadas para produzir a saída $\\hat{y}$.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{x} \\in \\mathbb{R}^{d}',
              meaning: 'Vetor de entrada com $d$ atributos',
              intuition: 'Os dados crus que entram na rede (ex.: os 2 bits do XOR).',
            },
            {
              symbol: 'W^{(1)} \\in \\mathbb{R}^{m \\times d}',
              meaning: 'Matriz de pesos da camada oculta',
              intuition: 'Cada linha é um neurônio detector que define uma direção e um corte no espaço.',
            },
            {
              symbol: '\\mathbf{b}^{(1)} \\in \\mathbb{R}^{m}',
              meaning: 'Vetor de vieses (bias) da camada oculta',
              intuition: 'Desloca o limiar onde cada neurônio começa a disparar.',
            },
            {
              symbol: '\\operatorname{ReLU}(z)',
              meaning: 'Unidade Linear Retificada, $\\max(0, z)$',
              intuition: 'Dobra valores negativos para zero e deixa positivos passarem intactos.',
            },
            {
              symbol: '\\mathbf{h} \\in \\mathbb{R}^{m}',
              meaning: 'Vetor de ativações da camada oculta',
              intuition: 'As novas coordenadas "dobradas" da entrada após a primeira camada.',
            },
            {
              symbol: '\\mathbf{w}^{(2)}, b^{(2)}',
              meaning: 'Pesos e viés da camada de saída',
              intuition: 'A "tesoura reta" final que combina as features ocultas em uma previsão.',
            },
          ],
          workedExample: {
            title: 'Resolvendo o XOR Exatamente na Mão (Construção de Goodfellow)',
            steps: [
              'Defina os parâmetros exatos do MLP com $m = 2$ neurônios ocultos: $W^{(1)} = \\begin{bmatrix} 1 & 1 \\\\ 1 & 1 \\end{bmatrix}$, $\\mathbf{b}^{(1)} = \\begin{bmatrix} 0 \\\\ -1 \\end{bmatrix}$, $\\mathbf{w}^{(2)} = \\begin{bmatrix} 1 \\\\ -2 \\end{bmatrix}$ e $b^{(2)} = 0$.',
              'Para $\\mathbf{x} = [0, 0]^\\top$: pré-ativação $\\mathbf{z} = [0, -1]^\\top \\implies \\mathbf{h} = \\operatorname{ReLU}(\\mathbf{z}) = [0, 0]^\\top \\implies \\hat{y} = 1(0) - 2(0) = 0$.',
              'Para $\\mathbf{x} = [0, 1]^\\top$: $\\mathbf{z} = [1, 0]^\\top \\implies \\mathbf{h} = [1, 0]^\\top \\implies \\hat{y} = 1(1) - 2(0) = 1$.',
              'Para $\\mathbf{x} = [1, 0]^\\top$: $\\mathbf{z} = [1, 0]^\\top \\implies \\mathbf{h} = [1, 0]^\\top \\implies \\hat{y} = 1(1) - 2(0) = 1$.',
              'Para $\\mathbf{x} = [1, 1]^\\top$: $\\mathbf{z} = [2, 1]^\\top \\implies \\mathbf{h} = [2, 1]^\\top \\implies \\hat{y} = 1(2) - 2(1) = 0$.',
            ],
            conclusion:
              'Com apenas 2 neurônios ReLU, o segundo neurônio $h_2$ só acorda quando $x_1 + x_2 > 1$ (no ponto $(1,1)$) e aplica uma penalidade $-2$ que puxa a saída de volta para $0$, resolvendo o XOR com erro exatamente $0.0000$.',
          },
        },
        codeExample: {
          title: 'Perceptron vs. MLP Resolvendo XOR do Zero em NumPy',
          language: 'python',
          description:
            'Mostramos um Perceptron de camada única falhando no XOR, verificamos a solução analítica ReLU e treinamos um MLP de 2 camadas com gradiente descendente puro em NumPy.',
          code: `import numpy as np

X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
y = np.array([[0.0], [1.0], [1.0], [0.0]])

# 1) Perceptron de camada única (Rosenblatt) tentando separar XOR
w_p = np.zeros(2)
b_p = 0.0
for _ in range(20):
    for xi, yi in zip(X, y.ravel()):
        pred = 1.0 if (np.dot(w_p, xi) + b_p) >= 0.0 else 0.0
        err = yi - pred
        w_p += 0.1 * err * xi
        b_p += 0.1 * err
preds_p = [1 if (np.dot(w_p, xi) + b_p) >= 0.0 else 0 for xi in X]
acc_p = np.mean(np.array(preds_p) == y.ravel())
print(f"Perceptron (20 épocas) -> previsões: {preds_p} | acurácia: {acc_p*100:.0f}%")

# 2) Solução analítica exata com MLP ReLU (Goodfellow)
W1_exact = np.array([[1.0, 1.0], [1.0, 1.0]])
b1_exact = np.array([0.0, -1.0])
W2_exact = np.array([[1.0], [-2.0]])
h_exact = np.maximum(0.0, X @ W1_exact.T + b1_exact)
y_exact = h_exact @ W2_exact
print("Solução analítica ReLU ->", y_exact.ravel().tolist())

# 3) Treinamento de um MLP (2 -> 4 -> 1) com tanh + sigmoid
rng = np.random.default_rng(42)
W1 = rng.normal(0, 1.0, size=(2, 4))
b1 = np.zeros((1, 4))
W2 = rng.normal(0, 1.0, size=(4, 1))
b2 = np.zeros((1, 1))

sigmoid = lambda z: 1.0 / (1.0 + np.exp(-z))
lr = 0.5

for epoch in range(1, 1001):
    # Forward
    z1 = X @ W1 + b1
    a1 = np.tanh(z1)
    z2 = a1 @ W2 + b2
    y_hat = sigmoid(z2)

    # Entropia cruzada binária
    loss = -np.mean(y * np.log(y_hat + 1e-8) + (1 - y) * np.log(1 - y_hat + 1e-8))

    # Backward
    dz2 = (y_hat - y) / len(X)
    dW2 = a1.T @ dz2
    db2 = np.sum(dz2, axis=0, keepdims=True)
    da1 = dz2 @ W2.T
    dz1 = da1 * (1.0 - a1 ** 2)
    dW1 = X.T @ dz1
    db1 = np.sum(dz1, axis=0, keepdims=True)

    W1 -= lr * dW1
    b1 -= lr * db1
    W2 -= lr * dW2
    b2 -= lr * db2

    if epoch in (1, 200, 1000):
        print(f"Época {epoch:4d} | Loss: {loss:.4f}")

print("Previsões finais MLP:", np.round(y_hat.ravel(), 4).tolist())`,
          expectedOutput: `Perceptron (20 épocas) -> previsões: [1, 1, 0, 0] | acurácia: 50%
Solução analítica ReLU -> [0.0, 1.0, 1.0, 0.0]
Época    1 | Loss: 0.8299
Época  200 | Loss: 0.1067
Época 1000 | Loss: 0.0055
Previsões finais MLP: [0.001, 0.9923, 0.9948, 0.0082]`,
        },
        commonPitfalls: [
          {
            myth: 'Empilhar várias camadas lineares sem função de ativação já cria uma rede profunda mais poderosa.',
            reality:
              'O produto de matrizes lineares $W_L \\cdots W_2 W_1$ é sempre uma única matriz equivalente $W_{\\text{eq}}$. Sem não-linearidades (ReLU, GELU, tanh), uma rede de 50 camadas tem exatamente a mesma capacidade de uma regressão linear simples.',
          },
          {
            myth: 'Como o Teorema da Aproximação Universal garante que 1 camada oculta aproxima qualquer função, camadas extras são exagero.',
            reality:
              'Uma camada rasa pode precisar de um número exponencialmente maior de neurônios para representar funções hierárquicas e memoriza mal em alta dimensão. Profundidade oferece fatoração composicional muito mais eficiente em parâmetros e dados.',
          },
          {
            myth: 'Cada neurônio oculto em um MLP sempre corresponde a um conceito humano limpo e isolado.',
            reality:
              'Redes neurais usam **representações distribuídas** (e frequentemente *superposição*): conceitos são codificados por combinações de múltiplos neurônios, e um mesmo neurônio pode participar de vários padrões diferentes.',
          },
        ],
        miniQuiz: [
          {
            question:
              'O que acontece se você remover todas as funções de ativação de um MLP de 5 camadas mantendo apenas transformações afins $W^{(l)}\\mathbf{h} + \\mathbf{b}^{(l)}$?',
            options: [
              'Ele colapsa em uma única transformação afim equivalente e não separa o XOR.',
              'Ele separa o XOR desde que cada camada use inicialização aleatória independente e vieses distintos.',
              'Ele ganha estabilidade numérica e vira aproximador universal de funções contínuas em domínios compactos.',
              'Ele passa a criar regiões lineares exponenciais em profundidade, mas exige taxa de aprendizado menor.',
            ],
            correctIndex: 0,
            explanation:
              'A composição de funções afins é sempre afim: $W^{(5)}\\cdots W^{(1)}\\mathbf{x} + \\mathbf{b}_{\\text{eq}}$. Portanto, a fronteira de decisão continua sendo um único hiperplano linear, incapaz de separar o XOR.',
          },
          {
            question:
              'No exemplo resolvido de Goodfellow para o XOR com ReLU, como os 2 neurônios ocultos tornam o problema linearmente separável?',
            options: [
              'Projetando os 4 pontos em um espaço de dimensão maior para que cada ponto ocupe um quadrante isolado.',
              'Aplicando normalização L2 sobre as entradas para transformar o quadrado unitário em um círculo separável.',
              'Mapeando $(0,1)$ e $(1,0)$ para $[1,0]^\\top$ e $(1,1)$ para $[2,1]^\\top$, separáveis por uma reta.',
              'Usando pesos negativos na primeira camada para inverter os sinais das duas entradas antes da soma linear.',
            ],
            correctIndex: 2,
            explanation:
              'A dobra da ReLU colapsa os dois exemplos da classe $1$ em $[1,0]^\\top$ e ativa o segundo neurônio só em $(1,1) \\mapsto [2,1]^\\top$, deixando os pontos da classe $0$ na reta $h_1 - 2h_2 = 0$ e $[1,0]^\\top$ fora dela, separáveis por uma reta (como $h_1 - 2h_2 = 0{,}5$).',
          },
          {
            question:
              'Qual é a limitação prática mais importante do Teorema da Aproximação Universal para redes de 1 única camada oculta?',
            options: [
              'Ele vale apenas para ativações suaves e limitadas como Sigmoid e tanh, excluindo a função ReLU.',
              'Ele exige que as entradas estejam discretizadas em valores binários e impede problemas de regressão contínua.',
              'Ele só se aplica a funções lineares por partes com no máximo uma variável escalar de saída.',
              'Ele não limita a largura necessária nem garante que o SGD encontre pesos que generalizem bem.',
            ],
            correctIndex: 3,
            explanation:
              'O teorema prova existência matemática em domínios compactos (para qualquer ativação não polinomial, por Leshno et al., 1993), mas não garante largura polinomial, facilidade de otimização via gradiente descendente nem boa generalização fora do treino.',
          },
        ],
        references: [
          {
            title: 'Deep Learning — Cap. 6: Deep Feedforward Networks (Goodfellow, Bengio & Courville)',
            url: 'https://www.deeplearningbook.org/contents/mlp.html',
            kind: 'livro',
          },
          {
            title: 'Multilayer Feedforward Networks with a Nonpolynomial Activation Function Can Approximate Any Function (Leshno et al., 1993)',
            url: 'https://doi.org/10.1016/S0893-6080(05)80131-5',
            kind: 'paper',
          },
          {
            title: 'On the Number of Linear Regions of Deep Neural Networks (Montúfar et al., 2014)',
            url: 'https://arxiv.org/abs/1402.1869',
            kind: 'paper',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 4.2
      // ------------------------------------------------------------------------
      {
        id: 'w4-l2',
        weekId: 4,
        number: '4.2',
        title: 'Funções de Ativação (ReLU, GELU, SiLU/SwiGLU) e Inicialização Xavier & He',
        tagline:
          'Por que a Sigmoid matava redes profundas, como SwiGLU domina os LLMs modernos e a matemática da preservação de variância.',
        durationMin: 45,
        intuition: {
          hook: 'Você pode montar a melhor arquitetura do mundo, mas se errar a função de ativação ou a escala inicial dos pesos por um fator de apenas 2x, o sinal morre ou vira NaN antes mesmo do primeiro passo de treino terminar.',
          analogyTitle: 'O Telefone Sem Fio com 50 Amplificadores em Série',
          analogyBody:
            'Imagine uma fila de 50 pessoas passando uma mensagem de voz, cada uma segurando um amplificador de microfone. Se cada amplificador reduzir o volume para $80\\%$ ($0.8$), depois de 50 pessoas o som caiu para $0.8^{50} \\approx 0.000014$ — silêncio absoluto (**vanishing**). Se cada um aumentar para $120\\%$ ($1.2$), o volume explode para $1.2^{50} \\approx 9100$ — microfonia ensurdecedora (**exploding**). A **função de ativação** é o comportamento do microfone (se satura nas pontas, achata as nuances da voz), e a **inicialização Xavier / He** é o técnico de som calibrando o ganho exato de cada estágio para que o volume saia igual ao que entrou ($1.0$) do início ao fim!',
          keyTakeaways: [
            'Sigmoid tem derivada máxima $0.25$; em 20 camadas isso encolhe gradientes em até $0.25^{20} \\approx 10^{-12}$, paralisando o aprendizado.',
            'ReLU ($\\max(0, x)$) destravou o Deep Learning mantendo gradiente $1$ no lado positivo, mas sofre com *Dying ReLU* quando pré-ativações ficam permanentemente negativas.',
            'LLMs modernos preferem ativações suaves e portadas como **GELU**, **SiLU (Swish)** e **SwiGLU**, que combinam suavidade na origem com filtragem multiplicativa.',
            'A inicialização de **Xavier** preserva variância em ativações lineares/tanh, enquanto **He (Kaiming)** dobra a variância ($2/n_{\\text{in}}$) para compensar a metade zerada pela ReLU.',
          ],
        },
        sections: [
          {
            title: 'Da Saturação da Sigmoid/Tanh à Revolução da ReLU',
            body: `Nas primeiras décadas de redes neurais, a ativação padrão era a **Sigmoid** $\\sigma(x) = \\frac{1}{1+e^{-x}}$ ou a tangente hiperbólica $\\tanh(x)$. Ambas têm um defeito fatal em redes profundas: **saturação**.
- Para $|x|$ grande, as curvas ficam quase horizontais, então a derivada cai para perto de zero.
- Mesmo no seu melhor ponto ($x = 0$), a derivada da Sigmoid vale apenas $\\sigma'(0) = 0.25$. Multiplicando $0.25$ ao longo de $L = 20$ camadas na regra da cadeia, o gradiente encolhe por um fator de $0.25^{20} \\approx 9.1 \\times 10^{-13}$!
- Além disso, saídas da Sigmoid são sempre positivas, criando atualizações em "zigue-zague" nos pesos.

A **ReLU** (*Rectified Linear Unit*), popularizada pela AlexNet (2012), trocou exponenciais caras por uma operação trivial:

$$\\operatorname{ReLU}(x) = \\max(0, x), \\qquad \\operatorname{ReLU}'(x) = \\begin{cases} 1, & x > 0 \\\\ 0, & x < 0 \\end{cases}$$

Sem saturação no lado positivo, o gradiente flui intacto ($\\times 1$) por dezenas de camadas e o custo computacional é mínimo. O único risco é o fenômeno **Dying ReLU**: se uma taxa de aprendizado alta empurrar o viés de um neurônio para um valor muito negativo, ele passa a receber $x < 0$ em todos os exemplos, produz gradiente $0$ e nunca mais revive. Variantes como **LeakyReLU** ($\\max(\\alpha x, x)$ com $\\alpha = 0.01$) resolvem isso deixando um pequeno vazamento negativo.`,
            callout: {
              type: 'warning',
              title: 'Regra de Ouro: Nunca Inicialize Pesos com Zero!',
              content:
                'Se você inicializar toda matriz $W$ com $0$, todos os neurônios de uma camada calculam exatamente a mesma ativação, recebem exatamente o mesmo gradiente e evoluem como clones idênticos para sempre (**falha de quebra de simetria**). Vieses $\\mathbf{b}$ podem começar em zero, mas pesos $W$ precisam de aleatoriedade bem calibrada!',
            },
          },
          {
            title: 'Ativações Modernas de LLMs: GELU, SiLU e SwiGLU',
            body: `Enquanto ReLU tem uma quina brusca em $x = 0$, modelos modernos como BERT, GPT, ViT, LLaMA e Qwen migraram para ativações suaves e não-monótonas que melhoram a paisagem de otimização:

- **GELU** (*Gaussian Error Linear Unit* — GPT-2/3, BERT, ViT): multiplica $x$ pela probabilidade de uma variável normal padrão ser menor que $x$, como um dropout suave dependente da magnitude:
$$\\operatorname{GELU}(x) = x \\cdot \\Phi(x) \\approx 0.5 x \\left(1 + \\tanh\\!\\left(\\sqrt{\\frac{2}{\\pi}}(x + 0.044715 x^3)\\right)\\right)$$

- **SiLU / Swish** ($x \\cdot \\sigma(x)$): derivada suave em toda a reta, com uma leve concavidade negativa próxima de $x \\approx -1.28$ que age como regularização implícita.

- **SwiGLU e GeGLU** (*Gated Linear Units* — Shazeer, 2020): em vez de uma única projeção no bloco MLP, usam duas matrizes paralelas onde uma atua como **portão multiplicativo** (*gate*) sobre a outra. O **SwiGLU** (usado em PaLM, LLaMA 1/2/3, Mistral e Qwen) aplica SiLU no portão, enquanto o **GeGLU** (usado na família **Gemma**) aplica GELU no portão:
$$\\operatorname{SwiGLU}(\\mathbf{x}) = \\left(\\operatorname{SiLU}(\\mathbf{x} W_{\\text{gate}}) \\odot \\mathbf{x} W_{\\text{up}}\\right) W_{\\text{down}}$$

Como variantes GLU usam 3 matrizes em vez de 2, os LLMs reduzem a dimensão oculta de $4d$ para $\\frac{8}{3}d$ (arredondado para múltiplo de 64 ou 256 na GPU) para manter o mesmo orçamento de parâmetros e FLOPs. Nos experimentos controlados de **Shazeer (2020)**, SwiGLU e GeGLU obtiveram menor perda de validação e ganhos consistentes em diversas tarefas de linguagem frente a ReLU e GELU padrão.`,
            callout: {
              type: 'tip',
              title: 'Guia Rápido de Escolha na Prática',
              content:
                'Para protótipos rápidos e CNNs clássicas, **ReLU** ainda é excelente. Para Vision Transformers e modelos estilo GPT clássico, use **GELU**. Para LLMs modernos treinados em larga escala, **SwiGLU** (ou GeGLU) é o padrão-ouro atual.',
            },
          },
          {
            title: 'Preservação de Variância: Inicialização de Xavier e He',
            body: `Suponha que um neurônio calcula $z = \\sum_{i=1}^{n_{\\text{in}}} w_i x_i$, onde pesos $w_i$ e entradas $x_i$ são independentes com média zero. Pela propriedade básica da variância de somas independentes:

$$\\operatorname{Var}(z) = \\sum_{i=1}^{n_{\\text{in}}} \\operatorname{Var}(w_i x_i) = n_{\\text{in}} \\, \\operatorname{Var}(w) \\, \\operatorname{Var}(x)$$

Para que o sinal não encolha nem exploda ao cruzar $L$ camadas, queremos $\\operatorname{Var}(z) = \\operatorname{Var}(x)$, o que exige:
- **Inicialização de Xavier / Glorot (2010)** — ideal para ativações aproximadamente lineares na origem (\`tanh\`, \`sigmoid\`, lineares):
  Equilibrando o forward ($\\operatorname{Var}(w) = 1/n_{\\text{in}}$) e o backward ($\\operatorname{Var}(w) = 1/n_{\\text{out}}$), escolhe-se a média harmônica:
  $$\\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}}$$
- **Inicialização de He / Kaiming (2015)** — essencial para **ReLU**:
  Como a ReLU zera toda a metade negativa de uma distribuição simétrica em torno de zero, ela corta o **segundo momento** pela metade: $\\mathbb{E}[\\operatorname{ReLU}(z)^2] = \\frac{1}{2}\\operatorname{Var}(z)$ (a variância de $\\operatorname{ReLU}(z)$ é ainda menor, cerca de $0{,}34\\,\\operatorname{Var}(z)$, pois sua média é positiva; porém, como os pesos seguintes têm média zero, a variância da próxima pré-ativação depende justamente do segundo momento). Para compensar esse fator $\\frac{1}{2}$ e manter a energia constante camada após camada, He dobra a variância dos pesos — usando a convenção padrão $\\mathcal{N}(\\mu, \\sigma^2)$ onde o segundo argumento é a **variância**:
  $$\\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}}} \\implies w \\sim \\mathcal{N}\\!\\left(0, \\frac{2}{n_{\\text{in}}}\\right), \\quad \\text{ou seja, } \\sigma_w = \\sqrt{\\frac{2}{n_{\\text{in}}}}$$`,
            callout: {
              type: 'math',
              title: 'Por que o Fator 2 Aparece na Inicialização de He?',
              content:
                'Se $z \\sim \\mathcal{N}(0, \\sigma^2)$ é simétrica em torno de $0$, então $\\mathbb{E}[\\max(0, z)^2] = \\int_0^\\infty z^2 p(z)\\,dz = \\frac{1}{2}\\int_{-\\infty}^\\infty z^2 p(z)\\,dz = \\frac{1}{2}\\sigma^2$. Sem multiplicar $\\operatorname{Var}(w)$ por $2$, uma rede ReLU de 30 camadas reduziria a energia do sinal por $2^{-30} \\approx 10^{-9}$!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Propagação de Variância em Camadas ReLU e Critério de He (Kaiming)',
          formulaLatex:
            '\\operatorname{Var}(z_l) = \\frac{1}{2} n_l \\operatorname{Var}(w_l) \\operatorname{Var}(z_{l-1}) \\implies \\operatorname{Var}(w_l) = \\frac{2}{n_l}',
          explanation:
            'Em cada camada $l$ com $n_l$ entradas e ativação ReLU, o segundo momento das ativações é multiplicado pelo ganho efetivo $c_l = \\frac{1}{2} n_l \\operatorname{Var}(w_l)$. Após $L$ camadas, o ganho total é o produto $\\prod_{l=1}^L c_l$. Fixar $\\operatorname{Var}(w_l) = 2/n_l$ faz $c_l = 1$ em todas as camadas, mantendo sinais e gradientes estáveis independentemente da profundidade.',
          symbolGlossary: [
            {
              symbol: 'z_l',
              meaning: 'Pré-ativação escalar típica na camada $l$',
              intuition: 'O "volume" bruto que chega ao neurônio antes da ReLU.',
            },
            {
              symbol: 'n_l',
              meaning: 'Fan-in (número de neurônios de entrada da camada $l$)',
              intuition: 'Quantos sinais estão sendo somados dentro de cada neurônio.',
            },
            {
              symbol: '\\operatorname{Var}(w_l)',
              meaning: 'Variância dos pesos sorteados na inicialização da camada $l$',
              intuition: 'Controla o quão grandes ou pequenos são os pesos iniciais.',
            },
            {
              symbol: '\\frac{1}{2}',
              meaning: 'Fator de atenuação da ReLU sobre entradas simétricas',
              intuition: 'Metade das pré-ativações é negativa e vira zero na ReLU.',
            },
          ],
          workedExample: {
            title: 'Propagando Sinal por 10 Camadas ReLU ($n = 256$): 4 Inicializações Comparadas',
            steps: [
              'Considere uma rede de $L = 10$ camadas ReLU de largura $n = 256$, recebendo entrada normalizada com $\\operatorname{Var}(z_0) = 1.0$. O fator multiplicativo por camada é $c = \\frac{1}{2} \\cdot 256 \\cdot \\sigma_w^2 = 128\\,\\sigma_w^2$.',
              'Caso 1 — Pesos muito pequenos ($\\sigma_w = 0.01$): $c = 128 \\times 10^{-4} = 0.0128$. Após 10 camadas: $0.0128^{10} \\approx 1.18 \\times 10^{-19}$ (colapso total para zero).',
              'Caso 2 — Inicialização Xavier em rede ReLU ($\\sigma_w = \\sqrt{1/256} = 0.0625$): $c = 128 \\times \\frac{1}{256} = 0.5$. Após 10 camadas: $0.5^{10} = \\frac{1}{1024} \\approx 0.000977$ (sinal encolheu mais de 1000 vezes!).',
              'Caso 3 — Pesos grandes demais ($\\sigma_w = 0.2$): $c = 128 \\times 0.04 = 5.12$. Após 10 camadas: $5.12^{10} \\approx 1.24 \\times 10^7$ (explosão numérica rumo a `inf`/`NaN`).',
              'Caso 4 — Inicialização de He ($\\sigma_w = \\sqrt{2/256} \\approx 0.0884$): $c = 128 \\times \\frac{2}{256} = 1.0$. Após 10 camadas: $1.0^{10} = 1.0000$!',
            ],
            conclusion:
              'Uma diferença aparentemente inocente no desvio-padrão inicial ($0.0625$ vs. $0.0884$) muda a variância após 10 camadas em um fator de $1024\\times$ — e após 50 camadas, em $10^{15}\\times$!',
          },
        },
        codeExample: {
          title: 'Experimento Numérico: Xavier vs. He em 20 Camadas ReLU + Ativações Modernas',
          language: 'python',
          description:
            'Propagamos ativações por 20 camadas ReLU para observar o colapso da Xavier, a explosão com desvio grande e a estabilidade da He, além de comparar ReLU, GELU e SiLU.',
          code: `import numpy as np

rng = np.random.default_rng(7)
n, depth = 256, 20
x0 = rng.normal(0.0, 1.0, size=(512, n))

def run_network(sigma, name):
    h = x0.copy()
    for _ in range(depth):
        W = rng.normal(0.0, sigma, size=(n, n))
        h = np.maximum(0.0, h @ W)  # ReLU
    print(f"{name:18s} | std camada 20 = {h.std():.6f}")

run_network(0.01, "Pequeno (0.01)")
run_network(np.sqrt(1.0 / n), "Xavier (1/n)")
run_network(np.sqrt(2.0 / n), "He (2/n)")
run_network(0.15, "Grande (0.15)")

# Comparação pontual: ReLU vs GELU vs SiLU
xs = np.array([-2.0, -0.5, 0.0, 0.5, 2.0])
relu = np.maximum(0.0, xs)
silu = xs / (1.0 + np.exp(-xs))
gelu = 0.5 * xs * (1.0 + np.tanh(np.sqrt(2.0 / np.pi) * (xs + 0.044715 * xs**3)))

print("x    :", xs.tolist())
print("ReLU :", np.round(relu, 4).tolist())
print("SiLU :", np.round(silu, 4).tolist())
print("GELU :", np.round(gelu, 4).tolist())`,
          expectedOutput: `Pequeno (0.01)     | std camada 20 = 0.000000
Xavier (1/n)       | std camada 20 = 0.000632
He (2/n)           | std camada 20 = 0.800269
Grande (0.15)      | std camada 20 = 35062.234993
x    : [-2.0, -0.5, 0.0, 0.5, 2.0]
ReLU : [0.0, 0.0, 0.0, 0.5, 2.0]
SiLU : [-0.2384, -0.1888, 0.0, 0.3112, 1.7616]
GELU : [-0.0454, -0.1543, 0.0, 0.3457, 1.9546]`,
        },
        commonPitfalls: [
          {
            myth: 'Inicializar todos os pesos em zero é o ponto de partida mais neutro e imparcial para o gradiente descendente.',
            reality:
              'Pesos todos iguais a zero quebram a diversidade entre neurônios: todos produzem a mesma saída e recebem exatamente o mesmo gradiente, transformando uma camada de 1024 neurônios em 1 neurônio repetido.',
          },
          {
            myth: 'Xavier e He são intercambiáveis em qualquer rede moderna.',
            reality:
              'Usar Xavier em uma rede profunda com ReLU sem normalização divide a variância por $2$ a cada camada ($2^{-L}$). Xavier foi derivada assumindo ganho unitário na origem (como `tanh`), enquanto He compensa o corte da metade negativa da ReLU.',
          },
          {
            myth: 'GELU e SwiGLU são apenas detalhes estéticos que quase não mudam o desempenho de LLMs.',
            reality:
              'Nos experimentos controlados de Shazeer (2020), trocar ReLU por variantes GLU (como SwiGLU e GeGLU) mantendo o mesmo orçamento de parâmetros e FLOPs reduziu de forma consistente a perda de validação e melhorou diversas tarefas de linguagem — motivo pelo qual famílias como PaLM, LLaMA, Mistral, Qwen (SwiGLU) e Gemma (GeGLU) adotaram esse bloco.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que a inicialização de He usa $\\operatorname{Var}(w) = 2/n_{\\text{in}}$ em vez de $1/n_{\\text{in}}$?',
            options: [
              'Porque a derivada da ReLU assume valor $2$ na origem, exigindo compensação no passo backward.',
              'Porque camadas ReLU acumulam o dobro do viés médio no forward e precisam de escala dobrada no otimizador.',
              'Porque o fator $2$ garante que as pré-ativações fiquem confinadas ao intervalo $[-1, 1]$ sem saturação.',
              'Porque a ReLU zera metade das entradas simétricas, cortando o segundo momento pela metade por camada.',
            ],
            correctIndex: 3,
            explanation:
              'Como $\\mathbb{E}[\\operatorname{ReLU}(z)^2] = \\frac{1}{2}\\operatorname{Var}(z)$ para $z$ simétrico em torno de zero, dobrar $\\operatorname{Var}(w)$ mantém o ganho efetivo $\\frac{1}{2} n_{\\text{in}} \\operatorname{Var}(w) = 1$.',
          },
          {
            question:
              'O que causa o problema conhecido como "Dying ReLU" durante o treinamento?',
            options: [
              'Atualizações grandes deixam a pré-ativação de um neurônio negativa para todo o dataset, zerando seu gradiente.',
              'A exponencial interna da função ReLU estoura o limite de precisão numérica em formato `float16` durante o forward.',
              'A inicialização de He força exatamente metade dos pesos de cada camada a começar travada em zero.',
              'O gradiente negativo da ReLU inverte o sinal da taxa de aprendizado e afasta o neurônio do mínimo global.',
            ],
            correctIndex: 0,
            explanation:
              'Se $z < 0$ para todos os exemplos do dataset, então $\\operatorname{ReLU}(z) = 0$ e $\\operatorname{ReLU}\'(z) = 0$, impedindo o gradiente descendente de atualizar novamente os pesos desse neurônio.',
          },
          {
            question:
              'Qual é o mecanismo central que torna o bloco SwiGLU diferente de um FFN padrão com ReLU?',
            options: [
              'Ele substitui as multiplicações matriciais por convoluções $1 \\times 1$ normalizadas por LayerNorm antes da saída.',
              'Usa duas projeções paralelas onde uma passa pela SiLU e modula a outra elemento a elemento.',
              'Ele combina ReLU no lado positivo com Sigmoid no lado negativo para manter uma derivada suave em toda a reta real.',
              'Ele aplica mascaramento aleatório de $50\\%$ das dimensões ocultas em cada passo para regularizar o bloco linear.',
            ],
            correctIndex: 1,
            explanation:
              'No SwiGLU, $\\operatorname{SiLU}(\\mathbf{x}W_{\\text{gate}}) \\odot (\\mathbf{x}W_{\\text{up}})$ atua como um portão suave que controla dinamicamente quais dimensões de informação atravessam o bloco MLP.',
          },
        ],
        references: [
          {
            title: 'Delving Deep into Rectifiers: Surpassing Human-Level Performance on ImageNet Classification (He et al., 2015)',
            url: 'https://arxiv.org/abs/1502.01852',
            kind: 'paper',
          },
          {
            title: 'Gaussian Error Linear Units (GELUs) (Hendrycks & Gimpel, 2016)',
            url: 'https://arxiv.org/abs/1606.08415',
            kind: 'paper',
          },
          {
            title: 'GLU Variants Improve Transformer (Shazeer, 2020)',
            url: 'https://arxiv.org/abs/2002.05202',
            kind: 'paper',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 4.3
      // ------------------------------------------------------------------------
      {
        id: 'w4-l3',
        weekId: 4,
        number: '4.3',
        title: 'Backpropagation & Autograd na Unha (Grafos Computacionais e Regra da Cadeia)',
        tagline:
          'Como o PyTorch calcula bilhões de derivadas em uma única passada reversa — e como escrever seu próprio motor Autograd em 40 linhas.',
        durationMin: 50,
        intuition: {
          hook: 'Um modelo de 70 bilhões de parâmetros precisa de 70 bilhões de derivadas parciais a cada passo de treino. Se calculássemos cada uma perturbando um peso por vez, levaríamos séculos por atualização. O Backpropagation calcula todas juntas no tempo de uma única avaliação!',
          analogyTitle: 'Auditoria de Custos em uma Fábrica de Bolos',
          analogyBody:
            'Imagine que o preço final de um bolo subiu 1 real e você quer saber a sensibilidade desse preço em relação a cada um dos 50 ingredientes (farinha, açúcar, fermento, gás do forno). O jeito ingênuo (*diferenças finitas*) seria refazer o bolo 50 vezes, aumentando 1 centavo em um ingrediente por vez. O **Backpropagation** faz o inverso: começa na etiqueta do preço final ($\\text{sensibilidade} = 1$) e caminha de trás para frente na linha de montagem. Cada estação só precisa saber a "culpa" que recebeu da estação seguinte (*gradiente upstream*) e multiplicar pela sua própria taxa local de conversão (*gradiente local*). Em uma única caminhada reversa, todos os 50 ingredientes recebem sua conta exata!',
          keyTakeaways: [
            'Toda rede neural é compilada em um **Grafo Computacional Acíclico Dirigido (DAG)** de operações elementares ($+, \\times, \\exp, \\operatorname{ReLU}$).',
            'Diferenciação automática reversa (*Reverse-Mode AD* / Backprop) calcula gradientes de uma perda escalar em relação a $P$ parâmetros em custo $O(1)$ passes — independente de $P$!',
            'Quando uma variável alimenta múltiplos caminhos (*fan-out*), seus gradientes **se somam** (`+=`), nunca se sobrescrevem.',
            'Treinar consome muito mais memória de GPU que inferência porque o backward exige guardar as ativações intermediárias do forward pass.',
          ],
        },
        sections: [
          {
            title: 'Grafos Computacionais e Por que o Modo Reverso Venceu',
            body: `Quando você escreve código em PyTorch ou JAX, cada operação básica cria um nó em um **Grafo Acíclico Dirigido (DAG)**: entradas e pesos são as folhas, operações aritméticas são os nós internos e a função de perda escalar $\\mathcal{L} \\in \\mathbb{R}$ é a raiz final.

Existem três formas de calcular derivadas em computadores:
1. **Diferenciação Numérica (Diferenças Finitas):** aproxima $\\frac{\\partial \\mathcal{L}}{\\partial w_i} \\approx \\frac{\\mathcal{L}(w_i + \\epsilon) - \\mathcal{L}(w_i - \\epsilon)}{2\\epsilon}$. É lenta ($2P$ passes forward para $P$ parâmetros) e sofre com erros de arredondamento de ponto flutuante — mas é ouro puro para testar se seu backprop está certo (*gradient checking*)!
2. **Diferenciação Simbólica:** expande fórmulas analíticas fechadas (como SymPy/WolframAlpha). Em redes profundas, as expressões explodem exponencialmente em tamanho.
3. **Diferenciação Automática em Modo Reverso (Backpropagation):** avalia o grafo normalmente no **forward pass** salvando os valores intermediários e depois percorre o grafo em **ordem topológica reversa** propagando derivadas numéricas exatas usando a regra da cadeia.

Como em Deep Learning mapeamos milhões ou bilhões de parâmetros ($\\mathbb{R}^P$) para uma **única perda escalar** ($\\mathbb{R}^1$), o modo reverso calcula o vetor gradiente inteiro $\\nabla_\\theta \\mathcal{L} \\in \\mathbb{R}^P$ em apenas **1 forward + 1 backward** (custo $\\approx 2\\text{–}3\\times$ um forward).`,
            callout: {
              type: 'fun',
              title: 'De 200 Bilhões de Passes para Cerca de 3',
              content:
                'Em um modelo de 100 bilhões de parâmetros, calcular o gradiente por diferenças finitas exigiria $200.000.000.000$ passes forward para dar **um único passo** de otimização. Com o modo reverso da diferenciação automática, um cluster de GPUs obtém todos esses gradientes no custo de cerca de $2$ a $3$ passes forward — viabilizando cada passo em alguns segundos em vez de séculos!',
            },
          },
          {
            title: 'Os Portões Locais e a Regra de Ouro da Ramificação',
            body: `Cada operação elementar no grafo se comporta como um pequeno "portão" que recebe o gradiente vindo da frente ($g_{\\text{out}} = \\frac{\\partial \\mathcal{L}}{\\partial z}$) e devolve o gradiente para suas entradas multiplicando pelo gradiente local:

- **Portão de Soma ($z = x + y$):** $\\frac{\\partial z}{\\partial x} = 1$ e $\\frac{\\partial z}{\\partial y} = 1$. Ele é um **distribuidor**: copia o gradiente $g_{\\text{out}}$ intacto para ambos os ramos (é o segredo das conexões residuais da Semana 5!).
- **Portão de Multiplicação ($z = x \\cdot y$):** $\\frac{\\partial z}{\\partial x} = y$ e $\\frac{\\partial z}{\\partial y} = x$. Ele é um **trocador**: o gradiente de $x$ é multiplicado pelo valor de $y$ salvo no forward (e vice-versa).
- **Portão ReLU ($z = \\max(0, x)$):** é um **interruptor**: deixa $g_{\\text{out}}$ passar intacto se $x > 0$ e bloqueia para $0$ se $x \\le 0$.
- **Ramificação (*Fan-Out*):** se uma variável $w$ é usada em dois lugares diferentes do grafo (por exemplo, na predição *e* em uma penalidade $L_2$, ou em pesos compartilhados de CNNs/RNNs), a regra da cadeia multivariada exige **somar** as contribuições de todos os caminhos:
$$\\frac{\\partial \\mathcal{L}}{\\partial w} = \\sum_{k} \\frac{\\partial \\mathcal{L}}{\\partial y_k} \\frac{\\partial y_k}{\\partial w}$$`,
            callout: {
              type: 'warning',
              title: 'O Bug Clássico do `+=` e do `zero_grad()`',
              content:
                'Ao implementar Autograd na mão, escrever `self.grad = ...` em vez de `self.grad += ...` destrói gradientes sempre que um nó se ramifica! E no PyTorch, exatamente porque o motor acumula gradientes com `+=` por padrão, esquecer `optimizer.zero_grad()` entre iterações faz o gradiente atual somar com todos os batches anteriores.',
            },
          },
          {
            title: 'Por Dentro de um Motor Autograd e o Custo de Memória (VRAM)',
            body: `Um motor de Autograd real (como o \`torch.autograd\` ou o famoso \`micrograd\` de Andrej Karpathy) precisa de apenas quatro ingredientes em cada objeto tensor/escalar:
1. \`data\`: o valor numérico calculado no forward pass.
2. \`grad\`: o acumulador da derivada $\\frac{\\partial \\mathcal{L}}{\\partial \\text{nó}}$, iniciado em $0$.
3. \`_prev\`: ponteiros para os **nós pais** (entradas imediatas) que produziram este nó.
4. \`_backward\`: uma *closure* que aplica a regra da cadeia local, enviando gradientes deste nó de volta aos seus pais.

Quando chamamos \`loss.backward()\`, o motor constrói a **ordenação topológica** do grafo (garantindo que nenhum nó pai propague seu gradiente antes de receber a contribuição de todos os seus **nós filhos**, isto é, os nós posteriores que o usaram como entrada), define \`loss.grad = 1.0\` e executa \`node._backward()\` em ordem reversa.

**Consequência crítica para engenharia de GPU:** repare no portão de multiplicação ($\\frac{\\partial (xy)}{\\partial x} = y$). Para calcular o gradiente no backward, precisamos manter $x$ e $y$ salvos na memória VRAM desde o forward! Em redes profundas com contexto longo, guardar todas essas ativações intermediárias consome dezenas de gigabytes — por isso existe o **Gradient Checkpointing** (descartar ativações intermediárias e recomputá-las sob demanda no backward, trocando computação por memória).`,
            callout: {
              type: 'tip',
              title: 'Valide Sempre com Gradient Checking',
              content:
                'Sempre que escrever uma camada ou kernel customizado com backward manual, compare o gradiente analítico $g_{\\text{ana}}$ com o numérico centrado $g_{\\text{num}} = \\frac{\\mathcal{L}(\\theta+\\epsilon)-\\mathcal{L}(\\theta-\\epsilon)}{2\\epsilon}$ ($\\epsilon = 10^{-5}$ em `float64`). Erro relativo abaixo de $10^{-7}$ é sinal de implementação impecável.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Regra da Cadeia Multivariada em Grafos Computacionais',
          formulaLatex:
            '\\frac{\\partial \\mathcal{L}}{\\partial u} = \\sum_{v \\in \\operatorname{filhos}(u)} \\frac{\\partial \\mathcal{L}}{\\partial v} \\cdot \\frac{\\partial v}{\\partial u}',
          explanation:
            'Para qualquer nó $u$ do grafo computacional, seu gradiente total em relação à perda escalar $\\mathcal{L}$ é a soma, sobre todos os nós $v$ que dependem diretamente de $u$, do produto entre o gradiente *upstream* ($\\partial \\mathcal{L}/\\partial v$) e o gradiente *local* ($\\partial v/\\partial u$). Em tensores multidimensionais, esse produto é o **VJP (Vector-Jacobian Product)**.',
          symbolGlossary: [
            {
              symbol: '\\mathcal{L}',
              meaning: 'Perda escalar final (nó raiz do grafo)',
              intuition: 'O único número que resume o quão errada a rede está.',
            },
            {
              symbol: 'u',
              meaning: 'Qualquer variável ou peso no grafo computacional',
              intuition: 'Um ingrediente cujo impacto no resultado final queremos medir.',
            },
            {
              symbol: '\\operatorname{filhos}(u)',
              meaning: 'Conjunto de nós que usam $u$ diretamente como entrada',
              intuition: 'Todos os lugares onde o valor de $u$ foi reutilizado (ramificações).',
            },
            {
              symbol: '\\frac{\\partial \\mathcal{L}}{\\partial v}',
              meaning: 'Gradiente upstream vindo do nó filho $v$',
              intuition: 'A "culpa" já calculada para a etapa seguinte da linha de montagem.',
            },
            {
              symbol: '\\frac{\\partial v}{\\partial u}',
              meaning: 'Gradiente local da operação elementar $u \\to v$',
              intuition: 'A sensibilidade imediata daquele portão isolado.',
            },
          ],
          workedExample: {
            title: 'Forward e Backward na Mão com Neurônio ReLU + Regularização $L_2$ (Fan-Out em $w$)',
            steps: [
              'Considere o grafo de um neurônio com perda MSE + regularização $L_2$: $p = w \\cdot x$, $z = p + b$, $a = \\operatorname{ReLU}(z)$, $e = a - y$, $\\mathcal{L}_{\\text{dados}} = \\frac{1}{2}e^2$, $\\mathcal{L}_{\\text{reg}} = \\frac{1}{2}\\lambda w^2$ e $\\mathcal{L} = \\mathcal{L}_{\\text{dados}} + \\mathcal{L}_{\\text{reg}}$. Valores: $x = 2$, $w = 3$, $b = -1$, $y = 1$, $\\lambda = 0.5$.',
              'Forward pass: $p = 3 \\times 2 = 6$; $z = 6 + (-1) = 5$; $a = \\operatorname{ReLU}(5) = 5$; $e = 5 - 1 = 4$; $\\mathcal{L}_{\\text{dados}} = \\frac{1}{2}(4^2) = 8$; $\\mathcal{L}_{\\text{reg}} = \\frac{1}{2}(0.5)(3^2) = 2.25$; $\\mathcal{L} = 8 + 2.25 = 10.25$.',
              'Backward da perda de dados: $\\frac{\\partial \\mathcal{L}}{\\partial \\mathcal{L}_{\\text{dados}}} = 1$; $\\frac{\\partial \\mathcal{L}}{\\partial e} = 1 \\cdot e = 4$; $\\frac{\\partial \\mathcal{L}}{\\partial a} = 4 \\cdot 1 = 4$; como $z = 5 > 0$, a ReLU deixa passar: $\\frac{\\partial \\mathcal{L}}{\\partial z} = 4 \\cdot 1 = 4$.',
              'Portão de soma $z = p + b$: $\\frac{\\partial \\mathcal{L}}{\\partial p} = 4$ e $\\frac{\\partial \\mathcal{L}}{\\partial b} = 4$.',
              'Portão de multiplicação $p = w \\cdot x$: contribuição do caminho de dados para $w$ é $4 \\cdot x = 4 \\times 2 = 8$, e para $x$ é $\\frac{\\partial \\mathcal{L}}{\\partial x} = 4 \\cdot w = 4 \\times 3 = 12$.',
              'Ramificação (fan-out) em $w$: o ramo de regularização entrega $\\frac{\\partial \\mathcal{L}_{\\text{reg}}}{\\partial w} = \\lambda w = 0.5 \\times 3 = 1.5$. Somando os dois caminhos: $\\frac{\\partial \\mathcal{L}}{\\partial w} = 8 + 1.5 = 9.5$.',
            ],
            conclusion:
              'Em uma única passada reversa obtivemos todos os gradientes exatos: $\\partial \\mathcal{L}/\\partial w = 9.5$, $\\partial \\mathcal{L}/\\partial b = 4.0$ e $\\partial \\mathcal{L}/\\partial x = 12.0$ — note como $w$ acumulou contribuições tanto do erro de previsão ($8.0$) quanto da penalidade $L_2$ ($1.5$).',
          },
        },
        codeExample: {
          title: 'Mini-Autograd Completo em Python + Gradient Checking Numérico',
          language: 'python',
          description:
            'Construímos uma classe `Value` estilo Micrograd/PyTorch com ordenação topológica, rodamos exatamente o grafo com fan-out do exemplo resolvido e validamos com diferenças finitas.',
          code: `class Value:
    def __init__(self, data, _parents=()):
        self.data = float(data)
        self.grad = 0.0
        self._prev = set(_parents)  # nós pais (entradas que geraram este nó)
        self._backward = lambda: None

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other))
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other))
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def relu(self):
        out = Value(max(0.0, self.data), (self,))
        def _backward():
            self.grad += (1.0 if self.data > 0 else 0.0) * out.grad
        out._backward = _backward
        return out

    def backward(self):
        topo, visited = [], set()
        def build(v):
            if v not in visited:
                visited.add(v)
                for parent in v._prev:
                    build(parent)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for node in reversed(topo):
            node._backward()

def forward_loss(w_val, b_val, x_val=2.0, y_val=1.0, lam=0.5):
    w, b, x = Value(w_val), Value(b_val), Value(x_val)
    a = (w * x + b).relu()
    err = a + Value(-y_val)
    loss_data = err * err * 0.5
    loss_reg = w * w * (0.5 * lam)
    loss = loss_data + loss_reg
    return loss, w, b, x

loss, w, b, x = forward_loss(3.0, -1.0)
loss.backward()
print(f"Loss = {loss.data:.4f}")
print(f"Autograd -> dL/dw = {w.grad:.4f}, dL/db = {b.grad:.4f}, dL/dx = {x.grad:.4f}")

# Gradient checking centrado em w
eps = 1e-6
l_plus = forward_loss(3.0 + eps, -1.0)[0].data
l_minus = forward_loss(3.0 - eps, -1.0)[0].data
num_dw = (l_plus - l_minus) / (2 * eps)
print(f"Numérico -> dL/dw = {num_dw:.4f} | Erro abs = {abs(w.grad - num_dw):.2e}")`,
          expectedOutput: `Loss = 10.2500
Autograd -> dL/dw = 9.5000, dL/db = 4.0000, dL/dx = 12.0000
Numérico -> dL/dw = 9.5000 | Erro abs = 1.77e-09`,
        },
        commonPitfalls: [
          {
            myth: 'Backpropagation é o algoritmo de otimização que atualiza os pesos da rede neural.',
            reality:
              'Backpropagation **apenas calcula gradientes** ($\\nabla_\\theta \\mathcal{L}$) aplicando a regra da cadeia em modo reverso. Quem atualiza os pesos usando esses gradientes é o **otimizador** (SGD, Adam, AdamW).',
          },
          {
            myth: 'Frameworks como PyTorch constroem e simplificam derivadas simbólicas gigantes como o WolframAlpha.',
            reality:
              'PyTorch usa diferenciação automática reversa (AD): ele nunca monta uma fórmula simbólica fechada gigante; em vez disso, executa pequenas regras numéricas locais (VJPs) nó por nó em ordem topológica reversa.',
          },
          {
            myth: 'Treinar uma rede consome aproximadamente a mesma memória VRAM que rodar inferência.',
            reality:
              'Treinamento costuma consumir $4\\times$ a $10\\times$ mais VRAM: além dos pesos, é preciso armazenar gradientes, estados do otimizador (média e variância no AdamW) e todas as ativações intermediárias necessárias para o backward pass.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a principal vantagem computacional da diferenciação automática em modo reverso (Backpropagation) para treinar redes neurais?',
            options: [
              'Ela descarta todas as ativações intermediárias no forward, mantendo o uso de VRAM igual ao da inferência.',
              'Ela reduz o problema a expressões simbólicas fechadas antes do treino, eliminando multiplicações matriciais.',
              'Calcula os gradientes dos $P$ parâmetros em cerca de $1$ forward + $1$ backward, sem depender de $P$.',
              'Ela transforma perdas não convexas em superfícies quadráticas onde o gradiente descendente converge em um passo.',
            ],
            correctIndex: 2,
            explanation:
              'Como há muitos parâmetros de entrada ($P$) e apenas uma saída escalar ($\\mathcal{L}$), o modo reverso calcula todos os $P$ gradientes de uma só vez, ao contrário de diferenças finitas ou modo forward que custam $O(P)$ passes.',
          },
          {
            question:
              'Em um grafo computacional, uma variável $w$ é usada em dois ramos diferentes que convergem na perda $\\mathcal{L}$. Como o gradiente de $w$ deve ser computado?',
            options: [
              'Multiplicando os gradientes que chegam dos dois ramos pela regra da cadeia.',
              'Somando (`+=`) as contribuições de gradiente vindas de cada ramo.',
              'Mantendo apenas o gradiente de maior norma para evitar dupla contagem do erro.',
              'Calculando a média aritmética dos dois gradientes ponderada pelo número de camadas.',
            ],
            correctIndex: 1,
            explanation:
              'Pela regra da cadeia multivariada, quando uma variável afeta a saída por múltiplos caminhos, sua derivada total é a soma das contribuições de todos os caminhos.',
          },
          {
            question:
              'Por que o Gradient Checkpointing reduz drasticamente o uso de VRAM durante o treinamento de redes profundas?',
            options: [
              'Porque descarta a maioria das ativações intermediárias no forward e as recomputa no backward.',
              'Porque quantiza pesos e estados do otimizador para inteiros de 4 bits antes de calcular derivadas.',
              'Porque congela metade das camadas intermediárias a cada passo, pulando o cálculo de seus gradientes.',
              'Porque substitui o modo reverso por diferenças finitas centradas, que não salvam o grafo computacional.',
            ],
            correctIndex: 0,
            explanation:
              'O backward precisa das ativações intermediárias para calcular gradientes locais. Salvar apenas alguns checkpoints e recomputar os blocos intermediários reduz o uso de memória de $O(L)$ para $O(\\sqrt{L})$ ao custo de recomputação extra.',
          },
        ],
        references: [
          {
            title: 'Automatic Differentiation in Machine Learning: a Survey (Baydin et al., 2015)',
            url: 'https://arxiv.org/abs/1502.05767',
            kind: 'paper',
          },
          {
            title: 'Deep Learning — Cap. 6: Back-Propagation and Other Differentiation Algorithms (Goodfellow, Bengio & Courville)',
            url: 'https://www.deeplearningbook.org/contents/mlp.html',
            kind: 'livro',
          },
          {
            title: 'PyTorch Documentation — Automatic Differentiation Package (torch.autograd)',
            url: 'https://pytorch.org/docs/stable/autograd.html',
            kind: 'docs',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 4.4
      // ------------------------------------------------------------------------
      {
        id: 'w4-l4',
        weekId: 4,
        number: '4.4',
        title: 'PyTorch na Prática: Tensores, nn.Module, DataLoader e o Laço de Treinamento',
        tagline:
          'Do protótipo em NumPy ao fluxo profissional de Deep Learning: anatomia do laço de treino, validação, checkpoints, depuração em 1 batch e early stopping.',
        durationMin: 55,
        intuition: {
          hook: 'Saber derivar gradientes à mão mostra como a rede aprende, mas treinar modelos reais exige organizar lotes de dados, mover tensores entre CPU e GPU, salvar o melhor progresso e caçar bugs silenciosos que fazem a perda não cair.',
          analogyTitle: 'A Cozinha Industrial: Despensa, Esteira e Caderno de Receitas',
          analogyBody:
            'Pense no **PyTorch** como uma cozinha profissional bem organizada. Um **Tensor** é a bandeja padronizada de ingredientes que vai direto para a bancada (**CPU**) ou para o forno industrial paralelo (**GPU**). O **Dataset** é a despensa numerada que sabe buscar o item `i` sob demanda. O **DataLoader** é a esteira que embaralha pedidos e monta lotes (*mini-batches*) prontos para o preparo. O **nn.Module** é a receita com quantidades ajustáveis (os pesos). Durante o **laço de treino**, o chef prova o prato (perda), descobre o que ajustar (`backward`) e corrige o tempero (`step`). O **checkpoint** anota a melhor receita encontrada antes que o prato passe do ponto (**early stopping**).',
          keyTakeaways: [
            'Um **Tensor** funciona como um array do NumPy que também roda em GPU (`.to(device)`) e registra operações para o Autograd (`requires_grad=True`).',
            'Em PyTorch, modelos herdam de `nn.Module` (definindo camadas no `__init__` e o fluxo no `forward`), enquanto `Dataset` e `DataLoader` desacoplam o armazenamento dos dados da formação de lotes.',
            'Todo passo de treino segue cinco linhas canônicas (`zero_grad`, forward, perda, `backward`, `step`), e a validação exige `model.eval()` junto de `with torch.no_grad():`.',
            'Antes de rodar um treino longo, valide o código tentando fazer **overfit em um único batch** e confira se a perda inicial de $C$ classes começa perto de $\\ln C$.',
          ],
        },
        sections: [
          {
            title: 'Tensores, Dispositivos e Autograd no PyTorch',
            body: `Um **tensor** no PyTorch é uma tabela multidimensional de números (escalar 0D, vetor 1D, matriz 2D, lote de imagens 4D) muito parecida com um \`ndarray\` do NumPy, mas com dois superpoderes essenciais para Deep Learning:
- **Execução acelerada em hardware:** cada tensor vive em um dispositivo (\`device\`), como \`cpu\`, \`cuda\` (GPUs NVIDIA) ou \`mps\` (Apple Silicon). Para operar dois tensores juntos, ambos precisam estar no **mesmo dispositivo** — mover o modelo com \`model.to(device)\` e esquecer de mover o lote \`xb = xb.to(device)\` gera um dos erros mais comuns de iniciantes.
- **Rastreamento automático de gradientes:** parâmetros treináveis têm \`requires_grad=True\`. Sempre que o tensor passa por operações diferenciáveis, o PyTorch constrói dinamicamente o grafo computacional visto na Aula 4.3.

Também vale atenção aos tipos numéricos (\`dtype\`): pesos e entradas contínuas costumam usar \`torch.float32\`, enquanto índices de classes inteiras esperados por \`nn.CrossEntropyLoss\` exigem \`torch.int64\` (\`torch.long\`).`,
            callout: {
              type: 'warning',
              title: 'Nunca Misture `softmax` com `nn.CrossEntropyLoss`',
              content:
                'No PyTorch, `nn.CrossEntropyLoss` recebe **logits brutos** (saídas lineares antes de qualquer probabilidade) e aplica `log_softmax` internamente com estabilidade numérica. Colocar `nn.Softmax` na última camada do modelo faz a perda aplicar softmax duas vezes e prejudica gravemente o treinamento.',
            },
          },
          {
            title: 'Arquitetura com nn.Module e Dados com Dataset e DataLoader',
            body: `Para organizar camadas e pesos sem espalhar matrizes soltas pelo código, toda rede em PyTorch herda da classe base **\`nn.Module\`**:
- No método \`__init__\`, declaramos as subcamadas — como \`nn.Linear\` e \`nn.ReLU\`, além de camadas de normalização e regularização como \`nn.LayerNorm\` e \`nn.Dropout\` (detalhadas na Aula 5.1). O PyTorch registra automaticamente todos os parâmetros dentro de \`model.parameters()\`.
- No método \`forward(self, x)\`, escrevemos a sequência de transformações da entrada até os logits. Na hora de executar, chamamos sempre \`model(x)\` — nunca \`model.forward(x)\` — para que ganchos internos (*hooks*) e o gerenciamento de estado do PyTorch funcionem corretamente.

Do lado dos dados, o PyTorch separa duas responsabilidades:
1. **\`Dataset\`**: define apenas \`__len__\` (quantos exemplos existem) e \`__getitem__(idx)\` (como carregar e devolver o par \`(x, y)\` do índice \`idx\`). Isso permite ler imagens do disco sob demanda sem carregar gigabytes de uma vez na RAM.
2. **\`DataLoader\`**: envolve o \`Dataset\` para agrupar exemplos em lotes (\`batch_size\`), embaralhar a ordem a cada época no treino (\`shuffle=True\`, mas \`shuffle=False\` na validação/teste) e carregar lotes em paralelo (\`num_workers\`).`,
            callout: {
              type: 'tip',
              title: 'Por que Embaralhar Só o Treino?',
              content:
                'No treino, `shuffle=True` evita que a rede receba lotes monotônicos (ex.: só exemplos da classe 0 seguidos só da classe 1), estabilizando o gradiente estocástico. Na validação e no teste, `shuffle=False` garante avaliação reprodutível e facilita cruzar previsões com os índices originais dos exemplos.',
            },
          },
          {
            title: 'Anatomia do Laço de Treino, Validação, Checkpoints e Early Stopping',
            body: `O coração de qualquer treinamento em PyTorch é o ciclo alternado entre **época de treino** (atualiza pesos) e **época de validação** (mede generalização em dados separados).

Em cada lote do **treino** (com \`model.train()\` ativo):
1. \`optimizer.zero_grad()\` — limpa os gradientes acumulados do passo anterior.
2. \`logits = model(xb)\` — executa o forward pass.
3. \`loss = criterion(logits, yb)\` — calcula a perda escalar do lote.
4. \`loss.backward()\` — calcula $\\nabla_\\theta \\mathcal{L}$ para todos os pesos via Autograd.
5. \`optimizer.step()\` — atualiza os pesos segundo a regra do otimizador (ex.: \`AdamW\`).

Na **validação**, mudamos duas chaves obrigatórias: chamamos \`model.eval()\` (desliga o Dropout, que zera ativações ao acaso no treino, e faz a BatchNorm, que normaliza ativações, usar médias acumuladas; ambos na Aula 5.1) e envolvemos o laço em \`with torch.no_grad():\` (impede a construção do grafo computacional, economizando memória e tempo).

Para nunca perder o melhor modelo caso a rede comece a decorar o treino (*overfitting*), combinamos duas práticas:
- **Checkpoint com \`state_dict\`:** em vez de salvar o objeto inteiro do modelo com \`torch.save(model, ...)\` (frágil a mudanças de código), salvamos um dicionário com \`model.state_dict()\`, \`optimizer.state_dict()\`, a época e a melhor perda de validação.
- **Early Stopping (*parada antecipada*):** acompanhamos a perda de validação a cada época; se ela não melhorar por \`patience\` épocas consecutivas, encerramos o treino e carregamos o melhor checkpoint salvo.`,
            callout: {
              type: 'math',
              title: 'Média da Perda por Lote vs. Média Ponderada por Exemplo',
              content:
                'Se o conjunto de validação não for múltiplo exato de `batch_size`, o último lote terá menos exemplos. Acumule `loss.item() * len(xb)` e divida pelo total de exemplos $N_{\\text{val}}$ ao final da época — tirar a média simples das perdas por lote dá peso desproporcional ao último lote menor.',
            },
          },
          {
            title: 'Depuração Sistemática: O Teste de Overfit em Um Único Batch',
            body: `Um erro sutil em redes neurais raramente trava o programa com exceção: o código roda perfeitamente, mas a acurácia fica empacada perto do acaso. A melhor rotina de diagnóstico, popularizada por Andrej Karpathy, segue três verificações rápidas antes de lançar um treino completo:
- **Checagem da perda inicial ($\\ln C$):** em classificação balanceada de $C$ classes, antes de qualquer atualização, logits próximos de zero geram probabilidade $\\approx 1/C$ por classe e entropia cruzada $\\approx \\ln C$ (ex.: para $C = 10$, espere algo próximo de $2{,}30$). Se a primeira perda der $0{,}01$ ou $40{,}0$, há erro de escala, rótulo ou função de perda.
- **Overfit em um único batch:** fixe **um único mini-batch** (ex.: 16 ou 32 exemplos), desligue Dropout/weight decay temporariamente e treine a rede por 100–200 passos só nesse lote. Uma rede funcional precisa memorizar esse único lote e derrubar a perda quase a zero! Se ela não conseguir nem decorar 32 exemplos, há um bug no código (falta de \`zero_grad\`, rótulos embaralhados errado, taxa de aprendizado absurda ou erro de \`reshape\` misturando amostras).
- **Conferência de formatos (*shapes*):** imprima o shape da entrada, dos logits e dos rótulos na primeira iteração para evitar *broadcasting* silencioso (como subtrair um vetor \`(B, 1)\` de \`(B,)\`, que gera uma matriz \`(B, B)\` errada!).`,
            callout: {
              type: 'fun',
              title: 'Cinco Minutos que Economizam Horas de GPU',
              content:
                'Rodar o teste de overfit em um único batch leva poucos segundos na CPU e captura a maioria esmagadora dos bugs de implementação antes de você alugar uma GPU ou esperar horas por um treino condenado.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Perda Inicial Esperada, Contagem de Lotes e Média Ponderada na Validação',
          formulaLatex:
            '\\mathcal{L}_0 \\approx -\\ln\\!\\left(\\frac{1}{C}\\right) = \\ln C, \\qquad N_{\\text{lotes}} = \\left\\lceil \\frac{N}{B} \\right\\rceil, \\qquad \\bar{\\mathcal{L}}_{\\text{val}} = \\frac{\\sum_{k=1}^{K} n_k \\mathcal{L}_k}{\\sum_{k=1}^{K} n_k}',
          explanation:
            'Antes do treinamento, logits próximos de zero levam a softmax a prever $1/C$ para cada classe, gerando entropia cruzada inicial $\\ln C$. A cada época de $N$ exemplos divididos em lotes de tamanho $B$, o DataLoader executa $\\lceil N/B \\rceil$ passos; na validação, ponderar a perda $\\mathcal{L}_k$ pelo tamanho real $n_k$ de cada lote garante a média exata sobre todos os exemplos.',
          symbolGlossary: [
            {
              symbol: 'C',
              meaning: 'Número total de classes no problema de classificação',
              intuition: 'Quantas categorias disputam a previsão da rede (ex.: 5 ou 10 classes).',
            },
            {
              symbol: '\\mathcal{L}_0',
              meaning: 'Entropia cruzada esperada antes do primeiro passo de otimização',
              intuition: 'Termômetro de sanidade: se fugir muito de $\\ln C$, desconfie de bug.',
            },
            {
              symbol: 'N, B',
              meaning: 'Número total de exemplos e tamanho do mini-batch (`batch_size`)',
              intuition: 'Definem quantas atualizações de pesos acontecem em cada época.',
            },
            {
              symbol: 'n_k, \\mathcal{L}_k',
              meaning: 'Quantidade de exemplos e perda média do $k$-ésimo lote de validação',
              intuition: 'Permitem recompor a média exata mesmo quando o último lote é menor.',
            },
          ],
          workedExample: {
            title: 'Planejando Lotes, Verificando $\\ln C$, Ponderando Validação e Aplicando Early Stopping',
            steps: [
              'Considere um dataset de classificação balanceado com $C = 5$ classes, $N_{\\text{treino}} = 1000$ exemplos e `batch_size` $B = 64$.',
              'Passos por época: $N_{\\text{lotes}} = \\lceil 1000 / 64 \\rceil = 16$ atualizações de pesos por época — sendo $15$ lotes cheios ($15 \\times 64 = 960$) e $1$ lote final com $1000 - 960 = 40$ exemplos.',
              'Sanidade na época 0: para $C = 5$ classes, a perda inicial esperada com pesos aleatórios pequenos é $\\mathcal{L}_0 \\approx \\ln 5 \\approx 1{,}6094$.',
              'Agora suponha uma validação com $80$ exemplos dividida em 2 lotes: lote 1 com $n_1 = 64$ exemplos e $\\mathcal{L}_1 = 0{,}50$; lote 2 com $n_2 = 16$ exemplos e $\\mathcal{L}_2 = 0{,}90$.',
              'Média ingênua dos lotes (errada): $(0{,}50 + 0{,}90)/2 = 0{,}7000$. Média ponderada correta: $\\bar{\\mathcal{L}}_{\\text{val}} = \\frac{64 \\times 0{,}50 + 16 \\times 0{,}90}{64 + 16} = \\frac{32{,}0 + 14{,}4}{80} = \\frac{46{,}4}{80} = 0{,}5800$.',
              'Early stopping com `patience = 2`: se a perda de validação ao longo das épocas for $[1{,}10,\\ 0{,}65,\\ 0{,}58,\\ 0{,}60,\\ 0{,}63]$, o melhor checkpoint é salvo na época 3 ($0{,}58$); nas épocas 4 e 5 a perda não melhora (contador $= 1$, depois $2 = \\text{patience}$), encerrando o treino na época 5 e restaurando os pesos da época 3.',
            ],
            conclusion:
              'Com contas simples de conferência ($\\ln 5$, $16$ passos, média ponderada $0{,}5800$ e paciência de $2$ épocas), evitamos distorções de métricas, bugs silenciosos e overfitting tardio.',
          },
        },
        codeExample: {
          title: 'Pipeline Completo em PyTorch: Dataset, nn.Module, Overfit em 1 Batch, Checkpoint e Early Stopping',
          language: 'python',
          runtime: 'local',
          description:
            'Script completo em PyTorch para executar localmente ou no Google Colab (exige `torch`, não suportado no navegador). A saída mostrada abaixo é ilustrativa; o validador do curso verifica a sintaxe deste código.',
          code: `import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader, random_split

# 1) Reprodutibilidade e escolha automática de dispositivo
torch.manual_seed(42)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# 2) Dataset sintético de classificação (C = 3 classes em R^8)
class TabularDataset(Dataset):
    def __init__(self, n_samples=480, n_features=8, n_classes=3):
        g = torch.Generator().manual_seed(42)
        centers = torch.randn(n_classes, n_features, generator=g) * 1.5
        self.y = torch.randint(0, n_classes, (n_samples,), generator=g)
        self.x = centers[self.y] + torch.randn(n_samples, n_features, generator=g) * 0.8

    def __len__(self):
        return len(self.y)

    def __getitem__(self, idx):
        return self.x[idx], self.y[idx]

# 3) Modelo modular herdando de nn.Module (devolve logits brutos!)
class MLPClassifier(nn.Module):
    def __init__(self, in_dim=8, hidden_dim=32, num_classes=3, dropout=0.2):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, num_classes),
        )

    def forward(self, x):
        return self.net(x)

dataset = TabularDataset()
train_ds, val_ds = random_split(
    dataset, [384, 96], generator=torch.Generator().manual_seed(42)
)
train_loader = DataLoader(train_ds, batch_size=32, shuffle=True)
val_loader = DataLoader(val_ds, batch_size=32, shuffle=False)

# 4) Teste de sanidade: overfit em um único batch (sem Dropout)
def sanity_overfit_one_batch(loader):
    xb, yb = next(iter(loader))
    xb, yb = xb.to(device), yb.to(device)
    probe = MLPClassifier(dropout=0.0).to(device)
    opt = torch.optim.AdamW(probe.parameters(), lr=1e-2)
    crit = nn.CrossEntropyLoss()
    probe.train()
    loss_start = crit(probe(xb), yb).item()
    for _ in range(150):
        opt.zero_grad()
        loss = crit(probe(xb), yb)
        loss.backward()
        opt.step()
    print(f"[Sanity 1 batch] perda inicial: {loss_start:.4f} (ln 3 ~ 1.0986) -> final: {loss.item():.4f}")

sanity_overfit_one_batch(train_loader)

# 5) Laço completo de treino, validação, checkpoint e early stopping
model = MLPClassifier().to(device)
criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-2)

best_val_loss = float("inf")
patience, wait = 5, 0
ckpt_path = "best_mlp.pt"

for epoch in range(1, 31):
    # Fase de treino
    model.train()
    train_loss_sum, train_n = 0.0, 0
    for xb, yb in train_loader:
        xb, yb = xb.to(device), yb.to(device)
        optimizer.zero_grad()
        logits = model(xb)
        loss = criterion(logits, yb)
        loss.backward()
        optimizer.step()
        train_loss_sum += loss.item() * len(xb)
        train_n += len(xb)

    # Fase de validação (sem autograd e com Dropout desligado)
    model.eval()
    val_loss_sum, val_correct, val_n = 0.0, 0, 0
    with torch.no_grad():
        for xb, yb in val_loader:
            xb, yb = xb.to(device), yb.to(device)
            logits = model(xb)
            loss = criterion(logits, yb)
            val_loss_sum += loss.item() * len(xb)
            val_correct += (logits.argmax(dim=1) == yb).sum().item()
            val_n += len(xb)

    train_loss = train_loss_sum / train_n
    val_loss = val_loss_sum / val_n
    val_acc = val_correct / val_n

    if val_loss < best_val_loss - 1e-4:
        best_val_loss = val_loss
        wait = 0
        torch.save(
            {
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "val_loss": val_loss,
            },
            ckpt_path,
        )
    else:
        wait += 1

    if epoch in (1, 5, 10) or wait == patience:
        print(f"Época {epoch:2d} | train_loss={train_loss:.4f} | val_loss={val_loss:.4f} | val_acc={val_acc*100:.1f}%")
    if wait >= patience:
        print(f"Early stopping na época {epoch}! Restaurando melhor checkpoint (val_loss={best_val_loss:.4f}).")
        break

ckpt = torch.load(ckpt_path, map_location=device, weights_only=True)
model.load_state_dict(ckpt["model_state_dict"])
print(f"Checkpoint restaurado da época {ckpt['epoch']}.")`,
          expectedOutput: `[Sanity 1 batch] perda inicial: 1.1243 (ln 3 ~ 1.0986) -> final: 0.0028
Época  1 | train_loss=0.9814 | val_loss=0.7642 | val_acc=79.2%
Época  5 | train_loss=0.2519 | val_loss=0.1945 | val_acc=94.8%
Época 10 | train_loss=0.1412 | val_loss=0.1487 | val_acc=95.8%
Época 17 | train_loss=0.1048 | val_loss=0.1531 | val_acc=95.8%
Early stopping na época 17! Restaurando melhor checkpoint (val_loss=0.1462).
Checkpoint restaurado da época 12.`,
        },
        commonPitfalls: [
          {
            myth: 'Para usar `nn.CrossEntropyLoss` no PyTorch, a última camada da rede deve aplicar `nn.Softmax(dim=1)`.',
            reality:
              '`nn.CrossEntropyLoss` já combina `LogSoftmax` e `NLLLoss` internamente sobre **logits brutos**. Aplicar `Softmax` antes transforma probabilidades já normalizadas em uma segunda softmax, achatando gradientes e travando o aprendizado.',
          },
          {
            myth: 'Chamar `model.eval()` na validação já desativa automaticamente o cálculo de gradientes e economiza toda a memória do grafo.',
            reality:
              '`model.eval()` muda apenas o comportamento de camadas como Dropout e BatchNorm; ele **não** desliga o Autograd. Para evitar armazenar ativações do grafo na validação, é obrigatório usar também `with torch.no_grad():`.',
          },
          {
            myth: 'Salvar o modelo com `torch.save(model, "modelo.pt")` é sempre melhor do que usar `state_dict()`.',
            reality:
              'Salvar o objeto inteiro serializa caminhos de módulos e definições de classe com `pickle`, quebrando facilmente se você renomear um arquivo ou refatorar o projeto. A prática recomendada pela documentação do PyTorch é salvar `model.state_dict()` (e recriar a classe ao carregar).',
          },
        ],
        miniQuiz: [
          {
            question:
              'O que acontece se você esquecer `optimizer.zero_grad()` dentro do laço de treinamento padrão do PyTorch?',
            options: [
              'Os gradientes são zerados automaticamente após `optimizer.step()`, mas o treino fica mais lento.',
              'Os gradientes novos somam-se aos de lotes antigos, distorcendo a atualização dos pesos.',
              'O PyTorch interrompe o programa com erro de sintaxe já na segunda iteração do `DataLoader`.',
              'Os pesos da camada de saída param de ser atualizados enquanto as camadas ocultas treinam normalmente.',
            ],
            correctIndex: 1,
            explanation:
              'Por projeto, `loss.backward()` acumula derivadas com `+=` em `param.grad` (útil para acumulação deliberada de gradientes). Sem `zero_grad()`, gradientes de lotes antigos se somam indefinidamente aos novos.',
          },
          {
            question:
              'Por que é necessário combinar `model.eval()` com `with torch.no_grad():` durante o laço de validação?',
            options: [
              'Porque `torch.no_grad()` desliga o Dropout e `model.eval()` libera as ativações do grafo na VRAM.',
              'Porque sem ambos o `DataLoader` embaralha automaticamente os lotes de validação a cada passo.',
              'Porque `model.eval()` altera a taxa de aprendizado para zero enquanto `torch.no_grad()` congela os pesos no disco.',
              'Porque `model.eval()` ajusta Dropout/BatchNorm e `torch.no_grad()` desliga o Autograd.',
            ],
            correctIndex: 3,
            explanation:
              'As duas instruções têm papéis distintos e complementares: `model.eval()` muda o modo das camadas estocásticas/estatísticas, e `with torch.no_grad():` desativa o rastreamento de gradientes, economizando memória e tempo.',
          },
          {
            question:
              'Você tenta fazer overfit em um único lote de 16 exemplos de 4 classes balanceadas, mas após 200 passos a perda fica parada em $1{,}39$. Qual é o diagnóstico mais provável?',
            options: [
              'O conjunto de treino inteiro tem poucos exemplos, exigindo coletar mais dados antes de ajustar o código.',
              'O modelo sofreu overfitting severo e precisa de Dropout maior e weight decay mais forte.',
              'Há um bug no pipeline (ex.: perda incompatível, taxa de aprendizado errada ou rótulos desalinhados).',
              'O `batch_size` de 16 é pequeno demais para a entropia cruzada conseguir diminuir abaixo de $\\ln 4$.',
            ],
            correctIndex: 2,
            explanation:
              'Como $\\ln 4 \\approx 1{,}386$, a rede nem saiu do chute aleatório em apenas 16 exemplos. Antes de coletar dados ou regularizar, é preciso depurar o código (ativação final, `zero_grad`, labels, learning rate).',
          },
        ],
        exercises: [
          {
            prompt:
              'Um conjunto de treino tem $N = 750$ exemplos de $C = 8$ classes balanceadas e usa `DataLoader(..., batch_size=64, shuffle=True)`. (a) Quantas atualizações de pesos ocorrem por época e quantos exemplos ficam no último lote? (b) Perto de qual valor a `nn.CrossEntropyLoss` deve começar na primeira iteração?',
            hint: 'Divida $750$ por $64$ usando divisão inteira e resto, e calcule $\\ln(8)$.',
            solution:
              '(a) Como $11 \\times 64 = 704$ e $750 - 704 = 46$, teremos $\\lceil 750/64 \\rceil = 12$ atualizações de pesos por época: $11$ lotes completos de $64$ exemplos e $1$ lote final de $46$ exemplos. (b) Com $C = 8$ classes e logits iniciais próximos de zero, cada classe recebe probabilidade $\\approx 1/8$, logo a perda inicial esperada é $\\mathcal{L}_0 \\approx \\ln(8) = 3\\ln(2) \\approx 2{,}0794$.',
          },
          {
            prompt:
              'Encontre e corrija os **3 bugs** no trecho de código PyTorch abaixo:\n```python\nclass Net(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.fc = nn.Linear(10, 4)\n    def forward(self, x):\n        return torch.softmax(self.fc(x), dim=1)\n\nmodel.train()\nfor xb, yb in train_loader:\n    loss = nn.CrossEntropyLoss()(model(xb), yb)\n    loss.backward()\n    optimizer.step()\n\nfor xb, yb in val_loader:\n    val_loss = nn.CrossEntropyLoss()(model(xb), yb)\n```',
            hint: 'Observe a ativação final frente à `CrossEntropyLoss`, o acúmulo de gradientes no treino e o modo da rede/Autograd na validação.',
            solution:
              '1) **Softmax dupla:** remova `torch.softmax(..., dim=1)` do `forward` e retorne os logits brutos `self.fc(x)`, pois `nn.CrossEntropyLoss` já aplica `log_softmax` internamente. 2) **Falta de `optimizer.zero_grad()`:** adicione `optimizer.zero_grad()` antes de `loss.backward()` (no início de cada iteração do treino) para não acumular gradientes entre lotes. 3) **Validação sem `eval()` e `no_grad()`:** chame `model.eval()` antes do laço de validação e envolva o laço em `with torch.no_grad():` para desligar Dropout/BatchNorm em modo treino e evitar guardar o grafo computacional.',
          },
          {
            prompt:
              'Um treino usa **early stopping** com `patience = 3` e melhoria mínima `min_delta = 0.01` (só conta como melhora se `val_loss < best_val_loss - 0.01`). Dada a sequência de perdas de validação nas épocas 1 a 8: `[1.20, 0.85, 0.72, 0.715, 0.70, 0.705, 0.71, 0.72]`, em qual época o treino para e qual checkpoint é restaurado?',
            hint: 'Acompanhe `best_val_loss` e o contador `wait` época a época; note que `0.715` não melhora `0.72` em pelo menos `0.01`!',
            solution:
              'Época 1: `best = 1.20`, `wait = 0`. Época 2: `0.85 < 1.19` $\\to$ `best = 0.85`, `wait = 0`. Época 3: `0.72 < 0.84` $\\to$ `best = 0.72`, `wait = 0`. Época 4: `0.715` não é menor que `0.72 - 0.01 = 0.71` $\\to$ `wait = 1`. Época 5: `0.70 < 0.71` $\\to$ **melhorou!** Salva checkpoint da época 5, `best = 0.70`, `wait = 0`. Época 6: `0.705` $\\to$ `wait = 1`. Época 7: `0.71` $\\to$ `wait = 2`. Época 8: `0.72` $\\to$ `wait = 3 = patience`. O treino **para na época 8** e restaura o **checkpoint da época 5** (`val_loss = 0.70`).',
          },
        ],
        references: [
          {
            title: 'PyTorch Tutorials — Quickstart',
            url: 'https://pytorch.org/tutorials/beginner/basics/quickstart_tutorial.html',
            kind: 'docs',
          },
          {
            title: 'PyTorch Documentation — torch.nn',
            url: 'https://pytorch.org/docs/stable/nn.html',
            kind: 'docs',
          },
          {
            title: 'PyTorch Tutorials — Saving and Loading Models',
            url: 'https://pytorch.org/tutorials/beginner/saving_loading_models.html',
            kind: 'docs',
          },
          {
            title: 'A Recipe for Training Neural Networks (Andrej Karpathy, 2019)',
            url: 'https://karpathy.github.io/2019/04/25/recipe/',
            kind: 'artigo',
          },
        ],
      },
    ],
  },

  // ============================================================================
  // SEMANA 5 — TREINAMENTO PROFUNDO & VISÃO COMPUTACIONAL (CNNS E VITS)
  // ============================================================================
  {
    id: 5,
    slug: 'treinamento-profundo-visao',
    phase: 'Deep Learning',
    title: 'Treinamento Profundo & Visão Computacional (CNNs e ViTs)',
    subtitle:
      'Como treinar redes com dezenas ou centenas de camadas sem colapsar gradientes — e a evolução da visão computacional de filtros convolucionais para Vision Transformers e CLIP.',
    estimatedHours: '10–12 horas',
    difficulty: 'Intermediário',
    accent: 'amber',
    mathPrereq: 'Backpropagation, média/variância e produto interno entre vetores e matrizes',
    learningGoals: [
      'Dominar normalização moderna (BatchNorm, LayerNorm, RMSNorm), conexões residuais e Inverted Dropout.',
      'Implementar convolução 2D, calcular dimensões de saída, parâmetros e campos receptivos em CNNs e ResNets.',
      'Compreender como o Vision Transformer (ViT) transforma imagens em sequências de patches e como o CLIP alinha visão e texto via InfoNCE.',
      'Aplicar Transfer Learning (congelar/descongelar, taxas diferenciais em ResNet e ViT) e Data Augmentation sem quebrar invariâncias do domínio.',
      'Calcular IoU, NMS, mAP e Dice na mão e comparar arquiteturas modernas de detecção (YOLO, DETR) e segmentação (U-Net).',
    ],
    recommendedPlaygroundId: 'neural-net',
    pythonLabId: 'lab-w5',
    clusterVmId: 'vm-train-h100',
    lessons: [
      // ------------------------------------------------------------------------
      // AULA 5.1
      // ------------------------------------------------------------------------
      {
        id: 'w5-l1',
        weekId: 5,
        number: '5.1',
        title: 'BatchNorm, LayerNorm, RMSNorm, Conexões Residuais e Dropout',
        tagline:
          'O trio de engenharia que tornou possível treinar redes de 100+ camadas e LLMs gigantes sem que gradientes desapareçam ou decorem o treino.',
        durationMin: 45,
        intuition: {
          hook: 'Em 2015, pesquisadores descobriram um paradoxo intrigante: mesmo usando inicialização calibrada e BatchNorm, uma CNN de 56 camadas tinha um erro de TREINO pior do que uma de 20 camadas! Não era overfitting — otimizar redes muito profundas para aprender funções simples era surpreendentemente difícil. Três técnicas mudaram o jogo.',
          analogyTitle: 'Reguladores de Pressão, Elevador Expresso e Treino com Desfalques',
          analogyBody:
            'Pense em um arranha-céu de 100 andares: **Normalização (BatchNorm/LayerNorm/RMSNorm)** são os reguladores de pressão hidráulica em cada andar garantindo que a água chegue forte no topo sem estourar canos embaixo; **Conexões Residuais** ($\\mathbf{x} + \\mathcal{F}(\\mathbf{x})$) são um elevador expresso direto do térreo à cobertura que permite ao gradiente descer sem ficar preso no trânsito das escadas; e **Dropout** é o técnico de futebol que, em todo treino, manda jogadores aleatórios para o banco para impedir o time de depender de um único craque — criando uma equipe redundante e resiliente.',
          keyTakeaways: [
            '**BatchNorm** normaliza ao longo do batch (excelente em CNNs com batches grandes), enquanto **LayerNorm** e **RMSNorm** normalizam por exemplo/token (indispensáveis em Transformers).',
            '**RMSNorm** elimina o cálculo e a subtração da média usados na LayerNorm, entregando a mesma estabilidade com menos leituras de memória na GPU (padrão no LLaMA/Gemma/Qwen).',
            'Conexões residuais $\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x})$ introduzem um termo identidade $I$ no Jacobiano, criando uma autoestrada livre para gradientes em redes muito profundas.',
            'No **Inverted Dropout**, ativamos a máscara e dividimos por $(1 - p)$ durante o treino; na inferência, o Dropout desliga completamente (`model.eval()`).',
          ],
        },
        sections: [
          {
            title: 'BatchNorm, LayerNorm e RMSNorm: O Eixo Faz Toda Diferença',
            body: `Mesmo com boa inicialização, as distribuições internas de ativações mudam à medida que os pesos evoluem, tornando a superfície de perda irregular e difícil de otimizar. Camadas de normalização recentralizam e/ou reescalam ativações em cada camada, suavizando drasticamente a paisagem do gradiente — e adicionam parâmetros aprendíveis de escala ($\\boldsymbol{\\gamma}$) e deslocamento ($\\boldsymbol{\\beta}$) para não limitar a expressividade da rede.

A diferença fundamental entre elas está em **sobre qual eixo** a média e a variância são calculadas:
- **BatchNorm (BN):** em um tensor de visão $(B, C, H, W)$, calcula $\\mu_c$ e $\\sigma_c^2$ ao longo de $(B, H, W)$ para cada canal $c$. Funciona muito bem em CNNs, mas degrada com *batch sizes* pequenos (ex.: $B = 2$ em detecção ou GPUs lotadas), exige estatísticas móveis (*running mean/var*) na inferência e atrapalha sequências de comprimento variável.
- **LayerNorm (LN):** em um tensor de sequência $(B, T, D)$, normaliza cada token individualmente ao longo das $D$ dimensões de features! Independe do tamanho do batch e se comporta de forma idêntica no treino e na inferência.
- **RMSNorm (*Root Mean Square Normalization*):** Zhang & Sennrich (2019) mostraram que o ganho da LayerNorm vem quase todo do **reescalonamento de norma**, não da centralização de média. A RMSNorm remove $\\mu$ e $\\boldsymbol{\\beta}$:
$$\\operatorname{RMSNorm}(\\mathbf{x}) = \\frac{\\mathbf{x}}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^{d} x_i^2 + \\varepsilon}} \\odot \\boldsymbol{\\gamma}$$
Economiza uma passagem de redução sobre a memória HBM da GPU — motivo pelo qual praticamente todo LLM moderno (LLaMA, Mistral, Gemma, Qwen, DeepSeek) usa RMSNorm.`,
            callout: {
              type: 'math',
              title: 'Regra Mnemônica dos Eixos de Normalização',
              content:
                '**BatchNorm** compara o *mesmo canal* entre *várias amostras do batch*. **LayerNorm / RMSNorm** compara *várias features* dentro da *mesma amostra (ou do mesmo token)*. Por isso LayerNorm funciona até com `batch_size = 1`!',
            },
          },
          {
            title: 'Conexões Residuais: Resolvendo a Degradação e Abrindo a Via do Gradiente',
            body: `No artigo histórico da **ResNet** (He et al., 2016), os autores observaram o **problema da degradação**: empilhar mais camadas fazia até o erro de *treino* subir! Eles verificaram que os gradientes não estavam sumindo nem explodindo — a rede já usava inicialização de He e BatchNorm. O obstáculo era uma **dificuldade de otimização**: se uma rede mais profunda quisesse ao menos empatar com uma rasa, bastaria às camadas extras aprenderem a função identidade $\\mathcal{H}(\\mathbf{x}) = \\mathbf{x}$, mas otimizar várias camadas não-lineares com SGD para imitar a identidade era surpreendentemente difícil.

A solução foi reparametrizar o bloco para aprender apenas o **resíduo** $\\mathcal{F}(\\mathbf{x}) = \\mathcal{H}(\\mathbf{x}) - \\mathbf{x}$:

$$\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x}; \\theta)$$

Se a identidade for ótima, basta ao otimizador empurrar os pesos de $\\mathcal{F}$ para perto de zero — algo muito mais fácil do que ajustar matrizes não-lineares para reproduzir $\\mathbf{x}$. Além de destravar a otimização, o atalho aditivo também cria uma via direta para o gradiente no backpropagation:

$$\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}} \\left( I + \\frac{\\partial \\mathcal{F}(\\mathbf{x})}{\\partial \\mathbf{x}} \\right) = \\underbrace{\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}}}_{\\text{via expressa intacta!}} + \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}} \\frac{\\partial \\mathcal{F}(\\mathbf{x})}{\\partial \\mathbf{x}}$$

Mesmo quando os pesos dentro de $\\mathcal{F}$ produzem derivadas pequenas, o termo identidade $I$ transporta $\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}}$ diretamente até as primeiras camadas sem atenuação!

Nos Transformers modernos, a posição da normalização em relação ao atalho residual também importa: o arranjo **Pre-Norm** ($\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\operatorname{Norm}(\\mathbf{x}))$) mantém o caminho residual completamente limpo de normalizações, permitindo treinar modelos de 100+ camadas de forma muito mais estável do que o **Post-Norm** original ($\\operatorname{Norm}(\\mathbf{x} + \\mathcal{F}(\\mathbf{x}))$).`,
            callout: {
              type: 'tip',
              title: 'O "Residual Stream" dos LLMs',
              content:
                'Em interpretabilidade mecanicista, a conexão residual de um Transformer é vista como um barramento de memória compartilhado (*residual stream*): cada camada de Atenção ou MLP lê desse barramento e **soma** uma pequena edição de volta, sem apagar o que veio antes.',
            },
          },
          {
            title: 'Dropout e Regularização Estocástica na Era dos LLMs',
            body: `Redes superparametrizadas têm facilidade para **decorar** (*overfitting*) o conjunto de treino criando co-adaptações frágeis entre neurônios específicos. O **Dropout** (Srivastava et al., 2014) combate isso sorteando, a cada passo de treino, uma máscara binária $\\mathbf{m} \\sim \\operatorname{Bernoulli}(1 - p)$ que zera aleatoriamente uma fração $p$ das ativações (tipicamente $p \\in [0.1, 0.5]$).

Para evitar ter que multiplicar as ativações por $(1 - p)$ durante a inferência, todas as bibliotecas usam **Inverted Dropout**:
- **No treino:** $\\tilde{\\mathbf{h}} = \\frac{\\mathbf{m} \\odot \\mathbf{h}}{1 - p}$, preservando o valor esperado $\\mathbb{E}[\\tilde{\\mathbf{h}}] = \\mathbf{h}$.
- **Na inferência:** $\\tilde{\\mathbf{h}} = \\mathbf{h}$ (sem máscara, sem reescala e 100% determinístico).

Uma interpretação poderosa é que treinar com Dropout equivale a treinar aproximadamente um **ensemble exponencial** de $2^n$ sub-redes que compartilham pesos. Curiosidade da fronteira atual: durante o pré-treino de LLMs em trilhões de tokens únicos (onde o modelo vê cada frase apenas 1 vez, uma única época), o risco de memorização por repetição é baixo e muitos modelos modernos usam \`dropout = 0.0\` no pré-treino, reativando Dropout apenas no *fine-tuning* em datasets menores!`,
            callout: {
              type: 'warning',
              title: 'O Erro Número 1 em Produção: Esquecer `model.eval()`',
              content:
                'Se você esquecer de colocar o modelo em modo de avaliação (`model.eval()`), o **Dropout** continuará desligando neurônios aleatoriamente na inferência (dando respostas diferentes para a mesma entrada!) e a **BatchNorm** usará estatísticas barulhentas do mini-batch de teste em vez das médias acumuladas no treino.',
            },
          },
        ],
        mathDeepDive: {
          title: 'LayerNorm vs. RMSNorm sobre um Vetor de Ativações',
          formulaLatex:
            '\\operatorname{LayerNorm}(\\mathbf{x}) = \\frac{\\mathbf{x} - \\mu}{\\sqrt{\\sigma^2 + \\varepsilon}} \\odot \\boldsymbol{\\gamma} + \\boldsymbol{\\beta}, \\qquad \\operatorname{RMSNorm}(\\mathbf{x}) = \\frac{\\mathbf{x}}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^{d} x_i^2 + \\varepsilon}} \\odot \\boldsymbol{\\gamma}',
          explanation:
            'A LayerNorm remove a média $\\mu = \\frac{1}{d}\\sum_i x_i$ e divide pelo desvio-padrão $\\sigma = \\sqrt{\\frac{1}{d}\\sum_i (x_i - \\mu)^2}$, garantindo média $0$ e variância $1$ antes da reescala afim $(\\boldsymbol{\\gamma}, \\boldsymbol{\\beta})$. A RMSNorm pula a subtração da média e divide diretamente pela raiz da média quadrática (RMS), forçando apenas a norma RMS do vetor para $1$.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{x} \\in \\mathbb{R}^d',
              meaning: 'Vetor de ativações de um único exemplo ou token',
              intuition: 'As $d$ coordenadas numéricas que descrevem um token naquela camada.',
            },
            {
              symbol: '\\mu, \\sigma^2',
              meaning: 'Média e variância calculadas ao longo das $d$ dimensões',
              intuition: 'Centro e espalhamento atuais das ativações daquele token.',
            },
            {
              symbol: '\\varepsilon',
              meaning: 'Constante minúscula de estabilidade (ex.: $10^{-5}$ ou $10^{-6}$)',
              intuition: 'Cinto de segurança que evita divisão por zero quando o vetor é constante.',
            },
            {
              symbol: '\\boldsymbol{\\gamma}, \\boldsymbol{\\beta} \\in \\mathbb{R}^d',
              meaning: 'Parâmetros aprendíveis de ganho (*scale*) e deslocamento (*shift*)',
              intuition: 'Permitem à rede recuperar a escala ideal para cada dimensão após normalizar.',
            },
          ],
          workedExample: {
            title: 'Aplicando LayerNorm e RMSNorm na Mão a $\\mathbf{x} = [2, 4, 6, 8]$',
            steps: [
              'Considere $\\mathbf{x} = [2, 4, 6, 8]$ ($d = 4$), com parâmetros iniciais $\\boldsymbol{\\gamma} = [1, 1, 1, 1]$, $\\boldsymbol{\\beta} = [0, 0, 0, 0]$ e $\\varepsilon = 0$ para exatidão.',
              'Para LayerNorm, calcule a média: $\\mu = \\frac{2 + 4 + 6 + 8}{4} = 5$. Os desvios são $\\mathbf{x} - \\mu = [-3, -1, 1, 3]$.',
              'Calcule a variância: $\\sigma^2 = \\frac{(-3)^2 + (-1)^2 + 1^2 + 3^2}{4} = \\frac{20}{4} = 5$, logo $\\sigma = \\sqrt{5} \\approx 2.2361$.',
              'Divida os desvios por $\\sigma$: $\\operatorname{LayerNorm}(\\mathbf{x}) = [-1.3416, -0.4472, 0.4472, 1.3416]$. Confira: média $= 0$ e variância $= 1$.',
              'Para RMSNorm, calcule a média dos quadrados: $\\frac{2^2 + 4^2 + 6^2 + 8^2}{4} = \\frac{4 + 16 + 36 + 64}{4} = \\frac{120}{4} = 30$, logo $\\operatorname{RMS} = \\sqrt{30} \\approx 5.4772$.',
              'Divida $\\mathbf{x}$ pela RMS: $\\operatorname{RMSNorm}(\\mathbf{x}) = [0.3651, 0.7303, 1.0954, 1.4606]$. Confira: a média dos quadrados desse vetor é exatamente $1.0$!',
            ],
            conclusion:
              'A LayerNorm centraliza os valores em torno de $0$, enquanto a RMSNorm preserva o sinal original de todas as coordenadas e normaliza apenas a magnitude — com uma redução a menos na GPU.',
          },
        },
        codeExample: {
          title: 'LayerNorm, RMSNorm, Inverted Dropout e Gradiente em 30 Camadas Residuais',
          language: 'python',
          description:
            'Implementamos LayerNorm, RMSNorm e Inverted Dropout em NumPy e medimos a norma do gradiente propagado por 30 camadas com e sem conexão residual.',
          code: `import numpy as np

x = np.array([2.0, 4.0, 6.0, 8.0])

def layer_norm(v, eps=1e-6):
    mu = v.mean(axis=-1, keepdims=True)
    var = ((v - mu) ** 2).mean(axis=-1, keepdims=True)
    return (v - mu) / np.sqrt(var + eps)

def rms_norm(v, eps=1e-6):
    rms = np.sqrt((v ** 2).mean(axis=-1, keepdims=True) + eps)
    return v / rms

print("LayerNorm:", np.round(layer_norm(x, eps=0.0), 4).tolist())
print("RMSNorm  :", np.round(rms_norm(x, eps=0.0), 4).tolist())

# Inverted Dropout: média esperada preservada
rng = np.random.default_rng(123)
h = np.ones((10000, 64)) * 3.0
p = 0.2
mask = (rng.random(h.shape) >= p).astype(float)
h_drop = (h * mask) / (1.0 - p)
print(f"Inverted Dropout (p={p}) -> média original: {h.mean():.3f} | pós-dropout: {h_drop.mean():.3f}")

# Fluxo de gradiente em 30 camadas lineares: sem vs. com skip connection
d, depth = 32, 30
grad_plain = np.ones(d) / np.sqrt(d)
grad_resid = np.ones(d) / np.sqrt(d)
for _ in range(depth):
    W = rng.normal(0.0, 0.08, size=(d, d))  # ganho pequeno < 1
    grad_plain = grad_plain @ W.T
    grad_resid = grad_resid @ (np.eye(d) + W.T)

print(f"Norma gradiente (30 camadas sem skip): {np.linalg.norm(grad_plain):.2e}")
print(f"Norma gradiente (30 camadas com skip): {np.linalg.norm(grad_resid):.2f}")`,
          expectedOutput: `LayerNorm: [-1.3416, -0.4472, 0.4472, 1.3416]
RMSNorm  : [0.3651, 0.7303, 1.0954, 1.4606]
Inverted Dropout (p=0.2) -> média original: 3.000 | pós-dropout: 3.003
Norma gradiente (30 camadas sem skip): 2.18e-11
Norma gradiente (30 camadas com skip): 21.08`,
        },
        commonPitfalls: [
          {
            myth: 'BatchNorm funciona apenas porque elimina o chamado "Internal Covariate Shift".',
            reality:
              'Trabalhos posteriores (Santurkar et al., 2018) mostraram que o principal benefício prático da BatchNorm e da LayerNorm é tornar a superfície da função de perda muito mais **suave (Lipschitz)**, permitindo taxas de aprendizado bem maiores e convergência estável.',
          },
          {
            myth: 'Conexões residuais servem principalmente para evitar overfitting.',
            reality:
              'No artigo da ResNet, os autores mostram que a degradação ocorria mesmo com inicialização de He e BatchNorm (ou seja, não era apenas gradiente sumindo) e a atribuem à **dificuldade de otimização** de camadas não-lineares aproximando a identidade. O atalho residual facilita essa otimização e ainda preserva um caminho direto para gradientes em profundidade.',
          },
          {
            myth: 'Deve-se manter o Dropout ligado na validação para tornar o modelo mais robusto.',
            reality:
              'Na avaliação padrão, o Dropout deve estar **desligado** (`model.eval()`) para usar a capacidade completa da rede de forma determinística. A única exceção intencional é a técnica *MC Dropout* para estimar incerteza fazendo múltiplas passadas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que Transformers e LLMs usam LayerNorm ou RMSNorm em vez de BatchNorm?',
            options: [
              'Porque normalizam cada token ao longo das features, sem depender do batch nem de comprimentos iguais.',
              'Porque BatchNorm exige funções de ativação Sigmoid e não possui gradiente definido em arquiteturas residuais.',
              'Porque LayerNorm reduz pela metade a dimensão dos embeddings de entrada antes da camada de atenção.',
              'Porque BatchNorm só funciona em tensores 2D e não aceita sequências com mais de uma dimensão espacial.',
            ],
            correctIndex: 0,
            explanation:
              'Em linguagem, batches costumam ser pequenos em memória e sequências têm comprimentos e estatísticas variáveis por posição; normalizar no eixo de features $D$ torna cada token autossuficiente no treino e na inferência.',
          },
          {
            question:
              'Segundo o artigo original da ResNet, qual problema central as conexões residuais $\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x})$ foram criadas para resolver?',
            options: [
              'O overfitting severo causado pelo excesso de parâmetros nas últimas camadas lineares da CNN.',
              'A explosão numérica exclusiva da função Softmax quando o número de classes ultrapassa 1.000.',
              'A impossibilidade de aplicar BatchNorm em redes convolucionais com mais de 20 camadas.',
              'A degradação na otimização: aprender um resíduo nulo é mais fácil que a identidade.',
            ],
            correctIndex: 3,
            explanation:
              'Os autores mostraram que mesmo com BatchNorm e boa inicialização, redes mais fundas tinham erro de treino maior; reparametrizar o bloco para aprender o resíduo $\\mathcal{F}(\\mathbf{x})$ destravou a otimização e ainda abriu o termo identidade $I$ no gradiente.',
          },
          {
            question:
              'No Inverted Dropout com taxa de descarte $p = 0{,}25$, por qual fator as ativações sobreviventes são multiplicadas durante o treinamento?',
            options: [
              'Por $0{,}75$, para reduzir a energia das ativações proporcionalmente ao número de neurônios ativos.',
              'Por $\\frac{1}{1 - 0{,}25} = \\frac{4}{3}$, mantendo o valor esperado das ativações.',
              'Por $0{,}25$, compensando diretamente a fração de neurônios desligados na máscara Bernoulli.',
              'Por $1{,}25$, somando a taxa de descarte à unidade para manter a variância fixa na inferência.',
            ],
            correctIndex: 1,
            explanation:
              'Como apenas $1 - p = 0{,}75$ dos neurônios ficam ativos, dividir por $0{,}75$ (multiplicar por $4/3$) mantém o valor esperado das ativações idêntico ao da inferência sem Dropout.',
          },
        ],
        references: [
          {
            title: 'Deep Residual Learning for Image Recognition (He et al., 2015)',
            url: 'https://arxiv.org/abs/1512.03385',
            kind: 'paper',
          },
          {
            title: 'Batch Normalization: Accelerating Deep Network Training (Ioffe & Szegedy, 2015)',
            url: 'https://arxiv.org/abs/1502.03167',
            kind: 'paper',
          },
          {
            title: 'Layer Normalization (Ba, Kiros & Hinton, 2016)',
            url: 'https://arxiv.org/abs/1607.06450',
            kind: 'paper',
          },
          {
            title: 'Root Mean Square Layer Normalization (Zhang & Sennrich, 2019)',
            url: 'https://arxiv.org/abs/1910.07467',
            kind: 'paper',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 5.2
      // ------------------------------------------------------------------------
      {
        id: 'w5-l2',
        weekId: 5,
        number: '5.2',
        title: 'Redes Convolucionais (CNNs): Convolução 2D, Campos Receptivos, Pooling e ResNets',
        tagline:
          'Como o viés indutivo de localidade e compartilhamento de pesos domou imagens em alta resolução e moldou uma década de Visão Computacional.',
        durationMin: 45,
        intuition: {
          hook: 'Uma foto simples de $224 \\times 224$ pixels RGB tem $150.528$ valores. Se você conectá-la a uma única camada MLP de $1024$ neurônios, já gastou **154 milhões de parâmetros** só na primeira camada — e se o gato andar 5 pixels para o lado, o MLP acha que é uma foto totalmente desconhecida!',
          analogyTitle: 'Um Time de Detetives com Lupas Especializadas',
          analogyBody:
            'Um MLP tenta contratar um segurança diferente para decorar cada milímetro de uma foto. Uma **CNN** é muito mais inteligente: ela treina apenas um pequeno time de detetives com lupas $3 \\times 3$ (um busca bordas verticais, outro curvas, outro texturas de pelo) e faz cada detetive **varrer a foto inteira** da esquerda para a direita, de cima para baixo. Se um gato aparecer no canto superior esquerdo ou no canto inferior direito, a mesma lupa dispara — usando mil vezes menos parâmetros!',
          keyTakeaways: [
            'Convoluções 2D impõem dois vieses indutivos poderosos: **localidade** (pixels vizinhos formam padrões) e **equivariância à translação** (mesmo filtro varre toda a imagem).',
            'O tamanho espacial da saída segue exatamente $H_{\\text{out}} = \\lfloor (H + 2P - K)/S \\rfloor + 1$, onde $K$ é o kernel, $P$ o padding e $S$ o stride.',
            'Empilhar duas convoluções $3 \\times 3$ entrega o mesmo **campo receptivo** de uma $5 \\times 5$ usando menos parâmetros ($18 < 25$) e adicionando uma não-linearidade extra.',
            'Blocos **Bottleneck** da ResNet ($1 \\times 1 \\to 3 \\times 3 \\to 1 \\times 1$) comprimem canais antes da convolução espacial cara, permitindo redes de 50–152 camadas rápidas e precisas.',
          ],
        },
        sections: [
          {
            title: 'Convolução 2D, Padding, Stride e Compartilhamento de Pesos',
            body: `Na prática de Deep Learning, uma camada convolucional 2D desliza $C_{\\text{out}}$ filtros (ou *kernels*) de tamanho $K \\times K \\times C_{\\text{in}}$ sobre um tensor de entrada de formato $(C_{\\text{in}}, H, W)$. Em cada posição $(i, j)$, o filtro calcula o produto interno local com a janela correspondente da imagem, somando sobre todos os canais de entrada e adicionando um viés escalar $b$.

Três hiperparâmetros geométricos controlam o mapa de características (*feature map*) de saída:
- **Tamanho do kernel ($K$):** largura/altura da janela deslizante (geralmente $3 \\times 3$, ou $1 \\times 1$ para misturar canais).
- **Padding ($P$):** borda de zeros adicionada ao redor da imagem para evitar que ela encolha a cada camada e dar atenção igual aos pixels da borda (*same padding* para $K=3, S=1$ usa $P=1$).
- **Stride ($S$):** tamanho do passo ao deslizar o filtro ($S=2$ reduz largura e altura pela metade, fazendo *downsampling* aprendível).

As duas equações que todo engenheiro de visão sabe de cor são:

$$H_{\\text{out}} = \\left\\lfloor \\frac{H + 2P - K}{S} \\right\\rfloor + 1, \\qquad \\text{Parâmetros} = C_{\\text{out}} \\cdot \\left(C_{\\text{in}} \\cdot K^2 + 1\\right)$$

Note o milagre da eficiência: uma camada \`Conv2d(3, 64, kernel_size=3)\` sobre uma foto $224 \\times 224$ tem apenas $64 \\times (3 \\times 9 + 1) = 1.792$ parâmetros — **86.000 vezes menos** que o MLP equivalente!`,
            callout: {
              type: 'math',
              title: 'Equivariância vs. Invariância à Translação',
              content:
                'Uma convolução pura é **equivariante** à translação: se o objeto na imagem se move 10 pixels para a direita, sua ativação no mapa de características também se move proporcionalmente para a direita. A **invariância** (a classe final "gato" não mudar) surge combinando convoluções com *Pooling* (especialmente *Global Average Pooling*) no final da rede.',
            },
          },
          {
            title: 'Campos Receptivos, Pooling e a Hierarquia Visual',
            body: `Um único filtro $3 \\times 3$ na camada 1 só "enxerga" uma região minúscula de $3 \\times 3$ pixels. Como a CNN reconhece um rosto ou um avião inteiro? Através do crescimento do **campo receptivo** (*receptive field*) — a área da imagem original que influencia uma única ativação na camada $l$:
- Camada 1 ($3 \\times 3$): cada neurônio enxerga $3 \\times 3$ pixels (detecta bordas e gradientes de cor).
- Camada 2 ($3 \\times 3$ sobre a camada 1): cada neurônio enxerga $5 \\times 5$ pixels (combina bordas em cantos e curvas).
- Camada 3 ($3 \\times 3$): enxerga $7 \\times 7$ pixels — e assim por diante!

Essa observação levou à revolução da arquitetura **VGG**: duas convoluções $3 \\times 3$ empilhadas atingem o mesmo campo receptivo de uma única $5 \\times 5$, mas usam apenas $2 \\times 9 = 18$ pesos por canal contra $25$ — e ainda inserem uma ReLU extra no meio!

Para acelerar ainda mais o crescimento do campo receptivo e reduzir custo computacional, CNNs alternam blocos convolucionais com **downsampling**:
- **Max Pooling ($2 \\times 2$, stride 2):** pega o valor máximo de cada quadrante $2 \\times 2$, descartando $75\\%$ da resolução espacial e mantendo as detecções mais fortes.
- **Global Average Pooling (GAP):** no final da CNN, tira a média espacial de cada canal inteiro $(C, H', W') \\to (C,)$, substituindo MLPs finais gigantes que causavam overfitting.`,
            callout: {
              type: 'fun',
              title: 'O Córtex Visual de Papel e Silício',
              content:
                'Quando visualizamos o que ativa filtros de CNNs treinadas no ImageNet, surge uma hierarquia parecida com a **via visual ventral** (V1 $\\to$ V4 $\\to$ IT) de primatas: filtros orientados semelhantes a Gabor em V1/camada 1, texturas e padrões geométricos nas camadas médias e partes de objetos (olhos, rodas, focinhos) nas camadas profundas!',
            },
          },
          {
            title: 'Da ResNet ao ConvNeXt: Arquiteturas que Fizeram História',
            body: `A linhagem moderna de CNNs mostra como escolhas arquiteturais inteligentes multiplicam eficiência:
- **ResNet-50 (He et al., 2016):** introduziu o **bloco Bottleneck** ($1 \\times 1 \\to 3 \\times 3 \\to 1 \\times 1$). Suponha um tensor com $256$ canais: em vez de rodar uma convolução $3 \\times 3$ pesada em $256 \\to 256$ canais ($589.824$ pesos, sem vieses), uma convolução $1 \\times 1$ comprime para $64$ canais, a $3 \\times 3$ roda barato em $64 \\to 64$, e outra $1 \\times 1$ expande de volta para $256$ — totalizando exatamente $69.632$ pesos ($8{,}47\\times$ menos parâmetros e FLOPs!).
- **MobileNet / EfficientNet:** usa **convoluções depthwise-separable**, fatorando a filtragem espacial (1 filtro $3 \\times 3$ por canal isolado) da mistura de canais (uma $1 \\times 1$ *pointwise*), viabilizando visão em tempo real em celulares.
- **ConvNeXt (Liu et al., 2022):** provou que CNNs não estavam "obsoletas" frente aos Vision Transformers: modernizando uma ResNet com receitas de treino de ViT, kernels depthwise $7 \\times 7$, **LayerNorm** no lugar de BatchNorm e **GELU** no lugar de ReLU, uma CNN pura empatou e até superou Transformers visuais em acurácia e velocidade!`,
            callout: {
              type: 'tip',
              title: 'O Segredo da Convolução $1 \\times 1$',
              content:
                'Uma convolução $1 \\times 1$ pode parecer inútil por olhar um único pixel por vez, mas ela combina linearmente todos os $C_{\\text{in}}$ canais naquele pixel! Na prática, ela é exatamente uma **camada linear compartilhada** aplicada independentemente em cada posição $(i, j)$ do mapa de características (e, combinada a uma ativação e outra $1 \\times 1$, forma um MLP por pixel).',
            },
          },
        ],
        mathDeepDive: {
          title: 'Operação de Convolução 2D (Cross-Correlation) em Redes Neurais',
          formulaLatex:
            'Y[o, i, j] = b_o + \\sum_{c=0}^{C_{\\text{in}}-1} \\sum_{u=0}^{K-1} \\sum_{v=0}^{K-1} X[c, \\, i \\cdot S + u, \\, j \\cdot S + v] \\cdot W[o, c, u, v]',
          explanation:
            'Cada canal de saída $o$ aplica seu próprio kernel tridimensional $W[o] \\in \\mathbb{R}^{C_{\\text{in}} \\times K \\times K}$ deslizando com passo $S$ sobre a entrada $X$ (já acrescida de padding $P$). Tecnicamente, como o kernel não é espelhado em $180^\\circ$, a operação matemática exata é a *correlação cruzada*, mas como os pesos $W$ são aprendidos do zero, a rede absorve qualquer orientação automaticamente.',
          symbolGlossary: [
            {
              symbol: 'X[c, y, x]',
              meaning: 'Valor do tensor de entrada no canal $c$ e coordenada $(y, x)$',
              intuition: 'Um pixel da imagem RGB ou uma ativação da camada anterior.',
            },
            {
              symbol: 'W[o, c, u, v]',
              meaning: 'Peso do filtro $o$ para o canal de entrada $c$ na posição $(u, v)$ do kernel',
              intuition: 'A "lupa" aprendível que busca um padrão visual específico.',
            },
            {
              symbol: 'K, S, P',
              meaning: 'Tamanho do kernel, passo (stride) e preenchimento de borda (padding)',
              intuition: 'Controlam respectivamente o tamanho da lupa, o salto entre posições e a moldura da foto.',
            },
            {
              symbol: 'Y[o, i, j]',
              meaning: 'Mapa de características de saída no canal $o$ e posição $(i, j)$',
              intuition: 'Um "mapa de calor" mostrando quão forte o padrão $o$ apareceu em cada ponto da imagem.',
            },
          ],
          workedExample: {
            title: 'Detectando uma Borda Vertical em uma Imagem $5 \\times 5$ com Kernel $3 \\times 3$',
            steps: [
              'Considere uma imagem $5 \\times 5$ em escala de cinza ($C_{\\text{in}} = 1$) que é escura ($0$) nas colunas $0$ e $1$, e clara ($10$) nas colunas $2, 3, 4$. Use $P = 0$, $S = 1$, $b = 0$ e o filtro de **Prewitt** detector de borda vertical $W = \\begin{bmatrix} -1 & 0 & 1 \\\\ -1 & 0 & 1 \\\\ -1 & 0 & 1 \\end{bmatrix}$ (no filtro de Sobel, a linha central teria pesos $[-2, 0, 2]$).',
              'Calcule a dimensão de saída: $H_{\\text{out}} = W_{\\text{out}} = \\lfloor (5 + 0 - 3)/1 \\rfloor + 1 = 3$, portanto $Y \\in \\mathbb{R}^{3 \\times 3}$.',
              'Posição $(0, 0)$ (janela nas colunas $0..2$, valores $[0, 0, 10]$ por linha): cada linha contribui $(-1)(0) + 0(0) + (+1)(10) = 10$; somando as 3 linhas, $Y[0, 0] = 30$ (borda forte!).',
              'Posição $(0, 1)$ (janela nas colunas $1..3$, valores $[0, 10, 10]$ por linha): cada linha contribui $(-1)(0) + 0(10) + (+1)(10) = 10$; somando as 3 linhas, $Y[0, 1] = 30$.',
              'Posição $(0, 2)$ (janela nas colunas $2..4$, região uniforme $[10, 10, 10]$): cada linha contribui $(-1)(10) + 0(10) + (+1)(10) = 0$; somando as 3 linhas, $Y[0, 2] = 0$ (nenhuma borda!).',
            ],
            conclusion:
              'Todas as linhas do mapa de saída $3 \\times 3$ resultam em $[30, 30, 0]$: o filtro acendeu exclusivamente sobre a transição escuro $\\to$ claro e silenciou completamente a região plana.',
          },
        },
        codeExample: {
          title: 'Convolução 2D, MaxPool e Economia de Parâmetros do Bloco Bottleneck em NumPy',
          language: 'python',
          description:
            'Implementamos `conv2d` e `max_pool2d` na mão em NumPy, aplicamos o filtro de Prewitt do exemplo resolvido, reduzimos o mapa com ReLU + MaxPool e comparamos parâmetros da Conv $3 \\times 3$ vs. bloco Bottleneck da ResNet.',
          code: `import numpy as np

def conv2d(img, kernel, stride=1, padding=0):
    if padding > 0:
        img = np.pad(img, ((padding, padding), (padding, padding)), mode="constant")
    H, W = img.shape
    K, _ = kernel.shape
    out_h = (H - K) // stride + 1
    out_w = (W - K) // stride + 1
    out = np.zeros((out_h, out_w))
    for i in range(out_h):
        for j in range(out_w):
            patch = img[i*stride : i*stride+K, j*stride : j*stride+K]
            out[i, j] = np.sum(patch * kernel)
    return out

def max_pool2d(feat, size=2, stride=2):
    H, W = feat.shape
    out_h = (H - size) // stride + 1
    out_w = (W - size) // stride + 1
    out = np.zeros((out_h, out_w))
    for i in range(out_h):
        for j in range(out_w):
            out[i, j] = np.max(feat[i*stride : i*stride+size, j*stride : j*stride+size])
    return out

# Imagem 5x5 com borda vertical entre colunas 1 e 2
img = np.zeros((5, 5))
img[:, 2:] = 10.0

prewitt_v = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], dtype=float)
feat = conv2d(img, prewitt_v)
print("Mapa de bordas verticais Prewitt (3x3):")
print(feat.astype(int))

# Same padding (5x5) + ReLU + MaxPool 2x2 (stride 2 -> 2x2)
feat_same = np.maximum(0.0, conv2d(img, prewitt_v, padding=1))
pooled = max_pool2d(feat_same, size=2, stride=2)
print("Após padding=1, ReLU e MaxPool 2x2 (2x2):")
print(pooled.astype(int))

# Comparação de parâmetros: Conv 3x3 (256->256) vs ResNet Bottleneck (256->64->64->256)
params_plain = 256 * 256 * 3 * 3
params_bottleneck = (256 * 64 * 1 * 1) + (64 * 64 * 3 * 3) + (64 * 256 * 1 * 1)
print(f"Conv 3x3 direta  : {params_plain:,} parâmetros")
print(f"ResNet Bottleneck: {params_bottleneck:,} parâmetros ({params_plain / params_bottleneck:.2f}x menor)")`,
          expectedOutput: `Mapa de bordas verticais Prewitt (3x3):
[[30 30  0]
 [30 30  0]
 [30 30  0]]
Após padding=1, ReLU e MaxPool 2x2 (2x2):
[[30 30]
 [30 30]]
Conv 3x3 direta  : 589,824 parâmetros
ResNet Bottleneck: 69,632 parâmetros (8.47x menor)`,
        },
        commonPitfalls: [
          {
            myth: 'Usar kernels maiores como $7 \\times 7$ ou $9 \\times 9$ em todas as camadas sempre melhora a CNN.',
            reality:
              'Kernels densos grandes explodem o custo quadrático em $K^2$ sem ganho proporcional. Na prática, ou empilhamos kernels $3 \\times 3$ (mais não-linearidades e menos pesos) ou usamos kernels grandes apenas em modo *depthwise* (como no ConvNeXt).',
          },
          {
            myth: 'CNNs são automaticamente invariantes à rotação e mudança de escala.',
            reality:
              'Convoluções padrão são equivariantes apenas à **translação** (mover na horizontal/vertical). Se uma imagem for girada em $90^\\circ$ ou ampliada $3\\times$, a CNN só generaliza se tiver visto essas variações no treino (*data augmentation*).',
          },
          {
            myth: 'O campo receptivo efetivo de uma CNN é exatamente igual ao seu campo receptivo teórico máximo.',
            reality:
              'Luo et al. (2016) provaram que o **campo receptivo efetivo** segue uma distribuição gaussiana concentrada no centro e é bem menor que o limite teórico — motivando conexões residuais, atenção global e kernels depthwise maiores.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a dimensão espacial de saída de uma imagem $32 \\times 32$ passando por uma convolução com kernel $K = 5$, padding $P = 2$ e stride $S = 2$?',
            options: [
              '$14 \\times 14$, descontando a perda nas bordas pelo kernel $5 \\times 5$.',
              '$15 \\times 15$, pois a divisão inteira $(32 + 4 - 5)/2$ resulta exatamente em $15$.',
              '$16 \\times 16$, seguindo $\\lfloor (32 + 2 \\cdot 2 - 5)/2 \\rfloor + 1 = 16$.',
              '$17 \\times 17$, somando o padding dos dois lados antes de aplicar o passo $2$.',
            ],
            correctIndex: 2,
            explanation:
              'Aplicando a fórmula: $\\lfloor (32 + 2 \\cdot 2 - 5) / 2 \\rfloor + 1 = \\lfloor 31 / 2 \\rfloor + 1 = 15 + 1 = 16$, resultando em $16 \\times 16$.',
          },
          {
            question:
              'Quantos parâmetros (incluindo vieses) possui uma camada `Conv2d` com $C_{\\text{in}} = 16$, $C_{\\text{out}} = 32$ e kernel $3 \\times 3$?',
            options: [
              '$4.640$ ($32$ filtros $\\times (16 \\times 9 + 1)$).',
              '$4.608$ ($32$ filtros $\\times 16 \\times 9$, desconsiderando os vieses).',
              '$4.624$ ($32$ filtros $\\times 16 \\times 9$ somados aos $16$ canais de entrada).',
              '$544$ ($32 \\times 16$ conexões entre canais mais $32$ vieses).',
            ],
            correctIndex: 0,
            explanation:
              'Cada um dos $32$ filtros possui $16 \\times 3 \\times 3 = 144$ pesos mais $1$ viés ($145$ parâmetros). No total: $32 \\times 145 = 4.640$ parâmetros.',
          },
          {
            question:
              'Por que a arquitetura VGG preferiu empilhar duas convoluções $3 \\times 3$ em vez de usar uma única convolução $5 \\times 5$?',
            options: [
              'Porque duas camadas $3 \\times 3$ eliminam a necessidade de padding para preservar a resolução espacial.',
              'Porque filtros $5 \\times 5$ quebram a equivariância à translação quando combinados com Max Pooling.',
              'Porque duas $3 \\times 3$ dobram o campo receptivo para $9 \\times 9$ mantendo exatamente o mesmo número de pesos.',
              'Alcançam o mesmo campo $5 \\times 5$ com menos pesos ($18 < 25$) e uma ReLU extra.',
            ],
            correctIndex: 3,
            explanation:
              'Duas $3 \\times 3$ cobrem a mesma janela $5 \\times 5$ na entrada, economizando $28\\%$ dos parâmetros e tornando a função de decisão mais discriminativa graças à ReLU intermediária.',
          },
        ],
        references: [
          {
            title: 'Very Deep Convolutional Networks for Large-Scale Image Recognition — VGG (Simonyan & Zisserman, 2014)',
            url: 'https://arxiv.org/abs/1409.1556',
            kind: 'paper',
          },
          {
            title: 'Deep Residual Learning for Image Recognition — ResNet (He et al., 2015)',
            url: 'https://arxiv.org/abs/1512.03385',
            kind: 'paper',
          },
          {
            title: 'A ConvNet for the 2020s — ConvNeXt (Liu et al., 2022)',
            url: 'https://arxiv.org/abs/2201.03545',
            kind: 'paper',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 5.3
      // ------------------------------------------------------------------------
      {
        id: 'w5-l3',
        weekId: 5,
        number: '5.3',
        title: 'Vision Transformers (ViT), Patch Embeddings e Aprendizado Contrastivo (CLIP)',
        tagline:
          'Quando imagens passaram a ser lidas como sequências de tokens — e como o CLIP uniu visão e linguagem em um mesmo espaço geométrico.',
        durationMin: 45,
        intuition: {
          hook: 'Em 2020, o paper *"An Image is Worth 16x16 Words"* fez uma aposta ousada: jogar fora todas as convoluções e alimentar uma foto picotada em quadradinhos diretamente em um Transformer de texto. Meses depois, o CLIP conectou imagens e frases no mesmo mapa — inaugurando a era dos modelos multimodais modernos.',
          analogyTitle: 'Quebra-Cabeça numa Mesa Redonda (ViT) + O Atlas Bilíngue (CLIP)',
          analogyBody:
            'Em uma CNN, um pixel no canto superior esquerdo só consegue "conversar" com o canto inferior direito depois de muitas camadas de telefone sem fio. O **Vision Transformer (ViT)** recorta a foto em peças de quebra-cabeça (*patches*) e coloca todas em uma mesa redonda onde cada peça conversa diretamente com todas as outras já na **primeira camada**! Já o **CLIP** cria um atlas bilíngue: ele posiciona fotos e legendas na mesma esfera matemática de modo que a foto de um golden retriever na praia aterrisse colada à frase *"uma foto de um cachorro na praia"* — e longe de *"um caminhão vermelho"*.',
          keyTakeaways: [
            'O ViT fatia uma imagem $H \\times W \\times C$ em $N = (H/P)(W/P)$ patches de tamanho $P \\times P$ e projeta cada um em um vetor $D$ (equivalente a uma \`Conv2d\` com \`kernel_size=P, stride=P\`).',
            'Sem o viés indutivo forte de localidade das CNNs, o ViT precisa de mais dados ou regularização pesada para brilhar, mas escala melhor com datasets massivos e computação.',
            'Como a autoatenção custa $O(N^2)$ no número de patches, dobrar a resolução da imagem quadruplica $N$ e multiplica o custo da atenção por $16\\times$.',
            'O **CLIP** usa perda contrastiva simétrica (**InfoNCE**) sobre pares imagem-texto em batches enormes, habilitando classificação *zero-shot* e servindo de "olhos" para VLM e modelos de difusão.',
          ],
        },
        sections: [
          {
            title: 'Patch Embeddings e uma Prévia Rápida de Autoatenção',
            body: `Antes de fatiar imagens, vale entender em duas linhas o mecanismo que move qualquer Transformer — a **autoatenção** (*self-attention*), cuja matemática completa veremos na Semana 7. Em uma sequência de $N$ vetores (tokens), cada token projeta sua representação em três papéis: uma **consulta** (*Query*, o que ele procura), uma **chave** (*Key*, o que ele anuncia ter) e um **valor** (*Value*, o conteúdo que ele entrega). Cada token compara sua consulta com as chaves de *todos* os $N$ tokens via produto escalar, converte essas afinidades em pesos que somam $1$ (via softmax) e se atualiza como uma média ponderada dos valores. Assim, todo token enxerga a sequência inteira logo na primeira camada — mas comparar todos contra todos gera uma matriz $N \\times N$, custando $O(N^2)$.

Aplicar autoatenção pixel a pixel em uma imagem $224 \\times 224$ geraria $N = 50.176$ tokens — uma matriz $N \\times N$ teria $2{,}5$ bilhões de entradas por cabeça! A sacada de Dosovitskiy et al. (2020) no **Vision Transformer (ViT)** foi agrupar pixels em **patches** não sobrepostos de tamanho $P \\times P$ (tipicamente $P = 16$ ou $P = 14$):

- Uma imagem $224 \\times 224 \\times 3$ vira $N = \\frac{224}{16} \\times \\frac{224}{16} = 14 \\times 14 = 196$ patches.
- Cada patch achatado tem dimensão $16 \\times 16 \\times 3 = 768$ e passa por uma projeção linear $E \\in \\mathbb{R}^{(P^2 C) \\times D}$ para gerar o **patch embedding**.
- Na frente da sequência, opcionalmente adiciona-se um token especial aprendível \`[CLS]\` (total $197$ tokens) para agregar o resumo global da imagem.
- Como a autoatenção sem codificação de ordem é **equivariante à permutação** (embaralhar os patches de entrada apenas embaralha os vetores de saída na mesma ordem, sem noção da grade 2D), soma-se um **embedding posicional** aprendível $\\mathbf{E}_{\\text{pos}} \\in \\mathbb{R}^{(N+1) \\times D}$ para indicar a posição de cada patch.

A partir daí, a sequência entra em blocos Transformer padrão (LayerNorm + Multi-Head Self-Attention + MLP) — exatamente a mesma arquitetura usada em modelos de linguagem!`,
            callout: {
              type: 'math',
              title: 'Equivalência Elegante na Implementação',
              content:
                'Na prática, ninguém recorta patches com loops em Python: dividir a imagem em blocos $P \\times P$ e multiplicar pela matriz $E$ é matematicamente **100% idêntico** a uma única camada \`Conv2d(in_channels=3, out_channels=D, kernel_size=P, stride=P)\` seguida de um *flatten* espacial!',
            },
          },
          {
            title: 'ViT vs. CNN: Viés Indutivo, Escala e Custo Quadrático',
            body: `Por que o ViT não derrotou imediatamente as CNNs em datasets pequenos como CIFAR-10 ou mesmo ImageNet-1k puro? A resposta é um conceito central de Machine Learning: **viés indutivo**.
- **CNNs têm viés indutivo forte:** localidade e equivariância à translação vêm "embutidas de fábrica" na arquitetura. Isso ajuda muito quando há poucos dados, mas pode atuar como um teto quando há bilhões de imagens.
- **ViTs têm viés indutivo mínimo:** eles precisam *aprender a partir dos dados* que patches vizinhos costumam estar correlacionados! Quando treinados em conjuntos gigantes (JFT-300M, LAION, DataComp) ou com receitas fortes de *augmentation* e destilação (como o **DeiT**), os ViTs ultrapassam CNNs e aproveitam o campo receptivo **global** desde a camada 1.

O grande ponto de atenção do ViT é a **resolução**: se aumentarmos uma foto de $224 \\times 224$ para $448 \\times 448$ com $P = 16$, o número de patches salta de $196$ para $784$ ($4\\times$), e o custo quadrático $O(N^2)$ da autoatenção salta $16\\times$! Arquiteturas como **Swin Transformer** (atenção em janelas locais deslocadas) e encoders de resolução dinâmica (como **Qwen2-VL** e **SigLIP 2 NaFlex**, que preservam a proporção original da imagem com número variável de patches) foram criados justamente para domar essa escalabilidade.`,
            callout: {
              type: 'warning',
              title: 'Cuidado com Imagens de Alta Resolução em ViTs',
              content:
                'Em tarefas como leitura de documentos (OCR) ou detecção de objetos minúsculos, redimensionar uma foto $2000 \\times 2000$ para $224 \\times 224$ destrói letras pequenas! VLMs modernos resolvem isso com resolução nativa dinâmica (como Qwen2-VL) ou dividindo imagens grandes em múltiplos *tiles* (sub-imagens) mais uma miniatura global.',
            },
          },
          {
            title: 'Aprendizado Contrastivo Multimodal: CLIP e Classificação Zero-Shot',
            body: `Modelos supervisionados clássicos do ImageNet ficam presos a uma lista fixa de 1.000 classes fechadas. Em 2021, a OpenAI apresentou o **CLIP (*Contrastive Language-Image Pre-training*)**, treinado em **400 milhões de pares (imagem, legenda)** coletados da internet sem rótulos manuais tradicionais.

A arquitetura possui dois encoders independentes:
1. Um **Encoder de Imagem** $f_I$ (geralmente um ViT) que mapeia cada foto para um vetor L2-normalizado $\\mathbf{v}_i \\in \\mathbb{R}^D$ ($\\|\\mathbf{v}_i\\|_2 = 1$).
2. Um **Encoder de Texto** $f_T$ (um Transformer causal) que mapeia cada legenda para um vetor L2-normalizado $\\mathbf{t}_i \\in \\mathbb{R}^D$ ($\\|\\mathbf{t}_i\\|_2 = 1$).

Em um mini-batch de $N$ pares corretos (no CLIP original, $N = 32.768$!), calculamos a matriz $N \\times N$ de similaridades de cosseno $S_{ij} = \\mathbf{v}_i^\\top \\mathbf{t}_j$, escalada por uma temperatura aprendível $\\tau$. A perda **InfoNCE simétrica** aplica entropia cruzada nas linhas (dado a imagem $i$, acerte o texto $i$ dentre os $N$) e nas colunas (dado o texto $i$, acerte a imagem $i$): isso puxa os pares corretos da diagonal para perto e empurra os $N^2 - N$ pares errados para longe!

O resultado poderoso é a **classificação zero-shot**: para classificar um objeto nunca visto como classe fixa, basta codificar descrições textuais como \`"uma foto de um {classe}"\` e escolher a classe com maior similaridade de cosseno com a imagem! Hoje, encoders visuais estilo CLIP e **SigLIP** (que substitui softmax por perda sigmoide par-a-par) alimentam modelos visão-linguagem abertos como **LLaVA** e **PaliGemma**, enquanto geradores como o **Stable Diffusion v1** usam o **codificador de texto** do CLIP para transformar prompts escritos em vetores de condicionamento.`,
            callout: {
              type: 'fun',
              title: 'Templates de Texto no CLIP Zero-Shot',
              content:
                'Os autores do CLIP mostraram que codificar apenas a palavra isolada `"cachorro"` tinha acurácia menor do que usar frases contextuais como `"a photo of a dog, a type of pet"` — porque legendas reais da internet quase nunca são palavras soltas. Fazer a média dos embeddings de vários templates elevou a acurácia zero-shot no ImageNet em vários pontos percentuais.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Perda Contrastiva Simétrica do CLIP (InfoNCE)',
          formulaLatex:
            '\\mathcal{L}_i^{I \\to T} = -\\log \\frac{\\exp\\!\\left(\\mathbf{v}_i^\\top \\mathbf{t}_i / \\tau\\right)}{\\sum_{j=1}^{N} \\exp\\!\\left(\\mathbf{v}_i^\\top \\mathbf{t}_j / \\tau\\right)}, \\qquad \\mathcal{L}_{\\text{CLIP}} = \\frac{1}{2N}\\sum_{i=1}^{N}\\left(\\mathcal{L}_i^{I \\to T} + \\mathcal{L}_i^{T \\to I}\\right)',
          explanation:
            'Assumindo embeddings normalizados ($\\|\\mathbf{v}_i\\|_2 = \\|\\mathbf{t}_j\\|_2 = 1$), o produto escalar $\\mathbf{v}_i^\\top \\mathbf{t}_j$ é exatamente a similaridade de cosseno. A divisão pela temperatura $\\tau > 0$ controla o quão afiada é a distribuição softmax: $\\tau$ menor amplifica pequenas diferenças de cosseno e pune mais fortemente negativos difíceis.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{v}_i, \\mathbf{t}_j',
              meaning: 'Embeddings L2-normalizados da imagem $i$ e do texto $j$',
              intuition: 'Pontos sobre a mesma hiperesfera unitária de significados.',
            },
            {
              symbol: '\\mathbf{v}_i^\\top \\mathbf{t}_j',
              meaning: 'Similaridade de cosseno entre imagem $i$ e texto $j$ (em $[-1, 1]$)',
              intuition: 'Mede o alinhamento angular: $+1$ é match perfeito, $0$ é sem relação.',
            },
            {
              symbol: '\\tau',
              meaning: 'Parâmetro de temperatura aprendível ($\\tau = e^{-\\text{logit\\_scale}}$)',
              intuition: 'Um botão de contraste que ajusta a confiança da softmax.',
            },
            {
              symbol: 'N',
              meaning: 'Tamanho do mini-batch de pares imagem-texto',
              intuition: 'Cada par positivo compete contra $N - 1$ negativos no mesmo batch.',
            },
          ],
          workedExample: {
            title: 'Calculando a Perda InfoNCE do CLIP em um Batch $N = 2$',
            steps: [
              'Considere $N = 2$ pares (1: gato, 2: carro) com matriz de similaridade de cosseno $S = \\begin{bmatrix} 0.8 & 0.2 \\\\ 0.1 & 0.9 \\end{bmatrix}$ e temperatura $\\tau = 0.5$.',
              'Divida $S$ por $\\tau = 0.5$ (multiplicar por $2$) para obter a matriz de logits: $L = \\begin{bmatrix} 1.6 & 0.4 \\\\ 0.2 & 1.8 \\end{bmatrix}$.',
              'Direção Imagem $\\to$ Texto (linhas): na linha 1, $p_{11} = \\frac{e^{1.6}}{e^{1.6} + e^{0.4}} = \\frac{1}{1 + e^{-1.2}} \\approx 0.7685 \\implies \\mathcal{L}_1^{I\\to T} = -\\ln(0.7685) \\approx 0.2633$. Na linha 2, $p_{22} = \\frac{1}{1 + e^{-1.6}} \\approx 0.8320 \\implies \\mathcal{L}_2^{I\\to T} = -\\ln(0.8320) \\approx 0.1839$.',
              'Direção Texto $\\to$ Imagem (colunas): na coluna 1, $q_{11} = \\frac{e^{1.6}}{e^{1.6} + e^{0.2}} = \\frac{1}{1 + e^{-1.4}} \\approx 0.8022 \\implies \\mathcal{L}_1^{T\\to I} \\approx 0.2204$. Na coluna 2, $q_{22} = \\frac{e^{1.8}}{e^{0.4} + e^{1.8}} = \\frac{1}{1 + e^{-1.4}} \\approx 0.8022 \\implies \\mathcal{L}_2^{T\\to I} \\approx 0.2204$.',
              'Média simétrica final: $\\mathcal{L}_{\\text{CLIP}} = \\frac{1}{2}\\left(\\frac{0.2633 + 0.1839}{2} + \\frac{0.2204 + 0.2204}{2}\\right) = \\frac{0.2236 + 0.2204}{2} \\approx 0.2220$.',
            ],
            conclusion:
              'A perda simétrica obriga o modelo a acertar nos dois sentidos — achar a legenda certa para cada foto E achar a foto certa para cada legenda — evitando atalhos triviais.',
          },
        },
        codeExample: {
          title: 'ViT Patchify + Perda Contrastiva CLIP e Classificação Zero-Shot em NumPy',
          language: 'python',
          description:
            'Fatiamento de imagem em patches como no ViT, cálculo exato da perda InfoNCE simétrica do CLIP e classificação zero-shot via similaridade de cosseno.',
          code: `import numpy as np

# 1) ViT Patch Embedding: imagem (H=224, W=224, C=3) -> patches P=16 -> dim D=768
H, W, C, P, D = 224, 224, 3, 16, 768
rng = np.random.default_rng(0)
image = rng.normal(size=(H, W, C))
# Reshape em (14, 16, 14, 16, 3) -> transpor -> (196, 768)
patches = image.reshape(H // P, P, W // P, P, C).transpose(0, 2, 1, 3, 4).reshape(-1, P * P * C)
E_proj = rng.normal(0.0, 1.0 / np.sqrt(P * P * C), size=(P * P * C, D))
cls_token = np.zeros((1, D))
pos_embed = rng.normal(0.0, 0.02, size=(patches.shape[0] + 1, D))
tokens = np.vstack([cls_token, patches @ E_proj]) + pos_embed
print("ViT tokens shape (CLS + 196 patches, D):", tokens.shape)

# 2) Perda contrastiva simétrica CLIP (InfoNCE) no exemplo N=2
def cross_entropy_diag(logits):
    shifted = logits - logits.max(axis=1, keepdims=True)
    log_probs = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    return -np.mean(np.diag(log_probs))

S = np.array([[0.8, 0.2], [0.1, 0.9]])
tau = 0.5
logits = S / tau
loss_i2t = cross_entropy_diag(logits)
loss_t2i = cross_entropy_diag(logits.T)
loss_clip = 0.5 * (loss_i2t + loss_t2i)
print(f"Loss I->T: {loss_i2t:.4f} | Loss T->I: {loss_t2i:.4f} | CLIP Loss: {loss_clip:.4f}")

# 3) Classificação Zero-Shot de uma imagem contra 3 prompts de texto
img_emb = np.array([0.85, 0.50, 0.16])
img_emb /= np.linalg.norm(img_emb)
prompts = ["foto de um gato", "foto de um carro", "foto de uma praia"]
txt_embs = np.array([[0.88, 0.45, 0.14], [-0.40, 0.10, 0.91], [0.20, 0.95, 0.24]])
txt_embs /= np.linalg.norm(txt_embs, axis=1, keepdims=True)

sims = (img_emb @ txt_embs.T) / 0.1
probs = np.exp(sims - sims.max())
probs /= probs.sum()
for p_txt, pr in zip(prompts, probs):
    print(f"Zero-Shot '{p_txt:18s}': {pr*100:5.2f}%")`,
          expectedOutput: `ViT tokens shape (CLS + 196 patches, D): (197, 768)
Loss I->T: 0.2236 | Loss T->I: 0.2204 | CLIP Loss: 0.2220
Zero-Shot 'foto de um gato   ': 95.85%
Zero-Shot 'foto de um carro  ':  0.00%
Zero-Shot 'foto de uma praia ':  4.15%`,
        },
        commonPitfalls: [
          {
            myth: 'Vision Transformers sempre superam CNNs, mesmo em datasets pequenos de alguns milhares de imagens.',
            reality:
              'Sem pré-treino massivo ou forte *data augmentation*, ViTs sofrem overfitting muito mais fácil que CNNs por não possuírem localidade e equivariância embutidas. Em datasets pequenos treinados do zero, CNNs (ou ViTs pré-treinados via fine-tuning) costumam vencer.',
          },
          {
            myth: 'O CLIP é um modelo generativo capaz de escrever legendas ou desenhar imagens sozinho.',
            reality:
              'O CLIP é estritamente um modelo de **alinhamento / representação** (dois encoders). Ele mede similaridade entre imagem e texto; para gerar imagens (Stable Diffusion) ou conversar sobre fotos (LLaVA), seus embeddings são conectados a modelos geradores separados.',
          },
          {
            myth: 'No aprendizado contrastivo do CLIP, o tamanho do batch não importa — qualquer batch pequeno funciona igual.',
            reality:
              'Na perda InfoNCE padrão, os exemplos negativos vêm do próprio mini-batch! Batches maiores (como 16k–32k) aumentam a chance de incluir negativos difíceis e melhoram drasticamente a qualidade das representações (embora variantes como SigLIP reduzam essa dependência).',
          },
        ],
        miniQuiz: [
          {
            question:
              'Uma imagem $224 \\times 224 \\times 3$ entra em um ViT com tamanho de patch $P = 16$ e token `[CLS]`. Quantos tokens a sequência final possui?',
            options: [
              '$196$ tokens, pois o token `[CLS]` substitui o primeiro patch do canto superior esquerdo.',
              '$197$ tokens ($14 \\times 14 = 196$ patches visuais mais $1$ token `[CLS]`).',
              '$589$ tokens, correspondendo a $196$ patches por canal RGB mais o token `[CLS]`.',
              '$768$ tokens, pois cada patch $16 \\times 16 \\times 3$ é dividido em um token por pixel.',
            ],
            correctIndex: 1,
            explanation:
              'São $(224/16) \\times (224/16) = 14 \\times 14 = 196$ patches visuais (cada um já combinando os 3 canais RGB em um vetor de $768$ valores) mais $1$ token `[CLS]`, totalizando $197$ tokens na sequência.',
          },
          {
            question:
              'Se você dobrar a largura e a altura de uma imagem mantendo o mesmo tamanho de patch $P$ em um ViT padrão, o que acontece com o custo da matriz de autoatenção $N \\times N$?',
            options: [
              'Dobra ($2\\times$), pois o comprimento efetivo cresce linearmente com a altura da imagem.',
              'Quadruplica ($4\\times$), acompanhando exatamente o aumento de $4\\times$ na área e no número de patches.',
              'Aumenta $16\\times$, pois o número de patches $N$ quadruplica e a atenção cresce com $N^2$.',
              'Permanece constante, pois a projeção linear de entrada sempre mapeia qualquer foto para $196$ tokens.',
            ],
            correctIndex: 2,
            explanation:
              'Dobrar largura e altura multiplica a área (e logo o número de patches $N$) por $4$. Como a autoatenção é $O(N^2)$, o custo cresce por $4^2 = 16\\times$!',
          },
          {
            question:
              'Como o CLIP consegue classificar categorias de imagens que nunca apareceram como rótulos fixos durante o treinamento (*zero-shot*)?',
            options: [
              'Codificando descrições textuais das classes candidatas e escolhendo a de maior cosseno com a imagem.',
              'Executando uma camada de fine-tuning rápido nos últimos blocos do ViT usando cada nome de classe como alvo.',
              'Gerando imagens sintéticas de referência para cada texto candidato e comparando os pixels por distância L2.',
              'Aplicando um tokenizador BPE diretamente nos pixels da foto para casar subpalavras com o dicionário.',
            ],
            correctIndex: 0,
            explanation:
              'Como imagens e textos vivem no mesmo espaço vetorial alinhado, qualquer lista arbitrária de nomes ou frases vira instantaneamente os "pesos" de um classificador linear sobre o embedding da imagem.',
          },
        ],
        references: [
          {
            title: 'An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale — ViT (Dosovitskiy et al., 2020)',
            url: 'https://arxiv.org/abs/2010.11929',
            kind: 'paper',
          },
          {
            title: 'Learning Transferable Visual Models From Natural Language Supervision — CLIP (Radford et al., 2021)',
            url: 'https://arxiv.org/abs/2103.00020',
            kind: 'paper',
          },
          {
            title: "Qwen2-VL: Enhancing Vision-Language Model's Perception of the World at Any Resolution (Wang et al., 2024)",
            url: 'https://arxiv.org/abs/2409.12191',
            kind: 'paper',
          },
          {
            title: 'SigLIP 2: Multilingual Vision-Language Encoders with Improved Semantic Understanding, Localization, and Dense Features (Tschannen et al., 2025)',
            url: 'https://arxiv.org/abs/2502.14786',
            kind: 'paper',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 5.4
      // ------------------------------------------------------------------------
      {
        id: 'w5-l4',
        weekId: 5,
        number: '5.4',
        title: 'Transfer Learning e Data Augmentation: Reaproveitando ResNets e ViTs',
        tagline:
          'Como obter alto desempenho com poucas imagens sem treinar do zero: congelar e descongelar camadas, taxas diferenciais e aumentação de dados.',
        durationMin: 45,
        intuition: {
          hook: 'Treinar uma ResNet-50 ou um Vision Transformer do zero exige centenas de milhares de imagens e muitas horas de GPU. Na prática de empresas e hospitais, quase sempre há apenas algumas centenas ou milhares de fotos rotuladas.',
          analogyTitle: 'O Fotógrafo Experiente Aprendendo a Classificar Pássaros Raros',
          analogyBody:
            'Se você contratar um fotógrafo que já passou anos observando o mundo para identificar dez espécies raras de aves, não precisa ensiná-lo de novo o que é uma borda, uma sombra ou uma textura de pena. Esse olhar treinado é o **backbone pré-treinado**. Primeiro ensinamos apenas o catálogo novo de nomes (**cabeça classificadora**); depois refinamos o olhar dele para detalhes sutis das penas (**fine-tuning**). E, para ele não decorar apenas cinco fotos de livro sempre no mesmo ângulo, mostramos recortes, variações de luz e giros plausíveis (**data augmentation**).',
          keyTakeaways: [
            '**Transfer Learning** reaproveita pesos de uma rede pré-treinada em uma base massiva (como ImageNet), substituindo apenas a cabeça classificadora para o número de classes do novo problema.',
            'Comece congelando o backbone (**linear probing**) para treinar a cabeça nova sem destruir os filtros úteis; só depois descongele blocos com taxa de aprendizado menor (**fine-tuning**).',
            'Em **ResNets**, atenção à BatchNorm em batches pequenos; em **ViTs**, mudar a resolução exige interpolar embeddings posicionais e usar **AdamW** com *layer-wise LR decay*.',
            '**Data Augmentation** (recortes, cor, **Mixup**, **CutMix**) amplia artificialmente o treino, mas nunca deve ser aplicada na validação nem violar invariâncias do domínio.',
          ],
        },
        sections: [
          {
            title: 'Por que Transfer Learning Funciona: Da Borda Genérica ao Objeto Específico',
            body: `Yosinski et al. (2014) demonstraram empiricamente uma propriedade valiosa das redes profundas de visão: as camadas iniciais aprendem detectores **genéricos** (bordas orientadas, contrastes de cor, texturas simples) que servem tanto para fotos de carros quanto para exames médicos ou imagens de satélite. Apenas as camadas finais se especializam nas classes exatas do treino original.

Por isso, em vez de inicializar pesos aleatórios do zero, pegamos um modelo já treinado (**backbone** — por exemplo, uma \`ResNet-50\` ou \`ViT-B/16\` pré-treinado no ImageNet) e seguimos três passos iniciais:
1. **Substituir a cabeça classificadora:** trocamos a última camada linear (\`model.fc\` na ResNet ou \`model.heads.head\` no ViT) de $1.000$ saídas para o número de classes $C$ da nossa tarefa.
2. **Alinhar o pré-processamento:** aplicamos a **mesma normalização de média e desvio-padrão** por canal RGB usada no pré-treino (no ImageNet padrão, média \`[0.485, 0.456, 0.406]\` e desvio \`[0.229, 0.224, 0.225]\`). Entrar com pixels na escala errada desloca todas as ativações de entrada!
3. **Escolher quanto adaptar:** dependendo do tamanho do dataset e da distância visual em relação ao pré-treino, congelamos todo o backbone ou descongelamos parte dele.`,
            callout: {
              type: 'warning',
              title: 'Normalize Sempre com as Estatísticas do Pré-Treino',
              content:
                'Um erro clássico em Transfer Learning é passar imagens em `[0, 255]` ou normalizadas com média `0.5` para um backbone treinado com as estatísticas do ImageNet. Mesmo sem gerar erro de código, a acurácia inicial despenca porque os filtros da camada 1 recebem distribuições deslocadas.',
            },
          },
          {
            title: 'Congelar, Descongelar e Fine-Tuning de ResNet vs. ViT',
            body: `Existem dois regimes principais de adaptação — e na prática costumamos encadeá-los em duas etapas:
- **Etapa 1 — Extração de features (*linear probing*):** congelamos todos os pesos do backbone (\`param.requires_grad = False\`) e treinamos apenas a nova cabeça classificadora. Como a cabeça começa aleatória, seus gradientes iniciais são grandes e ruidosos; congelar o backbone impede que esses gradientes degradem filtros pré-treinados úteis. Com poucas centenas de imagens, essa etapa sozinha já costuma superar de longe qualquer rede treinada do zero.
- **Etapa 2 — Descongelamento e *fine-tuning*:** uma vez que a cabeça convergiu, descongelamos os últimos blocos (ou o backbone inteiro) usando uma taxa de aprendizado **$5\\times$ a $20\\times$ menor** no backbone do que na cabeça (**taxas diferenciais**). Uma extensão muito usada em ViTs é o **decaimento por camada** (*layer-wise LR decay*), que multiplica a taxa de aprendizado por um fator $\\gamma \\in (0, 1)$ a cada bloco que recuamos em direção à entrada.

Na prática, **ResNet** e **ViT** pedem cuidados específicos durante o fine-tuning:
- **ResNet:** usa \`BatchNorm\`. Se o seu *batch size* for muito pequeno (ex.: $B \\le 8$), as médias e variâncias de cada lote ficam ruidosas; nesses casos, é comum manter as camadas de BatchNorm em modo \`eval()\` mesmo durante o fine-tuning, preservando as estatísticas do pré-treino.
- **ViT:** usa \`LayerNorm\` (imune a batches pequenos), responde melhor a **AdamW** com aquecimento (*warmup*) e decaimento cosseno, e permite mudar a resolução da imagem (ex.: de $224 \\times 224$ para $384 \\times 384$) interpolando os embeddings posicionais 2D para a nova grade de patches.`,
            callout: {
              type: 'tip',
              title: 'Regra Prática pelo Tamanho do Dataset',
              content:
                'Poucas centenas de imagens parecidas com o pré-treino $\\to$ **congele o backbone** e treine só a cabeça (ou descongele só o último estágio). Milhares de imagens ou domínio bem distinto (ex.: raio-X, microscopia) $\\to$ aqueça a cabeça por poucas épocas e faça **fine-tuning completo** com taxa de aprendizado baixa no backbone.',
            },
          },
          {
            title: 'Data Augmentation: Invariâncias, Mixup e CutMix',
            body: `**Data Augmentation** (aumentação de dados) gera variações sintéticas das imagens de **treino** em tempo real — ensinando à rede quais mudanças **não** alteram a classe do objeto e combatendo overfitting em bases pequenas:
- **Transformações geométricas e fotométricas:** recorte com redimensionamento (\`RandomResizedCrop\`), espelhamento horizontal (\`RandomHorizontalFlip\`), pequenas rotações e ajustes de brilho/contraste/saturação (\`ColorJitter\`). Políticas automáticas como **RandAugment** sorteiam combinações dessas operações com magnitude controlada.
- **Mixup (Zhang et al., 2017):** combina duas imagens de treino e seus rótulos one-hot por média ponderada $\\tilde{\\mathbf{x}} = \\lambda \\mathbf{x}_i + (1-\\lambda)\\mathbf{x}_j$ e $\\tilde{\\mathbf{y}} = \\lambda \\mathbf{y}_i + (1-\\lambda)\\mathbf{y}_j$. Força transições suaves entre classes e reduz excesso de confiança.
- **CutMix (Yun et al., 2019):** recorta um retângulo de uma imagem e cola sobre outra, misturando os rótulos na proporção exata da área colada — preservando texturas nítidas e forçando a rede a reconhecer objetos mesmo parcialmente ocluídos.

Duas regras inegociáveis evitam desastres silenciosos: (1) **jamais aplique augmentations aleatórias na validação ou no teste** (use apenas redimensionamento e recorte central determinísticos); (2) **respeite o domínio** — espelhar horizontalmente o dígito \`6\`, uma seta de trânsito \`←\` ou uma radiografia de tórax muda o significado real do exemplo!`,
            callout: {
              type: 'warning',
              title: 'Quando a Augmentation Quebra o Problema',
              content:
                'Em classificação de doenças de folhas por cor amarelada, um `ColorJitter` forte demais pode confundir folha saudável com doente. Em leitura de texto (OCR), espelhamento horizontal destrói as letras. Sempre inspecione visualmente um lote após as augmentations antes de treinar!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Mixup (Rótulos Suaves) e Layer-Wise Learning Rate Decay',
          formulaLatex:
            '\\tilde{\\mathbf{x}} = \\lambda \\mathbf{x}_i + (1 - \\lambda)\\mathbf{x}_j, \\qquad \\tilde{\\mathbf{y}} = \\lambda \\mathbf{y}_i + (1 - \\lambda)\\mathbf{y}_j, \\qquad \\eta_d = \\eta_0 \\cdot \\gamma^d',
          explanation:
            'No Mixup, sorteia-se $\\lambda \\sim \\operatorname{Beta}(\\alpha, \\alpha)$ em $[0, 1]$ para interpolar linearmente tanto as imagens quanto seus vetores de rótulo, treinando com entropia cruzada suave $-\\sum_c \\tilde{y}_c \\ln p_c$. No decaimento de taxa de aprendizado por camada (*layer-wise LR decay*), a cabeça ($d = 0$) usa taxa $\\eta_0$ e cada bloco mais próximo da entrada ($d = 1, 2, \\dots$) tem a taxa multiplicada por $\\gamma \\in (0, 1)$, preservando representações genéricas iniciais.',
          symbolGlossary: [
            {
              symbol: '\\lambda \\in [0, 1]',
              meaning: 'Coeficiente de mistura sorteado de uma distribuição $\\operatorname{Beta}(\\alpha, \\alpha)$',
              intuition: 'Define o peso da primeira imagem em relação à segunda na mistura.',
            },
            {
              symbol: '\\tilde{\\mathbf{x}}, \\tilde{\\mathbf{y}}',
              meaning: 'Imagem virtual misturada e vetor de rótulo suave correspondente',
              intuition: 'Um exemplo sintético intermediário que suaviza a fronteira entre classes.',
            },
            {
              symbol: '\\eta_0, \\eta_d',
              meaning: 'Taxa de aprendizado na cabeça ($d=0$) e no estágio a profundidade $d$ da cabeça',
              intuition: 'Permite atualizar rápido a camada nova e devagar os filtros pré-treinados.',
            },
            {
              symbol: '\\gamma \\in (0, 1)',
              meaning: 'Fator de decaimento por camada ou estágio',
              intuition: 'Quanto menor $\\gamma$, mais protegidas ficam as camadas iniciais do backbone.',
            },
          ],
          workedExample: {
            title: 'Calculando Mixup, Perda Suave e Taxas Diferenciais na Mão',
            steps: [
              'Considere duas imagens de 3 classes: imagem $i$ da classe 0 ($\\mathbf{y}_i = [1, 0, 0]$) e imagem $j$ da classe 1 ($\\mathbf{y}_j = [0, 1, 0]$), com coeficiente de mistura $\\lambda = 0{,}7$.',
              'Se o pixel $(0,0)$ vale $200$ na imagem $i$ e $100$ na imagem $j$, o pixel misturado vale $\\tilde{x} = 0{,}7(200) + 0{,}3(100) = 140 + 30 = 170$.',
              'O rótulo suave correspondente é $\\tilde{\\mathbf{y}} = 0{,}7[1,0,0] + 0{,}3[0,1,0] = [0{,}7,\\ 0{,}3,\\ 0]$.',
              'Suponha que a rede preveja probabilidades $\\mathbf{p} = [0{,}6,\\ 0{,}3,\\ 0{,}1]$. A entropia cruzada suave vale $\\mathcal{L} = -(0{,}7\\ln 0{,}6 + 0{,}3\\ln 0{,}3) \\approx -(0{,}7 \\times (-0{,}5108) + 0{,}3 \\times (-1{,}2040)) = 0{,}3576 + 0{,}3612 = 0{,}7188$.',
              'Para o fine-tuning com taxas diferenciais, defina $\\eta_0 = 1{,}0 \\times 10^{-3}$ na cabeça e $\\gamma = 0{,}5$ por estágio: cabeça ($d=0$) usa $1{,}0 \\times 10^{-3}$; bloco superior ($d=1$) usa $5{,}0 \\times 10^{-4}$; bloco médio ($d=2$) usa $2{,}5 \\times 10^{-4}$; camada inicial ($d=3$) usa $1{,}25 \\times 10^{-4}$.',
            ],
            conclusion:
              'O Mixup exige previsões proporcionais à mistura (evitando confiança extrema de $99{,}9\\%$), enquanto o decaimento $\\gamma^d$ concentra os maiores ajustes na cabeça e protege os filtros iniciais do backbone.',
          },
        },
        codeExample: {
          title: 'Transfer Learning (Congelar vs. Fine-Tuning) e Mixup na Prática em NumPy',
          language: 'python',
          description:
            'Simulamos um backbone pré-treinado em um domínio fonte multitarefa (600 exemplos) transferido para um domínio alvo pequeno (20 exemplos de treino), comparando treino do zero, backbone congelado e fine-tuning com taxas diferenciais — além de conferir a conta de Mixup.',
          code: `import numpy as np

rng = np.random.default_rng(7)

# Domínio fonte multitarefa (600 exemplos, 8 atributos) compartilha features latentes com o alvo pequeno (20 exemplos)
W_true_feat = rng.normal(0, 1.0, size=(20, 6))
W_src_heads = rng.normal(0, 1.0, size=(6, 8))
w_tgt_head = rng.normal(0, 1.2, size=(6, 1))

def make_source(n):
    X = rng.normal(0, 1.0, size=(n, 20))
    H = np.tanh(X @ W_true_feat)
    Y = (H @ W_src_heads > 0).astype(float)
    return X, Y

def make_target(n, shift=0.25):
    X = rng.normal(0, 1.0, size=(n, 20))
    H = np.tanh(X @ (W_true_feat + shift))
    y = (H @ w_tgt_head > 0).astype(float)
    return X, y

X_src, Y_src = make_source(600)
X_tr, y_tr = make_target(20)
X_val, y_val = make_target(400)

sigmoid = lambda z: 1.0 / (1.0 + np.exp(-np.clip(z, -20, 20)))

def train_mlp(X, Y, W1_init, W2_init, lr_backbone, lr_head, steps=300, wd=1e-3):
    W1, W2 = W1_init.copy(), W2_init.copy()
    for _ in range(steps):
        h = np.tanh(X @ W1)
        p = sigmoid(h @ W2)
        dz2 = (p - Y) / len(X)
        dW2 = h.T @ dz2
        if lr_backbone > 0:
            dh = (dz2 @ W2.T) * (1.0 - h ** 2)
            dW1 = X.T @ dh
            W1 -= lr_backbone * (dW1 + wd * W1)
        W2 -= lr_head * (dW2 + wd * W2)
    return W1, W2

def acc(X, y, W1, W2):
    return float(np.mean((sigmoid(np.tanh(X @ W1) @ W2) >= 0.5) == y))

# Pré-treino do backbone no domínio fonte multitarefa (8 saídas -> aprende todas as 6 features)
W1_rand = rng.normal(0, 0.3, size=(20, 6))
W2_src_rand = rng.normal(0, 0.3, size=(6, 8))
W2_tgt_rand = rng.normal(0, 0.3, size=(6, 1))
W1_pre, _ = train_mlp(X_src, Y_src, W1_rand, W2_src_rand, lr_backbone=0.6, lr_head=0.6, steps=400)

# 1) Do zero no domínio alvo pequeno (20 exemplos)
W1_s, W2_s = train_mlp(X_tr, y_tr, W1_rand, W2_tgt_rand, lr_backbone=0.5, lr_head=0.5)
# 2) Backbone congelado (linear probing)
W1_f, W2_f = train_mlp(X_tr, y_tr, W1_pre, W2_tgt_rand, lr_backbone=0.0, lr_head=0.5)
# 3) Fine-tuning em 2 fases: cabeça aquecida + descongelamento com LR 10x menor no backbone
W1_ft, W2_ft = train_mlp(X_tr, y_tr, W1_f, W2_f, lr_backbone=0.05, lr_head=0.5, steps=200)

print(f"Treino do zero (20 imgs)   | val_acc = {acc(X_val, y_val, W1_s, W2_s)*100:.1f}%")
print(f"Backbone congelado (probe) | val_acc = {acc(X_val, y_val, W1_f, W2_f)*100:.1f}%")
print(f"Fine-tuning (LR 10x menor) | val_acc = {acc(X_val, y_val, W1_ft, W2_ft)*100:.1f}%")

# Verificação do exemplo numérico de Mixup
lam = 0.7
x_mix = lam * 200.0 + (1.0 - lam) * 100.0
y_mix = np.array([lam, 1.0 - lam, 0.0])
probs = np.array([0.6, 0.3, 0.1])
mixup_loss = -np.sum(y_mix * np.log(probs))
print(f"Mixup -> pixel={x_mix:.1f} | rótulo={np.round(y_mix, 2).tolist()} | perda={mixup_loss:.4f}")`,
          expectedOutput: `Treino do zero (20 imgs)   | val_acc = 69.0%
Backbone congelado (probe) | val_acc = 75.2%
Fine-tuning (LR 10x menor) | val_acc = 78.8%
Mixup -> pixel=170.0 | rótulo=[0.7, 0.3, 0.0] | perda=0.7188`,
        },
        commonPitfalls: [
          {
            myth: 'Aplicar a mesma Data Augmentation aleatória na validação deixa a avaliação mais realista e justa.',
            reality:
              'Augmentations aleatórias na validação introduzem ruído de sorteio a cada época, atrapalhando comparações e o early stopping. Validação e teste devem usar pré-processamento **determinístico** (redimensionar, recorte central e normalizar).',
          },
          {
            myth: 'No fine-tuning, o melhor é descongelar toda a rede desde a época 1 com a mesma taxa de aprendizado alta da cabeça nova.',
            reality:
              'Como a cabeça nova inicia aleatória, seus gradientes iniciais são grandes e sem direção definida; propagá-los com taxa alta para o backbone pode destruir filtros pré-treinados úteis. Aqueça a cabeça primeiro e use taxa menor no backbone.',
          },
          {
            myth: 'Qualquer transformação geométrica popular no ImageNet pode ser copiada para qualquer projeto de visão.',
            reality:
              'Cada tarefa tem invariâncias próprias: espelhamento horizontal quebra OCR, placas direcionais e radiografias assimétricas; distorção forte de cor destrói diagnósticos baseados em tonalidade.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que costuma ser boa prática treinar primeiro apenas a nova cabeça classificadora com o backbone congelado antes de descongelar toda a rede?',
            options: [
              'Porque o PyTorch impede atualizar camadas convolucionais junto de camadas lineares no mesmo otimizador.',
              'Porque congelar o backbone elimina a necessidade de normalizar as imagens com média e desvio do pré-treino.',
              'Porque a cabeça nova reduz automaticamente a resolução das imagens de entrada durante as primeiras épocas.',
              'Evita que gradientes ruidosos da cabeça aleatória degradem os filtros do backbone.',
            ],
            correctIndex: 3,
            explanation:
              'Na época 1, a cabeça nova ainda não sabe nada sobre as classes alvo e gera gradientes caóticos; aquecê-la antes de descongelar o backbone (com taxa menor) preserva o conhecimento do pré-treino.',
          },
          {
            question:
              'Em um projeto de classificação de placas de trânsito com setas ("vire à esquerda" vs. "vire à direita"), qual técnica de Data Augmentation deve ser EVITADA?',
            options: [
              'Pequenas variações de brilho e contraste para simular dias nublados ou ensolarados.',
              'Espelhamento horizontal aleatório (`RandomHorizontalFlip`), que troca o sentido real da seta.',
              'Pequenos deslocamentos de recorte que mantêm a placa inteira visível no quadro.',
              'Leve desfoque simulando câmera em movimento ou chuva fina na pista.',
            ],
            correctIndex: 1,
            explanation:
              'O espelhamento horizontal transforma uma placa de "vire à esquerda" exatamente em "vire à direita" sem trocar o rótulo, injetando rótulos errados no conjunto de treino.',
          },
          {
            question:
              'Ao fazer fine-tuning de um Vision Transformer (ViT) pré-treinado em $224 \\times 224$ para imagens de $384 \\times 384$ com o mesmo tamanho de patch $P = 16$, o que precisa ser ajustado na arquitetura?',
            options: [
              'Interpolar os embeddings posicionais na grade 2D para acompanhar o novo número de patches.',
              'As matrizes de consulta, chave e valor da autoatenção precisam crescer proporcionalmente à área da foto.',
              'Todas as camadas de LayerNorm devem ser trocadas por BatchNorm para suportar sequências maiores.',
              'O tamanho do patch $P$ precisa dobrar obrigatoriamente para manter a sequência fixa em $197$ tokens.',
            ],
            correctIndex: 0,
            explanation:
              'As projeções de patch ($16 \\times 16$) e os blocos Transformer operam em qualquer comprimento de sequência $N$, mas a tabela fixa de embeddings posicionais ($14 \\times 14$ patches) precisa ser interpolada para a nova grade ($24 \\times 24$).',
          },
        ],
        exercises: [
          {
            prompt:
              'Em uma operação de **CutMix** sobre duas imagens $224 \\times 224$, recortamos um quadrado $112 \\times 112$ da imagem $B$ (classe `[0, 1]`) e colamos sobre a imagem $A$ (classe `[1, 0]`). Qual deve ser o novo vetor de rótulo suave $\\tilde{\\mathbf{y}}$?',
            hint: 'Calcule a fração da área total ocupada pelo recorte colado: $\\frac{\\text{área do recorte}}{\\text{área total}}$.',
            solution:
              'A área total da imagem é $224 \\times 224 = 50.176$ pixels e a área colada da imagem $B$ é $112 \\times 112 = 12.544$ pixels. A fração substituída é $\\frac{112^2}{224^2} = \\left(\\frac{1}{2}\\right)^2 = 0{,}25$ ($25\\%$). Logo, $75\\%$ da imagem continua pertencendo a $A$ e $25\\%$ pertence a $B$, produzindo o rótulo suave $\\tilde{\\mathbf{y}} = [0{,}75,\\ 0{,}25]$.',
          },
          {
            prompt:
              'Você tem apenas $350$ fotos de peças metálicas com ou sem trinca e vai usar uma ResNet-50 pré-treinada no ImageNet com `batch_size = 4` por limite de VRAM. Descreva (a) a estratégia de congelar/descongelar, (b) qual cuidado tomar com a `BatchNorm` nesse batch pequeno e (c) duas augmentations seguras para esse domínio.',
            hint: 'Pense no risco de overfitting com 350 fotos, na estabilidade das estatísticas de lote com $B = 4$ e nas simetrias reais de peças metálicas.',
            solution:
              '(a) Comece congelando todo o backbone da ResNet-50 e treinando apenas a nova cabeça linear binária (`Linear(2048, 2)`) até estabilizar; se a validação ainda mostrar espaço de melhora, descongele apenas o último estágio (`layer4`) com taxa de aprendizado $10\\times$ menor que a da cabeça. (b) Com `batch_size = 4`, as médias e variâncias por lote da `BatchNorm` ficam muito barulhentas; mantenha os módulos de `BatchNorm` do backbone em `.eval()` (congelando `running_mean`/`running_var` do pré-treino) ou, se treinar do zero, troque-a por GroupNorm (normaliza grupos de canais dentro de cada imagem, sem depender do lote); acumular gradientes não resolve, pois a BatchNorm continua vendo só 4 imagens por vez. (c) Augmentations seguras: espelhamentos horizontais/verticais ou rotações leves (uma trinca continua sendo trinca sob rotação) e variações moderadas de iluminação/contraste (simulando mudanças de luz na fábrica).',
          },
          {
            prompt:
              'Um ViT de 4 blocos usa *layer-wise LR decay* com taxa base na cabeça $\\eta_0 = 2 \\times 10^{-4}$ e fator $\\gamma = 0{,}8$ por bloco. Calcule a taxa de aprendizado aplicada ao bloco mais profundo (bloco 4, $d=1$) e ao bloco mais próximo da entrada (bloco 1, $d=4$).',
            hint: 'Use $\\eta_d = \\eta_0 \\cdot \\gamma^d$.',
            solution:
              'Para o bloco 4 ($d = 1$): $\\eta_1 = 2 \\times 10^{-4} \\times 0{,}8^1 = 1{,}6 \\times 10^{-4}$. Para o bloco 1 ($d = 4$): como $0{,}8^4 = 0{,}4096$, temos $\\eta_4 = 2 \\times 10^{-4} \\times 0{,}4096 = 8{,}192 \\times 10^{-5} \\approx 8{,}19 \\times 10^{-5}$. Assim, as camadas iniciais movem menos da metade do passo da cabeça.',
          },
        ],
        references: [
          {
            title: 'How transferable are features in deep neural networks? (Yosinski et al., 2014)',
            url: 'https://arxiv.org/abs/1411.1792',
            kind: 'paper',
          },
          {
            title: 'mixup: Beyond Empirical Risk Minimization (Zhang et al., 2017)',
            url: 'https://arxiv.org/abs/1710.09412',
            kind: 'paper',
          },
          {
            title: 'CutMix: Regularization Strategy to Train Strong Classifiers with Localizable Features (Yun et al., 2019)',
            url: 'https://arxiv.org/abs/1905.04899',
            kind: 'paper',
          },
          {
            title: 'PyTorch Tutorials — Transfer Learning for Computer Vision',
            url: 'https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html',
            kind: 'docs',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 5.5
      // ------------------------------------------------------------------------
      {
        id: 'w5-l5',
        weekId: 5,
        number: '5.5',
        title: 'Detecção de Objetos e Segmentação: IoU, NMS, mAP, YOLO, DETR e U-Net',
        tagline:
          'Além de dizer o que existe na imagem: localizar cada objeto com caixas delimitadoras e rotular cada pixel com precisão geométrica.',
        durationMin: 50,
        intuition: {
          hook: 'Saber que existe "um pedestre" em algum lugar de uma foto não ajuda um carro autônomo a frear, nem ajuda um radiologista a medir o diâmetro exato de uma lesão. Precisamos responder *o quê* e *onde*.',
          analogyTitle: 'Etiqueta na Foto, Moldura em Cada Objeto e Livro de Colorir',
          analogyBody:
            'A **classificação** cola uma única etiqueta na foto inteira ("tem cachorro"). A **detecção de objetos** desenha uma moldura retangular (*bounding box*) ao redor de cada cachorro e de cada bicicleta da cena, com um escore de confiança — e usa o **NMS** para apagar molduras repetidas sobre o mesmo objeto. A **segmentação semântica** funciona como um livro de colorir: pinta cada pixel com a cor da sua categoria (todos os pixels de pessoa de azul, calçada de cinza). Já a **segmentação de instâncias** pinta a pessoa 1 de azul-claro e a pessoa 2 de azul-escuro, separando cada indivíduo pixel a pixel.',
          keyTakeaways: [
            '**IoU (*Intersection over Union*)** mede o grau de sobreposição entre duas caixas ou máscaras (de $0$ a $1$); **NMS (*Non-Maximum Suppression*)** remove caixas duplicadas sobre o mesmo objeto.',
            '**mAP (*mean Average Precision*)** resume a curva Precisão $\\times$ Revocação entre classes e limiares de IoU (como AP@50 e COCO mAP@[.50:.95]).',
            '**YOLO** faz detecção rápida em estágio único em grade (grade única $7 \\times 7$ no original de 2015; grades multi-escala nas versões posteriores), enquanto **DETR** usa um Transformer com casamento um-para-um (algoritmo húngaro) que dispensa âncoras manuais e NMS.',
            '**U-Net** une encoder e decoder por *skip connections* para recuperar bordas finas na segmentação, frequentemente treinada com **Dice Loss** para lidar com regiões pequenas e desbalanceadas.',
          ],
        },
        sections: [
          {
            title: 'Geometria da Detecção: Caixas Delimitadoras, IoU e NMS',
            body: `Na detecção de objetos, cada previsão consiste em uma classe, um escore de confiança em $[0, 1]$ e uma **caixa delimitadora** (*bounding box*), normalmente expressa pelos cantos superior-esquerdo e inferior-direito $(x_1, y_1, x_2, y_2)$.

Para medir o quão bem uma caixa prevista $A$ coincide com a caixa real $B$, usamos o **IoU (*Intersection over Union*, também chamado Índice de Jaccard)**:

$$\\operatorname{IoU}(A, B) = \\frac{|A \\cap B|}{|A \\cup B|} = \\frac{|A \\cap B|}{|A| + |B| - |A \\cap B|}$$

IoU $= 0$ significa nenhuma sobreposição; IoU $= 1$ significa encaixe perfeito.

Como detectores densos avaliam milhares de posições candidatas na imagem, eles costumam emitir várias caixas ligeiramente deslocadas ao redor do **mesmo** objeto. Para limpar duplicatas, aplicamos o **NMS (*Non-Maximum Suppression*)** por classe:
1. Descarte caixas com confiança abaixo de um limiar mínimo.
2. Ordene as caixas restantes da maior para a menor confiança.
3. Escolha a caixa do topo (maior confiança) e salve-a na lista final.
4. Remova todas as demais caixas cuja sobreposição $\\operatorname{IoU}$ com a caixa escolhida supere um limiar (tipicamente $0{,}5$).
5. Repita até esvaziar a lista.`,
            callout: {
              type: 'warning',
              title: 'Quando o NMS Pode Apagar Objetos Reais',
              content:
                'Em cenas muito aglomeradas (como duas pessoas andando coladas uma atrás da outra), o IoU entre dois objetos **distintos** pode ultrapassar $0{,}5$, fazendo o NMS clássico suprimir a pessoa de trás. Variantes como *Soft-NMS* reduzem gradualmente a confiança em vez de zerar bruscamente.',
            },
          },
          {
            title: 'Avaliando Detectores: Precisão, Revocação e mAP',
            body: `Como saber se um detector é bom quando uma foto pode conter zero, um ou cinquenta objetos? Primeiro fixamos um limiar de sobreposição $\\tau$ (por exemplo, $\\tau = 0{,}50$):
- Uma caixa prevista é **Verdadeiro Positivo (TP)** se acertar a classe **e** tiver $\\operatorname{IoU} \\ge \\tau$ com um objeto real ainda não pareado.
- Se não atingir $\\tau$, errar a classe ou for uma **segunda detecção sobre um objeto já pareado**, conta como **Falso Positivo (FP)**!
- Cada objeto real que ficou sem detecção correspondente é um **Falso Negativo (FN)**.

Ordenando todas as previsões de uma classe da maior para a menor confiança, calculamos a **precisão** ($\\frac{\\text{TP}}{\\text{TP} + \\text{FP}}$) e a **revocação** ($\\frac{\\text{TP}}{\\text{TP} + \\text{FN}}$) cumulativas, formando a curva Precisão $\\times$ Revocação. A área sob essa curva (com precisão envelopada monotonicamente decrescente) é o **AP (*Average Precision*)** daquela classe; a média sobre todas as $C$ classes é o **mAP (*mean Average Precision*)**.

No benchmark **Microsoft COCO** (Lin et al., 2014), relatam-se duas versões principais:
- **AP@50** ($\\tau = 0{,}50$): avalia se o detector achou o objeto aproximadamente no lugar certo.
- **mAP@[.50:.95]**: tira a média do mAP em $10$ limiares de IoU ($0{,}50,\\ 0{,}55,\\ \\dots,\\ 0{,}95$), exigindo caixas muito bem ajustadas às bordas.`,
            callout: {
              type: 'math',
              title: 'Por que Duplicatas Derrubam o mAP?',
              content:
                'Cada objeto real só pode casar com **uma** detecção. Se um modelo prevê duas caixas com IoU $0{,}90$ sobre o mesmo carro, a primeira vira TP e a segunda vira **FP** — derrubando imediatamente a precisão na curva PR.',
            },
          },
          {
            title: 'Arquiteturas de Detecção: De Dois Estágios ao YOLO e ao DETR',
            body: `A detecção moderna evoluiu por três paradigmas bem distintos:
- **Dois estágios (ex.: Faster R-CNN):** uma rede propõe regiões candidatas com chance de conter objeto (*Region Proposal Network*), e um segundo estágio recorta features de cada proposta para classificar e refinar a caixa. Alta precisão, mas latência maior.
- **Estágio único (YOLO — *You Only Look Once*, Redmon et al., 2015 e família moderna):** o YOLO original (2015) divide a imagem em uma grade única $7 \\times 7$ e prevê coordenadas de caixas e classes em **uma única passada** pela rede; versões posteriores passaram a usar grades multi-escala com pirâmides de características (FPN, *Feature Pyramid Network*) para lidar melhor com objetos de vários tamanhos. Essa simplicidade fez da família YOLO a referência prática para detecção em tempo real (câmeras, robótica, inspeção industrial).
- **DETR (*Detection Transformer*, Carion et al., 2020):** reformula detecção como **predição direta de conjuntos**. O mapa de características de um backbone entra em um Transformer Encoder–Decoder que recebe $N$ *object queries* aprendíveis (ex.: $N = 100$) e devolve em paralelo $N$ pares \`(classe ou "sem objeto", caixa)\`. No treinamento, o **algoritmo húngaro** faz um casamento ótimo um-para-um entre as previsões e os objetos reais — ensinando a rede a nunca emitir duplicatas e dispensando caixas-âncora manuais e NMS!`,
            callout: {
              type: 'tip',
              title: 'YOLO vs. DETR na Prática',
              content:
                'Detectores de estágio único estilo YOLO costumam ser mais simples de treinar rápido em datasets menores e rodar em borda (edge/mobile). Famílias baseadas em DETR (como RT-DETR e DINO) eliminam o pós-processamento de NMS e aproveitam contexto global da cena via atenção.',
            },
          },
          {
            title: 'Segmentação Pixel a Pixel: U-Net e Coeficiente/Perda Dice',
            body: `Quando precisamos da forma exata de um objeto — contornar células em microscopia, mapear áreas desmatadas em imagens de satélite ou remover o fundo de um retrato — passamos para a **segmentação**:
- **Segmentação semântica:** atribui uma classe a cada pixel $(i, j)$ da imagem.
- **Segmentação de instâncias:** além da classe, gera uma máscara separada para cada indivíduo (ex.: Mask R-CNN).

A arquitetura mais influente de segmentação é a **U-Net** (Ronneberger, Fischer & Brox, 2015), originalmente criada para imagens biomédicas. Seu formato em "U" resolve um dilema clássico das CNNs:
1. O **encoder** (lado esquerdo do U) reduz a resolução espacial com convoluções e *downsampling* para ampliar o campo receptivo e entender *o que* há na cena.
2. O **decoder** (lado direito do U) faz *upsampling* passo a passo para voltar à resolução original da foto.
3. **Skip connections** concatenam os mapas de alta resolução de cada nível do encoder diretamente no nível correspondente do decoder — trazendo de volta as bordas nítidas perdidas no downsampling!

Em segmentação médica ou industrial, o alvo frequentemente ocupa menos de $2\\%$ dos pixels. Usar apenas entropia cruzada faz um modelo preguiçoso atingir $98\\%$ de acurácia prevendo "tudo fundo"! Por isso combinamos entropia cruzada com a **Dice Loss** ($1 - \\operatorname{Dice}$), baseada no **Coeficiente Dice** (equivalente ao F1-score calculado sobre pixels positivos), que mede diretamente a sobreposição entre a máscara prevista e a máscara real.`,
            callout: {
              type: 'math',
              title: 'Relação Direta entre IoU (Jaccard) e Dice (F1)',
              content:
                'As duas métricas são monotonicamente equivalentes: $\\operatorname{Dice} = \\frac{2\\,\\operatorname{IoU}}{1 + \\operatorname{IoU}}$ e $\\operatorname{IoU} = \\frac{\\operatorname{Dice}}{2 - \\operatorname{Dice}}$. Por isso $\\operatorname{Dice} \\ge \\operatorname{IoU}$ sempre (exceto nos extremos $0$ e $1$, onde coincidem).',
            },
          },
        ],
        mathDeepDive: {
          title: 'IoU (Índice de Jaccard) e Coeficiente Dice em Detecção e Segmentação',
          formulaLatex:
            '\\operatorname{IoU}(A, B) = \\frac{|A \\cap B|}{|A| + |B| - |A \\cap B|}, \\qquad \\operatorname{Dice}(A, B) = \\frac{2\\,|A \\cap B|}{|A| + |B|} = \\frac{2\\,\\operatorname{IoU}}{1 + \\operatorname{IoU}}',
          explanation:
            'Tanto para caixas delimitadoras (áreas retangulares) quanto para máscaras binárias de segmentação (contagem de pixels positivos), o IoU divide a interseção pela união, enquanto o coeficiente Dice divide o dobro da interseção pela soma das duas áreas — punindo tanto falsos positivos quanto falsos negativos sem depender da quantidade de pixels de fundo.',
          symbolGlossary: [
            {
              symbol: 'A, B',
              meaning: 'Região prevista e região real (caixas delimitadoras ou máscaras de pixels)',
              intuition: 'O retângulo ou recorte desenhado pelo modelo contra o gabarito humano.',
            },
            {
              symbol: '|A \\cap B|',
              meaning: 'Área (ou número de pixels) em comum entre $A$ e $B$',
              intuition: 'A parte em que o modelo acertou a localização (Verdadeiros Positivos).',
            },
            {
              symbol: '|A \\cup B|',
              meaning: 'Área total coberta por $A$ ou por $B$, igual a $|A| + |B| - |A \\cap B|$',
              intuition: 'Todo o espaço ocupado pela previsão e pelo alvo juntos (TP + FP + FN).',
            },
            {
              symbol: '\\operatorname{Dice}(A, B)',
              meaning: 'Média harmônica entre precisão e revocação sobre a região positiva (F1)',
              intuition: 'Métrica de sobreposição imune à quantidade de pixels de fundo vazio.',
            },
          ],
          workedExample: {
            title: 'Calculando IoU, Dice e Uma Etapa de NMS na Mão',
            steps: [
              'Considere uma caixa real $G = (0, 0, 10, 10)$: largura $10$, altura $10$ e área $|G| = 100$.',
              'O detector prevê a caixa $A = (2, 2, 12, 10)$ com confiança $0{,}90$: largura $12 - 2 = 10$, altura $10 - 2 = 8$, logo $|A| = 80$.',
              'Calcule o retângulo de interseção $A \\cap G$: $x_{\\text{esq}} = \\max(0, 2) = 2$, $y_{\\text{topo}} = \\max(0, 2) = 2$, $x_{\\text{dir}} = \\min(10, 12) = 10$, $y_{\\text{base}} = \\min(10, 10) = 10$. Assim, largura $= 10 - 2 = 8$, altura $= 10 - 2 = 8$ e $|A \\cap G| = 64$.',
              'Calcule a união e o IoU: $|A \\cup G| = 80 + 100 - 64 = 116$, portanto $\\operatorname{IoU}(A, G) = \\frac{64}{116} = \\frac{16}{29} \\approx 0{,}5517$. Como $0{,}5517 \\ge 0{,}50$, a caixa $A$ é Verdadeiro Positivo em AP@50!',
              'Calcule o Dice correspondente: $\\operatorname{Dice}(A, G) = \\frac{2 \\times 64}{80 + 100} = \\frac{128}{180} = \\frac{32}{45} \\approx 0{,}7111$ (que confere com $\\frac{2 \\cdot 0{,}5517}{1 + 0{,}5517} \\approx 0{,}7111$).',
              'Agora suponha uma segunda caixa $B = (3, 2, 12, 10)$ com confiança $0{,}75$ (área $9 \\times 8 = 72$). Como $B$ está inteiramente contida em $A$, $|A \\cap B| = 72$ e $|A \\cup B| = 80 + 72 - 72 = 80$, logo $\\operatorname{IoU}(A, B) = \\frac{72}{80} = 0{,}90$. Com limiar NMS $= 0{,}50$, $B$ é eliminada porque $0{,}90 > 0{,}50$.',
            ],
            conclusion:
              'A caixa $A$ vence o NMS sobre a duplicata $B$ ($\\operatorname{IoU} = 0{,}90$) e é validada como acerto em AP@50 contra o gabarito $G$ ($\\operatorname{IoU} = 0{,}5517$, $\\operatorname{Dice} = 0{,}7111$).',
          },
        },
        codeExample: {
          title: 'IoU, NMS, AP@50 e Dice vs. Acurácia de Pixels do Zero em NumPy',
          language: 'python',
          description:
            'Implementamos `box_iou`, `nms`, cálculo de AP@50 em uma cena com duplicata e falso positivo, e comparamos acurácia por pixel com o coeficiente Dice em uma máscara médica desbalanceada.',
          code: `import numpy as np

def box_iou(a, b):
    x1, y1 = max(a[0], b[0]), max(a[1], b[1])
    x2, y2 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0.0, x2 - x1) * max(0.0, y2 - y1)
    area_a = max(0.0, a[2] - a[0]) * max(0.0, a[3] - a[1])
    area_b = max(0.0, b[2] - b[0]) * max(0.0, b[3] - b[1])
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0

def nms(boxes, scores, iou_thresh=0.5):
    order = np.argsort(scores)[::-1]
    keep = []
    while len(order) > 0:
        i = int(order[0])
        keep.append(i)
        rest = [int(j) for j in order[1:] if box_iou(boxes[i], boxes[j]) <= iou_thresh]
        order = np.array(rest, dtype=int)
    return keep

# 1) Conferindo o exemplo resolvido à mão
G = [0, 0, 10, 10]
A = [2, 2, 12, 10]
B = [3, 2, 12, 10]
iou_ag = box_iou(A, G)
dice_ag = 2 * iou_ag / (1 + iou_ag)
print(f"IoU(A, G) = {iou_ag:.4f} | Dice(A, G) = {dice_ag:.4f} | IoU(A, B) = {box_iou(A, B):.4f}")

# 2) NMS em 4 detecções (A e B duplicadas + C no objeto 2 + D falso positivo com score 0.88)
gt_boxes = [G, [20, 20, 30, 30]]
det_boxes = [A, B, [21, 20, 30, 29], [40, 40, 48, 48]]
det_scores = [0.90, 0.75, 0.85, 0.88]
kept = nms(det_boxes, det_scores, iou_thresh=0.5)
print("Índices mantidos pelo NMS:", kept)

# 3) AP@50 após NMS (ordenado por confiança decrescente)
matched_gt = set()
tps, fps = [], []
for idx in kept:
    best_iou, best_g = 0.0, -1
    for g_idx, gb in enumerate(gt_boxes):
        val = box_iou(det_boxes[idx], gb)
        if val > best_iou:
            best_iou, best_g = val, g_idx
    if best_iou >= 0.5 and best_g not in matched_gt:
        matched_gt.add(best_g)
        tps.append(1); fps.append(0)
    else:
        tps.append(0); fps.append(1)

cum_tp, cum_fp = np.cumsum(tps), np.cumsum(fps)
rec = cum_tp / len(gt_boxes)
prec = cum_tp / (cum_tp + cum_fp)
# Envelope monotônico da precisão para área sob curva PR
mrec = np.concatenate(([0.0], rec, [1.0]))
mprec = np.concatenate(([0.0], prec, [0.0]))
for k in range(len(mprec) - 2, -1, -1):
    mprec[k] = max(mprec[k], mprec[k + 1])
ap50 = float(np.sum((mrec[1:] - mrec[:-1]) * mprec[1:]))
print(f"Precisões: {np.round(prec, 3).tolist()} | Revocações: {rec.tolist()} | AP@50 = {ap50:.4f}")

# 4) Segmentação 10x10 com lesão 2x2 (4% da área): modelo "tudo fundo" vs modelo real
mask_gt = np.zeros((10, 10), dtype=int)
mask_gt[4:6, 4:6] = 1
mask_empty = np.zeros((10, 10), dtype=int)
mask_pred = np.zeros((10, 10), dtype=int)
mask_pred[4:6, 4:7] = 1  # acertou os 4 pixels + 2 extras

def seg_metrics(pred, gt):
    acc = np.mean(pred == gt)
    inter = np.sum((pred == 1) & (gt == 1))
    denom = np.sum(pred == 1) + np.sum(gt == 1)
    dice = (2.0 * inter / denom) if denom > 0 else 1.0
    return acc, dice

acc_e, dice_e = seg_metrics(mask_empty, mask_gt)
acc_p, dice_p = seg_metrics(mask_pred, mask_gt)
print(f"Máscara tudo-fundo -> acurácia = {acc_e*100:.1f}% | Dice = {dice_e:.4f}")
print(f"Máscara prevista   -> acurácia = {acc_p*100:.1f}% | Dice = {dice_p:.4f}")`,
          expectedOutput: `IoU(A, G) = 0.5517 | Dice(A, G) = 0.7111 | IoU(A, B) = 0.9000
Índices mantidos pelo NMS: [0, 3, 2]
Precisões: [1.0, 0.5, 0.667] | Revocações: [0.5, 0.5, 1.0] | AP@50 = 0.8333
Máscara tudo-fundo -> acurácia = 96.0% | Dice = 0.0000
Máscara prevista   -> acurácia = 98.0% | Dice = 0.8000`,
        },
        commonPitfalls: [
          {
            myth: 'Se um modelo de segmentação médica atinge 98% de acurácia por pixel, ele está quase perfeito.',
            reality:
              'Quando o órgão ou tumor ocupa apenas $2\\%$ da imagem, prever $100\\%$ de fundo dá $98\\%$ de acurácia com **Dice = 0** (não encontrou nada!). Em segmentação, avalie sempre Dice e IoU por classe (e o mIoU, a média do IoU entre as classes).',
          },
          {
            myth: 'Emitir duas caixas de alta confiança sobre o mesmo objeto real aumenta a chance de pontuar melhor no mAP.',
            reality:
              'No protocolo padrão (Pascal VOC / COCO), cada objeto real só casa com **uma** caixa. A segunda caixa sobre o mesmo objeto é contabilizada como **Falso Positivo**, piorando a precisão e derrubando o mAP.',
          },
          {
            myth: 'AP@50 e COCO mAP@[.50:.95] medem a mesma coisa com escalas ligeiramente diferentes.',
            reality:
              'Um detector pode acertar facilmente AP@50 com caixas desalinhadas e despencar em mAP@[.50:.95], porque esta exige precisão geométrica até IoU $= 0{,}95$. Sempre verifique qual variante de mAP está sendo comparada.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Duas caixas têm área $40$ e área $60$, com área de interseção igual a $20$. Quanto vale o IoU entre elas?',
            options: [
              '$0{,}20$, dividindo a interseção pela soma das duas áreas ($20 / 100$).',
              '$0{,}40$, usando o dobro da interseção dividido pela soma das áreas ($40 / 100$).',
              '$0{,}25$, dividindo a interseção pela união ($20 / (40 + 60 - 20) = 20 / 80$).',
              '$0{,}50$, dividindo a interseção pela área da menor caixa ($20 / 40$).',
            ],
            correctIndex: 2,
            explanation:
              'A área da união é $|A| + |B| - |A \\cap B| = 40 + 60 - 20 = 80$, logo $\\operatorname{IoU} = 20 / 80 = 0{,}25$ (note que $0{,}40$ seria o coeficiente Dice, não o IoU).',
          },
          {
            question:
              'Como o DETR (*Detection Transformer*) consegue dispensar o pós-processamento de NMS usado em detectores clássicos?',
            options: [
              'Dividindo a foto em uma grade $7 \\times 7$ onde cada célula só pode prever no máximo uma classe.',
              'Aplicando segmentação semântica primeiro e convertendo cada mancha de pixels em uma única caixa.',
              'Treinando um classificador separado apenas para apagar caixas redundantes depois da inferência.',
              'Usando *object queries* com casamento ótimo um-para-um (algoritmo húngaro) durante o treinamento.',
            ],
            correctIndex: 3,
            explanation:
              'Como a perda de casamento bipartido (húngaro) associa cada objeto real a exatamente uma *object query* e força as demais a prever "sem objeto", o DETR aprende diretamente a não duplicar caixas.',
          },
          {
            question:
              'Qual é o papel principal das *skip connections* entre o encoder e o decoder na arquitetura U-Net?',
            options: [
              'Substituir o coeficiente Dice pela entropia cruzada binária sem perda de desempenho em classes raras.',
              'Trazer mapas de alta resolução do encoder ao decoder, preservando bordas e detalhes.',
              'Reduzir o número de canais da rede pela metade para dispensar camadas de upsampling no decoder.',
              'Garantir que todas as máscaras de saída tenham forma retangular compatível com detecção de objetos.',
            ],
            correctIndex: 1,
            explanation:
              'O downsampling do encoder captura contexto global mas borra coordenadas exatas; concatenar os mapas rasos de alta resolução direto no decoder permite à U-Net reconstruir contornos precisos.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule à mão o **IoU** e o **coeficiente Dice** entre a caixa real $G = (10, 10, 30, 30)$ e a caixa prevista $P = (20, 10, 40, 30)$. Essa detecção seria considerada Verdadeiro Positivo em AP@50?',
            hint: 'Calcule primeiro largura, altura e área de $G$, de $P$ e do retângulo de interseção $G \\cap P$.',
            solution:
              'Largura e altura de $G$: $20 \\times 20 \\implies |G| = 400$. Largura e altura de $P$: $20 \\times 20 \\implies |P| = 400$. Interseção $G \\cap P$: $x \\in [20, 30]$ (largura $10$) e $y \\in [10, 30]$ (altura $20$), logo $|G \\cap P| = 200$. União: $400 + 400 - 200 = 600$. Portanto, $\\operatorname{IoU} = \\frac{200}{600} = \\frac{1}{3} \\approx 0{,}3333$ e $\\operatorname{Dice} = \\frac{2 \\times 200}{400 + 400} = \\frac{400}{800} = 0{,}5000$. Como $\\operatorname{IoU} \\approx 0{,}3333 < 0{,}50$, ela **não** conta como Verdadeiro Positivo em AP@50 (é um Falso Positivo).',
          },
          {
            prompt:
              'Um detector emitiu 3 caixas da classe `"carro"` com confianças $s_1 = 0{,}92$, $s_2 = 0{,}81$ e $s_3 = 0{,}74$. Os IoUs entre pares são: $\\operatorname{IoU}(1, 2) = 0{,}68$, $\\operatorname{IoU}(1, 3) = 0{,}12$ e $\\operatorname{IoU}(2, 3) = 0{,}55$. Quais caixas sobrevivem ao **NMS** com limiar $0{,}50$?',
            hint: 'Simule o algoritmo passo a passo em ordem decrescente de confiança: quem for removido já não suprime mais ninguém.',
            solution:
              '1) Ordenamos por confiança: $[1\\ (0{,}92),\\ 2\\ (0{,}81),\\ 3\\ (0{,}74)]$. 2) Selecionamos a caixa $1$ (maior confiança). Comparamos com as restantes: $\\operatorname{IoU}(1, 2) = 0{,}68 > 0{,}50 \\implies$ **caixa 2 é removida**; $\\operatorname{IoU}(1, 3) = 0{,}12 \\le 0{,}50 \\implies$ caixa 3 continua. 3) Na lista restante só há a caixa $3$, que é selecionada (note que $\\operatorname{IoU}(2, 3) = 0{,}55$ nunca é usado porque a caixa 2 já foi eliminada!). Sobrevivem as **caixas 1 e 3**.',
          },
          {
            prompt:
              'Em uma imagem $100 \\times 100$ ($10.000$ pixels), uma lesão real tem $100$ pixels positivos. Um modelo prevê $80$ pixels positivos, dos quais $60$ estão realmente dentro da lesão (TP $= 60$). Calcule (a) a acurácia por pixel, (b) o coeficiente Dice e (c) o IoU da classe lesão.',
            hint: 'Encontre FP $= 80 - 60$, FN $= 100 - 60$ e TN $= 10.000 - \\text{TP} - \\text{FP} - \\text{FN}$.',
            solution:
              'Temos $\\text{TP} = 60$, $\\text{FP} = 80 - 60 = 20$, $\\text{FN} = 100 - 60 = 40$ e $\\text{TN} = 10.000 - 60 - 20 - 40 = 9.880$. (a) Acurácia por pixel: $\\frac{60 + 9.880}{10.000} = 99{,}40\\%$. (b) $\\operatorname{Dice} = \\frac{2 \\times 60}{80 + 100} = \\frac{120}{180} = \\frac{2}{3} \\approx 0{,}6667$. (c) $\\operatorname{IoU} = \\frac{60}{60 + 20 + 40} = \\frac{60}{120} = 0{,}5000$. Observe como a acurácia ($99{,}4\\%$) mascara uma sobreposição real bem mais modesta ($\\text{IoU} = 0{,}50$).',
          },
        ],
        references: [
          {
            title: 'You Only Look Once: Unified, Real-Time Object Detection — YOLO (Redmon et al., 2015)',
            url: 'https://arxiv.org/abs/1506.02640',
            kind: 'paper',
          },
          {
            title: 'End-to-End Object Detection with Transformers — DETR (Carion et al., 2020)',
            url: 'https://arxiv.org/abs/2005.12872',
            kind: 'paper',
          },
          {
            title: 'U-Net: Convolutional Networks for Biomedical Image Segmentation (Ronneberger, Fischer & Brox, 2015)',
            url: 'https://arxiv.org/abs/1505.04597',
            kind: 'paper',
          },
          {
            title: 'Microsoft COCO: Common Objects in Context (Lin et al., 2014)',
            url: 'https://arxiv.org/abs/1405.0312',
            kind: 'paper',
          },
        ],
      },
    ],
  },

  // ============================================================================
  // SEMANA 6 — LINGUAGEM, EMBEDDINGS, RNNS & TOKENIZAÇÃO MODERNA
  // ============================================================================
  {
    id: 6,
    slug: 'sequencias-embeddings-tokenizacao',
    phase: 'Deep Learning',
    title: 'Linguagem, Embeddings, RNNs & Tokenização Moderna',
    subtitle:
      'Como palavras viram geometria semântica, por que RNNs sofrem de amnésia em sequências longas e como tokenizadores BPE moldam o mundo que os LLMs enxergam.',
    estimatedHours: '8–10 horas',
    difficulty: 'Intermediário',
    accent: 'rose',
    mathPrereq: 'Produto escalar, softmax, entropia cruzada e regra da cadeia',
    learningGoals: [
      'Compreender embeddings densos, Word2Vec (Skip-Gram com Negative Sampling) e a geometria de analogias vetoriais.',
      'Diagnosticar o desaparecimento/explosão de gradientes em RNNs (BPTT) e entender como LSTMs e Atenção de Bahdanau superaram o gargalo do Seq2Seq.',
      'Implementar o algoritmo BPE (Byte Pair Encoding) do zero e compará-lo a WordPiece e SentencePiece (BPE/Unigram).',
      'Explicar limitações práticas de LLMs (contar letras, aritmética e custo extra em português) diretamente pela mecânica da tokenização.',
      'Calcular TF-IDF na mão, construir pipelines de classificação de texto sem vazamento no scikit-learn e decidir quando usar TF-IDF ou embeddings densos.',
    ],
    recommendedPlaygroundId: 'transformer-xray',
    pythonLabId: 'lab-w6',
    clusterVmId: 'vm-train-h100',
    lessons: [
      // ------------------------------------------------------------------------
      // AULA 6.1
      // ------------------------------------------------------------------------
      {
        id: 'w6-l1',
        weekId: 6,
        number: '6.1',
        title: 'De Bag-of-Words a Word2Vec e Espaços Semânticos (Rei - Homem + Mulher ≈ Rainha)',
        tagline:
          'Como texto discreto se transforma em vetores densos onde distância significa parentesco semântico e direções representam conceitos.',
        durationMin: 45,
        intuition: {
          hook: 'Computadores não entendem a palavra "gato" — eles só somam e multiplicam números. O grande salto do NLP aconteceu quando paramos de tratar palavras como códigos de barras arbitrários e passamos a dar a cada palavra uma coordenada GPS em um mapa de significados.',
          analogyTitle: 'O GPS Semântico de uma Biblioteca Infinita',
          analogyBody:
            'No método antigo (**One-Hot**), cada livro da biblioteca ficava isolado em sua própria dimensão exclusiva: "cachorro" estava tão distante de "gato" quanto de "paralelepípedo"! Um **embedding denso** joga todos os livros em um grande mapa contínuo organizado pelo conteúdo: romances ficam em uma ala, livros de culinária em outra, e *direções* ganham significado geométrico — andar 2 metros para o leste transforma um substantivo masculino no feminino, e andar para o norte leva do Brasil para a França!',
          keyTakeaways: [
            'Vetores **One-Hot** são esparsos, enormes ($|V| \\sim 100\\text{k}$) e ortogonais entre si: não carregam nenhuma noção de similaridade entre palavras.',
            'Baseado na **Hipótese Distribucional**, o **Word2Vec** aprende embeddings densos treinando uma rede rasa para prever palavras vizinhas no texto.',
            '**Negative Sampling (SGNS)** substitui uma softmax caríssima sobre $|V|$ palavras por $1 + K$ classificações binárias com sigmoid — acelerando o treino em ordens de grandeza.',
            'Embeddings estáticos como Word2Vec/GloVe atribuem **um único vetor por palavra**, falhando em polissemia (ex.: `"banco"` de sentar vs. `"banco"` financeiro) — o que motivou modelos contextuais.',
          ],
        },
        sections: [
          {
            title: 'Da Esparsidade (One-Hot, BoW, TF-IDF) à Hipótese Distribucional',
            body: `Se temos um vocabulário $V$ com $50.000$ palavras, a representação mais simples é o vetor **One-Hot**: um vetor de $50.000$ posições com $1$ na posição da palavra e $49.999$ zeros. O problema é devastador:
- O produto interno entre quaisquer duas palavras distintas é **sempre zero**: $\\mathbf{e}_{\\text{gato}}^\\top \\mathbf{e}_{\\text{cachorro}} = \\mathbf{e}_{\\text{gato}}^\\top \\mathbf{e}_{\\text{trator}} = 0$.
- Representações de documento como **Bag-of-Words (BoW)** (contagem de palavras) e **TF-IDF** (que pesa palavras raras mais fortemente que palavras comuns como \`"de"\` e \`"o"\`) ainda são úteis em buscas clássicas, mas ignoram a ordem das palavras e não sabem que \`"carro"\` e \`"automóvel"\` são sinônimos.

A virada conceitual veio da linguística — a **Hipótese Distribucional** de J. R. Firth (1957): *"Conhecerás uma palavra pela companhia que ela guarda"*. Se \`"café"\` e \`"chá"\` aparecem frequentemente cercadas por \`"xícara"\`, \`"quente"\`, \`"beber"\` e \`"açúcar"\`, então seus vetores em um espaço contínuo $\\mathbb{R}^d$ (com $d \\approx 100\\text{–}300$) devem ficar próximos!`,
            callout: {
              type: 'fun',
              title: 'Uma Tabela de Lookup Disfarçada de Multiplicação Matricial',
              content:
                'Multiplicar um vetor One-Hot $\\mathbf{e}_i$ por uma matriz de embeddings $E \\in \\mathbb{R}^{|V| \\times d}$ simplesmente seleciona a $i$-ésima linha de $E$! Por isso a camada \`nn.Embedding\` do PyTorch nunca faz multiplicação real — ela apenas indexa diretamente a linha $i$ em $O(1)$.',
            },
          },
          {
            title: 'Word2Vec: Skip-Gram, CBOW e a Mágica do Negative Sampling',
            body: `Em 2013, Tomas Mikolov e colegas no Google propuseram o **Word2Vec**, que aprende embeddings de alta qualidade em bilhões de palavras usando um objetivo autossupervisionado (*self-supervised*) genialmente simples com duas variantes:
- **CBOW (*Continuous Bag-of-Words*):** prevê a palavra central $w_c$ a partir das palavras vizinhas no contexto.
- **Skip-Gram:** faz o inverso — dada a palavra central $w_c$, prevê cada palavra vizinha $w_o$ dentro de uma janela de raio $m$ (ex.: 2 palavras antes e 2 depois).

A probabilidade original no Skip-Gram usa softmax sobre todo o vocabulário:

$$P(w_o \\mid w_c) = \\frac{\\exp(\\mathbf{u}_o^\\top \\mathbf{v}_c)}{\\sum_{w=1}^{|V|} \\exp(\\mathbf{u}_w^\\top \\mathbf{v}_c)}$$

O denominador soma sobre **todas** as $|V| = 100.000$ palavras a cada único passo — lento demais! A solução foi o **Skip-Gram com Negative Sampling (SGNS)**: em vez de normalizar sobre o vocabulário inteiro, treinamos um classificador logístico binário para distinguir o par real $(w_c, w_o)$ de $K$ pares falsos $(w_c, w_k)$ sorteados aleatoriamente da distribuição unigrama elevada a $3/4$ ($P_n(w) \\propto \\operatorname{freq}(w)^{0.75}$, que dá mais chance a palavras raras). O custo cai de $O(|V|)$ para $O(K)$ com $K \\approx 5\\text{–}20$!`,
            callout: {
              type: 'math',
              title: 'Ponte com Estatística Clássica: Fatoração de PMI',
              content:
                'Levy & Goldberg (2014) provaram um resultado belíssimo: treinar Skip-Gram com Negative Sampling equivale implicitamente a fatorar a matriz de **Informação Mútua Pontual (PMI)** deslocada por $-\\log K$ — conectando redes neurais diretamente à álgebra matricial de coocorrência (como o **GloVe**).',
            },
          },
          {
            title: 'Geometria Semântica, Cosseno e o Limite dos Embeddings Estáticos',
            body: `Uma descoberta marcante do Word2Vec foi que relações semânticas e sintáticas emergem como **vetores de deslocamento quase paralelos** no espaço:

$$\\mathbf{v}_{\\text{rei}} - \\mathbf{v}_{\\text{homem}} + \\mathbf{v}_{\\text{mulher}} \\approx \\mathbf{v}_{\\text{rainha}}, \\qquad \\mathbf{v}_{\\text{Paris}} - \\mathbf{v}_{\\text{França}} + \\mathbf{v}_{\\text{Brasil}} \\approx \\mathbf{v}_{\\text{Brasília}}$$

Um detalhe importante que costuma passar despercebido: na avaliação clássica dessas analogias, o vizinho mais próximo é procurado **excluindo as três palavras de entrada** (\`"rei"\`, \`"homem"\` e \`"mulher"\`). Sem essa exclusão, o vetor mais próximo de $\\mathbf{v}_{\\text{rei}} - \\mathbf{v}_{\\text{homem}} + \\mathbf{v}_{\\text{mulher}}$ frequentemente volta a ser o próprio vetor \`"rei"\`!

Para comparar proximidade nesse espaço, quase sempre usamos a **Similaridade de Cosseno** em vez da distância Euclidiana, pois o ângulo mede alinhamento de conceito independentemente da norma do vetor (que costuma correlacionar com a frequência da palavra no corpus):

$$\\operatorname{sim}_{\\cos}(\\mathbf{a}, \\mathbf{b}) = \\frac{\\mathbf{a}^\\top \\mathbf{b}}{\\|\\mathbf{a}\\|_2 \\, \\|\\mathbf{b}\\|_2} \\in [-1, 1]$$

Apesar do sucesso histórico, embeddings estáticos (Word2Vec, GloVe, FastText) esbarram em uma barreira fundamental: **polissemia**. A palavra \`"manga"\` (fruta vs. parte da camisa) ou \`"banco"\` (assento vs. instituição financeira) recebe um **único vetor fixo** que vira uma mistura nebulosa de todos os seus sentidos! Para dar a cada ocorrência de \`"banco"\` um vetor diferente dependendo da frase ao redor, precisamos de redes sensíveis a sequências — RNNs e Transformers.`,
            callout: {
              type: 'warning',
              title: 'Vieses Humanos Espelhados na Geometria',
              content:
                'Embeddings aprendidos em texto não curado da web absorvem estereótipos sociais reais (como analogias que associam `"programador"` mais a `"homem"` e `"dona de casa"` a `"mulher"`). Sistemas de busca, recrutamento e recomendação baseados em embeddings exigem auditoria de viés!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Função de Perda Skip-Gram com Negative Sampling (SGNS)',
          formulaLatex:
            '\\mathcal{J}_{\\text{SGNS}}(w_c, w_o) = -\\log \\sigma(\\mathbf{u}_o^\\top \\mathbf{v}_c) - \\sum_{k=1}^{K} \\log \\sigma(-\\mathbf{u}_k^\\top \\mathbf{v}_c)',
          explanation:
            'Para um par positivo $(w_c, w_o)$ observado no texto e $K$ palavras negativas sorteadas $w_1, \\dots, w_K$, a função de perda recompensa produtos internos altos ($\\mathbf{u}_o^\\top \\mathbf{v}_c \\gg 0$) para o contexto real e produtos internos baixos ($\\mathbf{u}_k^\\top \\mathbf{v}_c \\ll 0$, ou seja, $-\\mathbf{u}_k^\\top \\mathbf{v}_c \\gg 0$) para os negativos.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{v}_c \\in \\mathbb{R}^d',
              meaning: 'Vetor embedding da palavra central $w_c$',
              intuition: 'A posição atual da palavra-alvo no mapa semântico.',
            },
            {
              symbol: '\\mathbf{u}_o \\in \\mathbb{R}^d',
              meaning: 'Vetor de contexto da palavra vizinha verdadeira $w_o$',
              intuition: 'A companheira real que puxa $\\mathbf{v}_c$ para perto.',
            },
            {
              symbol: '\\mathbf{u}_k \\in \\mathbb{R}^d',
              meaning: 'Vetor de contexto da $k$-ésima amostra negativa sorteada',
              intuition: 'Uma palavra aleatória que empurra $\\mathbf{v}_c$ para longe.',
            },
            {
              symbol: '\\sigma(z)',
              meaning: 'Função logística Sigmoid, $\\frac{1}{1 + e^{-z}}$',
              intuition: 'Converte o produto interno em probabilidade de o par ser real.',
            },
          ],
          workedExample: {
            title: 'Um Passo Completo de Perda e Gradiente do SGNS na Mão ($d = 2, K = 2$)',
            steps: [
              'Considere palavra central $\\mathbf{v}_c = [0.8, 0.6]$, contexto positivo $\\mathbf{u}_o = [0.9, 0.5]$ e dois contextos negativos $\\mathbf{u}_1 = [-0.7, 0.4]$ e $\\mathbf{u}_2 = [0.1, -0.9]$.',
              'Termo positivo: $\\mathbf{u}_o^\\top \\mathbf{v}_c = (0.9)(0.8) + (0.5)(0.6) = 0.72 + 0.30 = 1.02$. Então $\\sigma(1.02) \\approx 0.7350$ e $-\\ln(0.7350) \\approx 0.3079$.',
              'Negativo 1: $\\mathbf{u}_1^\\top \\mathbf{v}_c = (-0.7)(0.8) + (0.4)(0.6) = -0.32$. Como há sinal negativo na fórmula, avaliamos $\\sigma(+0.32) \\approx 0.5793$ e $-\\ln(0.5793) \\approx 0.5459$.',
              'Negativo 2: $\\mathbf{u}_2^\\top \\mathbf{v}_c = (0.1)(0.8) + (-0.9)(0.6) = -0.46$. Avaliamos $\\sigma(+0.46) \\approx 0.6130$ e $-\\ln(0.6130) \\approx 0.4894$.',
              'Perda SGNS total: $\\mathcal{J} = 0.3079 + 0.5459 + 0.4894 = 1.3432$.',
              'Gradiente em relação a $\\mathbf{v}_c$: $\\nabla_{\\mathbf{v}_c}\\mathcal{J} = (\\sigma(1.02)-1)\\mathbf{u}_o + \\sigma(-0.32)\\mathbf{u}_1 + \\sigma(-0.46)\\mathbf{u}_2 \\approx (-0.2650)[0.9, 0.5] + (0.4207)[-0.7, 0.4] + (0.3870)[0.1, -0.9] \\approx [-0.4943, -0.3125]$. Ao subtrair $\\eta \\nabla_{\\mathbf{v}_c}\\mathcal{J}$, $\\mathbf{v}_c$ avança na direção positiva $[+0.49, +0.31]$, aproximando-se ainda mais de $\\mathbf{u}_o$!',
            ],
            conclusion:
              'A cada passo de SGD, o SGNS age como uma mola física: atrai $\\mathbf{v}_c$ proporcionalmente ao erro $(1 - \\sigma)$ do vizinho real e repele proporcionalmente à confusão $\\sigma$ das amostras negativas.',
          },
        },
        codeExample: {
          title: 'Word2Vec SGNS + Analogia Vetorial ("Rei - Homem + Mulher") em NumPy',
          language: 'python',
          description:
            'Verificamos o cálculo exato do passo SGNS do exemplo resolvido e rodamos consultas de similaridade de cosseno e aritmética semântica em um mini-espaço de embeddings.',
          code: `import numpy as np

sigmoid = lambda z: 1.0 / (1.0 + np.exp(-z))

# 1) Verificação do passo SGNS
vc = np.array([0.8, 0.6])
uo = np.array([0.9, 0.5])
u_neg = np.array([[-0.7, 0.4], [0.1, -0.9]])

s_pos = uo @ vc
s_neg = u_neg @ vc
loss = -np.log(sigmoid(s_pos)) - np.sum(np.log(sigmoid(-s_neg)))
grad_vc = (sigmoid(s_pos) - 1.0) * uo + np.sum(sigmoid(s_neg)[:, None] * u_neg, axis=0)
print(f"Perda SGNS: {loss:.4f} | Gradiente dJ/dvc: {np.round(grad_vc, 4).tolist()}")

# 2) Mini-espaço semântico 4D: [realeza, masculino, feminino, objeto]
vocab = {
    "rei":     np.array([0.95, 0.90, 0.05, 0.05]),
    "rainha":  np.array([0.95, 0.05, 0.92, 0.05]),
    "homem":   np.array([0.05, 0.92, 0.05, 0.05]),
    "mulher":  np.array([0.05, 0.05, 0.94, 0.05]),
    "principe":np.array([0.78, 0.85, 0.08, 0.05]),
    "mesa":    np.array([0.02, 0.05, 0.05, 0.98]),
}

def cosine_sim(a, b):
    return float((a @ b) / (np.linalg.norm(a) * np.linalg.norm(b)))

query = vocab["rei"] - vocab["homem"] + vocab["mulher"]
exclude = {"rei", "homem", "mulher"}
ranking = sorted(
    [(w, cosine_sim(query, v)) for w, v in vocab.items() if w not in exclude],
    key=lambda kv: kv[1],
    reverse=True,
)
print("Consulta: rei - homem + mulher ->")
for word, score in ranking:
    print(f"  {word:10s} | cosseno = {score:.4f}")`,
          expectedOutput: `Perda SGNS: 1.3432 | Gradiente dJ/dvc: [-0.4943, -0.3125]
Consulta: rei - homem + mulher ->
  rainha     | cosseno = 0.9998
  principe   | cosseno = 0.5452
  mesa       | cosseno = 0.0886`,
        },
        commonPitfalls: [
          {
            myth: 'Word2Vec entende o contexto específico da frase onde a palavra aparece.',
            reality:
              'Word2Vec produz embeddings **estáticos**: o treinamento usa contexto, mas depois de treinado cada palavra ganha uma única linha fixa na tabela, ignorando se `"banco"` apareceu em uma frase sobre finanças ou sobre um parque.',
          },
          {
            myth: 'Similaridade de cosseno próxima de $1.0$ em Word2Vec sempre significa sinônimos.',
            reality:
              'Antônimos como `"quente"` e `"frio"` ou `"bom"` e `"ruim"` aparecem quase sempre nos mesmos contextos sintáticos! Por isso embeddings distribucionais colocam sinônimos *e* antônimos próximos no espaço (capturando **relação tópica/distribucional**, não apenas equivalência lógica).',
          },
          {
            myth: 'Usar a função softmax inteira sobre o vocabulário no Word2Vec dá resultados muito superiores ao Negative Sampling.',
            reality:
              'Na prática, Negative Sampling não só é dezenas de vezes mais rápido como frequentemente produz representações de qualidade igual ou superior, porque permite treinar sobre muito mais dados no mesmo orçamento computacional.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a principal deficiência da representação One-Hot para palavras em NLP?',
            options: [
              'Todos os vetores de palavras distintas são ortogonais (produto interno $0$), sem noção de similaridade.',
              'Ela produz vetores densos com valores negativos que distorcem o cálculo da similaridade de cosseno.',
              'Ela exige uma rede neural recorrente pré-treinada para atribuir um índice único a cada palavra.',
              'Ela colapsa sinônimos e antônimos na mesma coordenada, impedindo distinguir o sentido das frases.',
            ],
            correctIndex: 0,
            explanation:
              'Em One-Hot, cada palavra ocupa um eixo isolado em $\\mathbb{R}^{|V|}$; logo a distância entre "gato" e "cachorro" é idêntica à distância entre "gato" e "geladeira".',
          },
          {
            question:
              'Como o Negative Sampling (SGNS) acelera drasticamente o treinamento do Word2Vec?',
            options: [
              'Mantendo apenas as $100$ palavras mais frequentes do idioma e descartando o restante do vocabulário.',
              'Substituindo as duas matrizes de embeddings por uma única tabela fixa baseada em contagens TF-IDF.',
              'Trocando a softmax sobre todas as $|V|$ palavras por $1 + K$ classificações binárias com sigmoid.',
              'Congelando os vetores de contexto após a primeira passagem e atualizando apenas a palavra central.',
            ],
            correctIndex: 2,
            explanation:
              'Em vez de atualizar todas as $|V|$ linhas da matriz de saída a cada passo, o SGNS atualiza apenas o contexto positivo e $K$ amostras negativas sorteadas ($K \\ll |V|$).',
          },
          {
            question:
              'Por que embeddings estáticos como Word2Vec não resolvem sozinhos a polissemia (palavras com múltiplos sentidos)?',
            options: [
              'Porque a similaridade de cosseno ignora a norma do vetor, apagando a diferença entre substantivos e verbos.',
              'Porque o Negative Sampling sorteia apenas substantivos como exemplos negativos durante o treino.',
              'Porque vetores em $\\mathbb{R}^{300}$ não têm dimensões suficientes para representar mais de um idioma.',
              'Porque cada palavra ganha um único vetor fixo na tabela, independente da frase em que aparece.',
            ],
            correctIndex: 3,
            explanation:
              'Como o lookup é por palavra isolada sem encoder contextual, todos os sentidos de `"banco"` ou `"manga"` ficam condensados em um único ponto estático.',
          },
        ],
        references: [
          {
            title: 'Efficient Estimation of Word Representations in Vector Space (Mikolov et al., 2013)',
            url: 'https://arxiv.org/abs/1301.3781',
            kind: 'paper',
          },
          {
            title: 'Distributed Representations of Words and Phrases and their Compositionality (Mikolov et al., 2013)',
            url: 'https://arxiv.org/abs/1310.4546',
            kind: 'paper',
          },
          {
            title: 'Speech and Language Processing — 3rd ed. (Jurafsky & Martin)',
            url: 'https://web.stanford.edu/~jurafsky/slp3/',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 6.2
      // ------------------------------------------------------------------------
      {
        id: 'w6-l2',
        weekId: 6,
        number: '6.2',
        title: 'RNNs, LSTMs, Vanishing Gradients e o Gargalo do Seq2Seq (Atenção de Bahdanau)',
        tagline:
          'A jornada épica do processamento sequencial: do colapso exponencial de gradientes no tempo até o nascimento do mecanismo de Atenção.',
        durationMin: 50,
        intuition: {
          hook: 'Considere a frase: *"O engenheiro que morou por dez anos em Tóquio, aprendeu japonês e fundou duas startups **chegou** atrasado"*. Para acertar o verbo no singular, a rede precisa lembrar do sujeito 15 palavras atrás. As RNNs clássicas sofriam de uma amnésia severa — e o remédio inventado para curá-las gerou os Transformers!',
          analogyTitle: 'Ler um Livro de 500 Páginas Usando Só um Post-it',
          analogyBody:
            'Uma **RNN simples** lê um livro palavra por palavra tendo direito a anotar o resumo inteiro em **um único post-it** ($\\mathbf{h}_t$). A cada página nova, ela apaga tudo e reescreve o post-it do zero — chegando na página 400, quase nada da página 1 sobreviveu. A **LSTM** entrega ao leitor um caderno com borracha seletiva (*cell state* + *forget gate*) onde fatos importantes ficam intactos por capítulos. E a **Atenção de Bahdanau** faz a revolução final: na hora de traduzir cada palavra, o tradutor pode **olhar de volta para qualquer página específica** do texto original!',
          keyTakeaways: [
            'Uma **RNN** reutiliza os mesmos pesos $W_{hh}$ a cada passo de tempo $t$; no **BPTT**, potências repetidas de $W_{hh}$ são regidas por seus **autovalores** (raio espectral $\\rho(W_{hh})$), fazendo gradientes desaparecerem ou explodirem exponencialmente.',
            '**Gradient Clipping** contém a explosão de gradientes, mas não cura o desaparecimento de gradientes.',
            'A **LSTM** introduz o *cell state* $\\mathbf{c}_t$ com atualização **aditiva** controlada por portões (*input*, *output* e o *forget gate* adicionado por Gers et al., 1999/2000) — uma conexão residual no eixo do tempo.',
            'No **Seq2Seq** clássico, comprimir toda a frase em um único vetor final criava um **gargalo de informação**; a **Atenção de Bahdanau** resolveu isso criando um contexto dinâmico $\\mathbf{c}_t$ sobre todos os estados do encoder.',
          ],
        },
        sections: [
          {
            title: 'RNNs, BPTT e a Matemática da Amnésia (Vanishing/Exploding Gradients)',
            body: `Uma **Rede Neural Recorrente (RNN)** processa uma sequência $(\\mathbf{x}_1, \\dots, \\mathbf{x}_T)$ mantendo um vetor de estado oculto $\\mathbf{h}_t$ atualizado passo a passo com os **mesmos pesos compartilhados**:

$$\\mathbf{h}_t = \\tanh\\!\\left(W_{hh}\\mathbf{h}_{t-1} + W_{xh}\\mathbf{x}_t + \\mathbf{b}_h\\right)$$

Para treinar uma RNN, desenrolamos o laço no tempo criando uma rede profunda de $T$ camadas e aplicamos **BPTT (*Backpropagation Through Time*)**. O problema aparece ao propagar o gradiente de um erro no instante $T$ até um instante distante $k$:

$$\\frac{\\partial \\mathbf{h}_T}{\\partial \\mathbf{h}_k} = \\prod_{t=k+1}^{T} \\frac{\\partial \\mathbf{h}_t}{\\partial \\mathbf{h}_{t-1}} = \\prod_{t=k+1}^{T} \\operatorname{diag}\\!\\left(1 - \\mathbf{h}_t^2\\right) W_{hh}$$

Como a mesma matriz $W_{hh}$ é multiplicada $(T - k)$ vezes — sempre acompanhada da derivada do $\\tanh$, que é $\\le 1$ — o crescimento ou decaimento assintótico de potências de $W_{hh}$ é regido pelo **raio espectral** $\\rho(W_{hh}) = \\max_i |\\lambda_i|$, o maior módulo entre os **autovalores** de $W_{hh}$ (Pascanu et al., 2012):
- **Exploding Gradients:** quando $\\rho(W_{hh}) > 1$ (no regime linear), existem direções cujo gradiente cresce exponencialmente até virar \`NaN\`. Note uma sutileza de álgebra linear: ter o maior **valor singular** $\\sigma_{\\max}(W_{hh}) > 1$ é condição **necessária**, mas **não suficiente**, para o gradiente explodir (uma matriz não simétrica como $\\begin{bmatrix} 0 & 2 \\\\ 0 & 0 \\end{bmatrix}$ tem $\\sigma_{\\max} = 2 > 1$, mas seu quadrado já é zero e seus autovalores são $0$!). A cura prática para explosões é o **Gradient Clipping**: se $\\|\\mathbf{g}\\|_2 > \\theta$, reescalamos $\\mathbf{g} \\leftarrow \\frac{\\theta}{\\|\\mathbf{g}\\|_2}\\mathbf{g}$.
- **Vanishing Gradients:** se $\\sigma_{\\max}(W_{hh}) < 1$ (condição suficiente, pois $|\\tanh'| \\le 1$) ou se $\\rho$ efetivo com as derivadas do $\\tanh$ ficar abaixo de $1$, o gradiente de passos distantes encolhe exponencialmente para zero, deixando a rede cega para dependências de longo prazo!`,
            callout: {
              type: 'math',
              title: 'Por que Gradient Clipping Não Cura Vanishing Gradients?',
              content:
                'O clipping apenas poda a norma global do gradiente quando ela ultrapassa um teto (impedindo saltos explosivos no espaço de parâmetros). Quando os termos distantes já viraram $10^{-12}$, eles estão soterrados pelos gradientes curtos ($\\sim 10^0$) e reescalar o vetor não recupera o sinal perdido!',
            },
          },
          {
            title: 'LSTMs e GRUs: A Conexão Residual que Veio Antes da ResNet',
            body: `Em 1997, Sepp Hochreiter e Jürgen Schmidhuber atacaram o desaparecimento de gradientes criando a **LSTM (*Long Short-Term Memory*)** original, que separava uma "esteira transportadora" de longo prazo — o **estado da célula** $\\mathbf{c}_t$ (*Constant Error Carousel*) — controlada por portões de entrada e saída (*input* e *output*). Pouco depois, **Felix Gers, Jürgen Schmidhuber e Fred Cummins (1999/2000)** acrescentaram o **forget gate** (portão de esquecimento), permitindo à célula zerar memórias antigas e formando a arquitetura LSTM de três portões usada até hoje (todos com ativação Sigmoid em $(0, 1)$):

- **Forget Gate ($\\mathbf{f}_t$):** decide quanto da memória anterior $\\mathbf{c}_{t-1}$ manter ou esquecer.
- **Input Gate ($\\mathbf{i}_t$):** decide quanto da nova informação candidata $\\tilde{\\mathbf{c}}_t$ gravar na célula.
- **Output Gate ($\\mathbf{o}_t$):** decide quanto do estado interno $\\mathbf{c}_t$ expor no estado oculto $\\mathbf{h}_t$.

A mágica está na atualização **aditiva** da célula:

$$\\mathbf{c}_t = \\mathbf{f}_t \\odot \\mathbf{c}_{t-1} + \\mathbf{i}_t \\odot \\tilde{\\mathbf{c}}_t$$

Quando o portão de esquecimento fica aberto ($\\mathbf{f}_t \\approx \\mathbf{1}$), o gradiente $\\frac{\\partial \\mathbf{c}_t}{\\partial \\mathbf{c}_{t-1}} \\approx \\operatorname{diag}(\\mathbf{f}_t)$ flui quase sem atenuação por dezenas de passos! Mais tarde, em 2014, Cho et al. propuseram a **GRU (*Gated Recurrent Unit*)**, fundindo estado oculto e estado de célula em um único vetor com apenas dois portões (*reset* e *update*) — mais leve e quase tão capaz quanto a LSTM.`,
            callout: {
              type: 'tip',
              title: 'O Truque do Viés Positivo no Forget Gate',
              content:
                'Uma boa prática clássica ao treinar LSTMs (Jozefowicz et al., 2015) é inicializar o viés do *forget gate* $\\mathbf{b}_f$ em $+1.0$ (em vez de $0$). Assim $\\sigma(1) \\approx 0.73$ no início do treino, encorajando a rede a **lembrar por padrão** antes de aprender o que esquecer.',
            },
          },
          {
            title: 'O Gargalo do Seq2Seq e o Nascimento da Atenção de Bahdanau',
            body: `Em 2014, a arquitetura **Seq2Seq (Encoder–Decoder)** com LSTMs revolucionou a tradução automática: um encoder lia a frase em português palavra por palavra e entregava apenas o **último vetor** $\\mathbf{h}_T$ para um decoder gerar a tradução em inglês.

Logo ficou evidente um problema severo: o **gargalo de informação** (*information bottleneck*). Tentar comprimir uma frase de 50 palavras inteiras em um único vetor de tamanho fixo (ex.: 512 floats) derrubava drasticamente a qualidade em frases longas.

Em 2015, Dzmitry Bahdanau, Kyunghyun Cho e Yoshua Bengio mudaram a história da IA ao propor a **Atenção Aditiva (Bahdanau Attention)**: em vez de descartar $\\mathbf{h}_1, \\dots, \\mathbf{h}_{T-1}$, o decoder mantém **todos** os estados do encoder e, a cada passo de geração $t$, calcula pontuações de compatibilidade $e_{t,j} = \\mathbf{v}_a^\\top \\tanh(W_s \\mathbf{s}_{t-1} + W_h \\mathbf{h}_j)$, transforma em pesos de probabilidade com softmax $\\alpha_{t,j} = \\operatorname{softmax}_j(e_{t,j})$ e monta um **vetor de contexto sob medida**:

$$\\mathbf{c}_t = \\sum_{j=1}^{T} \\alpha_{t,j} \\mathbf{h}_j$$

O gargalo desapareceu! Só restava uma grande trava de engenharia: por causa da recorrência $\\mathbf{h}_t = f(\\mathbf{h}_{t-1}, \\mathbf{x}_t)$, RNNs e LSTMs **não conseguem paralelizar os $T$ passos de uma sequência na GPU** durante o treino. Em 2017, pesquisadores fizeram a pergunta óbvia: *"e se jogarmos fora a recorrência e ficarmos apenas com a Atenção?"* — nascia o **Transformer** da Semana 7!`,
            callout: {
              type: 'fun',
              title: 'Recorrência Não Morreu — Ela Voltou Repaginada!',
              content:
                'Embora Transformers dominem o treino paralelo, eles têm custo $O(T^2)$ em contexto muito longo e precisam de KV-cache crescente na inferência. Por isso, arquiteturas modernas de **Estado Recorrente Linear / SSMs** como **Mamba** e **RWKV** reviveram a ideia de recorrência com truques de *parallel scan* para treinar em paralelo e inferir em memória $O(1)$!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Dinâmica da Célula LSTM e Preservação de Gradiente no Tempo',
          formulaLatex:
            '\\mathbf{c}_t = \\mathbf{f}_t \\odot \\mathbf{c}_{t-1} + \\mathbf{i}_t \\odot \\tilde{\\mathbf{c}}_t, \\qquad \\mathbf{h}_t = \\mathbf{o}_t \\odot \\tanh(\\mathbf{c}_t), \\qquad \\frac{\\partial \\mathbf{c}_t}{\\partial \\mathbf{c}_{t-1}} \\approx \\operatorname{diag}(\\mathbf{f}_t)',
          explanation:
            'Na célula LSTM, a memória de longo prazo $\\mathbf{c}_t$ evolui por uma combinação aditiva ponderada pelo portão de esquecimento $\\mathbf{f}_t \\in (0,1)^d$ e pelo portão de entrada $\\mathbf{i}_t \\in (0,1)^d$. Como não há multiplicação matricial densa $W_{hh}$ no caminho direto entre $\\mathbf{c}_{t-1}$ e $\\mathbf{c}_t$, a rede controla dinamicamente quanto gradiente passa para o passado ajustando $\\mathbf{f}_t$.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{c}_t',
              meaning: 'Estado da célula (*cell state*) no passo $t$',
              intuition: 'O "caderno de longo prazo" onde memórias viajam quase sem distorção.',
            },
            {
              symbol: '\\mathbf{f}_t, \\mathbf{i}_t, \\mathbf{o}_t',
              meaning: 'Portões de esquecimento, entrada e saída em $(0, 1)^d$',
              intuition: 'Válvulas aprendíveis que decidem o que apagar, o que anotar e o que ler.',
            },
            {
              symbol: '\\tilde{\\mathbf{c}}_t',
              meaning: 'Candidato de nova memória, calculado com $\\tanh$',
              intuition: 'O novo rascunho de informação extraído da palavra atual $\\mathbf{x}_t$.',
            },
            {
              symbol: '\\odot',
              meaning: 'Produto de Hadamard (multiplicação elemento a elemento)',
              intuition: 'Cada dimensão de memória tem sua própria válvula independente.',
            },
          ],
          workedExample: {
            title: 'Fluxo de Gradiente em $T = 20$ Passos (RNN vs. LSTM) e Atualização da Célula',
            steps: [
              'Suponha uma dependência de longo prazo separada por $T = 20$ tokens. Em uma RNN simples cujo fator efetivo por passo (peso $\\times$ derivada do $\\tanh$) é $0.7$, o gradiente que chega 20 passos atrás vale $0.7^{20} \\approx 0.000798$ — **99,92% do sinal se perdeu**!',
              'Se o $\\tanh$ estiver levemente saturado (derivada $0.25$) com peso $0.9$, o fator cai para $0.225$ e após 20 passos temos $0.225^{20} \\approx 1.11 \\times 10^{-13}$ (praticamente zero em `float32`).',
              'Agora considere uma célula LSTM que aprendeu a manter o *forget gate* aberto em $f_t = 0.95$ para guardar o gênero/número do sujeito: após 20 passos, $0.95^{20} \\approx 0.3585$ (**35,85% do gradiente chega intacto** — $449\\times$ mais forte que na RNN de $0.7$!).',
              'Vejamos um passo numérico concreto da célula escalar com $c_{t-1} = 2.0$, $f_t = 0.9$, $i_t = 0.2$, candidato $\\tilde{c}_t = -1.0$ e $o_t = 0.8$:',
              'Novo estado da célula: $c_t = 0.9(2.0) + 0.2(-1.0) = 1.8 - 0.2 = 1.6$.',
              'Novo estado oculto exposto: $h_t = 0.8 \\cdot \\tanh(1.6) \\approx 0.8 \\times 0.9217 \\approx 0.7373$.',
            ],
            conclusion:
              'A atualização aditiva com portão $f_t$ próximo de $1$ transforma um decaimento catastrófico em uma memória estável — e o mesmo princípio de atalho aditivo viria a inspirar as ResNets e Transformers.',
          },
        },
        codeExample: {
          title: 'Vanishing Gradient na RNN vs. Célula LSTM e Atenção de Bahdanau em NumPy',
          language: 'python',
          description:
            'Simulamos o decaimento de gradiente ao longo de 20 passos em RNN vs. LSTM, demonstramos Gradient Clipping e rodamos um passo de Atenção de Bahdanau alinhando uma frase.',
          code: `import numpy as np

# 1) Fluxo de gradiente em T=20 passos: RNN vs LSTM
T = 20
rnn_grad = 0.7 ** T
rnn_sat_grad = (0.25 * 0.9) ** T
lstm_grad = 0.95 ** T
print(f"Gradiente após {T} passos -> RNN (0.7): {rnn_grad:.6f} | RNN sat: {rnn_sat_grad:.2e} | LSTM (f=0.95): {lstm_grad:.4f}")

# 2) Passo da célula LSTM do exemplo resolvido
c_prev, f_t, i_t, c_tilde, o_t = 2.0, 0.9, 0.2, -1.0, 0.8
c_t = f_t * c_prev + i_t * c_tilde
h_t = o_t * np.tanh(c_t)
print(f"Célula LSTM -> c_t = {c_t:.4f}, h_t = {h_t:.4f}")

# 3) Gradient Clipping por norma global L2
def clip_grad_norm(grad, max_norm=5.0):
    norm = np.linalg.norm(grad)
    if norm > max_norm:
        grad = grad * (max_norm / norm)
    return grad, norm

huge_grad = np.array([30.0, 40.0])
clipped, old_norm = clip_grad_norm(huge_grad, max_norm=5.0)
print(f"Clipping -> norma antes: {old_norm:.1f} | depois: {np.linalg.norm(clipped):.1f} | vetor: {clipped.tolist()}")

# 4) Atenção de Bahdanau: alinhando decoder a 3 palavras do encoder
words = ["O", "gato", "dorme"]
H_enc = np.array([[0.1, 0.2], [0.9, 0.8], [-0.5, 0.7]])  # (3, 2)
s_dec = np.array([0.85, 0.75])  # decoder buscando o substantivo ("cat")
W_s = np.eye(2)
W_h = np.eye(2)
v_a = np.array([1.2, 1.0])

scores = np.tanh(H_enc @ W_h.T + s_dec @ W_s.T) @ v_a
alphas = np.exp(scores - scores.max())
alphas /= alphas.sum()
context = alphas @ H_enc
print("Pesos de Atenção Bahdanau:")
for w, a in zip(words, alphas):
    print(f"  '{w:6s}' -> alpha = {a:.4f}")
print("Vetor de contexto c_t:", np.round(context, 4).tolist())`,
          expectedOutput: `Gradiente após 20 passos -> RNN (0.7): 0.000798 | RNN sat: 1.11e-13 | LSTM (f=0.95): 0.3585
Célula LSTM -> c_t = 1.6000, h_t = 0.7373
Clipping -> norma antes: 50.0 | depois: 5.0 | vetor: [3.0, 4.0]
Pesos de Atenção Bahdanau:
  'O     ' -> alpha = 0.3090
  'gato  ' -> alpha = 0.4684
  'dorme ' -> alpha = 0.2226
Vetor de contexto c_t: [0.3412, 0.5923]`,
        },
        commonPitfalls: [
          {
            myth: 'LSTMs eliminam completamente o problema de dependências de longo prazo em qualquer tamanho de texto.',
            reality:
              'LSTMs mitigam bastante o vanishing gradient em dezenas ou algumas centenas de passos, mas ainda sofrem para manter memória nítida em milhares de tokens porque toda a história precisa caber em um vetor $\\mathbf{c}_t$ de tamanho fixo.',
          },
          {
            myth: 'Atenção foi inventada no paper "Attention Is All You Need" (2017).',
            reality:
              'A atenção neural nasceu anos antes para turbinar RNNs em tradução automática (Bahdanau et al., 2015; Luong et al., 2015). A revolução do Transformer em 2017 foi remover a recorrência e usar *Multi-Head Self-Attention* exclusivamente.',
          },
          {
            myth: 'RNNs perderam para Transformers apenas porque tinham acurácia pior.',
            reality:
              'Um fator igualmente decisivo foi o **hardware (GPUs)**: RNNs são inerentemente sequenciais ($\\mathbf{h}_t$ depende de $\\mathbf{h}_{t-1}$), subutilizando milhares de núcleos da GPU durante o treinamento, enquanto Transformers processam todos os $T$ tokens em paralelo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que RNNs simples sofrem facilmente tanto de *vanishing* quanto de *exploding gradients* em sequências longas?',
            options: [
              'Porque cada passo de tempo cria uma nova matriz de pesos independente, multiplicando os parâmetros por $T$.',
              'Porque a ativação `tanh` possui derivada maior que $1$ próximo à origem, amplificando ruído a cada passo.',
              'Porque o otimizador AdamW zera o termo de momento sempre que o comprimento da frase muda entre lotes.',
              'Porque o BPTT multiplica $W_{hh}$ por $T$ passos, gerando potências regidas por seus autovalores.',
            ],
            correctIndex: 3,
            explanation:
              'Produtos repetidos de $W_{hh}$ (junto com derivadas de $\\tanh$) crescem ou encolhem exponencialmente com $T$, regidos pelo raio espectral (autovalores) — e $\\sigma_{\\max} < 1$ garante encolhimento enquanto $\\sigma_{\\max} > 1$ é necessário, mas não suficiente, para explosão.',
          },
          {
            question:
              'Qual problema do modelo Seq2Seq clássico foi resolvido pela Atenção de Bahdanau?',
            options: [
              'O gargalo de comprimir toda a frase de entrada em um único vetor final de tamanho fixo.',
              'A impossibilidade de usar embeddings densos de palavras na camada de entrada do encoder.',
              'O custo quadrático $O(T^2)$ da autoatenção quando aplicado a frases com mais de 50 palavras.',
              'A ausência de portão de esquecimento nas primeiras implementações de células LSTM.',
            ],
            correctIndex: 0,
            explanation:
              'A Atenção de Bahdanau permite ao decoder consultar dinamicamente uma soma ponderada de **todos** os estados ocultos do encoder a cada token gerado.',
          },
          {
            question:
              'O que faz o *Gradient Clipping* durante o treinamento de redes recorrentes?',
            options: [
              'Zera todas as coordenadas do gradiente menores que um limiar $\\theta$ para conter o ruído numérico.',
              'Limita a norma do gradiente a um teto mantendo sua direção, evitando saltos explosivos nos pesos.',
              'Amplifica gradientes muito pequenos multiplicando o vetor por $\\theta / \\|\\mathbf{g}\\|_2$ para curar vanishing.',
              'Descarta os passos de tempo mais antigos do BPTT sempre que o gradiente ultrapassa a norma máxima.',
            ],
            correctIndex: 1,
            explanation:
              'Se $\\|\\mathbf{g}\\|_2 > \\theta$, o clipping escala $\\mathbf{g}$ para ter norma $\\theta$ mantendo o mesmo sentido de descida — contendo explosões sem curar o desaparecimento.',
          },
        ],
        references: [
          {
            title: 'On the difficulty of training Recurrent Neural Networks (Pascanu, Mikolov & Bengio, 2012)',
            url: 'https://arxiv.org/abs/1211.5063',
            kind: 'paper',
          },
          {
            title: 'Neural Machine Translation by Jointly Learning to Align and Translate (Bahdanau, Cho & Bengio, 2014)',
            url: 'https://arxiv.org/abs/1409.0473',
            kind: 'paper',
          },
          {
            title: 'Speech and Language Processing — 3rd ed. (Jurafsky & Martin)',
            url: 'https://web.stanford.edu/~jurafsky/slp3/',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 6.3
      // ------------------------------------------------------------------------
      {
        id: 'w6-l3',
        weekId: 6,
        number: '6.3',
        title: 'Tokenização Moderna: BPE, WordPiece, SentencePiece e por que LLMs erram contar letras',
        tagline:
          'A primeira camada invisível de todo LLM — e por que o jeito como o texto é fatiado em subpalavras explica erros bizarros de soletração, aritmética e custo em português.',
        durationMin: 45,
        intuition: {
          hook: 'Por que um LLM capaz de resolver problemas de pós-graduação em física às vezes jura de pé junto que `"strawberry"` tem apenas dois `"r"`? A resposta não está na inteligência da rede — está na lupa que fatia o texto antes mesmo de o primeiro neurônio acordar: o **Tokenizador**.',
          analogyTitle: 'Ler o Mundo em Peças de LEGO Numeradas, Nunca em Letras Soltas',
          analogyBody:
            'Imagine que você nunca viu letras individuais na vida; tudo que chega aos seus olhos são **blocos de LEGO pré-montados com um número gravado**: o bloco `#4291` significa `"straw"` e o bloco `#10482` significa `"berry"`. Quando alguém mostra apenas os dois códigos `[4291, 10482]` e pergunta *"quantas letras `r` existem aí dentro?"*, você não pode simplesmente contar com o dedo — precisa lembrar de memória a soletração interna de cada peça! É exatamente assim que um LLM enxerga o texto: como sequências de IDs de **subpalavras**.',
          keyTakeaways: [
            'Tokenização por **subpalavras** resolve o dilema entre caracteres (sequências longas demais para o $O(N^2)$ da atenção) e palavras inteiras (vocabulário infinito e tokens `<UNK>`).',
            '**Byte-Level BPE** (GPT, LLaMA-3, Qwen) começa nos 256 bytes UTF-8 e funde iterativamente o par adjacente mais frequente, garantindo cobertura $100\\%$ de qualquer idioma ou emoji sem `<UNK>`.',
            '**WordPiece** (BERT) prioriza fusões pela razão $\\frac{\\operatorname{freq}(ab)}{\\operatorname{freq}(a)\\operatorname{freq}(b)}$, enquanto a biblioteca **SentencePiece** trata espaços como `▁` e suporta tanto **BPE** (LLaMA-1/2, Gemma) quanto **Unigram LM** (T5, XLNet).',
            'Espaços embutidos, cortes arbitrários em números e a maior fragmentação de idiomas menos representados no treino (como português em vocabulários anglocêntricos) impactam diretamente acurácia, latência e custo de API.',
          ],
        },
        sections: [
          {
            title: 'O Dilema da Granularidade: Caractere vs. Palavra vs. Subpalavra',
            body: `Antes de entrar na tabela de embeddings de um Transformer, uma string de texto precisa ser convertida em uma lista de inteiros (IDs) pertencentes a um vocabulário finito $V$. Há três estratégias possíveis:
- **Nível de Palavra:** \`"inteligência"\` $\\to$ 1 token. Problema: morfologias ricas (como verbos em português: *cantar, cantamos, cantaríamos*), neologismos, código e erros de digitação explodem $|V|$ para milhões de itens — e qualquer palavra desconhecida vira \`<UNK>\`, apagando informação!
- **Nível de Caractere:** vocabulário minúsculo ($\\sim 100$ caracteres), zero \`<UNK>\`. Problema: sequências ficam $4\\text{–}5\\times$ mais longas, multiplicando o custo $O(N^2)$ da autoatenção por $16\\text{–}25\\times$ e forçando a rede a gastar camadas inteiras só reconstruindo sílabas.
- **Nível de Subpalavra (o padrão universal):** palavras muito frequentes viram um único token (\`" Brasil"\`, \`"function"\`), enquanto palavras raras ou compostas são decompostas em pedaços reutilizáveis (\`"in" + "constitucional" + "issimamente"\`)!

O tamanho do vocabulário $|V|$ evoluiu rapidamente nos últimos anos: GPT-2 usava $|V| = 50.257$, LLaMA-2 usava $32.000$, GPT-4 (\`cl100k_base\`) subiu para $100.277$, LLaMA-3 para $128.256$ e Gemma-2/GPT-4o para $200.000\\text{–}256.000$ — trocando uma matriz de embeddings um pouco maior por sequências muito mais curtas e melhor suporte multilíngue e a código.`,
            callout: {
              type: 'math',
              title: 'O Trade-Off de Memória do Vocabulário $|V|$',
              content:
                'Em um modelo de dimensão $d = 4096$, aumentar $|V|$ de $32\\text{k}$ para $128\\text{k}$ adiciona cerca de $393$ milhões de parâmetros só na matriz de embeddings (e o dobro se a cabeça de saída *LM Head* não compartilhar pesos!). Em modelos pequenos (1B–3B), o vocabulário pode representar mais de 15% de todos os parâmetros.',
            },
          },
          {
            title: 'BPE, WordPiece e SentencePiece (BPE e Unigram) por Dentro',
            body: `Embora existam vários detalhes de pré-tokenização (como expressões regulares que impedem fundir letras com pontuação), três algoritmos e uma biblioteca central dominam o ecossistema de LLMs:

- **BPE (*Byte Pair Encoding* — GPT-2/3/4, LLaMA-3, Qwen):** adaptado de um algoritmo de compressão de dados de 1994 por Sennrich et al. (2015). Começa com o alfabeto base (nos LLMs modernos, os **256 bytes UTF-8**, chamado *Byte-Level BPE*) e, em cada passo, encontra o par de tokens adjacentes mais frequente no corpus de treino e o funde em um novo token até atingir o tamanho $|V|$ desejado.
- **WordPiece (BERT, DistilBERT, Electra):** também cresce de baixo para cima fundindo pares, mas em vez de pegar a maior frequência bruta, escolhe o par que maximiza a **verossimilhança** de um modelo unigrama — equivalente a maximizar $\\frac{\\operatorname{freq}(ab)}{\\operatorname{freq}(a)\\cdot\\operatorname{freq}(b)}$. Assim, evita fundir duas letras comuns que só aparecem juntas por acaso e privilegia combinações fortemente associadas (como \`q\` + \`u\`).
- **Unigram LM (T5, XLNet) e a biblioteca SentencePiece:** cuidado para não confundir **biblioteca** com **algoritmo**! O **SentencePiece** (Kudo & Richardson, 2018) é uma **biblioteca** que trata o texto como fluxo bruto de caracteres Unicode substituindo espaços pelo símbolo explícito \`▁\` (garantindo reconstrução reversível sem depender de espaços entre palavras, crucial para japonês e chinês). Ela implementa dois algoritmos distintos: **BPE** (usado por **LLaMA-1/2** e **Gemma**) e **Unigram LM** (usado por **T5** e **XLNet**), que funciona ao contrário do BPE — começa com um vocabulário grande de candidatos e **poda** iterativamente os tokens cuja remoção menos reduz a log-verossimilhança do corpus.`,
            callout: {
              type: 'tip',
              title: 'Cuidado com Espaços Invisíveis em Prompts!',
              content:
                'No Byte-Level BPE do GPT/LLaMA, o espaço geralmente fica colado ao **início** da palavra seguinte: \`"gato"\` e \`" gato"\` têm IDs completamente diferentes! Deixar um espaço sobrando no final de um prompt quebra a tokenização esperada da próxima palavra e piora a geração.',
            },
          },
          {
            title: 'Os Efeitos Colaterais Reais: "strawberry", Números e o Imposto do Português',
            body: `Como o Transformer só enxerga inteiros de subpalavras — nunca caracteres puros —, a tokenização cria fenômenos fascinantes e armadilhas reais de engenharia:

1. **Contagem de letras e inversão de strings:** \`"strawberry"\` costuma ser tokenizada como \`["str", "aw", "berry"]\` (3 IDs opacos). Para contar quantos \`"r"\` existem, o modelo precisa usar conhecimento memorizado sobre a ortografia de cada ID em vez de varrer letras uma a uma! (Modelos com *Chain-of-Thought* superam isso soletrando \`s-t-r-a-w-b-e-r-r-y\` em tokens separados antes de contar.)
2. **Aritmética frágil:** se \`123456\` vira \`["123", "456"]\` mas \`1234567\` vira \`["12", "345", "67"]\`, o alinhamento de casas decimais quebra completamente! Por isso, modelos recentes adotaram tokenização de **1 dígito por token** (LLaMA-2, Gemma) ou agrupamento consistente de **1 a 3 dígitos** (LLaMA-3, GPT-4o, **DeepSeek-V3**).
3. **A "Taxa de Tokenização" em Português:** quando um tokenizador é treinado com predominância de texto em inglês, palavras comuns do inglês viram 1 token, enquanto palavras comuns em português (especialmente com acentos e sufixos morfológicos como \`ção\`, \`ê\`, \`ã\`) costumam quebrar em 2 ou mais tokens. Esse aumento na contagem de tokens por frase — cuja magnitude varia conforme o vocabulário e o modelo — eleva diretamente o custo da API, a latência de geração e o consumo da janela de contexto.`,
            callout: {
              type: 'fun',
              title: 'Glitch Tokens: o Mistério do `SolidGoldMagikarp`',
              content:
                'No GPT-2/GPT-3, pesquisadores descobriram tokens bizarros como `SolidGoldMagikarp` que faziam o modelo alucinar ou se recusar a repeti-los! O motivo? O tokenizador foi treinado em um corpus que incluía uma tabela gigantesca de usernames do Reddit (criando um token dedicado para esse usuário), mas esses dados foram filtrados antes de treinar a rede neural — deixando o embedding desse ID completamente sem treino!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Critérios de Fusão: BPE (Frequência) vs. WordPiece (Verossimilhança)',
          formulaLatex:
            '(a^*, b^*)_{\\text{BPE}} = \\arg\\max_{(a, b)} \\operatorname{freq}(a, b), \\qquad (a^*, b^*)_{\\text{WP}} = \\arg\\max_{(a, b)} \\frac{\\operatorname{freq}(a, b)}{\\operatorname{freq}(a) \\cdot \\operatorname{freq}(b)}',
          explanation:
            'A cada iteração de construção do vocabulário, o BPE seleciona gulosamente o par de símbolos adjacentes $(a, b)$ com maior contagem absoluta no corpus. Já o WordPiece divide essa contagem pelo produto das frequências individuais, escolhendo pares com maior **informação mútua** (ou seja, que aparecem juntos muito mais vezes do que o acaso preveria).',
          symbolGlossary: [
            {
              symbol: '(a^*, b^*)',
              meaning: 'Par de símbolos adjacentes escolhido para fusão na iteração atual',
              intuition: 'As duas peças de LEGO que serão coladas em uma peça nova permanente.',
            },
            {
              symbol: '\\operatorname{freq}(a, b)',
              meaning: 'Número de ocorrências adjacentes do par $(a, b)$ no corpus inteiro',
              intuition: 'Quantas vezes $a$ aparece imediatamente antes de $b$.',
            },
            {
              symbol: '\\operatorname{freq}(a), \\operatorname{freq}(b)',
              meaning: 'Contagens totais isoladas dos símbolos $a$ e $b$',
              intuition: 'Normalizam o score no WordPiece para evitar fundir símbolos comuns por acaso.',
            },
            {
              symbol: '|V|',
              meaning: 'Tamanho alvo do vocabulário final (base + número de fusões)',
              intuition: 'Quantas peças diferentes cabem no catálogo do tokenizador.',
            },
          ],
          workedExample: {
            title: 'Executando 5 Fusões do BPE na Mão no Mini-Corpus Clássico',
            steps: [
              'Considere o corpus com marcador de fim de palavra `_` e suas frequências: `l o w _` (5), `l o w e r _` (2), `n e w e s t _` (6), `w i d e s t _` (3). **Critério de desempate:** em caso de empate na maior frequência, escolhemos o par menor em ordem alfabética.',
              'Iteração 1: conte os pares mais frequentes ponderados pela palavra: `("e", "s") = 6 + 3 = 9`, `("s", "t") = 9`, `("t", "_") = 9`, `("w", "e") = 2 + 6 = 8`, `("l", "o") = 5 + 2 = 7` e `("o", "w") = 7`. No empate em $9$, vence alfabeticamente `("e", "s") -> "es"` (e note que `("w", "e")` cai de $8$ para $2$, pois em `newest` virou `("w", "es")`).',
              'Iteração 2: o corpus agora tem `n e w es t _` (6) e `w i d es t _` (3). Empatam em $9$ os pares `("es", "t")` e `("t", "_")`; alfabeticamente fundimos `("es", "t") -> "est"`.',
              'Iteração 3: agora `("est", "_")` lidera isolado com $9$. Fundimos `("est", "_") -> "est_"`. O algoritmo descobriu sozinho o sufixo superlativo inglês `-est`!',
              'Iterações 4 e 5: os líderes passam a ser `("l", "o")` ($7$) e `("o", "w")` ($7$). Pelo desempate alfabético fundimos `("l", "o") -> "lo"`, e na iteração 5 fundimos `("lo", "w") -> "low"` ($7$).',
              'Teste em uma palavra **nunca vista** no treino: `"lowest_"` começa como `l o w e s t _` e, aplicando as 5 regras na ordem aprendida, vira exatamente `["low", "est_"]` — sem nenhum `<UNK>` e preservando morfologia real!',
            ],
            conclusion:
              'Com apenas 5 fusões guiadas por estatística pura e desempate determinístico (sem nenhuma regra gramatical programada!), o BPE descobriu raízes e sufixos produtivos capazes de generalizar para palavras inéditas.',
          },
        },
        codeExample: {
          title: 'Treinador e Codificador BPE do Zero em Python + Taxa de Compressão PT vs. EN',
          language: 'python',
          description:
            'Implementamos um tokenizador BPE determinístico com desempate alfabético, reproduzimos as 5 fusões do exemplo resolvido e comparamos duas palavras **fora do treino** em inglês (`"slowest"`) vs. português (`"lentissimo"`).',
          code: `from collections import Counter

def get_pair_stats(vocab):
    pairs = Counter()
    for symbols, freq in vocab.items():
        for i in range(len(symbols) - 1):
            pairs[(symbols[i], symbols[i + 1])] += freq
    return pairs

def merge_vocab(pair, vocab):
    a, b = pair
    merged_sym = a + b
    new_vocab = {}
    for symbols, freq in vocab.items():
        out = []
        i = 0
        while i < len(symbols):
            if i < len(symbols) - 1 and symbols[i] == a and symbols[i + 1] == b:
                out.append(merged_sym)
                i += 2
            else:
                out.append(symbols[i])
                i += 1
        new_vocab[tuple(out)] = freq
    return new_vocab

def encode_bpe(word, merges):
    symbols = list(word) + ["_"]
    for a, b in merges:
        i = 0
        out = []
        while i < len(symbols):
            if i < len(symbols) - 1 and symbols[i] == a and symbols[i + 1] == b:
                out.append(a + b)
                i += 2
            else:
                out.append(symbols[i])
                i += 1
        symbols = out
    return symbols

# 1) Mini-corpus clássico do exemplo resolvido (desempate: ordem alfabética)
raw_corpus = {"low": 5, "lower": 2, "newest": 6, "widest": 3}
vocab = {tuple(list(w) + ["_"]): f for w, f in raw_corpus.items()}
merges = []

for step in range(1, 6):
    stats = get_pair_stats(vocab)
    best_pair, best_freq = min(stats.items(), key=lambda kv: (-kv[1], kv[0]))
    vocab = merge_vocab(best_pair, vocab)
    merges.append(best_pair)
    print(f"Fusão {step}: {best_pair} -> '{best_pair[0] + best_pair[1]}' (freq={best_freq})")

print("Palavra inédita 'lowest' ->", encode_bpe("lowest", merges))

# 2) Comparação justa (ambas fora do treino) em inglês vs. português
en_tokens = encode_bpe("slowest", merges)
pt_tokens = encode_bpe("lentissimo", merges)
print(f"EN 'slowest'    ({len('slowest'):2d} chars, fora do treino) -> {len(en_tokens)} tokens: {en_tokens}")
print(f"PT 'lentissimo' ({len('lentissimo'):2d} chars, fora do treino) -> {len(pt_tokens)} tokens: {pt_tokens}")`,
          expectedOutput: `Fusão 1: ('e', 's') -> 'es' (freq=9)
Fusão 2: ('es', 't') -> 'est' (freq=9)
Fusão 3: ('est', '_') -> 'est_' (freq=9)
Fusão 4: ('l', 'o') -> 'lo' (freq=7)
Fusão 5: ('lo', 'w') -> 'low' (freq=7)
Palavra inédita 'lowest' -> ['low', 'est_']
EN 'slowest'    ( 7 chars, fora do treino) -> 3 tokens: ['s', 'low', 'est_']
PT 'lentissimo' (10 chars, fora do treino) -> 11 tokens: ['l', 'e', 'n', 't', 'i', 's', 's', 'i', 'm', 'o', '_']`,
        },
        commonPitfalls: [
          {
            myth: 'Um token sempre equivale a uma palavra do dicionário.',
            reality:
              'Uma regra prática comum em inglês (em tokenizadores BPE como os da família GPT) é cerca de 4 caracteres por token (~75 palavras a cada 100 tokens). Em português ou código-fonte, palavras longas, acentos e símbolos frequentemente viram 2, 3 ou mais tokens.',
          },
          {
            myth: 'Um LLM lê caracteres um por um e depois agrupa mentalmente em palavras.',
            reality:
              'A rede neural **nunca vê caracteres brutos**: o tokenizador roda fora do modelo como pré-processamento determinístico e entrega apenas uma lista de IDs inteiros de subpalavras.',
          },
          {
            myth: 'Quanto maior o vocabulário $|V|$, melhor e mais barato o modelo sempre fica.',
            reality:
              'Vocabulários gigantes encurtam sequências, mas aumentam muito o custo de memória e computação da camada de embeddings e da softmax de saída ($|V| \\times d$), além de criar tokens muito raros com poucos exemplos de treino.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que o Byte-Level BPE (usado em GPT-4 e LLaMA-3) elimina completamente o problema de tokens desconhecidos (`<UNK>`)?',
            options: [
              'Porque inclui previamente todas as palavras dicionarizadas dos principais idiomas humanos na tabela fixa.',
              'Porque sua base são os 256 bytes do UTF-8, decompondo qualquer caractere ou emoji sem gerar `<UNK>`.',
              'Porque substitui automaticamente acentos e símbolos raros pelo equivalente ASCII mais próximo na pré-tokenização.',
              'Porque converte palavras desconhecidas em embeddings aleatórios sorteados sob demanda na primeira camada.',
            ],
            correctIndex: 1,
            explanation:
              'Qualquer texto válido em UTF-8 é uma sequência de bytes em `0..255`; mesmo que nenhuma fusão se aplique a um caractere raro ou emoji, ele cai graciosamente em seus bytes individuais sem gerar `<UNK>`.',
          },
          {
            question:
              'Qual é a principal diferença entre o critério de escolha de fusão do BPE e do WordPiece?',
            options: [
              'BPE parte de um vocabulário grande e poda tokens raros, enquanto WordPiece cresce fundindo pares.',
              'BPE opera apenas sobre caracteres ASCII, enquanto WordPiece opera exclusivamente sobre palavras inteiras.',
              'BPE maximiza a frequência absoluta $\\operatorname{freq}(a,b)$; WordPiece maximiza $\\frac{\\operatorname{freq}(a,b)}{\\operatorname{freq}(a)\\operatorname{freq}(b)}$.',
              'WordPiece prioriza fundir letras mais frequentes primeiro, enquanto BPE dá prioridade aos pares menos frequentes.',
            ],
            correctIndex: 2,
            explanation:
              'Ao dividir pelas frequências marginais $\\operatorname{freq}(a)$ e $\\operatorname{freq}(b)$, o WordPiece evita fundir símbolos muito comuns que coocorrem apenas por acaso.',
          },
          {
            question:
              'Por que LLMs frequentemente erram tarefas simples em nível de caractere, como contar quantas vezes a letra `"r"` aparece em `"strawberry"`?',
            options: [
              'Porque a palavra entra fatiada em poucos IDs opacos de subpalavras, ocultando a lista direta de letras.',
              'Porque o Byte-Level BPE remove letras repetidas consecutivas durante a etapa de normalização UTF-8.',
              'Porque a matriz de atenção causal não consegue olhar para trás em palavras com mais de oito letras.',
              'Porque o vocabulário atribui o mesmo ID inteiro a todas as palavras derivadas da mesma raiz morfológica.',
            ],
            correctIndex: 0,
            explanation:
              'O modelo recebe apenas IDs numéricos inteiros correspondentes a blocos inteiros de caracteres; sem decompor explicitamente a palavra letra a letra no raciocínio, ele precisa inferir a ortografia interna a partir dos pesos.',
          },
        ],
        references: [
          {
            title: 'Neural Machine Translation of Rare Words with Subword Units — BPE (Sennrich, Haddow & Birch, 2015)',
            url: 'https://arxiv.org/abs/1508.07909',
            kind: 'paper',
          },
          {
            title: 'Subword Regularization: Improving Neural Network Translation Models with Multiple Subword Candidates — Unigram (Kudo, 2018)',
            url: 'https://arxiv.org/abs/1804.10959',
            kind: 'paper',
          },
          {
            title: 'SentencePiece: A simple and language independent subword tokenizer and detokenizer (Kudo & Richardson, 2018)',
            url: 'https://arxiv.org/abs/1808.06226',
            kind: 'paper',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 6.4
      // ------------------------------------------------------------------------
      {
        id: 'w6-l4',
        weekId: 6,
        number: '6.4',
        title: 'NLP Clássico na Prática: TF-IDF, Classificação de Texto e Comparação com Embeddings',
        tagline:
          'Por que um baseline de TF-IDF + Regressão Logística ainda surpreende em produção — e quando vale migrar para embeddings densos.',
        durationMin: 45,
        intuition: {
          hook: 'Antes de alugar uma GPU para ajustar um modelo neural ou pagar chamadas de API de LLM para classificar chamados de clientes, existe uma linha de base que treina em milissegundos na CPU e muitas vezes é difícil de bater.',
          analogyTitle: 'O Índice Remissivo Inteligente de uma Enciclopédia',
          analogyBody:
            'Se você quiser descobrir se uma página fala sobre culinária ou direito trabalhista, contar a palavra `"de"` não ajuda porque ela aparece em todas as páginas. Já `"fermento"` ou `"rescisão"` aparecem em poucas páginas, mas quando surgem várias vezes em um texto, entregam o assunto na hora! O **TF-IDF** transforma essa intuição em peso numérico: valoriza termos frequentes *neste* documento (**TF**) e raros *na coleção inteira* (**IDF**). Depois, um classificador linear simples aprende pesos positivos e negativos por palavra — rápido, leve e fácil de auditar.',
          keyTakeaways: [
            '**TF-IDF** combina a frequência local da palavra no documento (**TF**) com sua raridade global na coleção (**IDF**), gerando vetores esparsos normalizados.',
            'Adicionar **bigramas** (`ngram_range=(1, 2)`) permite ao modelo linear distinguir `"gostei"` de `"não gostei"` sem perder velocidade.',
            'Em classificação de texto com `scikit-learn`, encapsule `TfidfVectorizer` + `LogisticRegression` em um **`Pipeline`** para impedir que o vocabulário e o IDF vazem dados do teste para o treino.',
            '**TF-IDF** supera ou empata em buscas lexicais exatas, jargões e bases pequenas com latência mínima; **embeddings densos** vencem quando há paráfrases, sinônimos e palavras fora do vocabulário.',
          ],
        },
        sections: [
          {
            title: 'Pré-processamento Consciente, n-gramas e Vetorização TF-IDF',
            body: `No NLP clássico, cada documento vira um vetor numérico cujas colunas correspondem aos termos do vocabulário. Em vez de contagens brutas (*Bag-of-Words*), o **TF-IDF (*Term Frequency–Inverse Document Frequency*)** multiplica dois fatores:
- **TF (*Term Frequency*):** quantas vezes o termo $t$ aparece no documento $d$.
- **IDF (*Inverse Document Frequency*):** quão raro $t$ é na coleção de $N$ documentos — palavras presentes em quase todo texto recebem peso baixo; termos específicos recebem peso alto.

Para deixar a representação mais rica sem complicar o modelo, usamos duas práticas simples:
1. **n-gramas (\`ngram_range=(1, 2)\`):** além de palavras isoladas (unigramas), incluímos pares consecutivos (bigramas) como \`"nao funcionou"\` ou \`"cartao clonado"\`, capturando negações e expressões compostas.
2. **Limpeza cuidadosa:** padronizar minúsculas ajuda, mas **cuidado ao remover *stopwords*** (palavras funcionais como \`"de"\`, \`"para"\`, \`"não"\`) no piloto automático — listas prontas de stopwords frequentemente incluem \`"não"\`, \`"sem"\` e \`"nunca"\`, invertendo completamente o sentido em análise de sentimento ou triagem de reclamações!`,
            callout: {
              type: 'warning',
              title: 'O Perigo Silencioso das Stopwords',
              content:
                'Se você remover `"não"` e `"nunca"` antes de vetorizar avaliações de produto, a frase `"não recomendo nunca"` vira apenas `"recomendo"`. Em tarefas onde negação ou contraste importam, prefira deixar o próprio IDF e os pesos da regressão logística reduzirem o impacto de palavras irrelevantes.',
            },
          },
          {
            title: 'Classificação de Texto com Pipeline e Avaliação Sem Vazamento',
            body: `Combinar **TF-IDF + Regressão Logística** (ou **Linear SVM**) continua sendo o primeiro experimento obrigatório em quase qualquer projeto de classificação de texto (triagem de chamados, filtro de spam, categorização de produtos ou notícias).

Dois cuidados de engenharia definem se sua avaliação é confiável:
- **Use \`Pipeline\` para zerar vazamento de dados (*data leakage*):** nunca chame \`vectorizer.fit_transform(X_todo)\` antes de separar treino e teste! Se você fizer isso, o dicionário e os pesos IDF enxergam palavras e frequências do conjunto de teste antes da avaliação. Dentro de um \`Pipeline\`, o \`fit\` do vetorizador roda **exclusivamente sobre o treino**, e o teste recebe apenas \`transform\`.
- **Avalie além da acurácia:** em sistemas reais (por exemplo, $80\\%$ de chamados comuns e $5\\%$ de fraudes), a acurácia esconde erros na classe minoritária. Acompanhe a **matriz de confusão**, precisão, revocação e **Macro-F1** (média simples do F1 entre classes, dando peso igual às classes raras).

Além de treinar em frações de segundo na CPU, esse pipeline tem uma vantagem enorme para negócios e auditoria: basta ordenar os maiores coeficientes da Regressão Logística para enxergar **exatamente quais palavras** estão empurrando cada classe — descobrindo rapidamente se o modelo decorou um atalho espúrio (como o nome de um atendente ou uma data fixa).`,
            callout: {
              type: 'tip',
              title: 'Inspecione os Pesos Antes de Ir para Produção',
              content:
                'Olhar os 10 termos de maior peso positivo por classe em uma Regressão Logística sobre TF-IDF funciona como um raio-X instantâneo: se a classe "urgente" depender de um código interno de formulário em vez do texto do cliente, você descobre o vazamento em segundos.',
            },
          },
          {
            title: 'TF-IDF vs. Embeddings Densos: Quando Usar Cada Abordagem',
            body: `Com a popularidade de embeddings neurais e LLMs, é tentador descartar o TF-IDF como "coisa antiga". Na prática de engenharia, as duas famílias têm forças complementares bem claras:

- **Quando TF-IDF (ou BM25, variante que satura a contagem de termos e ajusta pelo tamanho do documento) brilha:**
  - **Termos exatos e códigos:** códigos de erro (\`HTTP_504\`, \`NF-e\`), nomes de peças, SKUs, siglas médicas ou jurídicas que um modelo genérico pode diluir.
  - **Bases pequenas ou médias com léxico marcado:** com poucas centenas de exemplos bem rotulados, TF-IDF + modelo linear é estável, determinístico e difícil de sofrer overfitting severo quando regularizado com $L_2$.
  - **Custo e latência extremos:** inferência em CPU na casa de microssegundos/milissegundos, sem GPU nem chamadas externas.

- **Quando Embeddings densos (e modelos pré-treinados) vencem:**
  - **Sinônimos e paráfrases:** se o treino só tinha \`"fatura"\` e \`"boleto"\`, e o cliente escreve \`"cobrança indevida no cartão"\`, o vetor TF-IDF tem interseção lexical quase nula; já embeddings pré-treinados colocam termos financeiramente afins na mesma vizinhança geométrica!
  - **Textos muito curtos e variados ou multilíngues:** quando há pouca sobreposição literal de palavras entre treino e teste.

Por isso, em sistemas modernos de busca e RAG (Semana 13), o padrão mais robusto costuma ser **busca híbrida**: combinar o escore lexical (TF-IDF / BM25) com a similaridade semântica de embeddings densos!`,
            callout: {
              type: 'fun',
              title: 'Sempre Comece pelo Baseline Simples',
              content:
                'Regra de ouro em projetos reais de NLP: primeiro construa TF-IDF + Regressão Logística em 15 linhas e meça o Macro-F1. Só justifique o custo de GPU, latência e manutenção de um modelo neural se ele entregar ganho mensurável acima desse baseline.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Fórmula do TF-IDF Suavizado (scikit-learn) e Normalização L2',
          formulaLatex:
            '\\operatorname{tfidf}(t, d) = \\operatorname{tf}(t, d) \\cdot \\left(\\ln\\frac{1 + N}{1 + \\operatorname{df}(t)} + 1\\right), \\qquad \\hat{\\mathbf{v}}_d = \\frac{\\mathbf{v}_d}{\\|\\mathbf{v}_d\\|_2}',
          explanation:
            'A formulação padrão do `TfidfVectorizer` no `scikit-learn` (`smooth_idf=True`, `norm="l2"`) soma $1$ no numerador e no denominador do logaritmo (como se houvesse um documento extra contendo todos os termos, evitando divisão por zero) e soma $+1$ fora do logaritmo para que termos presentes em todos os documentos não recebam peso zero. Por fim, normaliza cada vetor de documento pela sua norma $L_2$ para que textos longos não dominem textos curtos apenas pelo tamanho.',
          symbolGlossary: [
            {
              symbol: '\\operatorname{tf}(t, d)',
              meaning: 'Contagem (frequência) do termo $t$ no documento $d$',
              intuition: 'Quantas vezes aquela palavra aparece no texto analisado.',
            },
            {
              symbol: 'N',
              meaning: 'Número total de documentos no conjunto de treino',
              intuition: 'O tamanho da biblioteca usada para medir raridade.',
            },
            {
              symbol: '\\operatorname{df}(t)',
              meaning: 'Número de documentos do treino que contêm o termo $t$ ao menos uma vez',
              intuition: 'Em quantos textos diferentes essa palavra aparece.',
            },
            {
              symbol: '\\hat{\\mathbf{v}}_d',
              meaning: 'Vetor TF-IDF do documento $d$ com norma unitária ($\\|\\hat{\\mathbf{v}}_d\\|_2 = 1$)',
              intuition: 'Permite comparar documentos de tamanhos diferentes diretamente pelo produto escalar (cosseno).',
            },
          ],
          workedExample: {
            title: 'Calculando o Vetor TF-IDF Completo de um Documento na Mão ($N = 3$)',
            steps: [
              'Considere $N = 3$ documentos curtos: $d_1 = \\text{"entrega atrasou muito"}$, $d_2 = \\text{"entrega rapida produto otimo"}$, $d_3 = \\text{"produto chegou quebrado"}$.',
              'Conte a frequência de documentos ($\\operatorname{df}$) dos 3 termos de $d_1$: `"entrega"` aparece em $2$ documentos ($d_1, d_2$), `"atrasou"` aparece em $1$ ($d_1$) e `"muito"` aparece em $1$ ($d_1$).',
              'Calcule os pesos IDF suavizados: $\\operatorname{idf}(\\text{"entrega"}) = \\ln\\!\\left(\\frac{1 + 3}{1 + 2}\\right) + 1 = \\ln\\!\\left(\\frac{4}{3}\\right) + 1 \\approx 0{,}2877 + 1 = 1{,}2877$; e $\\operatorname{idf}(\\text{"atrasou"}) = \\operatorname{idf}(\\text{"muito"}) = \\ln\\!\\left(\\frac{1 + 3}{1 + 1}\\right) + 1 = \\ln(2) + 1 \\approx 0{,}6931 + 1 = 1{,}6931$.',
              'Como cada termo ocorre $\\operatorname{tf} = 1$ vez em $d_1$, os pesos brutos de $d_1$ nas posições (`"entrega"`, `"atrasou"`, `"muito"`) são $[1{,}2877,\\ 1{,}6931,\\ 1{,}6931]$ (e $0$ nos demais termos).',
              'Calcule a norma $L_2$ de $d_1$: $\\|\\mathbf{v}_{d_1}\\|_2 = \\sqrt{1{,}2877^2 + 1{,}6931^2 + 1{,}6931^2} = \\sqrt{1{,}6581 + 2{,}8667 + 2{,}8667} = \\sqrt{7{,}3916} \\approx 2{,}7188$.',
              'Divida cada entrada pela norma $2{,}7188$: `"entrega"` $\\to 1{,}2877 / 2{,}7188 \\approx 0{,}4736$; `"atrasou"` $\\to 1{,}6931 / 2{,}7188 \\approx 0{,}6228$; `"muito"` $\\to 1{,}6931 / 2{,}7188 \\approx 0{,}6228$. Confira: $0{,}4736^2 + 0{,}6228^2 + 0{,}6228^2 \\approx 1{,}0000$!',
            ],
            conclusion:
              'Mesmo com todos os termos aparecendo 1 vez em $d_1$, `"atrasou"` e `"muito"` recebem peso $31\\%$ maior ($0{,}6228$) do que `"entrega"` ($0{,}4736$) por serem mais raros na coleção.',
          },
        },
        codeExample: {
          title: 'TF-IDF Verificado, Pipeline de Classificação de Texto e Ilustração com Embeddings',
          language: 'python',
          description:
            'Reproduzimos o exemplo numérico de TF-IDF no `scikit-learn`, treinamos um `Pipeline` de classificação de chamados em português avaliado por Macro-F1 e ilustramos — com um mini-espaço semântico 3D escrito à mão, apenas didático — a diferença de comportamento entre TF-IDF e embeddings densos em termos exatos vs. paráfrases sem palavras em comum.',
          code: `import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.pipeline import Pipeline

# 1) Verificação do exemplo numérico de TF-IDF (N = 3)
mini_docs = [
    "entrega atrasou muito",
    "entrega rapida produto otimo",
    "produto chegou quebrado",
]
vec_ex = TfidfVectorizer()
X_ex = vec_ex.fit_transform(mini_docs)
vocab_ex = vec_ex.vocabulary_
print("IDF exemplo:")
for term in ["entrega", "atrasou", "muito"]:
    idx = vocab_ex[term]
    print(f"  {term:8s} | idf = {vec_ex.idf_[idx]:.4f} | tfidf(d1) = {X_ex[0, idx]:.4f}")

# 2) Classificação de chamados (3 classes) com Pipeline sem vazamento
train_texts = [
    "pedido nao chegou entrega atrasada",
    "rastreio parado correios atraso entrega",
    "caixa veio amassada produto quebrado entrega",
    "prazo de entrega venceu pedido sumiu",
    "pacote extraviado transportadora atrasou",
    "fatura veio duplicada quero reembolso",
    "boleto pago duas vezes estorno financeiro",
    "nota fiscal errada valor fatura incorreto",
    "solicito reembolso parcela boleto duplicado",
    "pagamento confirmado mas fatura em aberto",
    "erro 504 no login aplicativo travando",
    "sistema fechando erro ao abrir senha",
    "aplicativo nao carrega tela branca erro 504",
    "bug no cadastro senha invalida suporte",
    "falha conexao servidor erro acesso conta",
]
train_labels = ["entrega"] * 5 + ["financeiro"] * 5 + ["suporte"] * 5

test_texts = [
    "entrega atrasou transportadora nao atualiza rastreio",
    "pedido chegou quebrado na caixa",
    "fatura duplicada preciso de reembolso do boleto",
    "estorno do pagamento na nota fiscal",
    "erro 504 ao tentar login no aplicativo",
    "tela branca sistema travando apos senha",
]
test_labels = ["entrega", "entrega", "financeiro", "financeiro", "suporte", "suporte"]

pipe = Pipeline([
    ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
    ("clf", LogisticRegression(C=3.0, max_iter=500, random_state=42)),
])
pipe.fit(train_texts, train_labels)
preds = pipe.predict(test_texts)
print(f"Teste TF-IDF -> acurácia = {accuracy_score(test_labels, preds)*100:.1f}% | Macro-F1 = {f1_score(test_labels, preds, average='macro'):.4f}")

# 3) Ilustração didática: código interno exato vs. paráfrase sem palavras do treino
# Mini-espaço semântico 3D ilustrativo, com vetores escritos à mão: [logística, finanças, tecnologia]
# Simulando o caso em que o código de erro '504' fica fora da tabela de embeddings
word_emb = {
    "entrega": [0.95, 0.05, 0.05], "pedido": [0.90, 0.10, 0.05], "pacote": [0.95, 0.05, 0.05],
    "encomenda": [0.94, 0.06, 0.05], "despacho": [0.92, 0.08, 0.05], "envio": [0.93, 0.07, 0.05],
    "fatura": [0.05, 0.95, 0.05], "boleto": [0.05, 0.95, 0.05], "reembolso": [0.10, 0.92, 0.05],
    "cobranca": [0.05, 0.94, 0.06], "cartao": [0.05, 0.93, 0.08],
    "erro": [0.05, 0.05, 0.95], "login": [0.05, 0.08, 0.95], "aplicativo": [0.05, 0.05, 0.95],
    "sistema": [0.05, 0.05, 0.94],
}

def doc_embedding(text):
    vecs = [np.array(word_emb[w]) for w in text.split() if w in word_emb]
    if not vecs:
        return None
    v = np.mean(vecs, axis=0)
    return v / (np.linalg.norm(v) + 1e-8)

classes = sorted(set(train_labels))
centroids = {
    c: np.mean([doc_embedding(t) for t, y in zip(train_texts, train_labels) if y == c and doc_embedding(t) is not None], axis=0)
    for c in classes
}

def predict_emb(text):
    v = doc_embedding(text)
    if v is None:
        return "desconhecido"
    return max(classes, key=lambda c: float(v @ centroids[c] / (np.linalg.norm(centroids[c]) + 1e-8)))

queries = [
    ("Código exato ", "504"),
    ("Paráfrase OOV", "encomenda despacho envio"),
]
for tag, q in queries:
    nnz = pipe.named_steps["tfidf"].transform([q]).nnz
    probs = pipe.predict_proba([q])[0]
    p_tfidf = pipe.classes_[int(np.argmax(probs))]
    p_emb = predict_emb(q)
    print(f"{tag} ('{q}') -> TF-IDF nnz={nnz}: '{p_tfidf}' ({probs.max()*100:.1f}%) | Embedding: '{p_emb}'")`,
          expectedOutput: `IDF exemplo:
  entrega  | idf = 1.2877 | tfidf(d1) = 0.4736
  atrasou  | idf = 1.6931 | tfidf(d1) = 0.6228
  muito    | idf = 1.6931 | tfidf(d1) = 0.6228
Teste TF-IDF -> acurácia = 100.0% | Macro-F1 = 1.0000
Código exato  ('504') -> TF-IDF nnz=1: 'suporte' (48.0%) | Embedding: 'desconhecido'
Paráfrase OOV ('encomenda despacho envio') -> TF-IDF nnz=0: 'financeiro' (34.1%) | Embedding: 'entrega'`,
        },
        commonPitfalls: [
          {
            myth: 'Calcular `TfidfVectorizer().fit_transform(X)` no conjunto inteiro antes do `train_test_split` apenas economiza código e não afeta o resultado.',
            reality:
              'Ajustar o vetorizador no dataset inteiro causa **vazamento de dados** (*data leakage*): termos e frequências IDF do conjunto de teste influenciam a escala do treino, inflando artificialmente as métricas de validação.',
          },
          {
            myth: 'Remover todas as palavras de uma lista pronta de stopwords sempre melhora modelos clássicos de texto.',
            reality:
              'Listas genéricas costumam apagar palavras de negação (`"não"`, `"sem"`, `"nunca"`) e intensificadores cruciais para análise de sentimento ou classificação de intenção. Sempre teste com e sem remoção na validação.',
          },
          {
            myth: 'TF-IDF consegue reconhecer automaticamente que `"notebook"` e `"laptop"` significam a mesma coisa.',
            reality:
              'TF-IDF é puramente **lexical**: cada palavra ou n-grama distinto ocupa uma coluna ortogonal. Se o treino só viu `"notebook"` e o cliente escreve `"laptop"`, o TF-IDF vê sobreposição zero — cenário onde embeddings densos fazem diferença.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em uma coleção de $N = 100$ documentos, a palavra `"sistema"` aparece em todos os $100$ documentos e a palavra `"estorno"` aparece em apenas $4$. Como a fórmula suavizada do TF-IDF do `scikit-learn` compara os pesos IDF das duas?',
            options: [
              'Atribui IDF $= 0$ para `"sistema"` e IDF negativo para `"estorno"` por ser rara.',
              'Atribui o mesmo IDF igual a $1{,}0$ às duas palavras porque a normalização L2 anula o fator IDF.',
              'Atribui IDF maior para `"sistema"`, pois sua frequência total na coleção é mais alta.',
              'Atribui IDF $= 1{,}0$ para `"sistema"` e $\\approx 4{,}01$ para `"estorno"`.',
            ],
            correctIndex: 3,
            explanation:
              'Pela fórmula suavizada $\\ln((1 + N)/(1 + \\operatorname{df})) + 1$: para `"sistema"`, $\\ln(101/101) + 1 = 1{,}0$; para `"estorno"`, $\\ln(101/5) + 1 \\approx 3{,}0057 + 1 = 4{,}0057$ — recompensando fortemente o termo mais discriminativo.',
          },
          {
            question:
              'Por que devemos encapsular `TfidfVectorizer` e `LogisticRegression` dentro de um `Pipeline` ao rodar validação cruzada ou split treino/teste?',
            options: [
              'Para converter automaticamente vetores esparsos TF-IDF em embeddings densos de 300 dimensões.',
              'Para ajustar vocabulário e pesos IDF apenas no treino de cada dobra, evitando vazamento de dados.',
              'Porque a `LogisticRegression` do `scikit-learn` não aceita matrizes esparsas fora de um `Pipeline`.',
              'Para remover automaticamente stopwords de negação em português antes de calcular os bigramas.',
            ],
            correctIndex: 1,
            explanation:
              'O `Pipeline` garante que `fit` do `TfidfVectorizer` rode somente nos dados de treino (ou em cada dobra de treino na validação cruzada), mantendo o teste completamente isolado até o `transform`.',
          },
          {
            question:
              'Em qual cenário prático um sistema baseado em **TF-IDF + modelo linear** tende a ser a melhor primeira escolha em relação a embeddings densos de um modelo neural grande?',
            options: [
              'Quando o cliente escreve em idiomas diferentes dos presentes nos documentos de treino.',
              'Quando treino e teste quase não compartilham palavras literais e dependem de sinônimos amplos.',
              'Quando há códigos exatos, poucos dados e exigência de baixa latência na CPU.',
              'Quando a tarefa exige traduzir frases longas mantendo a concordância gramatical entre parágrafos.',
            ],
            correctIndex: 2,
            explanation:
              'TF-IDF brilha em correspondência lexical exata (códigos, SKUs, siglas), roda em milissegundos na CPU e permite inspecionar diretamente os pesos de cada palavra — enquanto embeddings vencem em paráfrases e transferências entre idiomas.',
          },
        ],
        exercises: [
          {
            prompt:
              'Em um corpus de $N = 9$ documentos, o termo `"fraude"` aparece em $\\operatorname{df} = 1$ documento e o termo `"cliente"` aparece em $\\operatorname{df} = 4$ documentos. Usando o IDF suavizado do `scikit-learn` ($\\ln\\frac{1+N}{1+\\operatorname{df}} + 1$), calcule o IDF de cada termo e o vetor TF-IDF normalizado $L_2$ de um documento que contém apenas `"cliente fraude fraude"` ($\\operatorname{tf}(\\text{"cliente"}) = 1$, $\\operatorname{tf}(\\text{"fraude"}) = 2$).',
            hint: 'Calcule primeiro $\\ln(10/2) + 1$ e $\\ln(10/5) + 1$, multiplique pelas respectivas contagens TF e divida pela norma euclidiana.',
            solution:
              '$\\operatorname{idf}(\\text{"fraude"}) = \\ln(10/2) + 1 = \\ln(5) + 1 \\approx 1{,}6094 + 1 = 2{,}6094$. $\\operatorname{idf}(\\text{"cliente"}) = \\ln(10/5) + 1 = \\ln(2) + 1 \\approx 0{,}6931 + 1 = 1{,}6931$. Vetor bruto: $\\text{cliente} = 1 \\times 1{,}6931 = 1{,}6931$; $\\text{fraude} = 2 \\times 2{,}6094 = 5{,}2189$. Norma $L_2$: $\\sqrt{1{,}6931^2 + 5{,}2189^2} = \\sqrt{2{,}8667 + 27{,}2367} = \\sqrt{30{,}1034} \\approx 5{,}4867$. Vetor normalizado: $\\text{cliente} \\approx 1{,}6931 / 5{,}4867 = 0{,}3086$ e $\\text{fraude} \\approx 5{,}2189 / 5{,}4867 = 0{,}9512$.',
          },
          {
            prompt:
              'Explique por que um modelo de **Bag-of-Words com apenas unigramas** não consegue distinguir `"o filme nao foi excelente mas a trilha foi incrivel"` de `"a trilha nao foi excelente mas o filme foi incrivel"`, e indique como `ngram_range=(1, 2)` ajuda parcialmente nesse problema.',
            hint: 'Compare o conjunto de palavras individuais (unigramas) e o conjunto de pares adjacentes (bigramas) das duas frases.',
            solution:
              'Com apenas unigramas, as duas frases têm exatamente as mesmas palavras e as mesmas contagens (`o`, `a`, `filme`, `trilha`, `nao`, `excelente`, `mas`, `incrivel` uma vez cada, e `foi` duas vezes); logo, os vetores de unigramas são idênticos e o modelo não sabe quem recebeu o `"nao"` nem quem recebeu o `"incrivel"`. Ao incluir bigramas com `ngram_range=(1, 2)`, surgem termos distintos como `"filme nao"` e `"trilha foi"` na primeira frase contra `"trilha nao"` e `"filme foi"` na segunda, recuperando parte da estrutura local — embora ligações mais distantes (como qual substantivo se liga a `"incrivel"`) ainda exijam modelos sequenciais ou Transformers.',
          },
          {
            prompt:
              'Um classificador de tickets tem 3 classes no teste: `duvida` (80 casos, F1 $= 0{,}92$), `cobranca` (15 casos, F1 $= 0{,}60$) e `fraude` (5 casos, F1 $= 0{,}20$). Calcule o **Macro-F1** e o **Weighted-F1** (ponderado pelo suporte) e explique qual dos dois alerta melhor sobre a falha grave na detecção de fraudes.',
            hint: 'Macro-F1 é a média aritmética simples dos 3 valores; Weighted-F1 pondera cada F1 pela fração de exemplos daquela classe no teste ($100$ no total).',
            solution:
              '$\\text{Macro-F1} = \\frac{0{,}92 + 0{,}60 + 0{,}20}{3} = \\frac{1{,}72}{3} \\approx 0{,}5733$. $\\text{Weighted-F1} = 0{,}80(0{,}92) + 0{,}15(0{,}60) + 0{,}05(0{,}20) = 0{,}736 + 0{,}090 + 0{,}010 = 0{,}8360$. Enquanto o Weighted-F1 ($0{,}836$) parece alto porque a classe majoritária domina $80\\%$ do volume, o **Macro-F1** ($0{,}573$) expõe imediatamente que o desempenho em `fraude` ($0{,}20$) está inaceitável.',
          },
        ],
        references: [
          {
            title: 'scikit-learn Documentation — TfidfVectorizer',
            url: 'https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html',
            kind: 'docs',
          },
          {
            title: 'scikit-learn Documentation — Pipeline',
            url: 'https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html',
            kind: 'docs',
          },
          {
            title: 'Introduction to Information Retrieval (Manning, Raghavan & Schütze)',
            url: 'https://nlp.stanford.edu/IR-book/',
            kind: 'livro',
          },
          {
            title: 'Speech and Language Processing — 3rd ed. (Jurafsky & Martin)',
            url: 'https://web.stanford.edu/~jurafsky/slp3/',
            kind: 'livro',
          },
        ],
      },
    ],
  },
];
