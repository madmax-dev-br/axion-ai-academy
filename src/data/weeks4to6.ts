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
    estimatedHours: '6–8 horas',
    difficulty: 'Intermediário',
    accent: 'violet',
    mathPrereq: 'Multiplicação de matrizes, derivadas parciais e regra da cadeia (Semanas 1 e 2)',
    learningGoals: [
      'Entender geometricamente por que um único Perceptron falha no XOR e como camadas ocultas + não-linearidades dobram o espaço de entrada.',
      'Interpretar o Teorema da Aproximação Universal e por que profundidade vence largura extrema na prática.',
      'Escolher funções de ativação modernas (ReLU, GELU, SiLU/SwiGLU) e inicializações (Xavier/He) preservando a variância dos sinais.',
      'Construir um motor de diferenciação automática (Autograd / Backpropagation) em grafos computacionais e validá-lo com gradientes numéricos.',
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
            title: '1. O Perceptron de Rosenblatt e o Muro do XOR',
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
            title: '2. A Arquitetura MLP: Dobrando o Espaço de Representação',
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
            title: '3. O Teorema da Aproximação Universal: Largura vs. Profundidade',
            body: `Em 1989–1991, George Cybenko e Kurt Hornik provaram um dos resultados mais célebres da teoria de redes neurais: o **Teorema da Aproximação Universal**. Informalmente:

> Qualquer função contínua $f: [0,1]^d \\to \\mathbb{R}$ pode ser aproximada com erro máximo $\\varepsilon > 0$ arbitrariamente pequeno por um MLP com **apenas uma camada oculta** e uma ativação não-polinomial (como Sigmoid ou ReLU), desde que o número de neurônios $M$ seja grande o suficiente:
> $$\\sup_{\\mathbf{x} \\in [0,1]^d} \\left| f(\\mathbf{x}) - \\sum_{i=1}^{M} v_i \\, \\phi(\\mathbf{w}_i^\\top \\mathbf{x} + b_i) \\right| < \\varepsilon$$

Se uma única camada oculta já é "universal", por que construímos redes **profundas** (*Deep Learning*) em vez de redes rasas e gigantes?
- **Eficiência exponencial de composição:** Uma rede ReLU rasa com $M$ neurônios divide o espaço em um número polinomial de regiões lineares em $M$; já uma rede profunda com $L$ camadas de largura $M$ compõe dobras sobre dobras, criando até $O\\!\\left((M/d)^{d(L-1)}\\right)$ regiões lineares — um ganho **exponencial na profundidade**!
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
            'Verificamos a solução analítica ReLU e treinamos um MLP de 2 camadas com gradiente descendente puro em NumPy para resolver a tabela verdade do XOR.',
          code: `import numpy as np

X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
y = np.array([[0.0], [1.0], [1.0], [0.0]])

# 1) Solução analítica exata com ReLU (Goodfellow)
W1_exact = np.array([[1.0, 1.0], [1.0, 1.0]])
b1_exact = np.array([0.0, -1.0])
W2_exact = np.array([[1.0], [-2.0]])
h_exact = np.maximum(0.0, X @ W1_exact.T + b1_exact)
y_exact = h_exact @ W2_exact
print("Solução analítica ReLU ->", y_exact.ravel().tolist())

# 2) Treinamento de um MLP (2 -> 4 -> 1) com tanh + sigmoid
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

print("Previsões finais:", np.round(y_hat.ravel(), 4).tolist())`,
          expectedOutput: `Solução analítica ReLU -> [0.0, 1.0, 1.0, 0.0]
Época    1 | Loss: 0.8299
Época  200 | Loss: 0.1067
Época 1000 | Loss: 0.0055
Previsões finais: [0.001, 0.9923, 0.9948, 0.0082]`,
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
              'Ele ainda resolve o XOR porque possui 5 conjuntos independentes de pesos.',
              'Ele colapsa matematicamente em uma única transformação afim equivalente e não resolve o XOR.',
              'Ele se torna um aproximador universal mais rápido porque evita saturação.',
              'Ele só funciona se a camada oculta tiver mais de 1000 neurônios.',
            ],
            correctIndex: 1,
            explanation:
              'Composição de funções afins é sempre afim: $W^{(5)}\\cdots W^{(1)}\\mathbf{x} + \\mathbf{b}_{\\text{eq}}$. Portanto, a fronteira de decisão continua sendo um único hiperplano linear, incapaz de separar o XOR.',
          },
          {
            question:
              'No exemplo resolvido de Goodfellow para o XOR com ReLU, como os 2 neurônios ocultos tornam o problema linearmente separável?',
            options: [
              'Aumentando a dimensão de 2 para 100 variáveis aleatórias.',
              'Mapeando $(0,1)$ e $(1,0)$ para o mesmo ponto $[1,0]^\\top$ enquanto deslocam $(1,1)$ para $[2,1]^\\top$ fora da linha dos outros pontos.',
              'Aplicando softmax para forçar as saídas a somarem 1.',
              'Substituindo os pesos por números complexos.',
            ],
            correctIndex: 1,
            explanation:
              'A dobra da ReLU colapsa os dois exemplos positivos em $[1,0]^\\top$ e ativa o segundo neurônio exclusivamente em $(1,1)$, permitindo que o corte linear $h_1 - 2h_2$ separe exatamente as duas classes.',
          },
          {
            question:
              'Qual é a limitação prática mais importante do Teorema da Aproximação Universal para redes de 1 única camada oculta?',
            options: [
              'Ele só vale para entradas binárias em $\\{0, 1\\}$.',
              'Ele exige que a ativação seja estritamente linear.',
              'Ele não limita a largura necessária (que pode crescer exponencialmente) nem garante que o SGD encontre os pesos ideais.',
              'Ele proíbe o uso de mais de uma variável de saída.',
            ],
            correctIndex: 2,
            explanation:
              'O teorema prova existência matemática em domínios compactos, mas não garante largura polinomial, facilidade de otimização via gradiente descendente nem boa generalização fora da amostra.',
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
            title: '1. Da Saturação da Sigmoid/Tanh à Revolução da ReLU',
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
            title: '2. Ativações Modernas de LLMs: GELU, SiLU e SwiGLU',
            body: `Enquanto ReLU tem uma quina brusca em $x = 0$, modelos modernos como BERT, GPT, ViT, LLaMA e Qwen migraram para ativações suaves e não-monótonas que melhoram a paisagem de otimização:

- **GELU** (*Gaussian Error Linear Unit* — GPT-2/3, BERT, ViT): multiplica $x$ pela probabilidade de uma variável normal padrão ser menor que $x$, como um dropout suave dependente da magnitude:
$$\\operatorname{GELU}(x) = x \\cdot \\Phi(x) \\approx 0.5 x \\left(1 + \\tanh\\!\\left(\\sqrt{\\frac{2}{\\pi}}(x + 0.044715 x^3)\\right)\\right)$$

- **SiLU / Swish** ($x \\cdot \\sigma(x)$): derivada suave em toda a reta, com uma leve concavidade negativa próxima de $x \\approx -1.28$ que age como regularização implícita.

- **SwiGLU** (*Swish-Gated Linear Unit* — PaLM, LLaMA 1/2/3, Mistral, Gemma, Qwen): em vez de uma única projeção no bloco MLP, usa duas matrizes paralelas onde uma atua como **portão multiplicativo** (*gate*) sobre a outra:
$$\\operatorname{SwiGLU}(\\mathbf{x}) = \\left(\\operatorname{SiLU}(\\mathbf{x} W_{\\text{gate}}) \\odot \\mathbf{x} W_{\\text{up}}\\right) W_{\\text{down}}$$

Como o SwiGLU usa 3 matrizes em vez de 2, os LLMs reduzem a dimensão oculta de $4d$ para $\\frac{8}{3}d$ (arredondado para múltiplo de 64 ou 256 na GPU) para manter exatamente o mesmo orçamento de parâmetros e FLOPs — entregando perplexidade consistentemente menor em todos os benchmarks.`,
            callout: {
              type: 'tip',
              title: 'Guia Rápido de Escolha na Prática',
              content:
                'Para protótipos rápidos e CNNs clássicas, **ReLU** ainda é excelente. Para Vision Transformers e modelos estilo GPT clássico, use **GELU**. Para LLMs modernos treinados em larga escala, **SwiGLU** (ou GeGLU) é o padrão-ouro atual.',
            },
          },
          {
            title: '3. Preservação de Variância: Inicialização de Xavier e He',
            body: `Suponha que um neurônio calcula $z = \\sum_{i=1}^{n_{\\text{in}}} w_i x_i$, onde pesos $w_i$ e entradas $x_i$ são independentes com média zero. Pela propriedade básica da variância de somas independentes:

$$\\operatorname{Var}(z) = \\sum_{i=1}^{n_{\\text{in}}} \\operatorname{Var}(w_i x_i) = n_{\\text{in}} \\, \\operatorname{Var}(w) \\, \\operatorname{Var}(x)$$

Para que o sinal não encolha nem exploda ao cruzar $L$ camadas, queremos $\\operatorname{Var}(z) = \\operatorname{Var}(x)$, o que exige:
- **Inicialização de Xavier / Glorot (2010)** — ideal para ativações aproximadamente lineares na origem (\`tanh\`, \`sigmoid\`, lineares):
  Equilibrando o forward ($\\operatorname{Var}(w) = 1/n_{\\text{in}}$) e o backward ($\\operatorname{Var}(w) = 1/n_{\\text{out}}$), escolhe-se a média harmônica:
  $$\\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}}$$
- **Inicialização de He / Kaiming (2015)** — essencial para **ReLU**:
  Como a ReLU zera toda a metade negativa de uma distribuição simétrica em torno de zero, ela **corta a variância (segundo momento) pela metade**: $\\mathbb{E}[\\operatorname{ReLU}(z)^2] = \\frac{1}{2}\\operatorname{Var}(z)$. Para compensar esse fator $\\frac{1}{2}$ e manter a energia constante camada após camada, He dobra a variância dos pesos:
  $$\\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}}} \\implies w \\sim \\mathcal{N}\\!\\left(0, \\sqrt{\\frac{2}{n_{\\text{in}}}}\\right)$$`,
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
              'Em experimentos controlados em larga escala (como no paper do PaLM e do LLaMA), trocar ReLU por SwiGLU com o mesmo número de parâmetros e FLOPs melhora consistentemente a perda de validação e benchmarks de raciocínio.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que a inicialização de He usa $\\operatorname{Var}(w) = 2/n_{\\text{in}}$ em vez de $1/n_{\\text{in}}$?',
            options: [
              'Porque cada camada ReLU possui o dobro de matrizes de peso.',
              'Porque a ReLU zera aproximadamente metade das pré-ativações simétricas, cortando o segundo momento pela metade a cada camada.',
              'Porque $2$ é o valor máximo da derivada da função Sigmoid.',
              'Para forçar metade dos neurônios a morrerem rapidamente como regularização.',
            ],
            correctIndex: 1,
            explanation:
              'Como $\\mathbb{E}[\\operatorname{ReLU}(z)^2] = \\frac{1}{2}\\operatorname{Var}(z)$ para $z$ simétrico em torno de zero, dobrar $\\operatorname{Var}(w)$ mantém o ganho efetivo $\\frac{1}{2} n_{\\text{in}} \\operatorname{Var}(w) = 1$.',
          },
          {
            question:
              'O que causa o problema conhecido como "Dying ReLU" durante o treinamento?',
            options: [
              'A exponencial da ReLU estourar o limite de `float16`.',
              'Uma atualização grande empurrar os pesos/viés de um neurônio de modo que sua pré-ativação fique negativa para todos os dados, zerando permanentemente seu gradiente.',
              'Usar `batch_size` maior que 32.',
              'Aplicar inicialização de He em vez de inicialização zero.',
            ],
            correctIndex: 1,
            explanation:
              'Se $z < 0$ para todos os exemplos do dataset, então $\\operatorname{ReLU}(z) = 0$ e $\\operatorname{ReLU}\'(z) = 0$, impedindo o gradiente descendente de atualizar novamente os pesos desse neurônio.',
          },
          {
            question:
              'Qual é o mecanismo central que torna o bloco SwiGLU diferente de um FFN padrão com ReLU?',
            options: [
              'Ele remove todas as multiplicações de matrizes.',
              'Ele usa duas projeções paralelas onde uma passa pela SiLU e modula a outra elemento a elemento (portão multiplicativo).',
              'Ele aplica Sigmoid na saída final da rede.',
              'Ele congela 50% dos pesos durante o treinamento.',
            ],
            correctIndex: 1,
            explanation:
              'No SwiGLU, $\\operatorname{SiLU}(\\mathbf{x}W_{\\text{gate}}) \\odot (\\mathbf{x}W_{\\text{up}})$ atua como um portão suave que controla dinamicamente quais dimensões de informação atravessam o bloco MLP.',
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
            title: '1. Grafos Computacionais e Por que o Modo Reverso Venceu',
            body: `Quando você escreve código em PyTorch ou JAX, cada operação básica cria um nó em um **Grafo Acíclico Dirigido (DAG)**: entradas e pesos são as folhas, operações aritméticas são os nós internos e a função de perda escalar $\\mathcal{L} \\in \\mathbb{R}$ é a raiz final.

Existem três formas de calcular derivadas em computadores:
1. **Diferenciação Numérica (Diferenças Finitas):** aproxima $\\frac{\\partial \\mathcal{L}}{\\partial w_i} \\approx \\frac{\\mathcal{L}(w_i + \\epsilon) - \\mathcal{L}(w_i - \\epsilon)}{2\\epsilon}$. É lenta ($2P$ passes forward para $P$ parâmetros) e sofre com erros de arredondamento de ponto flutuante — mas é ouro puro para testar se seu backprop está certo (*gradient checking*)!
2. **Diferenciação Simbólica:** expande fórmulas analíticas fechadas (como SymPy/WolframAlpha). Em redes profundas, as expressões explodem exponencialmente em tamanho.
3. **Diferenciação Automática em Modo Reverso (Backpropagation):** avalia o grafo normalmente no **forward pass** salvando os valores intermediários e depois percorre o grafo em **ordem topológica reversa** propagando derivadas numéricas exatas usando a regra da cadeia.

Como em Deep Learning mapeamos milhões ou bilhões de parâmetros ($\\mathbb{R}^P$) para uma **única perda escalar** ($\\mathbb{R}^1$), o modo reverso calcula o vetor gradiente inteiro $\\nabla_\\theta \\mathcal{L} \\in \\mathbb{R}^P$ em apenas **1 forward + 1 backward** (custo $\\approx 2\\text{–}3\\times$ um forward).`,
            callout: {
              type: 'fun',
              title: 'De 100 Bilhões de Passes para Apenas 1',
              content:
                'Em um modelo de 100 bilhões de parâmetros, calcular o gradiente por diferenças finitas exigiria $200.000.000.000$ passes forward para dar **um único passo** de otimização. Graças ao modo reverso da diferenciação automática, a GPU faz isso em milissegundos!',
            },
          },
          {
            title: '2. Os Portões Locais e a Regra de Ouro da Ramificação',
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
            title: '3. Por Dentro de um Motor Autograd e o Custo de Memória (VRAM)',
            body: `Um motor de Autograd real (como o \`torch.autograd\` ou o famoso \`micrograd\` de Andrej Karpathy) precisa de apenas quatro ingredientes em cada objeto tensor/escalar:
1. \`data\`: o valor numérico calculado no forward pass.
2. \`grad\`: o acumulador da derivada $\\frac{\\partial \\mathcal{L}}{\\partial \\text{nó}}$, iniciado em $0$.
3. \`_prev\`: ponteiros para os nós pais que geraram este nó.
4. \`_backward\`: uma *closure* que sabe aplicar a regra da cadeia local deste portão.

Quando chamamos \`loss.backward()\`, o motor constrói a **ordenação topológica** do grafo (garantindo que nenhum nó propague seu gradiente antes de receber a contribuição de todos os seus filhos), define \`loss.grad = 1.0\` e executa \`node._backward()\` em ordem reversa.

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
    def __init__(self, data, _children=()):
        self.data = float(data)
        self.grad = 0.0
        self._prev = set(_children)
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
                for p in v._prev:
                    build(p)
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
              'Ela elimina a necessidade de armazenar ativações intermediárias na memória.',
              'Ela calcula as derivadas de uma perda escalar em relação a todos os $P$ parâmetros em custo proporcional a $1$ forward + $1$ backward, independente de $P$.',
              'Ela garante que a função de perda seja convexa.',
              'Ela evita completamente o uso da regra da cadeia.',
            ],
            correctIndex: 1,
            explanation:
              'Como há muitos parâmetros de entrada ($P$) e apenas uma saída escalar ($\\mathcal{L}$), o modo reverso calcula todos os $P$ gradientes de uma só vez, ao contrário de diferenças finitas ou modo forward que custam $O(P)$ passes.',
          },
          {
            question:
              'Em um grafo computacional, uma variável $w$ é usada em dois ramos diferentes que convergem na perda $\\mathcal{L}$. Como o gradiente de $w$ deve ser computado?',
            options: [
              'Multiplicando os gradientes vindos dos dois ramos.',
              'Pegando apenas o maior gradiente entre os dois ramos.',
              'Somando (`+=`) os gradientes vindos de cada ramo.',
              'Tirando a média aritmética dos dois gradientes.',
            ],
            correctIndex: 2,
            explanation:
              'Pela regra da cadeia multivariada, quando uma variável afeta a saída por múltiplos caminhos, sua derivada total é a soma das contribuições de todos os caminhos.',
          },
          {
            question:
              'Por que o Gradient Checkpointing reduz drasticamente o uso de VRAM durante o treinamento de redes profundas?',
            options: [
              'Porque comprime todos os pesos para 1 bit.',
              'Porque descarta a maioria das ativações intermediárias no forward pass e as recomputa sob demanda durante o backward pass.',
              'Porque pula o cálculo de gradientes nas camadas ímpares.',
              'Porque substitui AdamW por diferenças finitas.',
            ],
            correctIndex: 1,
            explanation:
              'O backward precisa das ativações intermediárias para calcular gradientes locais. Salvar apenas alguns checkpoints e recomputar os blocos intermediários reduz o uso de memória de $O(L)$ para $O(\\sqrt{L})$ ao custo de cerca de +33% de computação.',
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
    estimatedHours: '6–8 horas',
    difficulty: 'Intermediário',
    accent: 'amber',
    mathPrereq: 'Backpropagation, média/variância e produto interno entre vetores e matrizes',
    learningGoals: [
      'Dominar normalização moderna (BatchNorm, LayerNorm, RMSNorm), conexões residuais e Inverted Dropout.',
      'Implementar convolução 2D, calcular dimensões de saída, parâmetros e campos receptivos em CNNs e ResNets.',
      'Compreender como o Vision Transformer (ViT) transforma imagens em sequências de patches e seus trade-offs frente às CNNs.',
      'Entender o aprendizado contrastivo multimodal do CLIP (perda InfoNCE) e como ele habilita classificação zero-shot.',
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
          hook: 'Em 2015, pesquisadores descobriram um paradoxo chocante: uma CNN de 56 camadas tinha um erro de TREINO pior do que uma de 20 camadas! Não era overfitting — a rede simplesmente não conseguia passar informação do começo ao fim. Três técnicas mudaram o jogo para sempre.',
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
            title: '1. BatchNorm, LayerNorm e RMSNorm: O Eixo Faz Toda Diferença',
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
            title: '2. Conexões Residuais: A Autoestrada do Gradiente',
            body: `No paper histórico da **ResNet** (He et al., 2016), os autores observaram o **problema da degradação**: empilhar mais camadas fazia o erro de *treino* subir! Se uma rede profunda quisesse imitar a rasa, bastaria às camadas extras aprenderem a função identidade $\\mathcal{H}(\\mathbf{x}) = \\mathbf{x}$ — mas aproximar a identidade através de várias camadas não-lineares com SGD era surpreendentemente difícil.

A solução genial foi reparametrizar o bloco para aprender apenas o **resíduo** $\\mathcal{F}(\\mathbf{x}) = \\mathcal{H}(\\mathbf{x}) - \\mathbf{x}$:

$$\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x}; \\theta)$$

