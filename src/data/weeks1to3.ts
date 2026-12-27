import type { Week } from '../types/course';

export const weeks1to3: Week[] = [
  // ============================================================================
  // SEMANA 1: Fundações da IA e álgebra linear
  // ============================================================================
  {
    id: 1,
    slug: 'fundacoes-algebra-linear',
    phase: 'Fundações',
    title: 'Fundações da IA e álgebra linear',
    subtitle:
      'Como programas passaram a aprender com dados e como texto e imagem viram números.',
    estimatedHours: '6–8 horas',
    difficulty: 'Iniciante',
    accent: 'indigo',
    mathPrereq:
      'Aritmética básica: somar, multiplicar e ler um gráfico com eixos X e Y.',
    learningGoals: [
      'Separar IA simbólica, aprendizado de máquina, redes profundas e modelos generativos ao longo da história (1950–2026).',
      'Representar textos, imagens e cadastros como vetores e medir semelhança com produto escalar e cosseno.',
      'Entender matrizes como transformações do espaço e usar tensores e lotes de dados em GPUs.',
      'Passar contas de vetores e matrizes direto para código vetorizado em Python com NumPy.',
    ],
    recommendedPlaygroundId: 'math-gradient',
    pythonLabId: 'lab-w1',
    clusterVmId: 'vm-math-01',
    lessons: [
      // ------------------------------------------------------------------------
      // AULA 1.1
      // ------------------------------------------------------------------------
      {
        id: 'w1-l1',
        weekId: 1,
        number: '1.1',
        title: 'Como a máquina passou a aprender',
        tagline:
          'Separe os tipos de aprendizado de máquina e veja como um neurônio decide somando pesos.',
        durationMin: 35,
        intuition: {
          hook: 'Tente escrever todas as regras para reconhecer um gato numa foto. Orelha pontuda? Raposa também tem. Bigode? Some quando a foto está escura. Com uma criança ninguém escreve um manual: você mostra exemplos dizendo o que é gato e o que é cachorro, e ela pega o padrão sozinha.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'IA, Machine Learning, Deep Learning e IA generativa ficam um dentro do outro, do campo mais amplo ao mais específico.',
            'No aprendizado de máquina o programa ajusta seus parâmetros olhando dados, em quatro formatos: supervisionado, não supervisionado, autossupervisionado e por reforço.',
            'O salto de 2012 a 2026 juntou bases enormes, GPUs paralelas e arquiteturas que escalam bem, como os Transformers.',
            'Boa parte dos modelos atuais se resume a uma função $f_{\\theta}(x)$, em que $\\theta$ (teta, visto na Semana 0) reúne os pesos ajustáveis.',
          ],
        },
        sections: [
          {
            title: 'Quatro camadas da IA e quatro jeitos de aprender',
            body: `No noticiário, tudo recebe o mesmo nome de "Inteligência Artificial", de uma fórmula de planilha até um modelo que escreve código e gera vídeo. Vale separar o que fica dentro do quê antes de programar.

O campo mais amplo é a **Inteligência Artificial (IA)**: qualquer técnica para fazer o computador executar tarefas ligadas à inteligência, incluindo buscadores de rota em mapas e programas clássicos de xadrez. Dentro dela está o **Machine Learning** (aprendizado de máquina), em que o programa descobre padrões nos dados em vez de seguir regras fixas escritas por uma pessoa.

Dentro do Machine Learning fica o **Deep Learning** (aprendizado profundo), baseado em redes neurais com muitas camadas empilhadas. Em vez de alguém programar regras para contar bordas numa foto, as próprias camadas aprendem representações passo a passo: de pixels $\\to$ bordas $\\to$ texturas $\\to$ olhos $\\to$ rostos. E dentro do Deep Learning estão a **IA generativa** e os modelos de fundação (como LLMs, modelos de difusão e sistemas multimodais), treinados em larga escala para gerar texto, código, áudio, imagem e sequências de ações, e não só classificar entradas.

No Machine Learning, o que muda entre os quatro tipos de aprendizado é o que o programa recebe:
- No aprendizado supervisionado, entregamos dados junto com a resposta certa (rótulos), como e-mails já marcados como spam ou preços de imóveis.
- No não supervisionado, entregamos só os dados, sem rótulo, e o algoritmo busca estrutura por conta própria, como agrupar clientes parecidos ou comprimir colunas repetidas (Aula 3.5).
- No autossupervisionado (self-supervised), o próprio dado vira o gabarito, como esconder a próxima palavra de uma frase e treinar o modelo para adivinhá-la, que é a base do pré-treino de LLMs.
- No aprendizado por reforço (reinforcement learning), um agente age num ambiente e aprende por tentativa e erro a partir de recompensas e penalidades acumuladas ao longo do tempo, como em jogos, robótica e alinhamento de LLMs (Semana 9).

Na programação comum, você escreve as regras. No aprendizado de máquina, você prepara os dados, escolhe a arquitetura e define o objetivo, e a otimização ajusta os parâmetros.`,
            callout: {
              type: 'tip',
              title: 'Quando não usar aprendizado de máquina',
              content:
                'Para calcular o imposto de uma nota fiscal, 15 linhas de código comum resolvem e nunca erram. Machine Learning faz sentido quando ninguém consegue escrever as regras na mão, como entender voz com sotaque, pegar fraudes sutis ou traduzir textos.',
            },
          },
          {
            title: 'Dos invernos da IA aos modelos atuais',
            body: `A história da área alternou momentos de euforia com dois períodos de corte de verba, chamados de **Invernos da IA**, sempre que as promessas passaram na frente do que a matemática e os computadores da época conseguiam entregar.

Entre 1943 e 1958 nasceram as primeiras bases. Em 1943, Warren McCulloch e Walter Pitts propuseram o primeiro modelo matemático de neurônio artificial, com lógica e pesos fixos (sem aprendizado). Em 1950, Alan Turing propôs o Jogo da Imitação, hoje conhecido como Teste de Turing. Em 1956, a Conferência de Dartmouth batizou a área de Artificial Intelligence. Logo depois, em 1957–1958, Frank Rosenblatt criou o **Perceptron**, o primeiro neurônio artificial capaz de aprender seus pesos a partir de exemplos.

O primeiro inverno veio entre 1969 e 1980. Em 1969, Marvin Minsky e Seymour Papert provaram que um Perceptron de uma só camada não resolve problemas que não podem ser separados por uma reta, como a porta lógica XOR. Isso, somado a resultados fracos em tradução automática e cortes de financiamento nos anos 1970 (como o Relatório Lighthill, em 1973), esfriou a pesquisa em redes neurais.

Nos anos 1980, empresas apostaram nos Sistemas Especialistas, feitos de milhares de regras lógicas escritas à mão. No fim dos anos 1980 e início dos anos 1990, manter essas regras ficou caro e frágil demais, trazendo o segundo inverno. Em paralelo, em 1986, Rumelhart, Hinton e Williams popularizaram o **Backpropagation** (retropropagação), que permitiu treinar redes com várias camadas, e em 1989 surgiu a rede convolucional LeNet.

Dos anos 1990 até 2011, métodos estatísticos clássicos como SVMs e Random Forests lideraram os projetos práticos. Redes profundas ainda esbarravam na falta de bases grandes e de hardware paralelo acessível. Em 2012, a rede AlexNet, treinada em GPUs de videogame, venceu a competição ImageNet com folga e abriu a fase atual do Deep Learning. Em 2017, o artigo Attention Is All You Need apresentou o Transformer, com atenção paralela, substituindo redes recorrentes lentas e destravando o crescimento dos modelos de linguagem.

De 2020 a 2026, experimentos mostraram que aumentar juntos parâmetros, dados e computação melhora o resultado de maneira previsível (as Scaling Laws). Entre 2023 e 2026 ganharam força os modelos multimodais (texto, imagem, áudio e vídeo no mesmo sistema), arquiteturas esparsas como Mixture-of-Experts, agentes ligados a ferramentas e o test-time compute, em que o modelo usa computação extra na hora da resposta para planejar e checar hipóteses.`,
            callout: {
              type: 'fun',
              title: 'O caso do problema XOR',
              content:
                'Um único Perceptron só traça uma linha reta num plano. No XOR, os pontos positivos ficam em $(0,1)$ e $(1,0)$ e os negativos em $(0,0)$ e $(1,1)$, impossíveis de separar com uma única reta. Uma única camada oculta com dois neurônios já resolve o problema, mas a crítica de 1969 esfriou a área por quase duas décadas.',
            },
          },
          {
            title: 'Aprender é ajustar parâmetros de uma função',
            body: `Por trás de tantos nomes (LLMs, modelos de difusão, CNNs, Transformers, XGBoost), quase todo o aprendizado supervisionado e autossupervisionado se apoia em três peças.

A primeira é um modelo parametrizado $\\hat{y} = f_{\\theta}(x)$. Pense numa mesa de som com vários botões giratórios. Os ajustes desses botões são os **parâmetros** (ou pesos), agrupados na letra grega $\\theta$ (lê-se teta, vista na Semana 0). Um modelo pequeno tem 3 parâmetros; um LLM de grande porte tem centenas de bilhões. Ao receber uma entrada $x$, a função combina $x$ com $\\theta$ e devolve uma previsão $\\hat{y}$.

A segunda é a **função de perda** (loss) $\\mathcal{L}(\\hat{y}, y)$. Ela dá uma nota numérica para a distância entre a previsão $\\hat{y}$ e o alvo $y$. Perda perto de $0$ quer dizer acerto; perda alta quer dizer erro grande. No aprendizado não supervisionado e por reforço, esse placar dá lugar a outros objetivos, como compactar grupos ou acumular recompensas.

A terceira é o **otimizador**, o algoritmo que olha para a perda e decide para qual lado girar cada botão de $\\theta$ para diminuir o erro na rodada seguinte. O curso inteiro existe para dominar essas três peças. Nas próximas aulas da Semana 1, vamos transformar dados comuns ($x$) em vetores e matrizes que essa função consegue calcular.`,
            callout: {
              type: 'math',
              title: 'O que liga 1957 aos modelos de hoje',
              content:
                'O Perceptron de 1957 já fazia a conta básica de um neurônio atual: multiplicar cada entrada $x_i$ por um peso $w_i$, somar um deslocamento (viés $b$) e aplicar uma regra de decisão. Um Transformer atual junta bilhões dessas contas lineares com funções não lineares suaves e atenção.',
            },
          },
        ],
        mathDeepDive: {
          title: 'O Perceptron, primeiro neurônio que aprende',
          formulaLatex:
            '\\hat{y} = \\text{step}\\!\\left(\\sum_{i=1}^{n} w_i x_i + b\\right) = \\text{step}(\\mathbf{w}^\\top \\mathbf{x} + b)',
          explanation:
            'Diferente do neurônio de McCulloch–Pitts (1943), que tinha pesos fixos, o Perceptron de Rosenblatt (1957–1958) aprende seus pesos com exemplos. Ele recebe $n$ entradas ($x_1, \\dots, x_n$), multiplica cada uma por um peso $w_i$ e soma tudo, como indica o somatório $\\sum_{i=1}^{n}$ (visto na Semana 0): $w_1 x_1 + w_2 x_2 + \\cdots + w_n x_n$. A forma curta $\\mathbf{w}^\\top \\mathbf{x}$ (transposto de $\\mathbf{w}$ vezes $\\mathbf{x}$) escreve essa mesma soma ponderada, que é o produto escalar da Aula 1.2. Depois somamos um viés ($b$) para formar a pontuação $z$: se $z \\ge 0$, a saída é $1$ (sim); se $z < 0$, a saída é $0$ (não).',
          symbolGlossary: [
            {
              symbol: '\\hat{y}',
              meaning: 'Previsão do modelo (saída binária 0 ou 1)',
              intuition:
                'O chapéu no $y$ separa o valor previsto pelo modelo do valor real $y$.',
            },
            {
              symbol: '\\sum_{i=1}^{n}',
              meaning: 'Somatório com o índice $i$ indo de $1$ até $n$',
              intuition:
                'Forma curta de somar vários termos: $\\sum_{i=1}^{3} w_i x_i = w_1 x_1 + w_2 x_2 + w_3 x_3$.',
            },
            {
              symbol: '\\mathbf{w}^\\top \\mathbf{x}',
              meaning: 'Produto escalar entre os pesos $\\mathbf{w}$ e as entradas $\\mathbf{x}$',
              intuition:
                'Escrita compacta de $\\sum_{i=1}^{n} w_i x_i$; o símbolo $^\\top$ (transposto) alinha os vetores para multiplicar.',
            },
            {
              symbol: 'x_i',
              meaning: 'Valor da $i$-ésima característica (feature) de entrada',
              intuition:
                'Uma medida numérica do caso, como a nota de um filme, a idade ou o brilho de um pixel.',
            },
            {
              symbol: 'w_i',
              meaning: 'Peso (weight) ligado à entrada $x_i$',
              intuition:
                'Mostra se $x_i$ puxa a decisão para sim (positivo), para não (negativo) ou não conta (zero).',
            },
            {
              symbol: 'b',
              meaning: 'Viés (bias ou intercepto)',
              intuition:
                'Ponto de partida do neurônio antes de olhar as entradas; funciona como o nível mínimo de exigência para dizer sim.',
            },
            {
              symbol: '\\text{step}(z)',
              meaning: 'Função degrau: devolve $1$ se $z \\ge 0$ e $0$ se $z < 0$',
              intuition:
                'Um interruptor que transforma qualquer pontuação $z$ numa escolha entre sim e não.',
            },
          ],
          workedExample: {
            title: 'Decidir se você assiste a um filme hoje',
            steps: [
              'Considere um Perceptron com 3 entradas: $x_1$ é a nota dos amigos (0 a 10), $x_2$ indica se o filme é do seu gênero favorito ($1$ sim, $0$ não) e $x_3$ é a duração em horas.',
              'Use pesos que refletem seu gosto: $w_1 = 0.5$ (valoriza notas boas), $w_2 = 2.0$ (gosta muito do gênero favorito), $w_3 = -1.0$ (evita filmes longos) e viés $b = -3.0$ (exigência mínima).',
              'Para o Filme A ($x_1 = 9$, $x_2 = 1$, $x_3 = 2.5$), fazemos a soma ponderada: $z = (0.5)(9) + (2.0)(1) + (-1.0)(2.5) + (-3.0) = 4.5 + 2.0 - 2.5 - 3.0 = +1.0$.',
              'Como $z = +1.0 \\ge 0$, o degrau devolve $\\hat{y} = \\text{step}(+1.0) = 1$, ou seja, assistir.',
              'Para o Filme B, igual ao primeiro mas bem mais longo ($x_1 = 9$, $x_2 = 1$, $x_3 = 4.0$), temos $z = 4.5 + 2.0 - 4.0 - 3.0 = -0.5$. Como $z < 0$, $\\hat{y} = \\text{step}(-0.5) = 0$, então fica para outro dia.',
            ],
            conclusion:
              'Sem escrever nenhum `if/else` com regras de filme, o neurônio pesa prós e contras na mesma soma e decide olhando só o sinal do resultado.',
          },
        },
        codeExample: {
          title: 'Treinar um Perceptron para a porta lógica AND',
          language: 'python',
          description:
            'Em vez de programar a regra "devolva 1 só quando as duas entradas forem 1", iniciamos $w$ e $b$ zerados e deixamos o Perceptron descobrir esses números a partir dos 4 exemplos.',
          code: `import numpy as np

# Dados de treino da porta lógica AND: só retorna 1 quando x1=1 e x2=1
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([0, 0, 0, 1])

# Começamos sem saber nada (pesos e viés zerados)
w = np.zeros(2)
b = 0.0
lr = 0.5  # taxa de aprendizado

for epoch in range(1, 11):
    erros = 0
    for xi, alvo in zip(X, y):
        z = np.dot(w, xi) + b
        pred = 1 if z >= 0 else 0
        erro = alvo - pred
        if erro != 0:
            # Regra de atualização do Perceptron (Rosenblatt, 1957)
            w += lr * erro * xi
            b += lr * erro
            erros += 1
    if erros == 0:
        print(f"Convergiu na época {epoch}!")
        break

print(f"Pesos aprendidos: w=[{w[0]:.1f}, {w[1]:.1f}], b={b:.1f}")
for xi, alvo in zip(X, y):
    z = np.dot(w, xi) + b
    pred = 1 if z >= 0 else 0
    print(f"Entrada [{int(xi[0])}, {int(xi[1])}] -> z={z:+.1f} -> pred={pred} (alvo={alvo})")`,
          expectedOutput: `Convergiu na época 6!
Pesos aprendidos: w=[1.0, 0.5], b=-1.5
Entrada [0, 0] -> z=-1.5 -> pred=0 (alvo=0)
Entrada [0, 1] -> z=-1.0 -> pred=0 (alvo=0)
Entrada [1, 0] -> z=-0.5 -> pred=0 (alvo=0)
Entrada [1, 1] -> z=+0.0 -> pred=1 (alvo=1)`,
        },
        commonPitfalls: [
          {
            myth: 'Modelos de IA pensam, sentem ou entendem o mundo como um cérebro humano.',
            reality:
              'Redes neurais têm inspiração livre no cérebro, mas são funções matemáticas ajustadas em dados com GPUs. Tratá-las como matemática, sem misticismo, ajuda muito mais na hora de corrigir erros.',
          },
          {
            myth: 'Deep Learning e LLMs são sempre a melhor escolha para qualquer problema de dados.',
            reality:
              'Em planilhas de crédito, vendas ou regras exatas de negócio, modelos clássicos (como Gradient Boosting) ou código comum costumam custar menos, rodar mais rápido e acertar mais.',
          },
          {
            myth: 'Preciso dominar cálculo avançado e álgebra abstrata antes de programar IA.',
            reality:
              'Você aprende melhor alternando intuição visual, contas pequenas no papel e código em Python, como faremos ao longo das próximas semanas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual frase descreve corretamente os tipos de aprendizado dentro do Machine Learning?',
            options: [
              'Supervisionado usa rótulos, não supervisionado busca padrões sem rótulo, autossupervisionado cria o alvo do dado e reforço usa recompensas.',
              'Todo método de Machine Learning precisa de respostas rotuladas por humanos, pois sem gabarito pronto o algoritmo não atualiza pesos.',
              'Programação comum e aprendizado supervisionado fazem o mesmo trabalho, trocando apenas o tipo de computador e a linguagem usada.',
              'Aprendizado por reforço e não supervisionado são nomes para o mesmo processo, já que ambos descartam objetivos e sorteiam pesos.',
            ],
            correctIndex: 0,
            explanation:
              'Só o aprendizado supervisionado depende de rótulos prontos. O campo também cobre padrões sem rótulo (não supervisionado), alvos vindos do próprio dado (autossupervisionado) e recompensas num ambiente (por reforço).',
          },
          {
            question:
              'Por que o Perceptron de uma única camada (Rosenblatt, 1957–1958) não resolve o problema XOR?',
            options: [
              'Porque sua regra de atualização aceita apenas números inteiros positivos e trava quando algum peso fica negativo.',
              'Porque o neurônio de McCulloch–Pitts aceitava só uma entrada por vez e não representava pares $(x_1, x_2)$ no plano.',
              'Porque um único neurônio linear só traça uma reta, e os pontos das duas classes do XOR não se separam por uma reta.',
              'Porque a função degrau trava o viés $b$ em zero durante o treino, obrigando toda fronteira a passar pela origem.',
            ],
            correctIndex: 2,
            explanation:
              'Um neurônio linear define uma única reta $\\mathbf{w}^\\top \\mathbf{x} + b = 0$. Como no XOR as classes ficam em cantos opostos do quadrado, nenhuma reta separa os dois grupos; é preciso pelo menos uma camada oculta não linear.',
          },
          {
            question:
              'No Perceptron $\\hat{y} = \\text{step}(\\mathbf{w}^\\top \\mathbf{x} + b)$, para que serve o viés $b$?',
            options: [
              'Dividir a soma ponderada $\\mathbf{w}^\\top \\mathbf{x}$ pelo total de exemplos para impedir que $z$ cresça demais.',
              'Substituir os pesos $w_i$ quando alguma entrada vem faltando, evitando que a conta devolva erro numérico.',
              'Controlar o tamanho do passo de atualização dos pesos $w_i$ toda vez que o modelo erra um exemplo no treino.',
              'Deslocar a fronteira de decisão para fora da origem, ajustando o quanto o neurônio exige para responder sim.',
            ],
            correctIndex: 3,
            explanation:
              'O viés $b$ tira a linha de decisão da origem. Sem ele, toda fronteira precisaria passar por $(0,0)$, reduzindo muito os padrões que o neurônio consegue separar.',
          },
        ],
        references: [
          {
            title: 'Goodfellow, Bengio & Courville — Deep Learning (MIT Press, livro aberto)',
            url: 'https://www.deeplearningbook.org/',
            kind: 'livro',
          },
          {
            title: 'Vaswani et al. (2017) — Attention Is All You Need (arXiv:1706.03762)',
            url: 'https://arxiv.org/abs/1706.03762',
            kind: 'paper',
          },
          {
            title: 'Zhang, Lipton, Li & Smola — Dive into Deep Learning (livro aberto)',
            url: 'https://d2l.ai/',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 1.2
      // ------------------------------------------------------------------------
      {
        id: 'w1-l2',
        weekId: 1,
        number: '1.2',
        title: 'Vetores, produto escalar e semelhança',
        tagline:
          'Você vai transformar dados em vetores e medir semelhança com produto escalar e cosseno.',
        durationMin: 40,
        intuition: {
          hook: 'Quem escuta Chico Buarque costuma receber sugestões de Caetano Veloso, e um buscador sabe que "cachorro" combina mais com "filhote" do que com "geladeira". Palavras e músicas não trazem números escritos nelas. Para o computador comparar significado, cada item primeiro vira uma lista de coordenadas no espaço.',
          analogyTitle: 'Um mapa de sabores',
          analogyBody:
            'Coloque comidas num gráfico com dois eixos de 0 a 10: o horizontal mede o quanto o prato é doce, e o vertical mede o quanto é crocante. O brigadeiro fica em $(9, 1)$, a batata chips em $(1, 9)$ e o pé-de-moleque em $(8, 8)$. Comidas parecidas caem próximas nesse mapa. Um vetor de embedding faz o mesmo com 1.536 eixos aprendidos dos dados, guardando nuances de assunto, tom e contexto em coordenadas numéricas.',
          keyTakeaways: [
            'Um vetor $\\mathbf{v} \\in \\mathbb{R}^d$ (lista de $d$ números reais, vista na Semana 0) guarda dados no código e pode ser lido como uma seta saindo da origem.',
            'O produto escalar ($\\mathbf{u} \\cdot \\mathbf{v}$) mede o alinhamento entre dois vetores e aparece dentro da atenção dos Transformers.',
            'A similaridade de cosseno divide o produto escalar pelos comprimentos dos vetores, comparando só a direção e ignorando o tamanho.',
            'Quando normalizamos os vetores para comprimento $1$ (vetores unitários), produto escalar e similaridade de cosseno dão o mesmo número.',
          ],
        },
        sections: [
          {
            title: 'O que é um vetor nos modelos de IA',
            body: `Na escola, vetores costumam aparecer como setas de força num plano $2\\text{D}$. Em inteligência artificial, um **vetor** $\\mathbf{v} \\in \\mathbb{R}^d$ (uma lista ordenada de $d$ números reais, notação da Semana 0) é o jeito padrão de descrever qualquer coisa com números:
- O cadastro de um cliente num banco: $[\\text{idade}, \\text{renda}, \\text{tempo\\_de\\_conta}, \\text{score}] \\in \\mathbb{R}^4$.
- Uma palavra ou frase (chamada de **embedding**): um vetor em $\\mathbb{R}^{768}$ ou $\\mathbb{R}^{3072}$ cujas posições capturam padrões de uso aprendidos em textos.
- Uma imagem pequena de $28 \\times 28$ pixels em tons de cinza: aberta em fila, vira $784$ valores de brilho em $\\mathbb{R}^{784}$.

Todo vetor tem duas características: direção (para onde aponta) e comprimento, chamado de **norma** (ou magnitude). A mais comum é a norma euclidiana ($L_2$), que aplica o teorema de Pitágoras para $d$ dimensões:

$$\\|\\mathbf{v}\\|_2 = \\sqrt{v_1^2 + v_2^2 + \\cdots + v_d^2}$$

Ao dividir um vetor pela própria norma, obtemos um **vetor unitário** $\\hat{\\mathbf{v}} = \\frac{\\mathbf{v}}{\\|\\mathbf{v}\\|_2}$, que tem comprimento exatamente $1$ e mantém a mesma direção do vetor original.`,
            callout: {
              type: 'tip',
              title: 'Como lidar com milhares de dimensões',
              content:
                'Ninguém consegue desenhar um espaço de 4 dimensões na cabeça, quanto mais de 1.536. Na prática, usamos setas e ângulos em 2D ou 3D para construir a intuição, porque soma, norma e produto escalar seguem exatamente as mesmas fórmulas para qualquer dimensão $d$.',
            },
          },
          {
            title: 'Produto escalar para medir alinhamento',
            body: `Para saber se dois vetores $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^d$ apontam para lados parecidos, multiplicamos cada posição correspondente e somamos os resultados. Essa conta é o **produto escalar** (dot product):

$$\\mathbf{u} \\cdot \\mathbf{v} = \\sum_{i=1}^{d} u_i v_i = \\|\\mathbf{u}\\|_2 \\, \\|\\mathbf{v}\\|_2 \\cos\\theta$$

A segunda igualdade liga a conta numérica à geometria das setas e do ângulo $\\theta$ entre elas. O sinal do produto escalar já conta o que está acontecendo:
- Quando $\\mathbf{u} \\cdot \\mathbf{v} > 0$, o ângulo é agudo ($\\theta < 90^\\circ$) e os vetores apontam para direções parecidas.
- Quando $\\mathbf{u} \\cdot \\mathbf{v} = 0$, o ângulo é reto ($\\theta = 90^\\circ$); os vetores são ortogonais e não têm projeção um sobre o outro.
- Quando $\\mathbf{u} \\cdot \\mathbf{v} < 0$, o ângulo é obtuso ($\\theta > 90^\\circ$) e as setas apontam em sentidos geometricamente contrários.

Fique atento a um detalhe sobre embeddings de texto: cosseno ou produto escalar negativo não quer dizer palavras antônimas. Pares como "quente" e "frio" ou "bom" e "ruim" aparecem quase nos mesmos contextos ("o café está ___"), então costumam ter similaridade de cosseno alta e positiva.

Mais à frente, nos Transformers, o mecanismo de Self-Attention decide quais palavras da frase conversam mais entre si calculando exatamente produtos escalares entre vetores de consulta (Query) e chave (Key): $Q K^\\top$.`,
            callout: {
              type: 'math',
              title: 'O produto escalar como sombra',
              content:
                'Com a luz batendo perpendicularmente sobre a seta $\\mathbf{v}$, a sombra que $\\mathbf{u}$ projeta sobre $\\mathbf{v}$ tem comprimento $\\|\\mathbf{u}\\|_2 \\cos\\theta$. Assim, o produto escalar mede quanto de $\\mathbf{u}$ avança na direção de $\\mathbf{v}$, multiplicado pelo tamanho de $\\mathbf{v}$.',
            },
          },
          {
            title: 'Similaridade de cosseno e distância euclidiana',
            body: `Considere uma busca por significado (como um banco vetorial usado em RAG, Retrieval-Augmented Generation) que representa textos pela contagem das palavras "futebol" e "gol":
- Documento A (uma nota curta): menciona "futebol" 2 vezes e "gol" 1 vez $\\to \\mathbf{a} = [2, 1]$.
- Documento B (um livro): menciona "futebol" 200 vezes e "gol" 100 vezes $\\to \\mathbf{b} = [200, 100]$.

Os dois textos tratam do mesmo assunto na mesma proporção, porque $\\mathbf{b} = 100 \\cdot \\mathbf{a}$ e ambos apontam na mesma direção ($\\theta = 0^\\circ$). Mesmo assim, a distância euclidiana $\\|\\mathbf{a} - \\mathbf{b}\\|_2$ dá cerca de $\\approx 221.4$, um número alto que faria o buscador achar os textos distantes.

A **similaridade de cosseno** corrige isso dividindo o produto escalar pelas normas dos dois vetores. O resultado fica sempre no intervalo $[-1, +1]$: vale $+1$ para a mesma direção ($\\theta = 0^\\circ$), vale $0$ quando os vetores são perpendiculares ($\\theta = 90^\\circ$, sem sobreposição linear) e vale $-1$ em direções exatamente opostas ($\\theta = 180^\\circ$).

Em produção, bancos vetoriais costumam normalizar todos os embeddings para norma $1$ na hora de gravar. Depois disso, basta um produto escalar direto na busca para obter a similaridade de cosseno exata.`,
            callout: {
              type: 'warning',
              title: 'Cuidado com o vetor nulo',
              content:
                'Se um vetor tiver só zeros ($\\mathbf{0} = [0, 0, \\dots, 0]$), sua norma vale $0$ e a fórmula do cosseno divide por zero, gerando `NaN` no NumPy e no PyTorch. No código, proteja o denominador somando um valor mínimo $\\epsilon = 10^{-8}$: `np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-8)`.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Similaridade de cosseno entre dois vetores',
          formulaLatex:
            '\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{v}) = \\frac{\\mathbf{u} \\cdot \\mathbf{v}}{\\|\\mathbf{u}\\|_2 \\, \\|\\mathbf{v}\\|_2} = \\frac{\\sum_{i=1}^{d} u_i v_i}{\\sqrt{\\sum_{i=1}^{d} u_i^2} \\, \\sqrt{\\sum_{i=1}^{d} v_i^2}}',
          explanation:
            'Essa fórmula calcula o cosseno do ângulo $\\theta$ entre dois vetores em $d$ dimensões. O numerador mede o alinhamento bruto pelo produto escalar, e o denominador cancela o tamanho das duas setas para comparar só a direção.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{u}, \\mathbf{v}',
              meaning: 'Dois vetores de características ou embeddings em $\\mathbb{R}^d$',
              intuition:
                'Por exemplo, o vetor da pergunta digitada e o vetor de um trecho de documento.',
            },
            {
              symbol: '\\mathbf{u} \\cdot \\mathbf{v}',
              meaning: 'Produto escalar entre $\\mathbf{u}$ e $\\mathbf{v}$',
              intuition:
                'Soma dos produtos posição a posição; cresce quando os dois vetores têm valores altos nos mesmos eixos.',
            },
            {
              symbol: '\\|\\mathbf{u}\\|_2',
              meaning: 'Norma euclidiana ($L_2$) do vetor $\\mathbf{u}$',
              intuition:
                'O comprimento da seta $\\mathbf{u}$, da origem até a ponta.',
            },
            {
              symbol: 'd',
              meaning: 'Número de dimensões do espaço vetorial',
              intuition:
                'Quantos números formam cada vetor, como $d = 3$ num exercício ou $d = 1536$ num modelo de embeddings.',
            },
            {
              symbol: '\\cos\\theta',
              meaning: 'Cosseno do ângulo $\\theta$ entre as duas setas',
              intuition:
                'Vale $1$ em $0^\\circ$ (mesma direção), $0$ em $90^\\circ$ (ortogonais) e $-1$ em $180^\\circ$ (opostos).',
            },
          ],
          workedExample: {
            title: 'Recomendar filmes pelo perfil de quem assiste',
            steps: [
              'Considere um vetor com filmes assistidos em `[Ação, Comédia, Drama]`. Ana assistiu $\\mathbf{u} = [3, 4, 0]$. Bruno tem o mesmo gosto, só que viu o dobro de filmes: $\\mathbf{v} = [6, 8, 0]$. Carla vê só drama: $\\mathbf{w} = [0, 0, 5]$.',
              'Calculamos o produto escalar entre Ana e Bruno: $\\mathbf{u} \\cdot \\mathbf{v} = (3)(6) + (4)(8) + (0)(0) = 18 + 32 + 0 = 50$.',
              'Calculamos as normas $L_2$: $\\|\\mathbf{u}\\|_2 = \\sqrt{3^2 + 4^2 + 0^2} = \\sqrt{25} = 5$ e $\\|\\mathbf{v}\\|_2 = \\sqrt{6^2 + 8^2 + 0^2} = \\sqrt{100} = 10$.',
              'Dividindo o produto pelas normas, a similaridade entre Ana e Bruno é $\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{v}) = \\frac{50}{5 \\times 10} = \\frac{50}{50} = 1.00$, ou seja, alinhamento total (ângulo de $0^\\circ$).',
              'Comparando Ana e Carla, temos $\\mathbf{u} \\cdot \\mathbf{w} = (3)(0) + (4)(0) + (0)(5) = 0$ e $\\|\\mathbf{w}\\|_2 = 5$. Logo $\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{w}) = \\frac{0}{5 \\times 5} = 0.00$, perfis ortogonais.',
            ],
            conclusion:
              'Mesmo com Bruno vendo o dobro de filmes (distância euclidiana $5$), o cosseno mostra que a proporção de gêneros de Ana e Bruno é idêntica ($1.00$).',
          },
        },
        codeExample: {
          title: 'Buscador semântico simples em NumPy',
          language: 'python',
          description:
            'Representamos 4 documentos e uma consulta como embeddings em 4 eixos (Esporte, Culinária, Tecnologia e Entretenimento) e ordenamos os resultados pela similaridade de cosseno.',
          code: `import numpy as np

# Embeddings 4D: [Esporte, Culinária, Tecnologia, Entretenimento]
docs = {
    "Guia de Futebol": np.array([0.90, 0.10, 0.00, 0.20]),
    "Receita de Bolo": np.array([0.00, 0.90, 0.10, 0.00]),
    "Copa do Mundo":   np.array([0.80, 0.00, 0.10, 0.30]),
    "IA e Redes":      np.array([0.10, 0.00, 0.95, 0.10]),
}

# Consulta do usuário: "melhores jogos de futebol"
query = np.array([0.85, 0.05, 0.00, 0.25])

def cosine_sim(u, v, eps=1e-8):
    return np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + eps)

ranking = sorted(
    [(cosine_sim(query, vec), titulo) for titulo, vec in docs.items()],
    reverse=True,
)

for sim, titulo in ranking:
    print(f"{titulo:18s} | cosseno = {sim:.4f}")`,
          expectedOutput: `Guia de Futebol    | cosseno = 0.9964
Copa do Mundo      | cosseno = 0.9890
IA e Redes         | cosseno = 0.1291
Receita de Bolo    | cosseno = 0.0560`,
        },
        commonPitfalls: [
          {
            myth: 'Similaridade de cosseno igual a 0 quer dizer que dois itens são opostos.',
            reality:
              'Zero indica vetores ortogonais, a $90^\\circ$, sem sobreposição linear. Direções opostas têm cosseno igual a $-1$, a $180^\\circ$.',
          },
          {
            myth: 'Distância euclidiana e similaridade de cosseno sempre ordenam os resultados do mesmo jeito.',
            reality:
              'A ordem só é idêntica quando todos os vetores têm a mesma norma, como comprimento $1$. Quando os comprimentos variam, os dois rankings podem discordar bastante.',
          },
          {
            myth: 'Adicionar mais dimensões a um vetor facilita achar vizinhos próximos.',
            reality:
              'Em espaços com muitas dimensões e ruído entra a maldição da dimensionalidade: o volume cresce rápido e pontos aleatórios tendem a ficar quase ortogonais entre si. Embeddings aprendidos funcionam porque concentram a informação em subespaços estruturados.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Se multiplicarmos todas as coordenadas de $\\mathbf{u}$ por $5$ (formando $5\\mathbf{u}$), o que muda no produto escalar e na similaridade de cosseno com um vetor fixo $\\mathbf{v}$?',
            options: [
              'Produto escalar e cosseno ficam $5\\times$ maiores, pois os dois crescem na mesma proporção da norma.',
              'O produto escalar fica $5\\times$ maior, enquanto a similaridade de cosseno continua exatamente igual.',
              'O produto escalar não muda porque o ângulo fica igual, mas o cosseno cai $5\\times$ pela norma maior.',
              'Nenhum dos dois muda, pois multiplicar por constante positiva só desloca a origem do plano.',
            ],
            correctIndex: 1,
            explanation:
              'Multiplicar $\\mathbf{u}$ por $5$ estica a seta sem girar a direção. O produto escalar cresce $5\\times$, mas a norma $\\|\\mathbf{u}\\|_2$ no denominador também cresce $5\\times$, então o fator se cancela na similaridade de cosseno.',
          },
          {
            question:
              'Dois vetores não nulos têm produto escalar $\\mathbf{u} \\cdot \\mathbf{v} = -12$. O que dá para afirmar com certeza?',
            options: [
              'Os vetores são perpendiculares ($\\theta = 90^\\circ$), mas carregam coordenadas negativas em cada eixo.',
              'Se forem embeddings de texto, as duas palavras são com certeza antônimas (como "quente" e "frio").',
              'O ângulo entre os vetores é agudo (menor que $90^\\circ$), porém um deles possui norma negativa maior.',
              'O ângulo $\\theta$ é obtuso ($90^\\circ < \\theta \\le 180^\\circ$), apontando em sentidos geometricamente contrários.',
            ],
            correctIndex: 3,
            explanation:
              'Como as normas $\\|\\mathbf{u}\\|_2$ e $\\|\\mathbf{v}\\|_2$ de vetores não nulos são sempre positivas, $\\mathbf{u} \\cdot \\mathbf{v} < 0$ só ocorre com $\\cos\\theta < 0$, ou seja, ângulo obtuso. Em texto, antônimos costumam ter cosseno positivo porque dividem o mesmo contexto.',
          },
          {
            question:
              'Em que caso calcular só o produto escalar $\\mathbf{u} \\cdot \\mathbf{v}$ devolve exatamente a similaridade de cosseno?',
            options: [
              'Quando os dois vetores têm norma $L_2$ igual a $1$ ($\\|\\mathbf{u}\\|_2 = \\|\\mathbf{v}\\|_2 = 1$).',
              'Quando os dois vetores moram no plano 2D ($d = 2$) e todas as coordenadas são maiores que zero.',
              'Quando a distância euclidiana entre eles coincide com a soma dos módulos de cada coordenada.',
              'Quando os dois vetores são ortogonais e pelo menos um deles tem todas as coordenadas iguais a zero.',
            ],
            correctIndex: 0,
            explanation:
              'Com $\\|\\mathbf{u}\\|_2 = 1$ e $\\|\\mathbf{v}\\|_2 = 1$, o denominador $\\|\\mathbf{u}\\|_2 \\|\\mathbf{v}\\|_2$ vale $1$, fazendo $\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{v}) = \\mathbf{u} \\cdot \\mathbf{v}$.',
          },
        ],
        references: [
          {
            title: 'Deisenroth, Faisal & Ong — Mathematics for Machine Learning (livro aberto)',
            url: 'https://mml-book.github.io/',
            kind: 'livro',
          },
          {
            title: 'Documentação oficial do NumPy — Rotinas de Álgebra Linear (numpy.linalg)',
            url: 'https://numpy.org/doc/stable/reference/routines.linalg.html',
            kind: 'docs',
          },
          {
            title: 'Goodfellow, Bengio & Courville — Deep Learning, Cap. 2: Álgebra Linear',
            url: 'https://www.deeplearningbook.org/',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 1.3
      // ------------------------------------------------------------------------
      {
        id: 'w1-l3',
        weekId: 1,
        number: '1.3',
        title: 'Matrizes, tensores e transformações do espaço',
        tagline:
          'Organize dados em tensores, multiplique matrizes compatíveis e entenda por que GPUs aceleram redes neurais.',
        durationMin: 40,
        intuition: {
          hook: 'Placas de vídeo foram criadas para desenhar cenários de jogos 3D, mas viraram a peça mais disputada para treinar redes neurais. A coincidência tem motivo matemático: tanto girar objetos na tela quanto passar um lote de dados por uma rede dependem de multiplicar matrizes grandes em paralelo.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Tensores estendem escalares (0D), vetores (1D) e matrizes (2D) para vários eixos, e conferir o `shape` evita boa parte dos erros em redes neurais.',
            'Multiplicar uma matriz por um vetor ($W\\mathbf{x}$) gira, estica ou projeta o espaço e executa vários produtos escalares de uma vez.',
            'Na multiplicação $(m \\times p) \\cdot (p \\times n) \\to (m \\times n)$, as dimensões internas precisam coincidir e a ordem importa ($AB \\neq BA$).',
            'Em GPUs, processar um lote (batch) de exemplos numa única multiplicação de matrizes (`X @ W`) roda muito mais rápido que laços `for` em Python.',
          ],
        },
        sections: [
          {
            title: 'Do escalar ao tensor com quatro eixos',
            body: `No NumPy, no PyTorch e no JAX, quase todo dado viaja dentro de uma mesma estrutura chamada **tensor**, que é um array numérico com quantos eixos o problema pedir. O número de eixos recebe o nome de rank (ou ordem), e o tamanho de cada eixo aparece no atributo \`shape\`:
- Escalar (0D): um número isolado, como \`loss = 0.42\`, com shape \`()\`.
- Vetor (1D): uma fila de números, como um embedding de palavra, com shape \`(768,)\`.
- Matriz (2D): uma tabela de linhas e colunas, como $1000$ clientes com $12$ colunas (shape \`(1000, 12)\`) ou os pesos de uma camada neural.
- Tensor 3D: uma pilha de matrizes. Em modelos de linguagem, um lote de textos tem shape \`(batch_size, seq_len, d_model)\`: \`(16, 512, 4096)\` guarda 16 textos, cada um com 512 tokens e cada token representado por 4.096 números.
- Tensor 4D: comum em visão computacional. Um lote de fotos coloridas RGB usa \`(Batch, Canais, Altura, Largura)\`, como \`(32, 3, 224, 224)\` para 32 imagens de $224 \\times 224$ pixels com 3 canais de cor.

Uma rede neural passa um tensor de camada em camada, trocando seu \`shape\` até chegar à saída esperada.`,
            callout: {
              type: 'tip',
              title: 'Anote o shape ao lado do código',
              content:
                'Muitos bugs no NumPy e no PyTorch vêm de dimensões que não batem (`ValueError: shapes (32,128) and (64,10) not aligned`). Escreva nos comentários o shape esperado de cada passo, como `# X: (B, 128), W: (128, 64) -> Y: (B, 64)`.',
            },
          },
          {
            title: 'Multiplicar matrizes como transformação do espaço',
            body: `Há dois jeitos úteis de ler o produto de uma matriz $W \\in \\mathbb{R}^{m \\times d}$ por um vetor $\\mathbf{x} \\in \\mathbb{R}^d$.

Olhando linha por linha, cada linha de $W$ guarda os pesos de um neurônio. Fazer $W\\mathbf{x}$ calcula o produto escalar de $\\mathbf{x}$ com todas as $m$ linhas juntas. Se $W$ tem 64 linhas, uma só multiplicação matricial avalia 64 neurônios em paralelo.

Olhando geometricamente, multiplicar por $W$ gira, estica, inclina ou achata o espaço inteiro mantendo as retas como retas e a origem parada. É por isso que chamamos essa operação de **transformação linear**. Um exemplo direto é a matriz
$$R_{90^\\circ} = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$$
que gira qualquer vetor 2D em $90^\\circ$ no sentido anti-horário.

Ao multiplicar duas matrizes $A \\in \\mathbb{R}^{m \\times p}$ e $B \\in \\mathbb{R}^{p \\times n}$, aplicamos a transformação $B$ e depois a transformação $A$. Duas regras sempre valem:
- O número de colunas da primeira ($p$) precisa ser igual ao número de linhas da segunda ($p$), produzindo uma matriz $m \\times n$.
- A ordem muda o resultado: em geral, $AB \\neq BA$. Girar um desenho e depois esticá-lo na horizontal produz uma figura diferente de esticar primeiro e girar depois.`,
            callout: {
              type: 'math',
              title: 'A conta de uma camada densa',
              content:
                'Quando um lote $X$ com $B$ exemplos (shape $B \\times d_{\\text{in}}$) entra numa camada linear com pesos $W$ (shape $d_{\\text{in}} \\times d_{\\text{out}}$) e viés $\\mathbf{b}$ (shape $d_{\\text{out}}$), a saída inteira sai de $Y = XW + \\mathbf{b}$. Uma linha de álgebra processa o lote todo de uma vez.',
            },
          },
          {
            title: 'Por que multiplicar matrizes em bloco roda rápido',
            body: `Escrever \`X @ W + b\` em vez de três laços \`for\` aninhados em Python muda completamente a velocidade do programa. O operador \`@\` chama rotinas em C e CUDA otimizadas para multiplicação geral de matrizes (GEMM, General Matrix Multiplication). Enquanto uma CPU executa poucas tarefas complexas em sequência, uma GPU reúne milhares de núcleos paralelos junto com unidades feitas só para blocos de matrizes: uma NVIDIA H100 (versão SXM) tem cerca de 16.896 núcleos CUDA e 528 Tensor Cores trabalhando juntos.

Três recursos de álgebra e NumPy acompanham esse cálculo o tempo todo. A **transposição** ($A^\\top$) troca linhas por colunas: se $A$ tem shape $(2, 3)$, $A^\\top$ tem shape $(3, 2)$, e no código usamos \`.T\` para alinhar dimensões antes de multiplicar (como em $Q K^\\top$ nos Transformers). A **matriz identidade** ($I$) é uma matriz quadrada com $1$ na diagonal principal e $0$ fora dela; ela faz o papel do número $1$, pois $AI = IA = A$.

Já o **broadcasting** resolve somas de shapes diferentes sem desperdiçar memória. Em \`Y = X @ W + b\`, \`X @ W\` tem shape \`(32, 64)\` e \`b\` tem shape \`(64,)\`. Em vez de duplicar \`b\` 32 vezes na RAM, o NumPy e o PyTorch somam \`b\` automaticamente em cada uma das 32 linhas.`,
            callout: {
              type: 'fun',
              title: 'Dos jogos 3D aos modelos de linguagem',
              content:
                'Para mover a câmera de um jogo 3D a dezenas de quadros por segundo, a GPU multiplica milhões de pontos por matrizes de rotação e projeção $4 \\times 4$. Quando se percebeu que treinar redes neurais também era quase só multiplicar matrizes grandes (como $8192 \\times 8192$), as placas de vídeo viraram a peça central do Deep Learning.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Multiplicação de matrizes',
          formulaLatex:
            '(A B)_{ij} = \\sum_{k=1}^{p} A_{ik} B_{kj}, \\quad \\text{com } A \\in \\mathbb{R}^{m \\times p}, \\; B \\in \\mathbb{R}^{p \\times n}',
          explanation:
            'O número na linha $i$ e coluna $j$ da matriz $AB$ é o produto escalar entre a linha $i$ de $A$ e a coluna $j$ de $B$. O resultado herda as $m$ linhas de $A$ e as $n$ colunas de $B$.',
          symbolGlossary: [
            {
              symbol: '(AB)_{ij}',
              meaning: 'Número na linha $i$ e coluna $j$ da matriz produto',
              intuition:
                'Numa camada neural $XW$, é a saída do exemplo $i$ no neurônio $j$.',
            },
            {
              symbol: 'A_{ik}',
              meaning: 'Elemento da linha $i$ e coluna $k$ da matriz $A$',
              intuition:
                'Anda pela linha $i$ de $A$ da esquerda para a direita.',
            },
            {
              symbol: 'B_{kj}',
              meaning: 'Elemento da linha $k$ e coluna $j$ da matriz $B$',
              intuition:
                'Desce pela coluna $j$ de $B$ de cima para baixo.',
            },
            {
              symbol: 'p',
              meaning: 'Dimensão interna comum (colunas de $A$ igual às linhas de $B$)',
              intuition:
                'O eixo somado no produto escalar, que desaparece na matriz final.',
            },
            {
              symbol: '\\mathbb{R}^{m \\times p}',
              meaning: 'Conjunto das matrizes reais com $m$ linhas e $p$ colunas',
              intuition:
                'Jeito matemático de escrever o `shape` de uma tabela 2D.',
            },
          ],
          workedExample: {
            title: 'Uma camada linear processando um lote de 2 exemplos',
            steps: [
              'Considere um lote $X$ com 2 exemplos e 3 entradas ($2 \\times 3$), pesos $W$ para 2 neurônios ($3 \\times 2$) e viés $\\mathbf{b} = [1, -2]$.',
              'Montamos $X = \\begin{bmatrix} 1 & 2 & 0 \\\\ 3 & 0 & 1 \\end{bmatrix}, \\quad W = \\begin{bmatrix} 2 & -1 \\\\ 0 & 3 \\\\ 4 & 1 \\end{bmatrix}$. Como $(2 \\times 3) \\cdot (3 \\times 2) \\to (2 \\times 2)$, as dimensões internas coincidem.',
              'Na Linha 1 de $XW$ (primeiro exemplo nos dois neurônios): Coluna 1 dá $(1)(2) + (2)(0) + (0)(4) = 2$ e Coluna 2 dá $(1)(-1) + (2)(3) + (0)(1) = 5$.',
              'Na Linha 2 de $XW$ (segundo exemplo nos dois neurônios): Coluna 1 dá $(3)(2) + (0)(0) + (1)(4) = 10$ e Coluna 2 dá $(3)(-1) + (0)(3) + (1)(1) = -2$.',
              'Juntando as linhas, $XW = \\begin{bmatrix} 2 & 5 \\\\ 10 & -2 \\end{bmatrix}$. Somando o viés $\\mathbf{b} = [1, -2]$ em cada linha por broadcasting, chegamos a $Y = \\begin{bmatrix} 2+1 & 5-2 \\\\ 10+1 & -2-2 \\end{bmatrix} = \\begin{bmatrix} 3 & 3 \\\\ 11 & -4 \\end{bmatrix}$.',
            ],
            conclusion:
              'Uma única multiplicação de matrizes somada ao viés transformou 2 exemplos de 3 dimensões em novas representações de 2 dimensões.',
          },
        },
        codeExample: {
          title: 'Camada linear em lote, broadcasting e rotação 2D',
          language: 'python',
          description:
            'Conferimos a conta manual do exemplo resolvido usando `@` e vemos uma matriz $2 \\times 2$ girar um vetor em $90^\\circ$.',
          code: `import numpy as np

# 1) Camada linear em lote: Y = X @ W + b
X = np.array([[1, 2, 0],
              [3, 0, 1]])      # shape (2, 3) -> 2 exemplos, 3 features
W = np.array([[ 2, -1],
              [ 0,  3],
              [ 4,  1]])       # shape (3, 2) -> 3 entradas, 2 neurônios
b = np.array([1, -2])          # shape (2,)   -> viés de cada neurônio

Y = X @ W + b                  # shape (2, 2) via GEMM + broadcasting
print("Shape de Y:", Y.shape)
print("Saída Y = X @ W + b:")
print(Y)

# 2) Transformação linear visual: rotação de 90 graus anti-horário
R90 = np.array([[0, -1],
                [1,  0]])
v = np.array([3, 1])
v_rot = R90 @ v
print("Vetor original:", v, "-> rotacionado 90 graus:", v_rot)`,
          expectedOutput: `Shape de Y: (2, 2)
Saída Y = X @ W + b:
[[ 3  3]
 [11 -4]]
Vetor original: [3 1] -> rotacionado 90 graus: [-1  3]`,
        },
        commonPitfalls: [
          {
            myth: 'No NumPy e no PyTorch, `A * B` faz o mesmo que `A @ B`.',
            reality:
              'O operador `*` multiplica posição por posição (produto de Hadamard), pedindo shapes iguais ou compatíveis por broadcasting. Multiplicação matricial usa `A @ B` ou `np.matmul(A, B)`.',
          },
          {
            myth: 'Assim como $3 \\times 5 = 5 \\times 3$, trocar a ordem das matrizes dá o mesmo produto.',
            reality:
              'A multiplicação de matrizes não é comutativa: quase sempre $AB \\neq BA$, e muitas vezes inverter a ordem nem permite multiplicar por incompatibilidade de dimensões.',
          },
          {
            myth: 'Empilhar 10 camadas lineares seguidas ($W_{10} \\cdots W_2 W_1 \\mathbf{x}$) cria uma rede profunda mais capaz.',
            reality:
              'Sem uma ativação não linear (como ReLU ou GELU) entre as camadas, o produto das 10 matrizes se reduz a uma única matriz $W_{\\text{total}} = W_{10} \\cdots W_1$, e a rede inteira continua sendo uma única transformação linear.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Um lote $X$ com shape `(32, 128)` passa por pesos $W$ com shape `(128, 64)`. Qual é o shape de `X @ W`?',
            options: [
              'Uma matriz `(128, 128)`, mantendo a dimensão interna repetida.',
              'Erro de dimensão, pois `32` não coincide com `64` na conta.',
              'Uma matriz `(32, 64)`, com 32 exemplos em 64 saídas.',
              'Uma matriz `(64, 32)`, pois o produto inverte linhas e colunas.',
            ],
            correctIndex: 2,
            explanation:
              'Em $(m \\times p) \\cdot (p \\times n)$, o eixo interno $p = 128$ coincide e some, restando `(32, 64)`: 32 exemplos representados em 64 saídas.',
          },
          {
            question:
              'O que muda entre `A * B` e `A @ B` para duas matrizes $2 \\times 2$ no NumPy?',
            options: [
              '`A * B` multiplica posição por posição; `A @ B` faz o produto matricial.',
              '`A * B` calcula o produto matricial e `A @ B` soma linhas por broadcasting.',
              '`A * B` pede matrizes quadradas iguais, enquanto `A @ B` aceita só vetores 1D.',
              'Os dois dão o mesmo resultado em $2 \\times 2$, mas `A @ B` usa a GPU.',
            ],
            correctIndex: 0,
            explanation:
              'O sinal `*` multiplica cada elemento pela mesma posição na outra matriz (produto de Hadamard), enquanto `@` calcula o produto matricial da álgebra linear.',
          },
          {
            question:
              'Se cada foto colorida RGB tem altura $224$ e largura $224$, qual tensor guarda um lote (batch) de $16$ fotos no padrão `(B, C, H, W)`?',
            options: [
              'Um tensor 3D `(16, 224, 224)`, somando os 3 canais RGB num só brilho.',
              'Um tensor 4D `(16, 3, 224, 224)`, com lote, canais, altura e largura.',
              'Uma matriz 2D `(48, 224)`, juntando os 3 canais das 16 fotos na base.',
              'Um tensor 4D `(3, 16, 224, 224)`, trazendo os canais de cor primeiro.',
            ],
            correctIndex: 1,
            explanation:
              'No padrão `(B, C, H, W)`, os quatro eixos ficam nessa ordem: 16 imagens no lote (`B=16`), 3 canais RGB (`C=3`), 224 linhas de altura (`H=224`) e 224 colunas de largura (`W=224`).',
          },
        ],
        references: [
          {
            title: 'Deisenroth, Faisal & Ong — Mathematics for Machine Learning, Cap. 2: Álgebra Linear',
            url: 'https://mml-book.github.io/',
            kind: 'livro',
          },
          {
            title: 'Documentação oficial do NumPy — Broadcasting',
            url: 'https://numpy.org/doc/stable/user/basics.broadcasting.html',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial da plataforma NVIDIA CUDA',
            url: 'https://docs.nvidia.com/cuda/',
            kind: 'docs',
          },
        ],
      },
    ],
  },

  // ============================================================================
  // SEMANA 2: Cálculo e probabilidade
  // ============================================================================
  {
    id: 2,
    slug: 'calculo-probabilidade-informacao',
    phase: 'Fundações',
    title: 'Cálculo e probabilidade',
    subtitle:
      'Como medir o erro de um modelo, saber para onde corrigir e lidar com incerteza.',
    estimatedHours: '7–9 horas',
    difficulty: 'Iniciante',
    accent: 'cyan',
    mathPrereq:
      'Semana 1: vetores, produto escalar, matrizes e noção de função.',
    learningGoals: [
      'Ler derivadas, derivadas parciais e gradientes como a direção em que o erro cresce ou cai.',
      'Aplicar a regra da cadeia à mão e entender como ela sustenta o backpropagation.',
      'Atualizar probabilidades com Bayes, reconhecer distribuições comuns e ligar máxima verossimilhança às funções de perda.',
      'Usar entropia, entropia cruzada e divergência KL para treinar classificadores e modelos de linguagem.',
    ],
    recommendedPlaygroundId: 'math-gradient',
    pythonLabId: 'lab-w2',
    clusterVmId: 'vm-math-01',
    lessons: [
      // ------------------------------------------------------------------------
      // AULA 2.1
      // ------------------------------------------------------------------------
      {
        id: 'w2-l1',
        weekId: 2,
        number: '2.1',
        title: 'Derivadas, gradientes e regra da cadeia',
        tagline:
          'Calcule derivadas, use o gradiente para diminuir o erro e acompanhe a regra da cadeia no backpropagation.',
        durationMin: 45,
        intuition: {
          hook: 'Seu modelo errou a previsão e tem um milhão de pesos ajustáveis. Testar números no chute levaria uma eternidade. Para aprender de forma rápida, o programa precisa de uma conta que diga, para cada peso, se aumentar um pouco piora ou melhora o erro.',
          analogyTitle: 'Descer uma montanha no nevoeiro',
          analogyBody:
            'Preso numa montanha com neblina fechada, você não vê o vale lá embaixo, mas sente a inclinação do chão sob os pés. Se o terreno sobe para o norte, você dá um passo para o sul. A derivada mede essa inclinação numa trilha; o gradiente ($\\nabla L$) aponta para a subida mais íngreme em milhões de direções, então caminhar no sentido contrário ($-\\nabla L$) faz o erro cair.',
          keyTakeaways: [
            'A derivada $f\'(x)$ mede sensibilidade: se você mexer um pouco em $x$, quanto a saída $f(x)$ muda.',
            'O vetor gradiente $\\nabla_{\\theta} L$ junta todas as derivadas parciais e aponta para onde a perda cresce mais rápido, por isso subtraímos $\\eta \\nabla_{\\theta} L$.',
            'A regra da cadeia multiplica sensibilidades camada por camada, e é a conta que o backpropagation executa no PyTorch e no JAX.',
            'A taxa de aprendizado (learning rate $\\eta$) define o tamanho do passo: pequena demais anda devagar, grande demais oscila ou estoura.',
          ],
        },
        sections: [
          {
            title: 'O que a derivada mede na prática',
            body: `Você não precisa decorar uma lista imensa de regras de cálculo para entender redes neurais. Em aprendizado de máquina, o papel da **derivada** é direto: ela mede o quanto a saída muda quando você mexe um pouco na entrada.

Se a perda vale $L(w)$ e a derivada naquele ponto é $\\frac{dL}{dw} = +4$, aumentar $w$ em $+0.01$ faz o erro $L$ subir perto de $4 \\times 0.01 = +0.04$. Formalmente, medimos essa taxa fazendo o empurrão $h \\to 0$:

$$f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$$

No gráfico, $f'(x)$ é a inclinação da reta tangente à curva em $x$:
- Se $f'(x) > 0$, a curva sobe (para diminuir o valor, diminua $x$).
- Se $f'(x) < 0$, a curva desce (para diminuir o valor, aumente $x$).
- Se $f'(x) = 0$, a inclinação zerou. Em uma dimensão, isso pode ser um fundo de vale (mínimo), um topo (máximo) ou um ponto de inflexão horizontal, como $f(x) = x^3$ em $x = 0$, onde a curva fica plana por um instante e continua subindo. Com duas ou mais variáveis ($\\nabla L = \\mathbf{0}$), aparece também o ponto de sela, como $f(x, y) = x^2 - y^2$ na origem: o gradiente zera, mas a superfície sobe numa direção e desce em outra.

Cinco regras cobrem quase todas as derivadas que aparecem no curso:
- Potência: $\\frac{d}{dx}(x^n) = n x^{n-1}$ (a derivada de uma constante é $0$).
- Exponencial: $\\frac{d}{dx}(e^x) = e^x$.
- Logaritmo natural: $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$.
- Regra da soma (linearidade): $\\frac{d}{dx}[a\\,f(x) + b\\,g(x)] = a\\,f'(x) + b\\,g'(x)$.
- Regra do produto: $\\frac{d}{dx}[f(x)\\cdot g(x)] = f'(x)g(x) + f(x)g'(x)$.`,
            callout: {
              type: 'tip',
              title: 'Conferir derivadas com diferenças finitas',
              content:
                'Ficou em dúvida se errou um sinal ao derivar no papel? Confira no código calculando $(L(w + \\epsilon) - L(w - \\epsilon)) / (2\\epsilon)$ com $\\epsilon = 10^{-5}$. Essa checagem, chamada de gradient checking, pega erros silenciosos antes de treinar.',
            },
          },
          {
            title: 'Derivadas parciais e o vetor gradiente',
            body: `Uma rede neural não tem só um peso $w$: ela guarda milhões ou bilhões de parâmetros $\\theta = (w_1, w_2, \\dots, w_n)$. Para descobrir quanto cada peso contribuiu para o erro, usamos a **derivada parcial** $\\frac{\\partial L}{\\partial w_i}$. Tratamos todos os outros pesos como constantes e calculamos o quanto $L$ muda se mexermos apenas em $w_i$.

Juntando todas as derivadas parciais num único vetor do mesmo tamanho que $\\theta$, formamos o **gradiente**:

$$\\nabla_{\\theta} L = \\begin{bmatrix} \\frac{\\partial L}{\\partial w_1}, & \\frac{\\partial L}{\\partial w_2}, & \\dots, & \\frac{\\partial L}{\\partial w_n} \\end{bmatrix}^\\top$$

Um resultado do cálculo multivariado mostra que $\\nabla_{\\theta} L$ aponta para a direção em que $L$ cresce mais rápido. Então o sentido oposto, $-\\nabla_{\\theta} L$, aponta para a queda mais rápida. Daí sai a regra do **gradiente descendente**:

$$\\theta_{\\text{novo}} = \\theta_{\\text{atual}} - \\eta \\, \\nabla_{\\theta} L(\\theta_{\\text{atual}})$$

A letra grega $\\eta$ (eta) é a taxa de aprendizado (learning rate) e controla o tamanho do passo dado ladeira abaixo.`,
            callout: {
              type: 'math',
              title: 'Por que subtraímos o gradiente',
              content:
                'Confira o sinal nos dois casos. Se $\\frac{\\partial L}{\\partial w} > 0$, aumentar $w$ faz o erro subir, então $w - \\eta(+)$ diminui $w$. Se $\\frac{\\partial L}{\\partial w} < 0$, aumentar $w$ faz o erro cair, e $w - \\eta(-)$ vira soma e aumenta $w$. O sinal de menos acerta o rumo nos dois lados.',
            },
          },
          {
            title: 'Regra da cadeia e derivada da sigmoide',
            body: `Numa rede profunda, um peso $w$ da primeira camada não toca direto na perda $L$. A saída dele passa por outras camadas e funções de ativação até virar a previsão $\\hat{y}$ e entrar em $L(\\hat{y})$. São funções encadeadas umas dentro das outras.

Pense em três engrenagens acopladas. Se girar a engrenagem $A$ faz $B$ girar $2\\times$ mais rápido ($\\frac{\\partial B}{\\partial A} = 2$) e girar $B$ faz $C$ girar $3\\times$ mais rápido ($\\frac{\\partial C}{\\partial B} = 3$), então girar $A$ faz $C$ girar $3 \\times 2 = 6\\times$ mais rápido. Essa multiplicação de taxas locais é a **regra da cadeia**: para $f(g(x))$, temos $\\frac{d}{dx}f(g(x)) = f'(g(x))\\cdot g'(x)$.

Ela aparece direto na derivada da função sigmoide $\\sigma(z) = \\frac{1}{1 + e^{-z}} = (1 + e^{-z})^{-1}$, que usaremos na Semana 3:
1. Chamamos a parte interna de $u = 1 + e^{-z}$, ficando $\\sigma = u^{-1}$.
2. Pela regra da potência, $\\frac{d\\sigma}{du} = -u^{-2} = -\\frac{1}{(1 + e^{-z})^2}$.
3. Pelas regras da soma, exponencial e cadeia, $\\frac{du}{dz} = 0 + e^{-z}\\cdot(-1) = -e^{-z}$.
4. Multiplicando os dois elos, obtemos:
$$\\sigma'(z) = \\left(-\\frac{1}{(1 + e^{-z})^2}\\right)(-e^{-z}) = \\frac{1}{1 + e^{-z}} \\cdot \\frac{e^{-z}}{1 + e^{-z}} = \\sigma(z)\\bigl(1 - \\sigma(z)\\bigr)$$
No passo final usamos $\\frac{e^{-z}}{1 + e^{-z}} = \\frac{(1 + e^{-z}) - 1}{1 + e^{-z}} = 1 - \\sigma(z)$.

Bibliotecas como PyTorch e JAX montam um grafo com cada operação executada. No passe para frente (forward pass), o código calcula a saída e o erro $L$. No passe para trás (backward pass, ou **backpropagation**), ele parte de $\\frac{\\partial L}{\\partial L} = 1$ e volta multiplicando as derivadas locais até achar $\\frac{\\partial L}{\\partial w}$ para todos os pesos de uma vez.`,
            callout: {
              type: 'warning',
              title: 'Quando os gradientes somem ou estouram',
              content:
                'Como o backpropagation multiplica dezenas de derivadas em sequência, se cada camada tiver derivada perto de $0.2$, em 20 camadas o sinal cai para $0.2^{20} \\approx 10^{-14}$ (vanishing gradient, travando as primeiras camadas). Se for $2.0$, sobe para $2^{20} > 1.000.000$ (exploding gradient, gerando `NaN`). Conexões residuais e normalização evitam esses extremos.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Regra da cadeia aplicada a um neurônio',
          formulaLatex:
            '\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial \\hat{y}} \\cdot \\frac{\\partial \\hat{y}}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}',
          explanation:
            'Para saber quanto mudar o peso $w$ altera o erro $L$, multiplicamos três derivadas simples: como o erro reage à previsão ($\\frac{\\partial L}{\\partial \\hat{y}}$), como a previsão reage à pontuação linear ($\\frac{\\partial \\hat{y}}{\\partial z}$) e como essa pontuação reage ao peso ($\\frac{\\partial z}{\\partial w}$).',
          symbolGlossary: [
            {
              symbol: '\\frac{\\partial L}{\\partial w}',
              meaning: 'Gradiente final da perda $L$ em relação ao peso $w$',
              intuition:
                'Indica se aumentar $w$ faz o erro subir ou descer, e com qual intensidade.',
            },
            {
              symbol: '\\frac{\\partial L}{\\partial \\hat{y}}',
              meaning: 'Sensibilidade da perda em relação à previsão $\\hat{y}$',
              intuition:
                'Mede o tamanho da correção pedida pela função de erro.',
            },
            {
              symbol: '\\frac{\\partial \\hat{y}}{\\partial z}',
              meaning: 'Derivada da função de ativação (como sigmoide ou ReLU)',
              intuition:
                'Controla quanto do sinal de erro atravessa a ativação no caminho de volta.',
            },
            {
              symbol: '\\frac{\\partial z}{\\partial w}',
              meaning: 'Sensibilidade da soma linear $z = wx + b$ ao peso $w$',
              intuition:
                'Vale exatamente a entrada $x$; entradas maiores ampliam o ajuste daquele peso.',
            },
            {
              symbol: '\\nabla_{\\theta} L',
              meaning: 'Vetor gradiente com todas as derivadas parciais da perda',
              intuition:
                'Aponta para a direção em que o erro sobe mais depressa.',
            },
          ],
          workedExample: {
            title: 'Um passo de forward, regra da cadeia e ajuste de peso',
            steps: [
              'Considere o neurônio linear $\\hat{y} = z = w \\cdot x$ com erro quadrático $L = (\\hat{y} - y)^2$. Use entrada $x = 2$, alvo $y = 10$, peso inicial $w = 3$ e taxa $\\eta = 0.1$.',
              'No forward pass, calculamos a previsão $\\hat{y} = 3 \\times 2 = 6$ e o erro $L = (6 - 10)^2 = (-4)^2 = 16$, ainda abaixo do alvo $10$.',
              'No backward pass, calculamos cada derivada local: $\\frac{\\partial L}{\\partial \\hat{y}} = 2(\\hat{y} - y) = 2(6 - 10) = -8$; como $\\hat{y} = z$, $\\frac{\\partial \\hat{y}}{\\partial z} = 1$; e $\\frac{\\partial z}{\\partial w} = x = 2$.',
              'Pela regra da cadeia, multiplicamos os três valores: $\\frac{\\partial L}{\\partial w} = (-8) \\cdot (1) \\cdot (2) = -16$. O sinal negativo indica que aumentar $w$ reduz o erro.',
              'Atualizamos o peso: $w_{\\text{novo}} = w - \\eta \\frac{\\partial L}{\\partial w} = 3 - (0.1)(-16) = 3 + 1.6 = 4.6$.',
              'Conferindo com $w_{\\text{novo}} = 4.6$, a nova previsão sobe para $\\hat{y} = 4.6 \\times 2 = 9.2$ e o erro cai de $16.00$ para $(9.2 - 10)^2 = 0.64$ num único passo.',
            ],
            conclusion:
              'A regra da cadeia achou sozinha a direção e a força do ajuste: em um passo o erro caiu 96%, aproximando $w$ da resposta exata $w^* = 5$.',
          },
        },
        codeExample: {
          title: 'Gradient checking e descida pelo gradiente em NumPy',
          language: 'python',
          description:
            'Comparamos a derivada calculada pela regra da cadeia com a aproximação por diferenças finitas e acompanhamos o peso chegar perto de $w = 5$ em 5 passos.',
          code: `import numpy as np

x = 2.0
y_true = 10.0
w = 3.0
lr = 0.1

def loss(w_val):
    return (w_val * x - y_true) ** 2

# 1) Gradient Checking: analítico (regra da cadeia) vs numérico
eps = 1e-5
grad_numerico = (loss(w + eps) - loss(w - eps)) / (2 * eps)
grad_analitico = 2 * (w * x - y_true) * x
print(f"Gradiente analítico: {grad_analitico:.4f} | Numérico: {grad_numerico:.4f}")

# 2) 5 passos de Gradiente Descendente
for passo in range(1, 6):
    y_hat = w * x
    L = (y_hat - y_true) ** 2
    dL_dw = 2 * (y_hat - y_true) * x   # Regra da Cadeia
    w = w - lr * dL_dw                 # Passo oposto ao gradiente
    print(f"Passo {passo}: y_hat={y_hat:.3f} | Loss={L:.4f} | novo w={w:.4f}")`,
          expectedOutput: `Gradiente analítico: -16.0000 | Numérico: -16.0000
Passo 1: y_hat=6.000 | Loss=16.0000 | novo w=4.6000
Passo 2: y_hat=9.200 | Loss=0.6400 | novo w=4.9200
Passo 3: y_hat=9.840 | Loss=0.0256 | novo w=4.9840
Passo 4: y_hat=9.968 | Loss=0.0010 | novo w=4.9968
Passo 5: y_hat=9.994 | Loss=0.0000 | novo w=4.9994`,
        },
        commonPitfalls: [
          {
            myth: 'O gradiente $\\nabla L$ aponta para o ponto de menor erro.',
            reality:
              'Ele aponta para o lado oposto, o de maior subida da função. Para diminuir o erro, caminhamos em $-\\nabla L$.',
          },
          {
            myth: 'Quanto maior a taxa de aprendizado $\\eta$, mais rápido o modelo acha a resposta.',
            reality:
              'Com $\\eta$ alto demais, o passo atravessa o vale (overshooting) e o erro oscila ou dispara até `NaN`. No exemplo acima, usar $\\eta = 0.3$ joga o peso para $7.8$ e piora o erro.',
          },
          {
            myth: 'Se $\\nabla L = 0$, o treino encontrou o mínimo global.',
            reality:
              'Gradiente nulo também aparece em mínimos locais, máximos locais e pontos de sela (que sobem numa direção e descem noutra, comuns em redes grandes). Ruído de mini-lotes e momentum ajudam a sair dessas regiões.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Durante o treino, o cálculo dá $\\frac{\\partial L}{\\partial w} = -12$ para um peso $w$. O que o gradiente descendente faz com $w$?',
            options: [
              'Diminui $w$ em $12\\eta$, porque um gradiente negativo empurra o peso para baixo.',
              'Mantém $w$ parado até outra época, esperando o gradiente trocar para positivo.',
              'Divide $w$ por $12$, ajustando o tamanho do passo pelo módulo do gradiente.',
              'Aumenta $w$, porque a regra faz $w_{\\text{novo}} = w - \\eta(-12) = w + 12\\eta$.',
            ],
            correctIndex: 3,
            explanation:
              'Gradiente negativo quer dizer que o erro cai quando $w$ sobe. Subtrair um número negativo vira soma ($+12\\eta$), então o algoritmo aumenta $w$ para descer a curva.',
          },
          {
            question:
              'Pela regra da cadeia, qual é a derivada de $f(x) = (3x + 1)^2$ em relação a $x$?',
            options: [
              '$2(3x + 1)$',
              '$6(3x + 1)$',
              '$3(3x + 1)^2$',
              '$6x + 1$',
            ],
            correctIndex: 1,
            explanation:
              'Chamando $u = 3x + 1$, temos $f = u^2$. Pela regra da cadeia, $\\frac{df}{dx} = \\frac{df}{du} \\cdot \\frac{du}{dx} = (2u) \\cdot 3 = 6(3x + 1)$.',
          },
          {
            question:
              'Qual é o papel do backpropagation no treino de uma rede neural?',
            options: [
              'Definir sozinho a taxa de aprendizado $\\eta$ e o total de camadas antes do treino.',
              'Ajustar os pesos somando parte do erro na saída, sem calcular derivadas locais.',
              'Aplicar a regra da cadeia de trás para frente no grafo para achar todos os gradientes.',
              'Trocar produtos de matrizes por diferenças finitas para gastar menos RAM na GPU.',
            ],
            correctIndex: 2,
            explanation:
              'O backpropagation não é o otimizador; ele é o algoritmo que aplica a regra da cadeia de trás para frente, reaproveitando contas intermediárias para obter $\\nabla_{\\theta} L$.',
          },
        ],
        references: [
          {
            title: 'Deisenroth, Faisal & Ong — Mathematics for Machine Learning, Cap. 5: Cálculo Vetorial',
            url: 'https://mml-book.github.io/',
            kind: 'livro',
          },
          {
            title: 'Goodfellow, Bengio & Courville — Deep Learning, Seção 6.5: Backpropagation',
            url: 'https://www.deeplearningbook.org/',
            kind: 'livro',
          },
          {
            title: 'Dive into Deep Learning — Preliminares de Cálculo e Diferenciação Automática',
            url: 'https://d2l.ai/chapter_preliminaries/calculus.html',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 2.2
      // ------------------------------------------------------------------------
      {
        id: 'w2-l2',
        weekId: 2,
        number: '2.2',
        title: 'Probabilidade, Bayes e máxima verossimilhança',
        tagline:
          'Você vai atualizar chances com o teorema de Bayes, reconhecer distribuições comuns e ligar máxima verossimilhança às perdas.',
        durationMin: 45,
        intuition: {
          hook: 'Um exame médico acerta 99% dos casos e dá positivo para uma doença rara que atinge 1 em cada 1.000 pessoas. Quase todo mundo chuta 99% de chance de estar doente, mas a conta certa dá cerca de 9%. Modelos de IA lidam com esse mesmo tipo de incerteza o tempo todo.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Probabilidade condicional $P(A \\mid B)$ mede a chance de $A$ sabendo que $B$ ocorreu, e quase nunca é igual a $P(B \\mid A)$.',
            'O teorema de Bayes combina a frequência inicial (priori) com a força da evidência (verossimilhança), evitando a falácia da taxa-base.',
            'Três distribuições aparecem em quase todo modelo: Bernoulli (duas classes), Categórica com Softmax (várias classes ou próximo token) e Gaussiana (valores contínuos e ruído).',
            'Minimizar Cross-Entropy vem da NLL Bernoulli ou Categórica, e minimizar MSE equivale à NLL Gaussiana com variância fixa, a menos de constantes.',
          ],
        },
        sections: [
          {
            title: 'Probabilidade condicional e teorema de Bayes',
            body: `Dados reais carregam ruído e ambiguidade: a mesma frase pode ser irônica ou literal, e duas fotos diferentes geram pixels parecidos. Em vez de responder só verdadeiro ou falso, modelos trabalham com **probabilidade**.

Três definições formam a base:
- Probabilidade marginal $P(A)$: chance de $A$ acontecer sem informação extra.
- Probabilidade conjunta $P(A, B)$: chance de $A$ e $B$ ocorrerem juntos.
- Probabilidade condicional $P(A \\mid B)$: chance de $A$ ocorrer sabendo que $B$ já ocorreu, dada por $P(A \\mid B) = \\frac{P(A, B)}{P(B)}$.

Como $P(A, B) = P(A \\mid B)P(B) = P(B \\mid A)P(A)$, isolando $P(A \\mid B)$ chegamos ao **teorema de Bayes**, escrito com uma hipótese ($H$) e uma evidência ($E$):

$$P(H \\mid E) = \\frac{P(E \\mid H) \\, P(H)}{P(E)}$$

Em palavras: a chance atualizada da hipótese depois de ver a pista (posteriori) é proporcional ao quanto a hipótese explica a pista (verossimilhança) multiplicado pela chance inicial da hipótese (priori).`,
            callout: {
              type: 'fun',
              title: 'Por que o exame de 99% engana tanta gente',
              content:
                'Pegue 1.000 pessoas testadas para uma doença que atinge 1 em 1.000. Só 1 pessoa está doente e quase certamente dará positivo. Entre as 999 saudáveis, 1% de falsos positivos gera cerca de 10 alarmes falsos. Dos cerca de 11 positivos, só 1 está doente ($1 / 11 \\approx 9\\%$). Esquecer a priori $P(H)$ se chama falácia da taxa-base.',
            },
          },
          {
            title: 'Três distribuições que aparecem todo dia em IA',
            body: `Uma **distribuição de probabilidade** mostra como o total de chance ($100\\% = 1$) se reparte entre os resultados possíveis. Dois números resumem bem uma distribuição: o valor esperado (média) $\\mathbb{E}[X]$ e a variância $\\text{Var}(X) = \\mathbb{E}[(X - \\mu)^2]$, que mede o quanto os valores se espalham em volta da média.

Três distribuições cobrem boa parte dos modelos do curso. A distribuição de **Bernoulli** $\\text{Bern}(p)$ modela uma moeda com dois resultados, $1$ com chance $p$ e $0$ com chance $1 - p$. Ela descreve toda classificação binária, como separar spam de e-mail comum ou fraude de compra legítima.

A distribuição **Categórica** estende a moeda para $K$ opções mutuamente exclusivas que somam $\\sum_{k=1}^K p_k = 1$. Quando um LLM escolhe o próximo token entre dezenas de milhares de palavras, a camada final aplica a função Softmax para produzir uma distribuição Categórica sobre todo o vocabulário.

Já a distribuição **Gaussiana** (ou Normal) $\\mathcal{N}(\\mu, \\sigma^2)$ forma a curva em sino controlada pela média $\\mu$ e pela variância $\\sigma^2$:
$$p(x) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} \\exp\\!\\left(-\\frac{(x - \\mu)^2}{2\\sigma^2}\\right)$$
Ela aparece na inicialização de pesos, no ruído gradual de modelos de difusão de imagem e vídeo e na modelagem de erros contínuos em regressão.`,
            callout: {
              type: 'tip',
              title: 'Softmax transforma pontuações em probabilidades',
              content:
                'Redes neurais geram pontuações soltas (logits) que podem ser negativas ou passar de 1, como `[2.0, 1.0, -1.0]`. A função $\\text{softmax}(z_i) = \\frac{e^{z_i}}{\\sum_j e^{z_j}}$ deixa tudo positivo e divide pela soma, entregando uma distribuição Categórica que soma exatamente $1.0$.',
            },
          },
          {
            title: 'Máxima verossimilhança e a origem das perdas',
            body: `Se você joga uma moeda 10 vezes e saem 7 caras e 3 coroas, sua primeira estimativa para a chance $p$ de sair cara é $p = 0.7$. O princípio que formaliza essa intuição e treina modelos com bilhões de parâmetros se chama **máxima verossimilhança** (MLE, Maximum Likelihood Estimation).

Assumindo amostras independentes e com a mesma distribuição (i.i.d.), a chance conjunta de observar todo o conjunto de dados é o produto das chances individuais:

$$\\mathcal{L}(\\theta) = \\prod_{i=1}^{N} P(x_i \\mid \\theta)$$

Multiplicar $100.000$ probabilidades pequenas (como $0.1^{100000}$) estoura o limite do computador e arredonda para \`0.0\` (underflow numérico). Como o logaritmo cresce na mesma direção e mantém o ponto de máximo, trocamos o produto por soma:

$$\\log \\mathcal{L}(\\theta) = \\sum_{i=1}^{N} \\log P(x_i \\mid \\theta)$$

Como otimizadores costumam minimizar uma perda, invertemos o sinal e criamos a **Negative Log-Likelihood (NLL)**. É daqui que vêm as duas perdas mais comuns do curso:
- Com ruído gaussiano de variância fixa $\\sigma^2$, se $y_i \\sim \\mathcal{N}(\\hat{y}_i, \\sigma^2)$, então $-\\ln p(y_i \\mid \\hat{y}_i) = \\frac{1}{2\\sigma^2}(y_i - \\hat{y}_i)^2 + \\frac{1}{2}\\ln(2\\pi\\sigma^2)$. Como $\\sigma^2$ é constante, os fatores $\\frac{1}{2\\sigma^2}$ e $\\frac{1}{2}\\ln(2\\pi\\sigma^2)$ não deslocam o mínimo. Logo, minimizar a NLL gaussiana com variância fixa equivale, a menos de constantes, a minimizar o erro quadrático médio (MSE).
- Com distribuições Bernoulli ou Categórica, minimizar a NLL leva direto à Cross-Entropy.`,
            callout: {
              type: 'math',
              title: 'Por que trabalhar com log-probabilidades',
              content:
                'Porque $\\log(a \\cdot b) = \\log a + \\log b$. Somar logaritmos evita que produtos de probabilidades virem zero por underflow, e a derivada de uma soma é a soma das derivadas, o que deixa o cálculo de gradientes em mini-lotes simples e estável.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Teorema de Bayes e máxima verossimilhança logarítmica',
          formulaLatex:
            'P(H \\mid E) = \\frac{P(E \\mid H)\\,P(H)}{P(E)}, \\qquad \\hat{\\theta}_{\\text{MLE}} = \\arg\\max_{\\theta} \\sum_{i=1}^{N} \\log P(x_i \\mid \\theta)',
          explanation:
            'À esquerda, o teorema de Bayes inverte uma probabilidade condicional para atualizar a chance de $H$ após observar $E$. À direita, a máxima verossimilhança escolhe os parâmetros $\\theta$ que tornam mais prováveis os $N$ exemplos observados no treino.',
          symbolGlossary: [
            {
              symbol: 'P(H \\mid E)',
              meaning: 'Probabilidade a posteriori (chance da hipótese após a evidência)',
              intuition:
                'O valor que queremos saber depois de receber um exame ou dado novo.',
            },
            {
              symbol: 'P(E \\mid H)',
              meaning: 'Verossimilhança (likelihood) da evidência se a hipótese for verdadeira',
              intuition:
                'Mostra o quanto a hipótese $H$ combina com a pista $E$ observada.',
            },
            {
              symbol: 'P(H)',
              meaning: 'Probabilidade a priori (prevalência ou chance inicial)',
              intuition:
                'Quão comum é a hipótese $H$ antes de olhar qualquer pista nova.',
            },
            {
              symbol: 'P(E)',
              meaning: 'Evidência total (constante de normalização)',
              intuition:
                'Chance geral de $E$ acontecer por qualquer motivo: $P(E \\mid H)P(H) + P(E \\mid \\neg H)P(\\neg H)$.',
            },
            {
              symbol: '\\hat{\\theta}_{\\text{MLE}}',
              meaning: 'Estimador de máxima verossimilhança dos parâmetros',
              intuition:
                'Os valores de $\\theta$ que deixam os dados observados o menos improvável possível.',
            },
            {
              symbol: '\\arg\\max_{\\theta}',
              meaning: 'O valor de $\\theta$ onde a expressão atinge o máximo',
              intuition:
                'Devolve qual ajuste $\\theta$ chegou ao topo, e não a altura do topo.',
            },
          ],
          workedExample: {
            title: 'Resolver o paradoxo do exame médico passo a passo',
            steps: [
              'A doença rara $D$ atinge 1 em 1.000 pessoas, então $P(D) = 0.001$ e $P(\\neg D) = 0.999$.',
              'O teste tem sensibilidade de 99% nos doentes, $P(+ \\mid D) = 0.99$, e taxa de falso positivo de 1% nos saudáveis, $P(+ \\mid \\neg D) = 0.01$.',
              'Calculamos a chance total de dar positivo $P(+)$ somando os dois grupos: $P(+) = P(+ \\mid D)P(D) + P(+ \\mid \\neg D)P(\\neg D) = (0.99)(0.001) + (0.01)(0.999) = 0.00099 + 0.00999 = 0.01098$.',
              'Aplicamos o teorema de Bayes: $P(D \\mid +) = \\frac{P(+ \\mid D)P(D)}{P(+)} = \\frac{0.00099}{0.01098} \\approx 0.09016$.',
              'Em porcentagem, a chance real de estar doente após um único exame positivo é de apenas $9{,}02\\%$.',
            ],
            conclusion:
              'Mesmo com 99% de acerto, a baixa prevalência da doença ($0{,}1\\%$) gera $10\\times$ mais falsos positivos entre saudáveis do que acertos em doentes. É por isso que médicos pedem um segundo exame confirmatório.',
          },
        },
        codeExample: {
          title: 'Bayes e máxima verossimilhança em NumPy',
          language: 'python',
          description:
            'Conferimos a conta do exame médico com Bayes e testamos quatro valores candidatos de $p$ para ver qual maximiza a log-verossimilhança de 7 caras em 10 lançamentos.',
          code: `import numpy as np

# 1) Teorema de Bayes: exame médico para doença rara
p_D = 0.001
p_pos_dado_D = 0.99
p_pos_dado_naoD = 0.01

p_pos = p_pos_dado_D * p_D + p_pos_dado_naoD * (1 - p_D)
p_D_dado_pos = (p_pos_dado_D * p_D) / p_pos
print(f"Bayes P(Doente | Positivo) = {p_D_dado_pos:.4f} ({p_D_dado_pos*100:.2f}%)")

# 2) Log-MLE para uma moeda jogada 10 vezes (7 caras = 1, 3 coroas = 0)
lancamentos = np.array([1, 1, 0, 1, 1, 1, 0, 1, 0, 1])

for p in [0.3, 0.5, 0.7, 0.9]:
    # log P(dados | p) = sum(x*log(p) + (1-x)*log(1-p))
    log_lik = np.sum(lancamentos * np.log(p) + (1 - lancamentos) * np.log(1 - p))
    print(f"p = {p:.1f} -> log-verossimilhança = {log_lik:.4f}")`,
          expectedOutput: `Bayes P(Doente | Positivo) = 0.0902 (9.02%)
p = 0.3 -> log-verossimilhança = -9.4978
p = 0.5 -> log-verossimilhança = -6.9315
p = 0.7 -> log-verossimilhança = -6.1086
p = 0.9 -> log-verossimilhança = -7.6453`,
        },
        commonPitfalls: [
          {
            myth: '$P(A \\mid B)$ vale o mesmo que $P(B \\mid A)$.',
            reality:
              'Confundir as duas chama-se falácia do promotor. A chance de o exame dar positivo estando doente ($99\\%$) é bem diferente da chance de estar doente após um exame positivo ($9\\%$).',
          },
          {
            myth: 'Eventos mutuamente exclusivos (que não acontecem juntos) são independentes.',
            reality:
              'Acontece quase o contrário. Se dois eventos de chance positiva não podem ocorrer juntos (como sair 1 ou 6 num dado), saber que um saiu zera ($0\\%$) a chance do outro; eles dependem fortemente um do outro.',
          },
          {
            myth: 'No código, dá para maximizar o produto bruto das probabilidades sem logaritmo.',
            reality:
              'Em float64, multiplicar $1.000$ probabilidades de $0.1$ dá $10^{-1000}$, que vira `0.0` por underflow e apaga o gradiente. Trabalhar com log-probabilidades é necessário na prática.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que maximizamos $\\sum \\log P(x_i \\mid \\theta)$ em vez do produto $\\prod P(x_i \\mid \\theta)$ na máxima verossimilhança?',
            options: [
              'Porque $\\log$ mantém o ponto de máximo, troca produtos por somas e evita underflow numérico.',
              'Porque o logaritmo transforma probabilidades em valores maiores que $1$ e acelera o otimizador.',
              'Porque o produto de probabilidades viola a hipótese i.i.d., enquanto a soma garante independência.',
              'Porque a derivada de qualquer produto de probabilidades zera quando o modelo tem várias variáveis.',
            ],
            correctIndex: 0,
            explanation:
              'Como $\\log$ é sempre crescente, o $\\theta$ que maximiza $\\log \\mathcal{L}(\\theta)$ é o mesmo que maximiza $\\mathcal{L}(\\theta)$, mas somar logaritmos evita underflow e facilita derivar.',
          },
          {
            question:
              'Qual distribuição descreve a saída do Softmax de um modelo de linguagem ao escolher o próximo token entre $50.000$ opções?',
            options: [
              'Distribuição de Bernoulli, atribuindo chances independentes entre $0$ e $1$ a cada palavra.',
              'Distribuição Gaussiana multivariada centrada no índice numérico da palavra anterior.',
              'Distribuição Uniforme Contínua definida sobre o intervalo real $[0, 50.000]$ após o cálculo.',
              'Distribuição Categórica, repartindo chance somando $1$ entre $K$ opções exclusivas.',
            ],
            correctIndex: 3,
            explanation:
              'A distribuição Categórica atribui uma probabilidade a cada uma de $K$ classes mutuamente exclusivas ($\\sum_{k=1}^K p_k = 1$), exatamente o que o Softmax devolve sobre o vocabulário.',
          },
          {
            question:
              'Num filtro de spam bayesiano, se 80% dos e-mails recebidos historicamente são spam ($P(\\text{Spam}) = 0.8$), qual termo do teorema de Bayes é esse $0.8$?',
            options: [
              'A probabilidade a posteriori $P(\\text{Spam} \\mid \\text{Texto})$ depois de ler a mensagem.',
              'A probabilidade a priori $P(H)$, ou seja, a frequência inicial antes de ler o novo e-mail.',
              'A verossimilhança $P(\\text{Texto} \\mid \\text{Spam})$ de achar palavras suspeitas no texto.',
              'A constante normalizadora $P(E)$ que faz todas as chances finais somarem exatamente $1$.',
            ],
            correctIndex: 1,
            explanation:
              'A frequência histórica observada antes de abrir o e-mail atual é a probabilidade a priori $P(H)$.',
          },
        ],
        references: [
          {
            title: 'Deisenroth, Faisal & Ong — Mathematics for Machine Learning, Cap. 6: Probabilidade',
            url: 'https://mml-book.github.io/',
            kind: 'livro',
          },
          {
            title: 'Goodfellow, Bengio & Courville — Deep Learning, Seção 5.5: Máxima Verossimilhança',
            url: 'https://www.deeplearningbook.org/',
            kind: 'livro',
          },
          {
            title: 'Dive into Deep Learning — Probabilidade e Estatística',
            url: 'https://d2l.ai/chapter_preliminaries/probability.html',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 2.3
      // ------------------------------------------------------------------------
      {
        id: 'w2-l3',
        weekId: 2,
        number: '2.3',
        title: 'Entropia, entropia cruzada e divergência',
        tagline:
          'Meça incerteza em bits, use entropia cruzada como perda e interprete a divergência KL.',
        durationMin: 45,
        intuition: {
          hook: 'Ouvir na previsão do tempo que amanhã o Sol nasce no leste não traz novidade nenhuma. Já ouvir que nevou em Copacabana no Carnaval chama atenção na hora. Em 1948, Claude Shannon transformou essa ideia de surpresa numa fórmula que hoje treina praticamente todo classificador e modelo de linguagem.',
          analogyTitle: 'Adivinhar cartas com perguntas de sim ou não',
          analogyBody:
            'Num baralho de 8 cartas igualmente prováveis, cortar as opções ao meio descobre qualquer carta em 3 perguntas de sim ou não ($\\log_2 8 = 3$ bits). Se o Ás sair 90% das vezes, perguntar primeiro se é o Ás acerta logo na primeira rodada na maior parte dos jogos. A entropia dá o limite inferior do número médio de perguntas por símbolo conhecendo as chances reais (limite atingível no caso geral só codificando vários sorteios em bloco). A entropia cruzada é o custo médio usando as apostas de um modelo imperfeito, e a divergência KL é o desperdício extra causado por esse erro.',
          keyTakeaways: [
            'A auto-informação $I(x) = -\\log P(x)$ mede surpresa: eventos certos ($P=1$) têm surpresa $0$, e eventos raros têm surpresa alta.',
            'A entropia $H(P)$ é o limite inferior do número médio de bits por símbolo, máxima quando tudo é igualmente provável e zero num evento certo.',
            'A Cross-Entropy $H(P, Q)$ é a perda padrão em classificação e LLMs; para rótulos one-hot, ela vira apenas $-\\log Q(\\text{classe certa})$.',
            'Como $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ e $H(P)$ é fixo, minimizar Cross-Entropy equivale a reduzir a divergência KL entre o modelo e os dados.',
          ],
        },
        sections: [
          {
            title: 'Informação e entropia de Shannon',
            body: `Em 1948, o engenheiro Claude Shannon abriu a Teoria da Informação definindo a **auto-informação** (ou surpresa) de ver um evento $x$ que ocorre com probabilidade $P(x)$:

$$I(x) = -\\log_2 P(x)$$

Os valores extremos batem direto com a intuição:
- Para um evento certo ($P = 1$), temos $-\\log_2(1) = 0$ bits, ou seja, nenhuma surpresa.
- Para uma cara numa moeda honesta ($P = 0.5$), temos $-\\log_2(0.5) = 1$ bit de informação.
- Para um evento raro ($P = 1/1024$), temos $-\\log_2(1/1024) = 10$ bits de surpresa.

A **entropia de Shannon** $H(P)$ é a média ponderada dessa surpresa sobre todos os resultados possíveis. Pelo teorema da codificação de fonte de Shannon, ela marca o limite inferior do número médio de perguntas sim ou não (bits) por símbolo, atingível no caso geral apenas codificando blocos de vários símbolos juntos:

$$H(P) = -\\sum_{i=1}^{K} P(i) \\log_2 P(i)$$

Uma moeda justa $[0.5, 0.5]$ atinge a entropia máxima de $1.0$ bit. Já uma moeda viciada $[0.99, 0.01]$ tem entropia perto de $\\approx 0.08$ bits, porque quase sempre dá o mesmo lado.

Em modelos de linguagem, avaliamos a **perplexidade** aplicando a exponencial na mesma base usada na cross-entropy média por token ($H_{\\text{CE}}$): $\\text{PPL} = 2^{H_{\\text{CE}}}$ quando $H_{\\text{CE}}$ está em bits ($\\log_2$), ou $\\text{PPL} = e^{H_{\\text{CE}}}$ quando está em nats ($\\ln$). As duas contas dão o mesmo valor. Uma perplexidade de $10$ significa que, na média, o modelo hesita tanto quanto escolher no escuro entre $10$ tokens igualmente prováveis.`,
            callout: {
              type: 'fun',
              title: 'Por que Shannon chamou a medida de entropia',
              content:
                'Shannon estava em dúvida entre chamar $H(P)$ de informação ou incerteza. O matemático John von Neumann recomendou entropia por dois motivos: a fórmula já existia na termodinâmica e, como pouca gente entendia bem o termo, Shannon levaria vantagem nas discussões.',
            },
          },
          {
            title: 'Entropia cruzada como função de perda',
            body: `Ao treinar um modelo, comparamos duas distribuições: a distribuição real dos dados $P$ e a distribuição prevista pelo modelo $Q$. A **entropia cruzada** (Cross-Entropy) mede a surpresa média que o modelo $Q$ leva quando os eventos vêm da realidade $P$:

$$H(P, Q) = -\\sum_{i=1}^{K} P(i) \\log Q(i)$$

Na maior parte dos problemas de classificação e no pré-treino de LLMs, o rótulo real é one-hot: a classe certa $c$ tem probabilidade $P(c) = 1$ e todas as outras têm $0$. A soma inteira sobra em um só termo:

$$\\mathcal{L}_{\\text{CE}} = -\\ln Q(c)$$

Esse formato funciona bem para ajustar pesos porque pune forte a confiança errada:
- Se o modelo acerta convicto ($Q(c) = 0.99$), a perda fica em $-\\ln(0.99) \\approx 0.01$.
- Se o modelo fica em cima do muro ($Q(c) = 0.50$), a perda sobe para $-\\ln(0.50) \\approx 0.69$.
- Se o modelo erra convicto ($Q(c) = 0.001$), a perda salta para $-\\ln(0.001) \\approx 6.91$, gerando um gradiente grande para corrigir os pesos.

Todo grande modelo de linguagem é pré-treinado minimizando a média dessa perda $-\\ln Q(w_t \\mid w_1, \\dots, w_{t-1})$ sobre trilhões de tokens.`,
            callout: {
              type: 'math',
              title: 'Bits com log2 e nats com ln',
              content:
                'Livros de teoria da informação costumam usar $\\log_2$ (bits). No PyTorch e no NumPy usamos o logaritmo natural $\\ln$ (nats), porque a derivada de $\\ln(x)$ é direto $1/x$. Como $\\log_2(x) = \\ln(x) / \\ln(2)$, trocar a base só multiplica a curva por uma constante e não altera o mínimo.',
            },
          },
          {
            title: 'Divergência KL e por que a ordem importa',
            body: `Para saber quanto o modelo $Q$ piora em relação à distribuição real $P$, subtraímos a incerteza inevitável dos dados ($H(P)$) da entropia cruzada ($H(P, Q)$). A diferença é a **divergência de Kullback-Leibler (KL)**:

$$D_{\\text{KL}}(P \\| Q) = H(P, Q) - H(P) = \\sum_{i=1}^{K} P(i) \\log \\frac{P(i)}{Q(i)}$$

Duas propriedades importam no dia a dia. Primeiro, ela nunca é negativa ($D_{\\text{KL}}(P \\| Q) \\ge 0$) e só zera quando $Q$ copia $P$ exatamente ($P = Q$). Como $H(P)$ não depende dos pesos do modelo, minimizar Cross-Entropy minimiza a divergência KL.

Segundo, ela é assimétrica ($D_{\\text{KL}}(P \\| Q) \\neq D_{\\text{KL}}(Q \\| P)$). Se um evento acontece nos dados ($P(i) > 0$) mas o modelo dá chance zero ($Q(i) = 0$), a razão $P(i)/Q(i)$ dispara para $+\\infty$. Isso obriga $Q$ a cobrir todas as regiões onde $P$ aparece.

Em sistemas atuais, a divergência KL aparece explicitamente em VAEs (aproximando o espaço latente de uma Gaussiana), em destilação de conhecimento (um modelo menor imitando as probabilidades de um maior) e no alinhamento por RLHF ou GRPO, onde um termo $\\beta \\, D_{\\text{KL}}(\\pi_{\\theta} \\| \\pi_{\\text{ref}})$ impede que o LLM perca a coerência da língua enquanto busca notas maiores.`,
            callout: {
              type: 'warning',
              title: 'Divergência KL não é uma distância matemática',
              content:
                'Mesmo que muita gente chame a KL de distância entre distribuições, ela não satisfaz simetria ($d(P,Q) = d(Q,P)$) nem desigualdade triangular. Por isso escrevemos $D_{\\text{KL}}(P \\| Q)$ com barra dupla para marcar a direção.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Entropia, entropia cruzada e divergência KL',
          formulaLatex:
            'H(P, Q) = -\\sum_{i=1}^{K} P(i) \\log Q(i) = H(P) + D_{\\text{KL}}(P \\| Q), \\quad D_{\\text{KL}}(P \\| Q) = \\sum_{i=1}^{K} P(i) \\log \\frac{P(i)}{Q(i)}',
          explanation:
            'A entropia cruzada $H(P, Q)$ se divide na soma de duas partes: a entropia própria dos dados $H(P)$, que nenhum modelo reduz, e a divergência KL $D_{\\text{KL}}(P \\| Q)$, que mede o desperdício extra causado pelos erros de $Q$.',
          symbolGlossary: [
            {
              symbol: 'P(i)',
              meaning: 'Probabilidade verdadeira da classe ou evento $i$',
              intuition:
                'A distribuição real dos dados, muitas vezes $1$ na classe certa e $0$ nas demais.',
            },
            {
              symbol: 'Q(i)',
              meaning: 'Probabilidade prevista pelo modelo para o evento $i$',
              intuition:
                'A saída que vem do Softmax da rede neural.',
            },
            {
              symbol: 'H(P)',
              meaning: 'Entropia de Shannon da distribuição real $P$',
              intuition:
                'A incerteza mínima dos próprios dados; nenhum modelo consegue ficar abaixo dela.',
            },
            {
              symbol: 'H(P, Q)',
              meaning: 'Entropia cruzada (Cross-Entropy) entre $P$ e $Q$',
              intuition:
                'O custo médio pago pelo modelo $Q$ ao tentar prever eventos vindos de $P$.',
            },
            {
              symbol: 'D_{\\text{KL}}(P \\| Q)',
              meaning: 'Divergência de Kullback-Leibler de $P$ em relação a $Q$',
              intuition:
                'Quantos bits ou nats extras se perdem por usar $Q$ no lugar da distribuição real $P$.',
            },
          ],
          workedExample: {
            title: 'Decompor entropia cruzada e divergência KL em bits',
            steps: [
              'Considere 3 classes (`Gato`, `Cachorro`, `Pássaro`), com distribuição real $P = [0.5, 0.5, 0.0]$ e modelo $Q = [0.5, 0.25, 0.25]$. Usando $\\log_2$ (bits), lembre que $\\log_2(0.5) = -1$ e $\\log_2(0.25) = -2$.',
              'Entropia real $H(P)$: $H(P) = -(0.5 \\log_2 0.5 + 0.5 \\log_2 0.5 + 0) = -(0.5(-1) + 0.5(-1)) = 1.0\\text{ bit}$.',
              'Entropia cruzada $H(P, Q)$: $H(P, Q) = -(0.5 \\log_2 0.5 + 0.5 \\log_2 0.25 + 0) = -(0.5(-1) + 0.5(-2)) = -(-0.5 - 1.0) = 1.5\\text{ bits}$.',
              'Divergência KL $D_{\\text{KL}}(P \\| Q)$: $0.5 \\log_2\\!\\left(\\frac{0.5}{0.5}\\right) + 0.5 \\log_2\\!\\left(\\frac{0.5}{0.25}\\right) = 0.5 \\log_2(1) + 0.5 \\log_2(2) = 0 + 0.5(1) = 0.5\\text{ bits}$.',
              'Conferindo a soma $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$: $H(P) + D_{\\text{KL}}(P \\| Q) = 1.0 + 0.5 = 1.5\\text{ bits} = H(P, Q)$.',
            ],
            conclusion:
              'Os dados trazem $1.0$ bit inevitável de incerteza. Como o modelo $Q$ jogou $25\\%$ de chance em `Pássaro`, ele paga $0.5$ bit extra de divergência KL, somando $1.5$ bit de Cross-Entropy.',
          },
        },
        codeExample: {
          title: 'Entropia, divergência KL e perplexidade em NumPy',
          language: 'python',
          description:
            'Conferimos a conta em bits do exemplo resolvido, mostramos que a divergência KL muda ao inverter a ordem e calculamos a perplexidade de um modelo em 3 tokens.',
          code: `import numpy as np

eps = 1e-12
P = np.array([0.5, 0.5, 0.0])
Q = np.array([0.5, 0.25, 0.25])

# Máscara para ignorar termos com P(i) == 0 (pois 0 * log(0) = 0)
m = P > 0
H_P = -np.sum(P[m] * np.log2(P[m]))
H_PQ = -np.sum(P[m] * np.log2(Q[m] + eps))
KL_PQ = np.sum(P[m] * np.log2(P[m] / (Q[m] + eps)))

print(f"H(P)={H_P:.4f} bits | H(P,Q)={H_PQ:.4f} bits | KL(P||Q)={KL_PQ:.4f} bits")
print(f"H(P) + KL(P||Q) = {H_P + KL_PQ:.4f} bits")

# Comprovando que Divergência KL NÃO é simétrica
P2 = np.array([0.5, 0.4, 0.1])
Q2 = np.array([0.5, 0.25, 0.25])
kl_ab = np.sum(P2 * np.log2(P2 / Q2))
kl_ba = np.sum(Q2 * np.log2(Q2 / P2))
print(f"Assimetria: KL(P2||Q2)={kl_ab:.4f} != KL(Q2||P2)={kl_ba:.4f}")

# Perplexidade de um LLM que atribuiu [0.80, 0.50, 0.90] aos 3 tokens corretos
probs_corretos = np.array([0.80, 0.50, 0.90])
nll_media = -np.mean(np.log(probs_corretos))
perplexidade = np.exp(nll_media)
print(f"NLL média={nll_media:.4f} nats | Perplexidade={perplexidade:.2f}")`,
          expectedOutput: `H(P)=1.0000 bits | H(P,Q)=1.5000 bits | KL(P||Q)=0.5000 bits
H(P) + KL(P||Q) = 1.5000 bits
Assimetria: KL(P2||Q2)=0.1390 != KL(Q2||P2)=0.1610
NLL média=0.3406 nats | Perplexidade=1.41`,
        },
        commonPitfalls: [
          {
            myth: 'Entropia alta indica uma distribuição previsível e concentrada.',
            reality:
              'É o contrário. Entropia mede incerteza: uma distribuição uniforme tem a maior entropia possível, e um evento certo tem entropia zero.',
          },
          {
            myth: 'Trocar $D_{\\text{KL}}(P \\| Q)$ por $D_{\\text{KL}}(Q \\| P)$ não muda o resultado do treino.',
            reality:
              'A ordem altera o comportamento do modelo. $D_{\\text{KL}}(P \\| Q)$ (forward KL) força $Q$ a cobrir todos os modos de $P$ (mean-seeking); $D_{\\text{KL}}(Q \\| P)$ (reverse KL, usada em RLHF) puxa $Q$ para um pico seguro sem se arriscar em áreas improváveis (mode-seeking).',
          },
          {
            myth: 'Usar `np.log` (base $e$) em vez de `np.log2` (base $2$) gera um classificador diferente.',
            reality:
              'Trocar a base só muda a unidade de bits para nats por um fator fixo de $\\ln 2 \\approx 0.693$. Os gradientes continuam proporcionais e o mínimo é o mesmo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Entre as quatro distribuições sobre 4 classes abaixo, qual tem a maior entropia de Shannon?',
            options: [
              '$[1.0, 0.0, 0.0, 0.0]$',
              '$[0.7, 0.1, 0.1, 0.1]$',
              '$[0.25, 0.25, 0.25, 0.25]$',
              '$[0.5, 0.5, 0.0, 0.0]$',
            ],
            correctIndex: 2,
            explanation:
              'A entropia atinge o máximo na distribuição uniforme $[0.25, 0.25, 0.25, 0.25]$ ($H = \\log_2 4 = 2.0$ bits), onde todas as opções têm a mesma chance e a incerteza é maior.',
          },
          {
            question:
              'Num classificador com rótulo one-hot, o que acontece com a Cross-Entropy $-\\ln Q(c)$ quando o modelo dá probabilidade $Q(c)$ cada vez mais perto de $0$ para a classe certa?',
            options: [
              'A perda sobe rumo a $+\\infty$, punindo com força um erro confiante.',
              'A perda estaciona no teto $1.0$, assim como no erro quadrático médio.',
              'A perda cai para perto de $0$, porque multiplicar por número pequeno reduz a soma.',
              'A perda fica negativa e passa a incentivar o otimizador a baixar ainda mais $Q(c)$.',
            ],
            correctIndex: 0,
            explanation:
              'Quando $Q(c) \\to 0^+$, $\\ln Q(c) \\to -\\infty$, então $-\\ln Q(c) \\to +\\infty$. Essa penalidade alta cria gradientes fortes para corrigir erros confiantes.',
          },
          {
            question:
              'Por que minimizar a Cross-Entropy $H(P, Q)$ nos pesos de $Q$ equivale a minimizar a divergência $D_{\\text{KL}}(P \\| Q)$?',
            options: [
              'Porque $H(P)$ vale sempre zero em qualquer base rotulada por humanos.',
              'Porque a divergência KL é simétrica e igual à metade da Cross-Entropy em base $e$.',
              'Porque $D_{\\text{KL}}(P \\| Q)$ e $H(P, Q)$ medem a distância euclidiana entre $P$ e $Q$.',
              'Porque $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ e $H(P)$ não depende dos pesos de $Q$.',
            ],
            correctIndex: 3,
            explanation:
              'Ao derivar $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ nos parâmetros $\\theta$ de $Q$, a derivada da constante $H(P)$ é zero, então os gradientes das duas funções coincidem.',
          },
        ],
        references: [
          {
            title: 'Goodfellow, Bengio & Courville — Deep Learning, Seção 3.13: Teoria da Informação',
            url: 'https://www.deeplearningbook.org/',
            kind: 'livro',
          },
          {
            title: 'Dive into Deep Learning — Apêndice de Teoria da Informação',
            url: 'https://d2l.ai/chapter_appendix-mathematics-for-deep-learning/information-theory.html',
            kind: 'livro',
          },
          {
            title: 'Documentação oficial do SciPy — scipy.stats.entropy (Entropia e Divergência KL)',
            url: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.entropy.html',
            kind: 'docs',
          },
        ],
      },
    ],
  },

  // ============================================================================
  // SEMANA 3: Aprendizado de máquina clássico
  // ============================================================================
  {
    id: 3,
    slug: 'machine-learning-otimizacao',
    phase: 'Fundações',
    title: 'Aprendizado de máquina clássico',
    subtitle:
      'Como treinar, regularizar, avaliar e auditar modelos em dados de tabelas.',
    estimatedHours: '14–18 horas',
    difficulty: 'Intermediário',
    accent: 'emerald',
    mathPrereq:
      'Semanas 1 e 2: multiplicação de matrizes, gradientes, regra da cadeia, probabilidade e entropia cruzada.',
    learningGoals: [
      'Implementar regressão linear (MSE) e regressão logística (sigmoide e BCE) em NumPy com gradiente descendente.',
      'Diagnosticar underfitting e overfitting, aplicar regularização L1 e L2, usar validação cruzada e evitar vazamento de dados.',
      'Comparar árvores de decisão, Random Forest, Gradient Boosting, modelos tabulares atuais e otimizadores como Momentum e AdamW.',
      'Avaliar classificadores em bases desbalanceadas com matriz de confusão, precisão, recall, F1, ROC-AUC, PR-AUC, limiares e calibração.',
      'Aplicar aprendizado não supervisionado com K-Means, PCA via SVD, DBSCAN e detecção de anomalias.',
      'Conduzir um projeto completo com dados tabulares em pandas e scikit-learn, usando pipelines sem vazamento, Gini e auditoria por subgrupo.',
    ],
    recommendedPlaygroundId: 'math-gradient',
    pythonLabId: 'lab-w3',
    clusterVmId: 'vm-math-01',
    lessons: [
      // ------------------------------------------------------------------------
      // AULA 3.1
      // ------------------------------------------------------------------------
      {
        id: 'w3-l1',
        weekId: 3,
        number: '3.1',
        title: 'Regressão linear e logística na prática',
        tagline:
          'Implemente regressão linear e logística com gradiente descendente para prever números e probabilidades.',
        durationMin: 45,
        intuition: {
          hook: 'Duas perguntas aparecem o tempo todo em projetos com planilhas: quanto vale este apartamento pela área dele, e qual a chance de esta compra no cartão ser fraude? Na primeira precisamos de um número contínuo; na segunda, de uma probabilidade entre 0 e 1. Dois modelos clássicos resolvem os dois casos usando o mesmo ciclo de treino.',
          analogyTitle: 'Uma régua com elásticos e uma curva em S',
          analogyBody:
            'Na regressão linear, prenda os pontos dos dados num quadro e ligue cada ponto a uma régua rígida com um elástico vertical. Quando você solta a régua, ela se ajeita na posição onde a soma das tensões ao quadrado fica a menor possível. Já na regressão logística, uma reta comum pode sair abaixo de $0$ ou acima de $1$; dobrá-la numa rampa suave em forma de S (a sigmoide) mantém a saída sempre entre $0$ e $1$.',
          keyTakeaways: [
            'A regressão linear prevê números contínuos ($\\hat{y} = \\mathbf{w}^\\top \\mathbf{x} + b$) reduzindo o MSE, uma curva convexa com mínimo único quando as colunas são linearmente independentes.',
            'Apesar do nome, a regressão logística faz classificação: passa a pontuação linear $z$ pela sigmoide $\\sigma(z)$ e treina com Binary Cross-Entropy (BCE).',
            'Nos dois modelos o gradiente tem a mesma cara proporcional a $(\\hat{y} - y) \\cdot x$; quando as classes são separáveis, a BCE pede regularização L2 para ter mínimo finito.',
            'Todo laço de treino, da regressão simples a um LLM, repete quatro passos: forward, cálculo da perda, gradientes e atualização dos pesos.',
          ],
        },
        sections: [
          {
            title: 'Regressão linear e erro quadrático médio',
            body: `Para prever um número contínuo, como o preço de um imóvel, o consumo de luz ou o tempo de entrega, a **regressão linear** combina as colunas de entrada numa soma ponderada:

$$\\hat{y} = \\mathbf{w}^\\top \\mathbf{x} + b$$

Para medir o erro dessa reta ou hiperplano sobre $N$ exemplos de treino, usamos o **erro quadrático médio (MSE)**:

$$\\mathcal{L}_{\\text{MSE}}(\\mathbf{w}, b) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i)^2$$

Elevar ao quadrado em vez de somar direto $(\\hat{y}_i - y_i)$ resolve três coisas ao mesmo tempo. Erros positivos ($+5$) e negativos ($-5$) deixam de se cancelar, erros grandes pesam bem mais, e a função vira uma tigela suave e convexa. Ela tem um mínimo global único sempre que as colunas de entrada (incluindo a coluna de $1$s do viés) são linearmente independentes, ou seja, nenhuma coluna é combinação linear exata de outras. Se houver colinearidade perfeita (como guardar a mesma distância em metros e em centímetros), ainda existe mínimo global, mas infinitos conjuntos de pesos empatam no mesmo MSE mínimo.

Existe uma solução fechada chamada equação normal, $\\mathbf{w} = (X^\\top X)^{-1} X^\\top \\mathbf{y}$. Porém, montar $X^\\top X$ gasta memória $O(d^2)$ e inverter a matriz $d \\times d$ leva tempo $O(d^3)$, o que inviabiliza a conta quando $d = 100.000$ features. Com muitas colunas, o gradiente descendente escala bem melhor.`,
            callout: {
              type: 'tip',
              title: 'Padronize colunas em escalas muito diferentes',
              content:
                'Numa tabela com salário (de 2.000 a 50.000 reais) e número de filhos (de 0 a 5), a diferença de escala de $10.000\\times$ achata a tigela do MSE numa fenda estreita onde o gradiente ziguezagueia. Padronizar cada coluna para média $0$ e desvio padrão $1$ ($x_{\\text{norm}} = (x - \\mu)/\\sigma$) reduz esse achatamento, aproximando curvas circulares quando as colunas não são correlacionadas, e acelera a convergência.',
            },
          },
          {
            title: 'Regressão logística para classificação',
            body: `Tentar usar regressão linear para classificar e-mails em \`0\` (normal) ou \`1\` (spam) falha por dois motivos: a reta devolve valores sem sentido como $-0.4$ ou $+2.7$, e um único exemplo muito distante desloca toda a fronteira de decisão.

A **regressão logística** resolve isso em duas etapas. Primeiro ela calcula a pontuação linear (chamada de logit), $z = \\mathbf{w}^\\top \\mathbf{x} + b$. Depois passa $z$ pela função **sigmoide** $\\sigma(z) = \\frac{1}{1 + e^{-z}}$, que leva qualquer número em $(-\\infty, +\\infty) \\to (0, 1)$. Em $z = 0$ temos $\\sigma(0) = 0.5$ (a fronteira exata); para $z \\gg 0$, $\\sigma(z) \\to 1$; e para $z \\ll 0$, $\\sigma(z) \\to 0$.

Como vimos na Semana 2, ligamos a probabilidade $\\hat{p} = \\sigma(z)$ à perda **Binary Cross-Entropy (BCE)**. Para um exemplo individual com perda $\\ell = -[y\\ln\\hat{p} + (1 - y)\\ln(1 - \\hat{p})]$, a derivada em relação a $\\hat{p}$ é:

$$\\frac{\\partial \\ell}{\\partial \\hat{p}} = -\\frac{y}{\\hat{p}} + \\frac{1 - y}{1 - \\hat{p}} = \\frac{\\hat{p} - y}{\\hat{p}(1 - \\hat{p})}$$

Usando a derivada da sigmoide da Aula 2.1, $\\frac{\\partial \\hat{p}}{\\partial z} = \\sigma'(z) = \\hat{p}(1 - \\hat{p})$, multiplicamos os dois termos pela regra da cadeia. O fator $\\hat{p}(1 - \\hat{p})$ cancela e sobra apenas $\\frac{\\partial \\ell}{\\partial z} = \\hat{p} - y$. Tirando a média nos $N$ exemplos, os gradientes ficam diretos:

$$\\frac{\\partial \\mathcal{L}_{\\text{BCE}}}{\\partial \\mathbf{w}} = \\frac{1}{N} X^\\top (\\hat{\\mathbf{p}} - \\mathbf{y}), \\qquad \\frac{\\partial \\mathcal{L}_{\\text{BCE}}}{\\partial b} = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{p}_i - y_i)$$`,
            callout: {
              type: 'fun',
              title: 'Um único neurônio de rede neural',
              content:
                'A regressão logística é exatamente uma rede neural de um só neurônio, com ativação sigmoide e perda Cross-Entropy. Empilhar camadas desses blocos forma um Multi-Layer Perceptron (MLP).',
            },
          },
          {
            title: 'O ciclo de treino em batch, SGD e mini-batch',
            body: `Tanto numa regressão logística de 20 linhas quanto num modelo de linguagem enorme, o treino repete quatro passos por várias **épocas** (voltas completas nos dados):
1. Forward pass: calcula as previsões $\\hat{\\mathbf{y}}$ com os pesos atuais.
2. Perda: mede o erro com MSE, BCE ou Cross-Entropy.
3. Backward pass: calcula os gradientes $\\nabla_{\\mathbf{w}} \\mathcal{L}$ e $\\nabla_{b} \\mathcal{L}$.
4. Atualização: move os pesos no sentido oposto ao gradiente.

O que muda entre os três modos de gradiente descendente é quantos exemplos entram em cada atualização:
- Batch GD usa todos os exemplos da base de uma vez; o gradiente sai exato, mas fica lento em tabelas com milhões de linhas.
- SGD puro (Stochastic GD) usa apenas 1 exemplo por passo; roda rápido e com ruído, mas subaproveita o paralelismo da GPU.
- Mini-Batch GD, o padrão na prática, usa blocos de $32, 64, 256$ ou mais exemplos por passo, equilibrando estabilidade do gradiente e velocidade na GPU.`,
            callout: {
              type: 'math',
              title: 'Classes separáveis e o papel da regularização L2',
              content:
                'MSE e BCE são convexas e não prendem o treino em mínimos locais. Ainda assim, quando as duas classes são perfeitamente separáveis (como no exemplo de spam abaixo, com $x \\le 1$ normal e $x \\ge 2$ spam), a BCE pura não tem mínimo finito: para empurrar $\\sigma(z)$ rumo a $0$ e $1$, $|w|$ e $|b|$ crescem sem parar. Por isso costumamos juntar regularização L2 (Aula 3.2) à regressão logística, garantindo um mínimo finito e único.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Regressão logística com sigmoide e BCE',
          formulaLatex:
            '\\hat{p} = \\sigma(z) = \\frac{1}{1 + e^{-z}}, \\quad \\mathcal{L}_{\\text{BCE}} = -\\frac{1}{N} \\sum_{i=1}^{N} \\Big[ y_i \\ln(\\hat{p}_i) + (1 - y_i) \\ln(1 - \\hat{p}_i) \\Big]',
          explanation:
            'A sigmoide transforma o logit $z = \\mathbf{w}^\\top \\mathbf{x} + b$ em probabilidade $\\hat{p} \\in (0, 1)$. Na Binary Cross-Entropy, os rótulos $0$ e $1$ funcionam como um seletor: se $y_i = 1$, entra só $-\\ln(\\hat{p}_i)$; se $y_i = 0$, entra só $-\\ln(1 - \\hat{p}_i)$.',
          symbolGlossary: [
            {
              symbol: '\\sigma(z)',
              meaning: 'Função logística (sigmoide)',
              intuition:
                'Curva suave em S que comprime qualquer número real para o intervalo $(0, 1)$.',
            },
            {
              symbol: 'z',
              meaning: 'Logit, combinação linear $\\mathbf{w}^\\top \\mathbf{x} + b$',
              intuition:
                'Equivale ao logaritmo da razão de chances (log-odds): $z = \\ln\\frac{\\hat{p}}{1-\\hat{p}}$.',
            },
            {
              symbol: '\\hat{p}_i',
              meaning: 'Probabilidade prevista de o exemplo $i$ pertencer à classe $1$',
              intuition:
                'Com corte padrão, $\\hat{p}_i \\ge 0.5$ classifica o exemplo como classe $1$.',
            },
            {
              symbol: 'y_i',
              meaning: 'Rótulo real binário ($0$ ou $1$) do exemplo $i$',
              intuition:
                'A resposta verdadeira usada para calcular a perda no treino.',
            },
            {
              symbol: '\\mathcal{L}_{\\text{BCE}}',
              meaning: 'Perda Binary Cross-Entropy média no lote',
              intuition:
                'Fica menor conforme as probabilidades previstas se aproximam dos rótulos reais.',
            },
            {
              symbol: 'N',
              meaning: 'Quantidade de exemplos na base ou no mini-lote',
              intuition:
                'Dividir por $N$ evita que a escala da perda cresça só porque o lote aumentou.',
            },
          ],
          workedExample: {
            title: 'Um passo de gradiente descendente num filtro de spam',
            steps: [
              'Considere 2 e-mails descritos por $x$, o número de ocorrências da palavra "grátis": o exemplo 1 é spam ($x_1 = 2, y_1 = 1$) e o exemplo 2 é normal ($x_2 = 0, y_2 = 0$). Começamos com $w = 0, b = 0$ e taxa $\\eta = 1.0$.',
              'No forward, os dois logits zeram: $z_1 = 0(2) + 0 = 0$ e $z_2 = 0(0) + 0 = 0$, dando $\\hat{p}_1 = \\sigma(0) = 0.5$ e $\\hat{p}_2 = \\sigma(0) = 0.5$.',
              'A perda inicial é $\\mathcal{L}_{\\text{BCE}} = -\\frac{1}{2}[\\ln(0.5) + \\ln(1 - 0.5)] = -\\ln(0.5) = \\ln(2) \\approx 0.6931$, o valor de um chute 50/50.',
              'Os erros individuais são $e_1 = \\hat{p}_1 - y_1 = 0.5 - 1 = -0.5$ e $e_2 = \\hat{p}_2 - y_2 = 0.5 - 0 = +0.5$.',
              'Calculamos os gradientes: $\\frac{\\partial \\mathcal{L}}{\\partial w} = \\frac{1}{2}[e_1 x_1 + e_2 x_2] = \\frac{1}{2}[(-0.5)(2) + (0.5)(0)] = -0.5$ e $\\frac{\\partial \\mathcal{L}}{\\partial b} = \\frac{1}{2}[e_1 + e_2] = \\frac{1}{2}[-0.5 + 0.5] = 0$.',
              'Atualizando com $\\eta = 1.0$, temos $w_{\\text{novo}} = 0 - 1.0(-0.5) = 0.5$ e $b_{\\text{novo}} = 0$.',
              'Testando o spam ($x_1 = 2$) com o novo peso: $z_1 = 0.5 \\times 2 = 1.0 \\Rightarrow \\hat{p}_1 = \\sigma(1.0) = \\frac{1}{1 + e^{-1}} \\approx 0.7311$, subindo de 50% para 73,1% e baixando a perda média de $0.6931$ para $0.5032$.',
            ],
            conclusion:
              'Numa só atualização do gradiente descendente, o modelo aprendeu que a presença da palavra "grátis" puxa a chance de spam para cima.',
          },
        },
        codeExample: {
          title: 'Regressão linear e logística em NumPy puro',
          language: 'python',
          description:
            'Escrevemos os dois modelos só com NumPy e derivadas exatas. Como os dados de spam são linearmente separáveis, paramos em 200 passos; na Aula 3.2 colocamos regularização L2 para segurar os pesos.',
          code: `import numpy as np

# 1) Regressão Linear: preço (em 100 mil reais) vs área (em 100 m^2)
# Relação real oculta: y = 3.0 * x + 2.0
X_lin = np.array([0.5, 1.0, 1.5, 2.0])
y_lin = np.array([3.5, 5.0, 6.5, 8.0])
w, b, lr = 0.0, 0.0, 0.1

for _ in range(300):
    y_hat = w * X_lin + b
    dw = (2 / len(X_lin)) * np.sum((y_hat - y_lin) * X_lin)
    db = (2 / len(X_lin)) * np.sum(y_hat - y_lin)
    w -= lr * dw
    b -= lr * db

print(f"Linear GD: w={w:.3f} (real 3.0), b={b:.3f} (real 2.0)")

# 2) Regressão Logística: detecção de spam pelo número de palavras "grátis"
X_log = np.array([0.0, 0.5, 1.0, 2.0, 3.0, 4.0])
y_log = np.array([0,   0,   0,   1,   1,   1], dtype=float)
wg, bg, lrg = 0.0, 0.0, 0.5

def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))

for _ in range(200):
    p = sigmoid(wg * X_log + bg)
    dw = np.mean((p - y_log) * X_log)
    db = np.mean(p - y_log)
    wg -= lrg * dw
    bg -= lrg * db

p_final = sigmoid(wg * X_log + bg)
bce = -np.mean(y_log * np.log(p_final) + (1 - y_log) * np.log(1 - p_final))
print(f"Logística GD: w={wg:.3f}, b={bg:.3f}, BCE={bce:.4f}")
for x_teste in [0.0, 1.5, 3.0]:
    print(f"  x={x_teste:.1f} -> P(spam)={sigmoid(wg * x_teste + bg):.4f}")`,
          expectedOutput: `Linear GD: w=3.000 (real 3.0), b=2.000 (real 2.0)
Logística GD: w=3.231, b=-4.629, BCE=0.0722
  x=0.0 -> P(spam)=0.0097
  x=1.5 -> P(spam)=0.5544
  x=3.0 -> P(spam)=0.9937`,
        },
        commonPitfalls: [
          {
            myth: 'Regressão logística serve para prever preços contínuos por ter "regressão" no nome.',
            reality:
              'O nome vem da estatística, porque o modelo ajusta uma linha sobre o log-odds $z$. No uso prático, a saída é uma probabilidade entre 0 e 1 para classificação.',
          },
          {
            myth: 'Se o MSE ou a BCE ficou perto de zero no treino, o modelo está pronto.',
            reality:
              'Erro quase zero no treino pode significar só que o modelo decorou a base (overfitting). O que vale é o desempenho em dados nunca vistos, assunto da Aula 3.2.',
          },
          {
            myth: 'Um peso $w_j$ alto e positivo na regressão linear prova que $x_j$ causa o aumento de $y$.',
            reality:
              'Regressão captura correlação nos dados, não causa e efeito. Vendas de sorvete e afogamentos sobem juntos porque o calor do verão puxa os dois ao mesmo tempo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Na regressão logística, quanto vale a sigmoide $\\sigma(z)$ exatamente na fronteira $z = \\mathbf{w}^\\top \\mathbf{x} + b = 0$?',
            options: [
              '$0.0$, mostrando certeza de pertencer à classe negativa.',
              '$0.5$, indicando chance igual entre as duas classes.',
              '$1.0$, porque $e^0 = 1$ no denominador da função logística.',
              '$-1.0$, marcando o ponto médio do intervalo da tangente.',
            ],
            correctIndex: 1,
            explanation:
              'Substituindo $z = 0$, temos $\\sigma(0) = \\frac{1}{1 + e^0} = \\frac{1}{1 + 1} = 0.5$. Para $z > 0$ a probabilidade passa de $0.5$; para $z < 0$ fica abaixo.',
          },
          {
            question:
              'Por que usamos gradiente descendente em vez da equação normal $\\mathbf{w} = (X^\\top X)^{-1} X^\\top \\mathbf{y}$ quando a base tem $100.000$ features?',
            options: [
              'Porque a equação normal aceita só uma coluna de entrada e quebra com duas ou mais variáveis.',
              'Porque a equação normal maximiza o erro quadrático médio quando existem valores negativos em $X$.',
              'Porque guardar $X^\\top X$ gasta memória $O(d^2)$ e inverter a matriz $d \\times d$ custa $O(d^3)$.',
              'Porque o gradiente descendente dispensa taxa de aprendizado e acha a solução exata num passo.',
            ],
            correctIndex: 2,
            explanation:
              'A matriz $X^\\top X$ tem $d \\times d$ posições (memória $O(d^2)$) e a inversão custa tempo $O(d^3)$. Para $d = 100.000 = 10^5$, isso consome dezenas de gigabytes e cerca de $10^{15}$ operações.',
          },
          {
            question:
              'O que costuma acontecer ao treinar regressão linear com gradiente descendente usando uma coluna de $0$ a $1.000.000$ e outra de $0$ a $1$, sem padronizar?',
            options: [
              'As curvas de nível ficam muito alongadas, exigindo passo pequeno e convergindo devagar.',
              'A função MSE perde a convexidade e cria dezenas de mínimos locais onde o treino trava.',
              'O algoritmo zera o peso da coluna menor porque o gradiente dela desaparece no cálculo.',
              'O treino termina bem mais depressa porque a coluna maior aponta direto para o mínimo.',
            ],
            correctIndex: 0,
            explanation:
              'Escalas muito diferentes esticam as curvas de nível em elipses estreitas, fazendo o gradiente oscilar na direção de maior escala e andar devagar na outra.',
          },
        ],
        references: [
          {
            title: 'James, Witten, Hastie & Tibshirani — An Introduction to Statistical Learning (livro aberto)',
            url: 'https://www.statlearning.com/',
            kind: 'livro',
          },
          {
            title: 'Documentação oficial do scikit-learn — Modelos Lineares',
            url: 'https://scikit-learn.org/stable/modules/linear_model.html',
            kind: 'docs',
          },
          {
            title: 'Dive into Deep Learning — Redes Lineares para Regressão',
            url: 'https://d2l.ai/chapter_linear-regression/index.html',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 3.2
      // ------------------------------------------------------------------------
      {
        id: 'w3-l2',
        weekId: 3,
        number: '3.2',
        title: 'Quando o modelo decora e como evitar vazamento',
        tagline:
          'Diagnostique underfitting e overfitting, aplique regularização L1 e L2 e barre vazamento de dados.',
        durationMin: 45,
        intuition: {
          hook: 'Um estudante tira 10 numa prova antiga porque decorou o gabarito, mas trava assim que as questões mudam de lugar. No aprendizado de máquina acontece o mesmo: zerar o erro na base de treino não garante acerto em clientes ou pacientes novos. O que conta é generalizar para dados que o modelo nunca viu.',
          analogyTitle: 'O alvo e as flechas',
          analogyBody:
            'Atirar flechas num alvo separa bem os dois erros. Viés alto (underfitting) é atirar com a mira torta sempre para o mesmo canto: o modelo é simples demais para alcançar o padrão real, como tentar ajustar uma curva com uma reta. Variância alta (overfitting) é atirar com a mão tremendo para todo lado: o modelo se dobra até ao ruído do treino e espalha erros quando chegam dados novos.',
          keyTakeaways: [
            'Erro alto no treino e na validação aponta underfitting (viés alto); erro baixo no treino e alto na validação aponta overfitting (variância alta).',
            'Regularização cobra um custo por pesos grandes: L2 (Ridge) encolhe os pesos suavemente, e L1 (Lasso) zera pesos pouco úteis.',
            'Treino ajusta pesos, validação (ou K-Fold) escolhe hiperparâmetros e teste fica guardado até a medição final.',
            'Data leakage, como ajustar escalonadores antes de dividir treino e teste, produz notas falsas que caem em produção.',
          ],
        },
        sections: [
          {
            title: 'Viés, variância e como diagnosticar o modelo',
            body: `O erro quadrático esperado de um modelo em dados novos se divide em três parcelas:

$$\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\underbrace{\\text{Viés}^2}_{\\text{subajuste}} + \\underbrace{\\text{Variância}}_{\\text{sensibilidade ao ruído}} + \\underbrace{\\sigma_{\\text{ruído}}^2}_{\\text{irredutível}}$$

O **viés** (bias) nasce quando o modelo impõe uma forma rígida demais para os dados. Uma reta tentando seguir uma parábola sofre de **underfitting**: tanto o erro de treino quanto o de validação ficam altos. Para corrigir, usamos um modelo mais flexível, criamos features melhores ou treinamos por mais tempo.

A **variância** mede o quanto as previsões mudam se trocarmos a amostra de treino. Um polinômio de grau 12 passando em ziguezague por 13 pontos zera o treino, mas dispara na validação, caracterizando **overfitting**. Para conter isso, trazemos mais dados, aplicamos regularização ou simplificamos o modelo.

A terceira parte é o ruído irredutível ($\\sigma^2$), formado por falhas de medição e fatores fora da tabela que nenhum modelo elimina. Na rotina de trabalho, comparar o erro de treino com o erro de validação lado a lado já mostra onde está o problema: a distância entre os dois indica o tamanho do overfitting.`,
            callout: {
              type: 'tip',
              title: 'Comece sempre por um modelo simples',
              content:
                'Antes de testar arquiteturas pesadas, monte um modelo baseline simples e compare treino com validação. Só aumente a complexidade quando o erro continuar alto no treino; só reforce a regularização quando o erro de validação descolar do treino.',
            },
          },
          {
            title: 'Regularização L1 e L2 para frear pesos',
            body: `Quando um modelo faz overfitting, seus pesos costumam crescer para valores extremos de sinais opostos (como $+1200$ e $-1198$) para contorcer a curva atrás de cada ruído. A **regularização** trava esse exagero somando uma penalidade pelo tamanho dos pesos dentro da função de perda.

Na **regularização L2 (Ridge)**, somamos $\\lambda \\sum_{j=1}^d w_j^2$ à perda. Como o termo é quadrático, pesos muito grandes pagam bem mais caro, puxando todos os pesos suavemente para perto de zero. Um detalhe importante para a Aula 3.3: no SGD puro, somar penalidade L2 à perda equivale matematicamente a encolher os pesos direto (weight decay), mas em otimizadores adaptativos como o Adam isso deixa de ser igual, motivo pelo qual o AdamW desacopla o weight decay.

Na **regularização L1 (Lasso)**, somamos $\\lambda \\sum_{j=1}^d |w_j|$ à perda. Por causa das quinas da norma $L_1$ nos eixos, muitos pesos acabam cravados em exatamente zero ($w_j = 0$). Assim, a L1 produz modelos esparsos que descartam colunas pouco informativas.

O hiperparâmetro $\\lambda \\ge 0$ regula o tamanho do freio: com $\\lambda = 0$ não há penalidade; com $\\lambda$ alto demais todos os pesos encolhem para perto de zero e surge underfitting. Por padrão, deixamos o viés $b$ de fora da penalidade, porque ele só desloca a média das previsões sem ondular a curva.`,
            callout: {
              type: 'math',
              title: 'Como L1 e L2 agem no gradiente',
              content:
                'A derivada da penalidade L2 é $2\\lambda w_j$: quanto menor $w_j$ fica, menor o empurrão rumo a zero, então o peso fica miúdo (como $0.003$) sem quase nunca zerar. Já na L1 a derivada é $\\lambda \\cdot \\text{sinal}(w_j)$, um empurrão constante que leva o peso até $0.0$.',
            },
          },
          {
            title: 'Validação cruzada e vazamento de dados',
            body: `Se você testar 50 valores de $\\lambda$ e escolher o vencedor olhando o conjunto de teste, suas escolhas já absorveram informação do teste e a nota final perde validade. Por isso separamos os dados em três partes: treino (ajusta $\\mathbf{w}, b$), validação (escolhe hiperparâmetros como $\\lambda$, taxa de aprendizado e arquitetura) e teste (guardado até o fim para medir o desempenho esperado em uso real).

Em bases pequenas ou médias, uma única fatia de validação pode dar sorte ou azar. Na **validação cruzada $K$-Fold** (muito usada com $K = 5$), partimos o treino em $5$ pedaços iguais e rodamos $5$ treinos: cada rodada usa $4$ pedaços para treinar e $1$ diferente para validar, tirando a média das $5$ notas. Em séries temporais nunca embaralhe as datas; treine sempre no passado e valide no futuro.

O erro mais traiçoeiro nessa etapa é o **Data Leakage** (vazamento de dados), quando informação fora do treino entra no aprendizado:
- Vazamento no pré-processamento: ajustar \`StandardScaler\` ou preencher valores ausentes usando o conjunto inteiro antes do \`train_test_split\`. A regra é chamar \`.fit()\` só no treino e \`.transform()\` na validação e no teste.
- Vazamento temporal (target leakage): incluir uma coluna que só nasce depois do evento previsto, como usar a data de cancelamento para prever quem vai cancelar.
- Vazamento por grupo ou duplicata: deixar exames do mesmo paciente ou linhas repetidas ao mesmo tempo no treino e no teste.`,
            callout: {
              type: 'warning',
              title: 'Desconfie de notas boas demais logo de início',
              content:
                'Se um modelo de inadimplência ou de mercado financeiro bater 99,7% de acurácia na primeira rodada, pare e procure vazamento de dados. Quase sempre alguma pista do gabarito ou do futuro entrou nas colunas de entrada.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Perdas com regularização L1 e L2',
          formulaLatex:
            'J_{\\text{L2}}(\\mathbf{w}, b) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i)^2 + \\lambda \\sum_{j=1}^{d} w_j^2, \\qquad J_{\\text{L1}}(\\mathbf{w}, b) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i)^2 + \\lambda \\sum_{j=1}^{d} |w_j|',
          explanation:
            'As duas expressões somam ao MSE uma penalidade pelo tamanho dos pesos $\\mathbf{w}$, controlada por $\\lambda$. O otimizador só aceita aumentar um peso se a queda no erro de ajuste compensar o custo extra da penalidade.',
          symbolGlossary: [
            {
              symbol: 'J_{\\text{L2}}',
              meaning: 'Perda total com regularização Ridge (norma $L_2$ ao quadrado)',
              intuition:
                'Equilibra erro nos dados e suavidade dos pesos.',
            },
            {
              symbol: '\\lambda',
              meaning: 'Força da regularização (hiperparâmetro $\\ge 0$)',
              intuition:
                'Define quanto custa manter pesos grandes; é ajustado na validação.',
            },
            {
              symbol: '\\sum_{j=1}^{d} w_j^2',
              meaning: 'Norma $L_2$ ao quadrado ($\\|\\mathbf{w}\\|_2^2$)',
              intuition:
                'Cobra bem mais de um peso isolado igual a $10$ ($10^2=100$) do que de dez pesos iguais a $1$ ($10 \\times 1^2 = 10$).',
            },
            {
              symbol: '\\sum_{j=1}^{d} |w_j|',
              meaning: 'Norma $L_1$ ($\\|\\mathbf{w}\\|_1$), soma dos módulos dos pesos',
              intuition:
                'Favorece soluções esparsas, zerando pesos pouco úteis.',
            },
            {
              symbol: 'w_j',
              meaning: 'Peso de cada coluna de entrada (sem o viés $b$)',
              intuition:
                'Os pesos das features controlam a inclinação e as curvas do modelo.',
            },
          ],
          workedExample: {
            title: 'Como L1 e L2 barram um modelo em overfitting',
            steps: [
              'Compare dois modelos com $\\lambda = 0.5$. O Modelo A (overfitting) tem erro menor no treino ($\\text{MSE} = 1.0$), mas usa pesos grandes $\\mathbf{w}_A = [10, -10]$. O Modelo B (suave) tem $\\text{MSE} = 2.0$, com pesos contidos $\\mathbf{w}_B = [1, 1]$.',
              'Sem regularização ($\\lambda = 0$), só o MSE entra na conta e o Modelo A vence ($1.0 < 2.0$), mesmo sendo instável.',
              'Com Ridge L2 ($\\lambda = 0.5$), temos $J_{\\text{L2}}(A) = 1.0 + 0.5(10^2 + (-10)^2) = 1.0 + 0.5(200) = 101.0$, contra $J_{\\text{L2}}(B) = 2.0 + 0.5(1^2 + 1^2) = 2.0 + 1.0 = 3.0$.',
              'Com Lasso L1 ($\\lambda = 0.5$), temos $J_{\\text{L1}}(A) = 1.0 + 0.5(|10| + |-10|) = 1.0 + 10.0 = 11.0$, contra $J_{\\text{L1}}(B) = 2.0 + 0.5(|1| + |1|) = 2.0 + 1.0 = 3.0$.',
              'Nos dois casos o Modelo B ganha com folga ($3.0$ contra $101.0$ na L2 e $3.0$ contra $11.0$ na L1).',
            ],
            conclusion:
              'A penalidade cobra o preço escondido de pesos exagerados e leva o otimizador a escolher modelos mais simples e estáveis em dados novos.',
          },
        },
        codeExample: {
          title: 'Underfitting, overfitting e regularização Ridge L2',
          language: 'python',
          description:
            'Ajustamos polinômios a uma parábola com ruído ($y = 0.5x^2 - x + 1$) em NumPy puro, comparando Grau 1 (underfit), Grau 8 livre (overfit) e Grau 8 com Ridge L2.',
          code: `import numpy as np

# Dados de treino (com ruído) e validação (sem ruído) de y = 0.5x^2 - x + 1
x_tr = np.array([-2.0, -1.5, -1.0, -0.5, 0.0, 0.5, 1.0, 1.5, 2.0])
ruido = np.array([0.35, -0.40, 0.25, -0.30, 0.45, -0.35, 0.30, -0.25, 0.40])
y_tr = 0.5 * x_tr**2 - x_tr + 1.0 + ruido

x_va = np.array([-1.75, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.75])
y_va = 0.5 * x_va**2 - x_va + 1.0

def ajustar_ridge(xs, ys, grau, lam):
    Phi = np.vstack([xs**p for p in range(grau + 1)]).T
    I_reg = np.eye(grau + 1)
    I_reg[0, 0] = 0.0  # NÃO regularizamos o viés (termo x^0)
    return np.linalg.solve(Phi.T @ Phi + lam * I_reg, Phi.T @ ys)

def prever(w, xs):
    Phi = np.vstack([xs**p for p in range(len(w))]).T
    return Phi @ w

configs = [
    ("Grau 1 (Underfit)", 1, 0.0),
    ("Grau 8 Sem Reg (Overfit)", 8, 0.0),
    ("Grau 8 Ridge L2 (lam=1.0)", 8, 1.0),
]

for nome, grau, lam in configs:
    w = ajustar_ridge(x_tr, y_tr, grau, lam)
    mse_tr = np.mean((prever(w, x_tr) - y_tr) ** 2)
    mse_va = np.mean((prever(w, x_va) - y_va) ** 2)
    norma_w = np.linalg.norm(w[1:])
    print(f"{nome:26s} | MSE treino={mse_tr:.4f} | MSE val={mse_va:.4f} | ||w||={norma_w:.2f}")`,
          expectedOutput: `Grau 1 (Underfit)          | MSE treino=0.7810 | MSE val=0.3804 | ||w||=0.98
Grau 8 Sem Reg (Overfit)   | MSE treino=0.0000 | MSE val=2.6475 | ||w||=10.17
Grau 8 Ridge L2 (lam=1.0)  | MSE treino=0.0946 | MSE val=0.0549 | ||w||=0.65`,
        },
        commonPitfalls: [
          {
            myth: 'Rodar `StandardScaler` na tabela toda antes de separar treino e teste é só um atalho inofensivo.',
            reality:
              'Isso cria Data Leakage, porque a média e o desvio padrão do teste entram na escala do treino. O scaler deve ser ajustado apenas no treino, e dentro de cada dobra do K-Fold.',
          },
          {
            myth: 'Dá para consultar o conjunto de teste várias vezes enquanto ajusto hiperparâmetros até a nota melhorar.',
            reality:
              'A partir do momento em que o teste orienta escolhas do modelo, ele vira uma validação disfarçada e sofre overfitting. O teste só entra depois que todas as decisões fecham.',
          },
          {
            myth: 'Validação cruzada K-Fold aleatória serve para qualquer tabela.',
            reality:
              'Em séries temporais (vendas, clima, bolsa), embaralhar linhas deixa o modelo usar dados de quinta-feira para prever terça-feira, vazando o futuro. Nesses casos, use divisões cronológicas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Um modelo tem erro de treino $0.02$ e erro de validação $0.45$. Qual é o diagnóstico e uma medida coerente?',
            options: [
              'Underfitting (viés alto): retirar a regularização e criar colunas polinomiais de grau maior.',
              'Taxa de aprendizado baixa: manter o mesmo modelo e triplicar as épocas sobre o treino atual.',
              'Ruído irredutível alto: trocar a validação pelo conjunto de teste para estabilizar a nota.',
              'Overfitting (variância alta): reunir mais dados, subir a regularização ou simplificar o modelo.',
            ],
            correctIndex: 3,
            explanation:
              'Erro quase nulo no treino junto com erro alto na validação indica overfitting (variância alta). Mais dados, regularização L1/L2 ou menos complexidade reduzem essa diferença.',
          },
          {
            question:
              'Qual é a principal diferença prática entre regularização L1 (Lasso) e L2 (Ridge)?',
            options: [
              'L1 vale só em classificação com BCE, enquanto L2 funciona só em regressão linear com MSE.',
              'L1 tende a zerar pesos irrelevantes (esparsidade), enquanto L2 encolhe pesos suavemente.',
              'L2 dispensa escolher o hiperparâmetro $\\lambda$, enquanto L1 exige um $\\lambda$ por coluna.',
              'L1 penaliza apenas o viés $b$, enquanto L2 penaliza apenas a variância das entradas $X$.',
            ],
            correctIndex: 1,
            explanation:
              'As quinas da norma $L_1$ nos eixos geram soluções esparsas com vários pesos iguais a zero, servindo para selecionar colunas; a norma $L_2$ encolhe os pesos de modo suave.',
          },
          {
            question:
              'Qual situação abaixo caracteriza um erro de Data Leakage?',
            options: [
              'Separar 70% treino, 15% validação e 15% teste antes de calcular média, mediana ou escalas.',
              'Aplicar validação cruzada 5-Fold no treino para escolher $\\lambda$ sem abrir o teste.',
              'Incluir no modelo de cancelamento a coluna "data_pesquisa_cancelamento", criada após a saída.',
              'Ajustar `StandardScaler` com `.fit_transform()` no treino e usar só `.transform()` no teste.',
            ],
            correctIndex: 2,
            explanation:
              'Uma coluna gerada depois do evento acontecer entrega a resposta do futuro para o treino; na hora de prever de verdade ela nem existiria.',
          },
        ],
        references: [
          {
            title: 'James, Witten, Hastie & Tibshirani — An Introduction to Statistical Learning, Caps. 5 e 6',
            url: 'https://www.statlearning.com/',
            kind: 'livro',
          },
          {
            title: 'Documentação oficial do scikit-learn — Validação Cruzada',
            url: 'https://scikit-learn.org/stable/modules/cross_validation.html',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial do scikit-learn — Armadilhas comuns e Data Leakage',
            url: 'https://scikit-learn.org/stable/common_pitfalls.html',
            kind: 'docs',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 3.3
      // ------------------------------------------------------------------------
      {
        id: 'w3-l3',
        weekId: 3,
        number: '3.3',
        title: 'Árvores de decisão, boosting e otimizadores',
        tagline:
          'Compare árvores, boosting e modelos tabulares e entenda por que Momentum e AdamW vencem o SGD puro.',
        durationMin: 50,
        intuition: {
          hook: 'Em planilhas de crédito, fraude bancária e precificação, conjuntos de árvores de decisão costumam superar redes neurais genéricas com custo menor. Já em texto e imagem, quase todo treino depende de redes profundas guiadas por otimizadores como o AdamW. Esta aula apresenta os dois blocos e mostra quando usar cada um.',
          analogyTitle: 'Revisores em fila e uma bola na ravina',
          analogyBody:
            'No Random Forest, centenas de árvores votam em paralelo como um júri independente. No Gradient Boosting, a equipe trabalha em fila: a segunda árvore estuda só os erros deixados pela primeira, a terceira corrige o que ainda sobrou, e assim por diante. Já para otimizar redes neurais num vale estreito, o SGD puro quica nas paredes sem memória; o Momentum ganha peso de bola de boliche que amortece o ziguezague, e o AdamW combina essa inércia com um ajuste de marcha próprio para cada coordenada.',
          keyTakeaways: [
            'Random Forest (bagging) reduz variância treinando árvores profundas em paralelo; Gradient Boosting reduz viés treinando árvores rasas em sequência sobre o gradiente negativo da perda.',
            'Em tabelas SQL e CSV, LightGBM, XGBoost e CatBoost continuam muito fortes, enquanto modelos fundacionais tabulares como o TabPFN têm liderado em bases pequenas.',
            'Momentum acumula uma média móvel dos gradientes para cancelar oscilações em ravinas estreitas e ganhar velocidade em direções consistentes.',
            'AdamW junta Momentum, taxa adaptativa, correção de viés inicial e weight decay desacoplado, sendo complementado hoje por otimizadores matriciais como o Muon.',
          ],
        },
        sections: [
          {
            title: 'Florestas de árvores, boosting e tabelas pequenas',
            body: `Uma **árvore de decisão** divide a tabela com perguntas simples sobre uma coluna de cada vez, como \`idade <= 30\`. Em cada nó, ela testa cortes e escolhe o que deixa os grupos mais puros, reduzindo a Entropia ou a impureza de Gini $G = 1 - \\sum_k p_k^2$ em classificação (que calcularemos passo a passo na Aula 3.6), ou reduzindo a variância em regressão.

Sozinha, uma árvore profunda tem variância muito alta: trocar 5% das linhas pode mudar quase toda a árvore. Juntar muitas árvores (ensembles) resolve isso de dois jeitos. O **Random Forest** (bagging) treina muitas árvores independentes em amostras sorteadas com reposição (bootstrap), sorteando também só parte das colunas em cada corte. A média das previsões corta a variância sem perder capacidade de ajuste.

O **Gradient Boosting** (como XGBoost, LightGBM e CatBoost) constrói o modelo de forma aditiva e sequencial:
$$F_m(x) = F_{m-1}(x) + \\eta \\, h_m(x)$$
Cada nova árvore rasa $h_m(x)$ é ajustada para aproximar o gradiente negativo da perda em relação às previsões atuais, $r_i = -\\frac{\\partial L}{\\partial F_{m-1}(x_i)}$. No MSE, esse gradiente negativo é proporcional ao resíduo $y_i - F_{m-1}(x_i)$, e fica exatamente igual a ele quando usamos a perda $\\frac{1}{2}(y_i - F)^2$.

Por lidarem bem com escalas mistas, valores ausentes e regras em degrau, algoritmos de Gradient Boosting continuam muito competitivos em bases tabulares médias e grandes. Em bases tabulares pequenas, modelos fundacionais tabulares baseados em Transformers, como o **TabPFN**, que faz aprendizado em contexto direto sobre a tabela, têm liderado benchmarks recentes.`,
            callout: {
              type: 'tip',
              title: 'Como escolher a família de modelos no início',
              content:
                'Para tabelas estruturadas (CSV ou SQL), comece por LightGBM, XGBoost ou CatBoost; se a base for pequena (alguns milhares de linhas), teste também um modelo fundacional tabular como o TabPFN. Para texto, áudio, imagem ou vídeo, use Deep Learning com Transformers ou difusão.',
            },
          },
          {
            title: 'Por que o SGD puro oscila e como o Momentum ajuda',
            body: `Em redes neurais com milhões de pesos, a superfície de perda deixa de parecer uma tigela redonda e vira um terreno cheio de ravinas estreitas: muito íngreme numa direção e quase plano noutra.

Dentro de uma ravina, o **SGD puro** ($\\theta_t = \\theta_{t-1} - \\eta g_t$) fica preso num dilema. Se a taxa $\\eta$ for alta, o passo rebate nas paredes íngremes e diverge. Se baixarmos $\\eta$ para evitar o rebote, o avanço pelo fundo plano vira uma caminhada lenta.

O **Momentum** (Polyak, 1964) resolve esse problema mantendo um vetor de velocidade $v_t$ que mistura a inércia dos passos anteriores ($\\beta \\approx 0.9$) com o gradiente atual $g_t$:

$$v_t = \\beta v_{t-1} + g_t, \\qquad \\theta_t = \\theta_{t-1} - \\eta v_t$$

Nas paredes íngremes, os gradientes trocam de sinal o tempo todo e se cancelam dentro de $v_t$. Ao longo do fundo do vale, apontam sempre na mesma direção e vão somando velocidade até o mínimo.`,
            callout: {
              type: 'fun',
              title: 'A mecânica por trás do Momentum',
              content:
                'A comparação com uma bola rolando não é figura de linguagem: a fórmula do Momentum é uma discretização da segunda lei de Newton para uma partícula com massa num campo de potencial $L(\\theta)$ sob atrito viscoso regulado por $\\beta$.',
            },
          },
          {
            title: 'Otimizadores com passo adaptativo por parâmetro',
            body: `Em redes profundas e modelos de linguagem, alguns pesos recebem gradientes quase o tempo todo (como a palavra "de") e outros raramente atualizam (como "ornitorrinco"). Usar uma única taxa $\\eta$ igual para todo mundo trava um lado ou estoura o outro.

O primeiro passo nessa direção foi o **RMSProp**. Ele guarda uma média móvel exponencial do quadrado dos gradientes, $v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2$, e divide a atualização por $\\sqrt{v_t} + \\epsilon$. Coordenadas agitadas desaceleram e coordenadas quietas ganham passo maior.

Em seguida veio o **Adam** (Adaptive Moment Estimation), juntando Momentum no primeiro momento ($m_t$, média dos gradientes) com RMSProp no segundo momento ($v_t$, escala quadrática). Como $m_0$ e $v_0$ começam zerados, ele adiciona uma correção de viés ($\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}$ e $\\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}$) para não travar nos primeiros passos.

Em 2017, Loshchilov e Hutter mostraram uma falha no Adam original: ao colocar regularização L2 dentro da perda, o termo $\\lambda \\theta$ também acaba dividido por $\\sqrt{\\hat{v}_t}$, enfraquecendo o freio justamente nos pesos de gradiente grande. O **AdamW** corrige isso desacoplando o weight decay direto nos pesos, $(1 - \\eta \\lambda)\\theta_{t-1}$. Junto com warmup linear e decaimento cosseno, virou o padrão no treino de Transformers.

Mais recentemente, o **Muon** (MomentUm Orthogonalized by Newton-Schulz) ganhou espaço no pré-treino de redes e LLMs ao ortogonalizar a matriz de atualização de momentum em camadas lineares ocultas (em geral combinado com AdamW nas camadas de embedding e saída), acelerando a convergência em vários regimes.`,
            callout: {
              type: 'warning',
              title: 'Ponto de partida prático com AdamW e warmup',
              content:
                'Em Transformers e redes profundas, prefira AdamW ao Adam clássico, partindo de referências como $\\beta_1 = 0.9$, $\\beta_2 = 0.999$ (ou $0.95$ em LLMs) e `weight_decay` entre `0.01` e `0.1`. Inclua warmup na taxa de aprendizado para impedir que os primeiros passos ruidosos estraguem os pesos antes de $m_t$ e $v_t$ estabilizarem.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Otimizador AdamW com weight decay desacoplado',
          formulaLatex:
            'm_t = \\beta_1 m_{t-1} + (1 - \\beta_1) g_t, \\quad v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2, \\quad \\theta_t = (1 - \\eta \\lambda)\\theta_{t-1} - \\eta \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}',
          explanation:
            'Em cada passo $t$, o AdamW atualiza a média direcional ($m_t$) e a escala quadrática ($v_t$), corrige o viés do começo dividindo por $(1 - \\beta_1^t)$ e $(1 - \\beta_2^t)$ para obter $\\hat{m}_t$ e $\\hat{v}_t$, encolhe o peso por $(1 - \\eta\\lambda)$ e aplica o passo adaptativo normalizado.',
          symbolGlossary: [
            {
              symbol: 'g_t',
              meaning: 'Gradiente da perda no passo $t$ ($\\nabla_\\theta L(\\theta_{t-1})$)',
              intuition:
                'A inclinação calculada no mini-lote da vez.',
            },
            {
              symbol: 'm_t, \\hat{m}_t',
              meaning: 'Primeiro momento (média móvel dos gradientes) e versão corrigida',
              intuition:
                'A parcela de momentum que lembra a direção recente dos gradientes.',
            },
            {
              symbol: 'v_t, \\hat{v}_t',
              meaning: 'Segundo momento (média móvel dos gradientes ao quadrado) e versão corrigida',
              intuition:
                'Mede o nível de agitação de cada coordenada para calibrar o tamanho do passo.',
            },
            {
              symbol: '\\beta_1, \\beta_2',
              meaning: 'Taxas de decaimento dos momentos (comuns: $0.9$ e $0.999$)',
              intuition:
                'Definem por quantos passos passados $m_t$ e $v_t$ mantêm memória.',
            },
            {
              symbol: '\\eta',
              meaning: 'Taxa de aprendizado (learning rate) global',
              intuition:
                'Marca a escala aproximada do passo máximo em cada coordenada.',
            },
            {
              symbol: '\\lambda',
              meaning: 'Coeficiente de weight decay desacoplado',
              intuition:
                'Encolhe os pesos a cada iteração para conter overfitting.',
            },
            {
              symbol: '\\epsilon',
              meaning: 'Constante pequena de estabilidade numérica (como $10^{-8}$)',
              intuition:
                'Evita divisão por zero quando $\\hat{v}_t$ fica nulo.',
            },
          ],
          workedExample: {
            title: 'Calcular um passo do AdamW à mão',
            steps: [
              'Considere um peso $\\theta_0 = 2.0$ com gradiente $g_1 = 0.5$ no passo $t = 1$, partindo de $m_0 = 0, v_0 = 0$, com $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\eta = 0.1$, $\\lambda = 0.01$ e $\\epsilon = 10^{-8}$.',
              'Primeiro momento: $m_1 = 0.9(0) + (1 - 0.9)(0.5) = 0.05$.',
              'Segundo momento: $v_1 = 0.999(0) + (1 - 0.999)(0.5^2) = 0.001 \\times 0.25 = 0.00025$.',
              'Correção de viés em $t = 1$: $\\hat{m}_1 = \\frac{0.05}{1 - 0.9^1} = \\frac{0.05}{0.1} = 0.5$ e $\\hat{v}_1 = \\frac{0.00025}{1 - 0.999^1} = \\frac{0.00025}{0.001} = 0.25$. Sem isso, $m_1$ e $v_1$ ficariam pequenos demais no começo.',
              'Razão adaptativa: $\\frac{\\hat{m}_1}{\\sqrt{\\hat{v}_1} + \\epsilon} \\approx \\frac{0.5}{\\sqrt{0.25}} = \\frac{0.5}{0.5} = 1.0$. O algoritmo normaliza a escala do passo para $\\approx 1$.',
              'Atualização com weight decay desacoplado: $\\theta_1 = (1 - 0.1 \\times 0.01)(2.0) - 0.1(1.0) = (0.999)(2.0) - 0.1 = 1.998 - 0.1 = 1.898$.',
            ],
            conclusion:
              'As duas ações aparecem separadas na conta: o weight decay encolheu $\\theta_0$ em $-0.002$ e o passo adaptativo moveu $-0.100$ ladeira abaixo, dando o mesmo passo quer o gradiente inicial fosse $0.5$ ou $500$.',
          },
        },
        codeExample: {
          title: 'SGD, Momentum e AdamW numa ravina estreita',
          language: 'python',
          description:
            'Rodamos os três otimizadores por 50 passos em $L(x, y) = 0.05x^2 + 10y^2$ (curvatura $200\\times$ maior em $y$ do que em $x$), largando de $(5.0, 2.0)$ com perda inicial $41.25$.',
          code: `import numpy as np

# Ravina estreita: curvatura 200x maior em y do que em x (mínimo em 0, 0)
def loss_ravina(p):
    return 0.05 * p[0]**2 + 10.0 * p[1]**2

def grad_ravina(p):
    return np.array([0.1 * p[0], 20.0 * p[1]])

p0 = np.array([5.0, 2.0])

# 1) SGD puro (lr=0.08, próximo ao limite de estabilidade em y)
p = p0.copy()
for _ in range(50):
    p -= 0.08 * grad_ravina(p)
print(f"SGD puro (50 passos)   -> pos=({p[0]:.4f}, {p[1]:.4f}) | Loss={loss_ravina(p):.6f}")

# 2) SGD + Momentum (lr=0.04, beta=0.9)
p, v = p0.copy(), np.zeros(2)
for _ in range(50):
    v = 0.9 * v + grad_ravina(p)
    p -= 0.04 * v
print(f"Momentum (50 passos)   -> pos=({p[0]:.4f}, {p[1]:.4f}) | Loss={loss_ravina(p):.6f}")

# 3) AdamW (lr=0.2, beta1=0.9, beta2=0.999, weight_decay=0.01)
p, m, v = p0.copy(), np.zeros(2), np.zeros(2)
b1, b2, eps, lr, wd = 0.9, 0.999, 1e-8, 0.2, 0.01
for t in range(1, 51):
    g = grad_ravina(p)
    m = b1 * m + (1 - b1) * g
    v = b2 * v + (1 - b2) * (g ** 2)
    m_hat = m / (1 - b1 ** t)
    v_hat = v / (1 - b2 ** t)
    p = (1 - lr * wd) * p - lr * m_hat / (np.sqrt(v_hat) + eps)
print(f"AdamW (50 passos)      -> pos=({p[0]:.4f}, {p[1]:.4f}) | Loss={loss_ravina(p):.6f}")`,
          expectedOutput: `SGD puro (50 passos)   -> pos=(3.3462, 0.0000) | Loss=0.559857
Momentum (50 passos)   -> pos=(0.3379, -0.0955) | Loss=0.096894
AdamW (50 passos)      -> pos=(-0.3612, -0.0162) | Loss=0.009152`,
        },
        commonPitfalls: [
          {
            myth: 'Redes neurais comuns (MLPs) sempre vencem Gradient Boosting em planilhas e bancos SQL.',
            reality:
              'Em tabelas médias e grandes, XGBoost, LightGBM e CatBoost seguem muito competitivos em acerto e custo. Em tabelas pequenas, modelos fundacionais tabulares como o TabPFN têm liderado benchmarks recentes.',
          },
          {
            myth: 'Usar Adam com regularização L2 na função de perda equivale ao AdamW.',
            reality:
              'Isso só vale no SGD puro. No Adam, somar $\\lambda \\theta$ ao gradiente faz a regularização passar pela divisão por $\\sqrt{\\hat{v}_t}$, distorcendo o encolhimento. O AdamW separa as duas etapas e generaliza melhor em Transformers.',
          },
          {
            myth: 'Com a taxa adaptativa do AdamW, não faz diferença escolher bem `lr` ou usar schedulers.',
            reality:
              'A taxa de aprendizado $\\eta$ continua sendo o hiperparâmetro mais sensível do treino. Acertar a ordem de grandeza (como `3e-4`) e combinar com warmup e decaimento cosseno muda bastante a qualidade final.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a diferença principal de funcionamento entre Random Forest e Gradient Boosting?',
            options: [
              'Random Forest treina árvores independentes em paralelo para baixar variância; Gradient Boosting treina árvores rasas em fila sobre erros para baixar viés.',
              'Random Forest exige padronização Z-score em todas as colunas antes do treino; Gradient Boosting dispensa função de perda diferenciável para escolher os cortes.',
              'Random Forest ajusta regressões lineares dentro de cada folha para somar previsões; Gradient Boosting empilha camadas de redes neurais profundas sobre a tabela.',
              'Gradient Boosting escolhe todos os cortes ao acaso em paralelo; Random Forest ordena árvores em fila aproveitando só o último resíduo da amostra.',
            ],
            correctIndex: 0,
            explanation:
              'Bagging (Random Forest) usa árvores paralelas e média para baixar a variância; Boosting monta árvores em sequência ajustando o gradiente negativo da perda a cada etapa.',
          },
          {
            question:
              'Por que Adam e AdamW aplicam a correção de viés $\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}$ e $\\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}$?',
            options: [
              'Para impedir que a taxa de aprendizado $\\eta$ vire negativa se os gradientes trocarem de sinal.',
              'Para zerar pesos pouco úteis de modo equivalente à regularização L1 (Lasso) no início do treino.',
              'Porque $m_0$ e $v_0$ começam zerados; sem dividir, as médias ficam puxadas para zero no começo.',
              'Para converter MSE em entropia cruzada binária quando o mini-lote tem menos de 64 exemplos.',
            ],
            correctIndex: 2,
            explanation:
              'Nos primeiros passos (sobretudo com $\\beta_2 = 0.999$), $v_1 = 0.001 g_1^2$ subestima muito o quadrado real do gradiente. Dividir por $1 - \\beta_2^t$ corrige o arranque e se aproxima de $1$ com o tempo.',
          },
          {
            question:
              'O que o AdamW muda em relação ao Adam original que o tornou padrão em Transformers e LLMs?',
            options: [
              'Retira o termo de Momentum ($m_t$) para cortar pela metade o uso de memória na GPU.',
              'Desacopla o weight decay direto nos pesos, sem deixá-lo distorcido por $\\sqrt{\\hat{v}_t}$.',
              'Troca o segundo momento $v_t$ pela matriz Hessiana exata da rede, dispensando escolher $\\eta$.',
              'Roda o gradiente descendente só com lote de tamanho $1$ para escapar de mínimos locais.',
            ],
            correctIndex: 1,
            explanation:
              'O W vem de decoupled weight decay: multiplicar direto por $(1 - \\eta\\lambda)\\theta_{t-1}$ fora do termo adaptativo aplica o mesmo freio em todos os parâmetros.',
          },
        ],
        references: [
          {
            title: 'Kingma & Ba (2014) — Adam: A Method for Stochastic Optimization (arXiv:1412.6980)',
            url: 'https://arxiv.org/abs/1412.6980',
            kind: 'paper',
          },
          {
            title: 'Loshchilov & Hutter (2017) — Decoupled Weight Decay Regularization / AdamW (arXiv:1711.05101)',
            url: 'https://arxiv.org/abs/1711.05101',
            kind: 'paper',
          },
          {
            title: 'Chen & Guestrin (2016) — XGBoost: A Scalable Tree Boosting System (arXiv:1603.02754)',
            url: 'https://arxiv.org/abs/1603.02754',
            kind: 'paper',
          },
          {
            title: 'Documentação oficial do scikit-learn — Métodos de Ensemble (Random Forest e Boosting)',
            url: 'https://scikit-learn.org/stable/modules/ensemble.html',
            kind: 'docs',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 3.4
      // ------------------------------------------------------------------------
      {
        id: 'w3-l4',
        weekId: 3,
        number: '3.4',
        title: 'Como avaliar e calibrar um classificador',
        tagline:
          'Avalie classificadores com matriz de confusão, F1, ROC-AUC, PR-AUC, escolha de limiar e calibração.',
        durationMin: 45,
        intuition: {
          hook: 'Um detector de fraude no cartão exibe 99,5% de acurácia. Parece ótimo até você notar que só 0,5% das compras são fraudulentas e o programa aprova todas elas sem bloquear uma única fraude. Quando uma classe é rara, a acurácia sozinha esconde falhas sérias.',
          analogyTitle: 'O detector de metais no embarque',
          analogyBody:
            'Num aeroporto, o detector de metais mostra bem esse equilíbrio. Subir demais a sensibilidade faz o aparelho apitar para qualquer fivela de cinto, gerando alarmes falsos e filas longas; baixar demais deixa passar objetos perigosos. Avaliar um classificador envolve equilibrar esses dois tipos de erro conforme o custo de cada um e conferir se as probabilidades anunciadas batem com a frequência real.',
          keyTakeaways: [
            'Compare sempre seu modelo com um baseline simples (como prever a classe mais frequente), pois a acurácia engana quando as classes são desbalanceadas.',
            'A matriz de confusão separa os acertos e erros em VP, FP, FN e VN, gerando precisão, recall e F1 para cada limiar de decisão $\\tau$.',
            'ROC-AUC mede a ordenação em todos os limiares, mas em eventos raros precisa vir junto da PR-AUC, que não se dilui no volume de negativos.',
            'Bom ranking não garante boas probabilidades: a calibração, medida pelo Brier Score e por curvas de confiabilidade, verifica se 70% previstos acontecem em cerca de 70% dos casos.',
          ],
        },
        sections: [
          {
            title: 'Baseline e por que a acurácia falha em eventos raros',
            body: `Antes de avaliar um modelo de aprendizado de máquina, confira que nota um programa bem simples consegue no mesmo problema. Essa referência mínima se chama **baseline**. Em classificação, o baseline comum prevê sempre a classe mais frequente (\`DummyClassifier(strategy="most_frequent")\` no scikit-learn); em regressão, prevê sempre a média do treino.

Pegue um banco com 1.000 compras, sendo 5 fraudes (classe positiva, $1$) e 995 compras legítimas (classe negativa, $0$). Um baseline que nunca aciona alerta acerta $995/1000 = 99{,}5\\%$ de **acurácia**, mas deixa passar todas as 5 fraudes.

Para enxergar onde o modelo acerta e onde erra, montamos a **matriz de confusão**, uma tabela $2 \\times 2$ que cruza o rótulo real com a previsão:
- Verdadeiro positivo (VP, ou TP): era fraude e o modelo alertou.
- Falso positivo (FP): era compra legítima, mas o modelo deu alarme falso.
- Falso negativo (FN): era fraude, mas o modelo deixou passar.
- Verdadeiro negativo (VN, ou TN): era compra legítima e o modelo aprovou.

Em problemas com classes desbalanceadas (fraude, doenças raras, falhas em máquinas, cliques em anúncios), a montanha de VN infla a acurácia e mascara os FN e FP. As métricas tiradas da matriz de confusão mostram o que realmente está acontecendo.`,
            callout: {
              type: 'warning',
              title: 'Não reporte só acurácia em bases desbalanceadas',
              content:
                'A acurácia resume bem um classificador apenas quando as classes têm tamanhos parecidos e um falso positivo custa quase o mesmo que um falso negativo. Mostre sempre o resultado do baseline ao lado do seu modelo.',
            },
          },
          {
            title: 'Precisão, recall, F1 e escolha do limiar',
            body: `Da matriz de confusão saem três métricas que você usa em quase todo projeto. A **precisão** (precision), dada por $\\frac{\\text{VP}}{\\text{VP} + \\text{FP}}$, mede que fração dos alertas disparados era positiva de verdade; precisão alta significa poucos alarmes falsos. O **recall** (revocação ou sensibilidade), dado por $\\frac{\\text{VP}}{\\text{VP} + \\text{FN}}$, mede que fração de todos os positivos reais o modelo encontrou; recall alto significa poucas omissões.

Para resumir os dois números num placar só, entra o **F1-Score**, que é a média harmônica de precisão e recall: $F_1 = \\frac{2 P R}{P + R}$. Ao contrário da média aritmética, ela despenca se um dos dois for baixo. Com $P = 1{,}0$ e $R = 0{,}02$, a média simples daria $0{,}51$, mas $F_1 \\approx 0{,}039$.

Classificadores probabilísticos devolvem uma nota $\\hat{p} \\in [0, 1]$, e não $0$ ou $1$ prontos. Para transformar essa nota em decisão, fixamos um **limiar de decisão** (threshold $\\tau$) e marcamos positivo quando $\\hat{p} \\ge \\tau$. Subir $\\tau$ (por exemplo, para $0{,}8$) torna o modelo mais exigente: a precisão sobe e o recall cai. Baixar $\\tau$ (para $0{,}2$) deixa o modelo mais sensível: o recall sobe e a precisão cai.

O corte padrão $\\tau = 0{,}5$ raramente é o melhor para o negócio. Na triagem de uma doença grave, deixar passar um doente (FN) custa muito mais, então baixamos $\\tau$ para elevar o recall. No bloqueio automático de contas sem revisão humana, bloquear um cliente inocente (FP) pesa mais, então subimos $\\tau$ para exigir precisão alta.`,
            callout: {
              type: 'tip',
              title: 'Separe estimar probabilidades de decidir o corte',
              content:
                'Primeiro treine o modelo para produzir boas probabilidades. Depois escolha no conjunto de validação (nunca no teste) o limiar $\\tau$ que reduz o custo real de FP e FN no seu problema.',
            },
          },
          {
            title: 'Curvas ROC e Precision-Recall para todos os limiares',
            body: `Como precisão, recall e F1 variam conforme $\\tau$, para comparar dois modelos antes de fixar o corte variamos $\\tau$ de $1$ até $0$ e traçamos duas curvas.

A **curva ROC** cruza a taxa de verdadeiros positivos ($\\text{TPR} = \\text{Recall} = \\frac{\\text{VP}}{\\text{VP} + \\text{FN}}$) no eixo vertical contra a taxa de falsos positivos ($\\text{FPR} = \\frac{\\text{FP}}{\\text{FP} + \\text{VN}}$) no eixo horizontal. A área sob ela (**ROC-AUC**) vai de $0$ a $1$: $1{,}0$ é ordenação perfeita, $0{,}5$ é chute aleatório e abaixo de $0{,}5$ indica ordenação invertida. Uma leitura direta da ROC-AUC é a chance de o modelo dar nota maior a um positivo sorteado ao acaso do que a um negativo sorteado ao acaso.

A **curva Precision-Recall** cruza precisão no eixo vertical contra recall no eixo horizontal, e sua área é a **PR-AUC** (average precision). Ela faz muita diferença quando a classe positiva é rara. Olhe o denominador de $\\text{FPR} = \\frac{\\text{FP}}{\\text{FP} + \\text{VN}}$: com $10.000$ compras legítimas e só $10$ fraudes, gerar $100$ alarmes falsos dá $\\text{FPR} \\approx 1\\%$, parecendo excelente na curva ROC. Mas com $10$ acertos e $100$ alarmes falsos, a precisão cai para $10/110 \\approx 9\\%$. Como a PR-AUC não inclui VN, ela expõe esses alarmes falsos na hora. Lembre que o baseline aleatório da PR-AUC não é $0{,}5$, e sim a prevalência dos positivos (por exemplo, $0{,}01$ quando são $1\\%$).`,
            callout: {
              type: 'math',
              title: 'ROC-AUC avalia ordem, não probabilidade',
              content:
                'Se você dividir todas as notas de um modelo por $10$ (virando $0{,}9$ em $0{,}09$ e $0{,}2$ em $0{,}02$), a ordem dos exemplos não muda nada e ROC-AUC e PR-AUC ficam iguais. Para usar os números como probabilidades reais, você precisa conferir a calibração.',
            },
          },
          {
            title: 'Como conferir se as probabilidades estão calibradas',
            body: `Se um banco usa o modelo para definir juros conforme o risco de atraso, ordenar bem os clientes não basta: entre os contratos marcados com $30\\%$ de risco, perto de $30\\%$ precisam de fato atrasar. Essa coerência entre nota prevista e frequência real chama-se **calibração**.

Usamos duas ferramentas para checá-la. Na **curva de calibração** (diagrama de confiabilidade), dividimos as notas em faixas (como $[0{,}0, 0{,}1), [0{,}1, 0{,}2), \\dots$) e comparamos a média prevista na faixa com a fração real de positivos observada; um modelo calibrado segue a diagonal $y = x$. Já o **Brier Score** calcula o erro quadrático médio entre a probabilidade prevista e o desfecho real $y_i \\in \\{0, 1\\}$:

$$\\text{Brier} = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{p}_i - y_i)^2$$

Quanto menor o Brier Score, melhor: $0$ é acerto perfeito e chutar sempre $0{,}5$ dá $0{,}25$. Ele penaliza tanto falta de discriminação quanto má calibração.

Modelos lineares treinados com log-loss (outro nome da BCE), como a regressão logística, costumam sair bem calibrados. Redes neurais e árvores profundas tendem a exagerar na confiança, empurrando notas para perto de $0$ ou $1$, enquanto SVMs (classificadores de margem máxima) costumam puxar notas para longe dos extremos ($0$ e $1$). Para corrigir isso, calibramos no conjunto de validação usando Platt Scaling (\`method="sigmoid"\` no \`CalibratedClassifierCV\`) ou regressão isotônica (\`method="isotonic"\`, mais flexível quando há mais dados de validação).`,
            callout: {
              type: 'fun',
              title: 'Métrica nascida na meteorologia',
              content:
                'O meteorologista Glenn Brier criou o Brier Score em 1950 para conferir se previsões de "80% de chance de chuva" se confirmavam ao longo do ano. A mesma conta avalia hoje risco de crédito, seguros e medicina.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Precisão, recall, F1 e Brier Score',
          formulaLatex:
            'P = \\frac{\\text{VP}}{\\text{VP} + \\text{FP}}, \\quad R = \\frac{\\text{VP}}{\\text{VP} + \\text{FN}}, \\quad F_1 = \\frac{2 P R}{P + R}, \\quad \\text{Brier} = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{p}_i - y_i)^2',
          explanation:
            'Precisão ($P$) mede quantos alertas acertam; recall ($R$) mede quantos positivos reais foram pegos; $F_1$ combina ambos pela média harmônica; e o Brier Score mede a distância quadrática entre as probabilidades $\\hat{p}_i$ e os rótulos $y_i \\in \\{0, 1\\}$.',
          symbolGlossary: [
            {
              symbol: '\\text{VP}, \\text{VN}',
              meaning: 'Verdadeiros positivos e verdadeiros negativos',
              intuition:
                'Os acertos do classificador nas duas classes.',
            },
            {
              symbol: '\\text{FP}, \\text{FN}',
              meaning: 'Falsos positivos (alarmes falsos) e falsos negativos (omissões)',
              intuition:
                'Os dois tipos de erro, quase sempre com custos diferentes no problema.',
            },
            {
              symbol: 'P',
              meaning: 'Precisão (precision)',
              intuition:
                'Proporção de alertas positivos que realmente eram positivos.',
            },
            {
              symbol: 'R',
              meaning: 'Recall (revocação, sensibilidade ou TPR)',
              intuition:
                'Proporção de todos os positivos reais que o modelo achou.',
            },
            {
              symbol: 'F_1',
              meaning: 'Média harmônica de precisão e recall',
              intuition:
                'Só fica alta quando $P$ e $R$ são altos juntos.',
            },
            {
              symbol: '\\text{Brier}',
              meaning: 'Brier Score (MSE das probabilidades previstas)',
              intuition:
                'Avalia qualidade e calibração das probabilidades; quanto menor, melhor.',
            },
          ],
          workedExample: {
            title: 'Avaliar um detector de fraude em dois limiares',
            steps: [
              'Considere $N = 1.000$ transações: 20 fraudes reais ($y = 1$, prevalência de $2\\%$) e 980 legítimas ($y = 0$). Um baseline que prevê sempre $0$ tira $980/1000 = 98{,}0\\%$ de acurácia, mas tem $\\text{VP} = 0$, $R = 0$ e $F_1 = 0$.',
              'No limiar $\\tau = 0{,}5$, o modelo gera $\\text{VP} = 16$, $\\text{FP} = 4$, $\\text{FN} = 4$ e $\\text{VN} = 976$. Conferindo os totais: $16 + 4 = 20$ fraudes e $4 + 976 = 980$ legítimas.',
              'Em $\\tau = 0{,}5$: precisão $P = \\frac{16}{16 + 4} = \\frac{16}{20} = 0{,}80$, recall $R = \\frac{16}{16 + 4} = \\frac{16}{20} = 0{,}80$, $F_1 = \\frac{2 \\times 0{,}80 \\times 0{,}80}{0{,}80 + 0{,}80} = \\frac{1{,}28}{1{,}60} = 0{,}80$ e acurácia de $99{,}2\\%$.',
              'Baixando o limiar para $\\tau = 0{,}2$, deixamos passar menos fraudes e obtemos $\\text{VP} = 19$, $\\text{FP} = 21$, $\\text{FN} = 1$ e $\\text{VN} = 959$ (totais $19 + 1 = 20$ e $21 + 959 = 980$).',
              'Em $\\tau = 0{,}2$: precisão $P = \\frac{19}{19 + 21} = \\frac{19}{40} = 0{,}475$, recall $R = \\frac{19}{19 + 1} = \\frac{19}{20} = 0{,}95$ e $F_1 = \\frac{2 \\times 0{,}475 \\times 0{,}95}{0{,}475 + 0{,}95} = \\frac{0{,}9025}{1{,}425} = \\frac{19}{30} \\approx 0{,}6333$.',
              'Note a taxa de falsos positivos em $\\tau = 0{,}2$: $\\text{FPR} = \\frac{21}{980} \\approx 0{,}0214$ ($2{,}14\\%$). Na curva ROC esse número parece minúsculo, mas a precisão mostra que $52{,}5\\%$ dos alertas ($21/40$) são alarmes falsos.',
            ],
            conclusion:
              'Descer o limiar de $0{,}5$ para $0{,}2$ subiu o recall de $80\\%$ para $95\\%$ (pegando 3 fraudes a mais) ao preço de 17 alarmes falsos extras. A decisão certa depende de quanto custa cada fraude frente ao custo de revisar um alerta.',
          },
        },
        codeExample: {
          title: 'Avaliar um classificador em base desbalanceada',
          language: 'python',
          description:
            'Montamos uma base desbalanceada (5% de positivos), comparamos um baseline simples com regressão logística nos limiares $0.50$ e $0.20$ e calculamos ROC-AUC, PR-AUC e Brier Score.',
          code: `import numpy as np
from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split

X, y = make_classification(
    n_samples=1000,
    n_features=10,
    n_informative=5,
    weights=[0.95, 0.05],
    flip_y=0.01,
    random_state=42,
)
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.30, stratify=y, random_state=42
)

# 1) Baseline: prevê sempre a classe majoritária
base = DummyClassifier(strategy="most_frequent").fit(X_tr, y_tr)
y_base = base.predict(X_te)
print(
    f"Baseline -> Acc={accuracy_score(y_te, y_base):.4f} | "
    f"Recall={recall_score(y_te, y_base):.4f} | F1={f1_score(y_te, y_base):.4f}"
)

# 2) Modelo probabilístico: Regressão Logística
clf = LogisticRegression(random_state=42).fit(X_tr, y_tr)
probs = clf.predict_proba(X_te)[:, 1]

for tau in [0.50, 0.20]:
    preds = (probs >= tau).astype(int)
    vn, fp, fn, vp = confusion_matrix(y_te, preds).ravel()
    p = precision_score(y_te, preds, zero_division=0)
    r = recall_score(y_te, preds, zero_division=0)
    f1 = f1_score(y_te, preds, zero_division=0)
    print(f"Limiar {tau:.2f} -> VP={vp:2d} FP={fp:2d} FN={fn:2d} VN={vn:3d} | P={p:.3f} R={r:.3f} F1={f1:.3f}")

print(f"ROC-AUC = {roc_auc_score(y_te, probs):.4f}")
print(f"PR-AUC  = {average_precision_score(y_te, probs):.4f} (prevalência teste = {y_te.mean():.4f})")
print(f"Brier   = {brier_score_loss(y_te, probs):.4f}")`,
          expectedOutput: `Baseline -> Acc=0.9467 | Recall=0.0000 | F1=0.0000
Limiar 0.50 -> VP= 1 FP= 0 FN=15 VN=284 | P=1.000 R=0.062 F1=0.118
Limiar 0.20 -> VP= 9 FP= 8 FN= 7 VN=276 | P=0.529 R=0.562 F1=0.545
ROC-AUC = 0.8385
PR-AUC  = 0.4637 (prevalência teste = 0.0533)
Brier   = 0.0387`,
        },
        commonPitfalls: [
          {
            myth: 'Um classificador com 99% de acurácia está pronto para pegar eventos raros.',
            reality:
              'Se só $1\\%$ dos casos são positivos, responder sempre negativo já rende $99\\%$ de acurácia com recall zero. Compare com um baseline e olhe precisão, recall, F1 e PR-AUC.',
          },
          {
            myth: 'O limiar $\\tau = 0{,}5$ é sempre a melhor escolha em classificação binária.',
            reality:
              'O corte $0{,}5$ só é ótimo quando FP e FN têm o mesmo custo e as probabilidades estão calibradas. Em saúde, crédito ou fraude, defina o limiar na validação olhando o custo real de cada erro.',
          },
          {
            myth: 'Uma ROC-AUC de $0{,}95$ garante probabilidades calibradas prontas para precificar risco.',
            reality:
              'ROC-AUC avalia só a ordenação dos exemplos. Multiplicar todas as probabilidades por $0{,}2$ mantém a ROC-AUC igual, mas estraga a calibração; confira sempre o Brier Score e o diagrama de confiabilidade.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Numa base de fraude com $0{,}5\\%$ de transações fraudulentas, por que a PR-AUC complementa a ROC-AUC?',
            options: [
              'Porque a PR-AUC aceita apenas classes binárias $0$ e $1$, dispensando estimar probabilidades.',
              'Porque a PR-AUC mede calibração usando o quadrado da diferença entre $\\hat{p}_i$ e $y_i$.',
              'Porque a ROC-AUC sempre devolve $0{,}5$ quando as classes fogem da divisão meio a meio.',
              'Porque a PR-AUC não usa VN, expondo alarmes falsos que ficam diluídos na FPR da curva ROC.',
            ],
            correctIndex: 3,
            explanation:
              'Com muitos negativos, a FPR ($\\text{FP}/(\\text{FP}+\\text{VN})$) continua baixa mesmo com vários falsos positivos. A curva PR usa só VP, FP e FN, revelando logo a queda na precisão.',
          },
          {
            question:
              'Ao baixar o limiar $\\tau$ de um classificador probabilístico de $0{,}6$ para $0{,}2$, o que tende a acontecer com recall e precisão?',
            options: [
              'O recall tende a subir (mais positivos achados) e a precisão tende a cair (mais alarmes falsos).',
              'Recall e precisão caem juntos porque o modelo passa a emitir menos previsões positivas.',
              'A precisão tende a subir (menos falsos positivos) e o recall tende a cair (mais omissões).',
              'Nenhum dos dois muda, pois alterar $\\tau$ modifica apenas o valor da área ROC-AUC.',
            ],
            correctIndex: 0,
            explanation:
              'Um limiar $\\tau$ menor facilita disparar positivo: mais casos reais entram (recall sobe), mas negativos com pontuação intermediária também geram alerta (precisão cai).',
          },
          {
            question:
              'Um modelo tem ROC-AUC de $0{,}94$, mas quando prevê chance de $0{,}80$ o evento positivo ocorre só em $40\\%$ dos casos. O que isso indica?',
            options: [
              'O modelo teve vazamento de dados no treino e precisa aumentar a taxa de aprendizado.',
              'O baseline trivial venceu o modelo e a curva ROC foi traçada com rótulos trocados.',
              'O modelo ordena bem os exemplos, mas suas probabilidades estão descalibradas (exageradas).',
              'A matriz de confusão ficou com contagem negativa de falsos positivos em todo limiar.',
            ],
            correctIndex: 2,
            explanation:
              'ROC-AUC alta mostra boa ordenação, mas prever $80\\%$ quando só $40\\%$ acontecem aponta falta de calibração, corrigível com Platt Scaling ou regressão isotônica.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um filtro de spam avaliou $200$ e-mails ($40$ spams reais e $160$ normais) e marcou $\\text{VP} = 32$, $\\text{FP} = 8$, $\\text{FN} = 8$ e $\\text{VN} = 152$. Calcule a acurácia do baseline (prever tudo normal), a acurácia do modelo, a precisão, o recall e o $F_1$. Depois recalcule $P$, $R$ e $F_1$ num limiar mais rígido com $\\text{VP} = 24$, $\\text{FP} = 1$, $\\text{FN} = 16$ e $\\text{VN} = 159$.',
            hint: 'Confira primeiro que $\\text{VP}+\\text{FN}=40$ e $\\text{FP}+\\text{VN}=160$ nos dois casos e depois substitua nas fórmulas de $P$, $R$ e $F_1 = 2PR/(P+R)$.',
            solution:
              '1. Baseline (prever tudo normal): acerta $160/200 = 80{,}0\\%$ de acurácia, mas captura $0$ spams ($R = 0$, $F_1 = 0$).\n2. Primeiro limiar ($\\text{VP}=32, \\text{FP}=8, \\text{FN}=8, \\text{VN}=152$):\n   - Acurácia $= (32 + 152)/200 = 184/200 = 92{,}0\\%$.\n   - Precisão $P = 32 / (32 + 8) = 32/40 = 0{,}80$ ($80\\%$).\n   - Recall $R = 32 / (32 + 8) = 32/40 = 0{,}80$ ($80\\%$).\n   - $F_1 = (2 \\times 0{,}80 \\times 0{,}80) / (0{,}80 + 0{,}80) = 0{,}80$.\n3. Limiar mais rígido ($\\text{VP}=24, \\text{FP}=1, \\text{FN}=16, \\text{VN}=159$):\n   - Precisão $P = 24 / (24 + 1) = 24/25 = 0{,}96$ ($96\\%$, quase nenhum e-mail comum foi para o spam).\n   - Recall $R = 24 / (24 + 16) = 24/40 = 0{,}60$ ($60\\%$).\n   - $F_1 = (2 \\times 0{,}96 \\times 0{,}60) / (0{,}96 + 0{,}60) = 1{,}152 / 1{,}56 \\approx 0{,}7385$.\nSubir o limiar levou a precisão para $96\\%$ (evitando perder e-mails importantes), reduzindo o recall e o $F_1$.',
          },
          {
            prompt:
              'No exemplo resolvido de fraude desta aula, suponha que cada fraude não detectada ($\\text{FN}$) custe $1.000$ reais e cada revisão de alarme falso ($\\text{FP}$) custe $20$ reais. Calcule o custo total em $\\tau = 0{,}5$ ($\\text{FP}=4, \\text{FN}=4$) e em $\\tau = 0{,}2$ ($\\text{FP}=21, \\text{FN}=1$). Qual corte o banco deve adotar?',
            hint: 'Calcule $\\text{Custo} = \\text{FP} \\times 20 + \\text{FN} \\times 1000$ e compare com o $F_1$ do exemplo resolvido.',
            solution:
              '- Em $\\tau = 0{,}5$: $\\text{Custo} = 4 \\times 20 + 4 \\times 1000 = 80 + 4000 = 4.080$ reais.\n- Em $\\tau = 0{,}2$: $\\text{Custo} = 21 \\times 20 + 1 \\times 1000 = 420 + 1000 = 1.420$ reais.\n- Escolha: o banco deve adotar $\\tau = 0{,}2$, economizando $2.660$ reais (queda de $65{,}2\\%$ no custo), mesmo com $F_1$ menor ($0{,}6333$ contra $0{,}8000$) e acurácia menor ($97{,}8\\%$ contra $99{,}2\\%$). O corte certo vem dos custos reais do problema.',
          },
          {
            prompt:
              'Dois modelos de previsão de chuva foram testados em 4 dias com rótulos $y = [1, 0, 1, 0]$. O Modelo X previu $\\hat{p}_X = [0{,}80, 0{,}20, 0{,}80, 0{,}20]$ e o Modelo Y previu $\\hat{p}_Y = [0{,}99, 0{,}45, 0{,}99, 0{,}45]$. Compare a ROC-AUC e o Brier Score dos dois.',
            hint: 'Veja se todas as notas dos dias de chuva ($y=1$) ficam acima das dos dias secos ($y=0$) e depois calcule $\\frac{1}{4}\\sum (\\hat{p}_i - y_i)^2$.',
            solution:
              '1. ROC-AUC: nos dois modelos, todos os dias com $y=1$ têm nota maior que os dias com $y=0$ ($0{,}80 > 0{,}20$ e $0{,}99 > 0{,}45$), então ambos empatam com $\\text{ROC-AUC} = 1{,}00$ (e $100\\%$ de acurácia em $\\tau = 0{,}5$).\n2. Brier Score do Modelo X: todo erro tem módulo $|\\hat{p}_i - y_i| = 0{,}20$ e quadrado $0{,}04$. Média: $\\text{Brier}_X = (0{,}04 + 0{,}04 + 0{,}04 + 0{,}04)/4 = 0{,}0400$.\n3. Brier Score do Modelo Y: nos dias de chuva, $(0{,}99 - 1)^2 = 0{,}0001$; nos secos, $(0{,}45 - 0)^2 = 0{,}2025$. Média: $\\text{Brier}_Y = (0{,}0001 + 0{,}2025 + 0{,}0001 + 0{,}2025)/4 = 0{,}4052 / 4 = 0{,}1013$.\n4. Conclusão: embora empatem em ROC-AUC, o Modelo X entrega probabilidades mais confiáveis ($\\text{Brier } 0{,}0400 < 0{,}1013$), enquanto o Modelo Y superestima o risco nos dias secos.',
          },
        ],
        references: [
          {
            title: 'Documentação oficial do scikit-learn — Métricas e avaliação de modelos',
            url: 'https://scikit-learn.org/stable/modules/model_evaluation.html',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial do scikit-learn — Calibração de probabilidades',
            url: 'https://scikit-learn.org/stable/modules/calibration.html',
            kind: 'docs',
          },
          {
            title: 'James, Witten, Hastie & Tibshirani — An Introduction to Statistical Learning, Cap. 4',
            url: 'https://www.statlearning.com/',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 3.5
      // ------------------------------------------------------------------------
      {
        id: 'w3-l5',
        weekId: 3,
        number: '3.5',
        title: 'Agrupar dados, reduzir colunas e achar anomalias',
        tagline:
          'Encontre grupos com K-Means e DBSCAN, reduza colunas com PCA via SVD e detecte anomalias sem rótulos.',
        durationMin: 50,
        intuition: {
          hook: 'Uma rede de supermercados entrega 500 mil compras com 60 colunas repetitivas e alguns registros estranhos, mas nenhuma coluna dizendo quem faz compra do mês, lanchinho rápido ou pedido de empresa. Sem gabarito pronto, o modelo precisa achar a estrutura olhando só as entradas.',
          analogyTitle: 'Livros sem etiqueta e ângulo de uma foto',
          analogyBody:
            'Quando uma biblioteca chega sem etiquetas na lombada, você junta livros parecidos em mesas próximas (agrupamento, como K-Means e DBSCAN) e separa os exemplares que não combinam com nada (detecção de anomalias). Se quiser fotografar uma escultura 3D em uma imagem 2D, escolhe o ângulo que mais preserva detalhes e variação de forma (PCA). No aprendizado não supervisionado, não existe alvo $y$: os algoritmos exploram a geometria dos próprios dados $X$.',
          keyTakeaways: [
            'Sem coluna de resposta $y$, o aprendizado não supervisionado trabalha só sobre $X$ para agrupar exemplos, reduzir dimensões e detectar anomalias.',
            'O K-Means alterna atribuir cada ponto ao centroide mais próximo e recalcular médias para baixar a inércia, pedindo escalas padronizadas e escolha de $K$.',
            'O PCA gira os eixos dos dados centralizados nas direções ortogonais de maior variância, calculadas na prática por SVD ($X_c = U \\Sigma V^\\top$).',
            'O DBSCAN forma grupos por densidade em formatos irregulares e marca pontos isolados como ruído (`-1`); Isolation Forest e erro de reconstrução no PCA ajudam a achar anomalias.',
          ],
        },
        sections: [
          {
            title: 'K-Means para agrupar em torno de centróides',
            body: `O **agrupamento** (clustering) divide $N$ registros em grupos onde itens do mesmo grupo ficam parecidos entre si e distantes dos demais. O método mais usado é o **K-Means** (algoritmo de Lloyd). Você escolhe o total $K$ de grupos e repete dois passos até os grupos pararem de mudar:
1. Cada ponto $\\mathbf{x}_i$ entra no grupo $C_k$ cujo centroide $\\boldsymbol{\\mu}_k$ tem a menor distância euclidiana ao quadrado, $\\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2$.
2. Cada centroide $\\boldsymbol{\\mu}_k$ vai para a média aritmética dos pontos que ficaram em $C_k$.

Cada rodada mantém ou reduz a **inércia**, que é a soma das distâncias ao quadrado de cada ponto até seu centroide. Três cuidados evitam resultados ruins:
- Padronize as colunas com Z-score antes de rodar: como o K-Means usa distância euclidiana, uma coluna em reais ($0$ a $50.000$) dominaria uma coluna em anos ($18$ a $80$).
- Cuide da inicialização: centróides iniciais ruins prendem o algoritmo num mínimo local fraco. A estratégia \`k-means++\` espalha os pontos de partida; no scikit-learn atual, o padrão \`n_init='auto'\` com \`k-means++\` roda só uma tentativa, mas passar \`n_init=10\` faz 10 rodadas e fica com a menor inércia.
- Escolha $K$ combinando o problema de negócio, o método do cotovelo (onde a queda da inércia perde força, já que com $K = N$ ela vira zero) e o coeficiente de silhueta (entre $-1$ e $+1$, comparando a proximidade ao próprio grupo e ao grupo vizinho).`,
            callout: {
              type: 'warning',
              title: 'Formatos de grupo em que o K-Means funciona melhor',
              content:
                'O K-Means separa os centróides por fronteiras lineares (células de Voronoi), rendendo melhor em grupos parecidos com esferas de tamanhos semelhantes. Para arcos, anéis concêntricos ou bases com muito ruído, use um método por densidade como o DBSCAN.',
            },
          },
          {
            title: 'Comprimir colunas com PCA e SVD',
            body: `Tabelas reais costumam trazer dezenas de colunas correlacionadas, como altura, peso, IMC e circunferência abdominal. A **Análise de Componentes Principais (PCA)** procura novos eixos perpendiculares (ortogonais) que concentram a maior parte da variância dos dados logo nas primeiras direções. O primeiro componente ($\\text{PC}_1$) segue a direção unitária onde os dados mais variam; o segundo ($\\text{PC}_2$) é perpendicular a ele e captura o máximo da variância restante, e assim por diante.

Para achar esses eixos com segurança, primeiro centralizamos cada coluna subtraindo a média (formando $X_c$, e padronizando antes se as unidades diferem) e aplicamos a **Decomposição em Valores Singulares (SVD)**:

$$X_c = U \\Sigma V^\\top$$

A SVD quebra qualquer matriz $N \\times d$ em três partes. As colunas de $V$ ($d \\times d$) são os componentes principais, vetores unitários ortogonais que também são autovetores (direções que a matriz estica ou encolhe sem girar) da matriz de covariância $\\frac{1}{N-1}X_c^\\top X_c$. A matriz diagonal $\\Sigma$ guarda os valores singulares $\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge 0$; a variância do $j$-ésimo componente vale $\\lambda_j = \\frac{\\sigma_j^2}{N - 1}$ e sua fração da variância total é $\\frac{\\sigma_j^2}{\\sum_m \\sigma_m^2}$. Já $U$ traz as coordenadas normalizadas dos exemplos nos novos eixos.

Para baixar de $d$ para $r < d$ dimensões, pegamos só as $r$ primeiras colunas de $V$ (chamadas $V_r$) e projetamos com $Z = X_c V_r$. Isso ajuda a visualizar dados em 2D ou 3D, cortar ruído e reduzir colinearidade.`,
            callout: {
              type: 'math',
              title: 'Por que usar SVD em vez de montar XᵀX',
              content:
                'Calcular $X_c^\\top X_c$ para achar autovetores eleva ao quadrado o número de condição da matriz (quanto ela amplia erros de arredondamento). Aplicar SVD direto em $X_c$ evita esse quadrado e entrega os mesmos componentes com mais estabilidade numérica, embora o `PCA` do scikit-learn escolha `covariance_eigh` por velocidade quando há muitas linhas e poucas colunas.',
            },
          },
          {
            title: 'Agrupar por densidade sem fixar K com DBSCAN',
            body: `Quando os grupos têm curvas (como duas meias-luas encaixadas) ou há pontos soltos que não fazem parte de grupo algum, o K-Means falha porque obriga todo ponto a entrar num centroide.

O **DBSCAN** (Density-Based Spatial Clustering of Applications with Noise) define cada grupo como uma região contínua de alta densidade usando só dois parâmetros: um raio de vizinhança $\\varepsilon$ (\`eps\`) e um mínimo de pontos \`min_samples\` (no scikit-learn, a contagem inclui o próprio ponto). Cada registro cai num de três papéis:
- Ponto central (core point): tem pelo menos \`min_samples\` pontos dentro do raio $\\varepsilon$.
- Ponto de borda (border point): tem menos que \`min_samples\` vizinhos, mas fica a até $\\varepsilon$ de algum ponto central e entra no grupo dele.
- Ruído (noise, rótulo \`-1\`): não é central nem vizinho de ponto central, ficando fora de todos os grupos.

Assim, o DBSCAN encontra quantos grupos existem sozinho, acompanha formatos curvos e separa ruído. Ele perde força quando a base mistura grupos bem densos com grupos muito espalhados (um único $\\varepsilon$ não serve aos dois) ou em muitas dimensões, onde as distâncias perdem contraste.`,
            callout: {
              type: 'tip',
              title: 'Quando usar K-Means e quando usar DBSCAN',
              content:
                'Escolha K-Means para velocidade em bases grandes com grupos compactos e um número $K$ já definido (como 4 perfis de clientes). Escolha DBSCAN quando esperar formatos curvos (mapas, sensores) e quiser separar ruído sem fixar grupos antes.',
            },
          },
          {
            title: 'Detectar anomalias sem exemplos rotulados',
            body: `Uma **anomalia** (outlier) é um registro raro bem distante do comportamento habitual, como uma turbina vibrando fora de faixa, um pico estranho de acessos ou uma transferência atípica. Como fraudes e falhas novas podem nunca ter ocorrido antes, métodos não supervisionados ajudam a levantar alertas sem depender de rótulos prévios.

Três abordagens aparecem com frequência na prática. A primeira olha distância e densidade: pontos longe de todos os centróides do K-Means ou marcados como \`-1\` pelo DBSCAN. A segunda mede o erro de reconstrução no PCA: ajustamos um PCA com $r < d$ componentes nos dados normais e reconstruímos cada linha por $\\hat{\\mathbf{x}} = \\bar{\\mathbf{x}} + (\\mathbf{x} - \\bar{\\mathbf{x}}) V_r V_r^\\top$; dados normais seguem as correlações e têm erro $\\|\\mathbf{x} - \\hat{\\mathbf{x}}\\|_2$ baixo, enquanto anomalias quebram esse padrão e geram erro alto.

A terceira é o **Isolation Forest**, que cria várias árvores fazendo cortes em colunas e valores aleatórios. Pontos normais ficam no meio de nuvens densas e precisam de muitos cortes até sobrar sozinhos numa folha; anomalias estão isoladas e se separam em poucos cortes, ficando bem perto da raiz.`,
            callout: {
              type: 'fun',
              title: 'Nem todo valor fora da curva deve ser apagado',
              content:
                'Muita gente remove outliers no automático durante a limpeza. Em manutenção preditiva, fraude ou saúde, o ponto estranho pode ser justamente o evento que você quer detectar; confira a origem antes de descartar.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Inércia do K-Means e SVD para PCA',
          formulaLatex:
            'J = \\sum_{k=1}^{K} \\sum_{\\mathbf{x}_i \\in C_k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2, \\qquad X_c = U \\Sigma V^\\top, \\quad Z = X_c V_r',
          explanation:
            'À esquerda, a inércia $J$ soma as distâncias euclidianas ao quadrado de cada ponto $\\mathbf{x}_i$ ao centroide $\\boldsymbol{\\mu}_k$ do seu grupo $C_k$; o K-Means tenta diminuir $J$. À direita, a SVD fatora a matriz centralizada $X_c$ nos eixos ortogonais $V$ e nos valores singulares $\\Sigma$; multiplicar $X_c$ pelas $r$ primeiras colunas $V_r$ projeta os dados em $r$ dimensões.',
          symbolGlossary: [
            {
              symbol: 'K, C_k',
              meaning: 'Quantidade de grupos e conjunto de pontos ligados ao $k$-ésimo grupo',
              intuition:
                'No K-Means, cada ponto entra em exatamente um grupo $C_k$.',
            },
            {
              symbol: '\\boldsymbol{\\mu}_k',
              meaning: 'Centroide (média aritmética) do grupo $C_k$',
              intuition:
                'O ponto central que resume todos os itens do grupo $k$.',
            },
            {
              symbol: 'J',
              meaning: 'Inércia (soma das distâncias quadráticas dentro dos grupos)',
              intuition:
                'Indica o quanto os pontos ficam apertados em volta de seus centróides.',
            },
            {
              symbol: 'X_c',
              meaning: 'Matriz de dados $N \\times d$ centralizada (média zero por coluna)',
              intuition:
                'Subtrair a média traz a nuvem de pontos para o centro na origem.',
            },
            {
              symbol: 'U, \\Sigma, V^\\top',
              meaning: 'Fatores da decomposição em valores singulares (SVD)',
              intuition:
                '$V$ guarda as novas direções principais e a diagonal de $\\Sigma$ traz a força ($\\sigma_j$) de cada direção.',
            },
            {
              symbol: 'V_r, Z',
              meaning: 'Primeiros $r$ componentes principais ($d \\times r$) e dados projetados ($N \\times r$)',
              intuition:
                'Resume cada exemplo de $d$ colunas originais em apenas $r$ coordenadas.',
            },
          ],
          workedExample: {
            title: 'Duas iterações de K-Means feitas à mão',
            steps: [
              'Com $K = 2$, pegue 5 pontos em 2D: $A=(0,0)$, $B=(0,2)$, $C=(3,1)$, $D=(9,0)$ e $E=(9,2)$, começando com $\\boldsymbol{\\mu}_1^{(0)} = (0,0)$ e $\\boldsymbol{\\mu}_2^{(0)} = (3,1)$.',
              'Iteração 1 (atribuição pela distância ao quadrado $d^2$): $A$ fica a $0$ vs $10 \\to C_1$; $B$ a $4$ vs $10 \\to C_1$; $C$ a $10$ vs $0 \\to C_2$; $D$ a $81$ vs $37 \\to C_2$; $E$ a $85$ vs $37 \\to C_2$. Formamos $C_1 = \\{A, B\\}$ e $C_2 = \\{C, D, E\\}$.',
              'Iteração 1 (novos centróides): $\\boldsymbol{\\mu}_1^{(1)} = \\left(\\frac{0+0}{2}, \\frac{0+2}{2}\\right) = (0, 1)$ e $\\boldsymbol{\\mu}_2^{(1)} = \\left(\\frac{3+9+9}{3}, \\frac{1+0+2}{3}\\right) = (7, 1)$, com inércia $J^{(1)} = 1 + 1 + 16 + 5 + 5 = 28$.',
              'Iteração 2 (nova atribuição): comparando com $(0,1)$ e $(7,1)$, o ponto $C=(3,1)$ tem $d^2(C, \\boldsymbol{\\mu}_1) = 3^2 + 0^2 = 9$ contra $d^2(C, \\boldsymbol{\\mu}_2) = (-4)^2 + 0^2 = 16$. Assim $C$ passa para $C_1$, ficando $C_1 = \\{A, B, C\\}$ e $C_2 = \\{D, E\\}$.',
              'Iteração 2 (novos centróides): $\\boldsymbol{\\mu}_1^{(2)} = \\left(\\frac{0+0+3}{3}, \\frac{0+2+1}{3}\\right) = (1, 1)$ e $\\boldsymbol{\\mu}_2^{(2)} = \\left(\\frac{9+9}{2}, \\frac{0+2}{2}\\right) = (9, 1)$.',
              'Inércia e parada: $J^{(2)} = d^2(A,(1,1)) + d^2(B,(1,1)) + d^2(C,(1,1)) + d^2(D,(9,1)) + d^2(E,(9,1)) = 2 + 2 + 4 + 1 + 1 = 10$. Numa terceira checagem nenhum ponto muda ($C$ está a $d^2=4$ de $(1,1)$ contra $36$ de $(9,1)$), então o algoritmo convergiu.',
            ],
            conclusion:
              'Em duas rodadas, $C$ trocou para o grupo mais próximo e a inércia caiu de $28$ para $10$, encontrando a separação natural dos pontos.',
          },
        },
        codeExample: {
          title: 'Agrupamento, redução de colunas e anomalias em Python',
          language: 'python',
          description:
            'Reproduzimos o K-Means do exemplo manual, conferimos que o PCA por SVD dá os mesmos números do `PCA` do scikit-learn e testamos DBSCAN e Isolation Forest em meias-luas com duas anomalias.',
          code: `import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.datasets import make_moons
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest

# 1) K-Means do zero no exemplo manual de 5 pontos
pts = np.array([[0., 0.], [0., 2.], [3., 1.], [9., 0.], [9., 2.]])
centros = np.array([[0., 0.], [3., 1.]])

for it in range(1, 5):
    dists2 = ((pts[:, None, :] - centros[None, :, :]) ** 2).sum(axis=2)
    rotulos = np.argmin(dists2, axis=1)
    novos = np.array([pts[rotulos == k].mean(axis=0) for k in range(2)])
    inercia = sum(((pts[rotulos == k] - novos[k]) ** 2).sum() for k in range(2))
    print(f"K-Means iter {it}: rotulos={rotulos.tolist()} | c1={novos[0].tolist()} c2={novos[1].tolist()} | J={inercia:.1f}")
    if np.allclose(novos, centros):
        break
    centros = novos

# 2) PCA via SVD em NumPy vs sklearn.decomposition.PCA
rng = np.random.default_rng(42)
t = rng.normal(size=120)
X_corr = np.column_stack([2.0 * t + rng.normal(0, 0.2, 120),
                          -1.5 * t + rng.normal(0, 0.2, 120),
                          rng.normal(0, 0.1, 120)])
Xc = X_corr - X_corr.mean(axis=0)
_, s, _ = np.linalg.svd(Xc, full_matrices=False)
var_svd = (s ** 2) / np.sum(s ** 2)
var_sk = PCA(n_components=3).fit(X_corr).explained_variance_ratio_
print("Variância explicada (SVD):", np.round(var_svd, 4).tolist())
print("Variância explicada (SKL):", np.round(var_sk, 4).tolist())

# 3) DBSCAN em luas + 2 anomalias e Isolation Forest
X_luas, _ = make_moons(n_samples=100, noise=0.06, random_state=42)
anomalias = np.array([[3.5, 3.0], [-2.5, -2.5]])
X_all = np.vstack([X_luas, anomalias])

db_labels = DBSCAN(eps=0.25, min_samples=5).fit_predict(X_all)
n_clusters = len(set(db_labels) - {-1})
print(f"DBSCAN -> clusters={n_clusters} | ruído total={(db_labels == -1).sum()} | rótulos das 2 anomalias={db_labels[-2:].tolist()}")

iso = IsolationForest(contamination=0.02, random_state=42).fit(X_all)
iso_pred = iso.predict(X_all)  # -1 = anomalia, 1 = normal
print(f"IsolationForest -> anomalias totais={(iso_pred == -1).sum()} | rótulos das 2 anomalias={iso_pred[-2:].tolist()}")`,
          expectedOutput: `K-Means iter 1: rotulos=[0, 0, 1, 1, 1] | c1=[0.0, 1.0] c2=[7.0, 1.0] | J=28.0
K-Means iter 2: rotulos=[0, 0, 0, 1, 1] | c1=[1.0, 1.0] c2=[9.0, 1.0] | J=10.0
K-Means iter 3: rotulos=[0, 0, 0, 1, 1] | c1=[1.0, 1.0] c2=[9.0, 1.0] | J=10.0
Variância explicada (SVD): [0.988, 0.0095, 0.0025]
Variância explicada (SKL): [0.988, 0.0095, 0.0025]
DBSCAN -> clusters=2 | ruído total=2 | rótulos das 2 anomalias=[-1, -1]
IsolationForest -> anomalias totais=3 | rótulos das 2 anomalias=[-1, -1]`,
        },
        commonPitfalls: [
          {
            myth: 'K-Means e PCA funcionam direto em colunas com unidades diferentes (como salário em reais e idade em anos).',
            reality:
              'A distância euclidiana do K-Means e a variância do PCA são dominadas pela coluna de maior escala numérica. Padronize antes com Z-score sempre que as unidades forem diferentes.',
          },
          {
            myth: 'Comprimir colunas com PCA sempre melhora classificadores supervisionados.',
            reality:
              'O PCA olha só para a variância de $X$, sem ver o alvo $y$. Às vezes uma direção com pouca variância guarda justamente o sinal que separa as classes; compare sempre com e sem PCA na validação.',
          },
          {
            myth: 'Uma única execução do K-Means sempre encontra o agrupamento de menor inércia possível.',
            reality:
              'A inércia do K-Means não é convexa e depende dos centróides iniciais. No scikit-learn atual, o padrão do `KMeans` com `k-means++` (`n_init=\'auto\'`) roda só uma tentativa; passar `n_init=10` faz 10 rodadas e fica com a menor inércia, evitando mínimos locais fracos.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que padronizamos colunas numéricas (média $0$, desvio padrão $1$) antes de aplicar K-Means ou PCA em tabelas com escalas mistas?',
            options: [
              'Porque K-Means e PCA não aceitam números acima de $100$ e travam por overflow numérico.',
              'Porque tanto a distância euclidiana quanto a variância são dominadas por colunas de maior escala.',
              'Porque padronizar transforma grupos curvos em esferas perfeitas sem precisar de DBSCAN.',
              'Porque a SVD existe só para matrizes cujas colunas têm variância exatamente igual a $1$.',
            ],
            correctIndex: 1,
            explanation:
              'Uma coluna na casa dos milhares (como renda) gera distâncias ao quadrado e variância muito maiores que uma coluna em dezenas (como idade), dominando tanto os centróides quanto o primeiro componente do PCA.',
          },
          {
            question:
              'Como o Isolation Forest identifica uma anomalia sem precisar de rótulos?',
            options: [
              'Mede a distância de cada linha aos centróides do K-Means e marca os $5\\%$ que demoram mais.',
              'Ajusta uma regressão logística na tabela e escolhe linhas com probabilidade perto de $0{,}5$.',
              'Conta os falsos negativos de cada exemplo na matriz de confusão de uma floresta de decisão.',
              'Faz cortes aleatórios em árvores: pontos isolados se separam em poucos cortes; densos exigem muitos.',
            ],
            correctIndex: 3,
            explanation:
              'Como ficam fora da nuvem densa de pontos comuns, anomalias caem sozinhas em folhas rasas (caminho curto da raiz até a folha) nas árvores de cortes aleatórios.',
          },
          {
            question:
              'Em qual caso o DBSCAN leva vantagem clara sobre o K-Means?',
            options: [
              'Quando os grupos têm formatos curvos (como arcos ou anéis) e existem pontos isolados de ruído.',
              'Quando há dezenas de milhões de linhas em muitas dimensões e grupos com densidades muito distintas.',
              'Quando toda linha da tabela, inclusive outliers extremos, precisa entrar em um de $K$ grupos fixos.',
              'Quando o objetivo é maximizar a variância explicada dos eixos usando decomposição em valores singulares.',
            ],
            correctIndex: 0,
            explanation:
              'O DBSCAN liga regiões densas de qualquer formato, encontra o número de grupos sozinho e marca pontos isolados como ruído (`-1`).',
          },
        ],
        exercises: [
          {
            prompt:
              'Faça 1 iteração do K-Means ($K = 2$) no papel com os 4 pontos $P_1=(0,0)$, $P_2=(2,0)$, $P_3=(6,4)$ e $P_4=(8,4)$, partindo de $\\boldsymbol{\\mu}_1^{(0)} = (0, 2)$ e $\\boldsymbol{\\mu}_2^{(0)} = (6, 2)$. Diga quais grupos se formam, quais são os novos centróides $\\boldsymbol{\\mu}_1^{(1)}, \\boldsymbol{\\mu}_2^{(1)}$ e qual é a inércia final $J$.',
            hint: 'Calcule as distâncias ao quadrado $d^2 = (x_1 - \\mu_x)^2 + (x_2 - \\mu_y)^2$ até cada centroide inicial, tire a média de cada grupo e some as novas distâncias ao quadrado.',
            solution:
              '1. Atribuição inicial ($d^2$ até $\\boldsymbol{\\mu}_1^{(0)}=(0,2)$ e $\\boldsymbol{\\mu}_2^{(0)}=(6,2)$):\n   - $P_1=(0,0)$: $0^2+(-2)^2=4$ vs $(-6)^2+(-2)^2=40 \\implies C_1$.\n   - $P_2=(2,0)$: $2^2+(-2)^2=8$ vs $(-4)^2+(-2)^2=20 \\implies C_1$.\n   - $P_3=(6,4)$: $6^2+2^2=40$ vs $0^2+2^2=4 \\implies C_2$.\n   - $P_4=(8,4)$: $8^2+2^2=68$ vs $2^2+2^2=8 \\implies C_2$.\n   Grupos: $C_1 = \\{P_1, P_2\\}$ e $C_2 = \\{P_3, P_4\\}$.\n2. Atualização dos centróides:\n   - $\\boldsymbol{\\mu}_1^{(1)} = ((0+2)/2, (0+0)/2) = (1, 0)$.\n   - $\\boldsymbol{\\mu}_2^{(1)} = ((6+8)/2, (4+4)/2) = (7, 4)$.\n3. Inércia $J$ depois de atualizar: cada ponto fica a distância $1$ na horizontal e $0$ na vertical do seu centroide ($d^2 = 1$). Assim, $J = 1 + 1 + 1 + 1 = 4$. Numa nova checagem nenhum ponto troca de grupo, então o algoritmo já parou.',
          },
          {
            prompt:
              'Uma matriz centralizada $X_c$ com $N = 10$ exemplos e $3$ colunas tem valores singulares $\\sigma_1 = 6$, $\\sigma_2 = 3$ e $\\sigma_3 = 1$. Calcule a variância de cada componente principal $\\lambda_j = \\sigma_j^2 / (N - 1)$, a porcentagem da variância total explicada por cada um e quantos componentes bastam para reter pelo menos $95\\%$.',
            hint: 'Repare que o denominador $N - 1 = 9$ cancela na razão $\\lambda_j / (\\lambda_1 + \\lambda_2 + \\lambda_3) = \\sigma_j^2 / (\\sigma_1^2 + \\sigma_2^2 + \\sigma_3^2)$.',
            solution:
              '1. Variâncias individuais ($N - 1 = 9$):\n   - $\\lambda_1 = 6^2 / 9 = 36 / 9 = 4{,}00$.\n   - $\\lambda_2 = 3^2 / 9 = 9 / 9 = 1{,}00$.\n   - $\\lambda_3 = 1^2 / 9 = 1 / 9 \\approx 0{,}1111$.\n2. Fração de variância explicada (soma $\\sigma_1^2 + \\sigma_2^2 + \\sigma_3^2 = 36 + 9 + 1 = 46$):\n   - $\\text{PC}_1$: $36 / 46 \\approx 78{,}26\\%$.\n   - $\\text{PC}_2$: $9 / 46 \\approx 19{,}57\\%$.\n   - $\\text{PC}_3$: $1 / 46 \\approx 2{,}17\\%$.\n3. Escolha de $r$: apenas $2$ componentes ($\\text{PC}_1 + \\text{PC}_2$) já guardam $(36 + 9)/46 = 45/46 \\approx 97{,}83\\%$ da variância total, acima da meta de $95\\%$.',
          },
          {
            prompt:
              'Considere 5 pontos em 1D nas posições $x = [0, 1, 2, 3{,}2, 8]$ avaliados pelo DBSCAN com raio $\\varepsilon = 1{,}5$ e `min_samples = 3` (contando o próprio ponto, como no scikit-learn). Classifique cada ponto como central (core), borda (border) ou ruído (noise) e diga quantos grupos se formam.',
            hint: 'Para cada $x_i$, liste os pontos $x_j$ com $|x_i - x_j| \\le 1{,}5$. Com $3$ ou mais pontos na lista, ele é central.',
            solution:
              '- $x = 0$: vizinhos em $[ -1{,}5;\\, 1{,}5 ]$ são $\\{0, 1\\}$ (2 pontos $< 3$). Não é central, mas está a distância $1{,}0 \\le 1{,}5$ do ponto central $1$ $\\implies$ borda.\n- $x = 1$: vizinhos em $[ -0{,}5;\\, 2{,}5 ]$ são $\\{0, 1, 2\\}$ (3 pontos $\\ge 3$) $\\implies$ central (core).\n- $x = 2$: vizinhos em $[ 0{,}5;\\, 3{,}5 ]$ são $\\{1, 2, 3{,}2\\}$ (3 pontos $\\ge 3$) $\\implies$ central (core).\n- $x = 3{,}2$: vizinhos em $[ 1{,}7;\\, 4{,}7 ]$ são $\\{2, 3{,}2\\}$ (2 pontos $< 3$). Não é central, mas está a distância $1{,}2 \\le 1{,}5$ do ponto central $2$ $\\implies$ borda.\n- $x = 8$: vizinhos em $[ 6{,}5;\\, 9{,}5 ]$ são $\\{8\\}$ (1 ponto $< 3$, sem central por perto) $\\implies$ ruído (`-1`).\nComo os pontos centrais $1$ e $2$ ficam a $1{,}0 \\le 1{,}5$ um do outro, eles se ligam em um único cluster $\\{0, 1, 2, 3{,}2\\}$, deixando o ponto $8$ fora como ruído.',
          },
        ],
        references: [
          {
            title: 'Documentação oficial do scikit-learn — Clustering (K-Means e DBSCAN)',
            url: 'https://scikit-learn.org/stable/modules/clustering.html',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial do scikit-learn — PCA e decomposição de matrizes',
            url: 'https://scikit-learn.org/stable/modules/decomposition.html#pca',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial do scikit-learn — Detecção de novidades e anomalias',
            url: 'https://scikit-learn.org/stable/modules/outlier_detection.html',
            kind: 'docs',
          },
          {
            title: 'James, Witten, Hastie & Tibshirani — An Introduction to Statistical Learning, Cap. 12',
            url: 'https://www.statlearning.com/',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 3.6
      // ------------------------------------------------------------------------
      {
        id: 'w3-l6',
        weekId: 3,
        number: '3.6',
        title: 'Projeto com dados tabulares do início ao fim',
        tagline:
          'Limpe tabelas com pandas, monte pipelines sem vazamento no scikit-learn, calcule Gini e audite subgrupos.',
        durationMin: 55,
        intuition: {
          hook: 'No trabalho real, os dados quase nunca chegam num array limpo do NumPy. A tabela vem com células vazias, textos como `"SP"` ou `"CLT"`, linhas repetidas e vieses históricos escondidos. Nesta aula, juntamos as peças da Semana 3 para sair da planilha crua e chegar a um modelo auditado e sem vazamento.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Use pandas para checar tipos, duplicatas, valores inválidos e células vazias, deixando imputação e escalonamento para dentro do `Pipeline`.',
            'Categorias nominais sem ordem natural devem passar por `OneHotEncoder(handle_unknown="ignore")` em vez de virar números `0, 1, 2`.',
            'Combinar `ColumnTransformer`, `Pipeline` e `StratifiedKFold` evita vazamento de pré-processamento em cada dobra da validação cruzada.',
            'Calcular a impureza de Gini explica como uma árvore escolhe cortes, e medir erros por subgrupo revela vieses que a nota global esconde.',
          ],
        },
        sections: [
          {
            title: 'Limpar tabelas com pandas e codificar categorias',
            body: `Para lidar com tabelas mistas no dia a dia, usamos o **pandas**, que guarda os dados num **\`DataFrame\`** (linhas são exemplos; colunas são variáveis com nome e tipo). Antes de ajustar qualquer modelo, passamos por quatro checagens:
1. Estrutura da base: formato (\`df.shape\`), tipos (\`df.dtypes\`), contagem de ausentes (\`df.isna().sum()\`) e linhas repetidas (\`df.duplicated().sum()\`).
2. Erros óbvios de coleta: idades negativas, salários impossíveis ou textos com espaços e caixa inconsistentes (\`"sp"\` contra \`"SP "\`). Correções determinísticas linha a linha (como \`str.strip().upper()\` ou remover duplicatas exatas) podem ocorrer antes do split; já médias, medianas e modas nunca devem tocar no teste.
3. Valores ausentes (\`NaN\`): em colunas numéricas, a mediana (\`SimpleImputer(strategy="median")\`) aguenta valores extremos melhor que a média; em categóricas, usamos o valor mais frequente (\`"most_frequent"\`) ou uma categoria explícita \`"ausente"\` quando a própria falta do dado traz informação.
4. Variáveis categóricas: para categorias nominais (sem ordem natural, como \`"Sul"\`, \`"Sudeste"\` e \`"Nordeste"\`), aplicamos **One-Hot Encoding** (\`OneHotEncoder(handle_unknown="ignore")\`), criando uma coluna $0/1$ por categoria. Numerar \`Sul=0, Sudeste=1, Nordeste=2\` faria modelos lineares e K-Means suporem que \`Nordeste > Sudeste\`. O parâmetro \`handle_unknown="ignore"\` impede que o código quebre se aparecer uma categoria nova em produção.`,
            callout: {
              type: 'tip',
              title: 'Não calcule estatísticas antes de dividir a base',
              content:
                'Rodar `df["renda"].fillna(df["renda"].median())` no DataFrame inteiro antes do `train_test_split` vaza dados do teste para o treino. Deixe os `NaN` intactos para o `SimpleImputer` agir dentro do `Pipeline`.',
            },
          },
          {
            title: 'Montar pipelines e validar sem vazamento',
            body: `Planilhas reais misturam colunas numéricas (que pedem imputação por mediana e padronização Z-score) com colunas categóricas (que pedem imputação pela moda e One-Hot Encoding). No **scikit-learn**, dois objetos organizam esse fluxo num bloco só.

O **\`ColumnTransformer\`** aplica uma sequência própria para cada grupo de colunas e junta tudo numa única matriz. O **\`Pipeline\`** encadeia esse \`ColumnTransformer\` ao modelo escolhido (como \`LogisticRegression\` ou \`DecisionTreeClassifier\`), formando um estimador único com \`.fit(X_treino, y_treino)\` e \`.predict(X_teste)\`.

Quando passamos esse \`Pipeline\` ao \`cross_validate\` com **\`StratifiedKFold\`** (que mantém a mesma proporção de positivos e negativos em todas as $K$ dobras, algo importante em bases desbalanceadas), o scikit-learn ajusta o imputador, o \`StandardScaler\` e o \`OneHotEncoder\` apenas nas dobras de treino de cada rodada e aplica só \`.transform()\` na dobra de validação. Assim, nenhum número da validação vaza para o pré-processamento.`,
            callout: {
              type: 'warning',
              title: 'Vazamentos que o Pipeline não impede sozinho',
              content:
                'O `Pipeline` elimina o vazamento de pré-processamento, mas você ainda precisa barrar dois erros de estrutura: target leakage (colunas criadas depois do desfecho) e dependência de grupo ou tempo (use `GroupKFold` se o mesmo cliente tiver várias linhas, e `TimeSeriesSplit` em dados cronológicos).',
            },
          },
          {
            title: 'Como a árvore escolhe cortes com impureza de Gini',
            body: `Na Aula 3.3 vimos que árvores de decisão dividem a tabela com perguntas simples como \`renda <= 3000\`. Para escolher qual coluna e qual ponto de corte entram primeiro na raiz, o \`DecisionTreeClassifier\` usa por padrão a **impureza de Gini** de um nó $t$ com proporções de classes $p_1, \\dots, p_K$:

$$G(t) = 1 - \\sum_{k=1}^{K} p_k^2$$

Se você sortear um item do nó e chutar a classe dele seguindo as próprias proporções do nó, $G(t)$ é a chance de errar. Num nó puro ($100\\%$ de uma classe, $[1, 0]$), temos $G = 1 - (1^2 + 0^2) = 0$. Na mistura máxima de duas classes ($[0{,}5, 0{,}5]$), temos $G = 1 - (0{,}5^2 + 0{,}5^2) = 0{,}5$.

Ao testar um corte que reparte $N$ exemplos num filho esquerdo $E$ ($N_E$ itens) e num filho direito $D$ ($N_D$ itens), a árvore calcula a impureza ponderada $\\frac{N_E}{N} G(E) + \\frac{N_D}{N} G(D)$ e escolhe o corte que gera o maior ganho $\\Delta G$. Limitar parâmetros como \`max_depth\` (profundidade máxima) e \`min_samples_leaf\` (mínimo de exemplos por folha) evita que a árvore cresça demais e decore ruído.`,
            callout: {
              type: 'math',
              title: 'Gini e entropia na prática',
              content:
                'Gini ($1 - \\sum p_k^2$) e entropia ($-\\sum p_k \\log_2 p_k$) têm curvas parecidas, zerando em nós puros e atingindo pico em $0{,}5$, e quase sempre produzem árvores muito próximas. O scikit-learn usa Gini por padrão porque faz só somas e multiplicações, sem logaritmos.',
            },
          },
          {
            title: 'Viés nos dados e auditoria por subgrupo',
            body: `Mesmo com a tabela limpa, o \`Pipeline\` sem vazamento, \`StratifiedKFold\` e um bom F1 global, o trabalho ainda não terminou. Um modelo tecnicamente correto pode aprender e ampliar vieses presentes na base histórica.

Três origens costumam causar esse problema. No viés de seleção, um banco treina crédito só com clientes aprovados no passado e nunca descobre quem pagaria em dia entre os rejeitados. No viés histórico com variáveis proxy, apagar colunas sensíveis (como gênero, raça ou idade) não resolve porque colunas correlacionadas (como CEP, bairro ou tipo de vínculo) funcionam como substitutas e mantêm a desigualdade. E a métrica global pode esconder diferenças grandes entre grupos: um modelo com $85\\%$ de recall geral pode ter $92\\%$ no grupo majoritário e só $58\\%$ num subgrupo menor.

Crie três hábitos em qualquer projeto tabular: confira cobertura e valores ausentes por subgrupo antes de treinar, meça precisão, recall e falsos positivos separadamente por subgrupo no conjunto de teste, e registre onde o modelo pode e não pode ser usado. Na Semana 14 veremos métricas formais de equidade, interpretabilidade e regras da LGPD e do AI Act.`,
            callout: {
              type: 'warning',
              title: 'Apagar a coluna sensível não elimina o viés',
              content:
                'Excluir `regiao` ou `genero` sem auditar os erros chama-se fairness through unawareness: colunas correlacionadas mantêm a desigualdade e você ainda perde a chance de medir o problema. Confira sempre os resultados por subgrupo.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Impureza de Gini e ganho de um corte',
          formulaLatex:
            'G(t) = 1 - \\sum_{k=1}^{K} p_k^2, \\qquad \\Delta G = G(\\text{pai}) - \\left(\\frac{N_E}{N} G(E) + \\frac{N_D}{N} G(D)\\right)',
          explanation:
            'A impureza de Gini $G(t)$ mede o quanto as classes estão misturadas no nó $t$, valendo $0$ quando só há uma classe. O ganho $\\Delta G$ calcula a queda de impureza ao separar os $N$ exemplos do pai em dois filhos $E$ e $D$, pesando cada filho pela sua fração de exemplos.',
          symbolGlossary: [
            {
              symbol: 'G(t)',
              meaning: 'Impureza de Gini do nó $t$',
              intuition:
                'Vale $0$ quando o nó tem só uma classe; em 2 classes, chega ao máximo $0{,}5$ no empate 50/50.',
            },
            {
              symbol: 'p_k',
              meaning: 'Fração de exemplos da classe $k$ dentro do nó $t$',
              intuition:
                'Contagem de exemplos da classe $k$ dividida pelo total de exemplos no nó.',
            },
            {
              symbol: '\\Delta G',
              meaning: 'Ganho de Gini (redução ponderada de impureza no corte)',
              intuition:
                'Quanto maior $\\Delta G$, melhor o corte separa as classes; a árvore fica com o maior ganho.',
            },
            {
              symbol: 'N_E, N_D, N',
              meaning: 'Total de exemplos no filho esquerdo, filho direito e nó pai ($N_E + N_D = N$)',
              intuition:
                'Impede que a árvore favoreça um filho puro de 1 exemplo deixando os outros 99 misturados.',
            },
            {
              symbol: 'G(E), G(D)',
              meaning: 'Impurezas de Gini dos filhos esquerdo e direito',
              intuition:
                'Quanto mais perto de zero ficarem as duas, mais limpa foi a divisão.',
            },
          ],
          workedExample: {
            title: 'Escolher o corte raiz de uma árvore usando Gini',
            steps: [
              'Considere $N = 10$ pedidos de crédito: 4 inadimplentes ($y=1$) e 6 adimplentes ($y=0$). No nó pai, $p_1 = 4/10 = 0{,}4$ e $p_0 = 6/10 = 0{,}6$, então $G(\\text{pai}) = 1 - (0{,}4^2 + 0{,}6^2) = 1 - (0{,}16 + 0{,}36) = 0{,}48$.',
              'No corte A (`renda <= 3000`), os dados se dividem em $E$ ($N_E = 4$: 3 inadimplentes e 1 adimplente) e $D$ ($N_D = 6$: 1 inadimplente e 5 adimplentes).',
              'As impurezas do corte A são $G(E) = 1 - (0{,}75^2 + 0{,}25^2) = 1 - (0{,}5625 + 0{,}0625) = 0{,}375$ e $G(D) = 1 - \\left((1/6)^2 + (5/6)^2\\right) = 1 - \\frac{26}{36} = \\frac{10}{36} = \\frac{5}{18} \\approx 0{,}2778$.',
              'O Gini ponderado e o ganho do corte A ficam em $G_A = \\frac{4}{10}(0{,}375) + \\frac{6}{10}\\left(\\frac{5}{18}\\right) = 0{,}15 + \\frac{1}{6} \\approx 0{,}3167 \\implies \\Delta G_A = 0{,}48 - 0{,}3167 = 0{,}1633$.',
              'No corte B (`atraso_previo == "sim"`), obtemos $E$ ($N_E = 5$: 4 inadimplentes e 1 adimplente) e $D$ ($N_D = 5$: 0 inadimplentes e 5 adimplentes, um nó puro).',
              'Calculando o corte B: $G(E) = 1 - (0{,}8^2 + 0{,}2^2) = 1 - 0{,}68 = 0{,}32$ e $G(D) = 1 - (0^2 + 1^2) = 0{,}00$. O ponderado dá $G_B = \\frac{5}{10}(0{,}32) + \\frac{5}{10}(0{,}00) = 0{,}16 \\implies \\Delta G_B = 0{,}48 - 0{,}16 = 0{,}32$.',
            ],
            conclusion:
              'Como $\\Delta G_B = 0{,}32$ é quase o dobro de $\\Delta G_A \\approx 0{,}1633$, a árvore escolhe `atraso_previo == "sim"` na raiz e cria logo uma folha pura para quem não tem atraso anterior.',
          },
        },
        codeExample: {
          title: 'Pipeline em pandas e scikit-learn com Gini e auditoria',
          language: 'python',
          description:
            'Montamos uma tabela em `pandas` com valores ausentes e colunas categóricas, comparamos `LogisticRegression` e `DecisionTreeClassifier` dentro de um `Pipeline` com `StratifiedKFold`, conferimos o ganho de Gini do exemplo e auditamos o recall por subgrupo no teste.',
          code: `import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, recall_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier

# 1) Base tabular sintética com nulos, categóricas e 2 subgrupos (região A e B)
rng = np.random.default_rng(42)
n = 360
regiao = rng.choice(["A", "B"], size=n, p=[0.75, 0.25])
contrato = rng.choice(["CLT", "Autonomo", "Temporario"], size=n, p=[0.55, 0.30, 0.15])
renda = np.where(regiao == "A", rng.normal(5200, 1400, n), rng.normal(3800, 1100, n)).clip(1200)
atrasos = rng.poisson(lam=np.where(contrato == "CLT", 0.5, 1.4), size=n)

# Alvo: inadimplência (y = 1)
logit = -0.2 + 1.1 * atrasos - 0.00035 * renda + np.where(contrato == "Temporario", 0.9, 0.0)
prob = 1.0 / (1.0 + np.exp(-logit))
y = (rng.random(n) < prob).astype(int)

df = pd.DataFrame({"renda": renda, "atrasos": atrasos.astype(float), "contrato": contrato, "regiao": regiao})
# Inserimos valores ausentes realistas (NaN)
df.loc[rng.random(n) < 0.08, "renda"] = np.nan
df.loc[rng.random(n) < 0.05, "contrato"] = np.nan

X_tr, X_te, y_tr, y_te = train_test_split(df, y, test_size=0.30, stratify=y, random_state=42)

# 2) Pré-processamento sem vazamento via ColumnTransformer
num_cols = ["renda", "atrasos"]
cat_cols = ["contrato", "regiao"]

prep = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("esc", StandardScaler())]), num_cols),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")), ("ohe", OneHotEncoder(handle_unknown="ignore"))]), cat_cols),
])

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
modelos = {
    "LogReg": LogisticRegression(random_state=42),
    "Arvore(d=3)": DecisionTreeClassifier(criterion="gini", max_depth=3, min_samples_leaf=10, random_state=42),
}

for nome, est in modelos.items():
    pipe = Pipeline([("prep", prep), ("clf", est)])
    res = cross_validate(pipe, X_tr, y_tr, cv=cv, scoring=["f1", "roc_auc"])
    print(f"CV 5-Fold {nome:11s} -> F1={res['test_f1'].mean():.4f} | ROC-AUC={res['test_roc_auc'].mean():.4f}")

# 3) Treino final no treino completo e auditoria no teste por subgrupo
melhor = Pipeline([("prep", prep), ("clf", LogisticRegression(random_state=42))]).fit(X_tr, y_tr)
p_te = melhor.predict_proba(X_te)[:, 1]
pred_te = (p_te >= 0.50).astype(int)
print(f"Teste Global -> F1={f1_score(y_te, pred_te):.4f} | ROC-AUC={roc_auc_score(y_te, p_te):.4f}")

for g in ["A", "B"]:
    m = (X_te["regiao"] == g).to_numpy()
    print(f"  Subgrupo {g} (n={m.sum():2d}) -> Recall={recall_score(y_te[m], pred_te[m]):.4f} | F1={f1_score(y_te[m], pred_te[m]):.4f}")

# 4) Conferência rápida do Ganho de Gini do exemplo resolvido
def gini(counts):
    p = np.array(counts) / sum(counts)
    return 1.0 - np.sum(p ** 2)

g_pai = gini([4, 6])
ganho_A = g_pai - (0.4 * gini([3, 1]) + 0.6 * gini([1, 5]))
ganho_B = g_pai - (0.5 * gini([4, 1]) + 0.5 * gini([0, 5]))
print(f"Gini pai={g_pai:.4f} | Ganho A={ganho_A:.4f} | Ganho B={ganho_B:.4f}")`,
          expectedOutput: `CV 5-Fold LogReg      -> F1=0.6140 | ROC-AUC=0.7920
CV 5-Fold Arvore(d=3) -> F1=0.5632 | ROC-AUC=0.7485
Teste Global -> F1=0.7105 | ROC-AUC=0.8496
  Subgrupo A (n=87) -> Recall=0.6552 | F1=0.7037
  Subgrupo B (n=21) -> Recall=0.7273 | F1=0.7273
Gini pai=0.4800 | Ganho A=0.1633 | Ganho B=0.3200`,
        },
        commonPitfalls: [
          {
            myth: 'Trocar categorias nominais por inteiros (`"Sul"=0, "Sudeste"=1, "Nordeste"=2`) funciona bem em qualquer algoritmo.',
            reality:
              'Em modelos lineares e baseados em distância, inteiros soltos criam uma ordem e distâncias artificiais entre categorias. Para variáveis nominais sem ordem natural, use `OneHotEncoder(handle_unknown="ignore")`.',
          },
          {
            myth: 'Rodar `fillna` e `StandardScaler` no DataFrame inteiro antes da divisão só encurta o código.',
            reality:
              'Fazer isso cria Data Leakage porque a mediana, a média e o desvio padrão do teste entram no treino. Coloque todas as transformações que aprendem estatísticas dentro de um `Pipeline`.',
          },
          {
            myth: 'Com F1 e ROC-AUC globais altos no teste, o modelo trata todos os subgrupos de forma parecida.',
            reality:
              'Médias globais são puxadas pelo grupo majoritário e escondem quedas de recall ou excesso de falsos positivos em grupos menores. Audite sempre os erros por subgrupo relevante.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que colocamos `SimpleImputer`, `StandardScaler` e `OneHotEncoder` dentro de um `Pipeline` ao rodar `cross_validate` com `StratifiedKFold`?',
            options: [
              'Porque `cross_validate` exige que todas as colunas categóricas sejam apagadas antes de dividir.',
              'Para garantir que o pré-processamento ajuste seus parâmetros só nas dobras de treino, sem vazar.',
              'Para trocar a impureza de Gini pela entropia de Shannon em todas as árvores de decisão.',
              'Porque o `Pipeline` multiplica a base por $K$, criando exemplos sintéticos para equilibrar classes.',
            ],
            correctIndex: 1,
            explanation:
              'Dentro do `Pipeline`, cada dobra da validação cruzada roda `.fit()` apenas na fatia de treino daquela dobra e `.transform()` na fatia de validação, impedindo Data Leakage.',
          },
          {
            question:
              'Um nó de árvore de decisão tem 10 exemplos divididos meio a meio: 5 da classe $0$ e 5 da classe $1$. Quanto vale a impureza de Gini $G$?',
            options: [
              '$0{,}00$, indicando nó completamente puro.',
              '$0{,}25$, pois $0{,}5^2 = 0{,}25$.',
              '$0{,}50$, o valor máximo em 2 classes.',
              '$1{,}00$, igual à entropia em bits.',
            ],
            correctIndex: 2,
            explanation:
              'Com $p_0 = 0{,}5$ e $p_1 = 0{,}5$, temos $G = 1 - (0{,}5^2 + 0{,}5^2) = 1 - (0{,}25 + 0{,}25) = 0{,}50$, o teto de impureza num problema de duas classes.',
          },
          {
            question:
              'Por que apagar a coluna sensível (`regiao` ou `genero`) da tabela não garante que o modelo fique livre de viés discriminatório?',
            options: [
              'Porque o scikit-learn rejeita DataFrames com menos de cinco colunas categóricas no `ColumnTransformer`.',
              'Porque remover a coluna obriga o `OneHotEncoder` a trocar todos os valores ausentes por zero.',
              'Porque a impureza de Gini exige todas as colunas originais da tabela na matriz de entrada.',
              'Porque colunas correlacionadas (proxies, como CEP ou renda) reproduzem o viés sem medição.',
            ],
            correctIndex: 3,
            explanation:
              'Apenas omitir a coluna sensível (fairness through unawareness) falha sempre que existem variáveis proxy correlacionadas. É preciso medir taxas de erro (recall, FPR, precisão) por subgrupo.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um nó pai tem $N = 8$ pacientes: $2$ de alto risco ($y=1$) e $6$ de baixo risco ($y=0$). Um corte gera o filho esquerdo $E$ ($4$ pacientes: $2$ altos e $2$ baixos) e o filho direito $D$ ($4$ pacientes: $0$ altos e $4$ baixos). Calcule $G(\\text{pai})$, $G(E)$, $G(D)$ e o ganho de Gini $\\Delta G$.',
            hint: 'Use $G = 1 - (p_1^2 + p_0^2)$ em cada nó e pese $G(E)$ e $G(D)$ por $4/8 = 0{,}5$.',
            solution:
              '1. Nó pai ($2$ altos e $6$ baixos): $p_1 = 2/8 = 0{,}25$, $p_0 = 6/8 = 0{,}75 \\implies G(\\text{pai}) = 1 - (0{,}25^2 + 0{,}75^2) = 1 - (0{,}0625 + 0{,}5625) = 0{,}375$.\n2. Filho esquerdo $E$ ($2$ altos e $2$ baixos): $p_1 = 0{,}5, p_0 = 0{,}5 \\implies G(E) = 1 - (0{,}25 + 0{,}25) = 0{,}50$.\n3. Filho direito $D$ ($0$ altos e $4$ baixos): $p_1 = 0, p_0 = 1 \\implies G(D) = 1 - (0 + 1) = 0{,}00$ (nó puro).\n4. Gini ponderado e ganho: $G_{\\text{corte}} = \\frac{4}{8}(0{,}50) + \\frac{4}{8}(0{,}00) = 0{,}25$, então $\\Delta G = 0{,}375 - 0{,}25 = 0{,}125$. Mesmo com $G(E) > G(\\text{pai})$, a pureza de $D$ baixa a impureza média ponderada.',
          },
          {
            prompt:
              'Um colega escreveu o trecho abaixo antes de treinar uma regressão logística:\n```python\ndf["renda"] = df["renda"].fillna(df["renda"].median())\nX = pd.get_dummies(df.drop(columns=["alvo"]))\nX = StandardScaler().fit_transform(X)\nX_tr, X_te, y_tr, y_te = train_test_split(X, df["alvo"], test_size=0.2)\n```\nAponte os vazamentos desse código e diga como corrigi-lo.',
            hint: 'Veja quais estatísticas foram calculadas antes do `train_test_split` e o que acontece se surgir uma categoria nova em produção.',
            solution:
              '- Vazamento 1 (`fillna` com mediana global): a mediana de `renda` incluiu linhas do teste.\n- Vazamento 2 (`pd.get_dummies` global): as categorias presentes no teste vazaram para as colunas, além de o método não lidar com categorias inéditas em produção.\n- Vazamento 3 (`StandardScaler().fit_transform(X)` global): média e desvio padrão usaram todo o conjunto, inclusive o teste.\n- Correção: divida antes com `train_test_split(X_bruto, y, stratify=y, random_state=42)` e coloque `SimpleImputer(strategy="median")` + `StandardScaler()` (numéricas) e `SimpleImputer(strategy="most_frequent")` + `OneHotEncoder(handle_unknown="ignore")` (categóricas) dentro de um `ColumnTransformer` ligado ao `Pipeline`, ajustando só com `.fit(X_tr, y_tr)`.',
          },
          {
            prompt:
              'Um modelo de aprovação de crédito (classe $1$ = bom pagador aprovado) foi testado em $200$ clientes e gerou estes números por região:\n- Região A ($150$ clientes): $\\text{VP}=90, \\text{FP}=10, \\text{FN}=10, \\text{VN}=40$.\n- Região B ($50$ clientes): $\\text{VP}=15, \\text{FP}=5, \\text{FN}=15, \\text{VN}=15$.\nCalcule a acurácia e o recall globais e depois por região. O que a auditoria por subgrupo revela?',
            hint: 'Some as quatro células das duas regiões para montar a matriz global; lembre que $\\text{Recall} = \\text{VP}/(\\text{VP}+\\text{FN})$.',
            solution:
              '1. Métricas globais ($N = 200$): $\\text{VP}=105, \\text{FP}=15, \\text{FN}=25, \\text{VN}=55$.\n   - Acurácia global $= (105 + 55)/200 = 160/200 = 80{,}0\\%$.\n   - Recall global $= 105/(105 + 25) = 105/130 \\approx 80{,}8\\%$.\n2. Região A ($N = 150$): acurácia $= 130/150 \\approx 86{,}7\\%$ e recall $= 90/(90 + 10) = 90{,}0\\%$.\n3. Região B ($N = 50$): acurácia $= 30/50 = 60{,}0\\%$ e recall $= 15/(15 + 15) = 50{,}0\\%$.\n4. Diagnóstico: os números globais perto de $80\\%$ escondem uma diferença grande. Enquanto $90\\%$ dos bons pagadores da Região A são aprovados, metade ($50\\%$) dos bons pagadores da Região B é recusada. Antes de usar o modelo, é preciso revisar coleta, representatividade e limiares na Região B.',
          },
        ],
        references: [
          {
            title: 'Documentação oficial do scikit-learn — Pipelines e ColumnTransformer',
            url: 'https://scikit-learn.org/stable/modules/compose.html',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial do scikit-learn — Árvores de Decisão e critério de Gini',
            url: 'https://scikit-learn.org/stable/modules/tree.html',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial do pandas — Guia do Usuário',
            url: 'https://pandas.pydata.org/docs/user_guide/index.html',
            kind: 'docs',
          },
          {
            title: 'Documentação oficial do scikit-learn — Armadilhas comuns e Data Leakage',
            url: 'https://scikit-learn.org/stable/common_pitfalls.html',
            kind: 'docs',
          },
        ],
      },
    ],
  },
];
