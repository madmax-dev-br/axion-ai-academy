import type { Week } from '../types/course';

export const weeks4to6: Week[] = [
  // ============================================================================
  // SEMANA 4 — DEEP LEARNING: NEURÔNIOS, MLP & BACKPROPAGATION
  // ============================================================================
  {
    id: 4,
    slug: 'deep-learning-mlp-backprop',
    phase: 'Deep Learning',
    title: 'Redes neurais do neurônio ao PyTorch',
    subtitle:
      'Como camadas não lineares, derivadas automáticas e o PyTorch fazem uma rede aprender.',
    estimatedHours: '8–10 horas',
    difficulty: 'Intermediário',
    accent: 'violet',
    mathPrereq: 'Multiplicação de matrizes, derivadas parciais e regra da cadeia (Semanas 1 e 2).',
    learningGoals: [
      'Explicar por que um perceptron único falha no problema XOR e como camadas ocultas não lineares dobram o espaço de entrada.',
      'Interpretar o teorema da aproximação universal e por que empilhar camadas funciona melhor do que alargar uma só.',
      'Escolher funções de ativação (ReLU, GELU, SiLU, SwiGLU e GeGLU) e inicializações de pesos que mantenham a variância estável.',
      'Escrever um motor simples de diferenciação automática em grafos computacionais e conferir gradientes numericamente.',
      'Montar um laço de treino completo em PyTorch com tensores, nn.Module, Dataset, DataLoader, checkpoints, teste em um lote e early stopping.',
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
        title: 'Do perceptron à rede de várias camadas',
        tagline:
          'Entenda por que um único neurônio trava em problemas simples e como camadas não lineares resolvem isso.',
        durationMin: 45,
        intuition: {
          hook: 'Em 1969, um quebra-cabeça de apenas quatro pontos congelou o financiamento de redes neurais por mais de uma década. A regra era simples: devolver 1 quando duas entradas são diferentes e 0 quando são iguais, operação chamada de XOR. Nenhum neurônio linear conseguia separar esses quatro pontos com uma única reta, e entender o motivo explica como toda rede neural moderna funciona.',
          analogyTitle: 'Dobrar o papel antes de cortar',
          analogyBody:
            'Coloque quatro adesivos nos cantos de uma folha: dois azuis em uma diagonal e dois vermelhos na outra. Com um único corte reto de tesoura na folha plana, não há como separar os azuis dos vermelhos. Uma rede de várias camadas resolve isso em dois passos: primeiro ela dobra a folha para juntar os cantos parecidos e afastar os diferentes. Depois da dobra, um único corte reto na última camada separa as duas cores.',
          keyTakeaways: [
            'Um neurônio linear traça um único hiperplano $\\mathbf{w}^\\top \\mathbf{x} + b = 0$ e falha em padrões como o XOR.',
            'Empilhar camadas lineares sem função não linear vira uma única matriz ($W_2(W_1\\mathbf{x}) = W_{\\text{eq}}\\mathbf{x}$) e não aumenta a capacidade da rede.',
            'Cada camada oculta muda as coordenadas da entrada de forma não linear para que a última camada separe as classes com um corte reto.',
            'Uma camada oculta muito larga já aproxima qualquer função contínua, mas redes mais profundas precisam de bem menos neurônios para compor padrões.',
          ],
        },
        sections: [
          {
            title: 'O perceptron e o limite de uma reta',
            body: `Em 1958, Frank Rosenblatt criou um modelo simples inspirado no neurônio biológico. Ele pega um vetor de entradas $\\mathbf{x} \\in \\mathbb{R}^d$, faz uma soma ponderada com pesos $\\mathbf{w}$, soma um número fixo chamado viés (bias) $b$ e devolve $1$ se o total for pelo menos zero, ou $0$ caso contrário. Esse modelo recebeu o nome de **perceptron**:

$$\\hat{y} = \\mathbf{1}\\!\\left(\\mathbf{w}^\\top \\mathbf{x} + b \\ge 0\\right)$$

No espaço das entradas, a equação $\\mathbf{w}^\\top \\mathbf{x} + b = 0$ desenha um corte reto: uma reta em 2D, um plano em 3D ou um **hiperplano** em dimensões maiores. Tudo o que cai de um lado recebe $1$; o resto recebe $0$. Em portas lógicas como \`AND\` e \`OR\`, uma única reta separa bem as duas classes.

O problema aparece na porta **XOR** (OU exclusivo), que devolve $1$ só quando as duas entradas são diferentes:
- $(0, 0) \\to 0$ e $(1, 1) \\to 0$ (uma diagonal do quadrado)
- $(0, 1) \\to 1$ e $(1, 0) \\to 1$ (a outra diagonal)

Tente escolher $w_1$, $w_2$ e $b$ para que $w_1 x_1 + w_2 x_2 + b$ tenha o sinal certo nos quatro pontos ao mesmo tempo. Para $(0,0)$ dar $0$, você precisa de $b < 0$. Para $(0,1)$ e $(1,0)$ darem $1$, precisa de $w_2 + b \\ge 0$ e $w_1 + b \\ge 0$. Some essas duas últimas desigualdades e você chega em $w_1 + w_2 + 2b \\ge 0$. Como $b < 0$, subtrair $b$ dos dois lados obriga $w_1 + w_2 + b > 0$, forçando $(1,1)$ a sair $1$. Nenhuma escolha de pesos satisfaz os quatro pontos ao mesmo tempo.

A primeira ideia de quem vê esse limite costuma ser empilhar outra camada linear logo depois da primeira. Só que, sem uma função não linear no meio, a álgebra colapsa tudo de volta para uma única conta linear:

$$W^{(2)}\\!\\left(W^{(1)}\\mathbf{x} + \\mathbf{b}^{(1)}\\right) + \\mathbf{b}^{(2)} = \\underbrace{\\left(W^{(2)} W^{(1)}\\right)}_{W_{\\text{eq}}}\\mathbf{x} + \\underbrace{\\left(W^{(2)}\\mathbf{b}^{(1)} + \\mathbf{b}^{(2)}\\right)}_{\\mathbf{b}_{\\text{eq}}}$$

Mesmo com cem matrizes seguidas, sem uma dobra não linear entre elas a rede continua fazendo exatamente o que uma regressão linear faz.`,
            callout: {
              type: 'fun',
              title: 'O primeiro inverno da IA',
              content:
                'Em 1969, Marvin Minsky e Seymour Papert publicaram o livro *Perceptrons*, provando que um perceptron de camada única não resolve o XOR nem detecta se uma figura em uma imagem é conectada. Eles sabiam que redes com mais camadas resolviam o XOR, mas ainda não havia um jeito prático de treiná-las. As agências cortaram verbas por mais de uma década, até o backpropagation se popularizar nos anos 1980.',
            },
          },
          {
            title: 'Camadas ocultas que dobram o espaço',
            body: `Para sair da reta, colocamos uma função não linear $\\phi(\\cdot)$ depois de cada transformação afim, aplicada número por número. Uma rede montada assim, ligando cada neurônio de uma camada a todos da camada seguinte, se chama **Multi-Layer Perceptron (MLP)** (ou rede feedforward densa):

$$\\mathbf{h}^{(l)} = \\phi\\!\\left(W^{(l)} \\mathbf{h}^{(l-1)} + \\mathbf{b}^{(l)}\\right), \\qquad l = 1, \\dots, L-1$$

Aqui $\\mathbf{h}^{(0)} = \\mathbf{x} \\in \\mathbb{R}^{d_0}$ é a entrada, $W^{(l)} \\in \\mathbb{R}^{d_l \\times d_{l-1}}$ guarda os pesos da camada $l$ e $\\mathbf{b}^{(l)} \\in \\mathbb{R}^{d_l}$ guarda os vieses.

Cada camada oculta fabrica automaticamente novas coordenadas para os dados. No XOR, cada neurônio oculto traça seu corte no plano $(x_1, x_2)$ e zera os valores negativos com a função $\\operatorname{ReLU}(z) = \\max(0, z)$. Nessa nova representação $(h_1, h_2)$, os dois pontos da classe $1$, $(0,1)$ e $(1,0)$, caem no mesmo lugar $(1, 0)$, enquanto $(0,0) \\mapsto (0,0)$ e $(1,1) \\mapsto (2,1)$.

Com essa mudança de coordenadas, os dois pontos da classe $0$ ficam alinhados em uma reta e o ponto da classe $1$ fica fora dela. Uma única camada linear no final separa tudo com erro zero. Em redes maiores, como Transformers e modelos de visão, blocos MLP com milhares ou milhões de neurônios repetem essa dobra camada após camada, até que a decisão final vire um corte linear simples.`,
            callout: {
              type: 'math',
              title: 'Quantos parâmetros tem uma camada densa',
              content:
                'Uma camada linear que liga $d_{\\text{in}}$ entradas a $d_{\\text{out}}$ saídas tem $d_{\\text{out}} \\cdot d_{\\text{in}}$ pesos na matriz $W$ e $d_{\\text{out}}$ vieses em $\\mathbf{b}$, somando $d_{\\text{out}}(d_{\\text{in}} + 1)$ parâmetros. Em LLMs modernos, os blocos MLP (chamados de FFN) concentram cerca de dois terços de todos os parâmetros do modelo.',
            },
          },
          {
            title: 'Uma camada larga ou várias camadas',
            body: `O **teorema da aproximação universal** foi provado em etapas. George Cybenko (1989) demonstrou o resultado para ativações sigmoidais, Kurt Hornik (1991) estendeu a prova para ativações contínuas, limitadas e não constantes, e Moshe Leshno, Vladimir Lin, Allan Pinkus e Shimon Schocken (1993) fecharam a condição necessária e suficiente: a rede aproxima qualquer função contínua se, e somente se, a ativação for não polinomial (o que inclui a ReLU). Em linguagem direta:

> Qualquer função contínua $f: [0,1]^d \\to \\mathbb{R}$ pode ser aproximada com erro máximo $\\varepsilon > 0$ tão pequeno quanto você quiser por um MLP com apenas uma camada oculta e ativação não polinomial, bastando que o número de neurônios $M$ seja grande o suficiente:
> $$\\sup_{\\mathbf{x} \\in [0,1]^d} \\left| f(\\mathbf{x}) - \\sum_{i=1}^{M} v_i \\, \\phi(\\mathbf{w}_i^\\top \\mathbf{x} + b_i) \\right| < \\varepsilon$$

Mesmo com essa garantia teórica, na prática o aprendizado profundo empilha dezenas de camadas em vez de alargar uma única camada rasa. Dois motivos explicam essa escolha.

O primeiro motivo é eficiência de representação. Para $d$ fixo, uma rede ReLU rasa com $M$ neurônios divide o espaço em um número polinomial de regiões lineares em $M$. Já Montúfar et al. (2014) provaram um limite inferior para o máximo de regiões lineares de uma rede ReLU com $L$ camadas ocultas de largura $M \\ge d$: esse número cresce pelo menos como $\\Omega\\!\\left((M/d)^{d(L-1)}\\right)$, ou seja, de forma exponencial na profundidade.

O segundo motivo é a estrutura dos próprios dados. Imagens juntam bordas $\\to$ texturas $\\to$ partes $\\to$ objetos; textos juntam tokens $\\to$ sintagmas $\\to$ cláusulas $\\to$ argumentos. Camadas empilhadas reaproveitam padrões intermediários em vez de gastar neurônios dedicados para memorizar cada canto do espaço. Com isso, a rede precisa de menos dados e generaliza melhor fora do treino.`,
            callout: {
              type: 'warning',
              title: 'Existir não significa saber encontrar',
              content:
                'O teorema da aproximação universal só prova que existem pesos capazes de aproximar $f$. Ele não garante que o gradiente descendente estocástico (SGD) consiga encontrar esses pesos nem que a rede acerte em dados novos fora do treino.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Rede de duas camadas com ativação ReLU',
          formulaLatex:
            '\\mathbf{h} = \\operatorname{ReLU}\\!\\left(W^{(1)}\\mathbf{x} + \\mathbf{b}^{(1)}\\right), \\qquad \\hat{y} = \\mathbf{w}^{(2)\\top}\\mathbf{h} + b^{(2)}',
          explanation:
            'A primeira camada aplica uma transformação afim à entrada $\\mathbf{x}$ e dobra os valores negativos para zero com $\\operatorname{ReLU}(z) = \\max(0, z)$, gerando o vetor $\\mathbf{h}$. A segunda camada combina linearmente essas novas coordenadas para devolver a previsão $\\hat{y}$.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{x} \\in \\mathbb{R}^{d}',
              meaning: 'Vetor de entrada com $d$ atributos',
              intuition: 'Os números que entram na rede, como os dois bits do problema XOR.',
            },
            {
              symbol: 'W^{(1)} \\in \\mathbb{R}^{m \\times d}',
              meaning: 'Matriz de pesos da camada oculta',
              intuition: 'Cada linha é um neurônio que define uma direção de corte no espaço.',
            },
            {
              symbol: '\\mathbf{b}^{(1)} \\in \\mathbb{R}^{m}',
              meaning: 'Vetor de vieses (bias) da camada oculta',
              intuition: 'Desloca o ponto a partir do qual cada neurônio começa a ativar.',
            },
            {
              symbol: '\\operatorname{ReLU}(z)',
              meaning: 'Unidade linear retificada, $\\max(0, z)$',
              intuition: 'Zera qualquer número negativo e deixa os positivos passarem sem mudança.',
            },
            {
              symbol: '\\mathbf{h} \\in \\mathbb{R}^{m}',
              meaning: 'Vetor de ativações da camada oculta',
              intuition: 'As novas coordenadas da entrada depois da dobra não linear.',
            },
            {
              symbol: '\\mathbf{w}^{(2)}, b^{(2)}',
              meaning: 'Pesos e viés da camada de saída',
              intuition: 'O corte reto final que combina as coordenadas ocultas na previsão.',
            },
          ],
          workedExample: {
            title: 'Resolvendo o XOR à mão',
            steps: [
              'Na construção de Goodfellow, escolhemos $m = 2$ neurônios ocultos com $W^{(1)} = \\begin{bmatrix} 1 & 1 \\\\ 1 & 1 \\end{bmatrix}$, $\\mathbf{b}^{(1)} = \\begin{bmatrix} 0 \\\\ -1 \\end{bmatrix}$, $\\mathbf{w}^{(2)} = \\begin{bmatrix} 1 \\\\ -2 \\end{bmatrix}$ e $b^{(2)} = 0$.',
              'Para $\\mathbf{x} = [0, 0]^\\top$, a conta dá $\\mathbf{z} = [0, -1]^\\top \\implies \\mathbf{h} = \\operatorname{ReLU}(\\mathbf{z}) = [0, 0]^\\top \\implies \\hat{y} = 1(0) - 2(0) = 0$.',
              'Para $\\mathbf{x} = [0, 1]^\\top$, temos $\\mathbf{z} = [1, 0]^\\top \\implies \\mathbf{h} = [1, 0]^\\top \\implies \\hat{y} = 1(1) - 2(0) = 1$.',
              'Para $\\mathbf{x} = [1, 0]^\\top$, o resultado repete o anterior: $\\mathbf{z} = [1, 0]^\\top \\implies \\mathbf{h} = [1, 0]^\\top \\implies \\hat{y} = 1(1) - 2(0) = 1$.',
              'Para $\\mathbf{x} = [1, 1]^\\top$, os dois neurônios ligam: $\\mathbf{z} = [2, 1]^\\top \\implies \\mathbf{h} = [2, 1]^\\top \\implies \\hat{y} = 1(2) - 2(1) = 0$.',
            ],
            conclusion:
              'Com apenas dois neurônios ReLU, o segundo neurônio $h_2$ só sai do zero quando $x_1 + x_2 > 1$, ou seja, no ponto $(1,1)$. Nesse ponto ele entra com peso $-2$, puxa a saída de volta para $0$ e fecha o XOR com erro $0.0000$.',
          },
        },
        codeExample: {
          title: 'Perceptron e MLP resolvendo o XOR em NumPy',
          language: 'python',
          description:
            'O script testa primeiro um perceptron de camada única falhando no XOR, confere a solução analítica com ReLU e depois treina um MLP de duas camadas com gradiente descendente em NumPy.',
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
            myth: 'Empilhar várias camadas lineares sem função de ativação já cria uma rede profunda mais capaz.',
            reality:
              'O produto de matrizes $W_L \\cdots W_2 W_1$ equivale sempre a uma única matriz $W_{\\text{eq}}$. Sem funções não lineares como ReLU, GELU ou tanh no meio, uma rede de 50 camadas tem a mesma capacidade de uma regressão linear.',
          },
          {
            myth: 'Como uma camada oculta já pode aproximar qualquer função contínua, colocar várias camadas é exagero.',
            reality:
              'Uma camada rasa pode precisar de uma quantidade impraticável de neurônios para funções compostas e generaliza pior em alta dimensão. Empilhar camadas reaproveita padrões intermediários usando menos parâmetros e dados.',
          },
          {
            myth: 'Cada neurônio oculto em um MLP guarda um conceito limpo e isolado, fácil de nomear.',
            reality:
              'Redes neurais costumam espalhar cada conceito por vários neurônios ao mesmo tempo, e um único neurônio pode participar de padrões diferentes (representações distribuídas e superposição).',
          },
        ],
        miniQuiz: [
          {
            question:
              'Se você tirar todas as funções de ativação de um MLP de 5 camadas, deixando só transformações afins $W^{(l)}\\mathbf{h} + \\mathbf{b}^{(l)}$, o que acontece?',
            options: [
              'A rede vira uma única transformação afim equivalente e segue sem separar o XOR.',
              'A rede separa o XOR desde que cada camada use pesos aleatórios e vieses próprios.',
              'A rede fica mais estável e consegue aproximar qualquer função contínua no domínio.',
              'A rede cria regiões lineares exponenciais, mas pede uma taxa de aprendizado menor.',
            ],
            correctIndex: 0,
            explanation:
              'A composição de funções afins continua sendo afim: $W^{(5)}\\cdots W^{(1)}\\mathbf{x} + \\mathbf{b}_{\\text{eq}}$. A fronteira de decisão continua sendo um único hiperplano, incapaz de separar o XOR.',
          },
          {
            question:
              'No exemplo resolvido do XOR com dois neurônios ReLU, como a camada oculta deixa o problema separável por uma reta?',
            options: [
              'Aumentando a dimensão dos dados para que cada ponto ocupe um eixo separado.',
              'Normalizando as entradas pela norma L2 para transformar o quadrado em círculo.',
              'Levando $(0,1)$ e $(1,0)$ a $[1,0]^\\top$ e $(1,1)$ a $[2,1]^\\top$, separáveis por uma reta.',
              'Usando pesos negativos na primeira camada para inverter o sinal das duas entradas.',
            ],
            correctIndex: 2,
            explanation:
              'A ReLU junta os dois pontos da classe $1$ em $[1,0]^\\top$ e liga o segundo neurônio só em $(1,1) \\mapsto [2,1]^\\top$. Assim, os pontos da classe $0$ ficam sobre $h_1 - 2h_2 = 0$ e $[1,0]^\\top$ fica fora dela, permitindo um corte reto como $h_1 - 2h_2 = 0{,}5$.',
          },
          {
            question:
              'Qual limitação prática do teorema da aproximação universal impede de usar sempre apenas uma camada oculta?',
            options: [
              'Ele só vale para ativações suaves e limitadas como sigmoid e tanh, deixando a ReLU de fora.',
              'Ele exige entradas binárias em todas as dimensões e não cobre problemas de regressão contínua.',
              'Ele vale só para funções lineares por partes que devolvem um único número na saída.',
              'Ele não limita a largura necessária nem garante que o treino encontre pesos que generalizem.',
            ],
            correctIndex: 3,
            explanation:
              'O teorema prova que os pesos existem em domínios compactos para qualquer ativação não polinomial (Leshno et al., 1993), mas não garante largura viável, facilidade de otimização com SGD nem boa generalização fora do treino.',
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
        title: 'Funções de ativação e inicialização de pesos',
        tagline:
          'Escolha ativações que deixam o gradiente passar e calibre os pesos iniciais para o sinal não sumir nem explodir.',
        durationMin: 45,
        intuition: {
          hook: 'Você monta uma rede com vinte camadas, inicia o treino e na primeira passagem a perda congela ou vira NaN. Na maioria das vezes o erro não está na arquitetura, mas na função de ativação ou na escala dos pesos iniciais. Um desvio pequeno na variância de cada camada se multiplica pela profundidade inteira e mata ou estoura o sinal antes de a rede aprender.',
          analogyTitle: 'Cinquenta amplificadores em fila',
          analogyBody:
            'Pense em um microfone ligado a cinquenta amplificadores em sequência. Se cada aparelho deixar o volume em $80\\%$ ($0.8$), no fim da fila o som cai para $0.8^{50} \\approx 0.000014$ e vira silêncio. Se cada um subir para $120\\%$ ($1.2$), o volume explode para $1.2^{50} \\approx 9100$ e estoura a caixa. Calibrar a inicialização dos pesos é ajustar o ganho de cada etapa perto de $1.0$, e escolher a ativação evita que a curva achate o sinal nas pontas.',
          keyTakeaways: [
            'A sigmoid tem derivada máxima $0.25$; em 20 camadas isso encolhe o gradiente em até $0.25^{20} \\approx 10^{-12}$ e trava o aprendizado.',
            'A ReLU ($\\max(0, x)$) mantém gradiente $1$ no lado positivo, mas pode travar neurônios que caem para sempre no lado negativo (dying ReLU).',
            'LLMs modernos preferem ativações suaves ou com portão multiplicativo, como GELU, SiLU (Swish), SwiGLU e GeGLU.',
            'A inicialização de Xavier preserva a variância em ativações como tanh, enquanto a de He usa $2/n_{\\text{in}}$ para compensar a metade zerada pela ReLU.',
          ],
        },
        sections: [
          {
            title: 'Da saturação da sigmoid ao uso da ReLU',
            body: `Durante anos, as redes neurais usavam a **sigmoid**, $\\sigma(x) = \\frac{1}{1+e^{-x}}$, ou a tangente hiperbólica, $\\tanh(x)$. As duas têm o mesmo problema quando a rede fica profunda: quando $|x|$ cresce, a curva fica quase horizontal e a derivada despenca para perto de zero. Chamamos isso de **saturação**.

Mesmo no melhor ponto da sigmoid, em $x = 0$, a derivada vale só $\\sigma'(0) = 0.25$. Multiplicando $0.25$ por $L = 20$ camadas na regra da cadeia, o gradiente encolhe por um fator de $0.25^{20} \\approx 9.1 \\times 10^{-13}$. Além disso, como a sigmoid só devolve números positivos, as atualizações dos pesos tendem a andar em zigue-zague.

A **ReLU** (Rectified Linear Unit), popularizada pela AlexNet em 2012, trocou as exponenciais por uma conta direta:

$$\\operatorname{ReLU}(x) = \\max(0, x), \\qquad \\operatorname{ReLU}'(x) = \\begin{cases} 1, & x > 0 \\\\ 0, & x < 0 \\end{cases}$$

No lado positivo não há saturação: o gradiente passa multiplicado por $\\times 1$ ao longo de dezenas de camadas e o custo de cálculo é baixo. O cuidado fica por conta do chamado **dying ReLU**. Se um passo grande empurrar o viés de um neurônio para um número muito negativo, ele passa a receber $x < 0$ em todo o conjunto de dados, gera gradiente $0$ e não se atualiza mais. Variantes como a **LeakyReLU** ($\\max(\\alpha x, x)$, com $\\alpha = 0.01$) evitam esse bloqueio deixando uma pequena inclinação no lado negativo.`,
            callout: {
              type: 'warning',
              title: 'Por que não começar com todos os pesos em zero',
              content:
                'Se toda a matriz $W$ começar com $0$, todos os neurônios da camada calculam a mesma saída, recebem o mesmo gradiente e evoluem como cópias idênticas para sempre (falha de quebra de simetria). Os vieses $\\mathbf{b}$ podem começar em zero, mas os pesos $W$ precisam de valores aleatórios na escala certa.',
            },
          },
          {
            title: 'Ativações usadas em modelos de linguagem',
            body: `A ReLU tem uma quina seca em $x = 0$. Modelos maiores como BERT, GPT-2, GPT-3, ViT, LLaMA e Qwen passaram a adotar curvas suaves em torno da origem, que costumam facilitar a otimização.

A **GELU** (Gaussian Error Linear Unit), usada em BERT, GPT-2/3 e ViT, multiplica a entrada $x$ pela probabilidade de uma variável normal padrão ser menor que $x$. Funciona como uma atenuação suave que depende do tamanho do sinal:

$$\\operatorname{GELU}(x) = x \\cdot \\Phi(x) \\approx 0.5 x \\left(1 + \\tanh\\!\\left(\\sqrt{\\frac{2}{\\pi}}(x + 0.044715 x^3)\\right)\\right)$$

Outra opção suave é a **SiLU** (também chamada de Swish), definida como $x \\cdot \\sigma(x)$. A derivada é contínua na reta inteira e a curva faz um pequeno vale negativo perto de $x \\approx -1.28$, o que ajuda a regularizar o treino.

Nos LLMs mais recentes, os blocos MLP adotaram variantes com portão multiplicativo (Gated Linear Units), estudadas por Shazeer (2020). Em vez de uma projeção só, a camada usa duas matrizes em paralelo: uma delas passa por uma ativação e modula a outra elemento a elemento. Quando o portão usa SiLU, temos o **SwiGLU** (adotado em PaLM, LLaMA 1/2/3, Mistral e Qwen); quando usa GELU, temos o **GeGLU** (adotado na família Gemma):

$$\\operatorname{SwiGLU}(\\mathbf{x}) = \\left(\\operatorname{SiLU}(\\mathbf{x} W_{\\text{gate}}) \\odot \\mathbf{x} W_{\\text{up}}\\right) W_{\\text{down}}$$

Como esse bloco usa três matrizes em vez de duas, os projetos reduzem a largura oculta de $4d$ para $\\frac{8}{3}d$ (arredondada para múltiplo de 64 ou 256 na GPU) para manter o mesmo total de parâmetros e FLOPs. Nos testes controlados de Shazeer (2020), SwiGLU e GeGLU baixaram a perda de validação e melhoraram várias tarefas de linguagem em comparação com ReLU e GELU padrão.`,
            callout: {
              type: 'tip',
              title: 'Qual ativação escolher em cada projeto',
              content:
                'Para protótipos rápidos e CNNs clássicas, ReLU continua funcionando muito bem. Para Vision Transformers e modelos estilo GPT clássico, vá de GELU. Em LLMs treinados em larga escala, SwiGLU e GeGLU são a escolha padrão atual.',
            },
          },
          {
            title: 'Manter a variância com Xavier e He',
            body: `Pegue um neurônio que calcula $z = \\sum_{i=1}^{n_{\\text{in}}} w_i x_i$, supondo pesos $w_i$ e entradas $x_i$ independentes e com média zero. Pela regra da variância de somas independentes:

$$\\operatorname{Var}(z) = \\sum_{i=1}^{n_{\\text{in}}} \\operatorname{Var}(w_i x_i) = n_{\\text{in}} \\, \\operatorname{Var}(w) \\, \\operatorname{Var}(x)$$

Para o sinal atravessar $L$ camadas sem encolher nem explodir, queremos manter $\\operatorname{Var}(z) = \\operatorname{Var}(x)$. Isso levou a duas fórmulas clássicas de inicialização.

A **inicialização de Xavier** (ou Glorot, 2010) foi feita para ativações quase lineares perto da origem, como \`tanh\`, \`sigmoid\` ou camadas lineares. Para equilibrar a ida ($\\operatorname{Var}(w) = 1/n_{\\text{in}}$) e a volta do gradiente ($\\operatorname{Var}(w) = 1/n_{\\text{out}}$), usa-se a média harmônica:

$$\\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}}$$

Já a **inicialização de He** (ou Kaiming, 2015) resolve o caso da ReLU. Como a ReLU zera toda a metade negativa de uma distribuição simétrica em torno de zero, o segundo momento cai pela metade: $\\mathbb{E}[\\operatorname{ReLU}(z)^2] = \\frac{1}{2}\\operatorname{Var}(z)$. A variância de $\\operatorname{ReLU}(z)$ fica até um pouco menor, perto de $0{,}34\\,\\operatorname{Var}(z)$, porque a média deixa de ser zero. Ainda assim, como os pesos da camada seguinte têm média zero, a variância da próxima pré-ativação depende justamente desse segundo momento. Para compensar o fator $\\frac{1}{2}$, He dobra a variância dos pesos (usando a notação $\\mathcal{N}(\\mu, \\sigma^2)$, em que o segundo argumento é a variância):

$$\\operatorname{Var}(w) = \\frac{2}{n_{\\text{in}}} \\implies w \\sim \\mathcal{N}\\!\\left(0, \\frac{2}{n_{\\text{in}}}\\right), \\quad \\text{ou seja, } \\sigma_w = \\sqrt{\\frac{2}{n_{\\text{in}}}}$$`,
            callout: {
              type: 'math',
              title: 'De onde vem o fator dois na conta de He',
              content:
                'Se $z \\sim \\mathcal{N}(0, \\sigma^2)$ é simétrica em torno de $0$, então $\\mathbb{E}[\\max(0, z)^2] = \\int_0^\\infty z^2 p(z)\\,dz = \\frac{1}{2}\\int_{-\\infty}^\\infty z^2 p(z)\\,dz = \\frac{1}{2}\\sigma^2$. Sem multiplicar $\\operatorname{Var}(w)$ por $2$, uma rede ReLU de 30 camadas reduziria a energia do sinal por $2^{-30} \\approx 10^{-9}$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Variância em camadas ReLU e critério de He',
          formulaLatex:
            '\\operatorname{Var}(z_l) = \\frac{1}{2} n_l \\operatorname{Var}(w_l) \\operatorname{Var}(z_{l-1}) \\implies \\operatorname{Var}(w_l) = \\frac{2}{n_l}',
          explanation:
            'Em cada camada $l$ com $n_l$ entradas e ReLU, a energia das ativações é multiplicada pelo fator $c_l = \\frac{1}{2} n_l \\operatorname{Var}(w_l)$. Depois de $L$ camadas, o ganho acumulado é o produto $\\prod_{l=1}^L c_l$. Escolher $\\operatorname{Var}(w_l) = 2/n_l$ fixa $c_l = 1$ em todas as camadas e mantém sinais e gradientes estáveis.',
          symbolGlossary: [
            {
              symbol: 'z_l',
              meaning: 'Pré-ativação típica na camada $l$',
              intuition: 'O valor somado pelo neurônio logo antes de passar pela ReLU.',
            },
            {
              symbol: 'n_l',
              meaning: 'Fan-in, número de entradas da camada $l$',
              intuition: 'Quantos sinais entram e são somados dentro de cada neurônio.',
            },
            {
              symbol: '\\operatorname{Var}(w_l)',
              meaning: 'Variância dos pesos sorteados na camada $l$',
              intuition: 'Define se os pesos iniciais começam espalhados ou perto de zero.',
            },
            {
              symbol: '\\frac{1}{2}',
              meaning: 'Fator de corte da ReLU sobre entradas simétricas',
              intuition: 'Metade das pré-ativações cai abaixo de zero e é zerada pela ReLU.',
            },
          ],
          workedExample: {
            title: 'Quatro inicializações em dez camadas ReLU',
            steps: [
              'Considere $L = 10$ camadas ReLU de largura $n = 256$, com entrada normalizada de $\\operatorname{Var}(z_0) = 1.0$. O ganho por camada é $c = \\frac{1}{2} \\cdot 256 \\cdot \\sigma_w^2 = 128\\,\\sigma_w^2$.',
              'Caso 1, pesos pequenos demais ($\\sigma_w = 0.01$): $c = 128 \\times 10^{-4} = 0.0128$. Após 10 camadas, $0.0128^{10} \\approx 1.18 \\times 10^{-19}$, e o sinal some.',
              'Caso 2, Xavier em rede ReLU ($\\sigma_w = \\sqrt{1/256} = 0.0625$): $c = 128 \\times \\frac{1}{256} = 0.5$. Após 10 camadas, $0.5^{10} = \\frac{1}{1024} \\approx 0.000977$, encolhendo mais de mil vezes.',
              'Caso 3, pesos grandes demais ($\\sigma_w = 0.2$): $c = 128 \\times 0.04 = 5.12$. Após 10 camadas, $5.12^{10} \\approx 1.24 \\times 10^7$, caminhando para `inf` ou `NaN`.',
              'Caso 4, inicialização de He ($\\sigma_w = \\sqrt{2/256} \\approx 0.0884$): $c = 128 \\times \\frac{2}{256} = 1.0$. Após 10 camadas, $1.0^{10} = 1.0000$.',
            ],
            conclusion:
              'Uma diferença pequena no desvio-padrão inicial ($0.0625$ contra $0.0884$) muda a variância em $1024\\times$ depois de dez camadas, e em $10^{15}\\times$ depois de cinquenta camadas.',
          },
        },
        codeExample: {
          title: 'Xavier e He em vinte camadas ReLU com NumPy',
          language: 'python',
          description:
            'O código passa um vetor aleatório por 20 camadas ReLU para comparar quatro escalas de inicialização e mostra, nos mesmos pontos, a saída de ReLU, SiLU e GELU.',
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
            myth: 'Começar com todos os pesos em zero é o ponto de partida mais neutro para o treino.',
            reality:
              'Com todos os pesos iguais a zero, todos os neurônios da camada calculam o mesmo valor e recebem o mesmo gradiente. Uma camada de 1024 neurônios passa a se comportar como um único neurônio repetido.',
          },
          {
            myth: 'Xavier e He servem igualmente bem para qualquer ativação.',
            reality:
              'Usar Xavier em uma rede profunda com ReLU sem normalização divide a variância por $2$ em cada camada ($2^{-L}$). Xavier pressupõe ganho próximo de um na origem, como na `tanh`, enquanto He compensa a metade zerada pela ReLU.',
          },
          {
            myth: 'Trocar ReLU por GELU ou SwiGLU é um detalhe pequeno que pouco altera LLMs.',
            reality:
              'Nos experimentos controlados de Shazeer (2020), trocar ReLU por variantes GLU como SwiGLU e GeGLU com o mesmo orçamento de parâmetros e FLOPs reduziu a perda de validação e melhorou tarefas de linguagem. Por isso PaLM, LLaMA, Mistral e Qwen usam SwiGLU, e o Gemma usa GeGLU.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que a inicialização de He escolhe $\\operatorname{Var}(w) = 2/n_{\\text{in}}$ em vez de $1/n_{\\text{in}}$?',
            options: [
              'Porque a derivada da ReLU assume valor $2$ perto da origem e exige compensação na volta.',
              'Porque camadas ReLU acumulam o dobro do viés na ida e pedem escala dobrada no passo.',
              'Porque o fator $2$ mantém as pré-ativações confinadas entre $-1$ e $1$ sem saturação.',
              'Porque a ReLU zera metade das entradas simétricas e corta a energia por dois.',
            ],
            correctIndex: 3,
            explanation:
              'Como $\\mathbb{E}[\\operatorname{ReLU}(z)^2] = \\frac{1}{2}\\operatorname{Var}(z)$ para $z$ simétrico em torno de zero, dobrar $\\operatorname{Var}(w)$ mantém o ganho efetivo $\\frac{1}{2} n_{\\text{in}} \\operatorname{Var}(w) = 1$.',
          },
          {
            question:
              'O que gera o problema conhecido como "dying ReLU" durante o treinamento?',
            options: [
              'Atualizações grandes deixam a pré-ativação negativa em todo o dataset e zeram o gradiente.',
              'A exponencial interna da ReLU estoura a precisão de `float16` durante a passagem direta.',
              'A inicialização de He obriga metade dos pesos da camada a começar travada em zero desde o início.',
              'A inclinação negativa da ReLU inverte a taxa de aprendizado e afasta os pesos do mínimo.',
            ],
            correctIndex: 0,
            explanation:
              'Quando $z < 0$ para todos os exemplos do conjunto de dados, temos $\\operatorname{ReLU}(z) = 0$ e $\\operatorname{ReLU}\'(z) = 0$, e o gradiente descendente não consegue mais atualizar aquele neurônio.',
          },
          {
            question:
              'Qual diferença separa o bloco SwiGLU de uma camada densa comum com ReLU?',
            options: [
              'Troca as multiplicações de matrizes por convoluções $1 \\times 1$ normalizadas antes da saída.',
              'Usa duas projeções paralelas, passando uma pela SiLU para modular a outra.',
              'Combina ReLU no lado positivo com sigmoid no lado negativo para manter a curva suave.',
              'Zera aleatoriamente $50\\%$ das dimensões ocultas em cada passo para regularizar o bloco.',
            ],
            correctIndex: 1,
            explanation:
              'No SwiGLU, $\\operatorname{SiLU}(\\mathbf{x}W_{\\text{gate}}) \\odot (\\mathbf{x}W_{\\text{up}})$ funciona como um portão suave que controla quanto de cada dimensão passa adiante no bloco MLP.',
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
        title: 'Backpropagation e diferenciação automática',
        tagline:
          'Entenda como o modo reverso calcula bilhões de derivadas de uma vez e escreva um autograd curto em Python.',
        durationMin: 50,
        intuition: {
          hook: 'Treinar um modelo de 70 bilhões de parâmetros pede 70 bilhões de derivadas parciais a cada passo. Medir uma por vez, mexendo um pouquinho em cada peso para ver quanto o erro muda, levaria séculos por atualização. O backpropagation resolve essa conta inteira em uma única volta pelas operações da rede, custando o tempo de cerca de duas ou três avaliações.',
          analogyTitle: 'Conferir o preço de um bolo de trás para frente',
          analogyBody:
            'Suponha que o preço final de um bolo subiu e você quer medir quanto cada um dos cinquenta ingredientes pesa nessa conta. O jeito lento seria assar cinquenta bolos de novo, mudando um centavo em um ingrediente por vez. O backpropagation começa pela etiqueta final ($\\text{sensibilidade} = 1$) e caminha de trás para frente pela receita. Cada etapa multiplica a parcela que recebeu da frente pela sua taxa local, entregando a sensibilidade exata dos cinquenta ingredientes de uma vez.',
          keyTakeaways: [
            'Toda rede neural monta um grafo computacional acíclico dirigido (DAG) de operações simples como $+$, $\\times$, $\\exp$ e $\\operatorname{ReLU}$.',
            'A diferenciação automática em modo reverso (backpropagation) acha as derivadas de uma perda escalar para $P$ parâmetros em custo $O(1)$ passadas, sem depender de $P$.',
            'Quando uma variável alimenta mais de um caminho (fan-out), os gradientes que voltam se somam com `+=` em vez de se sobrescreverem.',
            'Treinar usa bem mais memória de GPU do que rodar inferência porque a volta exige guardar as ativações intermediárias calculadas na ida.',
          ],
        },
        sections: [
          {
            title: 'Grafos computacionais e o modo reverso',
            body: `Quando você escreve contas no PyTorch ou no JAX, cada operação simples cria um nó em um **grafo acíclico dirigido (DAG)**. Entradas e pesos ficam nas folhas, contas aritméticas formam os nós internos e a função de perda escalar $\\mathcal{L} \\in \\mathbb{R}$ aparece na ponta final.

Há três jeitos principais de calcular derivadas no computador. O primeiro é a **diferenciação numérica** (por diferenças finitas), que aproxima $\\frac{\\partial \\mathcal{L}}{\\partial w_i} \\approx \\frac{\\mathcal{L}(w_i + \\epsilon) - \\mathcal{L}(w_i - \\epsilon)}{2\\epsilon}$. Como precisa de $2P$ passadas para $P$ parâmetros e sofre com arredondamento de ponto flutuante, ela não serve para treinar redes grandes, mas é ótima para conferir se o seu código de gradiente está certo (gradient checking).

O segundo jeito é a **diferenciação simbólica**, como fazem o SymPy e o WolframAlpha, expandindo fórmulas fechadas. Em redes profundas, essas expressões crescem de forma exponencial e ficam intratáveis.

O terceiro é a **diferenciação automática em modo reverso** (o backpropagation). Primeiro a rede roda o **forward pass** normal e guarda os resultados intermediários. Depois ela percorre o grafo de trás para frente, em ordem topológica reversa, aplicando a regra da cadeia em cada nó para obter derivadas numéricas exatas.

Como o treino de redes neurais leva milhões ou bilhões de parâmetros ($\\mathbb{R}^P$) até uma única perda escalar ($\\mathbb{R}^1$), o modo reverso entrega o vetor gradiente inteiro $\\nabla_\\theta \\mathcal{L} \\in \\mathbb{R}^P$ em apenas uma ida e uma volta, gastando cerca de $\\approx 2\\text{–}3\\times$ o tempo de um forward.`,
            callout: {
              type: 'fun',
              title: 'De 200 bilhões de passadas para cerca de três',
              content:
                'Em um modelo de 100 bilhões de parâmetros, calcular o gradiente por diferenças finitas exigiria $200.000.000.000$ passadas para dar um único passo de treino. Com o modo reverso, um cluster de GPUs obtém todos esses gradientes no tempo de cerca de $2$ a $3$ passadas, fazendo o passo acontecer em segundos em vez de séculos.',
            },
          },
          {
            title: 'Portões locais e a soma nas ramificações',
            body: `Na volta pelo grafo, cada operação simples recebe o gradiente vindo da frente, $g_{\\text{out}} = \\frac{\\partial \\mathcal{L}}{\\partial z}$, multiplica esse valor pela própria derivada local e devolve o resultado para suas entradas.

No portão de soma ($z = x + y$), as derivadas locais são $\\frac{\\partial z}{\\partial x} = 1$ e $\\frac{\\partial z}{\\partial y} = 1$. Ele apenas repassa $g_{\\text{out}}$ intacto para os dois ramos, princípio que aparece nas conexões residuais da Semana 5.

No portão de multiplicação ($z = x \\cdot y$), as derivadas locais trocam de lugar: $\\frac{\\partial z}{\\partial x} = y$ e $\\frac{\\partial z}{\\partial y} = x$. O gradiente que volta para $x$ é multiplicado pelo valor de $y$ salvo na ida, e o de $y$ é multiplicado por $x$.

No portão ReLU ($z = \\max(0, x)$), o comportamento é de um interruptor: se $x > 0$, ele repassa $g_{\\text{out}}$ inteiro; se $x \\le 0$, bloqueia a volta em $0$.

Quando uma mesma variável $w$ entra em mais de um lugar do grafo, como na previsão e em uma penalidade $L_2$, ou em pesos compartilhados de redes convolucionais e recorrentes, chamamos isso de ramificação (**fan-out**). Pela regra da cadeia multivariada, o gradiente total de $w$ é a soma das contribuições que voltam de cada caminho:

$$\\frac{\\partial \\mathcal{L}}{\\partial w} = \\sum_{k} \\frac{\\partial \\mathcal{L}}{\\partial y_k} \\frac{\\partial y_k}{\\partial w}$$`,
            callout: {
              type: 'warning',
              title: 'O erro clássico de sobrescrever o gradiente',
              content:
                'Ao programar um autograd próprio, escrever `self.grad = ...` em vez de `self.grad += ...` apaga parte do gradiente sempre que um nó se ramifica. E no PyTorch, justamente porque o motor soma gradientes com `+=` por padrão, esquecer `optimizer.zero_grad()` entre lotes acumula gradientes de passos antigos nos novos.',
            },
          },
          {
            title: 'Como funciona um autograd e por que ele gasta VRAM',
            body: `Um motor de diferenciação automática como o \`torch.autograd\` ou o \`micrograd\` de Andrej Karpathy guarda só quatro campos em cada nó:
1. \`data\`: o valor calculado na ida (forward pass).
2. \`grad\`: o acumulador de $\\frac{\\partial \\mathcal{L}}{\\partial \\text{nó}}$, iniciado em $0$.
3. \`_prev\`: referências aos nós pais, que são as entradas imediatas usadas para gerar aquele nó.
4. \`_backward\`: a função local que aplica a regra da cadeia e soma gradientes nos pais.

Ao chamar \`loss.backward()\`, o motor monta a ordenação topológica do grafo. Essa ordem garante que nenhum nó pai envie seu gradiente para trás antes de receber a contribuição de todos os seus nós filhos (os nós posteriores que o usaram como entrada). Em seguida, fixa \`loss.grad = 1.0\` e roda \`node._backward()\` na ordem inversa.

Olhe de novo para a regra da multiplicação: $\\frac{\\partial (xy)}{\\partial x} = y$. Para calcular a derivada na volta, o programa precisa ter guardado $x$ e $y$ na memória de vídeo (VRAM) desde a ida. Em redes profundas ou textos longos, armazenar todas essas ativações intermediárias consome dezenas de gigabytes. Para aliviar esse limite, usa-se **gradient checkpointing**: o treino descarta parte das ativações na ida e as recalcula sob demanda na volta, trocando um pouco mais de conta por economia de memória.`,
            callout: {
              type: 'tip',
              title: 'Conferir gradientes com diferenças finitas',
              content:
                'Sempre que escrever uma camada própria com volta manual, compare o gradiente analítico $g_{\\text{ana}}$ com a estimativa numérica centrada $g_{\\text{num}} = \\frac{\\mathcal{L}(\\theta+\\epsilon)-\\mathcal{L}(\\theta-\\epsilon)}{2\\epsilon}$, usando $\\epsilon = 10^{-5}$ em `float64`. Um erro relativo abaixo de $10^{-7}$ indica que a implementação está correta.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Regra da cadeia em grafos computacionais',
          formulaLatex:
            '\\frac{\\partial \\mathcal{L}}{\\partial u} = \\sum_{v \\in \\operatorname{filhos}(u)} \\frac{\\partial \\mathcal{L}}{\\partial v} \\cdot \\frac{\\partial v}{\\partial u}',
          explanation:
            'Para qualquer nó $u$ do grafo, o gradiente total em relação à perda escalar $\\mathcal{L}$ é a soma, sobre todos os nós filhos $v$ que usam $u$ diretamente, do gradiente vindo da frente ($\\partial \\mathcal{L}/\\partial v$) multiplicado pela derivada local ($\\partial v/\\partial u$). Quando trabalhamos com tensores, essa multiplicação recebe o nome de VJP (Vector-Jacobian Product).',
          symbolGlossary: [
            {
              symbol: '\\mathcal{L}',
              meaning: 'Perda escalar final na ponta do grafo',
              intuition: 'O número único que mede quanto a rede errou naquela passagem.',
            },
            {
              symbol: 'u',
              meaning: 'Qualquer variável, ativação ou peso do grafo',
              intuition: 'O ingrediente cujo efeito no erro final queremos medir.',
            },
            {
              symbol: '\\operatorname{filhos}(u)',
              meaning: 'Nós que recebem $u$ diretamente como entrada',
              intuition: 'Todos os caminhos do grafo onde o valor de $u$ foi reaproveitado.',
            },
            {
              symbol: '\\frac{\\partial \\mathcal{L}}{\\partial v}',
              meaning: 'Gradiente que chega vindo do nó filho $v$ (upstream)',
              intuition: 'A sensibilidade já calculada para a etapa seguinte da rede.',
            },
            {
              symbol: '\\frac{\\partial v}{\\partial u}',
              meaning: 'Derivada local da operação que leva $u \\to v$',
              intuition: 'Quanto a saída daquele portão muda quando mexemos em $u$.',
            },
          ],
          workedExample: {
            title: 'Ida e volta em um neurônio com penalidade L2',
            steps: [
              'Considere um neurônio com perda quadrática e regularização $L_2$: $p = w \\cdot x$, $z = p + b$, $a = \\operatorname{ReLU}(z)$, $e = a - y$, $\\mathcal{L}_{\\text{dados}} = \\frac{1}{2}e^2$, $\\mathcal{L}_{\\text{reg}} = \\frac{1}{2}\\lambda w^2$ e $\\mathcal{L} = \\mathcal{L}_{\\text{dados}} + \\mathcal{L}_{\\text{reg}}$, com $x = 2$, $w = 3$, $b = -1$, $y = 1$ e $\\lambda = 0.5$.',
              'Na ida (forward pass): $p = 3 \\times 2 = 6$; $z = 6 + (-1) = 5$; $a = \\operatorname{ReLU}(5) = 5$; $e = 5 - 1 = 4$; $\\mathcal{L}_{\\text{dados}} = \\frac{1}{2}(4^2) = 8$; $\\mathcal{L}_{\\text{reg}} = \\frac{1}{2}(0.5)(3^2) = 2.25$; $\\mathcal{L} = 8 + 2.25 = 10.25$.',
              'Voltando pelo ramo dos dados: $\\frac{\\partial \\mathcal{L}}{\\partial \\mathcal{L}_{\\text{dados}}} = 1$; $\\frac{\\partial \\mathcal{L}}{\\partial e} = 1 \\cdot e = 4$; $\\frac{\\partial \\mathcal{L}}{\\partial a} = 4 \\cdot 1 = 4$. Como $z = 5 > 0$, a ReLU repassa tudo: $\\frac{\\partial \\mathcal{L}}{\\partial z} = 4 \\cdot 1 = 4$.',
              'Na soma $z = p + b$, o gradiente vai igual para os dois termos: $\\frac{\\partial \\mathcal{L}}{\\partial p} = 4$ e $\\frac{\\partial \\mathcal{L}}{\\partial b} = 4$.',
              'Na multiplicação $p = w \\cdot x$, a parcela vinda dos dados para $w$ é $4 \\cdot x = 4 \\times 2 = 8$, e para $x$ é $\\frac{\\partial \\mathcal{L}}{\\partial x} = 4 \\cdot w = 4 \\times 3 = 12$.',
              'Como $w$ também entra na regularização (fan-out), esse segundo ramo traz $\\frac{\\partial \\mathcal{L}_{\\text{reg}}}{\\partial w} = \\lambda w = 0.5 \\times 3 = 1.5$. Somando os dois caminhos, $\\frac{\\partial \\mathcal{L}}{\\partial w} = 8 + 1.5 = 9.5$.',
            ],
            conclusion:
              'Uma única volta pelo grafo entregou os três gradientes exatos: $\\partial \\mathcal{L}/\\partial w = 9.5$, $\\partial \\mathcal{L}/\\partial b = 4.0$ e $\\partial \\mathcal{L}/\\partial x = 12.0$. O peso $w$ somou a parcela do erro de previsão ($8.0$) com a da penalidade $L_2$ ($1.5$).',
          },
        },
        codeExample: {
          title: 'Motor autograd em Python com conferência numérica',
          language: 'python',
          description:
            'Implementamos uma classe `Value` no estilo do Micrograd e do PyTorch com ordenação topológica, rodamos o grafo com fan-out do exemplo resolvido e conferimos o resultado com diferenças finitas.',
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
            myth: 'Backpropagation é o algoritmo que atualiza os pesos da rede neural.',
            reality:
              'O backpropagation só calcula os gradientes ($\\nabla_\\theta \\mathcal{L}$) pela regra da cadeia em modo reverso. Quem usa esses gradientes para alterar os pesos é o otimizador, como SGD, Adam ou AdamW.',
          },
          {
            myth: 'Bibliotecas como o PyTorch montam e simplificam fórmulas simbólicas enormes como o WolframAlpha.',
            reality:
              'O PyTorch faz diferenciação automática reversa: em vez de expandir uma expressão simbólica gigante, ele executa pequenas regras numéricas locais (VJPs) nó por nó na ordem inversa do grafo.',
          },
          {
            myth: 'Treinar uma rede consome quase a mesma VRAM que apenas rodar previsões.',
            reality:
              'O treino costuma pedir de $4\\times$ a $10\\times$ mais memória: além dos pesos, a GPU precisa guardar gradientes, estados do otimizador (como média e variância no AdamW) e as ativações intermediárias usadas na volta.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a principal vantagem computacional da diferenciação automática em modo reverso (backpropagation) no treino de redes neurais?',
            options: [
              'Descarta as ativações intermediárias na ida, mantendo o uso de VRAM igual ao da inferência.',
              'Reduz o grafo a fórmulas simbólicas fechadas antes do treino, dispensando multiplicar matrizes.',
              'Obtém todos os $P$ gradientes em cerca de $1$ forward e $1$ backward, sem depender de $P$.',
              'Converte perdas não convexas em funções quadráticas que o gradiente descendente resolve logo.',
            ],
            correctIndex: 2,
            explanation:
              'Como há muitos parâmetros $P$ e uma única perda escalar $\\mathcal{L}$, o modo reverso calcula os $P$ gradientes de uma só vez, enquanto diferenças finitas e o modo forward precisam de $O(P)$ passadas.',
          },
          {
            question:
              'Em um grafo computacional, uma variável $w$ alimenta dois ramos diferentes que chegam à perda $\\mathcal{L}$. Como o gradiente de $w$ deve ser calculado?',
            options: [
              'Multiplicando entre si os gradientes que chegam pelos dois caminhos na regra da cadeia.',
              'Somando (`+=`) a parcela de gradiente que chega por cada um dos caminhos.',
              'Ficando apenas com o gradiente de maior norma para evitar contar o erro duas vezes.',
              'Tirando a média dos dois gradientes ponderada pela profundidade de cada ramo.',
            ],
            correctIndex: 1,
            explanation:
              'Pela regra da cadeia multivariada, quando uma variável influencia a saída por vários caminhos, sua derivada total é a soma das contribuições vindas de todos eles.',
          },
          {
            question:
              'Como o gradient checkpointing reduz o gasto de VRAM ao treinar redes profundas?',
            options: [
              'Guarda só alguns pontos no forward e recalcula as ativações intermediárias na volta.',
              'Quantiza os pesos e os estados do otimizador para inteiros de 4 bits antes do cálculo.',
              'Congela metade das camadas da rede a cada passo, pulando os gradientes dessa parcela.',
              'Troca o modo reverso por diferenças finitas centradas, dispensando guardar o grafo.',
            ],
            correctIndex: 0,
            explanation:
              'Como o backward precisa das ativações intermediárias, salvar apenas alguns checkpoints e recomputar os blocos entre eles reduz a memória de $O(L)$ para $O(\\sqrt{L})$ ao custo de um pouco mais de computação.',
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
        title: 'Treinar redes na prática com PyTorch',
        tagline:
          'Monte o laço de treino e validação em PyTorch com lotes, checkpoints, early stopping e testes rápidos de depuração.',
        durationMin: 55,
        intuition: {
          hook: 'O script roda até a última época sem nenhuma mensagem de erro, mas a acurácia fica parada perto do chute aleatório. Quando você sai dos exemplos pequenos em NumPy para modelos reais, o problema quase sempre está no encanamento: lotes desalinhados, gradientes acumulados ou tensores presos na CPU enquanto o modelo está na GPU. O PyTorch separa esse fluxo em peças claras para você treinar, validar e detectar falhas cedo.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Um tensor do PyTorch lembra um array do NumPy, mas roda em GPU com `.to(device)` e registra contas para o autograd quando `requires_grad=True`.',
            'O modelo herda de `nn.Module` (camadas no `__init__`, fluxo no `forward`), enquanto `Dataset` e `DataLoader` separam o acesso aos dados da montagem de lotes.',
            'Cada passo de treino segue cinco etapas (`zero_grad`, forward, perda, `backward`, `step`), e a validação exige `model.eval()` junto com `with torch.no_grad():`.',
            'Antes de um treino longo, tente fazer overfit em um único lote e confira se a perda inicial para $C$ classes começa perto de $\\ln C$.',
          ],
        },
        sections: [
          {
            title: 'Tensores, dispositivos e tipos numéricos',
            body: `No PyTorch, a estrutura básica de dados é o **tensor**: uma grade de números com qualquer quantidade de dimensões, como um escalar 0D, um vetor 1D, uma matriz 2D ou um lote de imagens 4D. Ele lembra o \`ndarray\` do NumPy, com duas capacidades extras pensadas para redes neurais.

A primeira é escolher onde a conta vai rodar. Todo tensor vive em um dispositivo (\`device\`), como \`cpu\`, \`cuda\` (GPUs NVIDIA) ou \`mps\` (Apple Silicon). Para somar ou multiplicar dois tensores, os dois precisam estar no mesmo dispositivo. Um erro muito comum é mover o modelo com \`model.to(device)\` e esquecer de mover cada lote com \`xb = xb.to(device)\`.

A segunda capacidade é o rastreamento automático de derivadas. Pesos treináveis nascem com \`requires_grad=True\`, e cada operação diferenciável aplicada a eles constrói na hora o grafo computacional visto na Aula 4.3.

Fique de olho também no tipo numérico (\`dtype\`): entradas contínuas e pesos costumam usar \`torch.float32\`, enquanto rótulos inteiros de classes passados para \`nn.CrossEntropyLoss\` precisam ser \`torch.int64\` (\`torch.long\`).`,
            callout: {
              type: 'warning',
              title: 'Não coloque softmax antes da CrossEntropyLoss',
              content:
                'A `nn.CrossEntropyLoss` espera receber logits brutos (a saída linear final, sem probabilidade) e já aplica `log_softmax` por dentro de forma numericamente estável. Se você colocar `nn.Softmax` no fim da rede, a softmax acaba aplicada duas vezes e atrapalha o treino.',
            },
          },
          {
            title: 'Camadas com nn.Module e lotes com DataLoader',
            body: `Em vez de guardar dezenas de matrizes soltas em variáveis, toda rede em PyTorch herda da classe **\`nn.Module\`**. No método \`__init__\`, você declara as subcamadas, como \`nn.Linear\` e \`nn.ReLU\`, além de camadas de normalização e regularização como \`nn.LayerNorm\` e \`nn.Dropout\` (que veremos na Aula 5.1). O PyTorch registra sozinho todos os pesos dentro de \`model.parameters()\`.

No método \`forward(self, x)\`, você descreve o caminho da entrada até os logits. Na hora de rodar a rede, chame sempre \`model(x)\` em vez de \`model.forward(x)\`, porque a chamada direta executa ganchos internos (hooks) e o controle de estado do PyTorch.

Para lidar com os dados sem estourar a memória RAM, o PyTorch divide o trabalho entre duas classes. O **\`Dataset\`** implementa só \`__len__\` (quantos exemplos existem) e \`__getitem__(idx)\` (como ler e devolver o par \`(x, y)\` daquele índice), permitindo carregar arquivos do disco sob demanda. Já o **\`DataLoader\`** envolve o \`Dataset\` para agrupar exemplos em mini-batches (\`batch_size\`), embaralhar a ordem no treino (\`shuffle=True\`, mantendo \`shuffle=False\` na validação e no teste) e carregar lotes em paralelo com \`num_workers\`.`,
            callout: {
              type: 'tip',
              title: 'Por que embaralhar apenas no treino',
              content:
                'Usar `shuffle=True` no treino evita lotes viciados (por exemplo, vários lotes seguidos só da classe 0 antes da classe 1), deixando o gradiente estocástico mais estável. Na validação e no teste, `shuffle=False` garante que a avaliação seja repetível e facilita cruzar previsões com os índices originais.',
            },
          },
          {
            title: 'Laço de treino, validação e checkpoints',
            body: `O treinamento em PyTorch alterna duas fases a cada época: uma passada de treino, que atualiza os pesos, e uma de validação, que confere o desempenho em dados que a rede não usou para ajustar parâmetros.

Com \`model.train()\` ligado, cada lote de treino executa cinco passos na mesma ordem:
1. \`optimizer.zero_grad()\` limpa os gradientes acumulados do lote anterior.
2. \`logits = model(xb)\` faz a passagem direta (forward pass).
3. \`loss = criterion(logits, yb)\` mede o erro escalar do lote.
4. \`loss.backward()\` calcula $\\nabla_\\theta \\mathcal{L}$ para todos os parâmetros via autograd.
5. \`optimizer.step()\` aplica a atualização dos pesos usando a regra do otimizador, como \`AdamW\`.

Na validação, duas mudanças são obrigatórias. Primeiro, chame \`model.eval()\` para desligar o Dropout (que zera ativações ao acaso no treino) e fazer a BatchNorm (camada que normaliza ativações) usar as médias acumuladas em vez das médias do lote atual (detalhes na Aula 5.1). Segundo, envolva o laço em \`with torch.no_grad():\` para impedir a montagem do grafo computacional, economizando memória e tempo.

Para não perder a melhor versão da rede quando ela começa a decorar o treino (overfitting), combinamos duas práticas. Em vez de gravar o objeto Python inteiro com \`torch.save(model, ...)\`, salvamos um **checkpoint** com \`model.state_dict()\`, \`optimizer.state_dict()\`, o número da época e a melhor perda de validação. E aplicamos **early stopping** (parada antecipada): se a perda de validação ficar \`patience\` épocas seguidas sem melhorar, encerramos o treino e restauramos o melhor checkpoint salvo.`,
            callout: {
              type: 'math',
              title: 'Média por lote e média por exemplo na validação',
              content:
                'Se o total de exemplos de validação não for múltiplo de `batch_size`, o último lote terá menos itens. Acumule `loss.item() * len(xb)` e divida pelo total $N_{\\text{val}}$ no fim da época. Fazer a média simples das perdas por lote dá peso exagerado ao último lote menor.',
            },
          },
          {
            title: 'Como depurar antes de treinar por horas',
            body: `Bugs em redes neurais raramente travam o Python com uma exceção. O código executa do início ao fim, mas a rede não aprende nada. Uma rotina curta de diagnóstico, popularizada por Andrej Karpathy, pega a maior parte desses problemas em minutos antes de você iniciar um treino longo.

Comece conferindo a perda inicial. Em classificação balanceada com $C$ classes, antes de qualquer atualização os logits ficam perto de zero, cada classe recebe probabilidade $\\approx 1/C$ e a entropia cruzada sai perto de $\\approx \\ln C$. Para $C = 10$, espere algo em torno de $2{,}30$. Se a primeira perda der $0{,}01$ ou $40{,}0$, verifique a escala das entradas, os rótulos ou a função de perda.

Depois, rode o teste de **overfit em um único lote**. Pegue só um mini-batch de 16 ou 32 exemplos, desligue temporariamente Dropout e weight decay e treine por 100–200 passos apenas nesses exemplos. Uma rede funcionando precisa decorar esse lote pequeno e levar a perda para perto de zero. Se ela não consegue memorizar 32 exemplos, há algum bug no código, como falta de \`zero_grad\`, rótulos trocados, taxa de aprendizado absurda ou um \`reshape\` misturando linhas.

Por fim, imprima o formato (shape) das entradas, dos logits e dos rótulos na primeira iteração. Isso evita erros silenciosos de broadcasting, como subtrair um tensor \`(B, 1)\` de um \`(B,)\` e produzir uma matriz \`(B, B)\` sem perceber.`,
            callout: {
              type: 'fun',
              title: 'Minutos de teste que poupam horas de GPU',
              content:
                'Testar o overfit em um único lote leva poucos segundos na CPU e revela a maior parte dos bugs de implementação antes de você alugar uma GPU ou esperar horas por um treino que não iria convergir.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Perda inicial, número de lotes e média na validação',
          formulaLatex:
            '\\mathcal{L}_0 \\approx -\\ln\\!\\left(\\frac{1}{C}\\right) = \\ln C, \\qquad N_{\\text{lotes}} = \\left\\lceil \\frac{N}{B} \\right\\rceil, \\qquad \\bar{\\mathcal{L}}_{\\text{val}} = \\frac{\\sum_{k=1}^{K} n_k \\mathcal{L}_k}{\\sum_{k=1}^{K} n_k}',
          explanation:
            'Com pesos iniciais pequenos, os logits começam perto de zero e a softmax atribui cerca de $1/C$ a cada classe, levando a uma entropia cruzada inicial de $\\ln C$. Com $N$ exemplos divididos em lotes de tamanho $B$, cada época executa $\\lceil N/B \\rceil$ passos. Na validação, ponderar a perda $\\mathcal{L}_k$ pelo tamanho real $n_k$ de cada lote devolve a média exata sobre todos os exemplos.',
          symbolGlossary: [
            {
              symbol: 'C',
              meaning: 'Total de classes na tarefa de classificação',
              intuition: 'Quantas categorias diferentes o modelo precisa distinguir, como 5 ou 10.',
            },
            {
              symbol: '\\mathcal{L}_0',
              meaning: 'Entropia cruzada esperada antes da primeira atualização',
              intuition: 'Referência rápida de sanidade: se fugir muito de $\\ln C$, procure um bug.',
            },
            {
              symbol: 'N, B',
              meaning: 'Número total de exemplos e tamanho do mini-batch (`batch_size`)',
              intuition: 'Determinam quantas atualizações de pesos ocorrem em uma época.',
            },
            {
              symbol: 'n_k, \\mathcal{L}_k',
              meaning: 'Quantidade de exemplos e perda média do $k$-ésimo lote de validação',
              intuition: 'Garantem a média exata mesmo quando o último lote vem incompleto.',
            },
          ],
          workedExample: {
            title: 'Conferindo lotes, perda inicial e early stopping',
            steps: [
              'Considere uma base balanceada com $C = 5$ classes, $N_{\\text{treino}} = 1000$ exemplos e `batch_size` $B = 64$.',
              'Contando os lotes por época: $N_{\\text{lotes}} = \\lceil 1000 / 64 \\rceil = 16$ atualizações, sendo $15$ lotes completos ($15 \\times 64 = 960$) e $1$ lote final com $1000 - 960 = 40$ exemplos.',
              'Na época 0, esperamos perda inicial perto de $\\ln C$: para $C = 5$ classes e pesos iniciais pequenos, isso dá $\\mathcal{L}_0 \\approx \\ln 5 \\approx 1{,}6094$.',
              'Suponha agora uma validação com $80$ exemplos dividida em dois lotes: lote 1 com $n_1 = 64$ exemplos e $\\mathcal{L}_1 = 0{,}50$; lote 2 com $n_2 = 16$ exemplos e $\\mathcal{L}_2 = 0{,}90$.',
              'Tirar a média simples dos lotes erra a conta: $(0{,}50 + 0{,}90)/2 = 0{,}7000$. A média ponderada correta é $\\bar{\\mathcal{L}}_{\\text{val}} = \\frac{64 \\times 0{,}50 + 16 \\times 0{,}90}{64 + 16} = \\frac{32{,}0 + 14{,}4}{80} = \\frac{46{,}4}{80} = 0{,}5800$.',
              'Com early stopping de `patience = 2` e perdas de validação $[1{,}10,\\ 0{,}65,\\ 0{,}58,\\ 0{,}60,\\ 0{,}63]$, salvamos o melhor checkpoint na época 3 ($0{,}58$). Nas épocas 4 e 5 não há melhora (contador $= 1$, depois $2 = \\text{patience}$), então o treino para na época 5 e restaura os pesos da época 3.',
            ],
            conclusion:
              'Essas quatro contas rápidas ($\\ln 5$, $16$ lotes, média ponderada $0{,}5800$ e paciência de $2$ épocas) bastam para conferir se o pipeline está medindo e parando o treino do jeito certo.',
          },
        },
        codeExample: {
          title: 'Treino completo em PyTorch com validação e checkpoints',
          language: 'python',
          runtime: 'local',
          description:
            'Script completo em PyTorch para rodar localmente ou no Google Colab (exige `torch`, que não roda no navegador). A saída abaixo é ilustrativa; o validador do curso confere a sintaxe do código.',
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
            myth: 'Para usar `nn.CrossEntropyLoss` no PyTorch, a última camada precisa terminar com `nn.Softmax(dim=1)`.',
            reality:
              'A `nn.CrossEntropyLoss` já combina `LogSoftmax` e `NLLLoss` sobre logits brutos. Colocar `Softmax` antes aplica a transformação duas vezes, achata os gradientes e atrapalha o aprendizado.',
          },
          {
            myth: 'Chamar `model.eval()` na validação já desliga o autograd e libera toda a memória do grafo.',
            reality:
              'O `model.eval()` muda só o modo de camadas como Dropout e BatchNorm, mas não desliga o autograd. Para evitar guardar ativações na memória durante a validação, é preciso usar também `with torch.no_grad():`.',
          },
          {
            myth: 'Salvar o modelo inteiro com `torch.save(model, "modelo.pt")` é sempre melhor do que usar `state_dict()`.',
            reality:
              'Gravar o objeto inteiro com `pickle` prende o arquivo aos caminhos e nomes das classes no seu projeto, e qualquer refatoração pode quebrar o carregamento. A recomendação do PyTorch é salvar `model.state_dict()` e recriar a arquitetura ao carregar.',
          },
        ],
        miniQuiz: [
          {
            question:
              'O que acontece se você esquecer `optimizer.zero_grad()` dentro do laço de treino do PyTorch?',
            options: [
              'Os gradientes zeram sozinhos depois de `optimizer.step()`, mas o laço fica mais lento.',
              'Os gradientes novos se somam aos dos lotes anteriores e distorcem a atualização.',
              'O PyTorch interrompe o programa com erro de sintaxe já no segundo lote do treino.',
              'A camada final deixa de atualizar pesos enquanto as camadas ocultas seguem mudando.',
            ],
            correctIndex: 1,
            explanation:
              'Por projeto, `loss.backward()` acumula derivadas com `+=` em `param.grad`, o que permite acumulação deliberada de gradientes. Sem `zero_grad()`, os gradientes de lotes antigos ficam se somando aos novos.',
          },
          {
            question:
              'Por que a validação precisa juntar `model.eval()` com `with torch.no_grad():`?',
            options: [
              'Porque `torch.no_grad()` desliga o Dropout e `model.eval()` libera o grafo na VRAM.',
              'Porque sem os dois o `DataLoader` embaralha sozinho os lotes de validação em cada época.',
              'Porque `model.eval()` zera a taxa de aprendizado e `torch.no_grad()` trava o disco.',
              'Porque `model.eval()` ajusta Dropout e BatchNorm e `torch.no_grad()` pausa o autograd.',
            ],
            correctIndex: 3,
            explanation:
              'Cada chamada faz um trabalho diferente: `model.eval()` coloca camadas estocásticas e estatísticas em modo de avaliação, enquanto `with torch.no_grad():` desativa o autograd e economiza memória e tempo.',
          },
          {
            question:
              'Você tenta fazer overfit em um único lote de 16 exemplos com 4 classes balanceadas, mas depois de 200 passos a perda continua parada em $1{,}39$. O que isso indica?',
            options: [
              'Faltam exemplos no conjunto inteiro e você precisa coletar mais dados antes de depurar.',
              'A rede sofreu overfitting forte e precisa de Dropout maior e mais weight decay.',
              'Existe um bug no treino, como perda trocada, rótulos errados ou passo mal ajustado.',
              'Um lote de 16 exemplos é pequeno demais para a perda cair abaixo de $\\ln 4$.',
            ],
            correctIndex: 2,
            explanation:
              'Como $\\ln 4 \\approx 1{,}386$, a rede nem saiu do chute aleatório em 16 exemplos. Antes de buscar mais dados ou aumentar a regularização, vale checar ativação final, `zero_grad`, rótulos e taxa de aprendizado.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um conjunto de treino tem $N = 750$ exemplos distribuídos igualmente em $C = 8$ classes e usa `DataLoader(..., batch_size=64, shuffle=True)`. (a) Quantas atualizações de pesos ocorrem por época e quantos exemplos sobram no último lote? (b) Perto de qual valor a `nn.CrossEntropyLoss` deve começar na primeira iteração?',
            hint: 'Divida $750$ por $64$ anotando o quociente e o resto, e calcule $\\ln(8)$.',
            solution:
              '(a) Como $11 \\times 64 = 704$ e $750 - 704 = 46$, ocorrem $\\lceil 750/64 \\rceil = 12$ atualizações por época: $11$ lotes cheios de $64$ exemplos e $1$ lote final com $46$ exemplos. (b) Para $C = 8$ classes com logits iniciais perto de zero, cada classe fica com probabilidade $\\approx 1/8$, gerando perda inicial esperada de $\\mathcal{L}_0 \\approx \\ln(8) = 3\\ln(2) \\approx 2{,}0794$.',
          },
          {
            prompt:
              'Encontre e corrija os 3 erros no trecho de PyTorch abaixo:\n```python\nclass Net(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.fc = nn.Linear(10, 4)\n    def forward(self, x):\n        return torch.softmax(self.fc(x), dim=1)\n\nmodel.train()\nfor xb, yb in train_loader:\n    loss = nn.CrossEntropyLoss()(model(xb), yb)\n    loss.backward()\n    optimizer.step()\n\nfor xb, yb in val_loader:\n    val_loss = nn.CrossEntropyLoss()(model(xb), yb)\n```',
            hint: 'Observe a ativação final junto com `CrossEntropyLoss`, a limpeza dos gradientes no treino e o modo da rede na validação.',
            solution:
              '1. Softmax aplicada duas vezes: tire `torch.softmax(..., dim=1)` do `forward` e devolva os logits brutos `self.fc(x)`, já que `nn.CrossEntropyLoss` aplica `log_softmax` por dentro. 2. Falta de `optimizer.zero_grad()`: chame `optimizer.zero_grad()` no começo de cada iteração do treino, antes de `loss.backward()`, para não somar gradientes de lotes antigos. 3. Validação sem `eval()` nem `no_grad()`: coloque `model.eval()` antes do laço de validação e envolva o bloco em `with torch.no_grad():` para ajustar Dropout/BatchNorm e evitar construir o grafo computacional.',
          },
          {
            prompt:
              'Um treino usa early stopping com `patience = 3` e melhora mínima `min_delta = 0.01` (só conta como melhora se `val_loss < best_val_loss - 0.01`). Com as perdas de validação das épocas 1 a 8 iguais a `[1.20, 0.85, 0.72, 0.715, 0.70, 0.705, 0.71, 0.72]`, em qual época o treino para e qual checkpoint é restaurado?',
            hint: 'Acompanhe `best_val_loss` e o contador `wait` época por época, observando que `0.715` não melhora `0.72` em pelo menos `0.01`.',
            solution:
              'Época 1: `best = 1.20`, `wait = 0`. Época 2: `0.85 < 1.19` $\\to$ `best = 0.85`, `wait = 0`. Época 3: `0.72 < 0.84` $\\to$ `best = 0.72`, `wait = 0`. Época 4: `0.715` não fica abaixo de `0.72 - 0.01 = 0.71` $\\to$ `wait = 1`. Época 5: `0.70 < 0.71` $\\to$ houve melhora, então salva o checkpoint da época 5, com `best = 0.70` e `wait = 0`. Época 6: `0.705` $\\to$ `wait = 1`. Época 7: `0.71` $\\to$ `wait = 2`. Época 8: `0.72` $\\to$ `wait = 3 = patience`. O treino para na época 8 e restaura o checkpoint da época 5 (`val_loss = 0.70`).',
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
    title: 'Redes profundas e visão computacional',
    subtitle:
      'Como treinar redes muito profundas e fazer modelos enxergarem, detectarem e segmentarem.',
    estimatedHours: '10–12 horas',
    difficulty: 'Intermediário',
    accent: 'amber',
    mathPrereq: 'Backpropagation, média, variância e produto interno entre vetores e matrizes.',
    learningGoals: [
      'Usar camadas de normalização (BatchNorm, LayerNorm e RMSNorm), conexões residuais e Inverted Dropout no treino de redes profundas.',
      'Calcular convolução 2D, dimensões de saída, contagem de parâmetros e campos receptivos em CNNs e ResNets.',
      'Explicar como o Vision Transformer transforma imagens em sequências de patches e como o CLIP alinha fotos e legendas com a perda InfoNCE.',
      'Aplicar transfer learning (congelar, descongelar e usar taxas diferenciais em ResNet e ViT) e data augmentation sem quebrar regras do domínio.',
      'Calcular IoU, NMS, mAP e Dice à mão e comparar detectores como YOLO e DETR e arquiteturas de segmentação como a U-Net.',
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
        title: 'Normalização, conexões residuais e dropout',
        tagline:
          'Use normalização, atalhos residuais e dropout para treinar redes com dezenas de camadas sem travar o gradiente.',
        durationMin: 45,
        intuition: {
          hook: 'Colocar mais camadas em uma rede deveria ajudar ou, no mínimo, empatar com uma rede menor. Em 2015, pesquisadores viram o contrário acontecer: uma rede convolucional de 56 camadas teve erro maior do que a de 20 até nos próprios dados de treino. Não era falta de capacidade nem overfitting, e sim uma dificuldade concreta de otimização, mesmo com BatchNorm. As conexões residuais resolveram esse problema; normalização e dropout completam a aula.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'BatchNorm normaliza ao longo do lote (boa em CNNs com lotes grandes), enquanto LayerNorm e RMSNorm normalizam cada exemplo ou token e funcionam em Transformers.',
            'RMSNorm dispensa o cálculo e a subtração da média da LayerNorm, mantendo a estabilidade com menos leituras de memória na GPU.',
            'Conexões residuais $\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x})$ colocam uma matriz identidade $I$ no Jacobiano e deixam o gradiente atravessar redes fundas sem desaparecer.',
            'No Inverted Dropout, a máscara e a divisão por $(1 - p)$ valem só no treino; na inferência (`model.eval()`), o dropout fica desligado.',
          ],
        },
        sections: [
          {
            title: 'Normalizar pelo lote ou por cada exemplo',
            body: `Mesmo começando com pesos bem calibrados, a distribuição das ativações dentro da rede muda a cada atualização, deixando a superfície de erro irregular e difícil de descer. Camadas de normalização ajustam a escala das ativações em cada etapa e suavizam a paisagem do gradiente. Para não engessar a rede, elas também trazem parâmetros aprendíveis de ganho ($\\boldsymbol{\\gamma}$) e deslocamento ($\\boldsymbol{\\beta}$).

O que separa as três variantes mais usadas é o eixo sobre o qual média e variância são calculadas.

A **BatchNorm (BN)** recebe um tensor de imagens $(B, C, H, W)$ e calcula $\\mu_c$ e $\\sigma_c^2$ ao longo de $(B, H, W)$ para cada canal $c$. Ela funciona muito bem em CNNs com lotes grandes, mas perde precisão quando o batch size é pequeno (como $B = 2$ em detecção ou com pouca VRAM), depende de médias móveis acumuladas (running mean e var) na inferência e se complica com textos de tamanhos diferentes.

A **LayerNorm (LN)** resolve esses limites em sequências $(B, T, D)$ normalizando cada token por conta própria ao longo das suas $D$ dimensões de atributos. Ela não depende do tamanho do lote e faz exatamente a mesma conta no treino e na inferência.

A **RMSNorm** (Root Mean Square Normalization), proposta por Zhang e Sennrich (2019), parte da descoberta de que o ganho da LayerNorm vem quase todo do reescalonamento da magnitude, e não da subtração da média. Ela remove $\\mu$ e $\\boldsymbol{\\beta}$:

$$\\operatorname{RMSNorm}(\\mathbf{x}) = \\frac{\\mathbf{x}}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^{d} x_i^2 + \\varepsilon}} \\odot \\boldsymbol{\\gamma}$$

Ao cortar uma passagem de leitura sobre a memória HBM da GPU, a RMSNorm ficou mais rápida e virou escolha padrão em LLMs como LLaMA, Mistral, Gemma, Qwen e DeepSeek.`,
            callout: {
              type: 'math',
              title: 'Como lembrar o eixo de cada normalização',
              content:
                'BatchNorm compara o mesmo canal entre várias amostras do lote. LayerNorm e RMSNorm comparam vários atributos dentro da mesma amostra ou do mesmo token, e por isso funcionam até com `batch_size = 1`.',
            },
          },
          {
            title: 'Conexões residuais e o problema da degradação',
            body: `No artigo da **ResNet** (He et al., 2016), os autores mostraram o chamado **problema da degradação**: ao empilhar mais camadas, até o erro de treino subia. Eles conferiram que os gradientes não estavam sumindo nem explodindo, pois a rede já tinha inicialização de He e BatchNorm. O gargalo era de otimização. Para uma rede mais funda ao menos empatar com uma rasa, bastaria às camadas extras aprenderem a função identidade $\\mathcal{H}(\\mathbf{x}) = \\mathbf{x}$, só que ajustar várias camadas não lineares com SGD para copiar a entrada sem alterá-la era surpreendentemente difícil.

A saída foi mudar a conta do bloco para aprender apenas o desvio em relação à entrada, chamado de **resíduo** $\\mathcal{F}(\\mathbf{x}) = \\mathcal{H}(\\mathbf{x}) - \\mathbf{x}$, somando a entrada original por um atalho (**conexão residual**):

$$\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x}; \\theta)$$

Se a identidade for a melhor resposta, basta ao otimizador empurrar os pesos de $\\mathcal{F}$ para perto de zero, o que é bem mais fácil do que reproduzir $\\mathbf{x}$ através de várias camadas não lineares. Além disso, o atalho aditivo abre um caminho direto para o gradiente na volta:

$$\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{x}} = \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}} \\left( I + \\frac{\\partial \\mathcal{F}(\\mathbf{x})}{\\partial \\mathbf{x}} \\right) = \\underbrace{\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}}}_{\\text{caminho direto}} + \\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}} \\frac{\\partial \\mathcal{F}(\\mathbf{x})}{\\partial \\mathbf{x}}$$

Mesmo quando as derivadas dentro de $\\mathcal{F}$ ficam pequenas, o termo identidade $I$ leva $\\frac{\\partial \\mathcal{L}}{\\partial \\mathbf{y}}$ direto até as camadas iniciais sem atenuar o sinal.

Nos Transformers atuais, o lugar da normalização em relação a esse atalho também pesa. O formato **Pre-Norm** ($\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\operatorname{Norm}(\\mathbf{x}))$) deixa o caminho principal limpo de normalizações e estabiliza redes com mais de cem camadas bem melhor do que o **Post-Norm** original ($\\operatorname{Norm}(\\mathbf{x} + \\mathcal{F}(\\mathbf{x}))$).`,
            callout: {
              type: 'tip',
              title: 'O residual stream nos modelos de linguagem',
              content:
                'Em interpretabilidade mecanicista, o caminho residual de um Transformer é tratado como uma trilha compartilhada (residual stream): cada camada de atenção ou MLP lê desse vetor e soma um ajuste novo, sem apagar o que já foi escrito antes.',
            },
          },
          {
            title: 'Dropout no treino e nos LLMs atuais',
            body: `Redes com muitos parâmetros decoram fácil o conjunto de treino (overfitting), criando parcerias frágeis entre neurônios específicos. Para quebrar essa dependência, o **Dropout** (Srivastava et al., 2014) sorteia em cada passo de treino uma máscara binária $\\mathbf{m} \\sim \\operatorname{Bernoulli}(1 - p)$ que zera uma fração $p$ das ativações (em geral $p \\in [0.1, 0.5]$).

Se você zerar parte dos neurônios no treino e ligar todos na inferência, a soma que chega à camada seguinte fica maior na inferência do que no treino. Para evitar corrigir isso na hora de servir o modelo, as bibliotecas adotam o **Inverted Dropout**. No treino, as ativações sobreviventes são divididas por $(1 - p)$, fazendo $\\tilde{\\mathbf{h}} = \\frac{\\mathbf{m} \\odot \\mathbf{h}}{1 - p}$, o que preserva a média esperada $\\mathbb{E}[\\tilde{\\mathbf{h}}] = \\mathbf{h}$. Na inferência, nada muda: $\\tilde{\\mathbf{h}} = \\mathbf{h}$, sem máscara nem reescala, com saída determinística.

Um jeito útil de enxergar o Dropout é como o treino aproximado de um conjunto de $2^n$ sub-redes que dividem os mesmos pesos. Um detalhe prático em modelos grandes: no pré-treino de LLMs sobre trilhões de tokens únicos (uma única época, sem repetir frases), o risco de decorar exemplos repetidos é baixo, então muitos modelos treinam com \`dropout = 0.0\` nessa fase e religam o Dropout apenas no fine-tuning em bases menores.`,
            callout: {
              type: 'warning',
              title: 'O erro mais comum ao colocar o modelo em produção',
              content:
                'Se você esquecer `model.eval()` na inferência, o Dropout continua desligando neurônios ao acaso (gerando saídas diferentes para a mesma entrada) e a BatchNorm usa médias barulhentas do lote de teste em vez das estatísticas acumuladas no treino.',
            },
          },
        ],
        mathDeepDive: {
          title: 'LayerNorm e RMSNorm em um vetor de ativações',
          formulaLatex:
            '\\operatorname{LayerNorm}(\\mathbf{x}) = \\frac{\\mathbf{x} - \\mu}{\\sqrt{\\sigma^2 + \\varepsilon}} \\odot \\boldsymbol{\\gamma} + \\boldsymbol{\\beta}, \\qquad \\operatorname{RMSNorm}(\\mathbf{x}) = \\frac{\\mathbf{x}}{\\sqrt{\\frac{1}{d}\\sum_{i=1}^{d} x_i^2 + \\varepsilon}} \\odot \\boldsymbol{\\gamma}',
          explanation:
            'A LayerNorm subtrai a média $\\mu = \\frac{1}{d}\\sum_i x_i$ e divide pelo desvio-padrão $\\sigma = \\sqrt{\\frac{1}{d}\\sum_i (x_i - \\mu)^2}$, levando o vetor para média $0$ e variância $1$ antes do ajuste afim $(\\boldsymbol{\\gamma}, \\boldsymbol{\\beta})$. A RMSNorm pula a média e divide direto pela raiz da média dos quadrados (RMS), deixando a norma RMS igual a $1$.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{x} \\in \\mathbb{R}^d',
              meaning: 'Vetor de ativações de um único exemplo ou token',
              intuition: 'Os $d$ números que descrevem aquele exemplo ou token na camada.',
            },
            {
              symbol: '\\mu, \\sigma^2',
              meaning: 'Média e variância calculadas nas $d$ dimensões do vetor',
              intuition: 'O centro e o espalhamento atuais das ativações daquele token.',
            },
            {
              symbol: '\\varepsilon',
              meaning: 'Constante muito pequena de estabilidade, como $10^{-5}$ ou $10^{-6}$',
              intuition: 'Evita divisão por zero quando todas as entradas do vetor são iguais.',
            },
            {
              symbol: '\\boldsymbol{\\gamma}, \\boldsymbol{\\beta} \\in \\mathbb{R}^d',
              meaning: 'Parâmetros treináveis de escala (scale) e deslocamento (shift)',
              intuition: 'Deixam a rede ajustar a amplitude certa de cada coordenada depois de normalizar.',
            },
          ],
          workedExample: {
            title: 'LayerNorm e RMSNorm passo a passo',
            steps: [
              'Tome $\\mathbf{x} = [2, 4, 6, 8]$ ($d = 4$), com $\\boldsymbol{\\gamma} = [1, 1, 1, 1]$, $\\boldsymbol{\\beta} = [0, 0, 0, 0]$ e $\\varepsilon = 0$ para facilitar a conferência.',
              'Na LayerNorm, achamos primeiro a média: $\\mu = \\frac{2 + 4 + 6 + 8}{4} = 5$. Subtraindo a média, temos $\\mathbf{x} - \\mu = [-3, -1, 1, 3]$.',
              'A variância fica $\\sigma^2 = \\frac{(-3)^2 + (-1)^2 + 1^2 + 3^2}{4} = \\frac{20}{4} = 5$, dando $\\sigma = \\sqrt{5} \\approx 2.2361$.',
              'Dividindo os desvios por $\\sigma$, obtemos $\\operatorname{LayerNorm}(\\mathbf{x}) = [-1.3416, -0.4472, 0.4472, 1.3416]$, com média $= 0$ e variância $= 1$.',
              'Na RMSNorm, tiramos direto a média dos quadrados: $\\frac{2^2 + 4^2 + 6^2 + 8^2}{4} = \\frac{4 + 16 + 36 + 64}{4} = \\frac{120}{4} = 30$, logo $\\operatorname{RMS} = \\sqrt{30} \\approx 5.4772$.',
              'Dividindo $\\mathbf{x}$ pela RMS, chegamos em $\\operatorname{RMSNorm}(\\mathbf{x}) = [0.3651, 0.7303, 1.0954, 1.4606]$, cuja média dos quadrados vale exatamente $1.0$.',
            ],
            conclusion:
              'A LayerNorm recentraliza o vetor em torno de $0$, enquanto a RMSNorm mantém o sinal original das coordenadas e ajusta só a magnitude, economizando uma redução na GPU.',
          },
        },
        codeExample: {
          title: 'Normalização, dropout e atalho residual em NumPy',
          language: 'python',
          description:
            'O script implementa LayerNorm, RMSNorm e Inverted Dropout em NumPy e compara a norma do gradiente ao atravessar 30 camadas lineares com e sem conexão residual.',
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
            myth: 'A BatchNorm funciona só porque elimina o chamado "Internal Covariate Shift".',
            reality:
              'Estudos posteriores (Santurkar et al., 2018) mostraram que o maior ganho prático da BatchNorm e da LayerNorm está em deixar a função de perda mais suave (Lipschitz), o que permite taxas de aprendizado maiores e convergência mais estável.',
          },
          {
            myth: 'Conexões residuais servem sobretudo para evitar overfitting.',
            reality:
              'No artigo da ResNet, a degradação aparecia já no erro de treino mesmo com inicialização de He e BatchNorm. O obstáculo era otimizar camadas não lineares para imitar a identidade; o atalho residual facilita essa otimização e ainda preserva o fluxo de gradiente em profundidade.',
          },
          {
            myth: 'Convém manter o Dropout ligado na validação para obter previsões mais seguras.',
            reality:
              'Na avaliação comum, o Dropout precisa ficar desligado (`model.eval()`) para usar a rede inteira de forma determinística. A exceção intencional é o MC Dropout, que roda várias passadas com ruído para estimar incerteza.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que Transformers e LLMs adotam LayerNorm ou RMSNorm no lugar da BatchNorm?',
            options: [
              'Normalizam cada token nas features, sem depender do lote nem do tamanho do texto.',
              'BatchNorm exige ativação sigmoid e não tem gradiente definido em blocos residuais.',
              'LayerNorm corta pela metade o tamanho dos embeddings antes da camada de atenção.',
              'BatchNorm só funciona em tabelas 2D e falha em sequências com mais de um eixo espacial.',
            ],
            correctIndex: 0,
            explanation:
              'Em linguagem, os lotes costumam ser menores na GPU e os textos variam de tamanho. Normalizar ao longo das $D$ dimensões torna cada token independente do resto do lote no treino e na inferência.',
          },
          {
            question:
              'Segundo o artigo original da ResNet, qual problema central motivou as conexões residuais $\\mathbf{y} = \\mathbf{x} + \\mathcal{F}(\\mathbf{x})$?',
            options: [
              'O overfitting causado pelo excesso de parâmetros nas últimas camadas lineares da CNN.',
              'A explosão numérica exclusiva da softmax quando o problema passa de mil categorias.',
              'A impossibilidade de aplicar BatchNorm em redes convolucionais com mais de vinte camadas.',
              'A degradação no treino: zerar um resíduo é mais fácil do que imitar a identidade.',
            ],
            correctIndex: 3,
            explanation:
              'Mesmo com BatchNorm e boa inicialização, redes mais profundas tinham erro de treino maior. Reformular o bloco para aprender o resíduo $\\mathcal{F}(\\mathbf{x})$ destravou a otimização e ainda colocou o termo identidade $I$ no gradiente.',
          },
          {
            question:
              'No Inverted Dropout com taxa de descarte $p = 0{,}25$, por qual fator as ativações que permanecem ligadas são multiplicadas no treino?',
            options: [
              'Por $0{,}75$, baixando a energia proporcionalmente à fração de neurônios ativos.',
              'Por $\\frac{1}{1 - 0{,}25} = \\frac{4}{3}$, mantendo o valor esperado.',
              'Por $0{,}25$, compensando diretamente a fração de neurônios desligados na máscara.',
              'Por $1{,}25$, somando a taxa de descarte a um para fixar a variância na inferência.',
            ],
            correctIndex: 1,
            explanation:
              'Como só $1 - p = 0{,}75$ das ativações seguem ligadas, dividir por $0{,}75$ (multiplicar por $4/3$) mantém o valor esperado igual ao da inferência sem Dropout.',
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
        title: 'Como funcionam as redes convolucionais',
        tagline:
          'Entenda como filtros deslizantes, campos receptivos, pooling e blocos ResNet leem imagens com poucos parâmetros.',
        durationMin: 45,
        intuition: {
          hook: 'Uma foto simples de $224 \\times 224$ pixels em cores RGB tem $150.528$ valores. Se você ligá-la diretamente a uma única camada densa de $1024$ neurônios, só essa primeira camada já gasta 154 milhões de parâmetros. Além disso, basta o gato andar cinco pixels para o lado e a camada densa enxerga a cena como um padrão desconhecido.',
          analogyTitle: 'Lupas pequenas correndo a foto inteira',
          analogyBody:
            'Em vez de criar pesos exclusivos para cada milímetro da foto, uma rede convolucional treina poucos filtros pequenos de $3 \\times 3$ pixels, como um para bordas verticais e outro para curvas. Cada filtro desliza pela imagem inteira, da esquerda para a direita e de cima para baixo, reutilizando os mesmos pesos em todas as posições. Se o gato aparecer no canto esquerdo ou no direito, o mesmo filtro dispara, usando milhares de vezes menos parâmetros.',
          keyTakeaways: [
            'Convoluções 2D aproveitam duas propriedades das imagens: padrões nascem de pixels vizinhos (localidade) e o mesmo filtro varre toda a foto (equivariância à translação).',
            'O tamanho espacial da saída segue $H_{\\text{out}} = \\lfloor (H + 2P - K)/S \\rfloor + 1$, com kernel $K$, padding $P$ e passo $S$.',
            'Empilhar duas convoluções $3 \\times 3$ alcança o mesmo campo receptivo de uma $5 \\times 5$ com menos pesos ($18 < 25$) e uma não linearidade extra.',
            'Blocos bottleneck da ResNet ($1 \\times 1 \\to 3 \\times 3 \\to 1 \\times 1$) reduzem canais antes da convolução espacial e tornam viáveis redes de 50 a 152 camadas.',
          ],
        },
        sections: [
          {
            title: 'Convolução 2D, padding, stride e pesos compartilhados',
            body: `Uma camada de **convolução 2D** recebe um tensor de entrada de formato $(C_{\\text{in}}, H, W)$ e desliza sobre ele $C_{\\text{out}}$ filtros pequenos (kernels) de tamanho $K \\times K \\times C_{\\text{in}}$. Em cada posição $(i, j)$, o filtro faz o produto interno com a janela local da imagem, soma todos os canais de entrada e adiciona um viés escalar $b$, produzindo um **mapa de características** (feature map).

Três números regulam o tamanho desse mapa de saída:
- Kernel ($K$): largura e altura da janela deslizante, quase sempre $3 \\times 3$ para padrões espaciais ou $1 \\times 1$ para combinar canais.
- Padding ($P$): moldura de zeros colocada na borda da imagem para ela não encolher a cada camada e para os pixels da borda participarem tanto quanto os do centro. Para manter o tamanho com $K=3, S=1$ (same padding), usamos $P=1$.
- Stride ($S$): tamanho do passo entre uma parada e outra do filtro. Usar $S=2$ reduz largura e altura pela metade, fazendo downsampling aprendível.

Duas fórmulas aparecem o tempo todo ao projetar uma rede convolucional (CNN):

$$H_{\\text{out}} = \\left\\lfloor \\frac{H + 2P - K}{S} \\right\\rfloor + 1, \\qquad \\text{Parâmetros} = C_{\\text{out}} \\cdot \\left(C_{\\text{in}} \\cdot K^2 + 1\\right)$$

Compare com a camada densa da abertura da aula: uma \`Conv2d(3, 64, kernel_size=3)\` sobre uma foto $224 \\times 224$ tem só $64 \\times (3 \\times 9 + 1) = 1.792$ parâmetros, cerca de 86.000 vezes menos do que o MLP equivalente.`,
            callout: {
              type: 'math',
              title: 'Equivariância e invariância à translação',
              content:
                'Uma convolução sozinha é equivariante à translação: se o objeto se move 10 pixels para a direita na foto, o pico de ativação no mapa de características também se move para a direita. A invariância (a classe "gato" continuar igual) surge quando combinamos convoluções com pooling, sobretudo Global Average Pooling no fim da rede.',
            },
          },
          {
            title: 'Campos receptivos, pooling e hierarquia visual',
            body: `Um filtro $3 \\times 3$ na primeira camada enxerga só nove pixels por vez. A rede passa a reconhecer rostos ou carros inteiros porque a região da imagem original que influencia um neurônio da camada $l$, chamada de **campo receptivo** (receptive field), cresce a cada camada empilhada.

Na camada 1 ($3 \\times 3$), cada ativação olha uma janela $3 \\times 3$ e detecta bordas e trocas de cor. Na camada 2 (outra $3 \\times 3$ sobre a anterior), cada neurônio combina entradas que já olhavam vizinhanças próprias e passa a enxergar $5 \\times 5$ pixels, formando cantos e curvas. Na camada 3 ($3 \\times 3$), a janela já chega a $7 \\times 7$ pixels.

Foi essa conta que guiou a arquitetura **VGG**: duas camadas $3 \\times 3$ empilhadas cobrem o mesmo campo receptivo de uma única $5 \\times 5$, mas gastam só $2 \\times 9 = 18$ pesos por canal em vez de $25$, além de colocar uma ReLU extra entre as duas etapas.

Para fazer o campo receptivo crescer mais rápido e reduzir o gasto computacional, CNNs intercalam convoluções com operações de downsampling. O **Max Pooling** ($2 \\times 2$, stride 2) guarda apenas o maior número de cada bloco $2 \\times 2$, cortando $75\\%$ da área espacial e preservando as respostas mais fortes. No final da rede, o **Global Average Pooling (GAP)** tira a média espacial de cada canal, passando de $(C, H', W') \\to (C,)$ e dispensando camadas densas gigantes que costumavam causar overfitting.`,
            callout: {
              type: 'fun',
              title: 'Semelhança com a via visual de primatas',
              content:
                'Quando visualizamos o que ativa filtros de CNNs treinadas no ImageNet, aparece uma progressão parecida com a via visual ventral de primatas (V1 $\\to$ V4 $\\to$ IT): filtros de bordas orientadas tipo Gabor no início, texturas e formas geométricas no meio e partes de objetos (olhos, rodas, focinhos) nas camadas profundas.',
            },
          },
          {
            title: 'Da ResNet ao ConvNeXt',
            body: `A evolução das CNNs mostra como reorganizar multiplicações de filtros traz grandes ganhos de velocidade sem perder acurácia.

A **ResNet-50** (He et al., 2016) popularizou o bloco **Bottleneck** ($1 \\times 1 \\to 3 \\times 3 \\to 1 \\times 1$). Pegue um tensor com $256$ canais. Rodar direto uma convolução $3 \\times 3$ de $256 \\to 256$ canais consome $589.824$ pesos (sem contar vieses). O bloco bottleneck usa primeiro uma convolução $1 \\times 1$ para comprimir para $64$ canais, aplica a $3 \\times 3$ barata em $64 \\to 64$ e usa outra $1 \\times 1$ para voltar a $256$. O total cai para $69.632$ pesos, $8{,}47\\times$ menos parâmetros e operações.

Famílias voltadas a celulares, como **MobileNet** e **EfficientNet**, foram além com **convoluções depthwise-separable**. Elas quebram o filtro em duas etapas: primeiro um filtro $3 \\times 3$ separado para cada canal (filtragem espacial), depois uma $1 \\times 1$ (pointwise) só para misturar os canais entre si.

Mais recentemente, o **ConvNeXt** (Liu et al., 2022) mostrou que CNNs continuam competitivas frente aos Vision Transformers. Pegando uma ResNet e atualizando o desenho com receitas de treino modernas, kernels depthwise $7 \\times 7$, LayerNorm no lugar de BatchNorm e GELU no lugar de ReLU, uma rede puramente convolucional empatou e até superou Transformers visuais em acurácia e velocidade.`,
            callout: {
              type: 'tip',
              title: 'Para que serve a convolução $1 \\times 1$',
              content:
                'Olhar um único pixel por vez parece inútil à primeira vista, mas a convolução $1 \\times 1$ combina linearmente todos os $C_{\\text{in}}$ canais naquele ponto. Ela equivale a uma camada linear compartilhada aplicada em cada posição $(i, j)$ do mapa; juntando duas $1 \\times 1$ com uma ativação no meio, você tem um MLP por pixel.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Convolução 2D e correlação cruzada em redes',
          formulaLatex:
            'Y[o, i, j] = b_o + \\sum_{c=0}^{C_{\\text{in}}-1} \\sum_{u=0}^{K-1} \\sum_{v=0}^{K-1} X[c, \\, i \\cdot S + u, \\, j \\cdot S + v] \\cdot W[o, c, u, v]',
          explanation:
            'Cada canal de saída $o$ desliza seu filtro tridimensional $W[o] \\in \\mathbb{R}^{C_{\\text{in}} \\times K \\times K}$ com passo $S$ sobre a entrada $X$ já acrescida de padding $P$. Como o filtro não é girado em $180^\\circ$, o nome matemático estrito da operação é correlação cruzada; porém, como os pesos $W$ são aprendidos no treino, a rede ajusta a orientação sozinha.',
          symbolGlossary: [
            {
              symbol: 'X[c, y, x]',
              meaning: 'Valor da entrada no canal $c$ e na coordenada $(y, x)$',
              intuition: 'Um pixel da imagem colorida ou uma ativação saída da camada anterior.',
            },
            {
              symbol: 'W[o, c, u, v]',
              meaning: 'Peso do filtro $o$ para o canal $c$ na posição $(u, v)$ do kernel',
              intuition: 'Um dos pesos da lupa treinável que busca um padrão visual específico.',
            },
            {
              symbol: 'K, S, P',
              meaning: 'Tamanho do kernel, passo (stride) e borda de zeros (padding)',
              intuition: 'Regulam o tamanho da lupa, o salto entre posições e a moldura da imagem.',
            },
            {
              symbol: 'Y[o, i, j]',
              meaning: 'Valor do mapa de saída no canal $o$ e na posição $(i, j)$',
              intuition: 'Mede quanto o padrão do filtro $o$ apareceu naquela região da foto.',
            },
          ],
          workedExample: {
            title: 'Detectando uma borda vertical com filtro 3 por 3',
            steps: [
              'Considere uma imagem $5 \\times 5$ em tons de cinza ($C_{\\text{in}} = 1$) que vale $0$ nas colunas $0$ e $1$ e $10$ nas colunas $2, 3, 4$. Use $P = 0$, $S = 1$, $b = 0$ e o filtro de Prewitt para borda vertical $W = \\begin{bmatrix} -1 & 0 & 1 \\\\ -1 & 0 & 1 \\\\ -1 & 0 & 1 \\end{bmatrix}$ (no filtro de Sobel, a linha do meio teria pesos $[-2, 0, 2]$).',
              'Calculando o tamanho da saída: $H_{\\text{out}} = W_{\\text{out}} = \\lfloor (5 + 0 - 3)/1 \\rfloor + 1 = 3$, então $Y \\in \\mathbb{R}^{3 \\times 3}$.',
              'Na posição $(0, 0)$ (colunas $0..2$, linha $[0, 0, 10]$), cada linha contribui $(-1)(0) + 0(0) + (+1)(10) = 10$; somando as três linhas, $Y[0, 0] = 30$, marcando a borda.',
              'Na posição $(0, 1)$ (colunas $1..3$, linha $[0, 10, 10]$), cada linha dá $(-1)(0) + 0(10) + (+1)(10) = 10$; somando as três linhas, $Y[0, 1] = 30$.',
              'Na posição $(0, 2)$ (colunas $2..4$, região uniforme $[10, 10, 10]$), cada linha dá $(-1)(10) + 0(10) + (+1)(10) = 0$; somando as três linhas, $Y[0, 2] = 0$, indicando área lisa.',
            ],
            conclusion:
              'Todas as linhas do mapa $3 \\times 3$ saem iguais a $[30, 30, 0]$: o filtro respondeu exatamente sobre a passagem escuro $\\to$ claro e zerou a região uniforme.',
          },
        },
        codeExample: {
          title: 'Convolução 2D, MaxPool e bloco bottleneck em NumPy',
          language: 'python',
          description:
            'Escrevemos `conv2d` e `max_pool2d` direto em NumPy, rodamos o filtro de Prewitt do exemplo resolvido, aplicamos ReLU e MaxPool e comparamos a contagem de parâmetros de uma Conv $3 \\times 3$ com o bloco bottleneck da ResNet.',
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
            myth: 'Colocar kernels grandes como $7 \\times 7$ ou $9 \\times 9$ em todas as camadas sempre melhora a CNN.',
            reality:
              'Filtros densos grandes aumentam o custo de forma quadrática em $K^2$ sem trazer ganho na mesma medida. Na prática, empilhamos $3 \\times 3$ (menos pesos e mais ativações) ou usamos filtros grandes só em modo depthwise, como no ConvNeXt.',
          },
          {
            myth: 'CNNs lidam sozinhas com rotações e mudanças de escala sem precisar ver exemplos assim no treino.',
            reality:
              'A convolução padrão só acompanha deslocamentos (translação horizontal e vertical). Se a foto girar $90^\\circ$ ou ampliar $3\\times$, a rede só acerta bem se vir variações desse tipo durante o treino (data augmentation).',
          },
          {
            myth: 'O campo receptivo efetivo de uma CNN coincide com o limite teórico calculado pelo tamanho dos kernels.',
            reality:
              'Luo et al. (2016) mostraram que o campo receptivo efetivo se concentra como uma gaussiana no centro e é bem menor do que o teórico. Isso motivou atalhos residuais, atenção global e kernels depthwise maiores.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual o tamanho espacial de saída de uma imagem $32 \\times 32$ após uma convolução com kernel $K = 5$, padding $P = 2$ e stride $S = 2$?',
            options: [
              '$14 \\times 14$, descontando a perda nas bordas causada pelo kernel $5 \\times 5$.',
              '$15 \\times 15$, pois a divisão inteira $(32 + 4 - 5)/2$ dá exatamente $15$.',
              '$16 \\times 16$, seguindo $\\lfloor (32 + 2 \\cdot 2 - 5)/2 \\rfloor + 1 = 16$.',
              '$17 \\times 17$, somando o padding dos dois lados antes de aplicar o passo $2$.',
            ],
            correctIndex: 2,
            explanation:
              'Pela fórmula de saída: $\\lfloor (32 + 2 \\cdot 2 - 5) / 2 \\rfloor + 1 = \\lfloor 31 / 2 \\rfloor + 1 = 15 + 1 = 16$, ou seja, um mapa $16 \\times 16$.',
          },
          {
            question:
              'Quantos parâmetros (com vieses) tem uma camada `Conv2d` com $C_{\\text{in}} = 16$, $C_{\\text{out}} = 32$ e kernel $3 \\times 3$?',
            options: [
              '$4.640$, vindo de $32 \\times (16 \\times 9 + 1)$ com os vieses.',
              '$4.608$, usando $32 \\times 16 \\times 9$ e deixando os vieses de fora.',
              '$4.624$, somando $32 \\times 16 \\times 9$ aos $16$ canais de entrada.',
              '$544$, somando as $32 \\times 16$ ligações entre canais e $32$ vieses.',
            ],
            correctIndex: 0,
            explanation:
              'Cada um dos $32$ filtros tem $16 \\times 3 \\times 3 = 144$ pesos e $1$ viés, dando $145$ parâmetros por filtro. Multiplicando: $32 \\times 145 = 4.640$ parâmetros.',
          },
          {
            question:
              'Por que a arquitetura VGG empilha duas convoluções $3 \\times 3$ em vez de usar uma única $5 \\times 5$?',
            options: [
              'Porque duas $3 \\times 3$ dispensam o uso de padding para manter o tamanho da foto.',
              'Porque filtros $5 \\times 5$ quebram a equivariância quando usados com Max Pooling.',
              'Porque duas $3 \\times 3$ dobram o campo para $9 \\times 9$ com o mesmo total de pesos.',
              'Cobrem o mesmo campo $5 \\times 5$ com menos pesos ($18 < 25$) e uma ReLU extra.',
            ],
            correctIndex: 3,
            explanation:
              'Duas camadas $3 \\times 3$ olham a mesma região $5 \\times 5$ na entrada, economizando $28\\%$ dos parâmetros e acrescentando uma ReLU intermediária que enriquece a função aprendida.',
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
        title: 'Vision Transformers e alinhamento com texto',
        tagline:
          'Entenda como o ViT lê fotos em forma de patches e como o CLIP aproxima imagens e legendas no mesmo espaço vetorial.',
        durationMin: 45,
        intuition: {
          hook: 'Corte uma foto em quadradinhos iguais e entregue essa fila de peças a um Transformer criado para ler texto, sem usar nenhuma convolução. Essa aposta do artigo "An Image is Worth 16x16 Words", em 2020, mostrou que a mesma arquitetura de linguagem também funciona para imagens. Poucos meses depois, o CLIP foi além e colocou fotos e frases no mesmo espaço vetorial, abrindo caminho para os modelos multimodais atuais.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'O ViT fatia uma imagem $H \\times W \\times C$ em $N = (H/P)(W/P)$ patches de tamanho $P \\times P$ e projeta cada um para dimensão $D$, operação equivalente a uma `Conv2d` com `kernel_size=P, stride=P`.',
            'Sem localidade embutida como nas CNNs, o ViT precisa de mais dados ou regularização mais forte para render bem, mas escala melhor em bases gigantes.',
            'Como a autoatenção custa $O(N^2)$ no número de patches, dobrar largura e altura quadruplica $N$ e multiplica o custo da atenção por $16\\times$.',
            'O CLIP treina dois encoders com a perda contrastiva simétrica InfoNCE em lotes grandes de pares imagem-texto, permitindo classificação zero-shot.',
          ],
        },
        sections: [
          {
            title: 'Autoatenção em imagens fatiadas em patches',
            body: `Antes de cortar fotos em pedaços, ajuda resumir em poucas linhas o mecanismo central dos Transformers: a **autoatenção** (self-attention), que veremos em detalhe na Semana 7. Em uma sequência de $N$ vetores (tokens), cada item cria três projeções: uma consulta (Query, o que procura), uma chave (Key, o que oferece) e um valor (Value, o conteúdo que carrega). Cada token compara sua consulta com as chaves de todos os $N$ tokens pelo produto escalar, transforma essas notas em pesos que somam $1$ via softmax e atualiza seu vetor como uma média ponderada dos valores. Assim, todo token troca informação com a sequência inteira logo na primeira camada, mas comparar todos com todos forma uma matriz $N \\times N$ de custo $O(N^2)$.

Fazer isso pixel por pixel em uma imagem $224 \\times 224$ daria $N = 50.176$ tokens e uma matriz $N \\times N$ com $2{,}5$ bilhões de posições por cabeça. A ideia de Dosovitskiy et al. (2020) no **Vision Transformer (ViT)** foi juntar pixels em quadrados sem sobreposição de tamanho $P \\times P$, chamados de **patches** (em geral $P = 16$ ou $P = 14$).

Veja as dimensões de uma foto $224 \\times 224 \\times 3$ com $P = 16$:
- A imagem vira $N = \\frac{224}{16} \\times \\frac{224}{16} = 14 \\times 14 = 196$ patches.
- Cada patch achatado tem $16 \\times 16 \\times 3 = 768$ números e passa por uma projeção linear $E \\in \\mathbb{R}^{(P^2 C) \\times D}$, virando um **patch embedding**.
- No início da fila pode entrar um token aprendível \`[CLS]\` (somando $197$ tokens) para concentrar um resumo da imagem inteira.
- Como a autoatenção sozinha é equivariante à permutação (trocar a ordem dos patches apenas troca a ordem das saídas, sem saber quem era vizinho na grade 2D), somamos um **embedding posicional** aprendível $\\mathbf{E}_{\\text{pos}} \\in \\mathbb{R}^{(N+1) \\times D}$ para marcar o lugar de cada pedaço.

Depois disso, os vetores passam por blocos Transformer comuns (LayerNorm, Multi-Head Self-Attention e MLP), exatamente como em um modelo de texto.`,
            callout: {
              type: 'math',
              title: 'Na prática, o corte de patches é uma convolução',
              content:
                'No código ninguém recorta patches em laços Python: dividir a foto em blocos $P \\times P$ e multiplicar pela matriz $E$ dá exatamente a mesma conta que uma única camada `Conv2d(in_channels=3, out_channels=D, kernel_size=P, stride=P)` seguida de um flatten espacial.',
            },
          },
          {
            title: 'Viés indutivo, escala e custo da resolução',
            body: `Nos primeiros testes em bases menores como CIFAR-10 ou mesmo no ImageNet-1k sem pré-treino externo, o ViT perdia para boas CNNs. A explicação está no **viés indutivo**, isto é, nas suposições embutidas na própria arquitetura antes de o treino começar.

CNNs já trazem localidade e equivariância à translação na estrutura das camadas, o que economiza exemplos quando o conjunto de dados é pequeno, mas pode virar um limite quando há bilhões de fotos. Já os ViTs têm viés indutivo mínimo e precisam descobrir pelos dados que patches vizinhos costumam se relacionar. Quando treinados em bases enormes (como JFT-300M, LAION e DataComp) ou com receitas fortes de augmentation e destilação (como no **DeiT**), os ViTs superam CNNs e aproveitam alcance global já na primeira camada.

O principal cuidado ao usar um ViT é a resolução da imagem. Se você dobra a foto de $224 \\times 224$ para $448 \\times 448$ mantendo $P = 16$, o número de patches salta de $196$ para $784$ ($4\\times$), e o custo quadrático $O(N^2)$ da autoatenção sobe $16\\times$. Para lidar com fotos grandes sem estourar memória, surgiram opções como o **Swin Transformer** (que limita a atenção a janelas locais deslocadas) e encoders de resolução dinâmica, como **Qwen2-VL** e **SigLIP 2 NaFlex**, que mantêm a proporção original da imagem com número variável de patches.`,
            callout: {
              type: 'warning',
              title: 'Cuidado com imagens de alta resolução',
              content:
                'Em leitura de documentos (OCR) ou busca por objetos minúsculos, encolher uma imagem $2000 \\times 2000$ para $224 \\times 224$ borra o texto até ficar ilegível. Modelos visão-linguagem recentes evitam isso usando resolução dinâmica (como Qwen2-VL) ou fatiando a imagem em vários pedaços (tiles) junto com uma miniatura geral.',
            },
          },
          {
            title: 'CLIP e classificação zero-shot',
            body: `Classificadores supervisionados do ImageNet ficam presos a uma lista fixa de 1.000 categorias. Em 2021, a OpenAI publicou o **CLIP** (Contrastive Language-Image Pre-training), treinado com 400 milhões de pares de imagem e legenda coletados da web, sem rótulos manuais tradicionais.

O modelo combina dois encoders separados:
1. Um encoder de imagem $f_I$ (em geral um ViT) que transforma cada foto em um vetor normalizado $\\mathbf{v}_i \\in \\mathbb{R}^D$, com $\\|\\mathbf{v}_i\\|_2 = 1$.
2. Um encoder de texto $f_T$ (um Transformer causal) que transforma cada legenda em um vetor normalizado $\\mathbf{t}_i \\in \\mathbb{R}^D$, com $\\|\\mathbf{t}_i\\|_2 = 1$.

Para cada mini-batch de $N$ pares corretos (no artigo original, $N = 32.768$), montamos a matriz $N \\times N$ de similaridades de cosseno $S_{ij} = \\mathbf{v}_i^\\top \\mathbf{t}_j$, dividida por uma temperatura aprendível $\\tau$. A perda simétrica **InfoNCE** aplica entropia cruzada nas linhas (dada a imagem $i$, acertar a legenda $i$ entre as $N$) e nas colunas (dada a legenda $i$, acertar a foto $i$). Isso aproxima os pares certos da diagonal e afasta os $N^2 - N$ pares trocados.

Essa organização habilita a **classificação zero-shot**. Para reconhecer uma categoria que nunca esteve em um conjunto fechado de treino, basta passar frases como \`"uma foto de um {classe}"\` pelo encoder de texto e escolher a classe com maior similaridade de cosseno em relação à imagem. Hoje, encoders visuais inspirados no CLIP e no **SigLIP** (que troca a softmax por perda sigmoide par a par) dão visão a modelos abertos como **LLaVA** e **PaliGemma**, enquanto geradores como o **Stable Diffusion v1** usam o codificador de texto do CLIP para transformar prompts em vetores de condicionamento.`,
            callout: {
              type: 'fun',
              title: 'Por que usar frases prontas no CLIP zero-shot',
              content:
                'Os autores do CLIP notaram que passar só a palavra `"cachorro"` errava mais do que usar frases completas como `"a photo of a dog, a type of pet"`, porque legendas na internet raramente são palavras soltas. Fazer a média dos embeddings de vários modelos de frase subiu a acurácia zero-shot no ImageNet em vários pontos percentuais.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Perda contrastiva simétrica do CLIP',
          formulaLatex:
            '\\mathcal{L}_i^{I \\to T} = -\\log \\frac{\\exp\\!\\left(\\mathbf{v}_i^\\top \\mathbf{t}_i / \\tau\\right)}{\\sum_{j=1}^{N} \\exp\\!\\left(\\mathbf{v}_i^\\top \\mathbf{t}_j / \\tau\\right)}, \\qquad \\mathcal{L}_{\\text{CLIP}} = \\frac{1}{2N}\\sum_{i=1}^{N}\\left(\\mathcal{L}_i^{I \\to T} + \\mathcal{L}_i^{T \\to I}\\right)',
          explanation:
            'Como os vetores são L2-normalizados ($\\|\\mathbf{v}_i\\|_2 = \\|\\mathbf{t}_j\\|_2 = 1$), o produto escalar $\\mathbf{v}_i^\\top \\mathbf{t}_j$ dá direto a similaridade de cosseno. Dividir pela temperatura $\\tau > 0$ regula o quanto a softmax concentra probabilidade no maior valor: um $\\tau$ menor destaca diferenças pequenas de cosseno e cobra mais dos negativos difíceis.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{v}_i, \\mathbf{t}_j',
              meaning: 'Vetores L2-normalizados da imagem $i$ e do texto $j$',
              intuition: 'Pontos sobre a mesma esfera unitária onde fotos e legendas se encontram.',
            },
            {
              symbol: '\\mathbf{v}_i^\\top \\mathbf{t}_j',
              meaning: 'Similaridade de cosseno entre a imagem $i$ e o texto $j$, em $[-1, 1]$',
              intuition: 'Mede se os dois apontam para o mesmo lado ($+1$) ou não têm relação ($0$).',
            },
            {
              symbol: '\\tau',
              meaning: 'Temperatura treinável definida como $\\tau = e^{-\\text{logit\\_scale}}$',
              intuition: 'Funciona como um controle de contraste sobre a confiança da softmax.',
            },
            {
              symbol: 'N',
              meaning: 'Quantidade de pares imagem-texto no mini-batch',
              intuition: 'Cada par verdadeiro disputa espaço contra $N - 1$ pares errados no lote.',
            },
          ],
          workedExample: {
            title: 'Perda InfoNCE do CLIP em um lote pequeno',
            steps: [
              'Considere $N = 2$ pares (1: gato, 2: carro) com matriz de cossenos $S = \\begin{bmatrix} 0.8 & 0.2 \\\\ 0.1 & 0.9 \\end{bmatrix}$ e temperatura $\\tau = 0.5$.',
              'Dividimos $S$ por $\\tau = 0.5$ (o mesmo que multiplicar por $2$) para achar os logits: $L = \\begin{bmatrix} 1.6 & 0.4 \\\\ 0.2 & 1.8 \\end{bmatrix}$.',
              'No sentido imagem $\\to$ texto (linhas): na linha 1, $p_{11} = \\frac{e^{1.6}}{e^{1.6} + e^{0.4}} = \\frac{1}{1 + e^{-1.2}} \\approx 0.7685 \\implies \\mathcal{L}_1^{I\\to T} = -\\ln(0.7685) \\approx 0.2633$. Na linha 2, $p_{22} = \\frac{1}{1 + e^{-1.6}} \\approx 0.8320 \\implies \\mathcal{L}_2^{I\\to T} = -\\ln(0.8320) \\approx 0.1839$.',
              'No sentido texto $\\to$ imagem (colunas): na coluna 1, $q_{11} = \\frac{e^{1.6}}{e^{1.6} + e^{0.2}} = \\frac{1}{1 + e^{-1.4}} \\approx 0.8022 \\implies \\mathcal{L}_1^{T\\to I} \\approx 0.2204$. Na coluna 2, $q_{22} = \\frac{e^{1.8}}{e^{0.4} + e^{1.8}} = \\frac{1}{1 + e^{-1.4}} \\approx 0.8022 \\implies \\mathcal{L}_2^{T\\to I} \\approx 0.2204$.',
              'Fazendo a média das duas direções: $\\mathcal{L}_{\\text{CLIP}} = \\frac{1}{2}\\left(\\frac{0.2633 + 0.1839}{2} + \\frac{0.2204 + 0.2204}{2}\\right) = \\frac{0.2236 + 0.2204}{2} \\approx 0.2220$.',
            ],
            conclusion:
              'Somar os dois sentidos obriga o modelo tanto a achar a legenda certa para cada foto quanto a achar a foto certa para cada legenda, fechando atalhos fáceis.',
          },
        },
        codeExample: {
          title: 'Patches do ViT, perda do CLIP e zero-shot em NumPy',
          language: 'python',
          description:
            'O script corta uma imagem em patches como no ViT, calcula a perda InfoNCE simétrica do CLIP e faz uma classificação zero-shot usando similaridade de cosseno.',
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
            myth: 'Vision Transformers vencem CNNs em qualquer cenário, mesmo com poucos milhares de fotos.',
            reality:
              'Sem pré-treino em grande escala ou forte data augmentation, ViTs decoram o treino bem mais rápido do que CNNs porque não trazem localidade embutida. Em bases pequenas treinadas do começo, CNNs (ou ViTs pré-treinados via fine-tuning) costumam se sair melhor.',
          },
          {
            myth: 'O CLIP consegue escrever legendas ou gerar imagens novas sozinho.',
            reality:
              'O CLIP é apenas um par de encoders voltado a medir alinhamento entre foto e texto. Para gerar imagens (como no Stable Diffusion) ou responder perguntas sobre fotos (como no LLaVA), seus vetores entram em modelos geradores separados.',
          },
          {
            myth: 'No treino do CLIP, o tamanho do lote quase não muda a qualidade das representações.',
            reality:
              'Na perda InfoNCE padrão, os pares negativos saem do próprio mini-batch. Lotes grandes (como 16k–32k) aumentam a chance de conter exemplos difíceis e melhoram bastante os embeddings, embora alternativas como o SigLIP reduzam essa exigência.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Uma foto $224 \\times 224 \\times 3$ entra em um ViT com patch $P = 16$ e token `[CLS]`. Quantos tokens formam a sequência final?',
            options: [
              '$196$ tokens, pois o `[CLS]` substitui o primeiro patch do canto superior esquerdo.',
              '$197$ tokens, somando $14 \\times 14 = 196$ patches visuais com $1$ token `[CLS]`.',
              '$589$ tokens, contando $196$ patches em cada canal RGB além do token `[CLS]`.',
              '$768$ tokens, porque cada bloco $16 \\times 16 \\times 3$ vira um token por pixel.',
            ],
            correctIndex: 1,
            explanation:
              'A imagem produz $(224/16) \\times (224/16) = 14 \\times 14 = 196$ patches visuais, cada um juntando os 3 canais RGB em $768$ valores, mais $1$ token `[CLS]`, somando $197$ tokens.',
          },
          {
            question:
              'Se você dobrar largura e altura de uma imagem mantendo o mesmo tamanho de patch $P$ em um ViT padrão, o que ocorre com o custo da matriz de autoatenção $N \\times N$?',
            options: [
              'Dobra ($2\\times$), acompanhando de forma linear o aumento na altura da imagem.',
              'Quadruplica ($4\\times$), na mesma proporção do crescimento da área em patches.',
              'Cresce $16\\times$, pois $N$ quadruplica e a atenção cresce como $N^2$.',
              'Fica igual, pois a projeção inicial sempre comprime qualquer foto em $196$ tokens.',
            ],
            correctIndex: 2,
            explanation:
              'Dobrar largura e altura multiplica a área e o total de patches $N$ por $4$. Como a autoatenção escala como $O(N^2)$, o custo cresce $4^2 = 16\\times$.',
          },
          {
            question:
              'Como o CLIP classifica categorias de imagens que nunca apareceram como rótulos fixos no treino (zero-shot)?',
            options: [
              'Codifica descrições das classes e escolhe a de maior cosseno com a imagem.',
              'Faz um fine-tuning rápido nos últimos blocos do ViT usando cada nome de classe.',
              'Gera imagens de referência para cada texto e compara os pixels pela distância L2.',
              'Roda um tokenizador BPE direto nos pixels para cruzar subpalavras com o dicionário.',
            ],
            correctIndex: 0,
            explanation:
              'Como fotos e textos habitam o mesmo espaço alinhado, qualquer lista de descrições codificadas funciona na hora como pesos de um classificador linear sobre o vetor da imagem.',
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
        title: 'Transfer learning e aumentação de imagens',
        tagline:
          'Adapte ResNets e ViTs pré-treinados para bases pequenas sem estragar os filtros aprendidos e varie as imagens de treino com segurança.',
        durationMin: 45,
        intuition: {
          hook: 'Uma clínica do SUS quer triar exames de pele, mas só reuniu oitocentas fotos rotuladas por dermatologistas. Treinar uma ResNet-50 ou um Vision Transformer a partir de pesos aleatórios nesse volume de dados faz a rede decorar as fotos e errar em pacientes novos. Reaproveitar uma rede já treinada em milhões de imagens e criar variações realistas no treino resolve esse limite.',
          analogyTitle: 'O fotógrafo que aprende espécies raras',
          analogyBody:
            'Se um fotógrafo experiente precisa identificar dez espécies raras de aves, ninguém volta a ensinar o que é borda, sombra ou textura de pena. Você primeiro apresenta o catálogo novo de nomes e depois afina o olhar dele para detalhes sutis das penas. Para que ele não decore apenas cinco fotos no mesmo ângulo, também mostra recortes e mudanças realistas de luz.',
          keyTakeaways: [
            'No transfer learning, você reaproveita pesos pré-treinados em uma base grande (como ImageNet) e troca apenas a cabeça classificadora para o novo conjunto de classes.',
            'Comece congelando o backbone (linear probing) para treinar a cabeça nova sem degradar os filtros; só depois descongele blocos com taxa de aprendizado menor.',
            'Em ResNets, atenção à BatchNorm em lotes pequenos; em ViTs, mudar a resolução pede interpolar os embeddings posicionais e usar AdamW com decaimento por camada.',
            'Data augmentation (recortes, cor, Mixup e CutMix) aumenta a variedade do treino, mas não deve rodar na validação nem quebrar simetrias do problema.',
          ],
        },
        sections: [
          {
            title: 'Por que reaproveitar redes pré-treinadas',
            body: `Yosinski et al. (2014) mostraram um comportamento útil das redes profundas de visão: as primeiras camadas aprendem detectores gerais, como bordas orientadas, contrastes de cor e texturas simples, que servem tanto para fotos de carros quanto para exames médicos ou imagens de satélite. Só as camadas finais se especializam nas classes exatas do treino original.

Por isso, em vez de partir de pesos aleatórios, pegamos uma rede já treinada (chamada de **backbone**, como uma \`ResNet-50\` ou um \`ViT-B/16\` treinados no ImageNet) e fazemos três ajustes iniciais:
1. Substituir a cabeça classificadora: trocamos a última camada linear (\`model.fc\` na ResNet ou \`model.heads.head\` no ViT) de $1.000$ saídas para o número de classes $C$ da nova tarefa.
2. Manter o mesmo pré-processamento: aplicamos a mesma média e o mesmo desvio-padrão por canal RGB usados no pré-treino (no ImageNet padrão, média \`[0.485, 0.456, 0.406]\` e desvio \`[0.229, 0.224, 0.225]\`). Entrar com pixels em outra escala desloca todas as ativações logo na entrada.
3. Decidir quanto adaptar: dependendo da quantidade de imagens e de quanto o novo domínio difere das fotos originais, mantemos o backbone congelado ou descongelamos parte dele.`,
            callout: {
              type: 'warning',
              title: 'Normalize com as estatísticas do pré-treino',
              content:
                'Um erro frequente em transfer learning é passar imagens em `[0, 255]` ou normalizadas com média `0.5` para um backbone treinado com as estatísticas do ImageNet. O código roda sem erro, mas a acurácia inicial cai porque os filtros da camada 1 recebem distribuições deslocadas.',
            },
          },
          {
            title: 'Congelar, descongelar e ajustar ResNet e ViT',
            body: `Na prática, costumamos encadear duas etapas de adaptação.

Na primeira etapa, chamada de **linear probing** (extração de atributos), congelamos todos os pesos do backbone com \`param.requires_grad = False\` e treinamos apenas a nova cabeça classificadora. Como essa cabeça nasce com pesos aleatórios, seus primeiros gradientes são grandes e desorientados. Manter o backbone travado impede que esses gradientes degradem filtros úteis. Com poucas centenas de imagens, essa fase sozinha costuma bater uma rede treinada a partir de pesos aleatórios.

Na segunda etapa, fazemos o **fine-tuning**. Depois que a cabeça estabilizou, descongelamos os blocos finais (ou a rede inteira) usando no backbone uma taxa de aprendizado de $5\\times$ a $20\\times$ menor do que na cabeça (taxas diferenciais). Em ViTs, é comum estender essa ideia com **layer-wise LR decay** (decaimento por camada), multiplicando a taxa por um fator $\\gamma \\in (0, 1)$ a cada bloco que recuamos rumo à entrada.

ResNet e ViT pedem cuidados diferentes nessa fase. Como a ResNet usa \`BatchNorm\`, lotes muito pequenos (como $B \\le 8$) deixam média e variância barulhentas; nesses casos, vale manter as camadas de BatchNorm em modo \`eval()\` durante o fine-tuning para preservar as estatísticas do pré-treino. Já o ViT usa \`LayerNorm\` (que não depende do tamanho do lote), funciona melhor com AdamW, warmup e decaimento cosseno, e aceita trocar a resolução da entrada (por exemplo, de $224 \\times 224$ para $384 \\times 384$) desde que você interpole os embeddings posicionais 2D para a nova grade de patches.`,
            callout: {
              type: 'tip',
              title: 'Quanto descongelar conforme o tamanho da base',
              content:
                'Com poucas centenas de fotos parecidas com o pré-treino $\\to$ congele o backbone e treine só a cabeça (ou descongele apenas o último estágio). Com milhares de fotos ou domínio muito diferente, como raio-X e microscopia $\\to$ aqueça a cabeça por algumas épocas e faça fine-tuning completo com taxa baixa no backbone.',
            },
          },
          {
            title: 'Data augmentation, Mixup e CutMix',
            body: `Para evitar que a rede decore um conjunto pequeno, criamos variações sintéticas das imagens de treino durante a leitura dos lotes, prática chamada de **data augmentation** (aumentação de dados). Ela ensina ao modelo quais alterações não mudam o rótulo do objeto.

As transformações mais comuns mexem na geometria ou na luz: recorte com redimensionamento (\`RandomResizedCrop\`), espelhamento horizontal (\`RandomHorizontalFlip\`), rotações leves e variações de brilho, contraste e saturação (\`ColorJitter\`). Políticas como o **RandAugment** sorteiam combinações dessas operações com intensidade controlada.

Duas técnicas misturam pares de imagens do próprio lote. No **Mixup** (Zhang et al., 2017), fazemos uma média ponderada tanto dos pixels quanto dos rótulos one-hot: $\\tilde{\\mathbf{x}} = \\lambda \\mathbf{x}_i + (1-\\lambda)\\mathbf{x}_j$ e $\\tilde{\\mathbf{y}} = \\lambda \\mathbf{y}_i + (1-\\lambda)\\mathbf{y}_j$, suavizando a fronteira entre classes e contendo excesso de confiança. No **CutMix** (Yun et al., 2019), recortamos um retângulo de uma foto e colamos sobre outra, misturando os rótulos na proporção exata da área colada, o que mantém texturas nítidas e treina o modelo para reconhecer objetos parcialmente cobertos.

Duas regras precisam ser respeitadas sempre. Primeiro, nunca aplique transformações aleatórias na validação nem no teste: use apenas redimensionamento e recorte central determinísticos. Segundo, respeite as invariâncias do problema: espelhar horizontalmente o dígito \`6\`, uma placa de seta \`←\` ou uma radiografia de tórax muda o sentido real da imagem.`,
            callout: {
              type: 'warning',
              title: 'Quando variar a imagem estraga o rótulo',
              content:
                'Se o diagnóstico de uma folha doente depende da cor amarelada, um `ColorJitter` forte confunde folha saudável com doente. Em leitura de texto (OCR), espelhamento horizontal destrói as letras. Sempre abra e olhe um lote de imagens transformadas antes de iniciar o treino.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Mixup e decaimento da taxa por camada',
          formulaLatex:
            '\\tilde{\\mathbf{x}} = \\lambda \\mathbf{x}_i + (1 - \\lambda)\\mathbf{x}_j, \\qquad \\tilde{\\mathbf{y}} = \\lambda \\mathbf{y}_i + (1 - \\lambda)\\mathbf{y}_j, \\qquad \\eta_d = \\eta_0 \\cdot \\gamma^d',
          explanation:
            'No Mixup, sorteamos $\\lambda \\sim \\operatorname{Beta}(\\alpha, \\alpha)$ em $[0, 1]$ para combinar linearmente duas imagens e seus rótulos, treinando com entropia cruzada suave $-\\sum_c \\tilde{y}_c \\ln p_c$. No layer-wise LR decay, a cabeça ($d = 0$) usa taxa $\\eta_0$ e cada bloco mais próximo da entrada ($d = 1, 2, \\dots$) tem a taxa multiplicada por $\\gamma \\in (0, 1)$, preservando os filtros iniciais.',
          symbolGlossary: [
            {
              symbol: '\\lambda \\in [0, 1]',
              meaning: 'Peso da mistura sorteado de uma distribuição $\\operatorname{Beta}(\\alpha, \\alpha)$',
              intuition: 'Controla quanto da primeira imagem e quanto da segunda entram no exemplo misturado.',
            },
            {
              symbol: '\\tilde{\\mathbf{x}}, \\tilde{\\mathbf{y}}',
              meaning: 'Imagem combinada e vetor de rótulo suave correspondente',
              intuition: 'Um exemplo intermediário que suaviza a transição entre as classes.',
            },
            {
              symbol: '\\eta_0, \\eta_d',
              meaning: 'Taxa de aprendizado na cabeça ($d=0$) e no estágio a distância $d$ da cabeça',
              intuition: 'Deixa a cabeça aprender rápido enquanto os pesos pré-treinados mudam devagar.',
            },
            {
              symbol: '\\gamma \\in (0, 1)',
              meaning: 'Fator de decaimento aplicado a cada bloco ou estágio',
              intuition: 'Quanto menor o $\\gamma$, mais protegidas ficam as camadas iniciais da rede.',
            },
          ],
          workedExample: {
            title: 'Mixup, perda suave e taxas diferenciais à mão',
            steps: [
              'Tome duas imagens de um problema de três classes: imagem $i$ da classe 0 ($\\mathbf{y}_i = [1, 0, 0]$) e imagem $j$ da classe 1 ($\\mathbf{y}_j = [0, 1, 0]$), com mistura $\\lambda = 0{,}7$.',
              'Se o pixel $(0,0)$ vale $200$ na imagem $i$ e $100$ na imagem $j$, o pixel misturado fica $\\tilde{x} = 0{,}7(200) + 0{,}3(100) = 140 + 30 = 170$.',
              'O rótulo suave correspondente é $\\tilde{\\mathbf{y}} = 0{,}7[1,0,0] + 0{,}3[0,1,0] = [0{,}7,\\ 0{,}3,\\ 0]$.',
              'Se o modelo prever probabilidades $\\mathbf{p} = [0{,}6,\\ 0{,}3,\\ 0{,}1]$, a entropia cruzada suave dá $\\mathcal{L} = -(0{,}7\\ln 0{,}6 + 0{,}3\\ln 0{,}3) \\approx -(0{,}7 \\times (-0{,}5108) + 0{,}3 \\times (-1{,}2040)) = 0{,}3576 + 0{,}3612 = 0{,}7188$.',
              'Para o fine-tuning com taxas diferenciais, fixe $\\eta_0 = 1{,}0 \\times 10^{-3}$ na cabeça e $\\gamma = 0{,}5$ por estágio: cabeça ($d=0$) usa $1{,}0 \\times 10^{-3}$; bloco superior ($d=1$) usa $5{,}0 \\times 10^{-4}$; bloco do meio ($d=2$) usa $2{,}5 \\times 10^{-4}$; camada inicial ($d=3$) usa $1{,}25 \\times 10^{-4}$.',
            ],
            conclusion:
              'O Mixup cobra probabilidades proporcionais à mistura em vez de confiança extrema de $99{,}9\\%$, e o decaimento $\\gamma^d$ concentra os passos maiores na cabeça enquanto preserva os filtros iniciais do backbone.',
          },
        },
        codeExample: {
          title: 'Transfer learning e Mixup na prática em NumPy',
          language: 'python',
          description:
            'Simulamos um backbone pré-treinado em um domínio fonte multitarefa (600 exemplos) levado para um domínio alvo pequeno (20 exemplos), comparando treino partindo de pesos aleatórios, backbone congelado e fine-tuning com taxas diferenciais, além de conferir a conta de Mixup.',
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
            myth: 'Rodar a mesma data augmentation aleatória na validação deixa a avaliação mais justa.',
            reality:
              'Transformações aleatórias na validação colocam ruído de sorteio em cada época e atrapalham comparações e o early stopping. Validação e teste pedem pré-processamento determinístico: redimensionar, recorte central e normalizar.',
          },
          {
            myth: 'No fine-tuning, vale descongelar a rede inteira na época 1 usando a mesma taxa alta da cabeça nova.',
            reality:
              'Como a cabeça nova nasce aleatória, seus primeiros gradientes são altos e sem direção; deixá-los correr pelo backbone com passo grande estraga filtros pré-treinados úteis. Aqueça a cabeça primeiro e use taxa menor no backbone.',
          },
          {
            myth: 'Qualquer transformação usada no ImageNet pode ser copiada para outro projeto de visão.',
            reality:
              'Cada tarefa tem suas próprias invariâncias: espelhar na horizontal quebra OCR, placas com setas e radiografias assimétricas, e alterar muito a cor estraga diagnósticos que dependem da tonalidade.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que vale treinar primeiro apenas a nova cabeça classificadora com o backbone congelado antes de descongelar a rede inteira?',
            options: [
              'O PyTorch impede atualizar camadas convolucionais e lineares no mesmo otimizador.',
              'Congelar o backbone dispensa normalizar as imagens com média e desvio do pré-treino.',
              'A cabeça nova reduz a resolução das imagens de entrada durante as primeiras épocas.',
              'Impede que gradientes ruidosos da cabeça aleatória estraguem filtros do backbone.',
            ],
            correctIndex: 3,
            explanation:
              'Na época 1, a cabeça nova ainda não conhece as classes alvo e produz gradientes desordenados. Aquecê-la antes de descongelar o backbone com taxa menor preserva o que já veio do pré-treino.',
          },
          {
            question:
              'Em um classificador de placas de trânsito com setas ("vire à esquerda" e "vire à direita"), qual transformação de data augmentation deve ser evitada?',
            options: [
              'Pequenas mudanças de brilho e contraste simulando dias nublados ou sol forte.',
              'Espelhamento horizontal (`RandomHorizontalFlip`), que troca o lado da seta.',
              'Pequenos deslocamentos de recorte que mantêm a placa inteira dentro do quadro.',
              'Leve desfoque na imagem simulando movimento da câmera ou chuva fina na pista.',
            ],
            correctIndex: 1,
            explanation:
              'O espelhamento horizontal vira uma placa de "vire à esquerda" em "vire à direita" mantendo o rótulo antigo, o que coloca exemplos errados no treino.',
          },
          {
            question:
              'Ao adaptar um Vision Transformer pré-treinado em $224 \\times 224$ para fotos de $384 \\times 384$ com o mesmo patch $P = 16$, o que precisa ser ajustado na arquitetura?',
            options: [
              'Interpolar os embeddings posicionais na grade 2D para o novo total de patches.',
              'Aumentar as matrizes de consulta, chave e valor na mesma proporção da área da foto.',
              'Trocar todas as camadas de LayerNorm por BatchNorm para aceitar sequências maiores.',
              'Dobrar o tamanho do patch $P$ para manter a entrada fixa em $197$ tokens no total.',
            ],
            correctIndex: 0,
            explanation:
              'A projeção de patches ($16 \\times 16$) e os blocos Transformer aceitam qualquer número de tokens $N$, mas a tabela fixa de embeddings posicionais ($14 \\times 14$) precisa ser interpolada para a nova grade ($24 \\times 24$).',
          },
        ],
        exercises: [
          {
            prompt:
              'Em um CutMix sobre duas fotos $224 \\times 224$, recortamos um quadrado $112 \\times 112$ da imagem $B$ (classe `[0, 1]`) e colamos sobre a imagem $A$ (classe `[1, 0]`). Qual deve ser o vetor de rótulo suave $\\tilde{\\mathbf{y}}$?',
            hint: 'Calcule a fração da área total ocupada pelo recorte: $\\frac{\\text{área do recorte}}{\\text{área total}}$.',
            solution:
              'A área total vale $224 \\times 224 = 50.176$ pixels e o recorte da imagem $B$ ocupa $112 \\times 112 = 12.544$ pixels. A fração trocada é $\\frac{112^2}{224^2} = \\left(\\frac{1}{2}\\right)^2 = 0{,}25$ ($25\\%$). Assim, $75\\%$ continua sendo de $A$ e $25\\%$ vem de $B$, dando $\\tilde{\\mathbf{y}} = [0{,}75,\\ 0{,}25]$.',
          },
          {
            prompt:
              'Você tem apenas $350$ fotos de peças metálicas com ou sem trinca e vai usar uma ResNet-50 pré-treinada no ImageNet com `batch_size = 4` por limite de VRAM. Indique (a) a estratégia de congelar e descongelar, (b) qual cuidado ter com a `BatchNorm` nesse lote pequeno e (c) duas augmentations seguras para esse caso.',
            hint: 'Considere o risco de overfitting com 350 fotos, o ruído nas médias de lote com $B = 4$ e quais transformações preservam uma trinca real.',
            solution:
              '(a) Comece congelando todo o backbone da ResNet-50 e treinando apenas a nova cabeça linear (`Linear(2048, 2)`) até estabilizar. Se a validação mostrar espaço para ganhar mais, descongele só o último estágio (`layer4`) com taxa de aprendizado $10\\times$ menor que a da cabeça. (b) Com `batch_size = 4`, as médias e variâncias por lote da `BatchNorm` ficam ruidosas; deixe as camadas de `BatchNorm` do backbone em `.eval()` (mantendo `running_mean` e `running_var` do pré-treino) ou, se estiver treinando a rede desde o começo, troque por GroupNorm (que normaliza grupos de canais dentro de cada foto, sem depender do lote). Acumular gradientes não resolve isso, porque a BatchNorm continua olhando só 4 imagens por passagem. (c) Espelhamentos horizontais ou verticais e rotações leves (uma trinca segue sendo trinca girada) junto com variações moderadas de luz e contraste simulando mudanças na fábrica.',
          },
          {
            prompt:
              'Um ViT de 4 blocos usa layer-wise LR decay com taxa base na cabeça $\\eta_0 = 2 \\times 10^{-4}$ e fator $\\gamma = 0{,}8$ por bloco. Calcule a taxa aplicada ao bloco mais profundo (bloco 4, $d=1$) e ao bloco mais perto da entrada (bloco 1, $d=4$).',
            hint: 'Use a fórmula $\\eta_d = \\eta_0 \\cdot \\gamma^d$.',
            solution:
              'No bloco 4 ($d = 1$): $\\eta_1 = 2 \\times 10^{-4} \\times 0{,}8^1 = 1{,}6 \\times 10^{-4}$. No bloco 1 ($d = 4$): como $0{,}8^4 = 0{,}4096$, temos $\\eta_4 = 2 \\times 10^{-4} \\times 0{,}4096 = 8{,}192 \\times 10^{-5} \\approx 8{,}19 \\times 10^{-5}$. Assim, as camadas iniciais recebem menos da metade do passo da cabeça.',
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
        title: 'Detecção de objetos e segmentação de imagens',
        tagline:
          'Localize objetos com caixas delimitadoras, pinte máscaras pixel a pixel e meça acertos usando IoU, mAP e Dice.',
        durationMin: 50,
        intuition: {
          hook: 'Saber que existe um pedestre em algum ponto da foto não ajuda um carro a decidir quando frear, nem ajuda um radiologista a medir o diâmetro exato de uma lesão. Nessas tarefas, o modelo precisa responder duas perguntas de uma vez: o que aparece na cena e em que região exata da imagem aquilo está.',
          analogyTitle: 'Etiqueta, moldura e livro de colorir',
          analogyBody:
            'Classificar é colar uma única etiqueta na foto inteira, como "tem cachorro". Detectar objetos é desenhar uma moldura retangular em volta de cada cachorro e de cada bicicleta, apagando molduras repetidas sobre o mesmo alvo. Na segmentação semântica, a foto vira um livro de colorir: todos os pixels de pessoa ficam azuis e os da calçada ficam cinza. Na segmentação de instâncias, cada pessoa recebe um tom próprio para separar quem é quem pixel a pixel.',
          keyTakeaways: [
            'O IoU (Intersection over Union) mede a sobreposição entre duas caixas ou máscaras de $0$ a $1$, e o NMS remove caixas duplicadas sobre o mesmo objeto.',
            'O mAP (mean Average Precision) resume a curva precisão-revocação entre classes e limiares de IoU, como AP@50 e COCO mAP@[.50:.95].',
            'O YOLO detecta em estágio único sobre grades (grade única $7 \\times 7$ em 2015 e grades multi-escala nas versões seguintes), enquanto o DETR usa casamento um-para-um (algoritmo húngaro) e dispensa NMS.',
            'A U-Net conecta encoder e decoder por skip connections para recuperar bordas finas e costuma usar a perda Dice quando o alvo ocupa poucos pixels.',
          ],
        },
        sections: [
          {
            title: 'Caixas delimitadoras, IoU e supressão de duplicatas',
            body: `Na detecção de objetos, cada previsão traz uma classe, um escore de confiança em $[0, 1]$ e um retângulo ao redor do alvo chamado de **caixa delimitadora** (bounding box), em geral dado pelos cantos superior esquerdo e inferior direito $(x_1, y_1, x_2, y_2)$.

Para medir quanto uma caixa prevista $A$ coincide com a caixa real $B$, dividimos a área em comum pela área total coberta pelas duas. Essa razão se chama **IoU** (Intersection over Union, ou Índice de Jaccard):

$$\\operatorname{IoU}(A, B) = \\frac{|A \\cap B|}{|A \\cup B|} = \\frac{|A \\cap B|}{|A| + |B| - |A \\cap B|}$$

Quando o IoU vale $0$, as caixas não se tocam; quando vale $1$, encaixam por completo.

Como detectores densos testam milhares de posições candidatas na cena, costumam gerar várias caixas parecidas em cima do mesmo objeto. Para filtrar essas duplicatas em cada classe, rodamos o **NMS** (Non-Maximum Suppression):
1. Descarte caixas com confiança abaixo de um limiar mínimo.
2. Ordene as caixas restantes da maior para a menor confiança.
3. Pegue a caixa do topo (maior confiança) e guarde na lista final.
4. Remova todas as outras caixas cujo $\\operatorname{IoU}$ com a caixa escolhida passe de um limiar, em geral $0{,}5$.
5. Repita até a lista acabar.`,
            callout: {
              type: 'warning',
              title: 'Quando o NMS apaga um objeto real',
              content:
                'Em cenas muito cheias, como duas pessoas andando coladas uma atrás da outra, o IoU entre dois objetos diferentes pode passar de $0{,}5$, levando o NMS comum a apagar a pessoa de trás. Variantes como o Soft-NMS reduzem a confiança aos poucos em vez de cortar de uma vez.',
            },
          },
          {
            title: 'Como medir detectores com precisão, revocação e mAP',
            body: `Uma mesma foto pode ter zero, um ou cinquenta objetos, então avaliar um detector pede regras claras de acerto. Primeiro escolhemos um limiar de sobreposição $\\tau$, como $\\tau = 0{,}50$.

Uma caixa prevista conta como **Verdadeiro Positivo (TP)** quando acerta a classe e consegue $\\operatorname{IoU} \\ge \\tau$ com um objeto real ainda livre. Se ficar abaixo de $\\tau$, errar a classe ou repetir uma detecção sobre um objeto já pareado, entra como **Falso Positivo (FP)**. Cada objeto real que passou sem detecção vira um **Falso Negativo (FN)**.

Ordenando todas as previsões de uma classe da maior para a menor confiança, calculamos a precisão ($\\frac{\\text{TP}}{\\text{TP} + \\text{FP}}$) e a revocação ($\\frac{\\text{TP}}{\\text{TP} + \\text{FN}}$) acumuladas, traçando a curva Precisão $\\times$ Revocação. A área sob essa curva (com a precisão envelopada de forma decrescente) é o **AP** (Average Precision) da classe; a média nas $C$ classes é o **mAP** (mean Average Precision).

No benchmark **Microsoft COCO** (Lin et al., 2014), duas métricas aparecem lado a lado. O **AP@50** ($\\tau = 0{,}50$) confere se o detector achou o objeto perto do lugar certo. Já o **mAP@[.50:.95]** tira a média do mAP em $10$ limiares ($0{,}50,\\ 0{,}55,\\ \\dots,\\ 0{,}95$), cobrando caixas bem rentes às bordas.`,
            callout: {
              type: 'math',
              title: 'Por que caixas duplicadas derrubam o mAP',
              content:
                'Cada objeto real casa com apenas uma detecção. Se o detector devolve duas caixas com IoU $0{,}90$ sobre o mesmo carro, a primeira conta como TP e a segunda entra como FP, derrubando a precisão na curva PR.',
            },
          },
          {
            title: 'Detectores em dois estágios, YOLO e DETR',
            body: `Os detectores de objetos seguiram três desenhos principais.

Os modelos em **dois estágios**, como a **Faster R-CNN**, separam o trabalho: uma rede propõe regiões candidatas (Region Proposal Network) e o segundo estágio recorta os mapas dessas áreas para classificar e refinar a caixa. Alcançam alta precisão, mas custam mais latência.

Os detectores de **estágio único**, representados pelo **YOLO** (You Only Look Once, Redmon et al., 2015), fazem tudo em uma única passada. O YOLO original dividia a foto em uma grade única $7 \\times 7$ para prever caixas e classes de uma vez; versões mais novas passaram a usar grades multi-escala com pirâmides de características (FPN, Feature Pyramid Network) para detectar tanto objetos pequenos quanto grandes. Essa rapidez tornou a família YOLO a referência prática em câmeras, robótica e inspeção industrial.

O **DETR** (Detection Transformer, Carion et al., 2020) trocou grades e caixas-âncora por predição direta de conjuntos. O mapa vindo do backbone entra em um Transformer Encoder–Decoder com $N$ consultas aprendíveis (object queries, por exemplo $N = 100$) que devolvem em paralelo $N$ pares \`(classe ou "sem objeto", caixa)\`. No treino, o **algoritmo húngaro** faz o casamento ótimo um-para-um entre previsões e objetos reais, ensinando o modelo a não gerar duplicatas e dispensando âncoras manuais e NMS.`,
            callout: {
              type: 'tip',
              title: 'Escolhendo entre YOLO e DETR',
              content:
                'Detectores de estágio único estilo YOLO costumam treinar rápido em bases menores e rodam bem em dispositivos de borda e celulares. Famílias derivadas do DETR (como RT-DETR e DINO) tiram o NMS do caminho e usam atenção para ler o contexto da cena inteira.',
            },
          },
          {
            title: 'Segmentação pixel a pixel com U-Net e perda Dice',
            body: `Quando um retângulo não basta, como para contornar células em microscopia, mapear áreas desmatadas em satélite ou recortar o fundo de um retrato, entramos na **segmentação**. Na segmentação semântica, o modelo atribui uma classe a cada pixel $(i, j)$. Na segmentação de instâncias (como na Mask R-CNN), além da classe, cada indivíduo ganha sua própria máscara separada.

A arquitetura mais conhecida nessa área é a **U-Net** (Ronneberger, Fischer e Brox, 2015), criada para imagens biomédicas. Seu formato em "U" equilibra contexto e detalhe fino em três partes:
1. O encoder (lado esquerdo) encolhe a resolução espacial com convoluções e downsampling para ampliar o campo receptivo e entender o que está na imagem.
2. O decoder (lado direito) aumenta a resolução passo a passo com upsampling até voltar ao tamanho original.
3. Skip connections concatenam os mapas de alta resolução do encoder diretamente no nível correspondente do decoder, trazendo de volta as bordas nítidas perdidas na descida.

Em exames médicos ou inspeção industrial, a região buscada muitas vezes ocupa menos de $2\\%$ dos pixels. Treinando só com entropia cruzada, uma rede que chuta "tudo fundo" já marca $98\\%$ de acurácia sem encontrar nada. Por isso combinamos entropia cruzada com a **Dice Loss** ($1 - \\operatorname{Dice}$), apoiada no **coeficiente Dice** (o equivalente ao F1-score sobre pixels positivos), que mede direto a sobreposição entre a máscara prevista e o gabarito.`,
            callout: {
              type: 'math',
              title: 'Relação direta entre IoU e Dice',
              content:
                'As duas medidas crescem juntas pela mesma relação algébrica: $\\operatorname{Dice} = \\frac{2\\,\\operatorname{IoU}}{1 + \\operatorname{IoU}}$ e $\\operatorname{IoU} = \\frac{\\operatorname{Dice}}{2 - \\operatorname{Dice}}$. Por isso $\\operatorname{Dice} \\ge \\operatorname{IoU}$ sempre, empatando só nos extremos $0$ e $1$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'IoU e coeficiente Dice em detecção e segmentação',
          formulaLatex:
            '\\operatorname{IoU}(A, B) = \\frac{|A \\cap B|}{|A| + |B| - |A \\cap B|}, \\qquad \\operatorname{Dice}(A, B) = \\frac{2\\,|A \\cap B|}{|A| + |B|} = \\frac{2\\,\\operatorname{IoU}}{1 + \\operatorname{IoU}}',
          explanation:
            'Tanto para retângulos de detecção quanto para máscaras binárias de pixels, o IoU divide a interseção pela união, enquanto o coeficiente Dice divide o dobro da interseção pela soma das duas áreas. Os dois penalizam falsos positivos e falsos negativos sem se deixar enganar pela quantidade de pixels de fundo.',
          symbolGlossary: [
            {
              symbol: 'A, B',
              meaning: 'Região prevista e região real (caixas delimitadoras ou máscaras de pixels)',
              intuition: 'O contorno marcado pelo modelo comparado ao gabarito anotado.',
            },
            {
              symbol: '|A \\cap B|',
              meaning: 'Área ou contagem de pixels em comum entre $A$ e $B$',
              intuition: 'A região onde a previsão realmente acertou o objeto (TP).',
            },
            {
              symbol: '|A \\cup B|',
              meaning: 'Área total coberta por $A$ ou por $B$, igual a $|A| + |B| - |A \\cap B|$',
              intuition: 'Toda a região ocupada pela previsão e pelo alvo juntos (TP + FP + FN).',
            },
            {
              symbol: '\\operatorname{Dice}(A, B)',
              meaning: 'Média harmônica entre precisão e revocação sobre a classe positiva (F1)',
              intuition: 'Medida de sobreposição que ignora o volume vazio do fundo.',
            },
          ],
          workedExample: {
            title: 'Calculando IoU, Dice e NMS à mão',
            steps: [
              'Considere a caixa real $G = (0, 0, 10, 10)$, com largura $10$, altura $10$ e área $|G| = 100$.',
              'O detector prevê $A = (2, 2, 12, 10)$ com confiança $0{,}90$: largura $12 - 2 = 10$, altura $10 - 2 = 8$ e área $|A| = 80$.',
              'Achando a interseção $A \\cap G$: $x_{\\text{esq}} = \\max(0, 2) = 2$, $y_{\\text{topo}} = \\max(0, 2) = 2$, $x_{\\text{dir}} = \\min(10, 12) = 10$, $y_{\\text{base}} = \\min(10, 10) = 10$. Logo largura $= 10 - 2 = 8$, altura $= 10 - 2 = 8$ e $|A \\cap G| = 64$.',
              'A união vale $|A \\cup G| = 80 + 100 - 64 = 116$, dando $\\operatorname{IoU}(A, G) = \\frac{64}{116} = \\frac{16}{29} \\approx 0{,}5517$. Como $0{,}5517 \\ge 0{,}50$, a caixa $A$ conta como Verdadeiro Positivo em AP@50.',
              'O Dice fica $\\operatorname{Dice}(A, G) = \\frac{2 \\times 64}{80 + 100} = \\frac{128}{180} = \\frac{32}{45} \\approx 0{,}7111$, batendo com $\\frac{2 \\cdot 0{,}5517}{1 + 0{,}5517} \\approx 0{,}7111$.',
              'Suponha uma segunda caixa $B = (3, 2, 12, 10)$ com confiança $0{,}75$ (área $9 \\times 8 = 72$). Como $B$ cabe inteira dentro de $A$, temos $|A \\cap B| = 72$ e $|A \\cup B| = 80 + 72 - 72 = 80$, logo $\\operatorname{IoU}(A, B) = \\frac{72}{80} = 0{,}90$. Com limiar NMS $= 0{,}50$, $B$ é descartada porque $0{,}90 > 0{,}50$.',
            ],
            conclusion:
              'A caixa $A$ vence o NMS sobre a duplicata $B$ ($\\operatorname{IoU} = 0{,}90$) e entra como acerto em AP@50 contra o gabarito $G$ ($\\operatorname{IoU} = 0{,}5517$, $\\operatorname{Dice} = 0{,}7111$).',
          },
        },
        codeExample: {
          title: 'IoU, NMS, AP@50 e Dice em NumPy',
          language: 'python',
          description:
            'Escrevemos `box_iou`, `nms`, o cálculo de AP@50 em uma cena com duplicata e falso positivo, e comparamos acurácia por pixel com o coeficiente Dice em uma máscara médica desbalanceada.',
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
            myth: 'Uma rede de segmentação médica com 98% de acurácia por pixel está quase perfeita.',
            reality:
              'Se o órgão ou tumor ocupa só $2\\%$ da foto, prever $100\\%$ de fundo já dá $98\\%$ de acurácia com Dice = 0, sem marcar um pixel sequer do alvo. Em segmentação, meça sempre Dice e IoU por classe (e o mIoU, média do IoU entre as classes).',
          },
          {
            myth: 'Devolver duas caixas com confiança alta sobre o mesmo objeto ajuda a subir o mAP.',
            reality:
              'Nos protocolos Pascal VOC e COCO, cada objeto real casa com só uma caixa. A segunda caixa sobre o mesmo objeto entra como Falso Positivo, derruba a precisão e reduz o mAP.',
          },
          {
            myth: 'AP@50 e COCO mAP@[.50:.95] medem a mesma coisa com uma pequena troca de escala.',
            reality:
              'Um modelo pode ir bem em AP@50 com caixas folgadas e cair muito em mAP@[.50:.95], que exige alinhamento preciso até IoU $= 0{,}95$. Confira sempre qual variante está na tabela antes de comparar modelos.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Duas caixas têm área $40$ e área $60$, com área de interseção igual a $20$. Quanto vale o IoU entre elas?',
            options: [
              '$0{,}20$, dividindo a interseção pela soma das áreas ($20 / 100$).',
              '$0{,}40$, dividindo o dobro da interseção pela soma ($40 / 100$).',
              '$0{,}25$, dividindo a interseção pela união ($20 / 80$).',
              '$0{,}50$, dividindo a interseção pela menor das caixas ($20 / 40$).',
            ],
            correctIndex: 2,
            explanation:
              'A união mede $|A| + |B| - |A \\cap B| = 40 + 60 - 20 = 80$, então $\\operatorname{IoU} = 20 / 80 = 0{,}25$. O valor $0{,}40$ seria o coeficiente Dice, não o IoU.',
          },
          {
            question:
              'Como o DETR consegue dispensar a etapa final de NMS usada em detectores clássicos?',
            options: [
              'Divide a imagem em uma grade $7 \\times 7$ onde cada célula prevê no máximo um item.',
              'Faz segmentação semântica primeiro e converte cada mancha colorida em uma caixa.',
              'Treina um classificador auxiliar apenas para apagar caixas repetidas no final.',
              'Usa object queries com casamento um-para-um via algoritmo húngaro no treino.',
            ],
            correctIndex: 3,
            explanation:
              'O casamento bipartido pelo algoritmo húngaro liga cada objeto real a exatamente uma object query e ensina as outras a prever "sem objeto", eliminando duplicatas direto no treino.',
          },
          {
            question:
              'Qual é a função principal das skip connections entre o encoder e o decoder na U-Net?',
            options: [
              'Trocar a perda Dice pela entropia cruzada binária sem perder qualidade em alvos raros.',
              'Trazer mapas de alta resolução do encoder ao decoder para recuperar bordas finas.',
              'Cortar os canais pela metade para eliminar as camadas de upsampling no decoder.',
              'Forçar todas as máscaras de saída a saírem como caixas retangulares de detecção.',
            ],
            correctIndex: 1,
            explanation:
              'O downsampling do encoder amplia o contexto, mas borra a posição exata das bordas. Concatenar os mapas rasos de alta resolução direto no decoder devolve nitidez aos contornos.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule à mão o IoU e o coeficiente Dice entre a caixa real $G = (10, 10, 30, 30)$ e a caixa prevista $P = (20, 10, 40, 30)$. Essa previsão contaria como Verdadeiro Positivo em AP@50?',
            hint: 'Calcule primeiro largura, altura e área de $G$, de $P$ e do retângulo de interseção $G \\cap P$.',
            solution:
              'As dimensões de $G$ são $20 \\times 20 \\implies |G| = 400$, e as de $P$ são $20 \\times 20 \\implies |P| = 400$. Na interseção $G \\cap P$, temos $x \\in [20, 30]$ (largura $10$) e $y \\in [10, 30]$ (altura $20$), logo $|G \\cap P| = 200$. A união vale $400 + 400 - 200 = 600$. Assim, $\\operatorname{IoU} = \\frac{200}{600} = \\frac{1}{3} \\approx 0{,}3333$ e $\\operatorname{Dice} = \\frac{2 \\times 200}{400 + 400} = \\frac{400}{800} = 0{,}5000$. Como $\\operatorname{IoU} \\approx 0{,}3333 < 0{,}50$, ela não conta como Verdadeiro Positivo em AP@50 (entra como Falso Positivo).',
          },
          {
            prompt:
              'Um detector emitiu 3 caixas da classe `"carro"` com confianças $s_1 = 0{,}92$, $s_2 = 0{,}81$ e $s_3 = 0{,}74$. Os IoUs entre pares são $\\operatorname{IoU}(1, 2) = 0{,}68$, $\\operatorname{IoU}(1, 3) = 0{,}12$ e $\\operatorname{IoU}(2, 3) = 0{,}55$. Quais caixas sobram após o NMS com limiar $0{,}50$?',
            hint: 'Simule o algoritmo passo a passo da maior para a menor confiança: uma caixa já descartada não elimina mais nenhuma outra.',
            solution:
              '1. Ordenamos por confiança: $[1\\ (0{,}92),\\ 2\\ (0{,}81),\\ 3\\ (0{,}74)]$. 2. Mantemos a caixa $1$ (maior confiança) e comparamos com o resto: $\\operatorname{IoU}(1, 2) = 0{,}68 > 0{,}50 \\implies$ a caixa 2 é removida; $\\operatorname{IoU}(1, 3) = 0{,}12 \\le 0{,}50 \\implies$ a caixa 3 segue na lista. 3. Só sobra a caixa $3$, que entra na lista final (note que $\\operatorname{IoU}(2, 3) = 0{,}55$ nem chega a ser testado porque a caixa 2 já saiu). Sobrevivem as caixas 1 e 3.',
          },
          {
            prompt:
              'Em uma imagem $100 \\times 100$ ($10.000$ pixels), uma lesão real tem $100$ pixels positivos. O modelo marca $80$ pixels positivos, sendo $60$ realmente dentro da lesão (TP $= 60$). Calcule (a) a acurácia por pixel, (b) o coeficiente Dice e (c) o IoU da classe lesão.',
            hint: 'Ache primeiro FP $= 80 - 60$, FN $= 100 - 60$ e TN $= 10.000 - \\text{TP} - \\text{FP} - \\text{FN}$.',
            solution:
              'Temos $\\text{TP} = 60$, $\\text{FP} = 80 - 60 = 20$, $\\text{FN} = 100 - 60 = 40$ e $\\text{TN} = 10.000 - 60 - 20 - 40 = 9.880$. (a) Acurácia por pixel: $\\frac{60 + 9.880}{10.000} = 99{,}40\\%$. (b) $\\operatorname{Dice} = \\frac{2 \\times 60}{80 + 100} = \\frac{120}{180} = \\frac{2}{3} \\approx 0{,}6667$. (c) $\\operatorname{IoU} = \\frac{60}{60 + 20 + 40} = \\frac{60}{120} = 0{,}5000$. Repare como a acurácia ($99{,}4\\%$) esconde uma sobreposição real bem menor ($\\text{IoU} = 0{,}50$).',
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
    title: 'Linguagem, embeddings e tokenização',
    subtitle:
      'Como texto vira vetores, como redes leem sequências e como tokenizadores cortam palavras.',
    estimatedHours: '8–10 horas',
    difficulty: 'Intermediário',
    accent: 'rose',
    mathPrereq: 'Produto escalar, softmax, entropia cruzada e regra da cadeia.',
    learningGoals: [
      'Explicar como embeddings densos e o Word2Vec (Skip-Gram com Negative Sampling) organizam palavras em um espaço vetorial.',
      'Diagnosticar o desaparecimento e a explosão de gradientes em redes recorrentes e entender como LSTMs e a atenção de Bahdanau superaram o gargalo do Seq2Seq.',
      'Implementar o algoritmo BPE em Python e compará-lo a WordPiece e SentencePiece (BPE e Unigram).',
      'Explicar erros comuns de LLMs em contagem de letras, aritmética e custo em português a partir de como o texto é tokenizado.',
      'Calcular TF-IDF à mão, montar pipelines de classificação de texto sem vazamento no scikit-learn e decidir entre TF-IDF e embeddings densos.',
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
        title: 'Como palavras viram vetores com Word2Vec',
        tagline:
          'Transforme palavras em vetores densos onde distância indica sentido parecido e direções capturam relações semânticas.',
        durationMin: 45,
        intuition: {
          hook: 'Um computador não sabe o que significa "gato" nem consegue notar que ele se parece mais com "cachorro" do que com "trator". Para qualquer modelo de linguagem funcionar, texto precisa virar números sem apagar as relações de sentido. O salto do processamento de linguagem veio quando cada palavra deixou de ser um código isolado e ganhou uma coordenada contínua em um mapa de significados.',
          analogyTitle: 'Um mapa de livros organizados por assunto',
          analogyBody:
            'No esquema antigo (one-hot), cada palavra ficava isolada em um corredor próprio da biblioteca, deixando "cachorro" tão distante de "gato" quanto de "paralelepípedo". Em um embedding denso, todos os termos convivem no mesmo mapa contínuo, agrupados pelo assunto. Nesse mapa, direções também carregam sentido: andar alguns passos para um lado troca masculino por feminino, e andar em outra direção leva de um país à sua capital.',
          keyTakeaways: [
            'Vetores one-hot são esparsos, grandes ($|V| \\sim 100\\text{k}$) e ortogonais entre si, sem guardar nenhuma noção de semelhança entre palavras.',
            'Apoiado na hipótese distribucional, o Word2Vec aprende embeddings densos treinando uma rede simples para prever palavras vizinhas no texto.',
            'O Negative Sampling (SGNS) troca uma softmax cara sobre $|V|$ palavras por $1 + K$ classificações binárias com sigmoid, acelerando muito o treino.',
            'Embeddings estáticos como Word2Vec e GloVe atribuem um único vetor por palavra e falham com polissemia (como `"banco"` de sentar e `"banco"` financeiro), motivando modelos contextuais.',
          ],
        },
        sections: [
          {
            title: 'Dos vetores one-hot à hipótese distribucional',
            body: `Com um vocabulário $V$ de $50.000$ palavras, o jeito mais direto de codificar cada termo é criar um vetor de $50.000$ posições com $1$ na vaga daquela palavra e $49.999$ zeros. Chamamos isso de representação **one-hot**.

Esse formato esbarra em um limite severo: o produto interno entre quaisquer duas palavras diferentes dá sempre zero, $\\mathbf{e}_{\\text{gato}}^\\top \\mathbf{e}_{\\text{cachorro}} = \\mathbf{e}_{\\text{gato}}^\\top \\mathbf{e}_{\\text{trator}} = 0$. Resumos de documentos por contagem de palavras (**Bag-of-Words**, BoW) ou ponderando raridade (**TF-IDF**, que dá menos peso a termos comuns como \`"de"\` e \`"o"\`) ainda ajudam em buscas clássicas, mas ignoram a ordem da frase e tratam \`"carro"\` e \`"automóvel"\` como coisas sem ligação.

A mudança veio de uma ideia da linguística chamada **hipótese distribucional**, resumida por J. R. Firth em 1957: *"Conhecerás uma palavra pela companhia que ela guarda"*. Se \`"café"\` e \`"chá"\` aparecem com frequência perto de \`"xícara"\`, \`"quente"\`, \`"beber"\` e \`"açúcar"\`, então os vetores densos dessas palavras em $\\mathbb{R}^d$ (tipicamente com $d \\approx 100\\text{–}300$) devem morar próximos.`,
            callout: {
              type: 'fun',
              title: 'Por que nn.Embedding não multiplica matrizes',
              content:
                'Multiplicar um vetor one-hot $\\mathbf{e}_i$ por uma matriz de embeddings $E \\in \\mathbb{R}^{|V| \\times d}$ devolve apenas a $i$-ésima linha de $E$. Por isso a camada `nn.Embedding` do PyTorch não executa multiplicação de matrizes: ela simplesmente busca a linha $i$ direto na tabela em tempo $O(1)$.',
            },
          },
          {
            title: 'Word2Vec, Skip-Gram e Negative Sampling',
            body: `Em 2013, Tomas Mikolov e colegas no Google apresentaram o **Word2Vec**, uma rede rasa treinada de forma autossupervisionada em bilhões de palavras usando apenas a vizinhança no texto. Ele tem duas variantes: o **CBOW** (Continuous Bag-of-Words) prevê a palavra central $w_c$ olhando as vizinhas ao redor, e o **Skip-Gram** faz o oposto, usando a palavra central $w_c$ para prever cada palavra vizinha $w_o$ dentro de uma janela de raio $m$ (por exemplo, duas palavras antes e duas depois).

Na versão original do Skip-Gram, a probabilidade passa por uma softmax sobre o vocabulário inteiro:

$$P(w_o \\mid w_c) = \\frac{\\exp(\\mathbf{u}_o^\\top \\mathbf{v}_c)}{\\sum_{w=1}^{|V|} \\exp(\\mathbf{u}_w^\\top \\mathbf{v}_c)}$$

O denominador obriga a somar todas as $|V| = 100.000$ palavras a cada único passo de treino, o que trava a escala. Para contornar isso, surgiu o **Skip-Gram com Negative Sampling (SGNS)**. Em vez de normalizar sobre todo o vocabulário, treinamos um classificador logístico binário para diferenciar o par real $(w_c, w_o)$ de $K$ pares falsos $(w_c, w_k)$, sorteados da distribuição de frequências elevada a $3/4$ ($P_n(w) \\propto \\operatorname{freq}(w)^{0.75}$, que aumenta um pouco a chance de palavras raras). Assim o custo por passo cai de $O(|V|)$ para $O(K)$, com $K \\approx 5\\text{–}20$.`,
            callout: {
              type: 'math',
              title: 'Ligação com a matriz de PMI e com o GloVe',
              content:
                'Levy e Goldberg (2014) provaram que treinar Skip-Gram com Negative Sampling equivale, de forma implícita, a fatorar a matriz de Informação Mútua Pontual (PMI) deslocada por $-\\log K$. Esse resultado conecta o treino neural à álgebra matricial de coocorrências usada em métodos como o GloVe.',
            },
          },
          {
            title: 'Direções semânticas, cosseno e polissemia',
            body: `Uma propriedade marcante do Word2Vec é que relações semânticas e gramaticais aparecem como deslocamentos quase paralelos no espaço vetorial:

$$\\mathbf{v}_{\\text{rei}} - \\mathbf{v}_{\\text{homem}} + \\mathbf{v}_{\\text{mulher}} \\approx \\mathbf{v}_{\\text{rainha}}, \\qquad \\mathbf{v}_{\\text{Paris}} - \\mathbf{v}_{\\text{França}} + \\mathbf{v}_{\\text{Brasil}} \\approx \\mathbf{v}_{\\text{Brasília}}$$

Há um detalhe metodológico que muita gente esquece: ao avaliar essas analogias, o vizinho mais próximo é buscado excluindo as três palavras de entrada (\`"rei"\`, \`"homem"\` e \`"mulher"\`). Sem essa exclusão, o ponto mais perto de $\\mathbf{v}_{\\text{rei}} - \\mathbf{v}_{\\text{homem}} + \\mathbf{v}_{\\text{mulher}}$ costuma voltar a ser o próprio vetor de \`"rei"\`.

Para medir proximidade nesse espaço, quase sempre usamos a **similaridade de cosseno** em vez da distância Euclidiana, porque o ângulo mede alinhamento de sentido sem depender do comprimento do vetor (que costuma variar com a frequência da palavra no texto):

$$\\operatorname{sim}_{\\cos}(\\mathbf{a}, \\mathbf{b}) = \\frac{\\mathbf{a}^\\top \\mathbf{b}}{\\|\\mathbf{a}\\|_2 \\, \\|\\mathbf{b}\\|_2} \\in [-1, 1]$$

Mesmo funcionando muito bem para buscas e analogias, embeddings estáticos (Word2Vec, GloVe e FastText) travam na **polissemia**. Palavras como \`"manga"\` (fruta ou parte da camisa) e \`"banco"\` (assento ou instituição financeira) ganham um único vetor fixo que mistura todos os sentidos. Para dar a \`"banco"\` um vetor diferente conforme a frase ao redor, precisamos de redes que leiam a sequência inteira, como RNNs e Transformers.`,
            callout: {
              type: 'warning',
              title: 'Vieses sociais refletidos nos vetores',
              content:
                'Embeddings treinados em textos abertos da internet absorvem estereótipos humanos presentes nesses textos, como associar `"programador"` mais a `"homem"` e `"dona de casa"` a `"mulher"`. Sistemas de busca, recrutamento e recomendação apoiados em embeddings precisam passar por auditoria de viés.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Perda do Skip-Gram com amostras negativas',
          formulaLatex:
            '\\mathcal{J}_{\\text{SGNS}}(w_c, w_o) = -\\log \\sigma(\\mathbf{u}_o^\\top \\mathbf{v}_c) - \\sum_{k=1}^{K} \\log \\sigma(-\\mathbf{u}_k^\\top \\mathbf{v}_c)',
          explanation:
            'Para um par verdadeiro $(w_c, w_o)$ tirado do texto e $K$ amostras negativas $w_1, \\dots, w_K$, a perda incentiva produto interno alto ($\\mathbf{u}_o^\\top \\mathbf{v}_c \\gg 0$) para a vizinha real e produtos baixos ($\\mathbf{u}_k^\\top \\mathbf{v}_c \\ll 0$, ou seja, $-\\mathbf{u}_k^\\top \\mathbf{v}_c \\gg 0$) para as palavras sorteadas.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{v}_c \\in \\mathbb{R}^d',
              meaning: 'Vetor embedding da palavra central $w_c$',
              intuition: 'A posição atual da palavra estudada no mapa de significados.',
            },
            {
              symbol: '\\mathbf{u}_o \\in \\mathbb{R}^d',
              meaning: 'Vetor de contexto da palavra vizinha verdadeira $w_o$',
              intuition: 'A vizinha real da frase que puxa $\\mathbf{v}_c$ para perto.',
            },
            {
              symbol: '\\mathbf{u}_k \\in \\mathbb{R}^d',
              meaning: 'Vetor de contexto da $k$-ésima palavra negativa sorteada',
              intuition: 'Uma palavra sorteada ao acaso que empurra $\\mathbf{v}_c$ para longe.',
            },
            {
              symbol: '\\sigma(z)',
              meaning: 'Função logística sigmoid, $\\frac{1}{1 + e^{-z}}$',
              intuition: 'Transforma o produto interno na probabilidade estimada de o par ser real.',
            },
          ],
          workedExample: {
            title: 'Um passo de perda e gradiente do SGNS à mão',
            steps: [
              'Considere o caso $d = 2, K = 2$ com palavra central $\\mathbf{v}_c = [0.8, 0.6]$, contexto positivo $\\mathbf{u}_o = [0.9, 0.5]$ e dois negativos $\\mathbf{u}_1 = [-0.7, 0.4]$ e $\\mathbf{u}_2 = [0.1, -0.9]$.',
              'No termo positivo: $\\mathbf{u}_o^\\top \\mathbf{v}_c = (0.9)(0.8) + (0.5)(0.6) = 0.72 + 0.30 = 1.02$. Logo $\\sigma(1.02) \\approx 0.7350$ e $-\\ln(0.7350) \\approx 0.3079$.',
              'No negativo 1: $\\mathbf{u}_1^\\top \\mathbf{v}_c = (-0.7)(0.8) + (0.4)(0.6) = -0.32$. Como a fórmula inverte o sinal, calculamos $\\sigma(+0.32) \\approx 0.5793$ e $-\\ln(0.5793) \\approx 0.5459$.',
              'No negativo 2: $\\mathbf{u}_2^\\top \\mathbf{v}_c = (0.1)(0.8) + (-0.9)(0.6) = -0.46$. Calculamos $\\sigma(+0.46) \\approx 0.6130$ e $-\\ln(0.6130) \\approx 0.4894$.',
              'Somando os três termos, a perda SGNS vale $\\mathcal{J} = 0.3079 + 0.5459 + 0.4894 = 1.3432$.',
              'O gradiente em relação a $\\mathbf{v}_c$ é $\\nabla_{\\mathbf{v}_c}\\mathcal{J} = (\\sigma(1.02)-1)\\mathbf{u}_o + \\sigma(-0.32)\\mathbf{u}_1 + \\sigma(-0.46)\\mathbf{u}_2 \\approx (-0.2650)[0.9, 0.5] + (0.4207)[-0.7, 0.4] + (0.3870)[0.1, -0.9] \\approx [-0.4943, -0.3125]$. Subtraindo $\\eta \\nabla_{\\mathbf{v}_c}\\mathcal{J}$, o vetor $\\mathbf{v}_c$ anda na direção $[+0.49, +0.31]$ e se aproxima ainda mais de $\\mathbf{u}_o$.',
            ],
            conclusion:
              'A cada passo do SGD, o SGNS puxa $\\mathbf{v}_c$ na direção do vizinho real na proporção do erro $(1 - \\sigma)$ e afasta das amostras negativas na proporção da confusão $\\sigma$.',
          },
        },
        codeExample: {
          title: 'Word2Vec SGNS e analogias vetoriais em NumPy',
          language: 'python',
          description:
            'Conferimos em NumPy a perda e o gradiente SGNS do exemplo resolvido e testamos consultas de similaridade de cosseno e aritmética semântica em um pequeno espaço de embeddings.',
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
            myth: 'O Word2Vec adapta o vetor da palavra conforme a frase em que ela aparece.',
            reality:
              'O Word2Vec gera embeddings estáticos: ele usa vizinhanças durante o treino, mas depois guarda uma única linha fixa por palavra na tabela, sem saber se `"banco"` veio de uma frase sobre finanças ou sobre uma praça.',
          },
          {
            myth: 'Similaridade de cosseno perto de $1.0$ no Word2Vec garante que duas palavras são sinônimos.',
            reality:
              'Antônimos como `"quente"` e `"frio"` ou `"bom"` e `"ruim"` aparecem quase sempre cercados pelas mesmas palavras. Por isso embeddings distribucionais aproximam termos ligados ao mesmo tópico e contexto, juntando tanto sinônimos quanto antônimos.',
          },
          {
            myth: 'Treinar Word2Vec com a softmax completa sobre o vocabulário inteiro dá vetores muito melhores do que com Negative Sampling.',
            reality:
              'Na prática, o Negative Sampling roda dezenas de vezes mais rápido e costuma entregar vetores tão bons ou melhores, porque permite passar por muito mais texto dentro do mesmo orçamento computacional.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a principal limitação da representação one-hot para palavras em processamento de linguagem?',
            options: [
              'Todos os pares de palavras distintas têm produto interno $0$, sem medir semelhança.',
              'Produz vetores densos com sinais negativos que distorcem a similaridade de cosseno.',
              'Exige uma rede recorrente já treinada para escolher o número de índice de cada termo.',
              'Junta sinônimos e antônimos na mesma coordenada, impedindo separar os sentidos no texto.',
            ],
            correctIndex: 0,
            explanation:
              'Em one-hot, cada palavra ocupa um eixo isolado em $\\mathbb{R}^{|V|}$. Assim, "gato" fica à mesma distância de "cachorro" e de "geladeira".',
          },
          {
            question:
              'De que maneira o Negative Sampling (SGNS) acelera o treinamento do Word2Vec?',
            options: [
              'Guarda só as $100$ palavras mais frequentes do idioma e apaga o resto do vocabulário.',
              'Troca as duas matrizes de embeddings por uma tabela fixa montada com pesos TF-IDF.',
              'Troca a softmax sobre $|V|$ palavras por $1 + K$ testes binários com sigmoid.',
              'Congela os vetores de contexto após a primeira passagem e ajusta só a palavra central.',
            ],
            correctIndex: 2,
            explanation:
              'Em vez de atualizar todas as $|V|$ linhas da matriz de saída em cada exemplo, o SGNS atualiza só o contexto real e $K$ amostras negativas sorteadas ($K \\ll |V|$).',
          },
          {
            question:
              'Por que embeddings estáticos como o Word2Vec não resolvem sozinhos a polissemia (palavras com mais de um sentido)?',
            options: [
              'A similaridade de cosseno descarta a norma do vetor e mistura substantivos e verbos.',
              'O Negative Sampling sorteia apenas substantivos como exemplos negativos durante o treino.',
              'Vetores em $\\mathbb{R}^{300}$ não têm espaço para representar palavras de mais de um idioma.',
              'Cada palavra recebe um único vetor fixo na tabela, sem olhar a frase em que aparece.',
            ],
            correctIndex: 3,
            explanation:
              'Como a busca na tabela olha só a palavra isolada, sem encoder de sequência, todos os sentidos de `"banco"` ou `"manga"` acabam misturados no mesmo vetor.',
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
        title: 'Redes recorrentes, LSTMs e a primeira atenção',
        tagline:
          'Entenda por que redes recorrentes esquecem trechos distantes e como a LSTM e a atenção de Bahdanau prepararam o terreno para os Transformers.',
        durationMin: 50,
        intuition: {
          hook: 'Leia a frase: "O engenheiro que morou por dez anos em Tóquio, aprendeu japonês e fundou duas startups chegou atrasado". Para acertar que o verbo vai no singular, o modelo precisa guardar quem era o sujeito quinze palavras atrás. As primeiras redes recorrentes perdiam esse fio depressa, e as soluções criadas para contornar esse esquecimento levaram direto aos Transformers.',
          analogyTitle: 'Ler um livro inteiro usando um único post-it',
          analogyBody:
            'Uma rede recorrente simples lê um livro palavra por palavra podendo manter o resumo inteiro em um único post-it ($\\mathbf{h}_t$). A cada página nova, ela apaga e reescreve o papel, então na página 400 quase nada da página 1 sobra. A LSTM troca o post-it por um caderno com borracha seletiva, onde fatos importantes seguem intactos por capítulos. Já a atenção de Bahdanau deixa o tradutor folhear o livro de volta e consultar qualquer página do original na hora de escrever cada palavra.',
          keyTakeaways: [
            'Uma RNN aplica a mesma matriz $W_{hh}$ a cada passo de tempo $t$; no BPTT, potências repetidas de $W_{hh}$ são regidas por seus autovalores (raio espectral $\\rho(W_{hh})$), fazendo gradientes sumirem ou explodirem.',
            'O gradient clipping segura gradientes que explodem, mas não recupera gradientes que já encolheram até quase zero.',
            'A LSTM mantém um estado da célula $\\mathbf{c}_t$ atualizado por soma com portões (input, output e o forget gate de Gers et al., 1999/2000), funcionando como um atalho residual no tempo.',
            'Para eliminar o gargalo de comprimir uma frase inteira em um só vetor no Seq2Seq, a atenção de Bahdanau monta um contexto dinâmico $\\mathbf{c}_t$ sobre todos os estados do encoder.',
          ],
        },
        sections: [
          {
            title: 'RNNs, BPTT e por que o gradiente some ou explode',
            body: `Uma **rede neural recorrente (RNN)** lê uma sequência $(\\mathbf{x}_1, \\dots, \\mathbf{x}_T)$ atualizando um vetor de memória chamado estado oculto $\\mathbf{h}_t$ a cada passo, sempre com as mesmas matrizes de peso:

$$\\mathbf{h}_t = \\tanh\\!\\left(W_{hh}\\mathbf{h}_{t-1} + W_{xh}\\mathbf{x}_t + \\mathbf{b}_h\\right)$$

Para treinar essa rede, desenrolamos o laço no tempo em $T$ camadas seguidas e aplicamos o backpropagation nesse grafo, procedimento chamado de **BPTT** (Backpropagation Through Time). A dificuldade surge ao levar o gradiente de um erro no instante $T$ de volta até um passo distante $k$:

$$\\frac{\\partial \\mathbf{h}_T}{\\partial \\mathbf{h}_k} = \\prod_{t=k+1}^{T} \\frac{\\partial \\mathbf{h}_t}{\\partial \\mathbf{h}_{t-1}} = \\prod_{t=k+1}^{T} \\operatorname{diag}\\!\\left(1 - \\mathbf{h}_t^2\\right) W_{hh}$$

A mesma matriz $W_{hh}$ acaba multiplicada $(T - k)$ vezes, sempre acompanhada da derivada do $\\tanh$, que é $\\le 1$. O comportamento de potências repetidas de $W_{hh}$ depende do seu **raio espectral** $\\rho(W_{hh}) = \\max_i |\\lambda_i|$, o maior módulo entre os autovalores da matriz (Pascanu et al., 2012).

Quando $\\rho(W_{hh}) > 1$ no regime linear, surgem direções em que o gradiente cresce de forma exponencial até virar \`NaN\` (**exploding gradients**). Ter o maior valor singular $\\sigma_{\\max}(W_{hh}) > 1$ é condição necessária, mas não suficiente, para a explosão. A matriz não simétrica $\\begin{bmatrix} 0 & 2 \\\\ 0 & 0 \\end{bmatrix}$, por exemplo, tem $\\sigma_{\\max} = 2 > 1$, mas seu quadrado já é zero e seus autovalores valem $0$. Na prática, contemos explosões com **gradient clipping**: se $\\|\\mathbf{g}\\|_2 > \\theta$, encolhemos o vetor preservando a direção com $\\mathbf{g} \\leftarrow \\frac{\\theta}{\\|\\mathbf{g}\\|_2}\\mathbf{g}$.

No sentido oposto, se $\\sigma_{\\max}(W_{hh}) < 1$ (condição suficiente, pois $|\\tanh'| \\le 1$) ou se o fator efetivo $\\rho$ junto com as derivadas do $\\tanh$ ficar abaixo de $1$, o gradiente vindo de passos distantes despenca exponencialmente para zero (**vanishing gradients**). A rede continua aprendendo relações curtas, mas perde o sinal de longo prazo.`,
            callout: {
              type: 'math',
              title: 'Por que gradient clipping não resolve o sumiço',
              content:
                'O clipping só corta a norma total do gradiente quando ela passa de um teto, evitando saltos explosivos nos pesos. Quando os termos distantes já caíram para $10^{-12}$, eles ficam soterrados pelos gradientes recentes ($\\sim 10^0$), e reescalar o vetor inteiro não traz de volta o sinal perdido.',
            },
          },
          {
            title: 'LSTMs e GRUs como atalhos no tempo',
            body: `Em 1997, Sepp Hochreiter e Jürgen Schmidhuber atacaram o desaparecimento de gradientes criando a **LSTM** (Long Short-Term Memory). A versão original separava uma trilha de memória de longo prazo, o **estado da célula** $\\mathbf{c}_t$ (Constant Error Carousel), regulada por portões de entrada e saída (input e output). Pouco depois, Felix Gers, Jürgen Schmidhuber e Fred Cummins (1999/2000) adicionaram o **forget gate** (portão de esquecimento), permitindo limpar memórias antigas e formando a LSTM de três portões usada até hoje, todos com sigmoid em $(0, 1)$:
- Forget gate ($\\mathbf{f}_t$): define quanto da memória anterior $\\mathbf{c}_{t-1}$ preservar ou apagar.
- Input gate ($\\mathbf{i}_t$): define quanto da nova informação candidata $\\tilde{\\mathbf{c}}_t$ gravar na célula.
- Output gate ($\\mathbf{o}_t$): define quanto do estado interno $\\mathbf{c}_t$ expor no estado oculto $\\mathbf{h}_t$.

A peça decisiva é que a célula se atualiza por soma, não por multiplicação matricial direta:

$$\\mathbf{c}_t = \\mathbf{f}_t \\odot \\mathbf{c}_{t-1} + \\mathbf{i}_t \\odot \\tilde{\\mathbf{c}}_t$$

Quando o forget gate fica aberto ($\\mathbf{f}_t \\approx \\mathbf{1}$), o gradiente $\\frac{\\partial \\mathbf{c}_t}{\\partial \\mathbf{c}_{t-1}} \\approx \\operatorname{diag}(\\mathbf{f}_t)$ volta por dezenas de passos quase intacto. Em 2014, Cho et al. propuseram a **GRU** (Gated Recurrent Unit), uma variante mais leve que junta estado oculto e estado de célula em um só vetor com dois portões (reset e update) e alcança desempenho próximo ao da LSTM.`,
            callout: {
              type: 'tip',
              title: 'Começar o forget gate com viés positivo',
              content:
                'Uma prática útil ao treinar LSTMs (Jozefowicz et al., 2015) é inicializar o viés do forget gate $\\mathbf{b}_f$ em $+1.0$ em vez de $0$. Assim o portão abre em $\\sigma(1) \\approx 0.73$ no início do treino, estimulando a rede a manter memórias antes de aprender o que apagar.',
            },
          },
          {
            title: 'O gargalo do Seq2Seq e a atenção de Bahdanau',
            body: `Em 2014, a arquitetura **Seq2Seq** (Encoder–Decoder) com LSTMs mudou a tradução automática: um encoder lia a frase em português palavra por palavra e passava apenas o último vetor $\\mathbf{h}_T$ para um decoder gerar a tradução em inglês.

Logo apareceu um limite claro: o **gargalo de informação** (information bottleneck). Espremer uma frase de 50 palavras dentro de um único vetor fixo (como 512 números) fazia a qualidade cair depressa em frases longas.

Em 2015, Dzmitry Bahdanau, Kyunghyun Cho e Yoshua Bengio contornaram esse gargalo com a **atenção aditiva** (atenção de Bahdanau). Em vez de jogar fora $\\mathbf{h}_1, \\dots, \\mathbf{h}_{T-1}$, o decoder guarda todos os estados do encoder. A cada passo $t$ da geração, ele mede a afinidade entre seu estado atual e cada palavra de entrada com $e_{t,j} = \\mathbf{v}_a^\\top \\tanh(W_s \\mathbf{s}_{t-1} + W_h \\mathbf{h}_j)$, converte essas notas em pesos com softmax $\\alpha_{t,j} = \\operatorname{softmax}_j(e_{t,j})$ e monta um vetor de contexto próprio para aquele instante:

$$\\mathbf{c}_t = \\sum_{j=1}^{T} \\alpha_{t,j} \\mathbf{h}_j$$

O gargalo sumiu, mas restou uma trava de hardware: por causa da dependência sequencial $\\mathbf{h}_t = f(\\mathbf{h}_{t-1}, \\mathbf{x}_t)$, RNNs e LSTMs não conseguem calcular os $T$ passos da frase em paralelo na GPU durante o treino. Em 2017, um grupo de pesquisadores testou retirar a recorrência e ficar só com a atenção, dando origem ao Transformer da Semana 7.`,
            callout: {
              type: 'fun',
              title: 'A recorrência voltou em outro formato',
              content:
                'Transformers treinam muito bem em paralelo, mas custam $O(T^2)$ em textos longos e exigem um KV-cache crescente na inferência. Modelos mais novos de estado recorrente linear e espaços de estados (SSMs), como Mamba e RWKV, trouxeram a recorrência de volta usando truques de parallel scan para treinar em paralelo e gerar texto com memória $O(1)$.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Dinâmica da célula LSTM e gradiente no tempo',
          formulaLatex:
            '\\mathbf{c}_t = \\mathbf{f}_t \\odot \\mathbf{c}_{t-1} + \\mathbf{i}_t \\odot \\tilde{\\mathbf{c}}_t, \\qquad \\mathbf{h}_t = \\mathbf{o}_t \\odot \\tanh(\\mathbf{c}_t), \\qquad \\frac{\\partial \\mathbf{c}_t}{\\partial \\mathbf{c}_{t-1}} \\approx \\operatorname{diag}(\\mathbf{f}_t)',
          explanation:
            'Na célula LSTM, a memória de longo prazo $\\mathbf{c}_t$ é atualizada por uma soma ponderada pelo portão de esquecimento $\\mathbf{f}_t \\in (0,1)^d$ e pelo portão de entrada $\\mathbf{i}_t \\in (0,1)^d$. Como não existe multiplicação densa por $W_{hh}$ no caminho direto entre $\\mathbf{c}_{t-1}$ e $\\mathbf{c}_t$, a própria rede ajusta $\\mathbf{f}_t$ para decidir quanto gradiente atravessa para o passado.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{c}_t',
              meaning: 'Estado da célula (cell state) no passo $t$',
              intuition: 'A memória de longo prazo que carrega fatos adiante quase sem distorção.',
            },
            {
              symbol: '\\mathbf{f}_t, \\mathbf{i}_t, \\mathbf{o}_t',
              meaning: 'Portões de esquecimento, entrada e saída em $(0, 1)^d$',
              intuition: 'Válvulas treináveis que escolhem o que apagar, o que gravar e o que expor.',
            },
            {
              symbol: '\\tilde{\\mathbf{c}}_t',
              meaning: 'Candidato de memória nova produzido com $\\tanh$',
              intuition: 'O resumo extraído da entrada atual $\\mathbf{x}_t$ pronto para entrar na célula.',
            },
            {
              symbol: '\\odot',
              meaning: 'Produto de Hadamard, multiplicação elemento a elemento',
              intuition: 'Permite abrir ou fechar cada dimensão da memória de forma independente.',
            },
          ],
          workedExample: {
            title: 'Gradiente em vinte passos e conta de uma LSTM',
            steps: [
              'Considere uma ligação de longo prazo separada por $T = 20$ tokens. Numa RNN simples cujo ganho efetivo por passo (peso $\\times$ derivada do $\\tanh$) vale $0.7$, o gradiente 20 passos atrás cai para $0.7^{20} \\approx 0.000798$, perdendo 99,92% do sinal.',
              'Se o $\\tanh$ saturar um pouco (derivada $0.25$) com peso $0.9$, o ganho cai para $0.225$, e após 20 passos sobra $0.225^{20} \\approx 1.11 \\times 10^{-13}$, praticamente zero em `float32`.',
              'Agora compare com uma LSTM que mantém o forget gate aberto em $f_t = 0.95$ para guardar o número do sujeito: após 20 passos, $0.95^{20} \\approx 0.3585$, preservando 35,85% do gradiente ($449\\times$ mais forte do que na RNN de $0.7$).',
              'Veja um passo numérico numa célula escalar com $c_{t-1} = 2.0$, $f_t = 0.9$, $i_t = 0.2$, candidato $\\tilde{c}_t = -1.0$ e $o_t = 0.8$.',
              'O novo estado da célula sai por soma: $c_t = 0.9(2.0) + 0.2(-1.0) = 1.8 - 0.2 = 1.6$.',
              'O novo estado oculto exposto fica $h_t = 0.8 \\cdot \\tanh(1.6) \\approx 0.8 \\times 0.9217 \\approx 0.7373$.',
            ],
            conclusion:
              'Somar à célula com $f_t$ perto de $1$ troca um decaimento rápido por memória estável, antecipando a mesma lógica de atalho aditivo das ResNets e dos Transformers.',
          },
        },
        codeExample: {
          title: 'RNN, célula LSTM, clipping e atenção em NumPy',
          language: 'python',
          description:
            'Simulamos o decaimento do gradiente em 20 passos comparando RNN e LSTM, aplicamos gradient clipping por norma L2 e calculamos um passo da atenção de Bahdanau sobre uma frase curta.',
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
            myth: 'LSTMs resolvem de vez o problema de lembrar trechos distantes em textos de qualquer tamanho.',
            reality:
              'LSTMs seguram bem o gradiente por dezenas ou algumas centenas de passos, mas ainda perdem nitidez em milhares de tokens porque toda a história precisa caber em um único vetor $\\mathbf{c}_t$ de tamanho fixo.',
          },
          {
            myth: 'O mecanismo de atenção nasceu no artigo "Attention Is All You Need", de 2017.',
            reality:
              'A atenção neural surgiu antes para melhorar tradução com RNNs (Bahdanau et al., 2015; Luong et al., 2015). O salto do Transformer em 2017 foi tirar a recorrência e ficar só com autoatenção em múltiplas cabeças.',
          },
          {
            myth: 'Transformers substituíram RNNs apenas porque acertavam mais.',
            reality:
              'O casamento com GPUs pesou tanto quanto a acurácia: como RNNs calculam um passo após o outro ($\\mathbf{h}_t$ depende de $\\mathbf{h}_{t-1}$), deixam grande parte da GPU ociosa no treino, enquanto Transformers processam os $T$ tokens em paralelo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que RNNs simples sofrem facilmente tanto com vanishing quanto com exploding gradients em textos longos?',
            options: [
              'Cada passo cria uma matriz nova de pesos, multiplicando o total de parâmetros por $T$.',
              'A função `tanh` tem derivada acima de $1$ perto de zero, ampliando o ruído em cada passo.',
              'O otimizador AdamW zera o termo de momento sempre que o tamanho da frase varia no lote.',
              'O BPTT multiplica $W_{hh}$ por $T$ passos, formando potências regidas por autovalores.',
            ],
            correctIndex: 3,
            explanation:
              'Multiplicar $W_{hh}$ repetidas vezes (junto das derivadas de $\\tanh$) gera crescimento ou queda exponencial com $T$, regido pelo raio espectral (autovalores). Ter $\\sigma_{\\max} < 1$ garante queda, enquanto $\\sigma_{\\max} > 1$ é necessário, mas não suficiente, para explosão.',
          },
          {
            question:
              'Qual problema do modelo Seq2Seq clássico a atenção de Bahdanau resolveu?',
            options: [
              'O gargalo de comprimir a frase inteira de entrada em um único vetor de tamanho fixo.',
              'A impossibilidade de usar embeddings densos de palavras na entrada do encoder recorrente.',
              'O custo quadrático $O(T^2)$ da autoatenção em frases com mais de cinquenta palavras.',
              'A ausência de portão de esquecimento nas primeiras implementações de células LSTM.',
            ],
            correctIndex: 0,
            explanation:
              'A atenção de Bahdanau deixa o decoder combinar por soma ponderada todos os estados ocultos do encoder a cada token gerado, em vez de depender só do estado final.',
          },
          {
            question:
              'O que o gradient clipping faz durante o treino de redes recorrentes?',
            options: [
              'Zera todas as entradas do gradiente abaixo de um corte $\\theta$ para conter ruído numérico.',
              'Limita a norma do gradiente a um teto mantendo a direção, evitando saltos explosivos.',
              'Aumenta gradientes muito pequenos multiplicando por $\\theta / \\|\\mathbf{g}\\|_2$ contra sumiço.',
              'Descarta os passos mais antigos do BPTT toda vez que o gradiente passa da norma máxima.',
            ],
            correctIndex: 1,
            explanation:
              'Quando $\\|\\mathbf{g}\\|_2 > \\theta$, o clipping reduz a norma de $\\mathbf{g}$ para $\\theta$ preservando o sentido da atualização, segurando explosões sem corrigir gradientes que sumiram.',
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
        title: 'Como o texto vira tokens nos modelos de linguagem',
        tagline:
          'Entenda como algoritmos de subpalavras montam o vocabulário de um LLM e por que isso explica erros de contagem de letras e custo em português.',
        durationMin: 45,
        intuition: {
          hook: 'Um modelo de linguagem resolve um exercício difícil de física, mas às vezes garante com firmeza que "strawberry" tem apenas duas letras "r". O motivo não está no raciocínio da rede, e sim na etapa anterior, que fatiou a frase em códigos numéricos antes mesmo de o primeiro neurônio entrar em ação: o tokenizador.',
          analogyTitle: 'Ler o texto em peças numeradas em vez de letras',
          analogyBody:
            'Suponha que você nunca veja letras soltas, apenas blocos numerados já colados: o bloco `#4291` representa `"straw"` e o bloco `#10482` representa `"berry"`. Quando alguém mostra só `[4291, 10482]` e pergunta quantas letras `r` estão ali dentro, você não consegue contar apontando letra por letra; precisa lembrar de cabeça como cada bloco se escreve. É exatamente assim que um LLM recebe texto, como sequências de códigos de subpalavras.',
          keyTakeaways: [
            'Dividir texto em subpalavras evita tanto sequências longas demais por caractere (que inflam o custo $O(N^2)$ da atenção) quanto vocabulários gigantes e tokens `<UNK>` por palavra inteira.',
            'O Byte-Level BPE (GPT, LLaMA-3, Qwen) parte dos 256 bytes UTF-8 e funde o par vizinho mais frequente a cada passo, cobrindo $100\\%$ de qualquer idioma ou emoji sem `<UNK>`.',
            'O WordPiece (BERT) escolhe fusões pela razão $\\frac{\\operatorname{freq}(ab)}{\\operatorname{freq}(a)\\operatorname{freq}(b)}$, enquanto a biblioteca SentencePiece marca espaços com `▁` e oferece BPE (LLaMA-1/2, Gemma) e Unigram LM (T5, XLNet).',
            'Espaços colados nas palavras, quebras irregulares em números e maior fragmentação do português em vocabulários voltados ao inglês afetam acurácia, latência e preço de API.',
          ],
        },
        sections: [
          {
            title: 'Caractere, palavra ou subpalavra',
            body: `Antes de entrar na tabela de embeddings de um Transformer, qualquer texto precisa virar uma sequência de inteiros (IDs) pertencentes a um vocabulário finito $V$. Existem três caminhos para fazer esse corte.

Tratar cada **palavra inteira** como um token (\`"inteligência"\` $\\to$ 1 token) tropeça rápido em línguas com muitas flexões, como verbos em português (*cantar, cantamos, cantaríamos*), gírias, código e erros de digitação. O vocabulário $|V|$ explode para milhões de entradas, e qualquer termo novo vira \`<UNK>\`, perdendo o conteúdo original.

Quebrar por **caractere** resolve o tamanho do dicionário ($\\sim 100$ símbolos, sem \`<UNK>\`), mas alonga as frases em $4\\text{–}5\\times$. Como a autoatenção custa $O(N^2)$, o gasto de computação sobe de $16\\text{–}25\\times$ e a rede precisa gastar várias camadas só para juntar sílabas.

A solução adotada hoje trabalha no nível de **subpalavras**. Palavras muito comuns ganham um token só (\`" Brasil"\`, \`"function"\`), enquanto palavras raras ou compridas se dividem em pedaços reaproveitáveis (\`"in" + "constitucional" + "issimamente"\`). O tamanho $|V|$ cresceu bastante nas gerações recentes: o GPT-2 usava $|V| = 50.257$, o LLaMA-2 usava $32.000$, o GPT-4 (\`cl100k_base\`) subiu para $100.277$, o LLaMA-3 foi a $128.256$ e Gemma-2 e GPT-4o chegaram a $200.000\\text{–}256.000$, trocando uma tabela maior de embeddings por sequências mais curtas e melhor suporte multilíngue e a código.`,
            callout: {
              type: 'math',
              title: 'Quanto o vocabulário custa em memória',
              content:
                'Em um modelo de dimensão $d = 4096$, subir $|V|$ de $32\\text{k}$ para $128\\text{k}$ acrescenta cerca de $393$ milhões de parâmetros só na matriz de embeddings (e o dobro se a cabeça de saída, LM Head, não compartilhar esses pesos). Em modelos menores de 1B–3B, o vocabulário pode passar de 15% de todos os parâmetros.',
            },
          },
          {
            title: 'BPE, WordPiece e SentencePiece',
            body: `Além de regras iniciais de pré-tokenização (como expressões regulares que impedem juntar letras e pontuação), três algoritmos e uma biblioteca central dominam o treino de tokenizadores.

O **BPE** (Byte Pair Encoding), usado em GPT-2/3/4, LLaMA-3 e Qwen, foi adaptado de um método de compressão de 1994 por Sennrich et al. (2015). Nas versões modernas (**Byte-Level BPE**), ele parte dos 256 bytes UTF-8 e, em cada iteração, procura o par de tokens vizinhos mais frequente no corpus de treino e o funde em um novo token, repetindo até atingir $|V|$.

O **WordPiece** (BERT, DistilBERT e Electra) também cresce fundindo pares, mas muda o critério de escolha. Em vez da contagem bruta, ele escolhe o par que maximiza a verossimilhança de um modelo unigrama, o que equivale a maximizar $\\frac{\\operatorname{freq}(ab)}{\\operatorname{freq}(a)\\cdot\\operatorname{freq}(b)}$. Isso evita colar letras comuns que aparecem juntas só por acaso e favorece combinações bem associadas, como \`q\` e \`u\`.

Vale não confundir biblioteca com algoritmo ao falar de **SentencePiece** (Kudo e Richardson, 2018). SentencePiece é uma biblioteca que trata o texto como fluxo bruto de caracteres Unicode, trocando espaços pelo símbolo explícito \`▁\`. Isso permite reconstruir o texto original sem depender de espaços entre palavras, algo essencial em japonês e chinês. Dentro dela existem dois algoritmos diferentes: **BPE** (usado em LLaMA-1/2 e Gemma) e **Unigram LM** (usado em T5 e XLNet), que faz o caminho inverso ao BPE: começa com um grande conjunto de candidatos e vai podando os tokens cuja remoção causa a menor queda na log-verossimilhança do corpus.`,
            callout: {
              type: 'tip',
              title: 'Espaços extras no fim do prompt mudam os IDs',
              content:
                'No Byte-Level BPE do GPT e do LLaMA, o espaço costuma ficar grudado no começo da palavra seguinte, então `"gato"` e `" gato"` têm IDs diferentes. Deixar um espaço solto no fim de um prompt atrapalha a tokenização esperada da próxima palavra e piora a continuação.',
            },
          },
          {
            title: 'Contagem de letras, números e o custo em português',
            body: `Como o Transformer só enxerga IDs inteiros de subpalavras, e nunca caracteres isolados, a tokenização produz três efeitos práticos que aparecem o tempo todo no uso de LLMs.

O primeiro é a dificuldade em tarefas por letra, como contar caracteres ou inverter palavras. A palavra \`"strawberry"\` costuma virar \`["str", "aw", "berry"]\`, apenas três IDs opacos. Para responder quantos \`"r"\` existem ali, a rede depende de ter decorado a grafia associada a cada ID, em vez de percorrer letra por letra. Modelos que raciocinam passo a passo (Chain-of-Thought) contornam isso soletrando \`s-t-r-a-w-b-e-r-r-y\` em tokens separados antes de contar.

O segundo efeito aparece na aritmética. Se \`123456\` vira \`["123", "456"]\` enquanto \`1234567\` vira \`["12", "345", "67"]\`, o alinhamento das casas decimais muda de um número para o outro. Para estabilizar contas, modelos recentes passaram a usar 1 dígito por token (LLaMA-2 e Gemma) ou grupos consistentes de 1 a 3 dígitos (LLaMA-3, GPT-4o e DeepSeek-V3).

O terceiro efeito pesa diretamente para quem trabalha em português. Quando o tokenizador é treinado principalmente em inglês, termos comuns em inglês cabem em um único token, enquanto palavras comuns em português (especialmente com acentos e sufixos como \`ção\`, \`ê\` e \`ã\`) se partem em dois ou mais tokens. Essa fragmentação maior, cuja diferença varia conforme o vocabulário e o modelo, aumenta o preço por frase na API, a latência de geração e o espaço ocupado na janela de contexto.`,
            callout: {
              type: 'fun',
              title: 'O caso curioso do token SolidGoldMagikarp',
              content:
                'No GPT-2 e no GPT-3, pesquisadores acharam tokens estranhos como `SolidGoldMagikarp` que levavam o modelo a alucinar ou falhar ao repeti-los. O tokenizador havia sido treinado com uma lista enorme de nomes de usuários do Reddit, criando um token próprio para essa conta, mas esses trechos foram filtrados antes do treino da rede neural. O resultado foi um ID cujo embedding ficou sem treino.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Critérios de fusão no BPE e no WordPiece',
          formulaLatex:
            '(a^*, b^*)_{\\text{BPE}} = \\arg\\max_{(a, b)} \\operatorname{freq}(a, b), \\qquad (a^*, b^*)_{\\text{WP}} = \\arg\\max_{(a, b)} \\frac{\\operatorname{freq}(a, b)}{\\operatorname{freq}(a) \\cdot \\operatorname{freq}(b)}',
          explanation:
            'Em cada passo de montagem do vocabulário, o BPE escolhe o par adjacente $(a, b)$ com a maior contagem absoluta no corpus. O WordPiece divide essa contagem pelo produto das frequências isoladas, priorizando pares com maior informação mútua, ou seja, que aparecem juntos muito acima do que seria esperado pelo acaso.',
          symbolGlossary: [
            {
              symbol: '(a^*, b^*)',
              meaning: 'Par de símbolos adjacentes escolhido para fusão naquela rodada',
              intuition: 'Os dois pedaços que serão colados para formar um token novo.',
            },
            {
              symbol: '\\operatorname{freq}(a, b)',
              meaning: 'Total de vezes em que $(a, b)$ aparece lado a lado no corpus',
              intuition: 'Quantas vezes $a$ vem logo antes de $b$ nos textos de treino.',
            },
            {
              symbol: '\\operatorname{freq}(a), \\operatorname{freq}(b)',
              meaning: 'Frequências isoladas dos símbolos $a$ e $b$',
              intuition: 'Usadas no WordPiece para evitar fundir símbolos muito comuns por coincidência.',
            },
            {
              symbol: '|V|',
              meaning: 'Tamanho alvo do vocabulário final (base mais total de fusões)',
              intuition: 'Quantos códigos diferentes existem no dicionário do tokenizador.',
            },
          ],
          workedExample: {
            title: 'Cinco fusões do BPE passo a passo',
            steps: [
              'Use o mini-corpus com marcador de fim de palavra `_` e suas frequências: `l o w _` (5), `l o w e r _` (2), `n e w e s t _` (6), `w i d e s t _` (3). Para desempatar contagens iguais, escolhemos o par menor em ordem alfabética.',
              'Iteração 1: somando as contagens ponderadas, temos `("e", "s") = 6 + 3 = 9`, `("s", "t") = 9`, `("t", "_") = 9`, `("w", "e") = 2 + 6 = 8`, `("l", "o") = 5 + 2 = 7` e `("o", "w") = 7`. No empate em $9$, vence alfabeticamente `("e", "s") -> "es"`, e `("w", "e")` cai de $8$ para $2$ porque em `newest` passou a ser `("w", "es")`.',
              'Iteração 2: o corpus fica com `n e w es t _` (6) e `w i d es t _` (3). Empatam em $9$ os pares `("es", "t")` e `("t", "_")`; pela ordem alfabética fundimos `("es", "t") -> "est"`.',
              'Iteração 3: agora `("est", "_")` lidera sozinho com $9$. Fundimos `("est", "_") -> "est_"`, descobrindo automaticamente o sufixo inglês `-est`.',
              'Iterações 4 e 5: lideram `("l", "o")` ($7$) e `("o", "w")` ($7$). Pelo desempate alfabético fundimos `("l", "o") -> "lo"` e, na rodada seguinte, `("lo", "w") -> "low"` ($7$).',
              'Testando na palavra inédita `"lowest_"`, partimos de `l o w e s t _` e aplicamos as cinco fusões em ordem, chegando em `["low", "est_"]`, sem `<UNK>` e preservando a estrutura da palavra.',
            ],
            conclusion:
              'Com apenas cinco fusões guiadas por contagem e desempate fixo, sem nenhuma regra gramatical escrita à mão, o BPE descobriu raízes e sufixos que funcionam em palavras fora do treino.',
          },
        },
        codeExample: {
          title: 'Tokenizador BPE em Python e comparação PT e EN',
          language: 'python',
          description:
            'Escrevemos um tokenizador BPE determinístico com desempate alfabético, reproduzimos as cinco fusões do exemplo resolvido e comparamos duas palavras fora do treino em inglês (`"slowest"`) e português (`"lentissimo"`).',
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
            myth: 'Cada token equivale sempre a uma palavra inteira do dicionário.',
            reality:
              'Uma aproximação comum para inglês em tokenizadores BPE (como os da família GPT) é cerca de 4 caracteres por token (em torno de 75 palavras para 100 tokens). Em português ou código, palavras longas, acentos e sinais costumam virar 2, 3 ou mais tokens.',
          },
          {
            myth: 'O LLM lê o texto letra por letra e depois junta as palavras por conta própria.',
            reality:
              'A rede neural nunca vê caracteres brutos: o tokenizador roda antes como uma etapa fixa de pré-processamento e entrega apenas uma lista de IDs inteiros de subpalavras.',
          },
          {
            myth: 'Aumentar o tamanho do vocabulário $|V|$ sempre deixa o modelo melhor e mais barato.',
            reality:
              'Vocabulários muito grandes encurtam a entrada, mas encarecem a memória e o cálculo da tabela de embeddings e da softmax final ($|V| \\times d$), além de criar tokens raros vistos poucas vezes no treino.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que o Byte-Level BPE (usado no GPT-4 e no LLaMA-3) acaba com o problema de tokens desconhecidos (`<UNK>`)?',
            options: [
              'Coloca na tabela fixa todas as palavras de dicionário dos principais idiomas humanos.',
              'Parte dos 256 bytes do UTF-8 e quebra qualquer caractere ou emoji sem gerar `<UNK>`.',
              'Troca acentos e símbolos raros pela letra ASCII mais próxima na etapa inicial.',
              'Transforma palavras novas em vetores sorteados sob demanda já na primeira camada.',
            ],
            correctIndex: 1,
            explanation:
              'Qualquer texto válido em UTF-8 é uma fila de bytes entre `0` e `255`. Mesmo quando nenhuma fusão cobre um símbolo raro ou emoji, ele se divide nos bytes individuais sem produzir `<UNK>`.',
          },
          {
            question:
              'Qual a diferença entre o critério de fusão do BPE e o do WordPiece?',
            options: [
              'O BPE parte de um vocabulário grande e poda termos raros; o WordPiece funde pares.',
              'O BPE trabalha só com caracteres ASCII; o WordPiece trabalha só com palavras inteiras.',
              'BPE maximiza $\\operatorname{freq}(a,b)$; WordPiece maximiza $\\frac{\\operatorname{freq}(a,b)}{\\operatorname{freq}(a)\\operatorname{freq}(b)}$.',
              'O WordPiece junta primeiro as letras mais comuns, enquanto o BPE junta pares raros.',
            ],
            correctIndex: 2,
            explanation:
              'Ao dividir pelas frequências individuais $\\operatorname{freq}(a)$ e $\\operatorname{freq}(b)$, o WordPiece evita unir símbolos muito frequentes que aparecem juntos apenas por coincidência.',
          },
          {
            question:
              'Por que modelos de linguagem costumam errar tarefas simples por letra, como contar quantas vezes `"r"` aparece em `"strawberry"`?',
            options: [
              'A palavra entra em poucos IDs de subpalavras, sem expor uma lista direta de letras.',
              'O Byte-Level BPE apaga letras repetidas seguidas durante a normalização do UTF-8.',
              'A atenção causal não consegue olhar para trás em palavras que tenham mais de oito letras.',
              'O vocabulário dá o mesmo número de ID a todas as palavras vindas da mesma raiz.',
            ],
            correctIndex: 0,
            explanation:
              'A rede recebe apenas códigos numéricos correspondentes a blocos de caracteres. Sem escrever a palavra letra por letra na resposta, precisa inferir a ortografia de cada ID a partir dos pesos.',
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
        title: 'Classificar textos com TF-IDF na prática',
        tagline:
          'Monte classificadores de texto rápidos e auditáveis com TF-IDF sem vazamento de dados e saiba quando migrar para embeddings.',
        durationMin: 45,
        intuition: {
          hook: 'A equipe de atendimento recebe milhares de chamados por semana sobre entregas, boletos e erros no aplicativo. Antes de alugar GPU para treinar uma rede neural ou pagar chamadas de API de LLM, vale testar um classificador linear sobre TF-IDF. Ele treina em frações de segundo na CPU, mostra exatamente quais palavras pesaram na decisão e muitas vezes entrega um resultado difícil de superar.',
          analogyTitle: 'O índice remissivo de uma enciclopédia',
          analogyBody:
            'Para descobrir se uma página fala de culinária ou direito trabalhista, contar a palavra `"de"` não ajuda porque ela aparece em toda página. Já `"fermento"` ou `"rescisão"` aparecem em poucas páginas, e quando surgem várias vezes em um texto entregam o assunto de imediato. O TF-IDF transforma essa lógica em peso numérico, multiplicando a frequência local do termo no documento pela raridade dele na coleção inteira.',
          keyTakeaways: [
            'O TF-IDF combina a frequência local da palavra no documento (TF) com a raridade dela na coleção (IDF), gerando vetores esparsos normalizados.',
            'Incluir bigramas (`ngram_range=(1, 2)`) permite ao classificador linear separar `"gostei"` de `"não gostei"` sem perder velocidade.',
            'No `scikit-learn`, junte `TfidfVectorizer` e `LogisticRegression` dentro de um `Pipeline` para impedir que o vocabulário e o IDF vazem informação do teste para o treino.',
            'TF-IDF funciona muito bem com códigos exatos, jargões e bases pequenas na CPU; embeddings densos levam vantagem quando há paráfrases, sinônimos e palavras fora do vocabulário.',
          ],
        },
        sections: [
          {
            title: 'Pré-processamento, n-gramas e vetorização TF-IDF',
            body: `No processamento clássico de texto, cada documento vira um vetor em que cada coluna corresponde a um termo do vocabulário. Em vez de guardar apenas contagens brutas (Bag-of-Words), o **TF-IDF** (Term Frequency–Inverse Document Frequency) multiplica dois fatores: o **TF** (frequência do termo $t$ no documento $d$) e o **IDF** (raridade de $t$ na coleção de $N$ documentos). Termos que aparecem em quase todo texto perdem peso, enquanto termos específicos ganham destaque.

Dois cuidados simples melhoram bastante esse vetor sem encarecer o treino. O primeiro é incluir **n-gramas** (\`ngram_range=(1, 2)\`): além de palavras isoladas (unigramas), passamos a contar pares seguidos (bigramas) como \`"nao funcionou"\` ou \`"cartao clonado"\`, capturando negações e expressões compostas.

O segundo cuidado está na limpeza de **stopwords** (palavras funcionais como \`"de"\`, \`"para"\` e \`"não"\`). Padronizar minúsculas costuma ajudar, mas apagar stopwords com uma lista pronta pode estragar a tarefa: muitas listas removem \`"não"\`, \`"sem"\` e \`"nunca"\`, invertendo o sentido em análise de sentimento ou triagem de reclamações.`,
            callout: {
              type: 'warning',
              title: 'Cuidado ao remover stopwords no piloto automático',
              content:
                'Se você apagar `"não"` e `"nunca"` antes de vetorizar avaliações de loja, a frase `"não recomendo nunca"` vira apenas `"recomendo"`. Em tarefas onde negação ou contraste importam, prefira deixar o próprio IDF e os pesos da regressão logística baixarem o impacto das palavras comuns.',
            },
          },
          {
            title: 'Pipeline sem vazamento e métricas de classificação',
            body: `Juntar TF-IDF com Regressão Logística (ou Linear SVM) segue sendo o primeiro teste recomendado em triagem de chamados, filtro de spam e categorização de produtos ou notícias.

Para confiar nos números da avaliação, dois cuidados são essenciais. Primeiro, use sempre um **\`Pipeline\`** para evitar vazamento de dados (data leakage). Nunca rode \`vectorizer.fit_transform(X_todo)\` antes de separar treino e teste, porque isso deixa o vocabulário e os pesos IDF enxergarem o conjunto de teste antes da hora. Dentro de um \`Pipeline\`, o \`fit\` do vetorizador roda só no treino, e o teste passa apenas pelo \`transform\`.

Segundo, não pare na acurácia. Em bases reais desbalanceadas (como $80\\%$ de dúvidas comuns e $5\\%$ de fraudes), a acurácia esconde falhas na classe rara. Acompanhe a matriz de confusão, precisão, revocação e o **Macro-F1**, que tira a média simples do F1 entre as classes e dá o mesmo peso para as categorias raras.

Além de rodar em frações de segundo na CPU, esse modelo é fácil de auditar: ordenando os maiores coeficientes da Regressão Logística, você enxerga quais palavras estão puxando cada classe e detecta rápido se o modelo decorou um atalho indesejado, como o nome de um atendente ou uma data fixa.`,
            callout: {
              type: 'tip',
              title: 'Confira os pesos antes de colocar em produção',
              content:
                'Listar os dez termos com maior peso positivo por classe em uma Regressão Logística sobre TF-IDF funciona como uma auditoria rápida: se a classe "urgente" depender de um código interno do formulário em vez da mensagem do cliente, você encontra o vazamento na hora.',
            },
          },
          {
            title: 'Quando escolher TF-IDF ou embeddings densos',
            body: `Com a popularidade dos embeddings neurais e dos LLMs, muita gente trata o TF-IDF como peça de museu. Na engenharia do dia a dia, as duas famílias resolvem problemas diferentes e se complementam bem.

O TF-IDF (e o **BM25**, uma variante que limita o efeito de palavras repetidas demais e ajusta pelo comprimento do documento) costuma levar vantagem em três cenários: quando importam termos exatos e códigos como \`HTTP_504\`, \`NF-e\`, SKUs ou siglas técnicas que modelos genéricos diluem; quando há poucos exemplos bem rotulados com vocabulário marcado, onde TF-IDF com modelo linear e regularização $L_2$ resiste bem ao overfitting; e quando o orçamento pede latência de milissegundos na CPU sem GPU nem API externa.

Os embeddings densos e modelos pré-treinados ganham espaço quando o problema depende de sinônimos e paráfrases. Se o treino traz \`"fatura"\` e \`"boleto"\`, mas o cliente escreve \`"cobrança indevida no cartão"\`, o TF-IDF encontra quase zero sobreposição literal, enquanto embeddings pré-treinados colocam termos financeiros parecidos na mesma vizinhança. O mesmo vale para textos muito curtos, variados ou multilíngues.

Por isso, em sistemas modernos de busca e RAG (Semana 13), o caminho mais confiável costuma ser a **busca híbrida**, somando o escore lexical (TF-IDF ou BM25) com a similaridade semântica de embeddings densos.`,
            callout: {
              type: 'fun',
              title: 'Comece sempre pela linha de base simples',
              content:
                'Antes de subir uma GPU, monte TF-IDF com Regressão Logística em cerca de 15 linhas e registre o Macro-F1. Só pague o custo de infraestrutura, latência e manutenção de um modelo neural se ele mostrar ganho real acima dessa base.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Fórmula do TF-IDF suavizado e normalização L2',
          formulaLatex:
            '\\operatorname{tfidf}(t, d) = \\operatorname{tf}(t, d) \\cdot \\left(\\ln\\frac{1 + N}{1 + \\operatorname{df}(t)} + 1\\right), \\qquad \\hat{\\mathbf{v}}_d = \\frac{\\mathbf{v}_d}{\\|\\mathbf{v}_d\\|_2}',
          explanation:
            'O padrão do `TfidfVectorizer` no `scikit-learn` (`smooth_idf=True`, `norm="l2"`) soma $1$ no numerador e no denominador do logaritmo (como se houvesse um documento extra contendo todos os termos, evitando divisão por zero) e soma $+1$ fora do logaritmo para que termos presentes em todos os textos não fiquem com peso zero. Depois, cada vetor é dividido pela sua norma $L_2$ para que textos longos não dominem textos curtos apenas pelo tamanho.',
          symbolGlossary: [
            {
              symbol: '\\operatorname{tf}(t, d)',
              meaning: 'Contagem do termo $t$ dentro do documento $d$',
              intuition: 'Quantas vezes aquela palavra aparece no texto analisado.',
            },
            {
              symbol: 'N',
              meaning: 'Total de documentos no conjunto de treino',
              intuition: 'O tamanho da coleção usada para medir o quanto cada palavra é rara.',
            },
            {
              symbol: '\\operatorname{df}(t)',
              meaning: 'Quantidade de documentos do treino que contêm o termo $t$',
              intuition: 'Em quantos textos diferentes a palavra aparece pelo menos uma vez.',
            },
            {
              symbol: '\\hat{\\mathbf{v}}_d',
              meaning: 'Vetor TF-IDF do documento $d$ com comprimento unitário ($\\|\\hat{\\mathbf{v}}_d\\|_2 = 1$)',
              intuition: 'Permite comparar textos de tamanhos diferentes direto pelo produto escalar.',
            },
          ],
          workedExample: {
            title: 'Vetor TF-IDF completo de um documento à mão',
            steps: [
              'Considere $N = 3$ documentos curtos: $d_1 = \\text{"entrega atrasou muito"}$, $d_2 = \\text{"entrega rapida produto otimo"}$ e $d_3 = \\text{"produto chegou quebrado"}$.',
              'Contamos em quantos documentos ($\\operatorname{df}$) aparece cada termo de $d_1$: `"entrega"` está em $2$ documentos ($d_1, d_2$), `"atrasou"` está em $1$ ($d_1$) e `"muito"` está em $1$ ($d_1$).',
              'Calculamos o IDF suavizado: $\\operatorname{idf}(\\text{"entrega"}) = \\ln\\!\\left(\\frac{1 + 3}{1 + 2}\\right) + 1 = \\ln\\!\\left(\\frac{4}{3}\\right) + 1 \\approx 0{,}2877 + 1 = 1{,}2877$; e $\\operatorname{idf}(\\text{"atrasou"}) = \\operatorname{idf}(\\text{"muito"}) = \\ln\\!\\left(\\frac{1 + 3}{1 + 1}\\right) + 1 = \\ln(2) + 1 \\approx 0{,}6931 + 1 = 1{,}6931$.',
              'Como cada termo aparece $\\operatorname{tf} = 1$ vez em $d_1$, os pesos brutos de $d_1$ em (`"entrega"`, `"atrasou"`, `"muito"`) são $[1{,}2877,\\ 1{,}6931,\\ 1{,}6931]$, com $0$ nas demais colunas.',
              'Calculamos a norma $L_2$ de $d_1$: $\\|\\mathbf{v}_{d_1}\\|_2 = \\sqrt{1{,}2877^2 + 1{,}6931^2 + 1{,}6931^2} = \\sqrt{1{,}6581 + 2{,}8667 + 2{,}8667} = \\sqrt{7{,}3916} \\approx 2{,}7188$.',
              'Dividindo cada valor por $2{,}7188$: `"entrega"` $\\to 1{,}2877 / 2{,}7188 \\approx 0{,}4736$; `"atrasou"` $\\to 1{,}6931 / 2{,}7188 \\approx 0{,}6228$; `"muito"` $\\to 1{,}6931 / 2{,}7188 \\approx 0{,}6228$. Conferindo a norma: $0{,}4736^2 + 0{,}6228^2 + 0{,}6228^2 \\approx 1{,}0000$.',
            ],
            conclusion:
              'Mesmo com cada palavra aparecendo só uma vez em $d_1$, `"atrasou"` e `"muito"` recebem peso $31\\%$ maior ($0{,}6228$) do que `"entrega"` ($0{,}4736$) por serem mais raras na coleção.',
          },
        },
        codeExample: {
          title: 'TF-IDF, classificação de textos e embeddings em Python',
          language: 'python',
          description:
            'Conferimos o exemplo numérico de TF-IDF no `scikit-learn`, treinamos um `Pipeline` de classificação de chamados avaliado com Macro-F1 e ilustramos (com um pequeno espaço 3D escrito à mão, apenas didático) o contraste entre TF-IDF e embeddings em códigos exatos e paráfrases sem palavras em comum.',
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
            myth: 'Rodar `TfidfVectorizer().fit_transform(X)` na base inteira antes do `train_test_split` só encurta o código e não muda a avaliação.',
            reality:
              'Ajustar o vetorizador na base inteira provoca vazamento de dados (data leakage): palavras e frequências IDF do teste contaminam o treino e inflam as métricas de validação.',
          },
          {
            myth: 'Apagar todas as palavras de uma lista pronta de stopwords sempre melhora modelos clássicos de texto.',
            reality:
              'Listas genéricas costumam incluir palavras de negação (`"não"`, `"sem"`, `"nunca"`) e intensificadores decisivos para sentimento e intenção. Compare sempre com e sem remoção na validação.',
          },
          {
            myth: 'O TF-IDF reconhece sozinho que `"notebook"` e `"laptop"` querem dizer a mesma coisa.',
            reality:
              'O TF-IDF olha só a forma escrita das palavras: cada termo ocupa uma coluna ortogonal. Se o treino só tem `"notebook"` e o cliente escreve `"laptop"`, a interseção é zero, caso em que embeddings densos ajudam.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em uma base de $N = 100$ documentos, `"sistema"` aparece nos $100$ documentos e `"estorno"` aparece em apenas $4$. Como o IDF suavizado do `scikit-learn` compara as duas palavras?',
            options: [
              'Dá IDF $= 0$ para `"sistema"` e IDF negativo para `"estorno"` por ser menos comum.',
              'Dá o mesmo IDF igual a $1{,}0$ às duas porque a normalização L2 anula o peso IDF.',
              'Dá IDF maior para `"sistema"` porque a contagem total dela na base é muito maior.',
              'Dá IDF $= 1{,}0$ para `"sistema"` e cerca de $4{,}01$ para `"estorno"`.',
            ],
            correctIndex: 3,
            explanation:
              'Com a fórmula suavizada $\\ln((1 + N)/(1 + \\operatorname{df})) + 1$, `"sistema"` fica com $\\ln(101/101) + 1 = 1{,}0$ e `"estorno"` fica com $\\ln(101/5) + 1 \\approx 3{,}0057 + 1 = 4{,}0057$, valorizando o termo raro.',
          },
          {
            question:
              'Por que juntamos `TfidfVectorizer` e `LogisticRegression` em um `Pipeline` ao rodar validação cruzada ou divisão treino e teste?',
            options: [
              'Para converter vetores esparsos TF-IDF em embeddings densos de 300 dimensões.',
              'Para ajustar vocabulário e IDF só no treino de cada dobra, sem vazar o teste.',
              'Porque a `LogisticRegression` não aceita matrizes esparsas fora de um `Pipeline`.',
              'Para apagar sozinho stopwords de negação em português antes de contar bigramas.',
            ],
            correctIndex: 1,
            explanation:
              'O `Pipeline` faz o `fit` do `TfidfVectorizer` rodar apenas sobre o treino (ou cada dobra de treino na validação cruzada), mantendo o teste isolado até a etapa de `transform`.',
          },
          {
            question:
              'Em qual situação prática começar com TF-IDF e modelo linear costuma fazer mais sentido do que usar logo embeddings de um modelo neural grande?',
            options: [
              'Quando clientes escrevem em idiomas diferentes dos textos presentes no treino.',
              'Quando treino e teste quase não dividem palavras e dependem de muitos sinônimos.',
              'Quando há códigos exatos, poucos dados e exigência de baixa latência na CPU.',
              'Quando a tarefa pede traduzir textos longos mantendo concordância entre parágrafos.',
            ],
            correctIndex: 2,
            explanation:
              'O TF-IDF se sai muito bem em buscas por termos literais (códigos, SKUs e siglas), roda em milissegundos na CPU e deixa você auditar os pesos de cada palavra, enquanto embeddings levam vantagem em paráfrases e múltiplos idiomas.',
          },
        ],
        exercises: [
          {
            prompt:
              'Em uma coleção de $N = 9$ documentos, `"fraude"` aparece em $\\operatorname{df} = 1$ documento e `"cliente"` aparece em $\\operatorname{df} = 4$ documentos. Usando o IDF suavizado do `scikit-learn` ($\\ln\\frac{1+N}{1+\\operatorname{df}} + 1$), calcule o IDF de cada termo e o vetor TF-IDF normalizado $L_2$ do documento `"cliente fraude fraude"` ($\\operatorname{tf}(\\text{"cliente"}) = 1$, $\\operatorname{tf}(\\text{"fraude"}) = 2$).',
            hint: 'Calcule primeiro $\\ln(10/2) + 1$ e $\\ln(10/5) + 1$, multiplique pelas contagens TF e divida pela norma euclidiana.',
            solution:
              '$\\operatorname{idf}(\\text{"fraude"}) = \\ln(10/2) + 1 = \\ln(5) + 1 \\approx 1{,}6094 + 1 = 2{,}6094$. $\\operatorname{idf}(\\text{"cliente"}) = \\ln(10/5) + 1 = \\ln(2) + 1 \\approx 0{,}6931 + 1 = 1{,}6931$. Vetor bruto: $\\text{cliente} = 1 \\times 1{,}6931 = 1{,}6931$; $\\text{fraude} = 2 \\times 2{,}6094 = 5{,}2189$. Norma $L_2$: $\\sqrt{1{,}6931^2 + 5{,}2189^2} = \\sqrt{2{,}8667 + 27{,}2367} = \\sqrt{30{,}1034} \\approx 5{,}4867$. Vetor normalizado: $\\text{cliente} \\approx 1{,}6931 / 5{,}4867 = 0{,}3086$ e $\\text{fraude} \\approx 5{,}2189 / 5{,}4867 = 0{,}9512$.',
          },
          {
            prompt:
              'Explique por que Bag-of-Words com apenas unigramas não separa `"o filme nao foi excelente mas a trilha foi incrivel"` de `"a trilha nao foi excelente mas o filme foi incrivel"`, e mostre como `ngram_range=(1, 2)` ajuda em parte.',
            hint: 'Compare as palavras soltas (unigramas) e os pares vizinhos (bigramas) das duas frases.',
            solution:
              'Com apenas unigramas, as duas frases têm exatamente as mesmas palavras e contagens (`o`, `a`, `filme`, `trilha`, `nao`, `excelente`, `mas`, `incrivel` uma vez cada, e `foi` duas vezes). Os vetores saem idênticos, e o modelo não distingue quem recebeu `"nao"` nem `"incrivel"`. Com `ngram_range=(1, 2)`, aparecem bigramas diferentes como `"filme nao"` e `"trilha foi"` na primeira frase contra `"trilha nao"` e `"filme foi"` na segunda, recuperando parte da ordem local, embora relações mais distantes (como ligar o substantivo a `"incrivel"`) ainda peçam modelos sequenciais ou Transformers.',
          },
          {
            prompt:
              'Um classificador de chamados tem três classes no teste: `duvida` (80 casos, F1 $= 0{,}92$), `cobranca` (15 casos, F1 $= 0{,}60$) e `fraude` (5 casos, F1 $= 0{,}20$). Calcule o Macro-F1 e o Weighted-F1 (ponderado pelo suporte) e explique qual dos dois denuncia melhor a falha em `fraude`.',
            hint: 'Macro-F1 é a média simples dos três valores; Weighted-F1 pondera cada F1 pela fração de casos no teste ($100$ no total).',
            solution:
              '$\\text{Macro-F1} = \\frac{0{,}92 + 0{,}60 + 0{,}20}{3} = \\frac{1{,}72}{3} \\approx 0{,}5733$. $\\text{Weighted-F1} = 0{,}80(0{,}92) + 0{,}15(0{,}60) + 0{,}05(0{,}20) = 0{,}736 + 0{,}090 + 0{,}010 = 0{,}8360$. O Weighted-F1 ($0{,}836$) parece alto porque `duvida` responde por $80\\%$ dos casos, enquanto o Macro-F1 ($0{,}573$) expõe logo que o desempenho em `fraude` ($0{,}20$) está muito baixo.',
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