Olhe para o que acontece no backpropagation quando derivamos a perda $\\mathcal{L}$ em relação a $\\mathbf{x}$:

$$\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}} \\left( I + \\frac{\\partial \\mathcal{F}(\\mathbf{x})}{\\partial \\mathbf{x}} \\right) = \\underbrace{\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}}}_{\\text{via expressa intacta!}} + \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}} \\frac{\\partial \\mathcal{F}(\\mathbf{x})}{\\partial \\mathbf{x}}$$

Mesmo que os pesos dentro de $\\mathcal{F}$ produzam gradientes minúsculos, o termo identidade $I$ transporta $\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}}$ diretamente até a primeira camada sem atenuação!

Nos Transformers modernos, a posição da normalização em relação ao atalho residual também importa: o arranjo **Pre-Norm** ($\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\operatorname{Norm}(\\mathbf{x}))$) mantém o caminho residual completamente limpo de normalizações, permitindo treinar modelos de 100+ camadas de forma muito mais estável do que o **Post-Norm** original ($\\operatorname{Norm}(\\mathbf{x} + \\mathcal{F}(\\mathbf{x}))$).`,
            callout: {
              type: 'tip',
              title: 'O "Residual Stream" dos LLMs',
              content:
                'Em interpretabilidade mecanicista, a conexão residual de um Transformer é vista como um barramento de memória compartilhado (*residual stream*): cada camada de Atenção ou MLP lê desse barramento e **soma** uma pequena edição de volta, sem apagar o que veio antes.',
            },
          },
          {
            title: '3. Dropout e Regularização Estocástica na Era dos LLMs',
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
              'Conexões residuais resolvem um problema de **otimização** (o problema da degradação e o desaparecimento de gradientes em profundidade), permitindo que redes de 50, 100 ou 150 camadas sejam treinadas com baixo erro de treino.',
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
              'Porque BatchNorm não possui derivada definida.',
              'Porque LayerNorm/RMSNorm normalizam cada token individualmente ao longo da dimensão de features, sem depender do tamanho do batch nem de sequências de comprimento igual.',
              'Porque BatchNorm não pode ser executada em GPUs NVIDIA.',
              'Porque LayerNorm reduz o número de tokens da sequência pela metade.',
            ],
            correctIndex: 1,
            explanation:
              'Em linguagem, batches costumam ser pequenos em memória e sequências têm comprimentos e estatísticas variáveis por posição; normalizar no eixo de features $D$ torna cada token autossuficiente no treino e na inferência.',
          },
          {
            question:
              'Matematicamente, por que uma conexão residual $\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x})$ combate o desaparecimento de gradientes?',
            options: [
              'Porque substitui todas as derivadas negativas por zero.',
              'Porque adiciona um termo identidade $I$ à derivada $\\frac{\\partial \\mathbf{y}}{\\partial \\mathbf{x}} = I + \\frac{\\partial \\mathcal{F}}{\\partial \\mathbf{x}}$, garantindo um caminho direto para o gradiente.',
              'Porque dobra automaticamente a taxa de aprendizado nas camadas iniciais.',
              'Porque remove os pesos da matriz $W$ durante o backward pass.',
            ],
            correctIndex: 1,
            explanation:
              'O portão de soma da conexão residual copia o gradiente upstream diretamente para $\\mathbf{x}$, mesmo que a derivada do ramo residual $\\mathcal{F}$ seja muito pequena.',
          },
          {
            question:
              'No Inverted Dropout com taxa de descarte $p = 0.25$, por qual fator as ativações sobreviventes são multiplicadas durante o treinamento?',
            options: [
              '$0.25$',
              '$0.75$',
              '$\\frac{1}{1 - 0.25} = \\frac{4}{3} \\approx 1.333$',
              '$1.25$',
            ],
            correctIndex: 2,
            explanation:
              'Como apenas $1 - p = 0.75$ dos neurônios ficam ativos, dividir por $0.75$ (multiplicar por $4/3$) mantém o valor esperado das ativações idêntico ao da inferência sem Dropout.',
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
            title: '1. Convolução 2D, Padding, Stride e Compartilhamento de Pesos',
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
            title: '2. Campos Receptivos, Pooling e a Hierarquia Visual',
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
                'Quando visualizamos o que ativa filtros de CNNs treinadas no ImageNet, surge uma hierarquia surpreendentemente parecida com o córtex visual primário (V1 $\\to$ V4 $\\to$ IT) de mamíferos: filtros de Gabor orientados na camada 1, texturas e padrões geométricos nas camadas médias, e olhos, rodas ou focinhos nas camadas profundas!',
            },
          },
          {
            title: '3. Da ResNet ao ConvNeXt: Arquiteturas que Fizeram História',
            body: `A linhagem moderna de CNNs mostra como escolhas arquiteturais inteligentes multiplicam eficiência:
