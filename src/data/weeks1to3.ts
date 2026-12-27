import type { Week } from '../types/course';

export const weeks1to3: Week[] = [
  // ============================================================================
  // SEMANA 1: Fundações da IA & Álgebra Linear Intuitiva
  // ============================================================================
  {
    id: 1,
    slug: 'fundacoes-algebra-linear',
    phase: 'Fundações',
    title: 'Fundações da IA & Álgebra Linear Intuitiva',
    subtitle:
      'Da evolução histórica da inteligência artificial à geometria dos vetores, matrizes e tensores que alimentam toda rede neural moderna.',
    estimatedHours: '6–8 horas',
    difficulty: 'Iniciante',
    accent: 'indigo',
    mathPrereq:
      'Nenhum pré-requisito avançado — apenas aritmética básica (soma, multiplicação e noção de gráfico XY).',
    learningGoals: [
      'Diferenciar com precisão IA Simbólica, Machine Learning, Deep Learning e modelos generativos modernos (1950–2026).',
      'Representar textos, imagens e perfis de usuários como vetores geométricos e medir semelhança via produto escalar e cosseno.',
      'Visualizar matrizes como transformações lineares do espaço e compreender o papel dos tensores e do batching em GPUs.',
      'Traduzir equações de álgebra linear diretamente para código vetorizado em Python com NumPy.',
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
        title:
          'Da Lógica Simbólica às Redes Neurais — O Mapa Completo da IA (1950–2026)',
        tagline:
          'Como saímos de regras rígidas escritas à mão para sistemas que aprendem representações complexas diretamente dos dados.',
        durationMin: 35,
        intuition: {
          hook: 'Imagine ensinar uma criança de 4 anos a reconhecer um gato. Você escreveria um manual jurídico de 500 páginas descrevendo o ângulo exato das orelhas e o comprimento dos bigodes, ou simplesmente apontaria para algumas dezenas de fotos dizendo "isso é gato, isso é cachorro"?',
          analogyTitle: 'O Livro de Receitas Rígido vs. O Paladar do Chef',
          analogyBody:
            'A programação tradicional — e a primeira geração da IA, chamada de IA Simbólica — funciona como um **livro de receitas rígido**: um humano precisa prever cada cenário e escrever todas as regras (`se acontecer X, faça Y`). Se um ingrediente faltar ou uma foto tiver sombra diferente, o programa trava. Já o **Machine Learning** é como treinar o paladar de um chef provando milhares de pratos: em vez de receber regras prontas, o sistema recebe **exemplos e feedback**, ajustando sua sensibilidade interna até capturar padrões sutis que nem nós conseguimos colocar em palavras.',
          keyTakeaways: [
            'IA, Machine Learning, Deep Learning e IA Generativa são círculos concêntricos — cada um é uma especialização do anterior.',
            'Na programação clássica você entra com Regras + Dados para obter Respostas; no Machine Learning você entra com Dados + Respostas para aprender as Regras (pesos).',
            'A explosão de 2012 a 2026 veio da convergência de três motores: dados massivos, GPUs paralelas e arquiteturas escaláveis (como Transformers).',
            'Por baixo do capô, quase toda IA moderna se resume a uma função matemática parametrizada $f_{\\theta}(x)$ cujos "botões" ($\\theta$) são ajustados para reduzir erros.',
          ],
        },
        sections: [
          {
            title: 'O Mapa da IA: Bonecas Russas (IA, ML, Deep Learning e Fronteira)',
            body: `No noticiário, tudo ganha o rótulo genérico de "Inteligência Artificial" — de uma planilha com fórmulas \`SE/ENTÃO\` até um modelo que escreve código e gera vídeo em alta definição. Para construir sistemas reais, o primeiro passo é separar as camadas como bonecas russas (matrioskas):

- **Inteligência Artificial (IA):** o guarda-chuva mais amplo. Inclui qualquer técnica que faça um computador executar tarefas associadas à inteligência — desde buscadores de caminhos em mapas e motores de xadrez clássicos até modelos neurais modernos.
- **Machine Learning (Aprendizado de Máquina):** o subcampo da IA onde algoritmos **aprendem padrões a partir de dados** em vez de seguir regras fixas programadas à mão. Inclui regressões, árvores de decisão, *clustering* e redes neurais.
- **Deep Learning (Aprendizado Profundo):** um ramo do Machine Learning baseado em **redes neurais artificiais com muitas camadas empilhadas**. Em vez de um humano criar características manuais (como "contar bordas verticais"), as próprias camadas aprendem representações hierárquicas: de pixels $\\to$ bordas $\\to$ texturas $\\to$ olhos $\\to$ rostos.
- **IA Generativa & Modelos de Fronteira (Foundation Models):** sistemas profundos pré-treinados em escalas gigantescas (LLMs, modelos de difusão e arquiteturas multimodais nativas) capazes não apenas de *classificar* entradas, mas de **gerar** texto, código, áudio, imagens, raciocínio passo a passo e ações autônomas.

Perceba a virada filosófica: na **programação clássica**, o engenheiro é o autor das regras; no **Machine Learning**, o engenheiro projeta o *ambiente de aprendizado* (dados, arquitetura e função de erro) e deixa a matemática descobrir as regras.`,
            callout: {
              type: 'tip',
              title: 'Bússola de Engenharia: Nem Tudo Precisa de Deep Learning',
              content:
                'Se um problema pode ser resolvido perfeitamente com 15 linhas de código determinístico (por exemplo, calcular imposto de uma nota fiscal), use regras clássicas! Machine Learning brilha quando as regras são complexas demais para escrever à mão — como reconhecer voz com sotaque, detectar fraudes sutis ou traduzir idiomas.',
            },
          },
          {
            title: 'Linha do Tempo (1950–2026): Dos Invernos da IA à Era do Raciocínio',
            body: `A história da IA não foi uma linha reta de sucesso: ela alternou momentos de euforia com dois longos **"Invernos da IA"** (períodos em que o financiamento secou porque as promessas superaram a capacidade da matemática e do hardware da época):

- **1950–1957 (Nascimento):** Alan Turing propõe o *Jogo da Imitação* (Teste de Turing) em 1950. Em 1956, a Conferência de Dartmouth cunha o termo *Artificial Intelligence*. Em 1957, Frank Rosenblatt constrói o **Perceptron**, o primeiro neurônio artificial capaz de aprender pesos a partir de exemplos.
- **1969–1985 (1º Inverno & Sistemas Especialistas):** Marvin Minsky e Seymour Papert provam matematicamente que um Perceptron de uma única camada não consegue resolver nem a porta lógica simples **XOR**. O interesse por redes neurais congela. Nos anos 1980, empresas apostam pesado em *Sistemas Especialistas* (milhares de regras lógicas feitas à mão), que se revelam frágeis e caros de manter — trazendo o **2º Inverno da IA**.
- **1986–2011 (O Renascimento Silencioso):** Rumelhart, Hinton e Williams popularizam o algoritmo de **Backpropagation**, permitindo treinar redes com múltiplas camadas. Surgem as redes convolucionais (LeNet, 1989) e algoritmos clássicos poderosos como SVMs e Random Forests. Faltavam apenas dois ingredientes: mais dados e muito mais poder de cálculo.
- **2012 (O Ponto de Virada — AlexNet):** A rede neural profunda AlexNet, treinada em **GPUs de videogame**, esmaga a concorrência na competição ImageNet. Começa a revolução do Deep Learning.
- **2017 (A Arquitetura Transformer):** O artigo *Attention Is All You Need* apresenta o mecanismo de atenção paralela, destronando redes recorrentes lentas e abrindo caminho para escalar modelos de linguagem.
- **2020–2026 (Leis de Escala, Multimodalidade e Test-Time Compute):** Descobrimos que aumentar simultaneamente parâmetros, dados e computação melhora previsivelmente o desempenho (*Scaling Laws*). De 2023 a 2026, a fronteira avança para **modelos multimodais nativos** (texto, imagem, áudio e vídeo no mesmo espaço), arquiteturas esparsas eficientes (*Mixture-of-Experts*), **agentes autônomos** conectados a ferramentas e o paradigma de **test-time compute** — modelos que dedicam computação extra para planejar, verificar hipóteses e raciocinar antes de emitir a resposta final.`,
            callout: {
              type: 'fun',
              title: 'A Ironia Histórica do Problema XOR',
              content:
                'Um único Perceptron só consegue traçar uma linha reta para separar pontos num plano. No problema XOR, os pontos positivos ficam em $(0,1)$ e $(1,0)$ e os negativos em $(0,0)$ e $(1,1)$ — é impossível separá-los com uma única reta! Bastava empilhar **uma única camada oculta** de dois neurônios para resolver o XOR facilmente, mas o medo gerado pela crítica de 1969 atrasou as redes neurais por quase duas décadas.',
            },
          },
          {
            title: 'A Ideia Unificadora: Aprender é Ajustar Botões de uma Função',
            body: `Diante de tantos nomes assustadores — LLMs, Difusão, CNNs, Transformers, XGBoost — existe uma verdade libertadora: **quase todo sistema moderno de aprendizado supervisionado obedece à mesma arquitetura conceitual de três pilares**.

1. **Um modelo parametrizado $\\hat{y} = f_{\\theta}(x)$:** imagine uma mesa de som gigantesca cheia de botões giratórios. Os valores desses botões são os **parâmetros (ou pesos)** $\\theta$. Um modelo simples pode ter 3 botões; um LLM de fronteira tem centenas de bilhões. Quando você entrega uma entrada $x$, a função combina $x$ com os botões $\\theta$ e produz uma previsão $\\hat{y}$.
2. **Uma função de perda (Loss) $\\mathcal{L}(\\hat{y}, y)$:** é o placar que mede quão distante a previsão $\\hat{y}$ ficou da resposta real $y$. Perda perto de $0$ significa acerto; perda alta significa erro feio.
3. **Um otimizador:** é o algoritmo que olha para o erro e decide **para qual lado girar cada botão** $\\theta$ para que, na próxima rodada, o erro fique menor.

Todo o restante deste curso — álgebra linear, cálculo, probabilidade, redes profundas e Transformers — existe para dominar cada um desses três pilares em profundidade. Nas próximas aulas da Semana 1, vamos descobrir como transformar qualquer coisa do mundo real ($x$) em números que essa função consiga processar.`,
            callout: {
              type: 'math',
              title: 'O Elo Direto Entre 1957 e 2026',
              content:
                'O Perceptron de 1957 já possuía exatamente a estrutura central de um neurônio moderno: multiplicar cada sinal de entrada $x_i$ por um peso $w_i$, somar um deslocamento (viés $b$) e aplicar uma função de decisão. Um Transformer de 2026 é, essencialmente, bilhões dessas operações lineares combinadas com não-linearidades suaves e mecanismos de atenção.',
            },
          },
        ],
        mathDeepDive: {
          title: 'O Primeiro Neurônio Artificial: O Perceptron Clássico',
          formulaLatex:
            '\\hat{y} = \\text{step}\\!\\left(\\sum_{i=1}^{n} w_i x_i + b\\right) = \\text{step}(\\mathbf{w}^\\top \\mathbf{x} + b)',
          explanation:
            'O Perceptron recebe $n$ características numéricas de entrada, dá a cada uma um "peso de importância" $w_i$, soma tudo com um limiar base chamado viés ($b$) e produz uma pontuação linear $z$. Se $z \\ge 0$, ele dispara $1$ ("sim"); se $z < 0$, responde $0$ ("não"). Treinar o Perceptron significa ajustar os números $w_i$ e $b$ até que os acertos maximizem.',
          symbolGlossary: [
            {
              symbol: '\\hat{y}',
              meaning: 'Previsão do modelo (saída binária 0 ou 1)',
              intuition:
                'O "chapéu" sobre o y sempre significa valor previsto/estimado pela IA, para diferenciar do valor real $y$.',
            },
            {
              symbol: 'x_i',
              meaning: 'Valor da $i$-ésima característica (feature) de entrada',
              intuition:
                'Um dado mensurável do problema — por exemplo, nota de um filme, idade ou brilho de um pixel.',
            },
            {
              symbol: 'w_i',
              meaning: 'Peso (weight) associado à entrada $x_i$',
              intuition:
                'Controla o quanto $x_i$ puxa a decisão para "sim" (peso positivo), "não" (peso negativo) ou é ignorada (peso zero).',
            },
            {
              symbol: 'b',
              meaning: 'Viés (bias ou intercepto)',
              intuition:
                'A predisposição inicial do neurônio antes mesmo de olhar as entradas — funciona como o nível mínimo de exigência para dizer "sim".',
            },
            {
              symbol: '\\text{step}(z)',
              meaning: 'Função degrau: retorna $1$ se $z \\ge 0$ e $0$ se $z < 0$',
              intuition:
                'Um interruptor liga/desliga que transforma qualquer pontuação contínua $z$ em uma decisão final binária.',
            },
          ],
          workedExample: {
            title: 'Decidindo se Você Vai Assistir a um Filme Hoje',
            steps: [
              'Imagine um Perceptron com 3 entradas: $x_1$ = nota dos amigos (0 a 10), $x_2$ = é do seu gênero favorito? ($1$ sim, $0$ não) e $x_3$ = duração em horas.',
              'Suponha os pesos já aprendidos do seu gosto: $w_1 = 0.5$ (gosta de notas boas), $w_2 = 2.0$ (ama seu gênero favorito), $w_3 = -1.0$ (não curte filmes longos demais) e viés $b = -3.0$ (exigência mínima).',
              'Para o **Filme A** ($x_1 = 9$, $x_2 = 1$, $x_3 = 2.5$): calculamos a soma ponderada $z = (0.5)(9) + (2.0)(1) + (-1.0)(2.5) + (-3.0) = 4.5 + 2.0 - 2.5 - 3.0 = +1.0$.',
              'Como $z = +1.0 \\ge 0$, aplicamos o degrau: $\\hat{y} = \\text{step}(+1.0) = 1$ (**Assistir!**).',
              'Agora teste o **Filme B**, idêntico porém longo demais ($x_1 = 9$, $x_2 = 1$, $x_3 = 4.0$): $z = 4.5 + 2.0 - 4.0 - 3.0 = -0.5$. Como $z < 0$, $\\hat{y} = \\text{step}(-0.5) = 0$ (**Pular!**).',
            ],
            conclusion:
              'Sem nenhum bloco de código `if/else` escrito à mão, apenas somando entradas ponderadas e comparando com zero, o neurônio pesa prós e contras simultaneamente para tomar uma decisão.',
          },
        },
        codeExample: {
          title: 'Treinando um Perceptron do Zero para Aprender a Porta Lógica AND',
          language: 'python',
          description:
            'Em vez de programar a regra "só retorne 1 se ambas as entradas forem 1", deixamos o Perceptron começar zerado e descobrir os pesos $w$ e $b$ sozinho a partir de 4 exemplos.',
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
            myth: 'Modelos de IA modernos pensam, sentem ou compreendem o mundo exatamente como cérebros biológicos.',
            reality:
              'Redes neurais são inspiradas de forma muito livre em neurônios biológicos, mas na prática são aproximadores matemáticos de funções estatísticas otimizados em GPUs. Entendê-las como matemática — e não como magia consciente — torna você um engenheiro muito melhor.',
          },
          {
            myth: 'Deep Learning e LLMs são sempre a melhor solução para qualquer problema de dados.',
            reality:
              'Em dados tabulares (planilhas financeiras, CRM, risco de crédito) ou problemas com regras determinísticas exatas, algoritmos clássicos (como Gradient Boosting) ou código convencional frequentemente são mais baratos, rápidos, interpretáveis e precisos.',
          },
          {
            myth: 'Preciso dominar cálculo avançado e álgebra abstrata antes de escrever minha primeira linha de código de IA.',
            reality:
              'A forma mais rápida de aprender IA é alternar intuição geométrica, contas pequenas feitas à mão e código executável em Python — exatamente a metodologia que estamos seguindo aqui.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual afirmação descreve corretamente a diferença central entre Programação Tradicional e Machine Learning?',
            options: [
              'Programação Tradicional usa Python; Machine Learning só funciona em C++ e GPUs.',
              'Na Programação Tradicional fornecemos Regras + Dados para obter Respostas; no Machine Learning fornecemos Dados + Respostas para aprender as Regras (parâmetros).',
              'Machine Learning não precisa de dados, apenas de lógica simbólica pura.',
              'Programação Tradicional sempre erra mais do que redes neurais profundas.',
            ],
            correctIndex: 1,
            explanation:
              'Essa inversão define o paradigma de aprendizado de máquina: em vez de codificar manualmente todas as regras, alimentamos o algoritmo com exemplos e respostas esperadas para que ele otimize os pesos internos.',
          },
          {
            question:
              'Por que o Perceptron clássico de uma única camada (1957) não consegue resolver o problema XOR?',
            options: [
              'Porque computadores da época não tinham memória RAM suficiente para 4 pontos.',
              'Porque o Perceptron só consegue traçar uma única linha reta (hiperplano linear), e os pontos do XOR não são linearmente separáveis.',
              'Porque a função degrau não aceita números negativos como entrada.',
              'Porque o XOR exige obrigatoriamente um modelo de linguagem com bilhões de parâmetros.',
            ],
            correctIndex: 1,
            explanation:
              'Um neurônio linear define um único hiperplano $\\mathbf{w}^\\top \\mathbf{x} + b = 0$. Como no XOR as classes ficam em diagonais opostas, nenhuma linha reta consegue separá-las — exigindo pelo menos uma camada oculta não linear.',
          },
          {
            question:
              'No Perceptron $\\hat{y} = \\text{step}(\\mathbf{w}^\\top \\mathbf{x} + b)$, qual é o papel intuitivo do viés $b$?',
            options: [
              'Armazenar o número total de exemplos do conjunto de dados.',
              'Multiplicar a taxa de aprendizado a cada época.',
              'Atuar como um limiar/deslocamento base que controla o quão fácil ou difícil é o neurônio disparar mesmo quando as entradas são pequenas.',
              'Impedir que os pesos $w_i$ assumam valores negativos.',
            ],
            correctIndex: 2,
            explanation:
              'O viés $b$ desloca a fronteira de decisão para longe da origem. Sem $b$, toda reta de decisão seria forçada a passar pelo ponto $(0,0)$, limitando severamente o que o neurônio pode separar.',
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
        title:
          'Vetores, Produto Escalar e Similaridade de Cosseno (A Geometria do Significado)',
        tagline:
          'Como computadores transformam palavras, músicas e perfis em flechas no espaço — e medem o quanto duas ideias se parecem.',
        durationMin: 40,
        intuition: {
          hook: 'Como o Spotify descobre que quem escuta Chico Buarque provavelmente vai amar Caetano Veloso, ou como um buscador com IA sabe que "cachorro" está muito mais próximo de "filhote" do que de "geladeira", se palavras não são números?',
          analogyTitle: 'O GPS de Sabores (Um Mapa para o Significado)',
          analogyBody:
            'Imagine um mapa bidimensional de comidas onde o eixo horizontal mede "quão doce" (0 a 10) e o eixo vertical mede "quão crocante" (0 a 10). O **brigadeiro** mora no endereço $(9, 1)$; a **batata chips** mora em $(1, 9)$; o **pé-de-moleque** mora em $(8, 8)$. Dois pratos parecidos ficam **perto um do outro** nesse mapa! Agora estique essa ideia de 2 eixos para 1.536 eixos invisíveis capturando nuances de gênero, tom, formalidade e contexto: é exatamente isso que chamamos de **vetor de embedding** em IA. Significado vira geometria!',
          keyTakeaways: [
            'Um vetor $\\mathbf{v} \\in \\mathbb{R}^d$ é ao mesmo tempo uma lista ordenada de $d$ números (para o computador) e uma flecha saindo da origem (para nossa intuição geométrica).',
            'O **Produto Escalar** ($\\mathbf{u} \\cdot \\mathbf{v}$) mede o alinhamento entre dois vetores — e é a operação central dentro do mecanismo de Attention dos Transformers.',
            'A **Similaridade de Cosseno** divide o produto escalar pelas normas, comparando apenas o *ângulo* (direção/tema) e ignorando o comprimento (tamanho do texto).',
            'Quando normalizamos vetores para comprimento $1$ (vetores unitários), produto escalar e similaridade de cosseno se tornam exatamente iguais.',
          ],
        },
        sections: [
          {
            title: 'O Que é um Vetor na IA? Da Seta na Física ao Embedding de 4.096 Dimensões',
            body: `Na escola, você talvez tenha visto vetores como setas de força ou velocidade em um plano $2\\text{D}$. Em Inteligência Artificial, um **vetor** $\\mathbf{v} \\in \\mathbb{R}^d$ é simplesmente uma lista ordenada de $d$ números reais — por exemplo, $\\mathbf{v} = [3, 4]$ em $\\mathbb{R}^2$ — que representa um objeto do mundo real:

- **Um cliente num banco:** $[\\text{idade}, \\text{renda}, \\text{tempo\\_de\\_conta}, \\text{score}] \\in \\mathbb{R}^4$.
- **Uma palavra ou frase (embedding):** um vetor denso em $\\mathbb{R}^{768}$ ou $\\mathbb{R}^{3072}$ onde cada coordenada captura padrões semânticos aprendidos.
- **Uma foto pequena $28 \\times 28$ em tons de cinza:** achatada em uma fila de $784$ intensidades de brilho em $\\mathbb{R}^{784}$.

Todo vetor tem duas propriedades vitais: **direção** (para onde aponta) e **magnitude ou norma** (o seu comprimento). A norma mais usada na IA é a **Norma Euclidiana ($L_2$)**, que nada mais é que o Teorema de Pitágoras generalizado para $d$ dimensões:

$$\\|\\mathbf{v}\\|_2 = \\sqrt{v_1^2 + v_2^2 + \\cdots + v_d^2}$$

Se dividirmos um vetor pela própria norma, obtemos um **vetor unitário** $\\hat{\\mathbf{v}} = \\frac{\\mathbf{v}}{\\|\\mathbf{v}\\|_2}$ com comprimento exatamente igual a $1$, preservando 100% da sua direção original.`,
            callout: {
              type: 'tip',
              title: 'Não Tente Imaginar 1.536 Dimensões Visualmente!',
              content:
                'Nenhum ser humano consegue visualizar um espaço 4D, muito menos 1.536D! O segredo dos pesquisadores de IA é desenhar a intuição em 2D ou 3D (flechas, ângulos e projeções) e confiar que as equações algébricas — soma, norma e produto escalar — funcionam de forma idêntica para qualquer dimensão $d$.',
            },
          },
          {
            title: 'Produto Escalar (Dot Product): O Termômetro de Alinhamento',
            body: `Se você pudesse escolher **uma única operação matemática** para explicar como redes neurais comparam ideias, seria o **Produto Escalar** (*Dot Product*). Dados dois vetores $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^d$, multiplicamos posição por posição e somamos tudo:

$$\\mathbf{u} \\cdot \\mathbf{v} = \\sum_{i=1}^{d} u_i v_i = \\|\\mathbf{u}\\|_2 \\, \\|\\mathbf{v}\\|_2 \\cos\\theta$$

Essa segunda igualdade — conectando álgebra pura (multiplicar e somar) com geometria pura (comprimentos e o ângulo $\\theta$ entre as setas) — é uma das joias mais úteis da matemática:

- **$\\mathbf{u} \\cdot \\mathbf{v} > 0$:** ângulo agudo ($\\theta < 90^\\circ$). Os vetores apontam em direções parecidas (ideias compatíveis).
- **$\\mathbf{u} \\cdot \\mathbf{v} = 0$:** ângulo reto ($\\theta = 90^\\circ$). Os vetores são **ortogonais** — totalmente independentes, sem sobreposição.
- **$\\mathbf{u} \\cdot \\mathbf{v} < 0$:** ângulo obtuso ($\\theta > 90^\\circ$). Apontam em direções opostas (conceitos antagônicos).

Quando você estudar Transformers mais adiante neste curso, verá que o famoso mecanismo de *Self-Attention* decide quais palavras de uma frase prestam atenção umas nas outras calculando literalmente o produto escalar entre vetores de consulta (*Query*) e chave (*Key*): $Q K^\\top$!`,
            callout: {
              type: 'math',
              title: 'Visão de Projeção Ortogonal',
              content:
                'Imagine a luz do sol brilhando perpendicularmente sobre a seta $\\mathbf{v}$. A sombra que a seta $\\mathbf{u}$ projeta sobre $\\mathbf{v}$ tem comprimento $\\|\\mathbf{u}\\|_2 \\cos\\theta$. Portanto, o produto escalar mede "o quanto de $\\mathbf{u}$ realmente caminha na direção de $\\mathbf{v}$", escalado pelo tamanho de $\\mathbf{v}$.',
            },
          },
          {
            title: 'Similaridade de Cosseno vs. Distância Euclidiana: Quando o Tamanho Engana',
            body: `Suponha que você está construindo um sistema de busca semântica (como um banco vetorial para **RAG** — *Retrieval-Augmented Generation*). Considere dois textos sobre o mesmo assunto:

- **Documento A (um tuíte):** menciona "futebol" 2 vezes e "gol" 1 vez $\\to \\mathbf{a} = [2, 1]$.
- **Documento B (um livro inteiro):** menciona "futebol" 200 vezes e "gol" 100 vezes $\\to \\mathbf{b} = [200, 100]$.

Se medirmos a **Distância Euclidiana** $\\|\\mathbf{a} - \\mathbf{b}\\|_2$, ela será gigantesca ($\\approx 221.4$), enganando o buscador a achar que os textos não têm nada a ver! Porém, note que $\\mathbf{b} = 100 \\cdot \\mathbf{a}$: ambos apontam **exatamente na mesma direção** ($\\theta = 0^\\circ$)!

A **Similaridade de Cosseno** resolve isso dividindo o produto escalar pelas normas dos dois vetores. O resultado sempre mora no intervalo fechado $[-1, +1]$:
- **$+1$:** mesma direção exata (tema idêntico).
- **$0$:** perpendiculares (sem relação).
- **$-1$:** direções exatamente opostas.

Em produção, bancos vetoriais modernos costumam normalizar todos os embeddings para norma $1$ no momento da indexação — assim, na hora da busca, basta calcular um produto escalar ultrarrápido para obter a similaridade de cosseno exata.`,
            callout: {
              type: 'warning',
              title: 'Cuidado Clássico de Código: O Vetor Nulo',
              content:
                'Se um dos vetores for todo zeros ($\\mathbf{0} = [0, 0, \\dots, 0]$), sua norma é $0$ e a fórmula da similaridade de cosseno provoca divisão por zero (`NaN` no NumPy/PyTorch!). Em código de produção, sempre proteja o denominador com um valor minúsculo $\\epsilon = 10^{-8}$: `np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-8)`.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Similaridade de Cosseno (Alinhamento Direcional Normalizado)',
          formulaLatex:
            '\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{v}) = \\frac{\\mathbf{u} \\cdot \\mathbf{v}}{\\|\\mathbf{u}\\|_2 \\, \\|\\mathbf{v}\\|_2} = \\frac{\\sum_{i=1}^{d} u_i v_i}{\\sqrt{\\sum_{i=1}^{d} u_i^2} \\, \\sqrt{\\sum_{i=1}^{d} v_i^2}}',
          explanation:
            'A fórmula mede o cosseno do ângulo $\\theta$ entre dois vetores no espaço $d$-dimensional. O numerador mede o alinhamento bruto (produto escalar) e o denominador remove a influência do comprimento de cada vetor, deixando apenas a comparação pura de direção.',
          symbolGlossary: [
            {
              symbol: '\\mathbf{u}, \\mathbf{v}',
              meaning: 'Dois vetores de características ou embeddings em $\\mathbb{R}^d$',
              intuition:
                'Por exemplo, o vetor da pergunta do usuário e o vetor de um parágrafo de documento.',
            },
            {
              symbol: '\\mathbf{u} \\cdot \\mathbf{v}',
              meaning: 'Produto escalar entre $\\mathbf{u}$ e $\\mathbf{v}$',
              intuition:
                'Soma das multiplicações coordenada a coordenada; cresce quando ambos têm valores altos nas mesmas dimensões.',
            },
            {
              symbol: '\\|\\mathbf{u}\\|_2',
              meaning: 'Norma Euclidiana ($L_2$) do vetor $\\mathbf{u}$',
              intuition:
                'O comprimento físico da seta $\\mathbf{u}$ partindo da origem até a ponta.',
            },
            {
              symbol: 'd',
              meaning: 'Dimensionalidade do espaço vetorial',
              intuition:
                'Quantos números formam cada vetor (ex.: $d = 3$ num exemplo didático ou $d = 1536$ num modelo de embeddings).',
            },
            {
              symbol: '\\cos\\theta',
              meaning: 'Cosseno do ângulo $\\theta$ formado entre as duas setas',
              intuition:
                'Vale $1$ para $0^\\circ$ (mesma direção), $0$ para $90^\\circ$ (ortogonais) e $-1$ para $180^\\circ$ (opostos).',
            },
          ],
          workedExample: {
            title: 'Recomendando Filmes por Perfil de Usuário',
            steps: [
              'Considere um vetor de filmes assistidos por gênero `[Ação, Comédia, Drama]`. **Ana** assistiu $\\mathbf{u} = [3, 4, 0]$. **Bruno** tem o mesmíssimo gosto, mas assistiu o dobro: $\\mathbf{v} = [6, 8, 0]$. **Carla** só assiste drama: $\\mathbf{w} = [0, 0, 5]$.',
              'Calculamos o produto escalar entre Ana e Bruno: $\\mathbf{u} \\cdot \\mathbf{v} = (3)(6) + (4)(8) + (0)(0) = 18 + 32 + 0 = 50$.',
              'Calculamos as normas $L_2$: $\\|\\mathbf{u}\\|_2 = \\sqrt{3^2 + 4^2 + 0^2} = \\sqrt{25} = 5$ e $\\|\\mathbf{v}\\|_2 = \\sqrt{6^2 + 8^2 + 0^2} = \\sqrt{100} = 10$.',
              'Similaridade de cosseno entre Ana e Bruno: $\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{v}) = \\frac{50}{5 \\times 10} = \\frac{50}{50} = 1.00$ (100% de alinhamento, ângulo $0^\\circ$!).',
              'Agora comparamos Ana e Carla: $\\mathbf{u} \\cdot \\mathbf{w} = (3)(0) + (4)(0) + (0)(5) = 0$, com $\\|\\mathbf{w}\\|_2 = 5$. Logo $\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{w}) = \\frac{0}{5 \\times 5} = 0.00$ (gostos totalmente ortogonais).',
            ],
            conclusion:
              'Mesmo Bruno tendo o dobro do volume de filmes assistidos (distância Euclidiana $5$), a similaridade de cosseno detecta instantaneamente que o gosto proporcional de Ana e Bruno é idêntico ($1.00$).',
          },
        },
        codeExample: {
          title: 'Mini Buscador Semântico Vetorial em NumPy',
          language: 'python',
          description:
            'Representamos 4 documentos e uma consulta como embeddings 4D (eixos: Esporte, Culinária, Tecnologia, Entretenimento) e ranqueamos os mais relevantes por similaridade de cosseno.',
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
            myth: 'Similaridade de cosseno igual a 0 significa que os dois itens são opostos.',
            reality:
              'Zero significa **ortogonal** (sem relação linear, ângulo de $90^\\circ$). Opostos têm similaridade de cosseno igual a **$-1$** (ângulo de $180^\\circ$).',
          },
          {
            myth: 'Distância Euclidiana e Similaridade de Cosseno sempre retornam o mesmo ranking.',
            reality:
              'Elas só geram exatamente o mesmo ranking quando todos os vetores têm a **mesma norma** (por exemplo, todos normalizados com comprimento $1$). Se os comprimentos variam, os rankings podem divergir drasticamente.',
          },
          {
            myth: 'Quanto mais dimensões colocarmos em um vetor, mais fácil fica encontrar vizinhos próximos.',
            reality:
              'Em espaços de altíssima dimensão com ruído surge a **Maldição da Dimensionalidade**: o volume do espaço explode exponencialmente e quase todos os pontos aleatórios tendem a ficar quase ortogonais entre si. Por isso embeddings aprendidos concentram a informação em subespaços estruturados.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Se multiplicarmos todas as coordenadas do vetor $\\mathbf{u}$ por $5$ (formando $5\\mathbf{u}$), o que acontece com o produto escalar e com a similaridade de cosseno em relação a um vetor fixo $\\mathbf{v}$?',
            options: [
              'Ambos ficam multiplicados por $5$.',
              'O produto escalar fica $5\\times$ maior, enquanto a similaridade de cosseno permanece exatamente igual.',
              'Ambos permanecem inalterados.',
              'A similaridade de cosseno diminui pela metade.',
            ],
            correctIndex: 1,
            explanation:
              'Multiplicar $\\mathbf{u}$ por $5$ estica o comprimento da flecha sem mudar sua direção: o produto escalar escala linearmente ($5\\times$), mas a norma no denominador também cresce $5\\times$, cancelando o fator na similaridade de cosseno.',
          },
          {
            question:
              'Dois vetores de embeddings possuem $\\mathbf{u} \\cdot \\mathbf{v} = -12$. O que podemos afirmar com certeza sobre o ângulo $\\theta$ entre eles?',
            options: [
              'O ângulo é exatamente $90^\\circ$.',
              'O ângulo é agudo (menor que $90^\\circ$).',
              'O ângulo é obtuso (maior que $90^\\circ$), indicando que apontam em sentidos contrários.',
              'Um dos vetores é necessariamente o vetor nulo.',
            ],
            correctIndex: 2,
            explanation:
              'Como $\\|\\mathbf{u}\\|_2$ e $\\|\\mathbf{v}\\|_2$ são sempre não negativos, um produto escalar negativo só ocorre quando $\\cos\\theta < 0$, ou seja, $90^\\circ < \\theta \\le 180^\\circ$.',
          },
          {
            question:
              'Em qual condição calcular apenas o produto escalar $\\mathbf{u} \\cdot \\mathbf{v}$ devolve exatamente o mesmo número que a similaridade de cosseno?',
            options: [
              'Quando todas as coordenadas são números inteiros positivos.',
              'Quando os vetores têm dimensão $d = 2$.',
              'Quando ambos os vetores foram normalizados para norma $L_2$ igual a $1$ ($\\|\\mathbf{u}\\|_2 = \\|\\mathbf{v}\\|_2 = 1$).',
              'Nunca — são sempre fórmulas numericamente diferentes.',
            ],
            correctIndex: 2,
            explanation:
              'Se $\\|\\mathbf{u}\\|_2 = 1$ e $\\|\\mathbf{v}\\|_2 = 1$, o denominador $\\|\\mathbf{u}\\|_2 \\|\\mathbf{v}\\|_2$ vale $1$, fazendo $\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{v}) = \\mathbf{u} \\cdot \\mathbf{v}$.',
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
        title:
          'Matrizes, Tensores e Transformações Lineares (Como a IA "Enxerga" Dados)',
        tagline:
          'Por que toda camada neural é uma máquina de girar, esticar e projetar espaços — e como GPUs fazem bilhões dessas contas de uma vez.',
        durationMin: 40,
        intuition: {
          hook: 'Já parou para pensar por que placas de vídeo (GPUs), criadas originalmente para renderizar dragões e explosões em videogames 3D, viraram o recurso mais valioso do planeta para treinar inteligências artificiais?',
          analogyTitle: 'A Lente Geométrica e a Pilha de Fotografias',
          analogyBody:
            'Não pense em uma **matriz** apenas como uma tabela estática do Excel: pense nela como uma **lente geométrica programável**. Quando um vetor entra na matriz, ela pode girá-lo, esticá-lo, incliná-lo ou projetá-lo em um espaço totalmente novo — é assim que uma camada neural reorganiza dados bagunçados até que fiquem fáceis de separar! Já um **tensor** é simplesmente uma pilha organizada de tabelas: 1 número é um pixel cinza (0D), uma fila é um vetor (1D), uma foto preto e branco é uma matriz (2D), uma foto colorida RGB são 3 matrizes empilhadas (3D) e um pacote de 32 fotos coloridas processado junto na GPU é um tensor 4D!',
          keyTakeaways: [
            'Tensores generalizam escalares (0D), vetores (1D) e matrizes (2D) para qualquer número de eixos — e dominar o `shape` evita a maioria dos bugs em Deep Learning.',
            'Multiplicar uma matriz por um vetor ($W\\mathbf{x}$) aplica uma **transformação linear** no espaço (e executa vários produtos escalares em paralelo).',
            'Regra de ouro das dimensões: $(m \\times p) \\cdot (p \\times n) \\to (m \\times n)$ — as dimensões internas precisam casar, e a ordem importa ($AB \\neq BA$).',
            'Em GPUs, processar um lote (*batch*) de exemplos como uma única multiplicação matricial (`X @ W`) é ordens de grandeza mais rápido que laços `for` em Python.',
          ],
        },
        sections: [
          {
            title: 'Do Escalar ao Tensor 4D: A Anatomia dos Dados em IA',
            body: `Quando você abre um framework moderno (NumPy, PyTorch ou JAX), tudo trafega dentro de uma única estrutura de dados: o **Tensor** (um array multidimensional de números). O número de eixos de um tensor é chamado de *rank* (ou ordem), e o tamanho de cada eixo é o seu \`shape\`:

- **Escalar (0D):** um número isolado, como a função de perda \`loss = 0.42\`. Shape: \`()\`.
- **Vetor (1D):** uma lista de números, como um embedding de palavra. Shape: \`(768,)\`.
- **Matriz (2D):** uma grade de linhas e colunas, como uma tabela de $1000$ clientes com $12$ atributos — shape \`(1000, 12)\` — ou os pesos de uma camada neural.
- **Tensor 3D:** uma pilha de matrizes! Em LLMs, um lote de frases tem shape \`(batch_size, seq_len, d_model)\` — por exemplo, \`(16, 512, 4096)\` significa 16 textos, cada um com 512 tokens, cada token sendo um vetor de 4.096 dimensões.
- **Tensor 4D:** o padrão de Visão Computacional! Um lote de imagens coloridas tem shape \`(Batch, Canais, Altura, Largura)\`, como \`(32, 3, 224, 224)\` (32 fotos RGB de $224 \\times 224$ pixels).

Cada operação de uma rede neural simplesmente transforma tensores de um \`shape\` para outro até chegar à resposta final.`,
            callout: {
              type: 'tip',
              title: 'Hábito de Engenheiro Sênior: Anote os Shapes!',
              content:
                'Quase 80% dos erros iniciais em PyTorch e NumPy são incompatibilidades de dimensões (`ValueError: shapes (32,128) and (64,10) not aligned`). Crie desde já o hábito de comentar o shape esperado nas linhas críticas, como `# X: (B, 128), W: (128, 64) -> Y: (B, 64)`.',
            },
          },
          {
            title: 'Multiplicação Matricial como Transformação Linear e Camada Neural',
            body: `Existem duas maneiras igualmente poderosas de enxergar o produto de uma matriz $W \\in \\mathbb{R}^{m \\times d}$ por um vetor $\\mathbf{x} \\in \\mathbb{R}^d$:

1. **Visão de Detectores de Padrões (por linhas):** cada linha de $W$ é um neurônio com seus próprios pesos. Calcular $W\\mathbf{x}$ faz o **produto escalar** de $\\mathbf{x}$ com todas as $m$ linhas ao mesmo tempo! Se $W$ tem 64 linhas, uma única multiplicação matricial avalia 64 neurônios em paralelo.
2. **Visão Geométrica (por colunas):** multiplicar por $W$ move, gira, estica ou achata o espaço inteiro mantendo as linhas retas e a origem fixa (por isso o nome *transformação linear*). Por exemplo, a matriz
$$R_{90^\\circ} = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$$
gira qualquer vetor 2D exatamente $90^\\circ$ no sentido anti-horário!

Quando multiplicamos duas matrizes $A \\in \\mathbb{R}^{m \\times p}$ e $B \\in \\mathbb{R}^{p \\times n}$, estamos **compondo transformações** (aplicar $B$ e depois $A$). Duas regras são inegociáveis:
- **Encaixe dos miolos:** o número de colunas da primeira ($p$) deve igualar o número de linhas da segunda ($p$), gerando resultado $m \\times n$.
- **Não comutatividade:** em geral, $AB \\neq BA$! Girar um objeto e depois esticar na horizontal dá um resultado completamente diferente de esticar primeiro e girar depois.`,
            callout: {
              type: 'math',
              title: 'A Equação Real de uma Camada Densa (nn.Linear)',
              content:
                'Quando passamos um lote $X$ de $B$ exemplos (shape $B \\times d_{\\text{in}}$) por uma camada linear com matriz de pesos $W$ (shape $d_{\\text{in}} \\times d_{\\text{out}}$) e vetor de viés $\\mathbf{b}$ (shape $d_{\\text{out}}$), a conta inteira é simplesmente $Y = XW + \\mathbf{b}$. Uma única linha de álgebra processa o lote todo de uma vez!',
            },
          },
          {
            title: 'Vetorização, Transposição, Broadcasting e o Poder das GPUs',
            body: `Por que escrevemos \`X @ W + b\` em vez de usar três laços \`for\` aninhados em Python?

- **Vetorização & GEMM:** o operador \`@\` chama bibliotecas altamente otimizadas em C/CUDA (*GEMM — General Matrix Multiplication*). Enquanto uma CPU executa poucas operações sequenciais complexas, uma GPU moderna possui milhares de núcleos especializados (*Tensor Cores*) projetados para multiplicar blocos de matrizes em paralelo com eficiência absurda.
- **Transposição ($A^\\top$):** vira linhas em colunas e colunas em linhas. Se $A$ tem shape $(2, 3)$, então $A^\\top$ tem shape $(3, 2)$. Usamos \`.T\` o tempo todo para alinhar dimensões antes de multiplicar matrizes (como em $Q K^\\top$ na atenção dos Transformers).
- **Matriz Identidade ($I$):** uma matriz quadrada com $1$ na diagonal principal e $0$ no resto. Ela é o "número $1$" das matrizes: $AI = IA = A$ (não altera o espaço).
- **Broadcasting:** na equação \`Y = X @ W + b\`, \`X @ W\` tem shape \`(32, 64)\` e o viés \`b\` tem shape \`(64,)\`. Em vez de copiar \`b\` 32 vezes na memória, o NumPy/PyTorch estica virtualmente \`b\` para somá-lo a cada uma das 32 linhas automaticamente!`,
            callout: {
              type: 'fun',
              title: 'Do Videogame ao ChatGPT: A Mesma Matemática',
              content:
                'Para movimentar a câmera de um jogo 3D a 120 quadros por segundo, a GPU precisa multiplicar milhões de vértices 3D por matrizes de rotação e projeção $4 \\times 4$. Quando pesquisadores de IA perceberam que treinar redes neurais também era quase 100% multiplicação de matrizes gigantes (como $8192 \\times 8192$), as placas de videogame viraram o motor da revolução da IA!',
            },
          },
        ],
        mathDeepDive: {
          title: 'Multiplicação Matricial (Produto de Matrizes / GEMM)',
          formulaLatex:
            '(A B)_{ij} = \\sum_{k=1}^{p} A_{ik} B_{kj}, \\quad \\text{com } A \\in \\mathbb{R}^{m \\times p}, \\; B \\in \\mathbb{R}^{p \\times n}',
          explanation:
            'Cada elemento na linha $i$ e coluna $j$ da matriz resultante $AB$ é exatamente o **produto escalar** entre a linha $i$ da matriz $A$ e a coluna $j$ da matriz $B$. O resultado final terá $m$ linhas (herdadas de $A$) e $n$ colunas (herdadas de $B$).',
          symbolGlossary: [
            {
              symbol: '(AB)_{ij}',
              meaning: 'Elemento na linha $i$ e coluna $j$ da matriz produto',
              intuition:
                'Em uma camada neural $XW$, representa a ativação do exemplo $i$ no neurônio $j$.',
            },
            {
              symbol: 'A_{ik}',
              meaning: 'Elemento na linha $i$ e coluna $k$ da matriz $A$',
              intuition:
                'Percorre horizontalmente a $i$-ésima linha de $A$.',
            },
            {
              symbol: 'B_{kj}',
              meaning: 'Elemento na linha $k$ e coluna $j$ da matriz $B$',
              intuition:
                'Percorre verticalmente a $j$-ésima coluna de $B$.',
            },
            {
              symbol: 'p',
              meaning: 'Dimensão interna compartilhada (colunas de $A$ = linhas de $B$)',
              intuition:
                'A dimensão "ponte" que é somada e desaparece após o produto escalar.',
            },
            {
              symbol: '\\mathbb{R}^{m \\times p}',
              meaning: 'Conjunto de todas as matrizes reais com $m$ linhas e $p$ colunas',
              intuition:
                'A notação matemática formal para o `shape` de uma matriz 2D.',
            },
          ],
          workedExample: {
            title: 'Uma Camada Neural Linear Processando um Lote de 2 Exemplos',
            steps: [
              'Temos um lote $X$ com 2 exemplos e 3 features ($2 \\times 3$), uma matriz de pesos $W$ para 2 neurônios ($3 \\times 2$) e um viés $\\mathbf{b} = [1, -2]$:',
              '$X = \\begin{bmatrix} 1 & 2 & 0 \\\\ 3 & 0 & 1 \\end{bmatrix}, \\quad W = \\begin{bmatrix} 2 & -1 \\\\ 0 & 3 \\\\ 4 & 1 \\end{bmatrix}$. Como $(2 \\times 3) \\cdot (3 \\times 2) \\to (2 \\times 2)$, os miolos batem!',
              'Calculamos a **Linha 1** de $XW$ (exemplo 1 nos dois neurônios): Coluna 1 = $(1)(2) + (2)(0) + (0)(4) = 2$; Coluna 2 = $(1)(-1) + (2)(3) + (0)(1) = 5$.',
              'Calculamos a **Linha 2** de $XW$ (exemplo 2 nos dois neurônios): Coluna 1 = $(3)(2) + (0)(0) + (1)(4) = 10$; Coluna 2 = $(3)(-1) + (0)(3) + (1)(1) = -2$.',
              'Temos $XW = \\begin{bmatrix} 2 & 5 \\\\ 10 & -2 \\end{bmatrix}$. Somando o viés $\\mathbf{b} = [1, -2]$ a cada linha (broadcasting), obtemos $Y = \\begin{bmatrix} 2+1 & 5-2 \\\\ 10+1 & -2-2 \\end{bmatrix} = \\begin{bmatrix} 3 & 3 \\\\ 11 & -4 \\end{bmatrix}$.',
            ],
            conclusion:
              'Com apenas uma multiplicação matricial e uma soma com broadcasting, projetamos simultaneamente 2 exemplos de um espaço 3D para um novo espaço de representações 2D.',
          },
        },
        codeExample: {
          title: 'Camada Linear em Lote, Broadcasting e Rotação 2D em NumPy',
          language: 'python',
          description:
            'Validamos exatamente a conta manual do exemplo resolvido com o operador `@` e mostramos como uma matriz $2 \\times 2$ gira fisicamente um vetor em $90^\\circ$.',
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
            myth: 'Em NumPy/PyTorch, `A * B` faz multiplicação de matrizes igual a `A @ B`.',
            reality:
              'Armadilha clássica! `A * B` faz multiplicação **elemento a elemento** (produto de Hadamard), exigindo o mesmo shape (ou broadcasting). Multiplicação matricial real usa **`A @ B`** (ou `np.matmul(A, B)`).',
          },
          {
            myth: 'Assim como na aritmética comum ($3 \\times 5 = 5 \\times 3$), a ordem das matrizes não altera o produto.',
            reality:
              'Multiplicação matricial **não é comutativa**: na maioria dos casos $AB \\neq BA$, e muitas vezes inverter a ordem nem sequer tem dimensões compatíveis para multiplicar!',
          },
          {
            myth: 'Se eu empilhar 10 camadas lineares seguidas ($W_{10} \\cdots W_2 W_1 \\mathbf{x}$), crio uma rede neural profunda muito mais inteligente.',
            reality:
              'Sem uma função de ativação **não linear** (como ReLU ou GELU) entre as camadas, multiplicar 10 matrizes equivale a uma única matriz $W_{\\text{total}} = W_{10} \\cdots W_1$! Toda a profundidade colapsa em uma única transformação linear.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Um lote $X$ com shape `(32, 128)` passa por uma matriz de pesos $W$ com shape `(128, 64)`. Qual será o shape da saída `X @ W`?',
            options: [
              '(128, 128)',
              '(32, 64)',
              '(64, 32)',
              'Erro de dimensão incompatível.',
            ],
            correctIndex: 1,
            explanation:
              'Na multiplicação $(m \\times p) \\cdot (p \\times n)$, o miolo $p = 128$ casa e some, sobrando as pontas $(32, 64)$: 32 exemplos projetados em 64 novas features.',
          },
          {
            question:
              'Qual a diferença entre `A * B` e `A @ B` para duas matrizes $2 \\times 2$ no NumPy?',
            options: [
              'Nenhuma, são apenas apelidos diferentes para a mesma operação.',
              '`A * B` multiplica elemento a elemento na mesma posição; `A @ B` executa a multiplicação matricial (produtos escalares linha $\\times$ coluna).',
              '`A * B` roda na GPU e `A @ B` roda apenas na CPU.',
              '`A @ B` só funciona para vetores 1D.',
            ],
            correctIndex: 1,
            explanation:
              'O operador `*` aplica o produto de Hadamard (posição por posição), enquanto `@` realiza o produto matricial padrão da álgebra linear.',
          },
          {
            question:
              'Se uma imagem colorida RGB tem altura $224$ e largura $224$, qual tensor representa um lote (*batch*) de $16$ dessas imagens no formato padrão do PyTorch `(B, C, H, W)`?',
            options: [
              'Um vetor 1D de shape `(16,)`',
              'Uma matriz 2D de shape `(224, 224)`',
              'Um tensor 3D de shape `(16, 224, 224)`',
              'Um tensor 4D de shape `(16, 3, 224, 224)`',
            ],
            correctIndex: 3,
            explanation:
              'São 4 eixos: 16 imagens no lote (`B=16`), 3 canais de cor RGB (`C=3`), 224 linhas de altura (`H=224`) e 224 colunas de largura (`W=224`).',
          },
        ],
      },
    ],
  },

  // ============================================================================
  // SEMANA 2: Cálculo, Probabilidade & Teoria da Informação
  // ============================================================================
  {
    id: 2,
    slug: 'calculo-probabilidade-informacao',
    phase: 'Fundações',
    title: 'Cálculo, Probabilidade & Teoria da Informação',
    subtitle:
      'A bússola matemática do aprendizado (gradientes e regra da cadeia) e a linguagem da incerteza que fundamenta funções de perda e LLMs.',
    estimatedHours: '7–9 horas',
    difficulty: 'Iniciante',
    accent: 'cyan',
    mathPrereq:
      'Semana 1 (vetores, produto escalar, matrizes e noção básica de função).',
    learningGoals: [
      'Interpretar derivadas, derivadas parciais e gradientes como a direção de maior crescimento ou redução da função de erro.',
      'Aplicar a Regra da Cadeia manualmente e compreender por que ela é exatamente o motor do algoritmo de Backpropagation.',
      'Atualizar crenças com o Teorema de Bayes, reconhecer distribuições-chave (Bernoulli, Categórica, Gaussiana) e derivar perdas via Máxima Verossimilhança (MLE).',
      'Dominar Entropia, Cross-Entropy e Divergência KL — as métricas que treinam classificadores, modelos de linguagem e sistemas de alinhamento (RLHF).',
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
        title:
          'Derivadas, Gradientes e a Regra da Cadeia (A Bússola do Aprendizado)',
        tagline:
          'Como uma rede com bilhões de pesos descobre, em milissegundos, para qual lado girar cada botão para diminuir o erro.',
        durationMin: 45,
        intuition: {
          hook: 'Imagine estar perdido no alto de uma montanha coberta por uma neblina tão fechada que você só enxerga um metro ao redor dos pés. Como você encontra o caminho até o vale mais baixo onde está o acampamento?',
          analogyTitle: 'O Montanhista no Nevoeiro',
          analogyBody:
            'Mesmo sem ver o mapa inteiro da montanha, você sente a inclinação do terreno sob a sola da bota! Se o chão sobe para o norte, você dá um passo para o sul. A **derivada** é exatamente essa inclinação em uma trilha de uma dimensão; o **gradiente** ($\\nabla L$) é uma bússola mágica em terrenos de milhões de dimensões que sempre aponta para a **subida mais íngreme** — então, para descer o erro o mais rápido possível, basta caminhar sempre no sentido oposto: **$-\\nabla L$**!',
          keyTakeaways: [
            'A derivada $f\'(x)$ mede a sensibilidade instantânea: "se eu mexer $x$ um tiquinho, quanto a saída $f(x)$ varia?".',
            'O vetor **gradiente** $\\nabla_{\\theta} L$ reúne todas as derivadas parciais e aponta para onde a perda *aumenta* mais rápido — por isso atualizamos pesos subtraindo $\\eta \\nabla_{\\theta} L$.',
            'A **Regra da Cadeia** multiplica sensibilidades locais em cascata através de camadas compostas — e é literalmente o que o Backpropagation faz no PyTorch e no JAX.',
            'A taxa de aprendizado (*learning rate* $\\eta$) controla o tamanho do passo: pequena demais trava no meio do caminho; grande demais faz o treino explodir.',
          ],
        },
        sections: [
          {
            title: 'O Que é uma Derivada? Sensibilidade Instantânea Sem Mistério',
            body: `Esqueça listas infinitas de fórmulas decoradas para provas. Em Inteligência Artificial, você só precisa internalizar uma única ideia cristalina sobre a derivada: **ela é o multiplicador de sensibilidade**.

Se a função de perda vale $L(w)$ e sua derivada em certo ponto é $\\frac{dL}{dw} = +4$, isso quer dizer que se você aumentar $w$ em um passo minúsculo de $+0.01$, o erro $L$ vai subir aproximadamente $4 \\times 0.01 = +0.04$. Formalmente, medimos essa taxa de variação num empurrãozinho $h \\to 0$:

$$f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$$

Geometricamente, $f'(x)$ é a **inclinação da reta tangente** à curva no ponto $x$:
- **$f'(x) > 0$:** a curva está subindo (para descer, diminua $x$).
- **$f'(x) < 0$:** a curva está descendo (para descer, aumente $x$).
- **$f'(x) = 0$:** o chão ficou plano! Pode ser o fundo de um vale (**mínimo**), o topo de um morro (**máximo**) ou um **ponto de sela** (plano num eixo, mas descendo em outro).

Apenas três regras básicas resolvem quase todo o cálculo elementar da IA: potência $\\frac{d}{dx}(x^n) = n x^{n-1}$, exponencial $\\frac{d}{dx}(e^x) = e^x$ e logaritmo natural $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$.`,
            callout: {
              type: 'tip',
              title: 'O Truque do "Empurrãozinho" (Diferenças Finitas)',
              content:
                'Sempre que você derivar uma fórmula à mão e ficar em dúvida se errou um sinal, dá para checar numericamente em 1 linha de código: calcule $(L(w + \\epsilon) - L(w - \\epsilon)) / (2\\epsilon)$ com $\\epsilon = 10^{-5}$. Essa técnica se chama *Gradient Checking* e salva pesquisadores de bugs silenciosos há décadas!',
            },
          },
          {
            title: 'Derivadas Parciais e o Vetor Gradiente ($\\nabla L$)',
            body: `Uma rede neural real não tem apenas um peso $w$ — ela tem milhões ou bilhões de parâmetros $\\theta = (w_1, w_2, \\dots, w_n)$. Como descobrir a parcela de culpa de **cada** peso no erro final?

Usamos a **derivada parcial** $\\frac{\\partial L}{\\partial w_i}$: congelamos mentalmente todos os outros pesos como se fossem números fixos e perguntamos apenas *"se eu mexer só no botão $w_i$, quanto o erro $L$ muda?"*.

Quando empilhamos todas as derivadas parciais em um único vetor do mesmo tamanho que $\\theta$, nasce o **Gradiente**:

$$\\nabla_{\\theta} L = \\begin{bmatrix} \\frac{\\partial L}{\\partial w_1}, & \\frac{\\partial L}{\\partial w_2}, & \\dots, & \\frac{\\partial L}{\\partial w_n} \\end{bmatrix}^\\top$$

Um teorema maravilhoso do cálculo multivariado garante que $\\nabla_{\\theta} L$ aponta sempre na direção de **crescimento mais rápido** de $L$. Logo, seu oposto $-\\nabla_{\\theta} L$ aponta na direção de **queda mais rápida**! É daí que vem a equação mais famosa de toda a otimização em IA — o **Gradiente Descendente**:

$$\\theta_{\\text{novo}} = \\theta_{\\text{atual}} - \\eta \\, \\nabla_{\\theta} L(\\theta_{\\text{atual}})$$

Onde $\\eta$ (*eta*) é a **taxa de aprendizado** (*learning rate*), definindo o tamanho do passo que damos ladeira abaixo.`,
            callout: {
              type: 'math',
              title: 'Por Que Subtraímos o Gradiente?',
              content:
                'Confira os sinais! Se $\\frac{\\partial L}{\\partial w} > 0$, aumentar $w$ piora o erro; logo $w - \\eta(+)$ **diminui** $w$. Se $\\frac{\\partial L}{\\partial w} < 0$, aumentar $w$ reduz o erro; logo $w - \\eta(-)$ vira soma e **aumenta** $w$. O sinal negativo corrige automaticamente ambos os casos!',
            },
          },
          {
            title: 'A Regra da Cadeia: O Motor Secreto do Backpropagation',
            body: `Em uma rede neural profunda, o peso $w$ da primeira camada não toca diretamente na função de erro $L$: sua saída passa pela camada 2, pela camada 3, pela ativação, até finalmente virar a previsão $\\hat{y}$ e gerar a perda $L(\\hat{y})$. Temos funções encaixadas dentro de funções!

Como saber o impacto de mexer no primeiro botão lá no começo da rede? Pense em **três engrenagens conectadas**: se girar a engrenagem $A$ faz a engrenagem $B$ girar $2\\times$ mais rápido ($\\frac{\\partial B}{\\partial A} = 2$), e girar $B$ faz a engrenagem $C$ girar $3\\times$ mais rápido ($\\frac{\\partial C}{\\partial B} = 3$), então girar $A$ faz $C$ girar $3 \\times 2 = 6\\times$ mais rápido!

Essa multiplicação de sensibilidades locais é a **Regra da Cadeia**. Frameworks como PyTorch e JAX constroem automaticamente um *grafo computacional* das operações:
- **Passe para frente (Forward Pass):** calcula a saída e o erro $L$ da entrada até o fim.
- **Passe para trás (Backward Pass / Backpropagation):** começa em $\\frac{\\partial L}{\\partial L} = 1$ e caminha de trás para frente multiplicando as derivadas locais de cada operação até encontrar $\\frac{\\partial L}{\\partial w}$ para todos os pesos em uma única passagem eficiente!`,
            callout: {
              type: 'warning',
              title: 'Gradientes que Desaparecem ou Explodem',
              content:
                'Como o Backpropagation multiplica dezenas de derivadas locais em cadeia, se cada camada tiver derivada média $0.2$, após 20 camadas o sinal vira $0.2^{20} \\approx 10^{-14}$ (**Vanishing Gradient** — as primeiras camadas param de aprender!). Se for $2.0$, vira $2^{20} > 1.000.000$ (**Exploding Gradient** — gera `NaN`). Arquiteturas modernas vencem isso com conexões residuais (ResNet/Transformers) e normalização.',
            },
          },
        ],
        mathDeepDive: {
          title: 'A Regra da Cadeia Aplicada a um Neurônio (Mini-Backpropagation)',
          formulaLatex:
            '\\frac{\\partial L}{\\partial w} = \\frac{\\partial L}{\\partial \\hat{y}} \\cdot \\frac{\\partial \\hat{y}}{\\partial z} \\cdot \\frac{\\partial z}{\\partial w}',
          explanation:
            'Para descobrir o quanto mudar o peso $w$ afeta o erro final $L$, multiplicamos três sensibilidades locais simples: como o erro reage à previsão ($\\frac{\\partial L}{\\partial \\hat{y}}$), como a previsão reage à pontuação linear ($\\frac{\\partial \\hat{y}}{\\partial z}$) e como essa pontuação reage ao peso ($\\frac{\\partial z}{\\partial w}$).',
          symbolGlossary: [
            {
              symbol: '\\frac{\\partial L}{\\partial w}',
              meaning: 'Gradiente final da perda $L$ em relação ao peso $w$',
              intuition:
                'Responde à pergunta decisiva: "se eu aumentar $w$, o erro sobe ou desce, e com que intensidade?"',
            },
            {
              symbol: '\\frac{\\partial L}{\\partial \\hat{y}}',
              meaning: 'Sensibilidade do erro em relação à previsão $\\hat{y}$',
              intuition:
                'Mede a "força da bronca" vinda diretamente da função de perda.',
            },
            {
              symbol: '\\frac{\\partial \\hat{y}}{\\partial z}',
              meaning: 'Derivada da função de ativação (como sigmoide ou ReLU)',
              intuition:
                'Funciona como uma válvula que deixa o sinal de erro passar forte ou atenuado para trás.',
            },
            {
              symbol: '\\frac{\\partial z}{\\partial w}',
              meaning: 'Sensibilidade da combinação linear $z = wx + b$ ao peso $w$',
              intuition:
                'É simplesmente a própria entrada $x$! Entradas maiores amplificam a atualização do peso.',
            },
            {
              symbol: '\\nabla_{\\theta} L',
              meaning: 'Vetor gradiente reunindo todas as derivadas parciais',
              intuition:
                'A bússola multidimensional que aponta para a subida mais íngreme do erro.',
            },
          ],
          workedExample: {
            title: 'Um Passo Completo de Forward, Regra da Cadeia e Atualização',
            steps: [
              'Considere um neurônio linear simples $\\hat{y} = z = w \\cdot x$ com erro quadrático $L = (\\hat{y} - y)^2$. Dados: entrada $x = 2$, alvo verdadeiro $y = 10$, peso inicial $w = 3$ e taxa $\\eta = 0.1$.',
              '**Forward Pass:** calculamos a previsão $\\hat{y} = 3 \\times 2 = 6$ e o erro $L = (6 - 10)^2 = (-4)^2 = 16$. (Estamos abaixo do alvo $10$!).',
              '**Backward Pass (derivadas locais):** $\\frac{\\partial L}{\\partial \\hat{y}} = 2(\\hat{y} - y) = 2(6 - 10) = -8$; como $\\hat{y} = z$, $\\frac{\\partial \\hat{y}}{\\partial z} = 1$; e $\\frac{\\partial z}{\\partial w} = x = 2$.',
              '**Regra da Cadeia:** multiplicamos os elos: $\\frac{\\partial L}{\\partial w} = (-8) \\cdot (1) \\cdot (2) = -16$. O sinal negativo avisa: *aumente $w$ para o erro cair!*',
              '**Atualização do peso:** $w_{\\text{novo}} = w - \\eta \\frac{\\partial L}{\\partial w} = 3 - (0.1)(-16) = 3 + 1.6 = 4.6$.',
              '**Verificação:** com $w_{\\text{novo}} = 4.6$, a nova previsão é $\\hat{y} = 4.6 \\times 2 = 9.2$ e o erro despenca de $16.00$ para $(9.2 - 10)^2 = 0.64$ em um único passo!',
            ],
            conclusion:
              'A Regra da Cadeia apontou automaticamente a direção e a intensidade certas do ajuste: em apenas um passo o erro caiu 96%, aproximando $w$ do valor perfeito $w^* = 5$.',
          },
        },
        codeExample: {
          title: 'Gradient Checking e Descida pelo Gradiente via Regra da Cadeia',
          language: 'python',
          description:
            'Confirmamos que nossa derivada analítica bate perfeitamente com a derivada numérica (diferenças finitas) e observamos o peso convergir para $w = 5$ em 5 iterações.',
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
            myth: 'O gradiente $\\nabla L$ aponta para o mínimo da função de perda.',
            reality:
              'É exatamente o contrário! O gradiente sempre aponta para a direção de **maior subida** da função. Para minimizar o erro, precisamos ir na direção oposta ($-\\nabla L$).',
          },
          {
            myth: 'Quanto maior a taxa de aprendizado $\\eta$, mais rápido o modelo converge.',
            reality:
              'Se $\\eta$ for grande demais, o algoritmo pula de um lado para o outro do vale (overshooting), fazendo a perda oscilar ou divergir para o infinito (`NaN`). No nosso exemplo acima, se $\\eta = 0.3$, o peso salta para $7.8$ e o erro aumenta!',
          },
          {
            myth: 'Sempre que $\\nabla L = 0$, encontramos o mínimo global perfeito.',
            reality:
              'Gradiente zero ocorre em mínimos globais, mínimos locais, máximos locais e **pontos de sela** (muito comuns em redes profundas de alta dimensão). Por isso otimizadores modernos usam ruído de mini-lotes e momento para escapar de regiões planas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Durante o treinamento, calculamos que $\\frac{\\partial L}{\\partial w} = -12$ para um determinado peso $w$. O que o Gradiente Descendente fará com $w$?',
            options: [
              'Vai diminuir $w$, pois o gradiente é negativo.',
              'Vai aumentar $w$, pois $w_{\\text{novo}} = w - \\eta(-12) = w + 12\\eta$.',
              'Vai zerar $w$ imediatamente.',
              'Não fará nada até o gradiente ficar positivo.',
            ],
            correctIndex: 1,
            explanation:
              'Um gradiente negativo indica que a perda está caindo à medida que $w$ cresce. Ao subtrair um número negativo, o algoritmo soma $+12\\eta$ e aumenta $w$, descendo a ladeira.',
          },
          {
            question:
              'Pela Regra da Cadeia, qual é a derivada de $f(x) = (3x + 1)^2$ em relação a $x$?',
            options: [
              '$2(3x + 1)$',
              '$6(3x + 1)$',
              '$3(3x + 1)^2$',
              '$6x$',
            ],
            correctIndex: 1,
            explanation:
              'Seja $u = 3x + 1$ e $f = u^2$. Pela Regra da Cadeia: $\\frac{df}{dx} = \\frac{df}{du} \\cdot \\frac{du}{dx} = (2u) \\cdot 3 = 6(3x + 1)$.',
          },
          {
            question:
              'Qual é o papel principal do algoritmo de Backpropagation em uma rede neural?',
            options: [
              'Escolher a arquitetura ideal de camadas automaticamente.',
              'Aplicar a Regra da Cadeia de trás para frente no grafo computacional para calcular o gradiente de todos os pesos de forma eficiente.',
              'Limpar dados duplicados do conjunto de treinamento.',
              'Substituir a taxa de aprendizado por um número aleatório.',
            ],
            correctIndex: 1,
            explanation:
              'Backpropagation não é o otimizador em si — é o algoritmo eficiente baseado na Regra da Cadeia que calcula $\\nabla_{\\theta} L$ reutilizando derivadas intermediárias de trás para frente.',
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
        title:
          'Probabilidade, Teorema de Bayes, Distribuições e Máxima Verossimilhança (MLE)',
        tagline:
          'Por que modelos de IA não entregam certezas absolutas, mas apostam probabilidades — e como ajustamos essas apostas usando evidências.',
        durationMin: 45,
        intuition: {
          hook: 'Um teste médico com 99% de acerto deu positivo para uma doença rara que afeta 1 em cada 1.000 pessoas. Qual a chance real de você estar doente? A maioria das pessoas chuta "99%" — mas a resposta verdadeira é cerca de apenas 9%!',
          analogyTitle: 'O Detetive Bayesiano e o Ajuste de Apostas',
          analogyBody:
            'Um bom detetive nunca julga uma pista isolada fora de contexto. Ele parte de uma suspeita inicial (**priori**), observa quão compatível uma nova pista é com cada hipótese (**verossimilhança**) e recalcula sua convicção final (**posteriori**). Toda a IA moderna raciocina assim sob incerteza: em vez de cravar "isto é um gato", um modelo atribui probabilidades. E quando treinamos um modelo via **Máxima Verossimilhança (MLE)**, estamos simplesmente perguntando: *"qual ajuste de parâmetros torna os dados que realmente observamos o cenário mais provável possível?"*',
          keyTakeaways: [
            'Probabilidade condicional $P(A \\mid B)$ mede a chance de $A$ *sabendo que $B$ ocorreu* — e atenção: $P(A \\mid B)$ quase nunca é igual a $P(B \\mid A)$!',
            'O **Teorema de Bayes** combina a raridade inicial (priori) com a força da evidência (verossimilhança), protegendo você contra a falácia da taxa-base.',
            'Três distribuições dominam a IA: **Bernoulli** (classificação binária), **Categórica/Softmax** (LLMs escolhendo o próximo token) e **Gaussiana** (ruído contínuo, difusão e MSE).',
            'Minimizar funções de perda famosas como MSE e Cross-Entropy não é chute arbitrário: ambas derivam diretamente da **Máxima Verossimilhança (MLE)** usando logaritmos!',
          ],
        },
        sections: [
          {
            title: 'Probabilidade Condicional e o Teorema de Bayes: Atualizando Crenças',
            body: `O mundo real é ruidoso e ambíguo — a mesma frase pode ser irônica ou literal, e duas fotos diferentes podem gerar pixels parecidos. Por isso, a linguagem nativa da IA não é a lógica rígida de "Verdadeiro/Falso", mas a **Teoria da Probabilidade**.

Começamos por três blocos essenciais:
- **Probabilidade Marginal $P(A)$:** chance de $A$ acontecer sem saber mais nada.
- **Probabilidade Conjunta $P(A, B)$:** chance de $A$ e $B$ ocorrerem juntos.
- **Probabilidade Condicional $P(A \\mid B)$:** chance de $A$ acontecer *dado que já sabemos que $B$ aconteceu*, definida por $P(A \\mid B) = \\frac{P(A, B)}{P(B)}$.

Como $P(A, B) = P(A \\mid B)P(B) = P(B \\mid A)P(A)$, basta isolar $P(A \\mid B)$ para obter o celebre **Teorema de Bayes**, reescrito em termos de uma **Hipótese ($H$)** e uma **Evidência ($E$)**:

$$P(H \\mid E) = \\frac{P(E \\mid H) \\, P(H)}{P(E)}$$

Leia essa equação como uma frase em português: *a crença atualizada após ver a evidência (**Posteriori**) é proporcional à compatibilidade da evidência com a hipótese (**Verossimilhança**) multiplicada pela sua crença inicial (**Priori**).*`,
            callout: {
              type: 'fun',
              title: 'Por Que o Exame de 99% Engana Até Especialistas?',
              content:
                'Imagine 1.000 pessoas testadas para uma doença que afeta 1 em 1.000. Apenas **1 pessoa** está realmente doente (e quase certamente testará positivo). Entre as **999 pessoas saudáveis**, 1% de falsos positivos gera cerca de **10 alarmes falsos**! Ou seja, dos ~11 resultados positivos totais, só 1 é realmente doente ($1 / 11 \\approx 9\\%$). Ignorar a priori $P(H)$ se chama *Falácia da Taxa-Base*.',
            },
          },
          {
            title: 'As Três Distribuições que Você Vai Encontrar Todo Dia na IA',
            body: `Uma **distribuição de probabilidade** descreve como a massa total de chance ($100\\% = 1$) se espalha entre todos os resultados possíveis. Dois números resumem qualquer distribuição: o **Valor Esperado (média)** $\\mathbb{E}[X]$ (o centro de equilíbrio) e a **Variância** $\\text{Var}(X) = \\mathbb{E}[(X - \\mu)^2]$ (o quanto os valores se espalham em torno da média). Na IA, três distribuições fazem 90% do trabalho pesado:

- **Distribuição de Bernoulli $\\text{Bern}(p)$:** modela uma moeda viciada com apenas dois resultados ($1$ com chance $p$, $0$ com chance $1 - p$). É o modelo probabilístico de toda **classificação binária** (spam ou não spam, fraude ou legítima).
- **Distribuição Categórica:** generaliza a moeda para um dado viciado de $K$ lados, onde $\\sum_{k=1}^K p_k = 1$. Quando um LLM como GPT ou Gemini prevê a próxima palavra entre $100.000$ tokens possíveis, sua camada final aplica a função **Softmax** para gerar exatamente uma distribuição Categórica sobre o vocabulário inteiro!
- **Distribuição Gaussiana (Normal) $\\mathcal{N}(\\mu, \\sigma^2)$:** a famosa curva em sino definida pela média $\\mu$ e variância $\\sigma^2$:
$$p(x) = \\frac{1}{\\sqrt{2\\pi\\sigma^2}} \\exp\\!\\left(-\\frac{(x - \\mu)^2}{2\\sigma^2}\\right)$$
Ela aparece na inicialização de pesos de redes neurais, no ruído progressivo de modelos de **Difusão** (geradores de imagem e vídeo) e na modelagem de erros contínuos em regressão.`,
            callout: {
              type: 'tip',
              title: 'Softmax: A Ponte de Pontuações Brutas para Probabilidades',
              content:
                'Redes neurais produzem pontuações brutas (*logits*) que podem ser negativas ou maiores que 1, como `[2.0, 1.0, -1.0]`. A função Softmax $\\text{softmax}(z_i) = \\frac{e^{z_i}}{\\sum_j e^{z_j}}$ exponencia cada valor (tornando tudo positivo) e divide pela soma, entregando uma distribuição Categórica válida que soma exatamente $1.0$.',
            },
          },
          {
            title: 'Máxima Verossimilhança (MLE): A Origem Secreta das Funções de Perda',
            body: `Suponha que você jogou uma moeda suspeita 10 vezes e obteve **7 caras e 3 coroas**. Qual é a melhor estimativa para a probabilidade real $p$ de dar cara? Sua intuição responde instantaneamente: $p = 0.7$! Mas qual princípio matemático prova isso — e generaliza essa intuição para treinar modelos com bilhões de parâmetros?

É a **Estimativa por Máxima Verossimilhança (MLE — Maximum Likelihood Estimation)**. Assumindo amostras independentes e identicamente distribuídas (*i.i.d.*), a probabilidade conjunta de observar o dataset inteiro é o produto das probabilidades individuais:

$$\\mathcal{L}(\\theta) = \\prod_{i=1}^{N} P(x_i \\mid \\theta)$$

Multiplicar $100.000$ probabilidades pequenas (como $0.1^{100000}$) estoura a precisão do computador e vira \`0.0\` (*underflow numérico*). A solução genial é aplicar o **logaritmo** (que cresce na mesma direção, preservando o ponto de máximo) e transformar produtos em somas:

$$\\log \\mathcal{L}(\\theta) = \\sum_{i=1}^{N} \\log P(x_i \\mid \\theta)$$

Como otimizadores costumam *minimizar* perdas, colocamos um sinal de menos na frente — criando a **Negative Log-Likelihood (NLL)**. E aqui vem a revelação unificadora: minimizar NLL assumindo ruído Gaussiano resulta **exatamente** no Erro Quadrático Médio (MSE); minimizar NLL assumindo distribuição Bernoulli ou Categórica resulta **exatamente** na Cross-Entropy!`,
            callout: {
              type: 'math',
              title: 'Por Que o Logaritmo é o Melhor Amigo do Engenheiro de IA?',
              content:
                'Porque $\\log(a \\cdot b) = \\log a + \\log b$! Além de evitar *underflow* numérico de produtos minúsculos, a derivada de uma soma é simplesmente a soma das derivadas — tornando os gradientes de mini-lotes super estáveis e paralelizáveis.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Teorema de Bayes & Máxima Verossimilhança Logarítmica (Log-MLE)',
          formulaLatex:
            'P(H \\mid E) = \\frac{P(E \\mid H)\\,P(H)}{P(E)}, \\qquad \\hat{\\theta}_{\\text{MLE}} = \\arg\\max_{\\theta} \\sum_{i=1}^{N} \\log P(x_i \\mid \\theta)',
          explanation:
            'À esquerda, o Teorema de Bayes mostra como inverter uma probabilidade condicional para atualizar a chance de uma hipótese $H$ após observar a evidência $E$. À direita, a Log-MLE escolhe os parâmetros $\\theta$ que maximizam a soma das log-probabilidades dos $N$ exemplos observados no dataset.',
          symbolGlossary: [
            {
              symbol: 'P(H \\mid E)',
              meaning: 'Probabilidade a posteriori (chance da hipótese dada a evidência)',
              intuition:
                'O que realmente queremos descobrir após coletar um dado ou resultado de exame.',
            },
            {
              symbol: 'P(E \\mid H)',
              meaning: 'Verossimilhança (likelihood) da evidência caso a hipótese seja verdadeira',
              intuition:
                'Mede o quanto a hipótese $H$ "explica bem" a pista $E$ observada.',
            },
            {
              symbol: 'P(H)',
              meaning: 'Probabilidade a priori (prevalência ou crença inicial)',
              intuition:
                'Quão comum é a hipótese $H$ no mundo antes mesmo de olhar para a pista atual.',
            },
            {
              symbol: 'P(E)',
              meaning: 'Evidência total (constante normalizadora)',
              intuition:
                'Chance total de a pista $E$ ocorrer por qualquer motivo: $P(E \\mid H)P(H) + P(E \\mid \\neg H)P(\\neg H)$.',
            },
            {
              symbol: '\\hat{\\theta}_{\\text{MLE}}',
              meaning: 'Estimador de Máxima Verossimilhança dos parâmetros do modelo',
              intuition:
                'O ajuste de botões $\\theta$ que faz os dados reais do treino parecerem o menos "acidentais" possível.',
            },
            {
              symbol: '\\arg\\max_{\\theta}',
              meaning: 'O valor de $\\theta$ que atinge o máximo da expressão',
              intuition:
                'Não queremos apenas saber o valor máximo da curva, queremos saber *qual $\\theta$* chegou lá!',
            },
          ],
          workedExample: {
            title: 'Resolvendo na Ponta do Lápis o Paradoxo do Exame Médico',
            steps: [
              'Dados do problema: a doença rara $D$ atinge 1 em 1.000 pessoas, logo $P(D) = 0.001$ e $P(\\neg D) = 0.999$.',
              'O teste tem sensibilidade de 99% (acerta doentes): $P(+ \\mid D) = 0.99$, e taxa de falso positivo de 1% (erra saudáveis): $P(+ \\mid \\neg D) = 0.01$.',
              'Calculamos a chance total de dar positivo $P(+)$ pela Lei da Probabilidade Total: $P(+) = P(+ \\mid D)P(D) + P(+ \\mid \\neg D)P(\\neg D) = (0.99)(0.001) + (0.01)(0.999) = 0.00099 + 0.00999 = 0.01098$.',
              'Aplicamos o Teorema de Bayes: $P(D \\mid +) = \\frac{P(+ \\mid D)P(D)}{P(+)} = \\frac{0.00099}{0.01098} \\approx 0.09016$.',
              'Convertendo em percentual: a probabilidade real de estar doente após um único exame positivo é de apenas **$9{,}02\\%$**!',
            ],
            conclusion:
              'Apesar de o teste ter 99% de acerto, a raridade extrema da doença ($0{,}1\\%$) faz com que os falsos positivos em pessoas saudáveis sejam $10\\times$ mais numerosos que os positivos verdadeiros. Por isso médicos sempre pedem um segundo exame confirmatório!',
          },
        },
        codeExample: {
          title: 'Teorema de Bayes e Máxima Verossimilhança (MLE) em NumPy',
          language: 'python',
          description:
            'Confirmamos o cálculo de Bayes do exame médico e testamos diferentes valores candidatos de $p$ para descobrir qual maximiza a log-verossimilhança de 7 caras em 10 lançamentos.',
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
            myth: '$P(A \\mid B)$ é a mesma coisa que $P(B \\mid A)$.',
            reality:
              'Erro perigosíssimo conhecido como *Falácia do Promotor*! A probabilidade de dar positivo *dado que você está doente* ($99\\%$) é completamente diferente da probabilidade de estar doente *dado que deu positivo* ($9\\%$).',
          },
          {
            myth: 'Eventos mutuamente exclusivos (disjuntos) são estatisticamente independentes.',
            reality:
              'Na verdade, é quase o oposto! Se dois eventos com probabilidade positiva não podem acontecer juntos (ex.: tirar 1 ou tirar 6 num dado), saber que um aconteceu garante $0\\%$ de chance para o outro — eles são **fortemente dependentes**.',
          },
          {
            myth: 'Na prática, posso maximizar o produto bruto de probabilidades sem precisar de logaritmos.',
            reality:
              'Em float64, multiplicar apenas $1.000$ probabilidades de $0.1$ dá $10^{-1000}$, que o computador arredonda instantaneamente para `0.0` (*underflow*), destruindo o gradiente. Trabalhar no espaço de log-probabilidades é obrigatório em IA.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que maximizamos a soma dos logaritmos $\\sum \\log P(x_i \\mid \\theta)$ em vez do produto $\\prod P(x_i \\mid \\theta)$ na Máxima Verossimilhança?',
            options: [
              'Porque o logaritmo muda o valor ótimo de $\\theta$ para um número menor.',
              'Porque $\\log$ é estritamente crescente (preserva o máximo), transforma produtos em somas mais fáceis de derivar e evita underflow numérico para zero.',
              'Porque probabilidades são sempre números negativos.',
              'Porque GPUs não conseguem multiplicar números reais.',
            ],
            correctIndex: 1,
            explanation:
              'Como $\\log$ é estritamente crescente, o $\\theta$ que maximiza $\\log \\mathcal{L}(\\theta)$ é exatamente o mesmo que maximiza $\\mathcal{L}(\\theta)$, mas somar logaritmos é numericamente estável e algebricamente limpo.',
          },
          {
            question:
              'Qual distribuição de probabilidade modela a saída da camada final (Softmax) de um modelo de linguagem ao escolher o próximo token entre $50.000$ palavras?',
            options: [
              'Distribuição de Bernoulli.',
              'Distribuição Categórica.',
              'Distribuição Uniforme Contínua.',
              'Distribuição Binomial de 2 estados.',
            ],
            correctIndex: 1,
            explanation:
              'A distribuição Categórica atribui uma probabilidade a cada uma de $K$ classes mutuamente exclusivas ($\\sum_{k=1}^K p_k = 1$), exatamente o que o Softmax produz sobre o vocabulário.',
          },
          {
            question:
              'Em um filtro de spam bayesiano, se 80% de todos os e-mails recebidos historicamente são spam ($P(\\text{Spam}) = 0.8$), esse valor $0.8$ representa qual termo do Teorema de Bayes?',
            options: [
              'A probabilidade a posteriori.',
              'A probabilidade a priori $P(H)$.',
              'A variância da Gaussiana.',
              'O erro quadrático médio.',
            ],
            correctIndex: 1,
            explanation:
              'A prevalência histórica antes de ler o conteúdo de um novo e-mail específico é exatamente a probabilidade a priori $P(H)$.',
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
        title:
          'Entropia, Cross-Entropy e Divergência KL (Medindo Surpresa e Erro)',
        tagline:
          'Como Claude Shannon transformou "surpresa" em bits — e por que a mesma equação de 1948 treina todos os LLMs de 2026.',
        durationMin: 45,
        intuition: {
          hook: 'Se eu te contar que "amanhã o Sol vai nascer no leste", você não sente surpresa nenhuma (zero informação nova). Mas se eu disser "caiu neve em Copacabana no Carnaval", seu queixo cai! Como transformar o nível de surpresa em uma fórmula exata que ensina modelos de IA?',
          analogyTitle: 'O Jogo de Adivinhar Cartas em Menos Perguntas de Sim/Não',
          analogyBody:
            'Imagine um baralho de 8 cartas igualmente prováveis e você precisa descobrir a carta secreta usando perguntas de "sim ou não". Cortando o baralho pela metade a cada rodada, você gasta sempre 3 perguntas ($\\log_2 8 = 3$ bits). Agora suponha que a carta Ás apareça 90% das vezes: se você perguntar primeiro "É o Ás?", na maioria das rodadas acerta em 1 pergunta só! **Entropia** é o menor número médio de perguntas possível conhecendo as probabilidades reais; **Cross-Entropy** é quantas perguntas você gasta usando a estratégia de um modelo imperfeito; e **Divergência KL** são exatamente as *perguntas extras desperdiçadas* pela imprecisão do seu modelo!',
          keyTakeaways: [
            'A auto-informação $I(x) = -\\log P(x)$ mede surpresa: eventos certos ($P=1$) têm surpresa $0$; eventos raros têm surpresa gigantesca.',
            '**Entropia $H(P)$** é a surpresa média (incerteza intrínseca) de uma distribuição — máxima quando tudo é igualmente provável e zero quando o resultado é determinístico.',
            '**Cross-Entropy $H(P, Q)$** é a função de perda rainha da classificação e dos LLMs: para rótulos exatos (*one-hot*), simplifica-se para $-\\log Q(\\text{classe certa})$.',
            'Como $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ e $H(P)$ é fixo, minimizar Cross-Entropy é matematicamente equivalente a zerar a **Divergência KL** entre o modelo e a realidade!',
          ],
        },
        sections: [
          {
            title: 'Informação e Entropia de Shannon: A Matemática da Incerteza',
            body: `Em 1948, o engenheiro Claude Shannon fundou a Teoria da Informação com uma definição brilhante de **auto-informação (surpresa)** de observar um evento $x$ com probabilidade $P(x)$:

$$I(x) = -\\log_2 P(x)$$

Verifique como a intuição fecha perfeitamente:
- Se o evento é certo ($P = 1$): $-\\log_2(1) = 0$ bits (nenhuma surpresa).
- Se é uma cara numa moeda justa ($P = 0.5$): $-\\log_2(0.5) = 1$ bit de informação.
- Se é um evento raríssimo ($P = 1/1024$): $-\\log_2(1/1024) = 10$ bits (enorme surpresa!).

A **Entropia de Shannon** $H(P)$ é simplesmente a *média ponderada da surpresa* de todos os eventos possíveis:

$$H(P) = -\\sum_{i=1}^{K} P(i) \\log_2 P(i)$$

Uma moeda justa $[0.5, 0.5]$ tem entropia máxima de $1.0$ bit (impossível prever com vantagem). Uma moeda viciada $[0.99, 0.01]$ tem entropia minúscula ($\\approx 0.08$ bits — quase previsível). Em modelos de linguagem, usamos a exponencial da entropia para medir a **Perplexidade** ($\\text{PPL} = e^{H}$): uma perplexidade de $10$ significa que, em média, o LLM está tão indeciso quanto escolher aleatoriamente entre $10$ palavras igualmente prováveis!`,
            callout: {
              type: 'fun',
              title: 'O Conselho Malicioso de John von Neumann',
              content:
                'Conta a história que Shannon não sabia se chamaria $H(P)$ de "informação" ou "incerteza". O lendário matemático John von Neumann sugeriu: *"Chame de entropia! Primeiro porque sua fórmula já existe na termodinâmica; segundo — e mais importante — ninguém sabe direito o que entropia significa, então você sempre terá vantagem em qualquer debate!"*',
            },
          },
          {
            title: 'Cross-Entropy (Entropia Cruzada): A Perda Rainha do Deep Learning',
            body: `No treinamento de uma IA, existe a distribuição verdadeira dos dados $P$ e a distribuição prevista pelo nosso modelo $Q$. A **Cross-Entropy** mede a surpresa média que o modelo $Q$ sente ao observar eventos sorteados pela realidade $P$:

$$H(P, Q) = -\\sum_{i=1}^{K} P(i) \\log Q(i)$$

No caso mais comum em classificação e pré-treino de LLMs, o rótulo verdadeiro é **one-hot**: apenas a classe correta $c$ tem probabilidade $P(c) = 1$, e todas as outras valem $0$. A soma inteira desmorona em um único termo incrivelmente limpo:

$$\\mathcal{L}_{\\text{CE}} = -\\ln Q(c)$$

Olhe por que essa função é tão genial para treinar redes neurais:
- Se o modelo acerta com confiança ($Q(c) = 0.99$): a perda é $-\\ln(0.99) \\approx 0.01$ (quase zero).
- Se o modelo hesita ($Q(c) = 0.50$): a perda é $-\\ln(0.50) \\approx 0.69$.
- Se o modelo erra confiante ($Q(c) = 0.001$): a perda explode para $-\\ln(0.001) \\approx 6.91$, disparando um gradiente gigantesco que corrige os pesos rapidamente!

Todo grande modelo de linguagem moderno é pré-treinado minimizando exatamente a média dessa perda $-\\ln Q(w_t \\mid w_1, \\dots, w_{t-1})$ sobre trilhões de tokens.`,
            callout: {
              type: 'math',
              title: 'Bits ($\\log_2$) vs. Nats ($\\ln$)',
              content:
                'Em livros de Teoria da Informação usamos $\\log_2$ (unidade: **bits**). No PyTorch e no NumPy usamos o logaritmo natural $\\ln$ (unidade: **nats**), porque a derivada de $\\ln(x)$ é simplesmente $1/x$ sem nenhuma constante extra. Como $\\log_2(x) = \\ln(x) / \\ln(2)$, mudar a base apenas multiplica a curva por uma constante e **não muda** o modelo ótimo!',
            },
          },
          {
            title: 'Divergência KL: A Penalidade Assimétrica que Protege LLMs e VAEs',
            body: `Quanto o nosso modelo $Q$ é pior do que a perfeição $P$? Basta subtrair a incerteza inevitável da realidade ($H(P)$) da Cross-Entropy ($H(P, Q)$). O que sobra é a célebre **Divergência de Kullback-Leibler (KL)**:

$$D_{\\text{KL}}(P \\| Q) = H(P, Q) - H(P) = \\sum_{i=1}^{K} P(i) \\log \\frac{P(i)}{Q(i)}$$

Duas propriedades fundamentais definem a Divergência KL:
1. **Sempre não negativa ($D_{\\text{KL}}(P \\| Q) \\ge 0$):** ela só vale exatamente $0$ quando $Q$ copia $P$ com perfeição ($P = Q$). Por isso, como $H(P)$ não depende dos pesos do modelo, **minimizar Cross-Entropy minimiza exatamente a Divergência KL**!
2. **Assimétrica ($D_{\\text{KL}}(P \\| Q) \\neq D_{\\text{KL}}(Q \\| P)$):** se a realidade $P(i) > 0$ mas o modelo atribui $Q(i) = 0$ ("impossível!"), a razão $P(i)/Q(i)$ explode para $+\\infty$! Isso força $Q$ a cobrir todas as regiões onde $P$ existe.

Na fronteira da IA até 2026, a Divergência KL aparece explicitamente em **VAEs** (forçando o espaço latente a parecer uma Gaussiana), em **Destilação de Conhecimento** (um modelo menor copiando as probabilidades de um modelo gigante) e em **RLHF / GRPO** — onde uma penalidade $\\beta \\, D_{\\text{KL}}(\\pi_{\\theta} \\| \\pi_{\\text{ref}})$ impede que o LLM perca sua coerência linguística enquanto otimiza recompensas humanas.`,
            callout: {
              type: 'warning',
              title: 'Divergência KL Não é uma "Distância" Formal!',
              content:
                'Muita gente chama informalmente a KL de "distância entre distribuições", mas tecnicamente ela é uma **divergência**, não uma métrica de distância: uma distância matemática exige simetria ($d(P,Q) = d(Q,P)$) e desigualdade triangular, e a KL viola ambas. Por isso escrevemos $D_{\\text{KL}}(P \\| Q)$ com barra dupla indicando direção!',
            },
          },
        ],
        mathDeepDive: {
          title: 'A Trindade da Teoria da Informação (Entropia, Cross-Entropy e KL)',
          formulaLatex:
            'H(P, Q) = -\\sum_{i=1}^{K} P(i) \\log Q(i) = H(P) + D_{\\text{KL}}(P \\| Q), \\quad D_{\\text{KL}}(P \\| Q) = \\sum_{i=1}^{K} P(i) \\log \\frac{P(i)}{Q(i)}',
          explanation:
            'A Cross-Entropy $H(P, Q)$ se decompõe exatamente na soma de duas parcelas: a Entropia irredutível dos dados $H(P)$ (o mínimo teórico de bits necessários) mais a Divergência KL $D_{\\text{KL}}(P \\| Q)$ (o desperdício extra causado pelos erros do modelo $Q$).',
          symbolGlossary: [
            {
              symbol: 'P(i)',
              meaning: 'Probabilidade verdadeira da classe ou evento $i$',
              intuition:
                'A distribuição real do mundo (frequentemente $1$ para a resposta certa e $0$ para o resto).',
            },
            {
              symbol: 'Q(i)',
              meaning: 'Probabilidade prevista pelo modelo de IA para o evento $i$',
              intuition:
                'A aposta que sai da camada Softmax da sua rede neural.',
            },
            {
              symbol: 'H(P)',
              meaning: 'Entropia de Shannon da distribuição real $P$',
              intuition:
                'O piso mínimo de incerteza intrínseca dos dados — nenhum modelo consegue ficar abaixo disso.',
            },
            {
              symbol: 'H(P, Q)',
              meaning: 'Entropia Cruzada (Cross-Entropy) entre $P$ e $Q$',
              intuition:
                'O custo médio total pago pelo modelo $Q$ ao tentar prever dados vindos de $P$.',
            },
            {
              symbol: 'D_{\\text{KL}}(P \\| Q)',
              meaning: 'Divergência de Kullback-Leibler de $P$ em relação a $Q$',
              intuition:
                'Quantos bits (ou nats) extras são desperdiçados por usar a aproximação $Q$ em vez da verdade $P$.',
            },
          ],
          workedExample: {
            title: 'Verificando a Identidade $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ em Bits',
            steps: [
              'Considere 3 classes (`Gato`, `Cachorro`, `Pássaro`). Suponha a distribuição real $P = [0.5, 0.5, 0.0]$ e um modelo imperfeito prevendo $Q = [0.5, 0.25, 0.25]$. Usaremos $\\log_2$ (bits), lembrando que $\\log_2(0.5) = -1$ e $\\log_2(0.25) = -2$.',
              '**1) Entropia real $H(P)$:** $H(P) = -(0.5 \\log_2 0.5 + 0.5 \\log_2 0.5 + 0) = -(0.5(-1) + 0.5(-1)) = 1.0\\text{ bit}$.',
              '**2) Cross-Entropy $H(P, Q)$:** $H(P, Q) = -(0.5 \\log_2 0.5 + 0.5 \\log_2 0.25 + 0) = -(0.5(-1) + 0.5(-2)) = -(-0.5 - 1.0) = 1.5\\text{ bits}$.',
              '**3) Divergência KL $D_{\\text{KL}}(P \\| Q)$:** $0.5 \\log_2\\!\\left(\\frac{0.5}{0.5}\\right) + 0.5 \\log_2\\!\\left(\\frac{0.5}{0.25}\\right) = 0.5 \\log_2(1) + 0.5 \\log_2(2) = 0 + 0.5(1) = 0.5\\text{ bits}$.',
              '**4) Prova real:** $H(P) + D_{\\text{KL}}(P \\| Q) = 1.0 + 0.5 = 1.5\\text{ bits} = H(P, Q)$! Exatamente igual!',
            ],
            conclusion:
              'Os dados já carregam $1.0$ bit inevitável de incerteza, e o erro do modelo $Q$ (que desperdiçou $25\\%$ de massa em `Pássaro`) adiciona exatamente $0.5$ bit extra de Divergência KL, totalizando $1.5$ bit de Cross-Entropy.',
          },
        },
        codeExample: {
          title: 'Entropia, Cross-Entropy, Assimetria da KL e Perplexidade de LLM',
          language: 'python',
          description:
            'Calculamos em NumPy a decomposição exata em bits, comprovamos a assimetria da Divergência KL e medimos a Perplexidade de um mini modelo de linguagem em uma frase de 3 tokens.',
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
            myth: 'Entropia alta significa que uma distribuição é "muito previsível e organizada".',
            reality:
              'É o oposto! Entropia mede **incerteza e desordem**. Uma distribuição uniforme (onde qualquer opção tem a mesma chance) tem a **maior entropia possível**; um evento 100% determinístico tem entropia igual a zero.',
          },
          {
            myth: 'Posso trocar $D_{\\text{KL}}(P \\| Q)$ por $D_{\\text{KL}}(Q \\| P)$ sem mudar o comportamento do treino.',
            reality:
              'Como a KL é assimétrica, a ordem muda radicalmente o comportamento! $D_{\\text{KL}}(P \\| Q)$ (*forward KL*) força $Q$ a cobrir todos os modos de $P$ (*mean-seeking*); já $D_{\\text{KL}}(Q \\| P)$ (*reverse KL*, comum em RLHF) faz $Q$ focar em um pico seguro sem arriscar regiões improváveis (*mode-seeking*).',
          },
          {
            myth: 'Usar `np.log` (base $e$) em vez de `np.log2` (base $2$) produz um classificador diferente.',
            reality:
              'Apenas muda a unidade de medida (de *bits* para *nats*, por um fator fixo de $\\ln 2 \\approx 0.693$). Os gradientes são proporcionais e o mínimo global é exatamente o mesmo.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Entre as três distribuições sobre 4 classes abaixo, qual possui a **maior Entropia de Shannon**?',
            options: [
              '$[1.0, 0.0, 0.0, 0.0]$',
              '$[0.7, 0.1, 0.1, 0.1]$',
              '$[0.25, 0.25, 0.25, 0.25]$',
              '$[0.5, 0.5, 0.0, 0.0]$',
            ],
            correctIndex: 2,
            explanation:
              'A entropia atinge seu máximo absoluto na distribuição uniforme $[0.25, 0.25, 0.25, 0.25]$ ($H = \\log_2 4 = 2.0$ bits), pois é o cenário de máxima incerteza sobre qual classe ocorrerá.',
          },
          {
            question:
              'Num problema de classificação com rótulo *one-hot*, o que acontece com a Cross-Entropy $-\\ln Q(c)$ quando o modelo atribui probabilidade $Q(c)$ cada vez mais próxima de $0$ para a classe verdadeira?',
            options: [
              'A perda se aproxima de $0$.',
              'A perda estaciona no valor máximo $1.0$.',
              'A perda cresce em direção a $+\\infty$, punindo severamente o erro confiante.',
              'A perda se torna negativa.',
            ],
            correctIndex: 2,
            explanation:
              'À medida que $Q(c) \\to 0^+$, $\\ln Q(c) \\to -\\infty$, logo $-\\ln Q(c) \\to +\\infty$. Essa punição forte gera gradientes vigorosos que corrigem erros confiantes muito melhor que o MSE.',
          },
          {
            question:
              'Por que minimizar a Cross-Entropy $H(P, Q)$ em relação aos parâmetros de $Q$ equivale a minimizar a Divergência KL $D_{\\text{KL}}(P \\| Q)$?',
            options: [
              'Porque $H(P)$ é sempre igual a $1$.',
              'Porque $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$, e $H(P)$ depende apenas dos dados reais (é constante em relação aos pesos do modelo $Q$).',
              'Porque a Divergência KL é sempre negativa.',
              'Porque ambas usam a distância Euclidiana.',
            ],
            correctIndex: 1,
            explanation:
              'Ao derivar $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ em relação aos pesos $\\theta$ do modelo $Q$, a derivada da constante $H(P)$ é zero — portanto os gradientes de $H(P, Q)$ e $D_{\\text{KL}}(P \\| Q)$ são idênticos!',
          },
        ],
      },
    ],
  },

  // ============================================================================
  // SEMANA 3: Machine Learning Clássico & Otimização Moderna
  // ============================================================================
  {
    id: 3,
    slug: 'machine-learning-otimizacao',
    phase: 'Fundações',
    title: 'Machine Learning Clássico & Otimização Moderna',
    subtitle:
      'Dos seus primeiros modelos preditivos reais e das leis da generalização até o domínio de árvores, Gradient Boosting e AdamW.',
    estimatedHours: '8–10 horas',
    difficulty: 'Intermediário',
    accent: 'emerald',
    mathPrereq:
      'Semanas 1 e 2 (multiplicação matricial, gradientes, regra da cadeia, probabilidade e cross-entropy).',
    learningGoals: [
      'Construir e treinar Regressão Linear (MSE) e Regressão Logística (Sigmoide + BCE) do zero via Gradiente Descendente.',
      'Diagnosticar underfitting e overfitting pelo dilema Viés vs. Variância, aplicar regularização L1/L2, validação cruzada e evitar Data Leakage.',
      'Compreender Árvores de Decisão, Random Forest e Gradient Boosting (XGBoost/LightGBM) — e saber quando eles superam redes neurais.',
      'Dominar a evolução dos otimizadores modernos: SGD, Mini-Batch, Momentum, RMSProp, Adam e AdamW.',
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
        title:
          'Regressão Linear, Regressão Logística e Gradiente Descendente na Prática',
        tagline:
          'Seus dois primeiros modelos completos de Machine Learning construídos do zero — prevendo números contínuos e probabilidades.',
        durationMin: 45,
        intuition: {
          hook: 'Como um aplicativo imobiliário estima o preço de um apartamento a partir da área em metros quadrados, ou como um banco calcula a probabilidade de uma compra no cartão de crédito ser fraude?',
          analogyTitle: 'A Régua Elástica e a Rampa Suave de Probabilidade',
          analogyBody:
            'Na **Regressão Linear**, imagine pregar os pontos dos dados num quadro de cortiça e conectar cada ponto a uma régua rígida usando elásticos verticais: quando você solta a régua, ela gira e desliza até achar a posição onde a tensão total dos elásticos (a soma dos erros ao quadrado) é a menor possível! Já na **Regressão Logística**, quando precisamos de uma probabilidade entre 0% e 100%, não podemos usar uma reta infinita que vaza para números negativos ou acima de 1 — então dobramos a reta numa **rampa em forma de "S" (a função sigmoide)** que espreme qualquer número suavemente entre $0$ e $1$.',
          keyTakeaways: [
            'A Regressão Linear prevê valores contínuos ($\\hat{y} = \\mathbf{w}^\\top \\mathbf{x} + b$) minimizando o Erro Quadrático Médio (MSE) — uma paisagem convexa em forma de tigela.',
            'Apesar do nome, a **Regressão Logística** é um modelo de **classificação** que passa a pontuação linear $z$ pela função Sigmoide $\\sigma(z)$ e treina com Binary Cross-Entropy (BCE).',
            'Magia matemática: tanto a Regressão Linear (MSE) quanto a Logística (Sigmoide + BCE) possuem gradientes com a mesma estrutura elegante proporcional a $(\\hat{y} - y) \\cdot x$!',
            'Todo loop de treinamento em IA — da regressão simples ao maior LLM — repete os mesmos 4 passos: *Forward $\\to$ Loss $\\to$ Gradientes $\\to$ Update*.',
          ],
        },
        sections: [
          {
            title: 'Regressão Linear & MSE: Ajustando o Hiperplano aos Dados',
            body: `Na **Regressão Linear**, modelamos um valor contínuo (preço de imóvel, demanda elétrica, tempo de entrega) como uma combinação linear das características:

$$\\hat{y} = \\mathbf{w}^\\top \\mathbf{x} + b$$

Para medir quão bem nossa reta (ou hiperplano) se ajusta a $N$ exemplos de treino, usamos o **Erro Quadrático Médio (MSE)**:

$$\\mathcal{L}_{\\text{MSE}}(\\mathbf{w}, b) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i)^2$$

Por que elevar o erro ao quadrado em vez de simplesmente somar $(\\hat{y}_i - y_i)$? Três razões poderosas: (1) erros positivos ($+5$) e negativos ($-5$) não se cancelam; (2) erros grandes recebem punição quadrática muito maior; e (3) a função resultante é **suave e estritamente convexa** (uma tigela perfeita com um único mínimo global!).

Embora exista uma fórmula fechada chamada *Equação Normal* ($\\mathbf{w} = (X^\\top X)^{-1} X^\\top \\mathbf{y}$), inverter uma matriz $d \\times d$ custa $O(d^3)$ operações — inviável quando $d = 100.000$ features. Por isso, na prática usamos **Gradiente Descendente**, que escala linearmente com os dados!`,
            callout: {
              type: 'tip',
              title: 'Regra de Ouro Prática: Padronize Suas Features (Z-Score)!',
              content:
                'Imagine treinar um modelo com duas colunas: `salário` (de 2.000 a 50.000 reais) e `número de filhos` (de 0 a 5). A diferença de escala de $10.000\\times$ estica a tigela do MSE numa ravina finíssima onde o Gradiente Descendente ziguezagueia lentamente. Transformar cada coluna para média $0$ e desvio padrão $1$ ($x_{\\text{norm}} = (x - \\mu)/\\sigma$) transforma a ravina num círculo perfeito e acelera a convergência em dezenas de vezes!',
            },
          },
          {
            title: 'Regressão Logística: Apesar do Nome, é Classificação!',
            body: `O que acontece se tentarmos usar Regressão Linear para classificar e-mails em \`0\` (normal) ou \`1\` (spam)? Dois desastres: a reta prevê valores sem sentido como $-0.4$ ou $+2.7$, e um único exemplo extremo (*outlier*) desloca toda a fronteira de decisão.

A **Regressão Logística** resolve isso em dois passos elegantes:
1. Calcula a pontuação linear (chamada de *logit*): $z = \\mathbf{w}^\\top \\mathbf{x} + b$.
2. Passa $z$ pela função **Sigmoide** $\\sigma(z) = \\frac{1}{1 + e^{-z}}$, que mapeia $(-\\infty, +\\infty) \\to (0, 1)$:
   - Quando $z = 0$, $\\sigma(0) = 0.5$ (fronteira de decisão exata!).
   - Quando $z \\gg 0$, $\\sigma(z) \\to 1$; quando $z \\ll 0$, $\\sigma(z) \\to 0$.

Como vimos na Semana 2, combinamos essa probabilidade $\\hat{p} = \\sigma(z)$ com a **Binary Cross-Entropy (BCE)**. Ao aplicar a Regra da Cadeia na BCE + Sigmoide, ocorre um cancelamento algébrico maravilhoso: o fator $\\hat{p}(1 - \\hat{p})$ da derivada da sigmoide se cancela perfeitamente com o denominador da BCE, gerando os gradientes limpos:

$$\\frac{\\partial \\mathcal{L}_{\\text{BCE}}}{\\partial \\mathbf{w}} = \\frac{1}{N} X^\\top (\\hat{\\mathbf{p}} - \\mathbf{y}), \\qquad \\frac{\\partial \\mathcal{L}_{\\text{BCE}}}{\\partial b} = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{p}_i - y_i)$$`,
            callout: {
              type: 'fun',
              title: 'Você Já Sabe Construir um Neurônio de Deep Learning!',
              content:
                'A Regressão Logística não é um "parente distante" das redes neurais — ela é literalmente uma **rede neural de um único neurônio** com ativação sigmoide e função de perda Cross-Entropy! Empilhar dezenas desses blocos em camadas é exatamente como nasce um Multi-Layer Perceptron (MLP).',
            },
          },
          {
            title: 'O Loop Universal de Treino: Batch, SGD e Mini-Batch',
            body: `Seja na Regressão Logística em 20 linhas de NumPy ou no treinamento de um modelo com 70 bilhões de parâmetros, o ciclo de treinamento segue sempre a mesma coreografia de 4 atos repetida por várias **épocas** (passagens completas pelo dataset):

1. **Forward Pass:** calcula as previsões $\\hat{\\mathbf{y}}$ usando os pesos atuais.
2. **Cálculo da Loss:** avalia o placar de erro (MSE, BCE ou Cross-Entropy).
3. **Backward Pass:** calcula os gradientes $\\nabla_{\\mathbf{w}} \\mathcal{L}$ e $\\nabla_{b} \\mathcal{L}$.
4. **Optimizer Step:** atualiza os pesos na direção contrária ao gradiente.

Na hora de decidir **quantos exemplos** entram em cada cálculo do gradiente, temos três regimes:
- **Batch GD:** usa 100% do dataset em cada passo. Gradiente exato, porém lento demais se você tem 10 milhões de linhas.
- **Stochastic GD (SGD puro):** usa apenas **1 exemplo** por vez. Ultrarrápido e ruidoso, mas desperdiça o paralelismo das GPUs.
- **Mini-Batch GD (o padrão da indústria):** usa blocos de $32, 64, 256$ ou mais exemplos por passo. Entrega estimativas estáveis do gradiente e satura perfeitamente os núcleos paralelos da GPU!`,
            callout: {
              type: 'math',
              title: 'Garantia de Mínimo Global em Modelos Lineares',
              content:
                'Tanto o MSE na Regressão Linear quanto a BCE na Regressão Logística são funções **convexas** nos parâmetros $(\\mathbf{w}, b)$. Isso garante matematicamente que não existem mínimos locais armadilha: com uma taxa de aprendizado adequada, o Gradiente Descendente sempre converge para a melhor solução possível.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Regressão Logística (Ativação Sigmoide + Binary Cross-Entropy)',
          formulaLatex:
            '\\hat{p} = \\sigma(z) = \\frac{1}{1 + e^{-z}}, \\quad \\mathcal{L}_{\\text{BCE}} = -\\frac{1}{N} \\sum_{i=1}^{N} \\Big[ y_i \\ln(\\hat{p}_i) + (1 - y_i) \\ln(1 - \\hat{p}_i) \\Big]',
          explanation:
            'A Sigmoide converte o logit $z = \\mathbf{w}^\\top \\mathbf{x} + b$ em uma probabilidade $\\hat{p} \\in (0, 1)$. A Binary Cross-Entropy funciona como uma chave inteligente: quando o rótulo real é $y_i = 1$, só o termo $-\\ln(\\hat{p}_i)$ fica ativo; quando $y_i = 0$, só o termo $-\\ln(1 - \\hat{p}_i)$ fica ativo.',
          symbolGlossary: [
            {
              symbol: '\\sigma(z)',
              meaning: 'Função logística (Sigmoide)',
              intuition:
                'Curva em "S" suave que espreme qualquer número real para o intervalo $(0, 1)$.',
            },
            {
              symbol: 'z',
              meaning: 'Logit (combinação linear $\\mathbf{w}^\\top \\mathbf{x} + b$)',
              intuition:
                'Equivale ao logaritmo da razão de chances (*log-odds*): $z = \\ln\\frac{\\hat{p}}{1-\\hat{p}}$.',
            },
            {
              symbol: '\\hat{p}_i',
              meaning: 'Probabilidade prevista pelo modelo de o exemplo $i$ ser classe $1$',
              intuition:
                'Se $\\hat{p}_i \\ge 0.5$, classificamos normalmente como positivo (classe $1$).',
            },
            {
              symbol: 'y_i',
              meaning: 'Rótulo real binário ($0$ ou $1$) do exemplo $i$',
              intuition:
                'A resposta gabarito usada para calcular o erro durante o treino.',
            },
            {
              symbol: '\\mathcal{L}_{\\text{BCE}}',
              meaning: 'Função de perda Binary Cross-Entropy média do lote',
              intuition:
                'Quanto menor o valor, mais calibradas e certeiras estão as probabilidades previstas.',
            },
            {
              symbol: 'N',
              meaning: 'Número de exemplos no conjunto (ou mini-lote)',
              intuition:
                'Dividir por $N$ mantém a escala da perda independente do tamanho do lote.',
            },
          ],
          workedExample: {
            title: 'Um Passo de Gradiente Descendente no Filtro de Spam',
            steps: [
              'Temos 2 e-mails com a feature $x$ = quantidade de vezes que aparece a palavra "grátis": Exemplo 1 é spam ($x_1 = 2, y_1 = 1$) e Exemplo 2 é normal ($x_2 = 0, y_2 = 0$). Começamos zerados: $w = 0, b = 0$, com taxa $\\eta = 1.0$.',
              '**Forward:** para ambos os exemplos, $z_1 = 0(2) + 0 = 0$ e $z_2 = 0(0) + 0 = 0$. Logo $\\hat{p}_1 = \\sigma(0) = 0.5$ e $\\hat{p}_2 = \\sigma(0) = 0.5$.',
              '**Loss inicial:** $\\mathcal{L}_{\\text{BCE}} = -\\frac{1}{2}[\\ln(0.5) + \\ln(1 - 0.5)] = -\\ln(0.5) = \\ln(2) \\approx 0.6931$ (chute cego 50/50!).',
              '**Erros individuais:** $e_1 = \\hat{p}_1 - y_1 = 0.5 - 1 = -0.5$ e $e_2 = \\hat{p}_2 - y_2 = 0.5 - 0 = +0.5$.',
              '**Gradientes:** $\\frac{\\partial \\mathcal{L}}{\\partial w} = \\frac{1}{2}[e_1 x_1 + e_2 x_2] = \\frac{1}{2}[(-0.5)(2) + (0.5)(0)] = -0.5$; e $\\frac{\\partial \\mathcal{L}}{\\partial b} = \\frac{1}{2}[e_1 + e_2] = \\frac{1}{2}[-0.5 + 0.5] = 0$.',
              '**Update ($\\eta = 1.0$):** $w_{\\text{novo}} = 0 - 1.0(-0.5) = 0.5$ e $b_{\\text{novo}} = 0$.',
              '**Nova previsão para o spam ($x_1 = 2$):** $z_1 = 0.5 \\times 2 = 1.0 \\Rightarrow \\hat{p}_1 = \\sigma(1.0) = \\frac{1}{1 + e^{-1}} \\approx 0.7311$ (saltou de 50% para **73,1%**!), derrubando a perda média de $0.6931$ para $0.5032$!',
            ],
            conclusion:
              'Em uma única iteração do Gradiente Descendente, o modelo aprendeu automaticamente que a palavra "grátis" é um forte indicador positivo de spam.',
          },
        },
        codeExample: {
          title: 'Regressão Linear e Regressão Logística do Zero em NumPy',
          language: 'python',
          description:
            'Implementamos os dois modelos completos sem bibliotecas de ML — apenas derivadas exatas e Gradiente Descendente em Python + NumPy.',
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
            myth: 'Regressão Logística serve para prever preços contínuos porque tem a palavra "Regressão" no nome.',
            reality:
              'O nome é histórico (ela faz regressão sobre o *log-odds* $z$), mas sua finalidade prática é **classificação probabilística** (prevendo probabilidades entre 0 e 1).',
          },
          {
            myth: 'Se a perda MSE ou BCE ficar muito próxima de zero nos dados de treino, o modelo está pronto para produção.',
            reality:
              'Erro baixíssimo no treino pode ser sinal de **memorização (overfitting)**, não de aprendizado real! O verdadeiro teste de qualidade é sempre o erro em dados nunca vistos (validação/teste), tema da próxima aula.',
          },
          {
            myth: 'Se um peso $w_j$ na Regressão Linear deu alto e positivo, significa que a feature $x_j$ *causa* o aumento de $y$.',
            reality:
              'Modelos preditivos capturam **correlação estatística**, não causalidade! Vendas de sorvete e ataques de tubarão têm correlação positiva forte, mas ambos são causados por uma terceira variável oculta (verão/calor).',
          },
        ],
        miniQuiz: [
          {
            question:
              'Na Regressão Logística, qual é o valor da função Sigmoide $\\sigma(z)$ exatamente sobre a fronteira de decisão $z = \\mathbf{w}^\\top \\mathbf{x} + b = 0$?',
            options: [
              '$0.0$',
              '$0.5$',
              '$1.0$',
              '$-1.0$',
            ],
            correctIndex: 1,
            explanation:
              'Substituindo $z = 0$: $\\sigma(0) = \\frac{1}{1 + e^0} = \\frac{1}{1 + 1} = 0.5$. Acima disso ($z > 0$), $\\hat{p} > 0.5$; abaixo ($z < 0$), $\\hat{p} < 0.5$.',
          },
          {
            question:
              'Por que geralmente preferimos Gradiente Descendente à Equação Normal $\\mathbf{w} = (X^\\top X)^{-1} X^\\top \\mathbf{y}$ quando o dataset tem $100.000$ features?',
            options: [
              'Porque a Equação Normal não funciona para números decimais.',
              'Porque inverter uma matriz $100.000 \\times 100.000$ custa memória e tempo cúbicos $O(d^3)$, tornando-se computacionalmente inviável.',
              'Porque a Equação Normal encontra sempre o máximo em vez do mínimo.',
              'Porque Gradiente Descendente não precisa de taxa de aprendizado.',
            ],
            correctIndex: 1,
            explanation:
              'A inversão matricial escala em $O(d^3)$ e exige armazenar $d^2$ entradas. Já o Gradiente Descendente em mini-lotes exige apenas produtos matriciais lineares no tamanho do lote.',
          },
          {
            question:
              'O que ocorre normalmente quando treinamos Regressão Linear com Gradiente Descendente usando uma feature na escala de $0$ a $1.000.000$ e outra na escala de $0$ a $1$, sem padronização?',
            options: [
              'O treino converge instantaneamente em 1 passo.',
              'A superfície de perda fica extremamente alongada, obrigando o uso de taxa de aprendizado minúscula e tornando a convergência lenta e instável.',
              'Os pesos da feature menor viram automaticamente zero.',
              'A função de perda MSE deixa de ser convexa.',
            ],
            correctIndex: 1,
            explanation:
              'Escalas muito desproporcionais criam curvas de nível elípticas estreitas, onde o gradiente oscila de um lado para o outro na direção de maior escala enquanto avança devagar na outra.',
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
        title:
          'Viés vs Variância, Regularização (L1/L2), Validação Cruzada e Data Leakage',
        tagline:
          'A diferença entre um modelo que decorou o gabarito e um modelo que realmente generaliza para o mundo real.',
        durationMin: 45,
        intuition: {
          hook: 'Você confiaria sua cirurgia a um estudante que tirou 10 numa prova antiga porque decorou a ordem exata das alternativas do gabarito, mas não sabe explicar nada quando entra um paciente novo?',
          analogyTitle: 'O Arqueiro de Tiro ao Alvo (e o Aluno Decoreba)',
          analogyBody:
            'Imagine atirar flechas em um alvo para acertar o centro. **Viés alto (underfitting)** é ter a mira desregulada apontando sempre para o canto superior esquerdo: mesmo treinando mais, seu modelo é simples demais para alcançar o padrão real (como tentar explicar uma curva com uma régua reta). **Variância alta (overfitting)** é atirar com a mão tremendo para todo lado a cada brisa: o modelo é complexo demais e se molda até ao ruído aleatório do treino, mas erra feio quando chegam dados novos! O objetivo supremo do Machine Learning nunca foi zerar o erro no treino — é **generalizar para o futuro**.',
          keyTakeaways: [
            'Erro alto no treino e na validação indica **Underfitting (Viés alto)**; erro minúsculo no treino e alto na validação indica **Overfitting (Variância alta)**.',
            'Regularização adiciona um "imposto" sobre pesos grandes: **L2 (Ridge)** encolhe pesos suavemente; **L1 (Lasso)** zera pesos irrelevantes automaticamente (seleção de features).',
            'Use **Treino** para ajustar pesos, **Validação (ou K-Fold)** para escolher hiperparâmetros e mantenha o **Teste** trancado num cofre até a avaliação final.',
            '**Data Leakage (vazamento de dados)** — como calcular a média do escalonador antes de separar treino e teste — cria métricas ilusórias que desabam em produção.',
          ],
        },
        sections: [
          {
            title: 'O Dilema Viés vs. Variância: Diagnosticando Seu Modelo',
            body: `A estatística demonstra que o erro quadrático esperado de um modelo em dados novos se decompõe em exatamente três parcelas:

$$\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\underbrace{\\text{Viés}^2}_{\\text{subajuste}} + \\underbrace{\\text{Variância}}_{\\text{sensibilidade ao ruído}} + \\underbrace{\\sigma_{\\text{ruído}}^2}_{\\text{irredutível}}$$

- **Viés (Bias):** erro causado por suposições rígidas demais do modelo. Um modelo linear tentando aprender uma parábola sofre de **underfitting**: tanto o erro de treino quanto o de validação ficam altos. *Remédio:* usar um modelo mais expressivo, adicionar melhores features ou treinar por mais tempo.
- **Variância (Variance):** o quanto as previsões do modelo mudam se trocarmos a amostra de treino. Um polinômio de grau 12 passando em ziguezague por 13 pontos zera o treino mas explode na validação — o clássico **overfitting**. *Remédio:* mais dados de treino, **regularização** ou simplificar o modelo.
- **Ruído Irredutível ($\\sigma^2$):** a aleatoriedade intrínseca do mundo (erros de sensor, fatores não medidos) que nenhum modelo no universo consegue eliminar.

No dia a dia, basta olhar lado a lado para o erro de treino e o erro de validação: a distância (*gap*) entre eles é o seu termômetro imediato de overfitting!`,
            callout: {
              type: 'tip',
              title: 'Fluxo de Trabalho de Campeões: Baseline Primeiro!',
              content:
                'Nunca comece um projeto treinando uma arquitetura gigante às cegas. Construa primeiro um modelo *baseline* simples em 15 minutos, meça Treino vs. Validação e deixe o diagnóstico guiar você: só aumente a complexidade se houver viés alto; só regularize se houver variância alta.',
            },
          },
          {
            title: 'Regularização L1 (Lasso) e L2 (Ridge): Colocando Freios nos Pesos',
            body: `Quando um modelo faz overfitting, seus pesos costumam explodir para valores gigantescos positivos e negativos (como $+1200$ e $-1198$) tentando se cancelar e contorcer a curva para passar por cada pontinho de ruído. A **Regularização** corta esse mal pela raiz adicionando uma penalidade pelo tamanho dos pesos diretamente na função de perda:

- **Regularização L2 (Ridge / Weight Decay):** soma $\\lambda \\sum_{j=1}^d w_j^2$ à perda. Como eleva ao quadrado, pune severamente pesos muito grandes e puxa todos os pesos suavemente para perto de zero — gerando funções lisas e estáveis. Em Deep Learning, ela aparece com o nome de *weight decay* no otimizador AdamW!
- **Regularização L1 (Lasso):** soma $\\lambda \\sum_{j=1}^d |w_j|$ à perda. Por causa das "quinas" pontiagudas da norma $L_1$ nos eixos coordenados, muitos pesos são empurrados para **exatamente zero** ($w_j = 0$). Resultado: L1 produz modelos **esparsos**, fazendo seleção automática de variáveis úteis e descartando colunas inúteis!

O hiperparâmetro $\\lambda \\ge 0$ controla a força do freio: $\\lambda = 0$ desliga a regularização; $\\lambda$ exageradamente alto esmaga todos os pesos para zero e gera *underfitting*. Por convenção, **não penalizamos o viés $b$**, pois ele apenas desloca a média das previsões sem criar curvas onduladas.`,
            callout: {
              type: 'math',
              title: 'L1 vs. L2 na Ponta do Gradiente',
              content:
                'A derivada da penalidade L2 é $2\\lambda w_j$: quanto menor $w_j$ fica, menor a força que o empurra para zero (então ele fica pequeno, como $0.003$, mas raramente zera). Já a derivada da penalidade L1 é $\\lambda \\cdot \\text{sinal}(w_j)$: um empurrão constante até $w_j$ bater exatamente em $0.0$!',
            },
          },
          {
            title: 'Validação Cruzada (K-Fold) e o Crime Silencioso do Data Leakage',
            body: `Se você testar 50 valores de $\\lambda$ e escolher o melhor olhando para o conjunto de **Teste**, você acabou de vazar informação do teste para as suas escolhas — e sua nota final será artificialmente otimista! Por isso seguimos a divisão sagrada em 3 partições:
1. **Treino:** ajusta os parâmetros $\\mathbf{w}, b$.
2. **Validação:** escolhe hiperparâmetros ($\\lambda$, taxa de aprendizado, arquitetura).
3. **Teste:** permanece lacrado até o último instante, medindo a performance real esperada em produção.

Quando o dataset é pequeno ou médio, uma única divisão de validação pode depender de sorte. Na **Validação Cruzada $K$-Fold** (comumente $K = 5$), dividimos o treino em $5$ fatias iguais: treinamos $5$ vezes usando $4$ fatias para treinar e $1$ fatia diferente para validar a cada rodada, tirando a média das $5$ notas. (Em séries temporais, nunca embaralhe o tempo — use sempre validação cronológica: treine no passado, valide no futuro!).

Agora conheça o vilão silencioso que mais derruba projetos reais de IA: o **Data Leakage (Vazamento de Dados)** — quando qualquer informação fora do treino (do teste ou do futuro) contamina o aprendizado:
- **Vazamento de pré-processamento:** calcular média/desvio do \`StandardScaler\` ou imputação de nulos no dataset *inteiro* antes do \`train_test_split\`. Regra: faça \`.fit()\` **somente** no treino e apenas \`.transform()\` na validação/teste!
- **Vazamento temporal (target leakage):** incluir uma coluna que só existe *depois* do evento ocorrer (ex.: usar "data de cancelamento" para prever se um cliente vai cancelar!).
- **Vazamento por grupo/duplicatas:** colocar fotos do mesmo paciente ou transações duplicadas simultaneamente no treino e no teste.`,
            callout: {
              type: 'warning',
              title: 'Se a Métrica Parece Boa Demais Para Ser Verdade, Desconfie!',
              content:
                'Se o seu modelo atingiu 99,7% de acurácia na primeira tentativa prevendo inadimplência ou movimentos de ações, NÃO comemore ainda — pare tudo e faça uma auditoria de Data Leakage! Em 9 de cada 10 casos, alguma pista do gabarito ou do futuro vazou para as features de entrada.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Funções de Perda Regularizadas: Ridge (L2) e Lasso (L1)',
          formulaLatex:
            'J_{\\text{L2}}(\\mathbf{w}, b) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i)^2 + \\lambda \\sum_{j=1}^{d} w_j^2, \\qquad J_{\\text{L1}}(\\mathbf{w}, b) = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{y}_i - y_i)^2 + \\lambda \\sum_{j=1}^{d} |w_j|',
          explanation:
            'Ambas somam ao erro nos dados (MSE) um termo de penalização sobre a magnitude dos pesos $\\mathbf{w}$ controlado pelo hiperparâmetro $\\lambda$. O modelo só aceita aumentar um peso se esse aumento reduzir o erro de ajuste *mais* do que o imposto cobrado pela regularização.',
          symbolGlossary: [
            {
              symbol: 'J_{\\text{L2}}',
              meaning: 'Objetivo total com regularização Ridge (norma $L_2$ ao quadrado)',
              intuition:
                'Equilibra ajuste aos dados + suavidade dos pesos.',
            },
            {
              symbol: '\\lambda',
              meaning: 'Força de regularização (hiperparâmetro $\\ge 0$)',
              intuition:
                'A alíquota do "imposto" sobre pesos grandes — escolhida via validação cruzada.',
            },
            {
              symbol: '\\sum_{j=1}^{d} w_j^2',
              meaning: 'Norma $L_2$ ao quadrado ($\\|\\mathbf{w}\\|_2^2$)',
              intuition:
                'Penaliza muito mais um peso isolado igual a $10$ ($10^2=100$) do que dez pesos iguais a $1$ ($10 \\times 1^2 = 10$).',
            },
            {
              symbol: '\\sum_{j=1}^{d} |w_j|',
              meaning: 'Norma $L_1$ ($\\|\\mathbf{w}\\|_1$), soma dos valores absolutos',
              intuition:
                'Promove esparsidade, levando pesos pouco informativos a exatamente zero.',
            },
            {
              symbol: 'w_j',
              meaning: 'Cada peso associado a uma feature (excluindo o viés $b$)',
              intuition:
                'Apenas os pesos das features controlam a inclinação e complexidade da curva.',
            },
          ],
          workedExample: {
            title: 'Como L1 e L2 Rejeitam um Modelo em Overfitting',
            steps: [
              'Suponha dois modelos candidatos avaliados com $\\lambda = 0.5$. **Modelo A (overfitting):** acerta quase tudo no treino ($\\text{MSE} = 1.0$), mas usando pesos explosivos $\\mathbf{w}_A = [10, -10]$. **Modelo B (suave):** tem erro ligeiramente maior no treino ($\\text{MSE} = 2.0$), mas com pesos contidos $\\mathbf{w}_B = [1, 1]$.',
              '**Sem regularização ($\\lambda = 0$):** olhamos só o MSE — Modelo A ganha ($1.0 < 2.0$), mesmo sendo perigosamente instável!',
              '**Com Ridge L2 ($\\lambda = 0.5$):** $J_{\\text{L2}}(A) = 1.0 + 0.5(10^2 + (-10)^2) = 1.0 + 0.5(200) = 101.0$. Já para o Modelo B: $J_{\\text{L2}}(B) = 2.0 + 0.5(1^2 + 1^2) = 2.0 + 1.0 = 3.0$.',
              '**Com Lasso L1 ($\\lambda = 0.5$):** $J_{\\text{L1}}(A) = 1.0 + 0.5(|10| + |-10|) = 1.0 + 10.0 = 11.0$. Já para o Modelo B: $J_{\\text{L1}}(B) = 2.0 + 0.5(|1| + |1|) = 2.0 + 1.0 = 3.0$.',
              'Em ambos os casos, o Modelo B vence de lavada ($3.0$ contra $101.0$ na L2 e $3.0$ contra $11.0$ na L1)!',
            ],
            conclusion:
              'A regularização expõe o custo oculto de pesos gigantes e força o otimizador a preferir hipóteses mais simples, suaves e confiáveis para dados futuros.',
          },
        },
        codeExample: {
          title: 'Underfitting, Overfitting e o Resgate da Regularização Ridge L2',
          language: 'python',
          description:
            'Ajustamos polinômios a uma curva quadrática ruidosa ($y = 0.5x^2 - x + 1$) em NumPy puro, comparando Grau 1 (underfit), Grau 8 sem regularização (overfit) e Grau 8 com Ridge L2.',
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
            myth: 'Aplicar `StandardScaler` no dataset inteiro antes de dividir em Treino e Teste é apenas uma conveniência inofensiva.',
            reality:
              'Isso é **Data Leakage clássico**! A média e o desvio padrão do conjunto de teste vazam para o escalonamento do treino. O scaler sempre deve aprender parâmetros exclusivamente no conjunto de treino (e dentro de cada dobra do K-Fold!).',
          },
          {
            myth: 'Posso usar o conjunto de Teste repetidas vezes para ir afinando hiperparâmetros até atingir a melhor acurácia.',
            reality:
              'Assim que você usa o Teste para tomar decisões de modelagem, ele vira um conjunto de Validação disfarçado — e você sofre *overfitting* no próprio teste. O teste só pode ser avaliado depois de todas as decisões fechadas.',
          },
          {
            myth: 'Validação Cruzada K-Fold aleatória funciona para qualquer tipo de dado.',
            reality:
              'Em **séries temporais** (previsão de vendas, clima, mercado financeiro), embaralhar aleatoriamente permite que o modelo use dados de *quinta-feira* para prever *terça-feira* — vazando o futuro! Use sempre splits temporais ordenados.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Um modelo apresenta erro de treino igual a $0.02$ e erro de validação igual a $0.45$. Qual é o diagnóstico correto e uma ação coerente?',
            options: [
              'Underfitting (viés alto) — remover regularização e adicionar mais camadas.',
              'Overfitting (variância alta) — coletar mais dados, aumentar regularização (L1/L2) ou reduzir a complexidade do modelo.',
              'O modelo atingiu o mínimo global ideal e deve ir direto para produção.',
              'Taxa de aprendizado baixa demais — apenas aumentar o número de épocas de treino.',
            ],
            correctIndex: 1,
            explanation:
              'Um erro minúsculo no treino combinado com erro alto na validação é a assinatura clássica de overfitting (alta variância). Mais dados ou regularização fecham essa lacuna.',
          },
          {
            question:
              'Qual é a principal diferença prática entre a regularização L1 (Lasso) e a L2 (Ridge)?',
            options: [
              'L1 só funciona para classificação e L2 só funciona para regressão.',
              'L1 tende a zerar exatamente pesos de features irrelevantes (esparsidade), enquanto L2 encolhe todos os pesos suavemente para perto de zero sem necessariamente zerá-los.',
              'L2 não precisa do hiperparâmetro $\\lambda$.',
              'L1 aumenta a variância do modelo.',
            ],
            correctIndex: 1,
            explanation:
              'A geometria em losango (quinas nos eixos) da norma $L_1$ produz soluções esparsas com vários pesos exatamente nulos, sendo ótima para seleção de features.',
          },
          {
            question:
              'Qual dos cenários abaixo configura um erro grave de **Data Leakage**?',
            options: [
              'Dividir os dados em 70% treino, 15% validação e 15% teste antes de qualquer pré-processamento.',
              'Treinar um modelo de previsão de cancelamento (churn) usando a coluna "data_envio_pesquisa_de_cancelamento" gerada depois que o cliente pede para sair.',
              'Usar Validação Cruzada 5-Fold sobre o conjunto de treino para escolher $\\lambda$.',
              'Normalizar apenas o conjunto de treino com `.fit_transform()` e aplicar `.transform()` no teste.',
            ],
            correctIndex: 1,
            explanation:
              'Usar uma variável gerada *após* o evento-alvo acontecer vaza diretamente a resposta do futuro para o modelo — no mundo real essa coluna estará vazia no momento da predição!',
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
        title:
          'Árvores, Gradient Boosting e Otimizadores Modernos (SGD, Momentum, AdamW)',
        tagline:
          'Os reis indiscutíveis dos dados tabulares (XGBoost/LightGBM) e os motores de otimização que treinam redes neurais e LLMs modernos (AdamW).',
        durationMin: 50,
        intuition: {
          hook: 'Por que em problemas de planilhas bancárias, fraude e precificação (dados tabulares), modelos de Árvores ainda derrotam redes neurais profundas — e por que, ao passar para LLMs e imagens, quase todo laboratório do planeta usa um otimizador chamado AdamW?',
          analogyTitle: 'O Comitê em Fila e a Bola de Boliche com Amortecedor',
          analogyBody:
            'Uma **Árvore de Decisão** é um fluxograma de perguntas simples ("Renda > 5.000?"). O **Random Forest** junta centenas de árvores independentes e faz uma votação democrática. Já o **Gradient Boosting** é uma equipe de revisão em fila: a 1ª árvore faz uma previsão inicial; a 2ª estuda *exclusivamente os erros* deixados pela 1ª para corrigi-los; a 3ª corrige o que ainda sobrou, e assim por diante! Já na hora de treinar redes neurais, imagine uma bola rolando por um desfiladeiro estreito: o **SGD** anda a passo seco sem memória e bate nas paredes; o **Momentum** dá massa de bola de boliche que amortece o ziguezague e acelera no fundo do vale; e o **AdamW** é um veículo 4×4 inteligente com inércia *e* ajuste automático de marcha independente para cada dimensão!',
          keyTakeaways: [
            '**Random Forest (Bagging)** reduz a variância treinando muitas árvores profundas em paralelo; **Gradient Boosting** reduz o viés treinando árvores rasas em sequência sobre os resíduos do gradiente.',
            'Para dados tabulares (SQL/CSV), **LightGBM, XGBoost e CatBoost** continuam sendo o estado da arte em precisão, velocidade e praticidade.',
            '**Momentum** acumula uma média exponencial dos gradientes passados para cancelar oscilações em ravinas estreitas e acelerar em direções consistentes.',
            '**AdamW** une Momentum (1º momento), taxa adaptativa estilo RMSProp (2º momento), correção de viés inicial e **weight decay desacoplado** — sendo o otimizador padrão de Transformers e LLMs.',
          ],
        },
        sections: [
          {
            title: 'Árvores de Decisão, Random Forest e Gradient Boosting: Os Reis das Tabelas',
            body: `Uma **Árvore de Decisão** particiona o espaço fazendo perguntas sequenciais sobre uma feature por vez (ex.: \`idade <= 30\`). Em cada nó, ela testa possíveis cortes e escolhe aquele que deixa os grupos resultantes mais "puros" — maximizando o ganho de informação (redução de Entropia ou **Impureza de Gini** $G = 1 - \\sum_k p_k^2$ em classificação, ou redução de variância em regressão).

O problema de uma única árvore profunda é sua **variância altíssima**: mudar 5% dos dados altera toda a árvore. Combinando centenas de árvores (*Ensembles*), nascem dois gigantes:

- **Random Forest (Bagging):** treina dezenas ou centenas de árvores independentes em amostras sorteadas com reposição (*bootstrap*) e sorteando subconjuntos aleatórios de colunas em cada corte. A média das previsões destrói a variância sem sacrificar o poder de expressão!
- **Gradient Boosting (XGBoost, LightGBM, CatBoost):** em vez de treinar árvores em paralelo, constrói o modelo de forma **aditiva e sequencial**:
$$F_m(x) = F_{m-1}(x) + \\eta \\, h_m(x)$$
A sacada genial está no nome *Gradient*: cada nova árvore rasa $h_m(x)$ é treinada para prever o **gradiente negativo da perda** em relação às previsões atuais ($r_i = -\\frac{\\partial L}{\\partial F_{m-1}(x_i)}$) — no caso do MSE, isso é literalmente o **resíduo** $y_i - F_{m-1}(x_i)$!

Por lidarem nativamente com escalas mistas, valores ausentes e fronteiras não suaves, modelos de Gradient Boosting reinam em dados tabulares (finanças, logística, saúde e e-commerce).`,
            callout: {
              type: 'tip',
              title: 'Heurística de Ouro da Engenharia de IA',
              content:
                'Regra prática que economiza meses de trabalho: **dados tabulares estruturados** (CSV, banco SQL, métricas de negócio) $\\to$ comece com **LightGBM / XGBoost / CatBoost**. **Dados não estruturados** (texto, áudio, imagem, vídeo, código) $\\to$ vá direto para **Deep Learning (Transformers / Difusão)**.',
            },
          },
          {
            title: 'Por Que o SGD Puro Sofre: Ravinas Estreitas e Momentum',
            body: `Quando saímos de modelos lineares simples e entramos em redes neurais profundas com milhões de parâmetros, a superfície de perda deixa de ser uma tigela redonda e vira uma paisagem cheia de **ravinas estreitas** — muito íngremes em uma direção (grande curvatura) e quase planas em outra (baixa curvatura).

O que acontece com o **SGD puro** ($\\theta_t = \\theta_{t-1} - \\eta g_t$) dentro de uma ravina?
- Se a taxa $\\eta$ for alta, ele quica violentamente entre as paredes íngremes e diverge.
- Se baixarmos $\\eta$ para sobreviver às paredes, ele avança a passos de tartaruga ao longo do fundo plano da ravina!

A solução física elegante é o **Momentum** (Polyak, 1964), que acumula um vetor de velocidade $v_t$ combinando a inércia passada ($\\beta \\approx 0.9$) com o gradiente atual $g_t$:

$$v_t = \\beta v_{t-1} + g_t, \\qquad \\theta_t = \\theta_{t-1} - \\eta v_t$$

Nas paredes íngremes, os gradientes alternam entre positivo e negativo e **se cancelam** na média da velocidade! Já ao longo do vale, o gradiente aponta sempre para o mesmo lado, **somando velocidade** e disparando em direção ao mínimo.`,
            callout: {
              type: 'fun',
              title: 'Física Real Dentro do Seu Código',
              content:
                'A analogia da bola de boliche não é apenas poética: a equação do Momentum é a discretização exata da segunda lei de Newton para uma partícula pesada rolando num campo de potencial $L(\\theta)$ com coeficiente de atrito viscoso controlado por $\\beta$!',
            },
          },
          {
            title: 'Taxas Adaptativas: RMSProp, Adam e o Desacoplamento do AdamW',
            body: `Em redes neurais e LLMs, diferentes parâmetros têm frequências e magnitudes de gradiente absurdamente diferentes (pense no embedding da palavra comum "de" comparado à palavra rara "ornitorrinco"). Usar a mesma taxa de aprendizado $\\eta$ para todos é subótimo.

1. **RMSProp:** mantém uma média móvel exponencial do **quadrado dos gradientes** $v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2$ e divide o passo por $\\sqrt{v_t} + \\epsilon$. Dimensões com gradientes agitados têm o passo freado automaticamente; dimensões quietas ganham um impulso!
2. **Adam (*Adaptive Moment Estimation*):** combina o melhor dos dois mundos — **Momentum** no 1º momento ($m_t$, média dos gradientes) + **RMSProp** no 2º momento ($v_t$, variância/energia dos gradientes) + uma **correção de viés** ($\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}$ e $\\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}$) essencial nos primeiros passos porque $m_0$ e $v_0$ começam zerados!
3. **AdamW (o Padrão Moderno de LLMs):** em 2017, Loshchilov e Hutter descobriram uma falha sutil no Adam original: quando você coloca regularização L2 dentro da função de perda, o termo $\\lambda \\theta$ acaba sendo dividido por $\\sqrt{\\hat{v}_t}$, enfraquecendo o freio exatamente nos pesos com gradientes grandes! O **AdamW** corrige isso **desacoplando o weight decay** diretamente na atualização dos pesos: $(1 - \\eta \\lambda)\\theta_{t-1}$. Combinado com *warmup* linear e decaimento cosseno da taxa de aprendizado, o AdamW domina o treinamento de redes modernas até 2026.`,
            callout: {
              type: 'warning',
              title: 'Regra Prática de Deep Learning: AdamW + Warmup',
              content:
                'Ao treinar Transformers ou redes profundas modernas, prefira **AdamW** em vez de Adam clássico (com valores iniciais clássicos como $\\beta_1 = 0.9$, $\\beta_2 = 0.999$ ou $0.95$ em LLMs, e `weight_decay` entre `0.01` e `0.1`). E nunca esqueça de usar **learning rate warmup** no início: ele evita que os primeiros passos ruidosos estraguem os pesos antes que $m_t$ e $v_t$ estabilizem.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Otimizador AdamW (Momentos Adaptativos + Weight Decay Desacoplado)',
          formulaLatex:
            'm_t = \\beta_1 m_{t-1} + (1 - \\beta_1) g_t, \\quad v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2, \\quad \\theta_t = (1 - \\eta \\lambda)\\theta_{t-1} - \\eta \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}',
          explanation:
            'A cada passo $t$, o AdamW atualiza a memória direcional ($m_t$), a memória da escala quadrática ($v_t$), corrige o viés inicial dividindo por $(1 - \\beta_1^t)$ e $(1 - \\beta_2^t)$ para formar $\\hat{m}_t$ e $\\hat{v}_t$, encolhe diretamente o peso por $(1 - \\eta\\lambda)$ e dá um passo normalizado pelo gradiente adaptativo.',
          symbolGlossary: [
            {
              symbol: 'g_t',
              meaning: 'Gradiente da perda no passo $t$ ($\\nabla_\\theta L(\\theta_{t-1})$)',
              intuition:
                'A inclinação instantânea medida no mini-lote atual.',
            },
            {
              symbol: 'm_t, \\hat{m}_t',
              meaning: '1º momento (média móvel exponencial dos gradientes) e sua versão corrigida',
              intuition:
                'A componente de **Momentum**: lembra para onde os gradientes vêm apontando.',
            },
            {
              symbol: 'v_t, \\hat{v}_t',
              meaning: '2º momento (média móvel dos gradientes ao quadrado) e sua versão corrigida',
              intuition:
                'Mede o quão "agitada" tem sido cada coordenada para calibrar o freio individual.',
            },
            {
              symbol: '\\beta_1, \\beta_2',
              meaning: 'Taxas de decaimento dos momentos (padrões: $0.9$ e $0.999$)',
              intuition:
                'Controlam o tamanho da janela de memória passada de $m_t$ e $v_t$.',
            },
            {
              symbol: '\\eta',
              meaning: 'Taxa de aprendizado (*learning rate*) global',
              intuition:
                'Define o passo máximo aproximado de atualização em cada coordenada.',
            },
            {
              symbol: '\\lambda',
              meaning: 'Coeficiente de *weight decay* desacoplado',
              intuition:
                'Encolhe suavemente todos os pesos a cada passo para combater overfitting.',
            },
            {
              symbol: '\\epsilon',
              meaning: 'Constante minúscula de estabilidade numérica (ex.: $10^{-8}$)',
              intuition:
                'Impede divisão por zero caso $\\hat{v}_t$ seja nulo.',
            },
          ],
          workedExample: {
            title: 'Calculando 1 Passo Exato do AdamW à Mão ($t = 1$)',
            steps: [
              'Considere um único peso $\\theta_0 = 2.0$ que recebeu gradiente $g_1 = 0.5$ no passo $t = 1$, com estados iniciais $m_0 = 0, v_0 = 0$ e hiperparâmetros $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\eta = 0.1$, $\\lambda = 0.01$ e $\\epsilon = 10^{-8}$.',
              '**1º momento (Momentum):** $m_1 = 0.9(0) + (1 - 0.9)(0.5) = 0.05$.',
              '**2º momento (Energia):** $v_1 = 0.999(0) + (1 - 0.999)(0.5^2) = 0.001 \\times 0.25 = 0.00025$.',
              '**Correção de viés ($t = 1$):** $\\hat{m}_1 = \\frac{0.05}{1 - 0.9^1} = \\frac{0.05}{0.1} = 0.5$ e $\\hat{v}_1 = \\frac{0.00025}{1 - 0.999^1} = \\frac{0.00025}{0.001} = 0.25$. (Sem essa correção, $m_1$ e $v_1$ ficariam artificialmente minúsculos!)',
              '**Razão adaptativa:** $\\frac{\\hat{m}_1}{\\sqrt{\\hat{v}_1} + \\epsilon} \\approx \\frac{0.5}{\\sqrt{0.25}} = \\frac{0.5}{0.5} = 1.0$. Veja que o Adam normaliza a escala do passo para $\\approx 1$!',
              '**Update AdamW (com weight decay desacoplado):** $\\theta_1 = (1 - 0.1 \\times 0.01)(2.0) - 0.1(1.0) = (0.999)(2.0) - 0.1 = 1.998 - 0.1 = 1.898$.',
            ],
            conclusion:
              'Observe as duas forças agindo em harmonia: o weight decay encolheu $\\theta_0$ suavemente em $-0.002$ enquanto o passo adaptativo normalizado moveu $-0.100$ ladeira abaixo — independente de o gradiente original ser $0.5$ ou $500$!',
          },
        },
        codeExample: {
          title: 'Corrida de Otimizadores numa Ravina Estreita: SGD vs Momentum vs AdamW',
          language: 'python',
          description:
            'Testamos os três otimizadores por 50 passos na função de ravina $L(x, y) = 0.05x^2 + 10y^2$ (curvatura $200\\times$ mais íngreme em $y$ do que em $x$), começando em $(5.0, 2.0)$ com perda inicial $41.25$.',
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
            myth: 'Redes neurais profundas sempre derrotam XGBoost e LightGBM em qualquer conjunto de dados.',
            reality:
              'Múltiplos benchmarks independentes confirmam que, em dados tabulares de tamanho pequeno a grande, modelos de Gradient Boosting (XGBoost, LightGBM, CatBoost) ainda superam ou empatam com redes neurais treinando em uma fração do tempo e sem precisar de GPUs caras.',
          },
          {
            myth: 'Usar Adam com regularização L2 dentro da função de perda é matematicamente igual ao AdamW.',
            reality:
              'Isso só é verdade no SGD puro! No Adam, somar $\\lambda \\theta$ ao gradiente faz a regularização ser distorcida pela divisão por $\\sqrt{\\hat{v}_t}$. O AdamW desacopla o encolhimento de pesos, melhorando drasticamente a generalização em Transformers.',
          },
          {
            myth: 'Como o AdamW tem taxa de aprendizado adaptativa, não preciso me preocupar em escolher `lr` nem usar agendadores (*schedulers*).',
            reality:
              'A taxa de aprendizado $\\eta$ continua sendo o hiperparâmetro mais sensível do treinamento! Mesmo com AdamW, escolher a ordem de grandeza certa (ex.: `3e-4`) e combiná-la com *warmup* + decaimento cosseno faz enorme diferença na qualidade final.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é a diferença fundamental de estratégia entre **Random Forest** e **Gradient Boosting**?',
            options: [
              'Random Forest só usa regressão linear; Gradient Boosting usa redes neurais.',
              'Random Forest treina muitas árvores profundas independentes em paralelo (reduzindo variância); Gradient Boosting treina árvores rasas em sequência, onde cada nova árvore corrige os erros residuais das anteriores (reduzindo viés).',
              'Random Forest não consegue lidar com classificação binária.',
              'Gradient Boosting escolhe cortes completamente aleatórios sem olhar a função de perda.',
            ],
            correctIndex: 1,
            explanation:
              'Bagging (Random Forest) usa paralelismo + média para estabilizar árvores de alta variância; Boosting constrói um modelo forte sequencialmente ajustando o gradiente negativo do erro a cada rodada.',
          },
          {
            question:
              'Por que o algoritmo Adam/AdamW aplica a correção de viés $\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}$ e $\\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}$?',
            options: [
              'Para impedir que a taxa de aprendizado fique negativa.',
              'Porque $m_0$ e $v_0$ são inicializados em zero; sem essa correção, as médias móveis ficam fortemente puxadas para zero nas primeiras iterações.',
              'Para transformar a perda MSE em Cross-Entropy.',
              'Para zerar pesos irrelevantes como na regularização L1.',
            ],
            correctIndex: 1,
            explanation:
              'Quando $t$ é pequeno (especialmente com $\\beta_2 = 0.999$), $v_1 = 0.001 g_1^2$ subestima enormemente o gradiente real ao quadrado. Dividir por $1 - 0.999^t$ remove exatamente esse viés inicial e desaparece naturalmente conforme $t$ cresce.',
          },
          {
            question:
              'O que o **AdamW** faz de diferente em relação ao Adam original que o tornou o otimizador favorito em LLMs e Transformers?',
            options: [
              'Remove o termo de Momentum para economizar memória.',
              'Desacopla o *weight decay* diretamente na atualização dos pesos em vez de misturá-lo ao gradiente escalado pela variância adaptativa.',
              'Troca o gradiente por uma busca aleatória.',
              'Funciona apenas com batch size igual a 1.',
            ],
            correctIndex: 1,
            explanation:
              'O "W" de AdamW significa *Decoupled Weight Decay*: aplicar $(1 - \\eta\\lambda)\\theta_{t-1}$ diretamente fora do passo adaptativo garante regularização uniforme e consistente em todos os parâmetros.',
          },
        ],
      },
    ],
  },
];