- **ResNet-50 (He et al., 2016):** introduziu o **bloco Bottleneck** ($1 \\times 1 \\to 3 \\times 3 \\to 1 \\times 1$). Suponha um tensor com $256$ canais: em vez de rodar uma convolução $3 \\times 3$ pesada em $256 \\to 256$ canais ($589.824$ pesos), uma convolução $1 \\times 1$ comprime para $64$ canais, a $3 \\times 3$ roda barato em $64 \\to 64$, e outra $1 \\times 1$ expande de volta para $256$ — totalizando apenas $\\approx 69.632$ pesos ($8.5\\times$ menos parâmetros e FLOPs!).
- **MobileNet / EfficientNet:** usa **convoluções depthwise-separable**, fatorando a filtragem espacial (1 filtro $3 \\times 3$ por canal isolado) da mistura de canais (uma $1 \\times 1$ *pointwise*), viabilizando visão em tempo real em celulares.
- **ConvNeXt (Liu et al., 2022):** provou que CNNs não estavam "obsoletas" frente aos Vision Transformers: modernizando uma ResNet com receitas de treino de ViT, kernels depthwise $7 \\times 7$, **LayerNorm** no lugar de BatchNorm e **GELU** no lugar de ReLU, uma CNN pura empatou e até superou Transformers visuais em acurácia e velocidade!`,
            callout: {
              type: 'tip',
              title: 'O Segredo da Convolução $1 \\times 1$',
              content:
                'Uma convolução $1 \\times 1$ pode parecer inútil por olhar um único pixel por vez, mas ela combina linearmente todos os $C_{\\text{in}}$ canais naquele pixel! Na prática, ela é exatamente um **MLP compartilhado aplicado independentemente em cada posição $(i, j)$** do mapa de características.',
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
              'Considere uma imagem $5 \\times 5$ em escala de cinza ($C_{\\text{in}} = 1$) que é escura ($0$) nas colunas $0$ e $1$, e clara ($10$) nas colunas $2, 3, 4$. Use $P = 0$, $S = 1$, $b = 0$ e o filtro detector de borda vertical $W = \\begin{bmatrix} -1 & 0 & 1 \\\\ -1 & 0 & 1 \\\\ -1 & 0 & 1 \\end{bmatrix}$.',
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
            'Implementamos `conv2d` e `max_pool2d` na mão em NumPy, aplicamos o detector de bordas do exemplo resolvido e comparamos parâmetros de uma Conv $3 \\times 3$ padrão vs. bloco Bottleneck da ResNet.',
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

sobel_v = np.array([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], dtype=float)
feat = conv2d(img, sobel_v)
print("Mapa de bordas verticais (3x3):")
print(feat.astype(int))

# Comparação de parâmetros: Conv 3x3 (256->256) vs ResNet Bottleneck (256->64->64->256)
params_plain = 256 * 256 * 3 * 3
params_bottleneck = (256 * 64 * 1 * 1) + (64 * 64 * 3 * 3) + (64 * 256 * 1 * 1)
print(f"Conv 3x3 direta  : {params_plain:,} parâmetros")
print(f"ResNet Bottleneck: {params_bottleneck:,} parâmetros ({params_plain / params_bottleneck:.2f}x menor)")`,
          expectedOutput: `Mapa de bordas verticais (3x3):
[[30 30  0]
 [30 30  0]
 [30 30  0]]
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
              '$14 \\times 14$',
              '$16 \\times 16$',
              '$15 \\times 15$',
              '$32 \\times 32$',
            ],
            correctIndex: 1,
            explanation:
              'Aplicando a fórmula: $\\lfloor (32 + 2 \\cdot 2 - 5) / 2 \\rfloor + 1 = \\lfloor 31 / 2 \\rfloor + 1 = 15 + 1 = 16$, resultando em $16 \\times 16$.',
          },
          {
            question:
              'Quantos parâmetros (incluindo vieses) possui uma camada `Conv2d` com $C_{\\text{in}} = 16$, $C_{\\text{out}} = 32$ e kernel $3 \\times 3$?',
            options: [
              '$4.608$',
              '$4.640$',
              '$512$',
              '$144$',
            ],
            correctIndex: 1,
            explanation:
              'Cada um dos $32$ filtros possui $16 \\times 3 \\times 3 = 144$ pesos mais $1$ viés ($145$ parâmetros). No total: $32 \\times 145 = 4.640$ parâmetros.',
          },
          {
            question:
              'Por que a arquitetura VGG preferiu empilhar duas convoluções $3 \\times 3$ em vez de usar uma única convolução $5 \\times 5$?',
            options: [
              'Porque $3 \\times 3$ é o único tamanho suportado por GPUs.',
              'Porque alcança o mesmo campo receptivo $5 \\times 5$ com menos parâmetros ($18 < 25$ por canal) e insere uma função de ativação não-linear extra entre elas.',
              'Porque dobra o tamanho espacial da imagem automaticamente.',
              'Porque elimina a necessidade de padding.',
            ],
            correctIndex: 1,
            explanation:
              'Duas $3 \\times 3$ cobrem a mesma janela $5 \\times 5$ na entrada, economizando $28\\%$ dos parâmetros e tornando a função de decisão mais discriminativa graças à ReLU intermediária.',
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
            title: '1. Patch Embeddings: Transformando Pixels em "Palavras Visuais"',
            body: `Aplicar atenção pixel a pixel em uma imagem $224 \\times 224$ geraria $N = 50.176$ tokens — uma matriz de atenção $N \\times N$ teria $2.5$ bilhões de entradas por cabeça! A sacada simples e brilhante de Dosovitskiy et al. (2020) no **Vision Transformer (ViT)** foi agrupar pixels em **patches** não-sobrepostos de tamanho $P \\times P$ (tipicamente $P = 16$ ou $P = 14$):

- Uma imagem $224 \\times 224 \\times 3$ vira $N = \\frac{224}{16} \\times \\frac{224}{16} = 14 \\times 14 = 196$ patches.
- Cada patch achatado tem dimensão $16 \\times 16 \\times 3 = 768$ e passa por uma projeção linear $E \\in \\mathbb{R}^{(P^2 C) \\times D}$ para gerar o **patch embedding**.
- Na frente da sequência, opcionalmente adiciona-se um token especial aprendível \`[CLS]\` (total $197$ tokens) para agregar o resumo global da imagem.
- Como o Transformer é invariante à permutação dos tokens, soma-se um **embedding posicional** aprendível $\\mathbf{E}_{\\text{pos}} \\in \\mathbb{R}^{(N+1) \\times D}$ para que o modelo saiba qual patch fica acima, abaixo ou ao lado de qual.

A partir daí, a sequência entra em blocos Transformer padrão (LayerNorm + Multi-Head Self-Attention + MLP) — exatamente a mesma arquitetura usada em modelos de linguagem!`,
            callout: {
              type: 'math',
              title: 'Equivalência Elegante na Implementação',
              content:
                'Na prática, ninguém recorta patches com loops em Python: dividir a imagem em blocos $P \\times P$ e multiplicar pela matriz $E$ é matematicamente **100% idêntico** a uma única camada \`Conv2d(in_channels=3, out_channels=D, kernel_size=P, stride=P)\` seguida de um *flatten* espacial!',
            },
          },
          {
            title: '2. ViT vs. CNN: Viés Indutivo, Escala e Custo Quadrático',
            body: `Por que o ViT não derrotou imediatamente as CNNs em datasets pequenos como CIFAR-10 ou mesmo ImageNet-1k puro? A resposta é um conceito central de Machine Learning: **viés indutivo**.
- **CNNs têm viés indutivo forte:** localidade e equivariância à translação vêm "embutidas de fábrica" na arquitetura. Isso ajuda muito quando há poucos dados, mas pode atuar como um teto quando há bilhões de imagens.
- **ViTs têm viés indutivo mínimo:** eles precisam *aprender a partir dos dados* que patches vizinhos costumam estar correlacionados! Quando treinados em conjuntos gigantes (JFT-300M, LAION, DataComp) ou com receitas fortes de *augmentation* e destilação (como o **DeiT**), os ViTs ultrapassam CNNs e aproveitam o campo receptivo **global** desde a camada 1.

O grande ponto de atenção do ViT é a **resolução**: se aumentarmos uma foto de $224 \\times 224$ para $448 \\times 448$ com $P = 16$, o número de patches salta de $196$ para $784$ ($4\\times$), e o custo quadrático $O(N^2)$ da autoatenção salta $16\\times$! Arquiteturas como **Swin Transformer** (atenção em janelas locais deslocadas) e encoders de resolução dinâmica (como Qwen-VL / SigLIP) foram criados justamente para domar essa escalabilidade.`,
            callout: {
              type: 'warning',
              title: 'Cuidado com Imagens de Alta Resolução em ViTs',
              content:
                'Em tarefas como leitura de documentos (OCR) ou detecção de objetos minúsculos, redimensionar uma foto $2000 \\times 2000$ para $224 \\times 224$ destrói letras pequenas! VLMs modernos resolvem isso dividindo imagens grandes em múltiplos *tiles* (sub-imagens) + uma miniatura global.',
            },
          },
          {
            title: '3. Aprendizado Contrastivo Multimodal: CLIP e Classificação Zero-Shot',
            body: `Modelos supervisionados clássicos do ImageNet ficam presos a uma lista fixa de 1.000 classes fechadas. Em 2021, a OpenAI apresentou o **CLIP (*Contrastive Language-Image Pre-training*)**, treinado em **400 milhões de pares (imagem, legenda)** coletados da internet sem rótulos manuais tradicionais.

A arquitetura possui dois encoders independentes:
1. Um **Encoder de Imagem** $f_I$ (geralmente um ViT) que mapeia cada foto para um vetor L2-normalizado $\\mathbf{v}_i \\in \\mathbb{R}^D$ ($\\|\\mathbf{v}_i\\|_2 = 1$).
2. Um **Encoder de Texto** $f_T$ (um Transformer causal) que mapeia cada legenda para um vetor L2-normalizado $\\mathbf{t}_i \\in \\mathbb{R}^D$ ($\\|\\mathbf{t}_i\\|_2 = 1$).

Em um mini-batch de $N$ pares corretos (no CLIP original, $N = 32.768$!), calculamos a matriz $N \\times N$ de similaridades de cosseno $S_{ij} = \\mathbf{v}_i^\\top \\mathbf{t}_j$, escalada por uma temperatura aprendível $\\tau$. A perda **InfoNCE simétrica** aplica entropia cruzada nas linhas (dado a imagem $i$, acerte o texto $i$ dentre os $N$) e nas colunas (dado o texto $i$, acerte a imagem $i$): isso puxa os pares corretos da diagonal para perto e empurra os $N^2 - N$ pares errados para longe!

O resultado mágico é a **classificação zero-shot**: para classificar um objeto nunca visto como classe fixa, basta codificar prompts de texto como \`"uma foto de um {classe}"\` e escolher a classe com maior similaridade de cosseno com a imagem! Hoje, encoders estilo CLIP e **SigLIP** (que substitui softmax por perda sigmoide par-a-par) são o coração visual de quase todos os modelos multimodais (LLaVA, GPT-4V) e geradores de imagem (Stable Diffusion).`,
            callout: {
              type: 'fun',
              title: 'O Prompt Engineering Nasceu no CLIP!',
              content:
                'Antes mesmo do ChatGPT existir, os autores do CLIP descobriram que usar apenas a palavra `"cachorro"` como texto tinha acurácia menor do que frases contextuais como `"a photo of a dog, a type of pet"` — porque legendas reais da internet quase nunca são palavras isoladas. Fazer a média dos embeddings de vários templates elevou a acurácia zero-shot no ImageNet em vários pontos percentuais!',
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
              '$16$',
              '$196$',
              '$197$',
              '$768$',
            ],
            correctIndex: 2,
            explanation:
              'São $(224/16) \\times (224/16) = 14 \\times 14 = 196$ patches visuais mais $1$ token `[CLS]`, totalizando $197$ tokens na sequência.',
          },
          {
            question:
              'Se você dobrar a largura e a altura de uma imagem mantendo o mesmo tamanho de patch $P$ em um ViT padrão, o que acontece com o custo da matriz de autoatenção $N \\times N$?',
            options: [
              'Dobra ($2\\times$).',
              'Quadruplica ($4\\times$).',
              'Aumenta $8\\times$.',
              'Aumenta $16\\times$.',
            ],
            correctIndex: 3,
            explanation:
              'Dobrar largura e altura multiplica a área (e logo o número de patches $N$) por $4$. Como a autoatenção é $O(N^2)$, o custo cresce por $4^2 = 16\\times$!',
          },
          {
            question:
              'Como o CLIP consegue classificar categorias de imagens que nunca apareceram como rótulos fixos durante o treinamento (*zero-shot*)?',
            options: [
              'Gerando imagens sintéticas de cada classe em tempo real.',
              'Codificando descrições textuais das classes candidatas com o encoder de texto e escolhendo a de maior similaridade de cosseno com o embedding da imagem.',
              'Treinando rapidamente uma nova camada linear em cada inferência.',
              'Usando apenas o tamanho em bytes do arquivo JPEG.',
            ],
            correctIndex: 1,
            explanation:
              'Como imagens e textos vivem no mesmo espaço vetorial alinhado, qualquer lista arbitrária de nomes ou frases vira instantaneamente os "pesos" de um classificador linear sobre o embedding da imagem.',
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
    estimatedHours: '6–8 horas',
    difficulty: 'Intermediário',
    accent: 'rose',
    mathPrereq: 'Produto escalar, softmax, entropia cruzada e regra da cadeia',
    learningGoals: [
      'Compreender embeddings densos, Word2Vec (Skip-Gram com Negative Sampling) e a geometria de analogias vetoriais.',
      'Diagnosticar o desaparecimento/explosão de gradientes em RNNs (BPTT) e entender como LSTMs e Atenção de Bahdanau superaram o gargalo do Seq2Seq.',
      'Implementar o algoritmo BPE (Byte Pair Encoding) do zero e compará-lo a WordPiece e SentencePiece/Unigram.',
      'Explicar falhas famosas de LLMs (contar letras em "strawberry", aritmética e custo extra em português) diretamente pela mecânica da tokenização.',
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
            title: '1. Da Esparsidade (One-Hot, BoW, TF-IDF) à Hipótese Distribucional',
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
            title: '2. Word2Vec: Skip-Gram, CBOW e a Mágica do Negative Sampling',
            body: `Em 2013, Tomas Mikolov e colegas no Google propuseram o **Word2Vec**, que aprende embeddings de alta qualidade em bilhões de palavras usando um objetivo autossuppervisionado (*self-supervised*) genialmente simples com duas variantes:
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
            title: '3. Geometria Semântica, Cosseno e o Limite dos Embeddings Estáticos',
            body: `Uma descoberta eletrizante do Word2Vec foi que relações semânticas e sintáticas emergem como **vetores de deslocamento quase paralelos** no espaço:

$$\\mathbf{v}_{\\text{rei}} - \\mathbf{v}_{\\text{homem}} + \\mathbf{v}_{\\text{mulher}} \\approx \\mathbf{v}_{\\text{rainha}}, \\qquad \\mathbf{v}_{\\text{Paris}} - \\mathbf{v}_{\\text{França}} + \\mathbf{v}_{\\text{Brasil}} \\approx \\mathbf{v}_{\\text{Brasília}}$$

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
              'Ela não consegue representar palavras com mais de 10 letras.',
              'Todos os vetores de palavras diferentes são ortogonais entre si (produto interno $0$), não capturando nenhuma similaridade semântica.',
              'Ela exige GPUs especiais para fazer soma de inteiros.',
              'Ela gera vetores negativos demais.',
            ],
            correctIndex: 1,
            explanation:
              'Em One-Hot, cada palavra ocupa um eixo isolado em $\\mathbb{R}^{|V|}$; logo a distância entre "gato" e "cachorro" é idêntica à distância entre "gato" e "geladeira".',
          },
          {
            question:
              'Como o Negative Sampling (SGNS) acelera drasticamente o treinamento do Word2Vec?',
            options: [
              'Removendo todas as vogais das palavras do corpus.',
              'Substituindo a normalização softmax sobre todas as $|V|$ palavras do vocabulário por $1 + K$ classificações binárias com sigmoid.',
              'Reduzindo o vocabulário para apenas 26 letras.',
              'Congelando os pesos após a primeira frase.',
            ],
            correctIndex: 1,
            explanation:
              'Em vez de atualizar todas as $|V|$ linhas da matriz de saída a cada passo, o SGNS atualiza apenas o contexto positivo e $K$ amostras negativas sorteadas ($K \\ll |V|$).',
          },
          {
            question:
              'Por que embeddings estáticos como Word2Vec não resolvem sozinhos a polissemia (palavras com múltiplos sentidos)?',
            options: [
              'Porque vetores em $\\mathbb{R}^{300}$ não podem somar números negativos.',
              'Porque cada palavra do vocabulário tem um único vetor fixo na tabela, independentemente da frase em que ocorre.',
              'Porque o Word2Vec só funciona em inglês.',
              'Porque a similaridade de cosseno sempre retorna 0 para verbos.',
            ],
            correctIndex: 1,
            explanation:
              'Como o lookup é por palavra isolada sem encoder contextual, todos os sentidos de `"banco"` ou `"manga"` ficam condensados em um único ponto estático.',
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
            'Uma **RNN** reutiliza os mesmos pesos $W_{hh}$ a cada passo de tempo $t$; no **BPTT**, multiplicar $W_{hh}^\\top$ por $T$ passos faz o gradiente escalar com $\\lambda_{\\max}^T$ (desaparece se $< 1$, explode se $> 1$).',
            '**Gradient Clipping** contém a explosão de gradientes, mas não cura o desaparecimento de gradientes.',
            'A **LSTM** introduz o *cell state* $\\mathbf{c}_t$ com atualização **aditiva** controlada por portões (*forget, input, output*) — uma conexão residual no eixo do tempo.',
            'No **Seq2Seq** clássico, comprimir toda a frase em um único vetor final criava um **gargalo de informação**; a **Atenção de Bahdanau** resolveu isso criando um contexto dinâmico $\\mathbf{c}_t$ sobre todos os estados do encoder.',
          ],
        },
        sections: [
          {
            title: '1. RNNs, BPTT e a Matemática da Amnésia (Vanishing/Exploding Gradients)',
            body: `Uma **Rede Neural Recorrente (RNN)** processa uma sequência $(\\mathbf{x}_1, \\dots, \\mathbf{x}_T)$ mantendo um vetor de estado oculto $\\mathbf{h}_t$ atualizado passo a passo com os **mesmos pesos compartilhados**:

$$\\mathbf{h}_t = \\tanh\\!\\left(W_{hh}\\mathbf{h}_{t-1} + W_{xh}\\mathbf{x}_t + \\mathbf{b}_h\\right)$$

Para treinar uma RNN, desenrolamos o laço no tempo criando uma rede profunda de $T$ camadas e aplicamos **BPTT (*Backpropagation Through Time*)**. O problema aparece ao propagar o gradiente de um erro no instante $T$ até um instante distante $k$:

$$\\frac{\\partial \\mathbf{h}_T}{\\partial \\mathbf{h}_k} = \\prod_{t=k+1}^{T} \\frac{\\partial \\mathbf{h}_t}{\\partial \\mathbf{h}_{t-1}} = \\prod_{t=k+1}^{T} \\operatorname{diag}\\!\\left(1 - \\mathbf{h}_t^2\\right) W_{hh}$$

Como a mesma matriz $W_{hh}$ é multiplicada $(T - k)$ vezes — sempre acompanhada da derivada do $\\tanh$, que é $\\le 1$ — o gradiente se comporta aproximadamente como $\\lambda_{\\max}^{T-k}$ (onde $\\lambda_{\\max}$ é o maior valor singular de $W_{hh}$):
- Se $|\\lambda_{\\max}| > 1$: **Exploding Gradients** — o gradiente vira \`NaN\` rapidamente. A cura prática é o **Gradient Clipping**: se $\\|\\mathbf{g}\\|_2 > \\theta$, reescalamos $\\mathbf{g} \\leftarrow \\frac{\\theta}{\\|\\mathbf{g}\\|_2}\\mathbf{g}$.
- Se $|\\lambda_{\\max}| < 1$: **Vanishing Gradients** — o gradiente de passos distantes encolhe exponencialmente para zero, deixando a rede cega para dependências de longo prazo!`,
            callout: {
              type: 'math',
              title: 'Por que Gradient Clipping Não Cura Vanishing Gradients?',
              content:
                'O clipping apenas poda a norma global do gradiente quando ela ultrapassa um teto (impedindo saltos explosivos no espaço de parâmetros). Quando os termos distantes já viraram $10^{-12}$, eles estão soterrados pelos gradientes curtos ($\\sim 10^0$) e reescalar o vetor não recupera o sinal perdido!',
            },
          },
          {
            title: '2. LSTMs e GRUs: A Conexão Residual que Veio 20 Anos Antes da ResNet',
            body: `Em 1997, Sepp Hochreiter e Jürgen Schmidhuber resolveram o desaparecimento de gradientes criando a **LSTM (*Long Short-Term Memory*)**. Em vez de esmagar toda a memória por uma multiplicação matricial + $\\tanh$ a cada passo, a LSTM separa uma "esteira transportadora" de longo prazo — o **estado da célula** $\\mathbf{c}_t$ — controlada por três portões com ativação Sigmoid (valores em $(0, 1)$):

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
            title: '3. O Gargalo do Seq2Seq e o Nascimento da Atenção de Bahdanau',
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
              'Porque não usam embeddings na entrada.',
              'Porque o BPTT multiplica a mesma matriz recorrente $W_{hh}$ repetidamente ao longo dos $T$ passos, elevando seus valores singulares à potência $T$.',
              'Porque o AdamW não funciona com sequências.',
              'Porque a função `tanh` tem derivada igual a $10$ na origem.',
            ],
            correctIndex: 1,
            explanation:
              'Produtos repetidos da mesma matriz (junto com derivadas de $\\tanh$) crescem ou encolhem exponencialmente com o comprimento $T$ da sequência.',
          },
          {
            question:
              'Qual problema do modelo Seq2Seq clássico foi resolvido pela Atenção de Bahdanau?',
            options: [
              'A incapacidade de usar textos em português.',
              'O gargalo de informação de comprimir toda a frase de entrada em um único vetor final de tamanho fixo.',
              'O uso excessivo de convoluções $3 \\times 3$.',
              'A necessidade de tokenizar palavras.',
            ],
            correctIndex: 1,
            explanation:
              'A Atenção de Bahdanau permite ao decoder consultar dinamicamente uma soma ponderada de **todos** os estados ocultos do encoder a cada token gerado.',
          },
          {
            question:
              'O que faz o *Gradient Clipping* durante o treinamento de redes recorrentes?',
            options: [
              'Zera os gradientes menores que $0.01$ para economizar memória.',
              'Limita a norma do vetor gradiente a um teto máximo preservando sua direção, evitando saltos explosivos de parâmetros.',
              'Substitui o *forget gate* da LSTM.',
              'Aumenta exponencialmente os gradientes que desapareceram.',
            ],
            correctIndex: 1,
            explanation:
              'Se $\\|\\mathbf{g}\\|_2 > \\theta$, o clipping escala $\\mathbf{g}$ para ter norma $\\theta$ mantendo o mesmo sentido de descida — contendo explosões sem curar o desaparecimento.',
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
            '**WordPiece** (BERT) prioriza fusões pela razão de verossimilhança $\\frac{\\operatorname{freq}(ab)}{\\operatorname{freq}(a)\\operatorname{freq}(b)}$, enquanto **SentencePiece + Unigram** trata espaços como `▁` e poda um vocabulário de cima para baixo.',
            'Espaços embutidos, cortes arbitrários em números e a "taxa de tokenização" de idiomas não-ingleses (20–40% mais tokens em português) impactam diretamente acurácia, latência e custo de API.',
          ],
        },
        sections: [
          {
            title: '1. O Dilema da Granularidade: Caractere vs. Palavra vs. Subpalavra',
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
            title: '2. BPE, WordPiece e SentencePiece/Unigram por Dentro',
            body: `Embora existam vários detalhes de pré-tokenização (como expressões regulares que impedem fundir letras com pontuação), três algoritmos dominam o ecossistema de LLMs:

- **BPE (*Byte Pair Encoding* — GPT-2/3/4, LLaMA-3, Qwen):** adaptado de um algoritmo de compressão de dados de 1994 por Sennrich et al. (2016). Começa com o alfabeto base (nos LLMs modernos, os **256 bytes UTF-8**, chamado *Byte-Level BPE*) e, em cada passo, encontra o par de tokens adjacentes mais frequente no corpus de treino e o funde em um novo token até atingir o tamanho $|V|$ desejado.
- **WordPiece (BERT, DistilBERT, Electra):** também cresce de baixo para cima fundindo pares, mas em vez de pegar a maior frequência bruta, escolhe o par que maximiza a **verossimilhança** de um modelo unigrama — equivalente a maximizar $\\frac{\\operatorname{freq}(ab)}{\\operatorname{freq}(a)\\cdot\\operatorname{freq}(b)}$. Assim, evita fundir duas letras comuns que só aparecem juntas por acaso e privilegia combinações fortemente associadas (como \`q\` + \`u\`).
- **SentencePiece + Unigram LM (T5, LLaMA-1/2, Gemma, XLNet):** o **SentencePiece** trata o texto como um fluxo bruto de caracteres Unicode substituindo espaços pelo símbolo explícito \`▁\` (garantindo reconstrução reversível sem depender de espaços entre palavras, crucial para japonês e chinês). O algoritmo **Unigram** funciona ao contrário do BPE: começa com um vocabulário enorme de candidatos e **poda** iterativamente os tokens cuja remoção menos prejudica a log-verossimilhança do corpus.`,
            callout: {
              type: 'tip',
              title: 'Cuidado com Espaços Invisíveis em Prompts!',
              content:
                'No Byte-Level BPE do GPT/LLaMA, o espaço geralmente fica colado ao **início** da palavra seguinte: \`"gato"\` e \`" gato"\` têm IDs completamente diferentes! Deixar um espaço sobrando no final de um prompt quebra a tokenização esperada da próxima palavra e piora a geração.',
            },
          },
          {
            title: '3. Os Efeitos Colaterais Reais: "strawberry", Números e o Imposto do Português',
            body: `Como o Transformer só enxerga inteiros de subpalavras — nunca caracteres puros —, a tokenização cria fenômenos fascinantes e armadilhas reais de engenharia:

1. **Contagem de letras e inversão de strings:** \`"strawberry"\` costuma ser tokenizada como \`["str", "aw", "berry"]\` (3 IDs opacos). Para contar quantos \`"r"\` existem, o modelo precisa usar conhecimento memorizado sobre a ortografia de cada ID em vez de varrer letras uma a uma! (Modelos com *Chain-of-Thought* superam isso soletrando \`s-t-r-a-w-b-e-r-r-y\` em tokens separados antes de contar.)
2. **Aritmética frágil:** se \`123456\` vira \`["123", "456"]\` mas \`1234567\` vira \`["12", "345", "67"]\`, o alinhamento de casas decimais quebra completamente! Por isso, modelos recentes adotaram tokenização de **1 dígito por token** (Gemma, DeepSeek) ou agrupamento consistente de até 3 dígitos (LLaMA-3, GPT-4o).
3. **A "Taxa de Tokenização" em Português:** quando um tokenizador é treinado com 90% de texto em inglês, palavras comuns do inglês viram 1 token, enquanto palavras comuns em português (especialmente com acentos como \`ção\`, \`ê\`, \`ã\`) quebram em 2 a 4 tokens! Isso faz o mesmo parágrafo gastar **20% a 40% mais tokens em português**, aumentando o custo da API, a latência de geração e consumindo mais rápido a janela de contexto.`,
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
              'Considere o corpus com marcador de fim de palavra `_` e suas frequências: `l o w _` (5), `l o w e r _` (2), `n e w e s t _` (6), `w i d e s t _` (3).',
              'Iteração 1: conte todos os pares adjacentes ponderados pela frequência da palavra: `("e", "s") = 6 + 3 = 9`, `("s", "t") = 9`, `("t", "_") = 9`, `("l", "o") = 5 + 2 = 7`, `("o", "w") = 7`. Fundimos `("e", "s") -> "es"` (freq 9).',
              'Iteração 2: o corpus agora tem `n e w es t _` (6) e `w i d es t _` (3). O par `("es", "t")` aparece $6 + 3 = 9$ vezes. Fundimos `("es", "t") -> "est"`.',
              'Iteração 3: o par `("est", "_")` aparece $9$ vezes. Fundimos `("est", "_") -> "est_"`. O algoritmo descobriu sozinho o sufixo superlativo inglês `-est`!',
              'Iterações 4 e 5: agora os pares líderes são `("l", "o")` (7) e depois `("lo", "w")` (7). Fundindo ambos, criamos `"lo"` e `"low"`.',
              'Teste em uma palavra **nunca vista** no treino: `"lowest_"` começa como `l o w e s t _` e, aplicando as 5 regras na ordem aprendida, vira exatamente `["low", "est_"]` — sem nenhum `<UNK>` e preservando morfologia real!',
            ],
            conclusion:
              'Com apenas 5 fusões guiadas por estatística pura (sem nenhuma regra gramatical programada!), o BPE descobriu raízes e sufixos produtivos capazes de generalizar para palavras inéditas.',
          },
        },
        codeExample: {
          title: 'Treinador e Codificador BPE do Zero em Python + Taxa de Compressão PT vs. EN',
          language: 'python',
          description:
            'Implementamos um tokenizador BPE funcional do zero, reproduzimos as 5 fusões do exemplo resolvido, tokenizamos a palavra inédita `"lowest_"` e medimos compressão em inglês vs. português.',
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

# 1) Mini-corpus clássico do exemplo resolvido
raw_corpus = {"low": 5, "lower": 2, "newest": 6, "widest": 3}
vocab = {tuple(list(w) + ["_"]): f for w, f in raw_corpus.items()}
merges = []

for step in range(1, 6):
    stats = get_pair_stats(vocab)
    best_pair, best_freq = stats.most_common(1)[0]
    vocab = merge_vocab(best_pair, vocab)
    merges.append(best_pair)
    print(f"Fusão {step}: {best_pair} -> '{best_pair[0] + best_pair[1]}' (freq={best_freq})")

print("Palavra inédita 'lowest' ->", encode_bpe("lowest", merges))

# 2) Efeito de tokenizador anglocêntrico em inglês vs. português
en_tokens = encode_bpe("newest", merges)
pt_tokens = encode_bpe("novissimo", merges)
print(f"EN 'newest'    ({len('newest'):2d} chars) -> {len(en_tokens)} tokens: {en_tokens}")
print(f"PT 'novissimo' ({len('novissimo'):2d} chars) -> {len(pt_tokens)} tokens: {pt_tokens}")`,
          expectedOutput: `Fusão 1: ('e', 's') -> 'es' (freq=9)
Fusão 2: ('es', 't') -> 'est' (freq=9)
Fusão 3: ('est', '_') -> 'est_' (freq=9)
Fusão 4: ('l', 'o') -> 'lo' (freq=7)
Fusão 5: ('lo', 'w') -> 'low' (freq=7)
Palavra inédita 'lowest' -> ['low', 'est_']
EN 'newest'    ( 6 chars) -> 4 tokens: ['n', 'e', 'w', 'est_']
PT 'novissimo' ( 9 chars) -> 10 tokens: ['n', 'o', 'v', 'i', 's', 's', 'i', 'm', 'o', '_']`,
        },
        commonPitfalls: [
          {
            myth: 'Um token sempre equivale a uma palavra do dicionário.',
            reality:
              'Em inglês, 100 tokens equivalem a cerca de 75 palavras (~4 caracteres/token). Em português ou código-fonte, palavras longas, acentos e símbolos frequentemente viram 2, 3 ou mais tokens.',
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
              'Porque inclui todas as palavras de todos os dicionários humanos.',
              'Porque seu alfabeto base contém os 256 bytes possíveis do UTF-8, permitindo representar qualquer string, idioma ou emoji como sequência de bytes.',
              'Porque traduz automaticamente toda entrada para inglês antes de tokenizar.',
              'Porque descarta caracteres especiais e emojis silenciosamente.',
            ],
            correctIndex: 1,
            explanation:
              'Qualquer texto válido em UTF-8 é uma sequência de bytes em `0..255`; mesmo que nenhuma fusão se aplique a um caractere raro ou emoji, ele cai graciosamente em seus bytes individuais sem gerar `<UNK>`.',
          },
          {
            question:
              'Qual é a principal diferença entre o critério de escolha de fusão do BPE e do WordPiece?',
            options: [
              'BPE escolhe o par mais raro e WordPiece escolhe o mais frequente.',
              'BPE escolhe o par com maior frequência absoluta $\\operatorname{freq}(a,b)$, enquanto WordPiece maximiza $\\frac{\\operatorname{freq}(a,b)}{\\operatorname{freq}(a)\\operatorname{freq}(b)}$ (ganho de verossimilhança).',
              'WordPiece não usa subpalavras, apenas caracteres isolados.',
              'BPE só funciona em redes convolucionais.',
            ],
            correctIndex: 1,
            explanation:
              'Ao dividir pelas frequências marginais $\\operatorname{freq}(a)$ e $\\operatorname{freq}(b)$, o WordPiece evita fundir símbolos muito comuns que coocorrem apenas por acaso.',
          },
          {
            question:
              'Por que LLMs frequentemente erram tarefas simples em nível de caractere, como contar quantas vezes a letra `"r"` aparece em `"strawberry"`?',
            options: [
              'Porque a camada de atenção não consegue processar palavras em inglês.',
              'Porque a palavra chega ao modelo fatiada em poucos IDs opacos de subpalavras (ex.: `["str", "aw", "berry"]`), ocultando a sequência direta de letras individuais.',
              'Porque o Byte-Level BPE apaga letras repetidas adjacentes.',
              'Porque redes neurais não conseguem contar até 3.',
            ],
            correctIndex: 1,
            explanation:
              'O modelo recebe apenas IDs numéricos inteiros correspondentes a blocos inteiros de caracteres; sem decompor explicitamente a palavra letra a letra no raciocínio, ele precisa inferir a ortografia interna a partir dos pesos.',
          },
        ],
      },
    ],
  },
];
