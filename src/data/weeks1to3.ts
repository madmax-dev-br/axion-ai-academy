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
            'A programação tradicional — e a primeira geração da IA, chamada de IA Simbólica — funciona como um **livro de receitas rígido**: um humano precisa prever cada cenário e escrever todas as regras (`se acontecer X, faça Y`). Se um ingrediente faltar ou uma foto tiver sombra diferente, o programa falha. Já o **Machine Learning** é como treinar o paladar de um chef provando milhares de pratos: em vez de receber regras prontas, o sistema recebe **dados** (com gabarito, sem gabarito ou com sinais de recompensa) e ajusta seus parâmetros internos até capturar padrões sutis que nem nós conseguimos colocar em palavras.',
          keyTakeaways: [
            'IA, Machine Learning, Deep Learning e IA Generativa são círculos concêntricos — cada um é uma especialização do anterior.',
            'Na programação clássica você escreve Regras + Dados para obter Respostas; no Machine Learning, o algoritmo aprende os parâmetros a partir dos dados em quatro paradigmas: supervisionado, não supervisionado, autossupervisionado e por reforço.',
            'O avanço de 2012 a 2026 veio da convergência de três motores: dados em larga escala, GPUs paralelas e arquiteturas escaláveis (como Transformers).',
            'Por baixo do capô, quase toda IA moderna se resume a uma função matemática parametrizada $f_{\\theta}(x)$, onde a letra grega $\\theta$ (lê-se *teta*, revisada na Semana 0) reúne todos os pesos ajustáveis do modelo.',
          ],
        },
        sections: [
          {
            title: 'O Mapa da IA: Bonecas Russas e os Quatro Paradigmas de Aprendizado',
            body: `No noticiário, tudo ganha o rótulo genérico de "Inteligência Artificial" — de uma planilha com fórmulas \`SE/ENTÃO\` até um modelo que escreve código e gera vídeo. Para construir sistemas reais, o primeiro passo é separar as camadas como bonecas russas (matrioskas):

- **Inteligência Artificial (IA):** o guarda-chuva mais amplo. Inclui qualquer técnica que faça um computador executar tarefas associadas à inteligência — desde buscadores de caminhos em mapas e motores de xadrez clássicos até modelos neurais modernos.
- **Machine Learning (Aprendizado de Máquina):** o subcampo da IA em que algoritmos **aprendem padrões a partir de dados** em vez de seguir regras fixas programadas à mão.
- **Deep Learning (Aprendizado Profundo):** um ramo do Machine Learning baseado em **redes neurais artificiais com muitas camadas empilhadas**. Em vez de um humano criar características manuais (como "contar bordas verticais"), as próprias camadas aprendem representações hierárquicas: de pixels $\\to$ bordas $\\to$ texturas $\\to$ olhos $\\to$ rostos.
- **IA Generativa & Modelos de Fronteira (Foundation Models):** sistemas profundos pré-treinados em larga escala (LLMs, modelos de difusão e arquiteturas multimodais) capazes não apenas de *classificar* entradas, mas de **gerar** texto, código, áudio, imagens e sequências de ações.

Dentro do Machine Learning, o aprendizado acontece de **quatro maneiras principais**:
- **Supervisionado:** fornecemos **Dados + Respostas corretas (rótulos)** para o modelo aprender a prever (ex.: classificar e-mails como spam ou estimar o preço de um imóvel).
- **Não supervisionado:** fornecemos **apenas dados, sem rótulos**, e o algoritmo busca estrutura interna — como agrupar clientes parecidos (*clustering*) ou comprimir colunas redundantes (Aula 3.5).
- **Autossupervisionado (*self-supervised*):** o sistema cria seus próprios rótulos a partir dos próprios dados — por exemplo, ocultar a próxima palavra de um texto e treinar o modelo para prevê-la (a base do pré-treino de LLMs).
- **Aprendizado por reforço (*reinforcement learning*):** um agente age em um ambiente e aprende por tentativa e erro a partir de **recompensas e penalidades** acumuladas ao longo do tempo (jogos, robótica e alinhamento de LLMs na Semana 9).

Perceba a virada: na **programação clássica**, o engenheiro escreve as regras; no **Machine Learning**, o engenheiro projeta os dados, a arquitetura e o objetivo de aprendizado, deixando a otimização ajustar os parâmetros.`,
            callout: {
              type: 'tip',
              title: 'Bússola de Engenharia: Nem Tudo Precisa de Deep Learning',
              content:
                'Se um problema pode ser resolvido perfeitamente com 15 linhas de código determinístico (por exemplo, calcular imposto de uma nota fiscal), use regras clássicas! Machine Learning brilha quando as regras são complexas demais para escrever à mão — como reconhecer voz com sotaque, detectar fraudes sutis ou traduzir idiomas.',
            },
          },
          {
            title: 'Linha do Tempo (1943–2026): Dos Invernos da IA à Era do Raciocínio',
            body: `A história da IA não foi uma linha reta de sucesso: ela alternou momentos de euforia com dois longos **"Invernos da IA"** (períodos em que o financiamento secou porque as promessas superaram a capacidade da matemática e do hardware da época):

- **1943–1958 (Fundações e o Primeiro Neurônio Que Aprende):** Em 1943, Warren McCulloch e Walter Pitts propõem o **primeiro modelo matemático de neurônio artificial**, baseado em lógica com pesos fixos (sem aprendizado). Em 1950, Alan Turing propõe o *Jogo da Imitação* (Teste de Turing). Em 1956, a Conferência de Dartmouth cunha o termo *Artificial Intelligence*. Em 1957–1958, Frank Rosenblatt cria o **Perceptron**, o primeiro neurônio artificial capaz de **aprender seus pesos** a partir de exemplos.
- **1969–1980 (1º Inverno da IA):** Em 1969, Marvin Minsky e Seymour Papert demonstram formalmente que um Perceptron de camada única não resolve problemas não linearmente separáveis, como a porta lógica **XOR**. Somado a resultados aquém das promessas em tradução automática e cortes de financiamento nos anos 1970 (como o Relatório Lighthill, em 1973), o interesse em redes neurais congela no **1º Inverno da IA**.
- **Anos 1980–1993 (Sistemas Especialistas, Backpropagation e 2º Inverno):** No início dos anos 1980, empresas investem pesado em *Sistemas Especialistas* (milhares de regras lógicas escritas à mão). No **fim dos anos 1980 e início dos anos 1990**, o alto custo de manutenção e a fragilidade dessas regras derrubam o mercado e trazem o **2º Inverno da IA**. Em paralelo, em 1986, Rumelhart, Hinton e Williams popularizam o algoritmo de **Backpropagation** (retropropagação), permitindo treinar redes multicamadas, e surgem redes convolucionais como a LeNet (1989).
- **Anos 1990–2011 (Aprendizado Estatístico Clássico):** Algoritmos como SVMs e *Random Forests* ganham espaço em problemas práticos. Para redes profundas decolarem, faltavam dois ingredientes: grandes bases de dados e hardware paralelo acessível.
- **2012 (O Ponto de Virada — AlexNet):** A rede neural profunda AlexNet, treinada em **GPUs de videogame**, vence com folga a competição ImageNet e inaugura a era moderna do Deep Learning.
- **2017 (A Arquitetura Transformer):** O artigo *Attention Is All You Need* apresenta o mecanismo de atenção paralela, destronando redes recorrentes lentas e abrindo caminho para escalar modelos de linguagem.
- **2020–2026 (Leis de Escala, Multimodalidade e Test-Time Compute):** Descobrimos que aumentar em conjunto parâmetros, dados e computação melhora de forma previsível o desempenho (*Scaling Laws*). De 2023 a 2026, a fronteira avança para **modelos multimodais** (texto, imagem, áudio e vídeo no mesmo espaço), arquiteturas esparsas (*Mixture-of-Experts*), **agentes** conectados a ferramentas e o paradigma de **test-time compute** — modelos que dedicam computação extra para planejar e verificar hipóteses antes da resposta final.`,
            callout: {
              type: 'fun',
              title: 'A Ironia Histórica do Problema XOR',
              content:
                'Um único Perceptron só consegue traçar uma linha reta para separar pontos num plano. No problema XOR, os pontos positivos ficam em $(0,1)$ e $(1,0)$ e os negativos em $(0,0)$ e $(1,1)$ — é impossível separá-los com uma única reta! Bastava empilhar **uma única camada oculta** de dois neurônios para resolver o XOR facilmente, mas o impacto da crítica de 1969 esfriou a pesquisa em redes neurais por quase duas décadas.',
            },
          },
          {
            title: 'A Ideia Unificadora: Aprender é Ajustar Parâmetros de uma Função',
            body: `Diante de tantos nomes técnicos — LLMs, Difusão, CNNs, Transformers, XGBoost — existe uma ideia central que conecta quase todo o Machine Learning supervisionado e autossupervisionado em três pilares:

1. **Um modelo parametrizado $\\hat{y} = f_{\\theta}(x)$:** imagine uma mesa de som cheia de botões giratórios. Os valores desses botões são os **parâmetros (ou pesos)**, representados em conjunto pela letra grega $\\theta$ (lê-se *teta*, apresentada na Semana 0). Um modelo simples pode ter 3 parâmetros; um LLM de fronteira tem centenas de bilhões. Ao receber uma entrada $x$, a função combina $x$ com $\\theta$ e produz uma previsão $\\hat{y}$.
2. **Uma função de perda (Loss) $\\mathcal{L}(\\hat{y}, y)$:** é o placar numérico que mede quão distante a previsão $\\hat{y}$ ficou do alvo $y$. Perda perto de $0$ indica acerto; perda alta indica erro grande. (No aprendizado não supervisionado e por reforço, esse placar é trocado por objetivos como compactação de grupos ou recompensa acumulada.)
3. **Um otimizador:** é o algoritmo que olha para a perda e decide **para qual lado girar cada botão** em $\\theta$ para que o erro fique menor na rodada seguinte.

Todo o restante deste curso — álgebra linear, cálculo, probabilidade, redes profundas e Transformers — existe para dominar cada um desses três pilares. Nas próximas aulas da Semana 1, vamos ver como transformar dados do mundo real ($x$) em vetores e matrizes que essa função consiga processar.`,
            callout: {
              type: 'math',
              title: 'O Elo Direto Entre 1957 e 2026',
              content:
                'O Perceptron de 1957 já possuía a estrutura básica de um neurônio moderno: multiplicar cada sinal de entrada $x_i$ por um peso $w_i$, somar um deslocamento (viés $b$) e aplicar uma função de decisão. Um Transformer atual combina bilhões dessas operações lineares com não-linearidades suaves e mecanismos de atenção.',
            },
          },
        ],
        mathDeepDive: {
          title: 'O Primeiro Neurônio Artificial Que Aprende: O Perceptron',
          formulaLatex:
            '\\hat{y} = \\text{step}\\!\\left(\\sum_{i=1}^{n} w_i x_i + b\\right) = \\text{step}(\\mathbf{w}^\\top \\mathbf{x} + b)',
          explanation:
            'Enquanto o neurônio de McCulloch–Pitts (1943) usava regras lógicas fixas, o Perceptron de Rosenblatt (1957–1958) aprende seus próprios pesos. Ele recebe $n$ números de entrada ($x_1, \\dots, x_n$), multiplica cada um por um peso $w_i$ e soma tudo — é isso que o símbolo $\\sum_{i=1}^{n}$ (sigma maiúsculo, o **somatório**, revisado na Semana 0) significa: $w_1 x_1 + w_2 x_2 + \\cdots + w_n x_n$. A escrita compacta $\\mathbf{w}^\\top \\mathbf{x}$ (transposto de $\\mathbf{w}$ vezes $\\mathbf{x}$) representa exatamente essa mesma soma ponderada (o produto escalar, tema da Aula 1.2). Somamos ainda um deslocamento chamado viés ($b$) para formar a pontuação $z$: se $z \\ge 0$, o neurônio responde $1$ ("sim"); se $z < 0$, responde $0$ ("não").',
          symbolGlossary: [
            {
              symbol: '\\hat{y}',
              meaning: 'Previsão do modelo (saída binária 0 ou 1)',
              intuition:
                'O "chapéu" sobre o $y$ sempre indica o valor previsto pela IA, para diferenciar do valor real $y$.',
            },
            {
              symbol: '\\sum_{i=1}^{n}',
              meaning: 'Somatório variando o índice $i$ de $1$ até $n$',
              intuition:
                'Atalho matemático para somar uma lista de termos: $\\sum_{i=1}^{3} w_i x_i = w_1 x_1 + w_2 x_2 + w_3 x_3$.',
            },
            {
              symbol: '\\mathbf{w}^\\top \\mathbf{x}',
              meaning: 'Produto escalar entre o vetor de pesos $\\mathbf{w}$ e o vetor de entradas $\\mathbf{x}$',
              intuition:
                'Notação compacta para a soma ponderada $\\sum_{i=1}^{n} w_i x_i$; o símbolo $^\\top$ (transposto) alinha os vetores para a multiplicação.',
            },
            {
              symbol: 'x_i',
              meaning: 'Valor da $i$-ésima característica (*feature*) de entrada',
              intuition:
                'Um atributo mensurável do problema — por exemplo, nota de um filme, idade ou brilho de um pixel.',
            },
            {
              symbol: 'w_i',
              meaning: 'Peso (*weight*) associado à entrada $x_i$',
              intuition:
                'Controla o quanto $x_i$ puxa a decisão para "sim" (peso positivo), "não" (peso negativo) ou é ignorada (peso zero).',
            },
            {
              symbol: 'b',
              meaning: 'Viés (*bias* ou intercepto)',
              intuition:
                'A predisposição inicial do neurônio antes de olhar as entradas — funciona como o nível mínimo de exigência para dizer "sim".',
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
              'Qual afirmação descreve corretamente os paradigmas de aprendizado dentro do Machine Learning?',
            options: [
              'No supervisionado usamos dados rotulados; no não supervisionado buscamos padrões sem rótulos; no autossupervisionado o dado gera o próprio alvo; no reforço aprende-se por recompensas.',
              'Todo algoritmo de Machine Learning exige pares explícitos de entrada e resposta correta preparados por humanos; sem rótulos manuais o modelo não consegue atualizar seus pesos.',
              'Programação tradicional e aprendizado supervisionado são idênticos, mudando apenas o fato de o segundo rodar exclusivamente em placas de vídeo e escrever código em Python.',
              'Aprendizado por reforço e aprendizado não supervisionado são sinônimos, pois ambos descartam funções objetivo e ajustam os parâmetros internos por sorteio aleatório.',
            ],
            correctIndex: 0,
            explanation:
              'Receber dados e respostas rotuladas descreve apenas o aprendizado supervisionado. O campo também inclui descoberta de padrões sem rótulos (não supervisionado), alvos gerados do próprio dado (autossupervisionado) e aprendizado via recompensas de um ambiente (por reforço).',
          },
          {
            question:
              'Por que o Perceptron clássico de uma única camada (Rosenblatt, 1957–1958) não consegue resolver o problema XOR?',
            options: [
              'Porque a regra de atualização de Rosenblatt foi projetada para números inteiros positivos e entra em loop infinito quando algum peso assume valor negativo.',
              'Porque o neurônio de McCulloch–Pitts não suportava mais de uma entrada simultânea, impedindo representar os pares $(x_1, x_2)$ no plano cartesiano.',
              'Porque um único neurônio linear traça apenas uma reta (hiperplano), e os pontos das duas classes no XOR não são linearmente separáveis.',
              'Porque a função degrau exige que o viés $b$ seja mantido fixo em zero durante o treinamento, o que obriga a fronteira de decisão a passar pela origem.',
            ],
            correctIndex: 2,
            explanation:
              'Um neurônio linear define uma única reta $\\mathbf{w}^\\top \\mathbf{x} + b = 0$. Como no XOR as classes ficam em diagonais opostas do quadrado unitário, nenhuma linha reta consegue separá-las — exigindo pelo menos uma camada oculta não linear.',
          },
          {
            question:
              'No Perceptron $\\hat{y} = \\text{step}(\\mathbf{w}^\\top \\mathbf{x} + b)$, qual é o papel do viés $b$?',
            options: [
              'Normalizar a soma ponderada $\\mathbf{w}^\\top \\mathbf{x}$ dividindo-a pelo total de exemplos do treino para evitar que $z$ cresça indefinidamente.',
              'Substituir os pesos $w_i$ quando alguma característica de entrada vem ausente, impedindo que a soma ponderada retorne erro numérico.',
              'Regular a velocidade com que os pesos $w_i$ são atualizados a cada erro cometido pelo modelo durante as épocas de treinamento.',
              'Deslocar a fronteira de decisão para longe da origem, funcionando como um limiar base que controla o quão fácil é o neurônio disparar.',
            ],
            correctIndex: 3,
            explanation:
              'O viés $b$ desloca o hiperplano de decisão para fora da origem. Sem $b$, toda fronteira linear seria obrigada a passar pelo ponto $(0,0)$, limitando o conjunto de padrões que o neurônio pode separar.',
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
            'Um vetor $\\mathbf{v} \\in \\mathbb{R}^d$ (lista ordenada de $d$ números reais, notação vista na Semana 0) é ao mesmo tempo um registro numérico para o computador e uma flecha saindo da origem para nossa intuição geométrica.',
            'O **Produto Escalar** ($\\mathbf{u} \\cdot \\mathbf{v}$) mede o alinhamento entre dois vetores — e é a operação central dentro do mecanismo de Attention dos Transformers.',
            'A **Similaridade de Cosseno** divide o produto escalar pelas normas, comparando apenas o *ângulo* (direção) e ignorando o comprimento (magnitude) dos vetores.',
            'Quando normalizamos vetores para comprimento $1$ (vetores unitários), produto escalar e similaridade de cosseno se tornam exatamente iguais.',
          ],
        },
        sections: [
          {
            title: 'O Que é um Vetor na IA? Da Seta na Física ao Embedding de Alta Dimensão',
            body: `Na escola, você talvez tenha visto vetores como setas de força ou velocidade em um plano $2\\text{D}$. Em Inteligência Artificial, um **vetor** $\\mathbf{v} \\in \\mathbb{R}^d$ (lê-se "pertence ao espaço de listas com $d$ números reais", revisado na Semana 0) é simplesmente uma lista ordenada de $d$ números que representa um objeto do mundo real:

- **Um cliente num banco:** $[\\text{idade}, \\text{renda}, \\text{tempo\\_de\\_conta}, \\text{score}] \\in \\mathbb{R}^4$.
- **Uma palavra ou frase (embedding):** um vetor denso em $\\mathbb{R}^{768}$ ou $\\mathbb{R}^{3072}$ onde cada coordenada captura padrões de uso aprendidos de texto.
- **Uma foto pequena $28 \\times 28$ em tons de cinza:** achatada em uma fila de $784$ intensidades de brilho em $\\mathbb{R}^{784}$.

Todo vetor tem duas propriedades vitais: **direção** (para onde aponta) e **magnitude ou norma** (o seu comprimento). A norma mais usada na IA é a **Norma Euclidiana ($L_2$)**, que nada mais é que o Teorema de Pitágoras generalizado para $d$ dimensões:

$$\\|\\mathbf{v}\\|_2 = \\sqrt{v_1^2 + v_2^2 + \\cdots + v_d^2}$$

Se dividirmos um vetor pela própria norma, obtemos um **vetor unitário** $\\hat{\\mathbf{v}} = \\frac{\\mathbf{v}}{\\|\\mathbf{v}\\|_2}$ com comprimento exatamente igual a $1$, preservando 100% da sua direção original.`,
            callout: {
              type: 'tip',
              title: 'Não Tente Imaginar 1.536 Dimensões Visualmente!',
              content:
                'Nenhum ser humano consegue visualizar um espaço 4D, muito menos 1.536D! O segredo na prática é desenhar a intuição em 2D ou 3D (flechas, ângulos e projeções) e confiar que as equações algébricas — soma, norma e produto escalar — funcionam de forma idêntica para qualquer dimensão $d$.',
            },
          },
          {
            title: 'Produto Escalar (Dot Product): O Termômetro de Alinhamento',
            body: `Se você pudesse escolher **uma única operação matemática** para explicar como redes neurais comparam representações, seria o **Produto Escalar** (*Dot Product*). Dados dois vetores $\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^d$, multiplicamos posição por posição e somamos tudo:

$$\\mathbf{u} \\cdot \\mathbf{v} = \\sum_{i=1}^{d} u_i v_i = \\|\\mathbf{u}\\|_2 \\, \\|\\mathbf{v}\\|_2 \\cos\\theta$$

Essa segunda igualdade — conectando álgebra (multiplicar e somar) com geometria (comprimentos e o ângulo $\\theta$ entre as setas) — revela o significado do sinal do produto escalar:

- **$\\mathbf{u} \\cdot \\mathbf{v} > 0$:** ângulo agudo ($\\theta < 90^\\circ$). Os vetores apontam em direções alinhadas.
- **$\\mathbf{u} \\cdot \\mathbf{v} = 0$:** ângulo reto ($\\theta = 90^\\circ$). Os vetores são **ortogonais** — sem projeção de um sobre o outro.
- **$\\mathbf{u} \\cdot \\mathbf{v} < 0$:** ângulo obtuso ($\\theta > 90^\\circ$). Os vetores apontam em sentidos geometricamente contrários (suas coordenadas tendem a ter sinais opostos).

**Atenção importante para embeddings de texto:** produto escalar (ou cosseno) negativo **não** significa "antônimos" no idioma! Palavras de sentidos opostos como *"quente"* e *"frio"* ou *"bom"* e *"ruim"* aparecem quase sempre nos mesmos contextos (*"o café está ___"*) e, por isso, costumam ter **similaridade de cosseno alta e positiva**.

Quando você estudar Transformers mais adiante neste curso, verá que o mecanismo de *Self-Attention* decide quais tokens de uma frase interagem mais entre si calculando exatamente produtos escalares entre vetores de consulta (*Query*) e chave (*Key*): $Q K^\\top$.`,
            callout: {
              type: 'math',
              title: 'Visão de Projeção Ortogonal',
              content:
                'Imagine a luz do sol brilhando perpendicularmente sobre a seta $\\mathbf{v}$. A sombra que a seta $\\mathbf{u}$ projeta sobre $\\mathbf{v}$ tem comprimento $\\|\\mathbf{u}\\|_2 \\cos\\theta$. Portanto, o produto escalar mede "o quanto de $\\mathbf{u}$ caminha na direção de $\\mathbf{v}$", escalado pelo tamanho de $\\mathbf{v}$.',
            },
          },
          {
            title: 'Similaridade de Cosseno vs. Distância Euclidiana: Quando o Tamanho Engana',
            body: `Suponha que você está construindo um sistema de busca semântica (como um banco vetorial para **RAG** — *Retrieval-Augmented Generation*). Considere dois textos sobre o mesmo assunto representados pela contagem das palavras "futebol" e "gol":

- **Documento A (um post curto):** menciona "futebol" 2 vezes e "gol" 1 vez $\\to \\mathbf{a} = [2, 1]$.
- **Documento B (um livro inteiro):** menciona "futebol" 200 vezes e "gol" 100 vezes $\\to \\mathbf{b} = [200, 100]$.

Se medirmos a **Distância Euclidiana** $\\|\\mathbf{a} - \\mathbf{b}\\|_2$, ela será grande ($\\approx 221.4$), enganando o buscador a achar que os textos não têm relação! Porém, note que $\\mathbf{b} = 100 \\cdot \\mathbf{a}$: ambos apontam **exatamente na mesma direção** ($\\theta = 0^\\circ$).

A **Similaridade de Cosseno** resolve isso dividindo o produto escalar pelas normas dos dois vetores. O resultado sempre mora no intervalo fechado $[-1, +1]$:
- **$+1$:** mesma direção exata ($\\theta = 0^\\circ$).
- **$0$:** perpendiculares ($\\theta = 90^\\circ$, sem sobreposição linear).
- **$-1$:** direções exatamente opostas no espaço vetorial ($\\theta = 180^\\circ$).

Em produção, bancos vetoriais modernos costumam normalizar todos os embeddings para norma $1$ no momento da indexação — assim, na hora da busca, basta calcular um produto escalar rápido para obter a similaridade de cosseno exata.`,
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
              'Tanto o produto escalar quanto a similaridade de cosseno ficam multiplicados por $5$, pois ambos crescem na mesma proporção que a norma.',
              'O produto escalar fica $5\\times$ maior, enquanto a similaridade de cosseno permanece exatamente igual.',
              'O produto escalar permanece constante porque o ângulo não mudou, mas a similaridade de cosseno cai $5\\times$ por causa da norma maior.',
              'Ambos permanecem idênticos, já que multiplicar por uma constante positiva só desloca a origem do espaço vetorial.',
            ],
            correctIndex: 1,
            explanation:
              'Multiplicar $\\mathbf{u}$ por $5$ estica o comprimento da flecha sem alterar sua direção: o produto escalar cresce $5\\times$, mas a norma $\\|\\mathbf{u}\\|_2$ no denominador também cresce $5\\times$, cancelando o fator na similaridade de cosseno.',
          },
          {
            question:
              'Dois vetores não nulos possuem produto escalar $\\mathbf{u} \\cdot \\mathbf{v} = -12$. O que podemos afirmar com certeza sobre eles?',
            options: [
              'Os dois vetores são perpendiculares entre si ($\\theta = 90^\\circ$), porém possuem coordenadas negativas em todas as dimensões.',
              'Se forem embeddings de palavras, os dois termos são obrigatoriamente antônimos no português (como "quente" e "frio").',
              'O ângulo entre eles é agudo (menor que $90^\\circ$), mas um dos vetores tem norma negativa maior que a do outro.',
              'O ângulo $\\theta$ entre eles é obtuso ($90^\\circ < \\theta \\le 180^\\circ$), indicando que apontam em sentidos geometricamente contrários.',
            ],
            correctIndex: 3,
            explanation:
              'Como as normas $\\|\\mathbf{u}\\|_2$ e $\\|\\mathbf{v}\\|_2$ são sempre positivas para vetores não nulos, $\\mathbf{u} \\cdot \\mathbf{v} < 0$ ocorre exatamente quando $\\cos\\theta < 0$, ou seja, ângulo obtuso. Em texto, porém, antônimos costumam ter cosseno positivo por compartilharem o mesmo contexto.',
          },
          {
            question:
              'Em qual condição calcular apenas o produto escalar $\\mathbf{u} \\cdot \\mathbf{v}$ devolve exatamente o mesmo número que a similaridade de cosseno?',
            options: [
              'Quando ambos os vetores têm norma $L_2$ igual a $1$ ($\\|\\mathbf{u}\\|_2 = \\|\\mathbf{v}\\|_2 = 1$).',
              'Quando os vetores pertencem ao plano bidimensional ($d = 2$) e todas as suas coordenadas são estritamente positivas.',
              'Quando a distância Euclidiana entre os dois vetores é igual à soma das suas coordenadas absolutas em cada dimensão.',
              'Quando os dois vetores são ortogonais entre si e pelo menos um deles possui todas as coordenadas iguais a zero.',
            ],
            correctIndex: 0,
            explanation:
              'Se $\\|\\mathbf{u}\\|_2 = 1$ e $\\|\\mathbf{v}\\|_2 = 1$, o denominador $\\|\\mathbf{u}\\|_2 \\|\\mathbf{v}\\|_2$ vale $1$, fazendo $\\text{sim}_{\\cos}(\\mathbf{u}, \\mathbf{v}) = \\mathbf{u} \\cdot \\mathbf{v}$.',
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
                'Boa parte dos erros iniciais em PyTorch e NumPy são incompatibilidades de dimensões (`ValueError: shapes (32,128) and (64,10) not aligned`). Crie desde já o hábito de comentar o shape esperado nas linhas críticas, como `# X: (B, 128), W: (128, 64) -> Y: (B, 64)`.',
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

- **Vetorização & GEMM:** o operador \`@\` chama bibliotecas altamente otimizadas em C/CUDA (*GEMM — General Matrix Multiplication*). Enquanto uma CPU executa poucas operações sequenciais complexas, uma GPU moderna combina milhares de núcleos paralelos de uso geral com centenas de unidades matriciais dedicadas: uma NVIDIA H100 (versão SXM), por exemplo, possui cerca de **16.896 núcleos CUDA** e **528 Tensor Cores** projetados para multiplicar blocos de matrizes em paralelo com alta vazão.
- **Transposição ($A^\\top$):** vira linhas em colunas e colunas em linhas. Se $A$ tem shape $(2, 3)$, então $A^\\top$ tem shape $(3, 2)$. Usamos \`.T\` o tempo todo para alinhar dimensões antes de multiplicar matrizes (como em $Q K^\\top$ na atenção dos Transformers).
- **Matriz Identidade ($I$):** uma matriz quadrada com $1$ na diagonal principal e $0$ no resto. Ela é o "número $1$" das matrizes: $AI = IA = A$ (não altera o espaço).
- **Broadcasting:** na equação \`Y = X @ W + b\`, \`X @ W\` tem shape \`(32, 64)\` e o viés \`b\` tem shape \`(64,)\`. Em vez de copiar \`b\` 32 vezes na memória, o NumPy/PyTorch estica virtualmente \`b\` para somá-lo a cada uma das 32 linhas automaticamente!`,
            callout: {
              type: 'fun',
              title: 'Do Videogame ao ChatGPT: A Mesma Matemática',
              content:
                'Para movimentar a câmera de um jogo 3D a dezenas de quadros por segundo, a GPU precisa multiplicar milhões de vértices 3D por matrizes de rotação e projeção $4 \\times 4$. Quando pesquisadores de IA perceberam que treinar redes neurais também era quase inteiramente multiplicação de matrizes grandes (como $8192 \\times 8192$), as placas de vídeo viraram o motor do Deep Learning moderno.',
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
              'Uma matriz `(128, 128)`, preservando a dimensão interna compartilhada.',
              'Erro de dimensão incompatível, pois `32` não coincide com `64`.',
              'Uma matriz `(32, 64)`, com 32 exemplos projetados em 64 saídas.',
              'Uma matriz `(64, 32)`, pois a multiplicação transpõe automaticamente os eixos.',
            ],
            correctIndex: 2,
            explanation:
              'Na multiplicação $(m \\times p) \\cdot (p \\times n)$, o miolo $p = 128$ casa e some, sobrando as pontas $(32, 64)$: 32 exemplos projetados em 64 novas características.',
          },
          {
            question:
              'Qual a diferença entre `A * B` e `A @ B` para duas matrizes $2 \\times 2$ no NumPy?',
            options: [
              '`A * B` multiplica elemento a elemento; `A @ B` faz o produto matricial (linha $\\times$ coluna).',
              '`A * B` calcula o produto matricial padrão e `A @ B` realiza a soma com broadcasting entre as linhas.',
              '`A * B` exige matrizes quadradas de mesma ordem, enquanto `A @ B` só opera sobre vetores 1D.',
              'Ambos calculam o mesmo resultado em matrizes $2 \\times 2$, mas `A @ B` ativa paralelismo em GPU.',
            ],
            correctIndex: 0,
            explanation:
              'O operador `*` aplica o produto de Hadamard (posição por posição), enquanto `@` realiza o produto matricial padrão da álgebra linear.',
          },
          {
            question:
              'Se uma imagem colorida RGB tem altura $224$ e largura $224$, qual tensor representa um lote (*batch*) de $16$ dessas imagens no formato `(B, C, H, W)`?',
            options: [
              'Um tensor 3D de shape `(16, 224, 224)`, pois os 3 canais RGB são somados num único brilho.',
              'Um tensor 4D de shape `(16, 3, 224, 224)`, separando lote, canais, altura e largura.',
              'Uma matriz 2D de shape `(48, 224)`, empilhando os 3 canais das 16 imagens na primeira dimensão.',
              'Um tensor 4D de shape `(3, 16, 224, 224)`, colocando os canais de cor antes do tamanho do lote.',
            ],
            correctIndex: 1,
            explanation:
              'No padrão `(B, C, H, W)` são 4 eixos nessa ordem: 16 imagens no lote (`B=16`), 3 canais de cor RGB (`C=3`), 224 linhas de altura (`H=224`) e 224 colunas de largura (`W=224`).',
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
          'Como uma rede com bilhões de pesos descobre, em uma única passagem de volta, para qual lado girar cada botão para diminuir o erro.',
        durationMin: 45,
        intuition: {
          hook: 'Imagine estar perdido no alto de uma montanha coberta por uma neblina tão fechada que você só enxerga um metro ao redor dos pés. Como você encontra o caminho até o vale mais baixo onde está o acampamento?',
          analogyTitle: 'O Montanhista no Nevoeiro',
          analogyBody:
            'Mesmo sem ver o mapa inteiro da montanha, você sente a inclinação do terreno sob a sola da bota! Se o chão sobe para o norte, você dá um passo para o sul. A **derivada** é exatamente essa inclinação em uma trilha de uma dimensão; o **gradiente** ($\\nabla L$) é uma bússola em terrenos de milhões de dimensões que sempre aponta para a **subida mais íngreme** — então, para descer o erro o mais rápido possível, basta caminhar no sentido oposto: **$-\\nabla L$**!',
          keyTakeaways: [
            'A derivada $f\'(x)$ mede a sensibilidade instantânea: "se eu mexer $x$ um tiquinho, quanto a saída $f(x)$ varia?".',
            'O vetor **gradiente** $\\nabla_{\\theta} L$ reúne todas as derivadas parciais e aponta para onde a perda *aumenta* mais rápido — por isso atualizamos pesos subtraindo $\\eta \\nabla_{\\theta} L$.',
            'A **Regra da Cadeia** multiplica sensibilidades locais em cascata através de camadas compostas — e é literalmente o que o Backpropagation faz no PyTorch e no JAX.',
            'A taxa de aprendizado (*learning rate* $\\eta$) controla o tamanho do passo: pequena demais avança devagar; grande demais faz o treino oscilar ou divergir.',
          ],
        },
        sections: [
          {
            title: 'O Que é uma Derivada? Sensibilidade Instantânea Sem Mistério',
            body: `Esqueça listas infinitas de fórmulas decoradas para provas. Em Inteligência Artificial, o essencial sobre a derivada cabe em uma ideia clara: **ela é o multiplicador de sensibilidade**.

Se a função de perda vale $L(w)$ e sua derivada em certo ponto é $\\frac{dL}{dw} = +4$, isso quer dizer que se você aumentar $w$ em um passo minúsculo de $+0.01$, o erro $L$ vai subir aproximadamente $4 \\times 0.01 = +0.04$. Formalmente, medimos essa taxa de variação num empurrãozinho $h \\to 0$:

$$f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$$

Geometricamente, $f'(x)$ é a **inclinação da reta tangente** à curva no ponto $x$:
- **$f'(x) > 0$:** a curva está subindo (para descer, diminua $x$).
- **$f'(x) < 0$:** a curva está descendo (para descer, aumente $x$).
- **$f'(x) = 0$:** o chão ficou plano! Em 1D, pode ser o fundo de um vale (**mínimo**), o topo de um morro (**máximo**) ou um **ponto de inflexão horizontal** (como $f(x) = x^3$ em $x = 0$, onde a curva fica plana por um instante e continua subindo). Em superfícies de duas ou mais dimensões ($\\nabla L = \\mathbf{0}$), o análogo é o **ponto de sela** (como $f(x, y) = x^2 - y^2$ na origem): o gradiente é zero, mas a superfície **sobe numa direção e desce em outra**.

Cinco regras básicas resolvem quase todo o cálculo elementar da IA:
- **Potência:** $\\frac{d}{dx}(x^n) = n x^{n-1}$ (e derivada de constante é $0$).
- **Exponencial:** $\\frac{d}{dx}(e^x) = e^x$.
- **Logaritmo natural:** $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$.
- **Regra da soma (linearidade):** $\\frac{d}{dx}[a\\,f(x) + b\\,g(x)] = a\\,f'(x) + b\\,g'(x)$.
- **Regra do produto:** $\\frac{d}{dx}[f(x)\\cdot g(x)] = f'(x)g(x) + f(x)g'(x)$.`,
            callout: {
              type: 'tip',
              title: 'O Truque do "Empurrãozinho" (Diferenças Finitas)',
              content:
                'Sempre que você derivar uma fórmula à mão e ficar em dúvida se errou um sinal, dá para checar numericamente em 1 linha de código: calcule $(L(w + \\epsilon) - L(w - \\epsilon)) / (2\\epsilon)$ com $\\epsilon = 10^{-5}$. Essa técnica se chama *Gradient Checking* e ajuda a evitar bugs silenciosos em derivadas manuais.',
            },
          },
          {
            title: 'Derivadas Parciais e o Vetor Gradiente ($\\nabla L$)',
            body: `Uma rede neural real não tem apenas um peso $w$ — ela tem milhões ou bilhões de parâmetros $\\theta = (w_1, w_2, \\dots, w_n)$. Como descobrir a parcela de culpa de **cada** peso no erro final?

Usamos a **derivada parcial** $\\frac{\\partial L}{\\partial w_i}$: congelamos mentalmente todos os outros pesos como se fossem números fixos e perguntamos apenas *"se eu mexer só no botão $w_i$, quanto o erro $L$ muda?"*.

Quando empilhamos todas as derivadas parciais em um único vetor do mesmo tamanho que $\\theta$, nasce o **Gradiente**:

$$\\nabla_{\\theta} L = \\begin{bmatrix} \\frac{\\partial L}{\\partial w_1}, & \\frac{\\partial L}{\\partial w_2}, & \\dots, & \\frac{\\partial L}{\\partial w_n} \\end{bmatrix}^\\top$$

Um teorema fundamental do cálculo multivariado garante que $\\nabla_{\\theta} L$ aponta sempre na direção de **crescimento mais rápido** de $L$. Logo, seu oposto $-\\nabla_{\\theta} L$ aponta na direção de **queda mais rápida**! É daí que vem a equação central da otimização em IA — o **Gradiente Descendente**:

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
            title: 'A Regra da Cadeia e a Derivada da Sigmoide',
            body: `Em uma rede neural profunda, o peso $w$ da primeira camada não toca diretamente na função de erro $L$: sua saída passa pela camada 2, pela camada 3, pela ativação, até finalmente virar a previsão $\\hat{y}$ e gerar a perda $L(\\hat{y})$. Temos funções encaixadas dentro de funções!

Como saber o impacto de mexer no primeiro botão lá no começo da rede? Pense em **três engrenagens conectadas**: se girar a engrenagem $A$ faz a engrenagem $B$ girar $2\\times$ mais rápido ($\\frac{\\partial B}{\\partial A} = 2$), e girar $B$ faz a engrenagem $C$ girar $3\\times$ mais rápido ($\\frac{\\partial C}{\\partial B} = 3$), então girar $A$ faz $C$ girar $3 \\times 2 = 6\\times$ mais rápido!

Essa multiplicação de sensibilidades locais é a **Regra da Cadeia**: para uma composição $f(g(x))$, temos $\\frac{d}{dx}f(g(x)) = f'(g(x))\\cdot g'(x)$. Veja um exemplo famoso que usaremos na Semana 3 — a **derivada da função sigmoide** $\\sigma(z) = \\frac{1}{1 + e^{-z}} = (1 + e^{-z})^{-1}$:

1. Chamamos a parte interna de $u = 1 + e^{-z}$, de modo que $\\sigma = u^{-1}$.
2. Pela regra da potência, $\\frac{d\\sigma}{du} = -u^{-2} = -\\frac{1}{(1 + e^{-z})^2}$.
3. Pelas regras da soma, exponencial e cadeia, $\\frac{du}{dz} = 0 + e^{-z}\\cdot(-1) = -e^{-z}$.
4. Multiplicando os dois elos:
$$\\sigma'(z) = \\left(-\\frac{1}{(1 + e^{-z})^2}\\right)(-e^{-z}) = \\frac{1}{1 + e^{-z}} \\cdot \\frac{e^{-z}}{1 + e^{-z}} = \\sigma(z)\\bigl(1 - \\sigma(z)\\bigr)$$
Note o truque final: $\\frac{e^{-z}}{1 + e^{-z}} = \\frac{(1 + e^{-z}) - 1}{1 + e^{-z}} = 1 - \\sigma(z)$.

Frameworks como PyTorch e JAX constroem automaticamente um *grafo computacional* das operações:
- **Passe para frente (Forward Pass):** calcula a saída e o erro $L$ da entrada até o fim.
- **Passe para trás (Backward Pass / Backpropagation):** começa em $\\frac{\\partial L}{\\partial L} = 1$ e caminha de trás para frente multiplicando as derivadas locais de cada operação até encontrar $\\frac{\\partial L}{\\partial w}$ para todos os pesos em uma única passagem eficiente!`,
            callout: {
              type: 'warning',
              title: 'Gradientes que Desaparecem ou Explodem',
              content:
                'Como o Backpropagation multiplica dezenas de derivadas locais em cadeia, se cada camada tiver derivada média $0.2$, após 20 camadas o sinal vira $0.2^{20} \\approx 10^{-14}$ (**Vanishing Gradient** — as primeiras camadas param de aprender!). Se for $2.0$, vira $2^{20} > 1.000.000$ (**Exploding Gradient** — gera `NaN`). Arquiteturas modernas lidam com isso usando conexões residuais (ResNet/Transformers) e normalização.',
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
              'Gradiente zero ocorre em mínimos globais, mínimos locais, máximos locais e **pontos de sela** (onde a superfície sobe em uma direção e desce em outra — muito comuns em redes profundas de alta dimensão). Por isso otimizadores modernos usam ruído de mini-lotes e momento para escapar de regiões planas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Durante o treinamento, calculamos que $\\frac{\\partial L}{\\partial w} = -12$ para um determinado peso $w$. O que o Gradiente Descendente fará com $w$?',
            options: [
              'Vai diminuir $w$, subtraindo $12\\eta$ porque um gradiente negativo sempre empurra o peso para baixo.',
              'Vai manter $w$ congelado até a próxima época, aguardando o gradiente mudar de sinal para positivo.',
              'Vai dividir $w$ por $12$, normalizando o passo pela magnitude absoluta do gradiente atual.',
              'Vai aumentar $w$, pois $w_{\\text{novo}} = w - \\eta(-12) = w + 12\\eta$.',
            ],
            correctIndex: 3,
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
              '$6x + 1$',
            ],
            correctIndex: 1,
            explanation:
              'Seja $u = 3x + 1$ e $f = u^2$. Pela Regra da Cadeia: $\\frac{df}{dx} = \\frac{df}{du} \\cdot \\frac{du}{dx} = (2u) \\cdot 3 = 6(3x + 1)$.',
          },
          {
            question:
              'Qual é o papel principal do algoritmo de Backpropagation em uma rede neural?',
            options: [
              'Escolher automaticamente a taxa de aprendizado ideal $\\eta$ e o número de camadas ocultas antes do início do treinamento.',
              'Atualizar os pesos somando uma fração do erro diretamente à saída, sem precisar calcular derivadas parciais locais.',
              'Aplicar a Regra da Cadeia de trás para frente no grafo computacional para obter o gradiente de todos os pesos.',
              'Substituir multiplicações matriciais por diferenças finitas numéricas para economizar memória RAM na GPU.',
            ],
            correctIndex: 2,
            explanation:
              'Backpropagation não é o otimizador em si — é o algoritmo eficiente baseado na Regra da Cadeia que calcula $\\nabla_{\\theta} L$ reutilizando derivadas intermediárias de trás para frente.',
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
            'Minimizar funções de perda famosas como MSE e Cross-Entropy não é chute arbitrário: a Cross-Entropy vem da NLL Bernoulli/Categórica, e o MSE equivale à NLL Gaussiana com variância fixa (a menos de constantes).',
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

Como $P(A, B) = P(A \\mid B)P(B) = P(B \\mid A)P(A)$, basta isolar $P(A \\mid B)$ para obter o célebre **Teorema de Bayes**, reescrito em termos de uma **Hipótese ($H$)** e uma **Evidência ($E$)**:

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
            body: `Uma **distribuição de probabilidade** descreve como a massa total de chance ($100\\% = 1$) se espalha entre todos os resultados possíveis. Dois números resumem qualquer distribuição: o **Valor Esperado (média)** $\\mathbb{E}[X]$ (o centro de equilíbrio) e a **Variância** $\\text{Var}(X) = \\mathbb{E}[(X - \\mu)^2]$ (o quanto os valores se espalham em torno da média). Na IA, três distribuições aparecem na maior parte dos modelos:

- **Distribuição de Bernoulli $\\text{Bern}(p)$:** modela uma moeda viciada com apenas dois resultados ($1$ com chance $p$, $0$ com chance $1 - p$). É o modelo probabilístico de toda **classificação binária** (spam ou não spam, fraude ou legítima).
- **Distribuição Categórica:** generaliza a moeda para um dado viciado de $K$ lados, onde $\\sum_{k=1}^K p_k = 1$. Quando um LLM prevê o próximo token entre dezenas de milhares de opções possíveis, sua camada final aplica a função **Softmax** para gerar uma distribuição Categórica sobre o vocabulário inteiro.
- **Distribuição Gaussiana (Normal) $\\mathcal{N}(\\mu, \\sigma^2)$:** a curva em sino definida pela média $\\mu$ e variância $\\sigma^2$:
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

Multiplicar $100.000$ probabilidades pequenas (como $0.1^{100000}$) estoura a precisão do computador e vira \`0.0\` (*underflow numérico*). A solução é aplicar o **logaritmo** (que cresce na mesma direção, preservando o ponto de máximo) e transformar produtos em somas:

$$\\log \\mathcal{L}(\\theta) = \\sum_{i=1}^{N} \\log P(x_i \\mid \\theta)$$

Como otimizadores costumam *minimizar* perdas, colocamos um sinal de menos na frente — criando a **Negative Log-Likelihood (NLL)**. Veja a conexão direta com as funções de perda mais usadas:
- **Ruído Gaussiano com variância fixa $\\sigma^2$:** se $y_i \\sim \\mathcal{N}(\\hat{y}_i, \\sigma^2)$, então $-\\ln p(y_i \\mid \\hat{y}_i) = \\frac{1}{2\\sigma^2}(y_i - \\hat{y}_i)^2 + \\frac{1}{2}\\ln(2\\pi\\sigma^2)$. Como $\\sigma^2$ é constante, os termos $\\frac{1}{2\\sigma^2}$ e $\\frac{1}{2}\\ln(2\\pi\\sigma^2)$ não mudam o ponto de mínimo — portanto minimizar a NLL Gaussiana com variância fixa equivale, **a menos de constantes**, a minimizar o **Erro Quadrático Médio (MSE)**.
- **Bernoulli ou Categórica:** minimizar a NLL resulta diretamente na **Cross-Entropy**.`,
            callout: {
              type: 'math',
              title: 'Por Que o Logaritmo é o Melhor Amigo do Engenheiro de IA?',
              content:
                'Porque $\\log(a \\cdot b) = \\log a + \\log b$! Além de evitar *underflow* numérico de produtos minúsculos, a derivada de uma soma é simplesmente a soma das derivadas — tornando os gradientes de mini-lotes estáveis e paralelizáveis.',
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
              'Porque $\\log$ preserva o ponto de máximo, converte produtos em somas e evita underflow numérico.',
              'Porque o logaritmo transforma probabilidades em números positivos maiores que $1$, acelerando a convergência do otimizador.',
              'Porque o produto de probabilidades viola a hipótese i.i.d. e só a soma logarítmica assume amostras independentes.',
              'Porque a derivada de um produto de probabilidades é sempre igual a zero quando há mais de duas variáveis no modelo.',
            ],
            correctIndex: 0,
            explanation:
              'Como $\\log$ é estritamente crescente, o $\\theta$ que maximiza $\\log \\mathcal{L}(\\theta)$ é exatamente o mesmo que maximiza $\\mathcal{L}(\\theta)$, mas somar logaritmos evita *underflow* para zero e facilita derivar.',
          },
          {
            question:
              'Qual distribuição de probabilidade modela a saída da camada final (Softmax) de um modelo de linguagem ao escolher o próximo token entre $50.000$ opções?',
            options: [
              'Distribuição de Bernoulli, que atribui probabilidades independentes entre $0$ e $1$ para cada palavra do vocabulário.',
              'Distribuição Gaussiana multivariada com média centrada no índice numérico da palavra anterior da frase.',
              'Distribuição Uniforme Contínua definida sobre o intervalo real $[0, 50.000]$ após exponenciação dos logits.',
              'Distribuição Categórica, que espalha massa de probabilidade somando $1$ entre $K$ classes mutuamente exclusivas.',
            ],
            correctIndex: 3,
            explanation:
              'A distribuição Categórica atribui uma probabilidade a cada uma de $K$ classes mutuamente exclusivas ($\\sum_{k=1}^K p_k = 1$), exatamente o que o Softmax produz sobre o vocabulário.',
          },
          {
            question:
              'Em um filtro de spam bayesiano, se 80% de todos os e-mails recebidos historicamente são spam ($P(\\text{Spam}) = 0.8$), esse valor $0.8$ representa qual termo do Teorema de Bayes?',
            options: [
              'A probabilidade a posteriori $P(\\text{Spam} \\mid \\text{Texto})$ após ler as palavras da mensagem.',
              'A probabilidade a priori $P(H)$, ou seja, a prevalência inicial antes de observar o e-mail atual.',
              'A verossimilhança $P(\\text{Texto} \\mid \\text{Spam})$ de encontrar palavras suspeitas na caixa de entrada.',
              'A constante normalizadora $P(E)$ que garante que as probabilidades finais somem exatamente $1$.',
            ],
            correctIndex: 1,
            explanation:
              'A prevalência histórica antes de ler o conteúdo de um novo e-mail específico é a probabilidade a priori $P(H)$.',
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
        title:
          'Entropia, Cross-Entropy e Divergência KL (Medindo Surpresa e Erro)',
        tagline:
          'Como Claude Shannon transformou "surpresa" em bits — e por que a mesma equação de 1948 treina todos os LLMs de 2026.',
        durationMin: 45,
        intuition: {
          hook: 'Se eu te contar que "amanhã o Sol vai nascer no leste", você não sente surpresa nenhuma (zero informação nova). Mas se eu disser "caiu neve em Copacabana no Carnaval", seu queixo cai! Como transformar o nível de surpresa em uma fórmula exata que ensina modelos de IA?',
          analogyTitle: 'O Jogo de Adivinhar Cartas em Menos Perguntas de Sim/Não',
          analogyBody:
            'Imagine um baralho de 8 cartas igualmente prováveis e você precisa descobrir a carta secreta usando perguntas de "sim ou não". Cortando o baralho pela metade a cada rodada, você gasta sempre 3 perguntas ($\\log_2 8 = 3$ bits). Agora suponha que a carta Ás apareça 90% das vezes: se você perguntar primeiro "É o Ás?", na maioria das rodadas acerta em 1 pergunta só! **Entropia** é o **limite inferior** do número médio de perguntas por símbolo conhecendo as probabilidades reais (limite atingível no caso geral apenas codificando **em bloco** vários sorteios juntos); **Cross-Entropy** é o limite médio usando a estratégia de um modelo imperfeito; e **Divergência KL** é exatamente o *desperdício extra* causado pela imprecisão do seu modelo!',
          keyTakeaways: [
            'A auto-informação $I(x) = -\\log P(x)$ mede surpresa: eventos certos ($P=1$) têm surpresa $0$; eventos raros têm surpresa alta.',
            '**Entropia $H(P)$** é o limite inferior do número médio de bits (ou perguntas sim/não) por símbolo — máxima na distribuição uniforme e zero num evento determinístico.',
            '**Cross-Entropy $H(P, Q)$** é a função de perda padrão da classificação e dos LLMs: para rótulos exatos (*one-hot*), simplifica-se para $-\\log Q(\\text{classe certa})$.',
            'Como $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ e $H(P)$ é fixo, minimizar Cross-Entropy equivale matematicamente a zerar a **Divergência KL** entre o modelo e a realidade.',
          ],
        },
        sections: [
          {
            title: 'Informação e Entropia de Shannon: A Matemática da Incerteza',
            body: `Em 1948, o engenheiro Claude Shannon fundou a Teoria da Informação com uma definição direta de **auto-informação (surpresa)** de observar um evento $x$ com probabilidade $P(x)$:

$$I(x) = -\\log_2 P(x)$$

Verifique como a intuição fecha perfeitamente:
- Se o evento é certo ($P = 1$): $-\\log_2(1) = 0$ bits (nenhuma surpresa).
- Se é uma cara numa moeda justa ($P = 0.5$): $-\\log_2(0.5) = 1$ bit de informação.
- Se é um evento raríssimo ($P = 1/1024$): $-\\log_2(1/1024) = 10$ bits (enorme surpresa!).

A **Entropia de Shannon** $H(P)$ é a *média ponderada da surpresa* de todos os eventos possíveis — e, pelo Teorema da Codificação de Fonte de Shannon, estabelece o **limite inferior** do número médio de perguntas sim/não (bits) por símbolo, atingível de modo geral apenas codificando **blocos** de vários símbolos juntos:

$$H(P) = -\\sum_{i=1}^{K} P(i) \\log_2 P(i)$$

Uma moeda justa $[0.5, 0.5]$ tem entropia máxima de $1.0$ bit (impossível prever com vantagem). Uma moeda viciada $[0.99, 0.01]$ tem entropia minúscula ($\\approx 0.08$ bits — quase previsível). Em modelos de linguagem, avaliamos a **Perplexidade** aplicando a exponencial correspondente à base usada na **cross-entropy média** por token ($H_{\\text{CE}}$): $\\text{PPL} = 2^{H_{\\text{CE}}}$ quando $H_{\\text{CE}}$ está em **bits** ($\\log_2$), ou $\\text{PPL} = e^{H_{\\text{CE}}}$ quando $H_{\\text{CE}}$ está em **nats** ($\\ln$). Ambas resultam no mesmo número: uma perplexidade de $10$ significa que, em média, o LLM se comporta com a mesma incerteza de escolher ao acaso entre $10$ tokens igualmente prováveis.`,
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
              'Entre as quatro distribuições sobre 4 classes abaixo, qual possui a **maior Entropia de Shannon**?',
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
              'A perda cresce rumo a $+\\infty$, punindo com força um erro confiante.',
              'A perda estabiliza no teto de $1.0$, assim como acontece com o erro quadrático médio.',
              'A perda se aproxima de $0$, porque multiplicar uma probabilidade pequena reduz o somatório.',
              'A perda fica negativa e passa a incentivar o otimizador a diminuir ainda mais $Q(c)$.',
            ],
            correctIndex: 0,
            explanation:
              'À medida que $Q(c) \\to 0^+$, $\\ln Q(c) \\to -\\infty$, logo $-\\ln Q(c) \\to +\\infty$. Essa punição forte gera gradientes vigorosos que corrigem erros confiantes muito melhor que o MSE.',
          },
          {
            question:
              'Por que minimizar a Cross-Entropy $H(P, Q)$ em relação aos parâmetros de $Q$ equivale a minimizar a Divergência KL $D_{\\text{KL}}(P \\| Q)$?',
            options: [
              'Porque $H(P)$ é sempre igual a zero em qualquer base de dados com exemplos rotulados por humanos.',
              'Porque a Divergência KL é simétrica e igual à metade da Cross-Entropy sempre que usamos logaritmo natural.',
              'Porque $D_{\\text{KL}}(P \\| Q)$ e $H(P, Q)$ utilizam exatamente a distância Euclidiana entre os vetores $P$ e $Q$.',
              'Porque $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ e $H(P)$ é constante em relação aos pesos de $Q$.',
            ],
            correctIndex: 3,
            explanation:
              'Ao derivar $H(P, Q) = H(P) + D_{\\text{KL}}(P \\| Q)$ em relação aos pesos $\\theta$ do modelo $Q$, a derivada da constante $H(P)$ é zero — portanto os gradientes de $H(P, Q)$ e $D_{\\text{KL}}(P \\| Q)$ são idênticos.',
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
  // SEMANA 3: Machine Learning Clássico, Otimização & Projeto Tabular
  // ============================================================================
  {
    id: 3,
    slug: 'machine-learning-otimizacao',
    phase: 'Fundações',
    title: 'Machine Learning Clássico, Otimização & Projeto Tabular',
    subtitle:
      'Da regressão, árvores e otimizadores modernos (AdamW) à avaliação rigorosa de modelos, aprendizado não supervisionado e um projeto tabular completo com pandas e scikit-learn.',
    estimatedHours: '14–18 horas',
    difficulty: 'Intermediário',
    accent: 'emerald',
    mathPrereq:
      'Semanas 1 e 2 (multiplicação matricial, gradientes, regra da cadeia, probabilidade e cross-entropy).',
    learningGoals: [
      'Construir e treinar Regressão Linear (MSE) e Regressão Logística (Sigmoide + BCE) do zero via Gradiente Descendente.',
      'Diagnosticar underfitting e overfitting pelo dilema Viés vs. Variância, aplicar regularização L1/L2, validação cruzada e evitar Data Leakage.',
      'Compreender Árvores de Decisão, Random Forest, Gradient Boosting, modelos tabulares modernos e otimizadores (SGD, Momentum, RMSProp, AdamW).',
      'Avaliar classificadores em bases desbalanceadas usando matriz de confusão, Precisão, Recall, F1, ROC-AUC, PR-AUC, ajuste de limiar e calibração.',
      'Aplicar aprendizado não supervisionado (K-Means, PCA/SVD, DBSCAN e detecção de anomalias) em dados sem rótulo.',
      'Conduzir um projeto tabular de ponta a ponta com pandas, scikit-learn, ColumnTransformer/Pipeline sem vazamento, impureza de Gini e auditoria de viés.',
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
            'A Regressão Linear prevê valores contínuos ($\\hat{y} = \\mathbf{w}^\\top \\mathbf{x} + b$) minimizando o Erro Quadrático Médio (MSE) — uma superfície convexa com mínimo único quando as colunas são linearmente independentes.',
            'Apesar do nome, a **Regressão Logística** é um modelo de **classificação** que passa a pontuação linear $z$ pela função Sigmoide $\\sigma(z)$ e treina com Binary Cross-Entropy (BCE).',
            'Tanto a Regressão Linear (MSE) quanto a Logística (Sigmoide + BCE) possuem gradientes com a mesma forma proporcional a $(\\hat{y} - y) \\cdot x$ — e com classes separáveis, a BCE pede regularização L2 para ter mínimo finito.',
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

Por que elevar o erro ao quadrado em vez de simplesmente somar $(\\hat{y}_i - y_i)$? Três razões práticas: (1) erros positivos ($+5$) e negativos ($-5$) não se cancelam; (2) erros grandes recebem punição quadrática muito maior; e (3) a função resultante é **suave e convexa** — e possui um **mínimo global único** sempre que as colunas de entrada (incluindo a coluna de $1$s do viés) são **linearmente independentes** (nenhuma coluna é combinação linear exata de outras). Se houver colinearidade perfeita (como repetir a mesma medida em metros e em centímetros), ainda existe mínimo global, mas há infinitos vetores de pesos que empatam no menor MSE.

Embora exista uma fórmula fechada chamada *Equação Normal* ($\\mathbf{w} = (X^\\top X)^{-1} X^\\top \\mathbf{y}$), guardar $X^\\top X$ exige memória $O(d^2)$ e resolver a inversão $d \\times d$ custa tempo $O(d^3)$ — inviável quando $d = 100.000$ features. Por isso, em grande escala usamos **Gradiente Descendente**, que escala de forma muito mais leve.`,
            callout: {
              type: 'tip',
              title: 'Regra de Ouro Prática: Padronize Suas Features (Z-Score)!',
              content:
                'Imagine treinar um modelo com duas colunas: `salário` (de 2.000 a 50.000 reais) e `número de filhos` (de 0 a 5). A diferença de escala de $10.000\\times$ estica a tigela do MSE numa ravina finíssima onde o Gradiente Descendente ziguezagueia lentamente. Transformar cada coluna para média $0$ e desvio padrão $1$ ($x_{\\text{norm}} = (x - \\mu)/\\sigma$) reduz esse achatamento — chegando a contornos circulares quando as features são descorrelacionadas — e acelera bastante a convergência!',
            },
          },
          {
            title: 'Regressão Logística: Apesar do Nome, é Classificação!',
            body: `O que acontece se tentarmos usar Regressão Linear para classificar e-mails em \`0\` (normal) ou \`1\` (spam)? Dois problemas: a reta prevê valores sem sentido como $-0.4$ ou $+2.7$, e um único exemplo extremo (*outlier*) desloca toda a fronteira de decisão.

A **Regressão Logística** resolve isso em dois passos:
1. Calcula a pontuação linear (chamada de *logit*): $z = \\mathbf{w}^\\top \\mathbf{x} + b$.
2. Passa $z$ pela função **Sigmoide** $\\sigma(z) = \\frac{1}{1 + e^{-z}}$, que mapeia $(-\\infty, +\\infty) \\to (0, 1)$:
   - Quando $z = 0$, $\\sigma(0) = 0.5$ (fronteira de decisão exata).
   - Quando $z \\gg 0$, $\\sigma(z) \\to 1$; quando $z \\ll 0$, $\\sigma(z) \\to 0$.

Como vimos na Semana 2, combinamos essa probabilidade $\\hat{p} = \\sigma(z)$ com a **Binary Cross-Entropy (BCE)**. Para um exemplo individual com perda $\\ell = -[y\\ln\\hat{p} + (1 - y)\\ln(1 - \\hat{p})]$, derivamos em relação a $\\hat{p}$:

$$\\frac{\\partial \\ell}{\\partial \\hat{p}} = -\\frac{y}{\\hat{p}} + \\frac{1 - y}{1 - \\hat{p}} = \\frac{\\hat{p} - y}{\\hat{p}(1 - \\hat{p})}$$

Lembra da derivada da sigmoide que demonstramos na Aula 2.1, $\\frac{\\partial \\hat{p}}{\\partial z} = \\sigma'(z) = \\hat{p}(1 - \\hat{p})$? Ao multiplicar os dois elos pela Regra da Cadeia, o fator $\\hat{p}(1 - \\hat{p})$ **se cancela exatamente**, sobrando $\\frac{\\partial \\ell}{\\partial z} = \\hat{p} - y$! Tirando a média sobre $N$ exemplos, obtemos os gradientes limpos:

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
- **Stochastic GD (SGD puro):** usa apenas **1 exemplo** por vez. Rápido e ruidoso, mas desperdiça o paralelismo das GPUs.
- **Mini-Batch GD (o padrão da indústria):** usa blocos de $32, 64, 256$ ou mais exemplos por passo. Entrega estimativas estáveis do gradiente e aproveita bem os núcleos paralelos da GPU.`,
            callout: {
              type: 'math',
              title: 'Convexidade, Classes Separáveis e o Gancho para a Regularização L2',
              content:
                'Tanto o MSE quanto a BCE são funções **convexas** (não prendem você em mínimos locais falsos). Porém, atenção a um detalhe real: quando as duas classes são **perfeitamente separáveis** — como no próprio exemplo de spam abaixo ($x \\le 1$ normal e $x \\ge 2$ spam) — a BCE pura **não tem mínimo finito**! Para empurrar $\\sigma(z)$ para exatamente $0$ e $1$, o otimizador faz $|w|$ e $|b|$ crescerem rumo ao infinito a cada época. É por isso que, na prática, quase sempre adicionamos **regularização L2** (tema da Aula 3.2) à Regressão Logística: ela impõe um freio aos pesos e garante um mínimo finito e único.',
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
            'Implementamos os dois modelos completos sem bibliotecas de ML — apenas derivadas exatas e Gradiente Descendente em Python + NumPy. Note que a base de spam é linearmente separável; por isso interrompemos em 200 passos (na Aula 3.2 adicionaremos regularização L2 para manter os pesos finitos).',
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
              '$0.0$, indicando certeza de pertencer à classe negativa.',
              '$0.5$, indicando igual probabilidade entre as duas classes.',
              '$1.0$, porque $e^0 = 1$ no denominador da função logística.',
              '$-1.0$, que marca o ponto médio do intervalo da tangente.',
            ],
            correctIndex: 1,
            explanation:
              'Substituindo $z = 0$: $\\sigma(0) = \\frac{1}{1 + e^0} = \\frac{1}{1 + 1} = 0.5$. Acima disso ($z > 0$), $\\hat{p} > 0.5$; abaixo ($z < 0$), $\\hat{p} < 0.5$.',
          },
          {
            question:
              'Por que geralmente preferimos Gradiente Descendente à Equação Normal $\\mathbf{w} = (X^\\top X)^{-1} X^\\top \\mathbf{y}$ quando o dataset tem $100.000$ features?',
            options: [
              'Porque a Equação Normal só aceita uma única coluna de entrada e falha sempre que há mais de duas variáveis explicativas.',
              'Porque a Equação Normal maximiza o erro quadrático médio em vez de minimizá-lo quando existem valores negativos em $X$.',
              'Porque armazenar $X^\\top X$ exige memória $O(d^2)$ e inverter a matriz $d \\times d$ custa tempo $O(d^3)$, inviável para $d$ grande.',
              'Porque o Gradiente Descendente dispensa escolher taxa de aprendizado e encontra sempre a solução exata em uma única iteração.',
            ],
            correctIndex: 2,
            explanation:
              'A matriz $X^\\top X$ tem $d \\times d$ entradas (memória $O(d^2)$) e resolvê-la diretamente escala em tempo $O(d^3)$. Para $d = 100.000 = 10^5$, isso exige dezenas de gigabytes só para a matriz e da ordem de $10^{15}$ operações.',
          },
          {
            question:
              'O que ocorre normalmente quando treinamos Regressão Linear com Gradiente Descendente usando uma feature na escala de $0$ a $1.000.000$ e outra de $0$ a $1$, sem padronização?',
            options: [
              'As curvas de nível ficam muito alongadas, forçando taxa de aprendizado pequena e convergência lenta.',
              'A função de perda MSE deixa de ser convexa e passa a criar dezenas de mínimos locais artificiais.',
              'O algoritmo zera automaticamente o peso da coluna menor porque o seu gradiente fica invisível ao otimizador.',
              'O treino converge mais rápido, pois a coluna de maior escala domina a direção correta logo no primeiro passo.',
            ],
            correctIndex: 0,
            explanation:
              'Escalas muito desproporcionais esticam as curvas de nível em elipses estreitas, fazendo o gradiente oscilar na direção de maior escala enquanto avança devagar na outra.',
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
            body: `Quando um modelo faz overfitting, seus pesos costumam explodir para valores muito grandes positivos e negativos (como $+1200$ e $-1198$) tentando se cancelar e contorcer a curva para passar por cada pontinho de ruído. A **Regularização** corta esse mal pela raiz adicionando uma penalidade pelo tamanho dos pesos diretamente na função de perda:

- **Regularização L2 (Ridge):** soma $\\lambda \\sum_{j=1}^d w_j^2$ à perda. Como eleva ao quadrado, pune com mais força pesos muito grandes e puxa todos os pesos suavemente para perto de zero — gerando funções lisas e estáveis. Atenção à diferença sutil que veremos na Aula 3.3: no **SGD puro**, somar penalidade L2 na perda coincide matematicamente com o *weight decay* (encolher pesos diretamente a cada passo); porém, em otimizadores adaptativos como o **Adam**, os dois deixam de ser equivalentes — motivo pelo qual o AdamW desacopla o *weight decay*.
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
                'Se o seu modelo atingiu 99,7% de acurácia na primeira tentativa prevendo inadimplência ou movimentos de ações, NÃO comemore ainda — pare tudo e faça uma auditoria de Data Leakage! Com muita frequência, alguma pista do gabarito ou do futuro vazou para as features de entrada.',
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
              'Underfitting (viés alto) — remover a regularização atual e adicionar novas features polinomiais de grau mais elevado.',
              'Taxa de aprendizado baixa demais — manter o modelo idêntico e apenas triplicar o número de épocas sobre o mesmo treino.',
              'Ruído irredutível dominante — trocar o conjunto de validação pelo conjunto de teste para obter uma nota mais estável.',
              'Overfitting (variância alta) — coletar mais dados, aumentar regularização (L1/L2) ou simplificar o modelo.',
            ],
            correctIndex: 3,
            explanation:
              'Um erro minúsculo no treino combinado com erro alto na validação é a assinatura clássica de overfitting (alta variância). Mais dados, regularização ou menos complexidade fecham essa lacuna.',
          },
          {
            question:
              'Qual é a principal diferença prática entre a regularização L1 (Lasso) e a L2 (Ridge)?',
            options: [
              'L1 só se aplica a modelos de classificação binária com BCE, enquanto L2 é exclusiva de regressão linear com MSE.',
              'L1 tende a zerar pesos irrelevantes (esparsidade), enquanto L2 encolhe os pesos suavemente para perto de zero.',
              'L2 dispensa o ajuste do hiperparâmetro $\\lambda$, enquanto L1 exige um valor diferente de $\\lambda$ para cada coluna.',
              'L1 penaliza apenas o viés $b$ para evitar deslocamento, enquanto L2 penaliza somente a variância das entradas $X$.',
            ],
            correctIndex: 1,
            explanation:
              'A geometria com quinas nos eixos da norma $L_1$ produz soluções esparsas com vários pesos exatamente nulos, sendo útil para seleção de variáveis; já a norma $L_2$ distribui e encolhe os pesos suavemente.',
          },
          {
            question:
              'Qual dos cenários abaixo configura um erro grave de **Data Leakage**?',
            options: [
              'Dividir os dados em 70% treino, 15% validação e 15% teste antes de calcular qualquer média, mediana ou codificação.',
              'Usar Validação Cruzada 5-Fold sobre o conjunto de treino para escolher o hiperparâmetro $\\lambda$ sem olhar o teste.',
              'Incluir no treino de cancelamento (churn) a coluna "data_envio_pesquisa_de_cancelamento", criada só após o cliente sair.',
              'Ajustar o `StandardScaler` com `.fit_transform()` apenas no treino e aplicar somente `.transform()` nos dados de teste.',
            ],
            correctIndex: 2,
            explanation:
              'Usar uma variável gerada *após* o evento-alvo acontecer vaza diretamente a resposta do futuro para o modelo — na hora da previsão real essa coluna ainda não existe.',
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
        title:
          'Árvores, Gradient Boosting e Otimizadores Modernos (SGD, Momentum, AdamW)',
        tagline:
          'A força de árvores e Gradient Boosting em dados tabulares (junto a modelos fundacionais como TabPFN) e os otimizadores que treinam redes neurais modernas (AdamW e Muon).',
        durationMin: 50,
        intuition: {
          hook: 'Por que em problemas de planilhas bancárias, fraude e precificação (dados tabulares), modelos de Árvores ainda competem no topo — e por que, ao passar para LLMs e imagens, quase todo laboratório usa otimizadores como AdamW?',
          analogyTitle: 'O Comitê em Fila e a Bola de Boliche com Amortecedor',
          analogyBody:
            'Uma **Árvore de Decisão** é um fluxograma de perguntas simples ("Renda > 5.000?"). O **Random Forest** junta centenas de árvores independentes e faz uma votação democrática. Já o **Gradient Boosting** é uma equipe de revisão em fila: a 1ª árvore faz uma previsão inicial; a 2ª estuda *exclusivamente os erros* deixados pela 1ª para corrigi-los; a 3ª corrige o que ainda sobrou, e assim por diante! Já na hora de treinar redes neurais, imagine uma bola rolando por um desfiladeiro estreito: o **SGD** anda a passo seco sem memória e bate nas paredes; o **Momentum** dá massa de bola de boliche que amortece o ziguezague e acelera no fundo do vale; e o **AdamW** é um veículo com inércia *e* ajuste automático de marcha independente para cada dimensão!',
          keyTakeaways: [
            '**Random Forest (Bagging)** reduz a variância treinando muitas árvores profundas em paralelo; **Gradient Boosting** reduz o viés treinando árvores rasas em sequência sobre o gradiente negativo da perda.',
            'Em dados tabulares (SQL/CSV), **LightGBM, XGBoost e CatBoost** continuam muito fortes, enquanto **modelos fundacionais tabulares** (como o **TabPFN**) têm liderado em bases pequenas.',
            '**Momentum** acumula uma média exponencial dos gradientes passados para cancelar oscilações em ravinas estreitas e acelerar em direções consistentes.',
            '**AdamW** une Momentum, taxa adaptativa, correção de viés inicial e **weight decay desacoplado** — padrão em Transformers, hoje complementado por otimizadores matriciais como o **Muon**.',
          ],
        },
        sections: [
          {
            title: 'Árvores de Decisão, Random Forest, Gradient Boosting e Modelos Tabulares',
            body: `Uma **Árvore de Decisão** particiona o espaço fazendo perguntas sequenciais sobre uma feature por vez (ex.: \`idade <= 30\`). Em cada nó, ela testa possíveis cortes e escolhe aquele que deixa os grupos resultantes mais "puros" — maximizando a redução de Entropia ou de **Impureza de Gini** $G = 1 - \\sum_k p_k^2$ em classificação (que calcularemos à mão na Aula 3.6), ou a redução de variância em regressão.

O problema de uma única árvore profunda é sua **variância altíssima**: mudar 5% dos dados altera toda a árvore. Combinando centenas de árvores (*Ensembles*), nascem dois pilares clássicos:

- **Random Forest (Bagging):** treina dezenas ou centenas de árvores independentes em amostras sorteadas com reposição (*bootstrap*) e sorteando subconjuntos aleatórios de colunas em cada corte. A média das previsões reduz muito a variância sem sacrificar o poder de expressão.
- **Gradient Boosting (XGBoost, LightGBM, CatBoost):** em vez de treinar árvores em paralelo, constrói o modelo de forma **aditiva e sequencial**:
$$F_m(x) = F_{m-1}(x) + \\eta \\, h_m(x)$$
A sacada está no nome *Gradient*: cada nova árvore rasa $h_m(x)$ é treinada para aproximar o **gradiente negativo da perda** em relação às previsões atuais ($r_i = -\\frac{\\partial L}{\\partial F_{m-1}(x_i)}$) — no caso do MSE, esse gradiente negativo é **proporcional ao resíduo** $y_i - F_{m-1}(x_i)$ (sendo exatamente igual a ele quando usamos a forma $\\frac{1}{2}(y_i - F)^2$).

Por lidarem bem com escalas mistas, valores ausentes e fronteiras em degrau, modelos de Gradient Boosting continuam muito fortes em dados tabulares (especialmente em bases médias e grandes). Em paralelo, a paisagem avançou: em **bases tabulares pequenas**, **modelos fundacionais tabulares** baseados em Transformers — como o **TabPFN**, que faz aprendizado em contexto diretamente sobre a tabela — têm liderado benchmarks recentes.`,
            callout: {
              type: 'tip',
              title: 'Heurística de Engenharia para Escolher a Família de Modelos',
              content:
                'Regra prática para começar bem: em **dados tabulares estruturados** (CSV, SQL), comece com **LightGBM / XGBoost / CatBoost** — e, se a tabela for pequena (alguns milhares de linhas), vale testar também um modelo fundacional tabular como o **TabPFN**. Para **dados não estruturados** (texto, áudio, imagem, vídeo), vá para **Deep Learning (Transformers / Difusão)**.',
            },
          },
          {
            title: 'Por Que o SGD Puro Sofre: Ravinas Estreitas e Momentum',
            body: `Quando saímos de modelos lineares simples e entramos em redes neurais profundas com milhões de parâmetros, a superfície de perda deixa de ser uma tigela redonda e vira uma paisagem cheia de **ravinas estreitas** — muito íngremes em uma direção (grande curvatura) e quase planas em outra (baixa curvatura).

O que acontece com o **SGD puro** ($\\theta_t = \\theta_{t-1} - \\eta g_t$) dentro de uma ravina?
- Se a taxa $\\eta$ for alta, ele quica violentamente entre as paredes íngremes e diverge.
- Se baixarmos $\\eta$ para sobreviver às paredes, ele avança a passos lentos ao longo do fundo plano da ravina.

A solução elegante é o **Momentum** (Polyak, 1964), que acumula um vetor de velocidade $v_t$ combinando a inércia passada ($\\beta \\approx 0.9$) com o gradiente atual $g_t$:

$$v_t = \\beta v_{t-1} + g_t, \\qquad \\theta_t = \\theta_{t-1} - \\eta v_t$$

Nas paredes íngremes, os gradientes alternam entre positivo e negativo e **se cancelam** na média da velocidade! Já ao longo do vale, o gradiente aponta sempre para o mesmo lado, **somando velocidade** e acelerando em direção ao mínimo.`,
            callout: {
              type: 'fun',
              title: 'Física Real Dentro do Seu Código',
              content:
                'A analogia da bola de boliche tem base física direta: a equação do Momentum é **uma discretização** da segunda lei de Newton para uma partícula com massa rolando num campo de potencial $L(\\theta)$ sob atrito viscoso controlado por $\\beta$.',
            },
          },
          {
            title: 'Taxas Adaptativas: RMSProp, Adam, AdamW e Muon',
            body: `Em redes neurais e LLMs, diferentes parâmetros têm frequências e magnitudes de gradiente muito diferentes (pense no embedding da palavra comum "de" comparado à palavra rara "ornitorrinco"). Usar a mesma taxa de aprendizado $\\eta$ para todos é subótimo.

1. **RMSProp:** mantém uma média móvel exponencial do **quadrado dos gradientes** $v_t = \\beta_2 v_{t-1} + (1 - \\beta_2) g_t^2$ e divide o passo por $\\sqrt{v_t} + \\epsilon$. Dimensões com gradientes agitados têm o passo freado automaticamente; dimensões quietas ganham um impulso!
2. **Adam (*Adaptive Moment Estimation*):** combina o melhor dos dois mundos — **Momentum** no 1º momento ($m_t$, média dos gradientes) + **RMSProp** no 2º momento ($v_t$, energia dos gradientes) + uma **correção de viés** ($\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}$ e $\\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}$) essencial nos primeiros passos porque $m_0$ e $v_0$ começam zerados!
3. **AdamW (o Padrão Amplo de LLMs):** em 2017, Loshchilov e Hutter mostraram uma falha sutil no Adam original: quando você coloca regularização L2 dentro da função de perda, o termo $\\lambda \\theta$ acaba dividido por $\\sqrt{\\hat{v}_t}$, enfraquecendo o freio exatamente nos pesos com gradientes grandes! O **AdamW** corrige isso **desacoplando o weight decay** diretamente na atualização dos pesos: $(1 - \\eta \\lambda)\\theta_{t-1}$. Combinado com *warmup* linear e decaimento cosseno da taxa de aprendizado, o AdamW tornou-se a base padrão no treino de redes modernas.
4. **Além do AdamW — o otimizador Muon:** na fronteira do pré-treino de redes neurais e LLMs, ganhou destaque o **Muon** (*MomentUm Orthogonalized by Newton-Schulz*), que ortogonaliza a matriz de atualização de momentum para camadas lineares ocultas (geralmente combinado com AdamW nas camadas de embedding e saída), acelerando a convergência em muitos regimes de treino.`,
            callout: {
              type: 'warning',
              title: 'Regra Prática de Deep Learning: AdamW + Warmup',
              content:
                'Ao treinar Transformers ou redes profundas modernas, prefira **AdamW** em vez de Adam clássico (com valores iniciais clássicos como $\\beta_1 = 0.9$, $\\beta_2 = 0.999$ ou $0.95$ em LLMs, e `weight_decay` entre `0.01` e `0.1`). E não esqueça de usar **learning rate warmup** no início: ele evita que os primeiros passos ruidosos estraguem os pesos antes que $m_t$ e $v_t$ estabilizem.',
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
            myth: 'Redes neurais genéricas (MLPs) sempre derrotam Gradient Boosting em planilhas e bancos SQL.',
            reality:
              'Em dados tabulares de tamanho médio e grande, modelos de Gradient Boosting (XGBoost, LightGBM, CatBoost) continuam muito competitivos em precisão e custo computacional. Já em bases tabulares pequenas, modelos fundacionais tabulares especializados como o TabPFN têm liderado benchmarks recentes.',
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
              'Random Forest treina árvores independentes em paralelo para reduzir variância; Gradient Boosting treina árvores rasas em sequência corrigindo erros anteriores para reduzir viés.',
              'Random Forest exige padronização Z-score em todas as colunas numéricas antes do treino; Gradient Boosting dispensa qualquer função de perda diferenciável para escolher cortes.',
              'Random Forest usa regressões lineares dentro de cada folha para combinar resultados; Gradient Boosting empilha camadas de redes neurais profundas sobre a tabela inteira.',
              'Gradient Boosting escolhe os pontos de corte completamente ao acaso em paralelo; Random Forest ordena as árvores em fila somando apenas o último resíduo da amostra.',
            ],
            correctIndex: 0,
            explanation:
              'Bagging (Random Forest) usa paralelismo e média para estabilizar árvores de alta variância; Boosting constrói um modelo forte sequencialmente ajustando o gradiente negativo da perda a cada rodada.',
          },
          {
            question:
              'Por que o algoritmo Adam/AdamW aplica a correção de viés $\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}$ e $\\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t}$?',
            options: [
              'Para impedir que a taxa de aprendizado global $\\eta$ fique negativa caso os gradientes invertam de sinal em duas iterações consecutivas.',
              'Para zerar automaticamente pesos pouco importantes de forma equivalente à regularização L1 (Lasso) durante a fase inicial do treinamento.',
              'Porque $m_0$ e $v_0$ começam zerados; sem essa divisão, as médias móveis ficam puxadas para zero nos primeiros passos.',
              'Para converter a função de perda MSE em Cross-Entropy binária sempre que o tamanho do mini-lote for menor que 64 exemplos.',
            ],
            correctIndex: 2,
            explanation:
              'Quando $t$ é pequeno (especialmente com $\\beta_2 = 0.999$), $v_1 = 0.001 g_1^2$ subestima fortemente o gradiente real ao quadrado. Dividir por $1 - \\beta_2^t$ remove esse viés inicial e se aproxima de $1$ conforme $t$ cresce.',
          },
          {
            question:
              'O que o **AdamW** faz de diferente em relação ao Adam original que o tornou o otimizador padrão em LLMs e Transformers?',
            options: [
              'Remove o termo de Momentum ($m_t$) da atualização para cortar pela metade o consumo de memória VRAM durante o treinamento.',
              'Desacopla o *weight decay* direto nos pesos, evitando que ele seja distorcido pela escala adaptativa $\\sqrt{\\hat{v}_t}$.',
              'Substitui o segundo momento $v_t$ pela matriz Hessiana exata da rede inteira, eliminando a necessidade de escolher $\\eta$.',
              'Executa o Gradiente Descendente estritamente com mini-lote de tamanho $1$ para garantir convergência em superfícies não convexas.',
            ],
            correctIndex: 1,
            explanation:
              'O "W" de AdamW significa *Decoupled Weight Decay*: aplicar $(1 - \\eta\\lambda)\\theta_{t-1}$ diretamente fora do passo adaptativo garante regularização consistente em todos os parâmetros.',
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
        title:
          'Avaliação de Modelos: Matriz de Confusão, F1, ROC/PR-AUC e Calibração',
        tagline:
          'Por que 99% de acurácia pode esconder um modelo inútil — e como escolher métricas, limiares e calibração alinhados ao risco real.',
        durationMin: 45,
        intuition: {
          hook: 'Um detector de fraude em cartões exibe orgulhosamente **99,5% de acurácia**. Parece excelente — até você descobrir que apenas 0,5% das compras são fraudes e que o sistema simplesmente responde "legítima" para 100% das transações!',
          analogyTitle: 'O Detector de Metais no Aeroporto',
          analogyBody:
            'Pense no detector de metais na fila de embarque. Se você aumentar demais a sensibilidade, ele apita para qualquer botão de calça (**falso alarme**) e gera filas enormes; se baixar demais, deixa passar objetos perigosos (**omissão grave**). Avaliar um classificador não é buscar um número mágico único: é comparar o modelo contra um **baseline** simples, medir os dois tipos de erro separadamente, ajustar o **limiar de sensibilidade** conforme o custo de cada erro e conferir se as probabilidades anunciadas refletem frequências reais.',
          keyTakeaways: [
            'Comece sempre por um **baseline** trivial (ex.: prever a classe majoritária): em classes desbalanceadas, a acurácia sozinha engana facilmente.',
            'A **Matriz de Confusão** separa quatro resultados (VP, FP, FN, VN), de onde nascem **Precisão**, **Recall** e **F1-Score** — que mudam conforme o **limiar de decisão** $\\tau$.',
            '**ROC-AUC** avalia a capacidade de ordenação em todos os limiares, mas em eventos raros deve ser acompanhada pela **PR-AUC**, que não se dilui no grande volume de negativos.',
            'Ordenar bem não basta quando decisões usam probabilidades: a **calibração** (medida pelo **Brier Score** e por curvas de confiabilidade) garante que "70% de chance" signifique cerca de 70% na prática.',
          ],
        },
        sections: [
          {
            title: 'Baseline e a Armadilha da Acurácia em Classes Desbalanceadas',
            body: `Antes de comemorar qualquer resultado de Machine Learning, pergunte: **qual nota um sistema bobo tira neste problema?** Essa referência mínima chama-se **baseline** (linha de base). Em classificação, o baseline mais comum prevê sempre a classe mais frequente (no scikit-learn, \`DummyClassifier(strategy="most_frequent")\`); em regressão, prevê sempre a média do treino.

Considere um banco com **1.000 transações**, das quais **5 são fraudes** (classe positiva, $1$) e **995 são legítimas** (classe negativa, $0$). Um baseline que nunca aciona o alerta acerta $995/1000 = 99{,}5\\%$ de **acurácia** (proporção total de acertos) — mas captura **zero** fraudes!

Para enxergar onde o modelo acerta e onde falha, abrimos a **Matriz de Confusão**, uma tabela $2 \\times 2$ que cruza a realidade com a previsão:
- **Verdadeiro Positivo (VP / *TP*):** era fraude e o modelo alertou corretamente.
- **Falso Positivo (FP):** era legítima, mas o modelo deu alarme falso (erro de excesso de zelo).
- **Falso Negativo (FN):** era fraude, mas o modelo deixou passar (omissão).
- **Verdadeiro Negativo (VN / *TN*):** era legítima e o modelo aprovou corretamente.

Em problemas com **classes desbalanceadas** (fraude, doenças raras, falhas industriais, cliques em anúncios), a quantidade enorme de VN infla a acurácia e esconde os FN e FP. Só a matriz de confusão e as métricas derivadas dela mostram o quadro real.`,
            callout: {
              type: 'warning',
              title: 'Nunca Reporte Apenas Acurácia em Bases Desbalanceadas',
              content:
                'A acurácia só resume bem um classificador quando as classes têm proporções parecidas **e** um falso positivo custa praticamente o mesmo que um falso negativo. Sempre informe o desempenho do baseline ao lado do seu modelo.',
            },
          },
          {
            title: 'Precisão, Recall, F1 e a Escolha do Limiar de Decisão',
            body: `Da Matriz de Confusão saem três métricas que você usará em quase todo projeto de classificação:

- **Precisão (*Precision*):** $\\frac{\\text{VP}}{\\text{VP} + \\text{FP}}$. Responde: *"Entre todos os alertas disparados, qual fração era positiva de verdade?"* Alta precisão significa poucos alarmes falsos.
- **Recall (Revocação ou Sensibilidade):** $\\frac{\\text{VP}}{\\text{VP} + \\text{FN}}$. Responde: *"Entre todos os casos positivos reais, qual fração o modelo conseguiu encontrar?"* Alto recall significa poucas omissões.
- **F1-Score:** a **média harmônica** entre Precisão e Recall, $F_1 = \\frac{2 P R}{P + R}$. Diferente da média aritmética, a média harmônica despenca se qualquer uma das duas for baixa: se $P = 1{,}0$ e $R = 0{,}02$, a média simples daria $0{,}51$, mas $F_1 \\approx 0{,}039$!

Modelos probabilísticos (como Regressão Logística ou Gradient Boosting) devolvem uma nota $\\hat{p} \\in [0, 1]$, e não $0$ ou $1$ diretamente. Só obtemos a classe prevista quando escolhemos um **limiar de decisão (*threshold* $\\tau$)** — prevendo $1$ se $\\hat{p} \\ge \\tau$:
- **Subir $\\tau$ (ex.: para $0{,}8$):** o modelo só dispara com muita convicção $\\to$ **Precisão sobe**, **Recall cai**.
- **Baixar $\\tau$ (ex.: para $0{,}2$):** o modelo dispara com sinais mais fracos $\\to$ **Recall sobe**, **Precisão cai**.

O padrão $\\tau = 0{,}5$ raramente é o ótimo de negócio! Na triagem médica de uma doença grave, um FN pode custar uma vida (priorize Recall baixando $\\tau$); já no bloqueio automático de contas bancárias sem revisão humana, um FP prejudica clientes inocentes (exija Precisão alta subindo $\\tau$).`,
            callout: {
              type: 'tip',
              title: 'Separe Prever Probabilidades de Tomar a Decisão',
              content:
                'Primeiro treine o modelo para estimar boas probabilidades. Depois, no conjunto de **validação** (nunca no teste!), escolha o limiar $\\tau$ que minimiza o custo real de FP e FN do seu problema.',
            },
          },
          {
            title: 'Curvas ROC-AUC e PR-AUC: Avaliando Todos os Limiares de Uma Vez',
            body: `Se Precisão, Recall e F1 dependem do limiar $\\tau$, como comparar dois modelos de forma justa *antes* de fixar um corte? Variando $\\tau$ de $1$ até $0$ e traçando duas curvas complementares:

1. **Curva ROC e ROC-AUC:** cruza a **Taxa de Verdadeiros Positivos** ($\\text{TPR} = \\text{Recall} = \\frac{\\text{VP}}{\\text{VP} + \\text{FN}}$) no eixo vertical contra a **Taxa de Falsos Positivos** ($\\text{FPR} = \\frac{\\text{FP}}{\\text{FP} + \\text{VN}}$) no eixo horizontal. A área sob essa curva (**ROC-AUC**) vai de $0$ a $1$: $1{,}0$ indica ordenação perfeita, $0{,}5$ equivale a chute aleatório e valores abaixo de $0{,}5$ indicam ordenação invertida. Ela tem uma leitura intuitiva: é a probabilidade de o modelo dar uma pontuação maior a um positivo sorteado ao acaso do que a um negativo sorteado ao acaso.
2. **Curva Precision-Recall e PR-AUC (*Average Precision*):** cruza **Precisão** no eixo vertical contra **Recall** no eixo horizontal.

Por que olhar a **PR-AUC** quando a classe positiva é rara? Observe o denominador da $\\text{FPR} = \\frac{\\text{FP}}{\\text{FP} + \\text{VN}}$: quando há $10.000$ transações legítimas e apenas $10$ fraudes, gerar $100$ alarmes falsos produz $\\text{FPR} \\approx 1\\%$ — um número aparentemente ótimo na curva ROC! Porém, com $10$ acertos e $100$ alarmes falsos, a Precisão real é de apenas $10/110 \\approx 9\\%$. Como a curva PR **não usa VN**, ela expõe imediatamente esse excesso de alarmes falsos. Note também que o baseline aleatório da PR-AUC não é $0{,}5$, e sim a **prevalência** da classe positiva (ex.: $0{,}01$ quando positivos são $1\\%$).`,
            callout: {
              type: 'math',
              title: 'ROC-AUC Mede Ranking, Não Probabilidade',
              content:
                'Se você dividir todas as probabilidades de um modelo por $10$ (transformando $0{,}9$ em $0{,}09$ e $0{,}2$ em $0{,}02$), a ordem entre todos os exemplos continua idêntica — logo **ROC-AUC e PR-AUC não mudam nada**! Para confiar nos números como probabilidades reais, precisamos checar a calibração.',
            },
          },
          {
            title: 'Calibração de Probabilidades: Quando "70%" Significa 70% de Verdade',
            body: `Imagine que um modelo calcula risco de inadimplência para definir juros de empréstimos. Não basta colocar clientes mais arriscados no topo da fila (bom ranking): entre todos os contratos classificados com **$30\\%$ de risco**, aproximadamente **$30\\%$** precisam realmente ficar inadimplentes. Essa propriedade chama-se **calibração**.

Como medir se um modelo está calibrado?
- **Curva de Calibração (Diagrama de Confiabilidade):** agrupamos as previsões em faixas (ex.: $[0{,}0, 0{,}1), [0{,}1, 0{,}2), \\dots$) e comparamos a probabilidade média prevista em cada faixa com a fração real de positivos observada. Um modelo perfeitamente calibrado segue a diagonal $y = x$.
- **Brier Score:** é o erro quadrático médio entre a probabilidade prevista e o rótulo real $y_i \\in \\{0, 1\\}$:
$$\\text{Brier} = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{p}_i - y_i)^2$$
Quanto menor, melhor ($0$ é perfeição absoluta; prever sempre $0{,}5$ dá $0{,}25$). O Brier Score penaliza tanto erros de discriminação quanto erros de calibração.

Modelos lineares treinados com **log-loss** (outro nome da BCE), como a Regressão Logística, tendem a sair naturalmente bem calibrados; já redes neurais e árvores profundas costumam ser *superconfiantes* (empurram probabilidades para perto de $0$ ou $1$), enquanto **SVMs** (classificadores de margem máxima) tendem ao padrão oposto, com pontuações longe dos extremos ($0$ e $1$). Quando há descalibração, aplicamos pós-processamento no conjunto de validação: **Platt Scaling** (ajusta uma curva sigmoide sobre as saídas, \`method="sigmoid"\` no \`CalibratedClassifierCV\`) ou **Regressão Isotônica** (\`method="isotonic"\`, mais flexível quando há bastante dado de validação).`,
            callout: {
              type: 'fun',
              title: 'Uma Ideia Nascida na Previsão do Tempo (1950)',
              content:
                'O Brier Score foi proposto pelo meteorologista Glenn Brier em 1950 exatamente para verificar se previsões do tipo "80% de chance de chuva" se confirmavam na prática ao longo do ano — um problema idêntico ao que enfrentamos hoje em crédito, seguros e medicina.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Precisão, Recall, F1-Score e Brier Score',
          formulaLatex:
            'P = \\frac{\\text{VP}}{\\text{VP} + \\text{FP}}, \\quad R = \\frac{\\text{VP}}{\\text{VP} + \\text{FN}}, \\quad F_1 = \\frac{2 P R}{P + R}, \\quad \\text{Brier} = \\frac{1}{N} \\sum_{i=1}^{N} (\\hat{p}_i - y_i)^2',
          explanation:
            'Precisão ($P$) mede a confiabilidade dos alertas positivos; Recall ($R$) mede a cobertura dos casos positivos reais; $F_1$ resume ambos pela média harmônica; e o Brier Score avalia quão próximas as probabilidades previstas $\\hat{p}_i$ ficam dos desfechos reais $y_i \\in \\{0, 1\\}$.',
          symbolGlossary: [
            {
              symbol: '\\text{VP}, \\text{VN}',
              meaning: 'Verdadeiros Positivos e Verdadeiros Negativos',
              intuition:
                'Os acertos do modelo em cada uma das duas classes.',
            },
            {
              symbol: '\\text{FP}, \\text{FN}',
              meaning: 'Falsos Positivos (alarmes falsos) e Falsos Negativos (omissões)',
              intuition:
                'Os dois tipos de erro — que quase sempre têm custos bem diferentes na vida real.',
            },
            {
              symbol: 'P',
              meaning: 'Precisão (*Precision*)',
              intuition:
                'Fração dos alertas positivos que acertaram o alvo.',
            },
            {
              symbol: 'R',
              meaning: 'Recall (Revocação / Sensibilidade / TPR)',
              intuition:
                'Fração de todos os positivos existentes que o modelo conseguiu capturar.',
            },
            {
              symbol: 'F_1',
              meaning: 'Média harmônica entre Precisão e Recall',
              intuition:
                'Só fica alta quando **ambas** $P$ e $R$ são altas ao mesmo tempo.',
            },
            {
              symbol: '\\text{Brier}',
              meaning: 'Brier Score (MSE das probabilidades previstas)',
              intuition:
                'Mede a qualidade e a calibração das probabilidades; menor é melhor.',
            },
          ],
          workedExample: {
            title: 'Avaliando um Detector de Fraude em Dois Limiares (1.000 Transações, 20 Fraudes)',
            steps: [
              'Considere $N = 1.000$ transações: **20 fraudes reais** ($y = 1$, prevalência de $2\\%$) e **980 legítimas** ($y = 0$). Um baseline que prevê sempre $0$ consegue acurácia de $980/1000 = 98{,}0\\%$, mas $\\text{VP} = 0$, logo $R = 0$ e $F_1 = 0$.',
              '**Limiar padrão $\\tau = 0{,}5$:** o modelo obtém $\\text{VP} = 16$, $\\text{FP} = 4$, $\\text{FN} = 4$, $\\text{VN} = 976$. (Conferindo totais: $16 + 4 = 20$ fraudes; $4 + 976 = 980$ legítimas.)',
              'Calculamos em $\\tau = 0{,}5$: Precisão $P = \\frac{16}{16 + 4} = \\frac{16}{20} = 0{,}80$; Recall $R = \\frac{16}{16 + 4} = \\frac{16}{20} = 0{,}80$; e $F_1 = \\frac{2 \\times 0{,}80 \\times 0{,}80}{0{,}80 + 0{,}80} = \\frac{1{,}28}{1{,}60} = 0{,}80$. Acurácia: $99{,}2\\%$.',
              '**Limiar mais sensível $\\tau = 0{,}2$:** baixamos o corte para deixar passar menos fraudes e obtemos $\\text{VP} = 19$, $\\text{FP} = 21$, $\\text{FN} = 1$, $\\text{VN} = 959$. (Totais: $19 + 1 = 20$; $21 + 959 = 980$.)',
              'Calculamos em $\\tau = 0{,}2$: Precisão $P = \\frac{19}{19 + 21} = \\frac{19}{40} = 0{,}475$; Recall $R = \\frac{19}{19 + 1} = \\frac{19}{20} = 0{,}95$; e $F_1 = \\frac{2 \\times 0{,}475 \\times 0{,}95}{0{,}475 + 0{,}95} = \\frac{0{,}9025}{1{,}425} = \\frac{19}{30} \\approx 0{,}6333$.',
              'Note ainda a Taxa de Falsos Positivos em $\\tau = 0{,}2$: $\\text{FPR} = \\frac{21}{980} \\approx 0{,}0214$ ($2{,}14\\%$). Na curva ROC esse número parece minúsculo, mas na Precisão fica evidente que $52{,}5\\%$ dos alertas ($21/40$) são alarmes falsos!',
            ],
            conclusion:
              'Mover o limiar de $0{,}5$ para $0{,}2$ elevou o Recall de $80\\%$ para $95\\%$ (evitando 3 fraudes extras), ao custo de gerar 17 alarmes falsos a mais. A escolha certa depende do custo de cada fraude comparado ao custo de revisar um alerta.',
          },
        },
        codeExample: {
          title: 'Baseline, Limiares, ROC-AUC, PR-AUC e Brier Score em Base Desbalanceada',
          language: 'python',
          description:
            'Geramos uma base sintética desbalanceada (5% de positivos), comparamos um baseline trivial com Regressão Logística em dois limiares ($0.50$ e $0.20$) e medimos ROC-AUC, PR-AUC e Brier Score.',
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
            myth: 'Se meu classificador alcançou 99% de acurácia, ele já está pronto para detectar eventos raros.',
            reality:
              'Em bases onde a classe positiva representa $1\\%$ dos casos, um modelo que ignora os dados e responde sempre negativo já atinge $99\\%$ de acurácia com Recall igual a zero. Compare sempre contra um baseline e use Precisão, Recall, F1 e PR-AUC.',
          },
          {
            myth: 'O limiar de decisão $\\tau = 0{,}5$ é sempre o melhor ponto de operação para classificação binária.',
            reality:
              'O limiar $0{,}5$ só é ótimo quando erros FP e FN têm o mesmo custo e as probabilidades são bem calibradas. Em saúde, crédito ou fraude, o limiar deve ser escolhido na validação conforme o custo real de cada tipo de erro.',
          },
          {
            myth: 'Um modelo com ROC-AUC de $0{,}95$ produz automaticamente probabilidades calibradas prontas para calcular risco financeiro.',
            reality:
              'ROC-AUC mede apenas a capacidade de **ordenar** positivos acima de negativos. Multiplicar todas as probabilidades por $0{,}2$ mantém a ROC-AUC intacta, mas destrói a calibração — verifique sempre com Brier Score e diagrama de confiabilidade.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em uma base de fraude com $0{,}5\\%$ de transações fraudulentas, por que a curva **PR-AUC** complementa a **ROC-AUC** de maneira decisiva?',
            options: [
              'Porque a PR-AUC exige que o modelo produza apenas classes binárias $0$ e $1$, eliminando a necessidade de probabilidades.',
              'Porque a PR-AUC penaliza diretamente a calibração usando o quadrado da diferença entre $\\hat{p}_i$ e o rótulo real $y_i$.',
              'Porque a ROC-AUC sempre retorna $0{,}5$ quando as duas classes têm proporções diferentes de $50\\%$ no conjunto de teste.',
              'Porque a PR-AUC ignora os Verdadeiros Negativos, expondo alarmes falsos que ficam diluídos na FPR da curva ROC.',
            ],
            correctIndex: 3,
            explanation:
              'Quando há enorme maioria de exemplos negativos, a FPR ($\\text{FP}/(\\text{FP}+\\text{VN})$) permanece muito baixa mesmo com dezenas de falsos positivos. A curva Precision-Recall usa apenas VP, FP e FN, refletindo imediatamente a queda na precisão.',
          },
          {
            question:
              'Se baixarmos o limiar de decisão $\\tau$ de um classificador probabilístico de $0{,}6$ para $0{,}2$, qual efeito costuma ocorrer sobre Recall e Precisão?',
            options: [
              'O Recall tende a subir (mais positivos capturados) e a Precisão tende a cair (mais alarmes falsos).',
              'Ambos Recall e Precisão caem simultaneamente porque o modelo passa a emitir menos alertas positivos.',
              'A Precisão tende a subir (menos falsos positivos) e o Recall tende a cair (mais falsos negativos).',
              'Nem Recall nem Precisão mudam, pois alterar o limiar $\\tau$ modifica apenas a área ROC-AUC do modelo.',
            ],
            correctIndex: 0,
            explanation:
              'Reduzir o limiar $\\tau$ torna o critério menos exigente para disparar positivo: mais casos positivos reais são detectados (sobe Recall), mas exemplos negativos com pontuação moderada também passam a disparar alertas (cai Precisão).',
          },
          {
            question:
              'Um modelo tem ROC-AUC de $0{,}94$, mas quando prevê probabilidade $0{,}80$ o evento positivo só acontece em $40\\%$ dos casos. O que isso indica?',
            options: [
              'O modelo sofreu vazamento de dados no treino e precisa ter sua taxa de aprendizado aumentada.',
              'O baseline trivial tem desempenho superior e a curva ROC foi calculada com as classes invertidas.',
              'O modelo ordena bem os exemplos, mas suas probabilidades estão descalibradas (superconfiantes).',
              'A matriz de confusão do modelo possui número negativo de falsos positivos em todos os limiares.',
            ],
            correctIndex: 2,
            explanation:
              'ROC-AUC alta mostra boa capacidade de ranking, mas a discrepância entre a chance prevista ($80\\%$) e a frequência empírica ($40\\%$) indica falta de calibração, corrigível com técnicas como Platt Scaling ou Regressão Isotônica.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um filtro de spam avaliou $200$ e-mails ($40$ spams reais e $160$ normais) e registrou $\\text{VP} = 32$, $\\text{FP} = 8$, $\\text{FN} = 8$ e $\\text{VN} = 152$. Calcule a acurácia do baseline (prever tudo normal), a acurácia do modelo, a Precisão, o Recall e o $F_1$. Em seguida, recalcule $P$, $R$ e $F_1$ para um limiar mais rígido que resultou em $\\text{VP} = 24$, $\\text{FP} = 1$, $\\text{FN} = 16$ e $\\text{VN} = 159$.',
            hint: 'Verifique primeiro que $\\text{VP}+\\text{FN}=40$ e $\\text{FP}+\\text{VN}=160$ nos dois cenários; depois substitua diretamente nas fórmulas de $P$, $R$ e $F_1 = 2PR/(P+R)$.',
            solution:
              '1. **Baseline (prever sempre normal):** acerta $160/200 = 80{,}0\\%$ de acurácia, mas captura $0$ spams ($R = 0$, $F_1 = 0$).\n2. **Primeiro limiar ($\\text{VP}=32, \\text{FP}=8, \\text{FN}=8, \\text{VN}=152$):**\n   - Acurácia $= (32 + 152)/200 = 184/200 = 92{,}0\\%$.\n   - Precisão $P = 32 / (32 + 8) = 32/40 = 0{,}80$ ($80\\%$).\n   - Recall $R = 32 / (32 + 8) = 32/40 = 0{,}80$ ($80\\%$).\n   - $F_1 = (2 \\times 0{,}80 \\times 0{,}80) / (0{,}80 + 0{,}80) = 0{,}80$.\n3. **Limiar mais rígido ($\\text{VP}=24, \\text{FP}=1, \\text{FN}=16, \\text{VN}=159$):**\n   - Precisão $P = 24 / (24 + 1) = 24/25 = 0{,}96$ ($96\\%$ — quase nenhum e-mail legítimo foi para o spam).\n   - Recall $R = 24 / (24 + 16) = 24/40 = 0{,}60$ ($60\\%$).\n   - $F_1 = (2 \\times 0{,}96 \\times 0{,}60) / (0{,}96 + 0{,}60) = 1{,}152 / 1{,}56 \\approx 0{,}7385$.\nNote como subir o limiar elevou a Precisão para $96\\%$ (ótimo para não perder e-mails importantes), reduzindo o Recall e o $F_1$.',
          },
          {
            prompt:
              'No Exemplo Resolvido de fraude desta aula, suponha que cada fraude não detectada ($\\text{FN}$) gere prejuízo de $1.000$ reais e cada revisão manual de alarme falso ($\\text{FP}$) custe $20$ reais. Calcule o custo financeiro total em $\\tau = 0{,}5$ ($\\text{FP}=4, \\text{FN}=4$) e em $\\tau = 0{,}2$ ($\\text{FP}=21, \\text{FN}=1$). Qual limiar o banco deve escolher?',
            hint: 'Use $\\text{Custo} = \\text{FP} \\times 20 + \\text{FN} \\times 1000$ e compare com a métrica $F_1$ obtida no Exemplo Resolvido.',
            solution:
              '- **Em $\\tau = 0{,}5$:** $\\text{Custo} = 4 \\times 20 + 4 \\times 1000 = 80 + 4000 = 4.080$ reais.\n- **Em $\\tau = 0{,}2$:** $\\text{Custo} = 21 \\times 20 + 1 \\times 1000 = 420 + 1000 = 1.420$ reais.\n- **Decisão:** o banco deve escolher $\\tau = 0{,}2$, que economiza $2.660$ reais (queda de $65{,}2\\%$ no custo), **mesmo tendo $F_1$ menor** ($0{,}6333$ contra $0{,}8000$) e acurácia menor ($97{,}8\\%$ contra $99{,}2\\%$). Isso ilustra por que o limiar ótimo vem da matriz de custos real.',
          },
          {
            prompt:
              'Dois modelos de previsão de chuva foram avaliados em 4 dias com rótulos reais $y = [1, 0, 1, 0]$. O Modelo X previu $\\hat{p}_X = [0{,}80, 0{,}20, 0{,}80, 0{,}20]$ e o Modelo Y previu $\\hat{p}_Y = [0{,}99, 0{,}45, 0{,}99, 0{,}45]$. Compare a ROC-AUC e o Brier Score de ambos.',
            hint: 'Verifique primeiro se todas as notas dos dias de chuva ($y=1$) superam todas as notas dos dias secos ($y=0$); depois calcule $\\frac{1}{4}\\sum (\\hat{p}_i - y_i)^2$.',
            solution:
              '1. **ROC-AUC:** em ambos os modelos, todos os dias com $y=1$ recebem probabilidade estritamente maior que os dias com $y=0$ ($0{,}80 > 0{,}20$ e $0{,}99 > 0{,}45$), logo ambos empatam com $\\text{ROC-AUC} = 1{,}00$ (e $100\\%$ de acurácia com $\\tau = 0{,}5$).\n2. **Brier Score do Modelo X:** cada erro vale $|\\hat{p}_i - y_i| = 0{,}20$, cujo quadrado é $0{,}04$. Média: $\\text{Brier}_X = (0{,}04 + 0{,}04 + 0{,}04 + 0{,}04)/4 = 0{,}0400$.\n3. **Brier Score do Modelo Y:** nos dias de chuva, $(0{,}99 - 1)^2 = 0{,}0001$; nos dias secos, $(0{,}45 - 0)^2 = 0{,}2025$. Média: $\\text{Brier}_Y = (0{,}0001 + 0{,}2025 + 0{,}0001 + 0{,}2025)/4 = 0{,}4052 / 4 = 0{,}1013$.\n4. **Conclusão:** embora empatem em ROC-AUC, o Modelo X entrega probabilidades muito melhores ($\\text{Brier } 0{,}0400 < 0{,}1013$), enquanto o Modelo Y superestima o risco nos dias secos.',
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
        title:
          'Aprendizado Não Supervisionado: K-Means, PCA/SVD, DBSCAN e Anomalias',
        tagline:
          'Como descobrir grupos ocultos, comprimir dimensões e detectar anomalias quando não existe nenhuma coluna de resposta.',
        durationMin: 50,
        intuition: {
          hook: 'Você recebeu os registros de compras de 500 mil clientes de um supermercado, mas ninguém rotulou quem é "compra do mês", "lanchinho rápido" ou "cliente corporativo" — e ainda existem 60 colunas redundantes e alguns registros suspeitos. Como extrair estrutura sem gabarito?',
          analogyTitle: 'Organizar uma Biblioteca Sem Etiquetas e Fotografar uma Escultura',
          analogyBody:
            'Sem etiquetas de gênero na lombada, você agrupa livros parecidos em mesas próximas (**agrupamento / clustering**, como K-Means e DBSCAN), nota os exemplares completamente fora de lugar (**detecção de anomalias**), e quando precisa resumir uma escultura 3D em uma única fotografia 2D escolhe o ângulo que mais preserva detalhes e menos achata a forma (**PCA**). No aprendizado não supervisionado, não existe alvo $y$: o algoritmo aprende a geometria interna dos próprios dados $X$.',
          keyTakeaways: [
            'No aprendizado não supervisionado temos apenas $X$ (sem rótulos $y$); as tarefas centrais são **agrupamento**, **redução de dimensionalidade** e **detecção de anomalias**.',
            'O **K-Means** alterna dois passos simples (atribuir cada ponto ao centroide mais próximo e recalcular a média de cada grupo) para reduzir a **inércia** — mas exige escalas padronizadas e escolha de $K$.',
            'O **PCA** projeta os dados centralizados nas direções ortogonais de maior variância, calculadas na prática via **SVD** ($X_c = U \\Sigma V^\\top$).',
            'O **DBSCAN** encontra grupos de formatos irregulares por densidade e marca pontos isolados como ruído (`-1`); já **Isolation Forest** e o erro de reconstrução por PCA ajudam a identificar anomalias.',
          ],
        },
        sections: [
          {
            title: 'K-Means: Agrupando Pontos em Torno de Centróides',
            body: `O **agrupamento (*clustering*)** busca dividir $N$ exemplos em grupos onde itens do mesmo grupo sejam parecidos entre si e diferentes dos outros grupos. O algoritmo mais conhecido é o **K-Means** (algoritmo de Lloyd): você fixa o número $K$ de grupos e repete dois passos até as atribuições pararem de mudar:

1. **Passo de atribuição:** cada ponto $\\mathbf{x}_i$ entra no grupo $C_k$ cujo **centroide** $\\boldsymbol{\\mu}_k$ (ponto central do grupo) tem a menor distância Euclidiana ao quadrado $\\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2$.
2. **Passo de atualização:** cada centroide $\\boldsymbol{\\mu}_k$ se move para a **média aritmética** de todos os pontos atualmente em $C_k$.

Cada iteração reduz (ou mantém igual) a função objetivo chamada **inércia** (soma das distâncias quadráticas de cada ponto ao seu centroide). Na prática, três cuidados evitam armadilhas:
- **Padronize as colunas (Z-score):** como o K-Means usa distância Euclidiana, uma coluna em reais ($0$ a $50.000$) esmagaria completamente uma coluna em anos ($18$ a $80$).
- **Inicialização (\`k-means++\`):** centróides iniciais ruins podem prender o algoritmo num mínimo local subótimo. A inicialização **k-means++** espalha os centróides iniciais; no scikit-learn, o padrão atual do \`KMeans\` com \`k-means++\` (\`n_init='auto'\`) executa apenas **uma** rodada, mas com \`n_init=10\` ele executa 10 rodadas e fica com a menor inércia.
- **Escolha de $K$:** a inércia sempre cai quando aumentamos $K$ (com $K = N$, ela vira zero!). Para escolher $K$, combinamos conhecimento de negócio, o **método do cotovelo** (onde a queda da inércia desacelera) e o **coeficiente de silhueta** (entre $-1$ e $+1$, medindo o quão mais próximo cada ponto está do seu próprio grupo do que do grupo vizinho).`,
            callout: {
              type: 'warning',
              title: 'Geometria Favorita do K-Means',
              content:
                'O K-Means traça fronteiras lineares (células de Voronoi) entre os centróides, funcionando melhor quando os grupos são aproximadamente esféricos e de tamanhos parecidos. Em dados com formato de arco, anéis concêntricos ou muito ruído, prefira métodos baseados em densidade como o DBSCAN.',
            },
          },
          {
            title: 'PCA e SVD: Comprimindo Dimensões Sem Perder o Essencial',
            body: `Tabelas reais frequentemente têm dezenas ou centenas de colunas correlacionadas (como altura, peso, IMC e circunferência abdominal). A **Análise de Componentes Principais (PCA — *Principal Component Analysis*)** encontra novos eixos perpendiculares (ortogonais) que giram o sistema de coordenadas para capturar o máximo de **variância** (dispersão dos dados) nos primeiros eixos:

- O **1º Componente Principal ($\\text{PC}_1$)** é a direção unitária onde a projeção dos dados mais varia.
- O **2º Componente Principal ($\\text{PC}_2$)** é a direção perpendicular ao $\\text{PC}_1$ que captura o máximo da variância restante, e assim por diante.

Como calculamos esses eixos de forma segura? Primeiro **centralizamos** cada coluna subtraindo sua média (gerando $X_c$, e padronizando antes se as unidades diferem). Depois aplicamos a **Decomposição em Valores Singulares (SVD — *Singular Value Decomposition*)**:

$$X_c = U \\Sigma V^\\top$$

A SVD fatora qualquer matriz retangular $N \\times d$ em três peças:
- **$V$ ($d \\times d$):** suas colunas são exatamente os **componentes principais** — vetores unitários ortogonais que também são **autovetores** (direções que a matriz só estica ou encolhe, sem girar) da **matriz de covariância** $\\frac{1}{N-1}X_c^\\top X_c$ (a tabela de como as colunas variam juntas).
- **$\\Sigma$:** matriz diagonal contendo os **valores singulares** $\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge 0$. A variância explicada pelo $j$-ésimo componente vale $\\lambda_j = \\frac{\\sigma_j^2}{N - 1}$, e a fração de variância explicada é $\\frac{\\sigma_j^2}{\\sum_m \\sigma_m^2}$.
- **$U$:** coordenadas normalizadas dos exemplos nos novos eixos.

Para reduzir de $d$ para $r < d$ dimensões, pegamos apenas as $r$ primeiras colunas de $V$ (chamadas $V_r$) e projetamos: $Z = X_c V_r$. Isso serve para visualizar dados em 2D/3D, reduzir ruído e eliminar colinearidade.`,
            callout: {
              type: 'math',
              title: 'Por Que Preferir SVD a Montar XᵀX?',
              content:
                'Multiplicar explicitamente $X_c^\\top X_c$ para achar autovetores eleva ao quadrado o **número de condição** da matriz (o quanto ela amplifica erros de arredondamento). Aplicar SVD direto em $X_c$ evita esse quadrado e encontra exatamente os mesmos componentes principais com maior estabilidade numérica — embora o `PCA` do scikit-learn escolha `covariance_eigh` (usando a matriz de covariância) por velocidade quando há muitas linhas e poucas colunas.',
            },
          },
          {
            title: 'DBSCAN: Agrupamento por Densidade (Sem Escolher K)',
            body: `E quando os grupos têm formatos curvos — como duas meias-luas entrelaçadas — ou existem pontos isolados espalhados pelo mapa que **não** pertencem a grupo nenhum? O K-Means é obrigado a encaixar todo ponto em algum centroide.

O **DBSCAN** (*Density-Based Spatial Clustering of Applications with Noise*) resolve isso definindo um grupo como uma **região contínua de alta densidade**, usando apenas dois hiperparâmetros: um raio de vizinhança $\\varepsilon$ (\`eps\`) e um mínimo de vizinhos \`min_samples\` (no scikit-learn, a contagem inclui o próprio ponto). A partir deles, cada ponto recebe um papel:

- **Ponto central (*core point*):** possui pelo menos \`min_samples\` pontos dentro do raio $\\varepsilon$.
- **Ponto de borda (*border point*):** tem menos que \`min_samples\` vizinhos, mas está dentro do raio $\\varepsilon$ de algum ponto central (entra no mesmo grupo).
- **Ruído (*noise*, rótulo \`-1\`):** não é central nem vizinho de nenhum ponto central — fica fora de todos os clusters.

O DBSCAN descobre o número de grupos sozinho, separa formatos arbitrários e isola ruído naturalmente. Sua principal limitação ocorre quando um mesmo dataset mistura grupos muito densos com grupos muito espalhados (pois um único $\\varepsilon$ não serve para ambos) ou em altíssima dimensão, onde distâncias perdem contraste.`,
            callout: {
              type: 'tip',
              title: 'K-Means vs. DBSCAN na Prática',
              content:
                'Use **K-Means** quando precisa de velocidade em grandes bases com grupos aproximadamente compactos e número $K$ definido pelo negócio (ex.: 4 faixas de clientes). Use **DBSCAN** quando suspeita de formatos irregulares (dados geográficos, sensores) e quer separar automaticamente pontos de ruído.',
            },
          },
          {
            title: 'Detecção de Anomalias: Encontrando o Fora do Padrão',
            body: `Uma **anomalia** (*outlier*) é uma observação rara que destoa fortemente do comportamento normal — uma turbina vibrando fora de faixa, um pico suspeito de tráfego de rede ou uma transação bancária atípica. Como novas formas de fraude ou falha podem nunca ter aparecido antes, métodos não supervisionados são valiosos para disparar alertas sem depender de rótulos prévios:

- **Distância e densidade:** pontos muito distantes de todos os centróides do K-Means ou marcados como ruído (\`-1\`) pelo DBSCAN.
- **Erro de reconstrução via PCA:** ajustamos o PCA (com $r < d$ componentes) sobre os dados normais e reconstruímos cada ponto por $\\hat{\\mathbf{x}} = \\bar{\\mathbf{x}} + (\\mathbf{x} - \\bar{\\mathbf{x}}) V_r V_r^\\top$. Pontos normais obedecem às correlações principais e têm erro $\\|\\mathbf{x} - \\hat{\\mathbf{x}}\\|_2$ baixo; uma anomalia quebra essas correlações e produz erro de reconstrução alto.
- **Isolation Forest:** constrói uma floresta de árvores com cortes em features e limiares aleatórios. A sacada é simples: pontos normais vivem em nuvens densas e exigem **muitos cortes** até ficarem sozinhos numa folha; anomalias ficam isoladas e se separam em **pouquíssimos cortes** (profundidade média curta na árvore)!`,
            callout: {
              type: 'fun',
              title: 'Nem Todo Outlier é Lixo!',
              content:
                'Muita gente apaga automaticamente qualquer ponto fora da curva durante a limpeza de dados. Em manutenção preditiva, fraude financeira ou diagnóstico médico, o ponto anômalo pode ser justamente o evento que o sistema precisa detectar — investigue sempre a origem antes de descartar.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Inércia do K-Means e Decomposição SVD para PCA',
          formulaLatex:
            'J = \\sum_{k=1}^{K} \\sum_{\\mathbf{x}_i \\in C_k} \\|\\mathbf{x}_i - \\boldsymbol{\\mu}_k\\|_2^2, \\qquad X_c = U \\Sigma V^\\top, \\quad Z = X_c V_r',
          explanation:
            'À esquerda, a inércia $J$ mede a soma das distâncias Euclidianas ao quadrado de cada ponto $\\mathbf{x}_i$ até o centroide $\\boldsymbol{\\mu}_k$ do seu grupo $C_k$: o K-Means busca minimizar $J$. À direita, a SVD fatora a matriz centralizada $X_c$ em direções ortogonais $V$ e valores singulares $\\Sigma$; multiplicar $X_c$ pelas $r$ primeiras colunas $V_r$ projeta os dados no subespaço PCA de $r$ dimensões.',
          symbolGlossary: [
            {
              symbol: 'K, C_k',
              meaning: 'Número de grupos e o conjunto de pontos atribuídos ao $k$-ésimo grupo',
              intuition:
                'Cada ponto pertence a exatamente um grupo $C_k$ no K-Means.',
            },
            {
              symbol: '\\boldsymbol{\\mu}_k',
              meaning: 'Centroide (média aritmética) do grupo $C_k$',
              intuition:
                'O "centro de massa" que resume todos os pontos do grupo $k$.',
            },
            {
              symbol: 'J',
              meaning: 'Inércia (soma das distâncias quadráticas intra-cluster)',
              intuition:
                'Mede o quão compactos os grupos estão em torno dos seus centróides.',
            },
            {
              symbol: 'X_c',
              meaning: 'Matriz de dados $N \\times d$ centralizada (média zero em cada coluna)',
              intuition:
                'Subtraímos a média de cada coluna para que a nuvem de pontos fique centrada na origem.',
            },
            {
              symbol: 'U, \\Sigma, V^\\top',
              meaning: 'Fatores da Decomposição em Valores Singulares (SVD)',
              intuition:
                '$V$ guarda os eixos principais; a diagonal de $\\Sigma$ guarda a força (valor singular $\\sigma_j$) de cada eixo.',
            },
            {
              symbol: 'V_r, Z',
              meaning: 'Primeiros $r$ componentes principais ($d \\times r$) e dados projetados ($N \\times r$)',
              intuition:
                'Comprime cada exemplo de $d$ números originais para apenas $r$ coordenadas principais.',
            },
          ],
          workedExample: {
            title: 'Duas Iterações Completas de K-Means Feitas à Mão ($K = 2$)',
            steps: [
              'Temos 5 pontos 2D: $A=(0,0)$, $B=(0,2)$, $C=(3,1)$, $D=(9,0)$ e $E=(9,2)$. Iniciamos com $\\boldsymbol{\\mu}_1^{(0)} = (0,0)$ e $\\boldsymbol{\\mu}_2^{(0)} = (3,1)$.',
              '**Iteração 1 — Atribuição (distância ao quadrado $d^2$):** $A$: $0$ vs $10 \\to C_1$; $B$: $4$ vs $10 \\to C_1$; $C$: $10$ vs $0 \\to C_2$; $D$: $81$ vs $37 \\to C_2$; $E$: $85$ vs $37 \\to C_2$. Grupos iniciais: $C_1 = \\{A, B\\}$ e $C_2 = \\{C, D, E\\}$.',
              '**Iteração 1 — Atualização dos centróides:** $\\boldsymbol{\\mu}_1^{(1)} = \\left(\\frac{0+0}{2}, \\frac{0+2}{2}\\right) = (0, 1)$ e $\\boldsymbol{\\mu}_2^{(1)} = \\left(\\frac{3+9+9}{3}, \\frac{1+0+2}{3}\\right) = (7, 1)$. Inércia: $J^{(1)} = 1 + 1 + 16 + 5 + 5 = 28$.',
              '**Iteração 2 — Nova Atribuição:** agora comparamos cada ponto com $(0,1)$ e $(7,1)$. Para $C=(3,1)$: $d^2(C, \\boldsymbol{\\mu}_1) = 3^2 + 0^2 = 9$, enquanto $d^2(C, \\boldsymbol{\\mu}_2) = (-4)^2 + 0^2 = 16$. Logo **$C$ troca de grupo** para $C_1$! Os demais permanecem: $C_1 = \\{A, B, C\\}$ e $C_2 = \\{D, E\\}$.',
              '**Iteração 2 — Nova Atualização:** $\\boldsymbol{\\mu}_1^{(2)} = \\left(\\frac{0+0+3}{3}, \\frac{0+2+1}{3}\\right) = (1, 1)$ e $\\boldsymbol{\\mu}_2^{(2)} = \\left(\\frac{9+9}{2}, \\frac{0+2}{2}\\right) = (9, 1)$.',
              '**Inércia final e convergência:** $J^{(2)} = d^2(A,(1,1)) + d^2(B,(1,1)) + d^2(C,(1,1)) + d^2(D,(9,1)) + d^2(E,(9,1)) = 2 + 2 + 4 + 1 + 1 = 10$. Numa 3ª checagem, nenhum ponto troca de grupo ($C$ está a $d^2=4$ de $(1,1)$ contra $36$ de $(9,1)$): **convergiu!**',
            ],
            conclusion:
              'Em duas iterações, o ponto $C$ migrou para o grupo mais próximo e a inércia despencou de $28$ para $10$, alcançando o agrupamento natural dos dados.',
          },
        },
        codeExample: {
          title: 'K-Means do Zero, PCA via SVD, DBSCAN e Isolation Forest',
          language: 'python',
          description:
            'Conferimos passo a passo o K-Means do exemplo manual, verificamos que PCA via SVD coincide com o `PCA` do scikit-learn e mostramos DBSCAN e Isolation Forest encontrando grupos em lua crescente e anomalias injetadas.',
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
            myth: 'Posso rodar K-Means e PCA diretamente sobre colunas com unidades diferentes (ex.: salário em reais e idade em anos) sem padronização.',
            reality:
              'Tanto a distância Euclidiana do K-Means quanto a variância maximizada pelo PCA são dominadas pela coluna de maior magnitude numérica. Quando as variáveis têm escalas diferentes, padronize com Z-score antes.',
          },
          {
            myth: 'Aplicar PCA para reduzir dimensões sempre melhora o desempenho de classificadores supervisionados.',
            reality:
              'O PCA olha **apenas para a variância de $X$**, sem enxergar o rótulo $y$. Às vezes uma direção com variância pequena contém justamente o sinal discriminativo que separa as classes — sempre valide com e sem PCA.',
          },
          {
            myth: 'Rodar o K-Means uma única vez garante o agrupamento global de menor inércia possível.',
            reality:
              'A inércia do K-Means é não convexa e depende fortemente dos centróides iniciais. No scikit-learn, o padrão atual do `KMeans` com `k-means++` (`n_init=\'auto\'`) executa apenas uma rodada; com `n_init=10`, ele executa 10 rodadas e fica com a menor inércia, ajudando a escapar de mínimos locais ruins.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual é o motivo principal para padronizar colunas numéricas (média $0$, desvio padrão $1$) antes de aplicar K-Means ou PCA em uma tabela com escalas mistas?',
            options: [
              'Porque K-Means e PCA não aceitam números positivos acima de $100$ e retornam erro de overflow numérico.',
              'Porque tanto a distância Euclidiana quanto a variância são dominadas por colunas de maior magnitude numérica.',
              'Porque a padronização transforma automaticamente grupos curvos em esferas perfeitas sem necessidade de DBSCAN.',
              'Porque o método SVD só existe matematicamente para matrizes cujas colunas têm variância exatamente igual a $1$.',
            ],
            correctIndex: 1,
            explanation:
              'Uma coluna medida em milhares (como renda) terá distâncias quadráticas e variância ordens de grandeza maiores que uma coluna medida em dezenas (como idade), monopolizando tanto os centróides do K-Means quanto o 1º componente do PCA.',
          },
          {
            question:
              'Como o algoritmo **Isolation Forest** distingue uma anomalia de um ponto normal sem precisar de rótulos?',
            options: [
              'Calculando a distância de cada ponto até todos os centróides do K-Means e marcando os $5\\%$ mais lentos para convergir.',
              'Ajustando uma Regressão Logística sobre a coluna alvo e verificando quais exemplos têm probabilidade próxima de $0{,}5$.',
              'Usando a matriz de confusão de uma floresta de decisão para contar quantos falsos negativos cada linha gerou no treino.',
              'Fazendo cortes aleatórios em árvores: pontos isolados (anomalias) se separam em poucos cortes, enquanto pontos densos exigem muitos.',
            ],
            correctIndex: 3,
            explanation:
              'Por estarem longe da nuvem densa de dados normais, anomalias tendem a ficar isoladas em folhas muito rasas (caminho médio curto da raiz até a folha) em árvores de partição aleatória.',
          },
          {
            question:
              'Em qual situação o **DBSCAN** leva vantagem clara sobre o **K-Means**?',
            options: [
              'Quando os dados formam grupos de formato irregular (como arcos ou anéis) e contêm pontos isolados de ruído.',
              'Quando existem dezenas de milhões de linhas em alta dimensão e os clusters têm densidades completamente distintas entre si.',
              'Quando precisamos obrigar cada ponto do dataset, inclusive outliers extremos, a pertencer exatamente a um de $K$ grupos fixos.',
              'Quando queremos minimizar diretamente a variância explicada dos componentes principais usando decomposição em valores singulares.',
            ],
            correctIndex: 0,
            explanation:
              'O DBSCAN conecta regiões densas contíguas em qualquer formato geométrico, descobre o número de clusters automaticamente e rotula pontos isolados como ruído (`-1`).',
          },
        ],
        exercises: [
          {
            prompt:
              'Aplique 1 iteração completa do K-Means ($K = 2$) à mão sobre os 4 pontos $P_1=(0,0)$, $P_2=(2,0)$, $P_3=(6,4)$ e $P_4=(8,4)$, partindo dos centróides iniciais $\\boldsymbol{\\mu}_1^{(0)} = (0, 2)$ e $\\boldsymbol{\\mu}_2^{(0)} = (6, 2)$. Informe os grupos formados, os novos centróides $\\boldsymbol{\\mu}_1^{(1)}, \\boldsymbol{\\mu}_2^{(1)}$ e a inércia final $J$.',
            hint: 'Calcule primeiro as distâncias ao quadrado $d^2 = (x_1 - \\mu_x)^2 + (x_2 - \\mu_y)^2$ até cada centroide inicial; depois tire a média de cada grupo e some as novas distâncias ao quadrado.',
            solution:
              '1. **Atribuição inicial ($d^2$ até $\\boldsymbol{\\mu}_1^{(0)}=(0,2)$ e $\\boldsymbol{\\mu}_2^{(0)}=(6,2)$):**\n   - $P_1=(0,0)$: $0^2+(-2)^2=4$ vs $(-6)^2+(-2)^2=40 \\implies C_1$.\n   - $P_2=(2,0)$: $2^2+(-2)^2=8$ vs $(-4)^2+(-2)^2=20 \\implies C_1$.\n   - $P_3=(6,4)$: $6^2+2^2=40$ vs $0^2+2^2=4 \\implies C_2$.\n   - $P_4=(8,4)$: $8^2+2^2=68$ vs $2^2+2^2=8 \\implies C_2$.\n   Grupos: $C_1 = \\{P_1, P_2\\}$ e $C_2 = \\{P_3, P_4\\}$.\n2. **Atualização dos centróides:**\n   - $\\boldsymbol{\\mu}_1^{(1)} = ((0+2)/2, (0+0)/2) = (1, 0)$.\n   - $\\boldsymbol{\\mu}_2^{(1)} = ((6+8)/2, (4+4)/2) = (7, 4)$.\n3. **Inércia $J$ após atualização:** cada ponto está a distância $1$ na horizontal e $0$ na vertical do seu centroide ($d^2 = 1$). Logo $J = 1 + 1 + 1 + 1 = 4$. Numa segunda verificação nenhum ponto muda de grupo: o algoritmo já convergiu.',
          },
          {
            prompt:
              'Uma matriz centralizada $X_c$ com $N = 10$ exemplos e $3$ colunas possui valores singulares $\\sigma_1 = 6$, $\\sigma_2 = 3$ e $\\sigma_3 = 1$. Calcule a variância de cada componente principal $\\lambda_j = \\sigma_j^2 / (N - 1)$, a fração percentual de variância explicada por cada um e quantos componentes bastam para preservar pelo menos $95\\%$ da variância total.',
            hint: 'Lembre que o denominador $N - 1 = 9$ cancela ao calcular a razão $\\lambda_j / (\\lambda_1 + \\lambda_2 + \\lambda_3) = \\sigma_j^2 / (\\sigma_1^2 + \\sigma_2^2 + \\sigma_3^2)$.',
            solution:
              '1. **Variâncias individuais ($N - 1 = 9$):**\n   - $\\lambda_1 = 6^2 / 9 = 36 / 9 = 4{,}00$.\n   - $\\lambda_2 = 3^2 / 9 = 9 / 9 = 1{,}00$.\n   - $\\lambda_3 = 1^2 / 9 = 1 / 9 \\approx 0{,}1111$.\n2. **Fração de variância explicada (soma $\\sigma_1^2 + \\sigma_2^2 + \\sigma_3^2 = 36 + 9 + 1 = 46$):**\n   - $\\text{PC}_1$: $36 / 46 \\approx 78{,}26\\%$.\n   - $\\text{PC}_2$: $9 / 46 \\approx 19{,}57\\%$.\n   - $\\text{PC}_3$: $1 / 46 \\approx 2{,}17\\%$.\n3. **Escolha de $r$:** apenas $2$ componentes ($\\text{PC}_1 + \\text{PC}_2$) já retêm $(36 + 9)/46 = 45/46 \\approx 97{,}83\\%$ da variância total — acima da meta de $95\\%$.',
          },
          {
            prompt:
              'Considere 5 pontos em 1D nas posições $x = [0, 1, 2, 3{,}2, 8]$ avaliados pelo DBSCAN com raio $\\varepsilon = 1{,}5$ e `min_samples = 3` (incluindo o próprio ponto na contagem, como no scikit-learn). Classifique cada ponto como *central (core)*, *borda (border)* ou *ruído (noise)* e indique quantos clusters são formados.',
            hint: 'Para cada ponto $x_i$, liste todos os pontos $x_j$ tais que $|x_i - x_j| \\le 1{,}5$. Se houver $3$ ou mais pontos na lista, ele é *core*.',
            solution:
              '- **$x = 0$:** vizinhos em $[ -1{,}5;\\, 1{,}5 ]$ são $\\{0, 1\\}$ (2 pontos $< 3$). Não é central, mas está a distância $1{,}0 \\le 1{,}5$ do ponto central $1$ $\\implies$ **borda**.\n- **$x = 1$:** vizinhos em $[ -0{,}5;\\, 2{,}5 ]$ são $\\{0, 1, 2\\}$ (3 pontos $\\ge 3$) $\\implies$ **central (core)**.\n- **$x = 2$:** vizinhos em $[ 0{,}5;\\, 3{,}5 ]$ são $\\{1, 2, 3{,}2\\}$ (3 pontos $\\ge 3$) $\\implies$ **central (core)**.\n- **$x = 3{,}2$:** vizinhos em $[ 1{,}7;\\, 4{,}7 ]$ são $\\{2, 3{,}2\\}$ (2 pontos $< 3$). Não é central, mas está a distância $1{,}2 \\le 1{,}5$ do ponto central $2$ $\\implies$ **borda**.\n- **$x = 8$:** vizinhos em $[ 6{,}5;\\, 9{,}5 ]$ são $\\{8\\}$ (1 ponto $< 3$, sem nenhum central próximo) $\\implies$ **ruído (`-1`)**.\nComo os pontos centrais $1$ e $2$ estão a distância $1{,}0 \\le 1{,}5$ um do outro, eles se conectam em **1 único cluster** $\\{0, 1, 2, 3{,}2\\}$, deixando o ponto $8$ isolado como ruído.',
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
        title:
          'Projeto Tabular de Ponta a Ponta: pandas, scikit-learn, Pipelines e Gini',
        tagline:
          'Do DataFrame sujo ao modelo auditado sem vazamento: limpeza com pandas, categóricas, Pipeline, árvore com Gini à mão e viés nos dados.',
        durationMin: 55,
        intuition: {
          hook: 'No trabalho real, os dados raramente chegam num array limpo do NumPy: chegam em planilhas cheias de células vazias, colunas de texto como `"SP"` ou `"CLT"`, linhas duplicadas e vieses históricos escondidos. Como ir da tabela crua até um modelo confiável sem cair em Data Leakage?',
          analogyTitle: 'A Linha de Montagem Lacrada',
          analogyBody:
            'Imagine uma cozinha hospitalar que prepara refeições sem contaminação cruzada: ingredientes crus não tocam nos pratos prontos, e cada etapa segue uma receita reprodutível. Em Machine Learning tabular, o **pandas** serve para inspecionar e higienizar a tabela bruta, enquanto o **`Pipeline` com `ColumnTransformer`** do **scikit-learn** forma a linha de montagem lacrada: imputa valores ausentes, padroniza colunas numéricas e codifica categorias *estritamente dentro do conjunto de treino* — garantindo que validação cruzada e produção apliquem exatamente a mesma transformação sem vazar dados.',
          keyTakeaways: [
            'Use **pandas** para inspecionar tipos, duplicatas, valores inválidos e taxas de preenchimento antes de modelar — mas delegue imputação e escalonamento ao `Pipeline`.',
            'Variáveis categóricas nominais (sem ordem natural) devem passar por **`OneHotEncoder(handle_unknown="ignore")`** em vez de virar números arbitrários `0, 1, 2`.',
            'Combinar **`ColumnTransformer` + `Pipeline` + `StratifiedKFold`** elimina o Data Leakage de pré-processamento por construção em todas as dobras da validação cruzada.',
            'Entender o cálculo de **Impureza de Gini** abre a caixa-preta das árvores de decisão — e auditar métricas **por subgrupo** expõe vieses históricos que a nota global esconde.',
          ],
        },
        sections: [
          {
            title: 'Limpeza com pandas e Codificação de Variáveis Categóricas',
            body: `Na prática de dados tabulares, o **pandas** representa tabelas como **\`DataFrame\`** (linhas = exemplos, colunas = variáveis com nomes e tipos). Antes de treinar qualquer algoritmo, fazemos uma triagem disciplinada:

1. **Inspeção estrutural:** checar formato (\`df.shape\`), tipos (\`df.dtypes\`), contagem de valores ausentes (\`df.isna().sum()\`) e linhas duplicadas (\`df.duplicated().sum()\`).
2. **Erros óbvios de coleta:** idades negativas, salários impossíveis ou espaços/maiúsculas inconsistentes em textos (\`"sp"\` vs \`"SP "\`). Correções determinísticas linha a linha (como \`str.strip().upper()\` ou remover duplicatas exatas) podem ser feitas antes da divisão; já estatísticas agregadas (média, mediana, moda) **nunca** podem usar o conjunto de teste.
3. **Valores ausentes (\`NaN\`):** para colunas numéricas, a **mediana** (\`SimpleImputer(strategy="median")\`) resiste melhor a valores extremos do que a média; para categóricas, usamos a categoria mais frequente (\`"most_frequent"\`) ou uma categoria explícita \`"ausente"\` (quando o fato de estar vazio carrega sinal!).
4. **Variáveis categóricas:** modelos matemáticos exigem números. Para categorias **nominais** (sem ordem natural, como \`"Sul"\`, \`"Sudeste"\`, \`"Nordeste"\`), usamos **One-Hot Encoding** (\`OneHotEncoder(handle_unknown="ignore")\`), que cria uma coluna binária $0/1$ por categoria. Numerar \`Sul=0, Sudeste=1, Nordeste=2\` enganaria modelos lineares e K-Means a acreditar que \`Nordeste > Sudeste\`! Já \`handle_unknown="ignore"\` impede que o sistema quebre em produção se surgir uma categoria inédita.`,
            callout: {
              type: 'tip',
              title: 'Regra de Ouro na Limpeza: Não Aprenda Estatísticas Antes do Split',
              content:
                'Executar `df["renda"].fillna(df["renda"].median())` no DataFrame inteiro antes do `train_test_split` vaza a distribuição do teste para o treino. Deixe os `NaN` chegarem ao `SimpleImputer` dentro do `Pipeline`!',
            },
          },
          {
            title: 'Pipeline, ColumnTransformer e Validação Cruzada Estratificada',
            body: `Uma tabela real mistura colunas numéricas (que precisam de imputação por mediana + padronização Z-score) e colunas categóricas (que precisam de imputação por moda + One-Hot Encoding). No **scikit-learn**, dois componentes resolvem isso de forma limpa e segura:

- **\`ColumnTransformer\`:** aplica uma receita diferente a cada lista de colunas e junta o resultado numa única matriz de entrada.
- **\`Pipeline\`:** encadeia o \`ColumnTransformer\` diretamente com o estimador (por exemplo, \`LogisticRegression\` ou \`DecisionTreeClassifier\`) formando um único objeto com \`.fit(X_treino, y_treino)\` e \`.predict(X_teste)\`.

Quando entregamos esse \`Pipeline\` ao \`cross_validate\` usando **\`StratifiedKFold\`** (validação cruzada estratificada, que mantém a mesma fração de positivos e negativos em todas as $K$ dobras — essencial em bases desbalanceadas), o scikit-learn garante automaticamente que **em cada dobra** o imputador, o \`StandardScaler\` e o \`OneHotEncoder\` sejam ajustados apenas nas dobras de treino e só então aplicados à dobra de validação. Nenhum número da dobra de validação contamina o pré-processamento!`,
            callout: {
              type: 'warning',
              title: 'O Que o Pipeline Não Bloqueia Sozinho',
              content:
                'O `Pipeline` zera o vazamento de pré-processamento, mas você ainda precisa prevenir dois vazamentos estruturais: **target leakage** (colunas criadas depois do evento) e **grupos/tempo** (se o mesmo cliente aparece em várias linhas, use `GroupKFold`; se os dados são cronológicos, use `TimeSeriesSplit`).',
            },
          },
          {
            title: 'Abrindo a Árvore de Decisão: Impureza de Gini',
            body: `Na Aula 3.3 vimos que árvores de decisão dividem a tabela com perguntas simples como \`renda <= 3000\`. Como o algoritmo decide qual coluna e qual valor de corte escolher na raiz?

Em classificação, o critério padrão do \`DecisionTreeClassifier\` é a **Impureza de Gini** de um nó $t$ com proporções de classes $p_1, \\dots, p_K$:

$$G(t) = 1 - \\sum_{k=1}^{K} p_k^2$$

Intuição direta: se você sortear um item do nó e chutar sua classe sorteando conforme as proporções do próprio nó, $G(t)$ é a probabilidade de errar!
- **Nó puro** ($100\\%$ de uma classe, $[1, 0]$): $G = 1 - (1^2 + 0^2) = 0$.
- **Mistura máxima** em 2 classes ($[0{,}5, 0{,}5]$): $G = 1 - (0{,}5^2 + 0{,}5^2) = 0{,}5$.

Para avaliar um corte que divide $N$ exemplos em um filho esquerdo $E$ (com $N_E$ itens) e um filho direito $D$ (com $N_D$ itens), a árvore calcula a impureza ponderada $\\frac{N_E}{N} G(E) + \\frac{N_D}{N} G(D)$ e escolhe o corte que maximiza o **Ganho de Gini** $\\Delta G$. Controlar hiperparâmetros como \`max_depth\` (profundidade máxima) e \`min_samples_leaf\` (mínimo de exemplos por folha) impede a árvore de decorar o ruído do treino.`,
            callout: {
              type: 'math',
              title: 'Gini vs. Entropia na Prática',
              content:
                'Gini ($1 - \\sum p_k^2$) e Entropia ($-\\sum p_k \\log_2 p_k$) têm formato de curva parecido (zero nos extremos puros, pico em $0{,}5$) e costumam gerar árvores quase idênticas. O Gini é padrão no scikit-learn por exigir apenas multiplicações e somas, sem logaritmos.',
            },
          },
          {
            title: 'Viés nos Dados: Quando a Tabela Reproduz Desigualdades',
            body: `Você limpou os dados, montou um \`Pipeline\` sem vazamento, usou \`StratifiedKFold\` e obteve um bom F1 global. O projeto acabou? **Ainda não!** Um modelo treinado com perfeição técnica pode aprender e amplificar **vieses presentes nos dados**:

- **Viés de seleção (amostragem):** se um banco treina um modelo de crédito apenas com clientes *aprovados no passado*, nunca observou quem pagaria bem entre os clientes historicamente rejeitados.
- **Viés histórico e variáveis *proxy*:** mesmo apagando colunas sensíveis (como gênero, raça ou idade), colunas correlacionadas — como CEP, bairro ou tipo de vínculo — funcionam como substitutas (*proxies*) e podem reproduzir discriminações antigas.
- **Métrica global escondendo disparidade em subgrupos:** um modelo pode exibir $85\\%$ de Recall no conjunto inteiro, mas $92\\%$ no grupo majoritário e apenas $58\\%$ em um subgrupo menor!

Três hábitos obrigatórios em todo projeto tabular: (1) audite a representatividade e os valores ausentes por subgrupo antes de modelar; (2) avalie Precisão, Recall e taxa de falsos positivos **separadamente por subgrupo** no conjunto de teste; (3) documente onde o modelo funciona e onde não deve ser aplicado. Na Semana 14 estudaremos métricas formais de equidade, interpretabilidade e legislação (LGPD e AI Act).`,
            callout: {
              type: 'warning',
              title: 'Apagar a Coluna Sensível Não Resolve o Viés',
              content:
                'Remover apenas a coluna `regiao` ou `genero` sem auditar o resultado se chama *fairness through unawareness* ("justiça por desconhecimento"): proxies correlacionados mantêm a disparidade intacta e você ainda perde a capacidade de medir o problema! Meça sempre os erros por subgrupo.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Impureza de Gini e Ganho de um Corte em Árvore de Decisão',
          formulaLatex:
            'G(t) = 1 - \\sum_{k=1}^{K} p_k^2, \\qquad \\Delta G = G(\\text{pai}) - \\left(\\frac{N_E}{N} G(E) + \\frac{N_D}{N} G(D)\\right)',
          explanation:
            'A Impureza de Gini $G(t)$ mede o grau de mistura das classes dentro do nó $t$ ($0$ indica pureza total). O ganho $\\Delta G$ mede o quanto a impureza cai após dividir os $N$ exemplos do nó pai em dois nós filhos $E$ e $D$, ponderando cada filho pela sua fração de exemplos.',
          symbolGlossary: [
            {
              symbol: 'G(t)',
              meaning: 'Impureza de Gini do nó $t$',
              intuition:
                'Vale $0$ quando todos os exemplos do nó são da mesma classe; em 2 classes, atinge o máximo $0{,}5$ no empate 50/50.',
            },
            {
              symbol: 'p_k',
              meaning: 'Proporção de exemplos da classe $k$ dentro do nó $t$',
              intuition:
                'Número de itens da classe $k$ dividido pelo total de itens no nó.',
            },
            {
              symbol: '\\Delta G',
              meaning: 'Ganho de Gini (redução ponderada de impureza do corte)',
              intuition:
                'Quanto maior $\\Delta G$, melhor o corte separa as classes; a árvore escolhe o corte de maior ganho.',
            },
            {
              symbol: 'N_E, N_D, N',
              meaning: 'Quantidades de exemplos no filho esquerdo, filho direito e nó pai ($N_E + N_D = N$)',
              intuition:
                'Evita que um corte crie um filho puro minúsculo de 1 exemplo e ignore os 99 restantes.',
            },
            {
              symbol: 'G(E), G(D)',
              meaning: 'Impurezas de Gini dos nós filhos esquerdo e direito',
              intuition:
                'Quanto mais próximos de zero ambos forem, mais limpo foi o corte.',
            },
          ],
          workedExample: {
            title: 'Escolhendo o Corte Raiz de uma Árvore Calculando Gini à Mão',
            steps: [
              'Temos $N = 10$ pedidos de crédito: **4 inadimplentes** ($y=1$) e **6 adimplentes** ($y=0$). No **nó pai**, $p_1 = 4/10 = 0{,}4$ e $p_0 = 6/10 = 0{,}6$, logo $G(\\text{pai}) = 1 - (0{,}4^2 + 0{,}6^2) = 1 - (0{,}16 + 0{,}36) = 0{,}48$.',
              '**Corte Candidato A (`renda <= 3000`):** separa em $E$ ($N_E = 4$: 3 inadimplentes, 1 adimplente) e $D$ ($N_D = 6$: 1 inadimplente, 5 adimplentes).',
              'Impurezas do Corte A: $G(E) = 1 - (0{,}75^2 + 0{,}25^2) = 1 - (0{,}5625 + 0{,}0625) = 0{,}375$; e $G(D) = 1 - \\left((1/6)^2 + (5/6)^2\\right) = 1 - \\frac{26}{36} = \\frac{10}{36} = \\frac{5}{18} \\approx 0{,}2778$.',
              'Gini ponderado e ganho do Corte A: $G_A = \\frac{4}{10}(0{,}375) + \\frac{6}{10}\\left(\\frac{5}{18}\\right) = 0{,}15 + \\frac{1}{6} \\approx 0{,}3167 \\implies \\Delta G_A = 0{,}48 - 0{,}3167 = 0{,}1633$.',
              '**Corte Candidato B (`atraso_previo == "sim"`):** separa em $E$ ($N_E = 5$: 4 inadimplentes, 1 adimplente) e $D$ ($N_D = 5$: 0 inadimplentes, 5 adimplentes — nó 100% puro!).',
              'Impurezas e ganho do Corte B: $G(E) = 1 - (0{,}8^2 + 0{,}2^2) = 1 - 0{,}68 = 0{,}32$ e $G(D) = 1 - (0^2 + 1^2) = 0{,}00$. Ponderado: $G_B = \\frac{5}{10}(0{,}32) + \\frac{5}{10}(0{,}00) = 0{,}16 \\implies \\Delta G_B = 0{,}48 - 0{,}16 = 0{,}32$.',
            ],
            conclusion:
              'Como $\\Delta G_B = 0{,}32$ é quase o dobro de $\\Delta G_A \\approx 0{,}1633$, a árvore escolhe `atraso_previo == "sim"` como corte raiz — criando imediatamente uma folha pura para quem não tem atraso prévio.',
          },
        },
        codeExample: {
          title: 'Projeto Tabular Completo: pandas, Pipeline Sem Vazamento, Gini e Auditoria por Subgrupo',
          language: 'python',
          description:
            'Construímos uma base tabular realista em `pandas` (com valores ausentes e colunas categóricas), treinamos `LogisticRegression` e `DecisionTreeClassifier` dentro de um `Pipeline` + `ColumnTransformer` avaliado com `StratifiedKFold`, validamos o cálculo de Gini do exemplo manual e auditamos Recall por subgrupo no teste.',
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
            myth: 'Transformar categorias nominais em inteiros (`"Sul"=0, "Sudeste"=1, "Nordeste"=2`) funciona igualmente bem em qualquer algoritmo.',
            reality:
              'Em modelos lineares e baseados em distância, inteiros arbitrários inventam uma ordem e distâncias falsas entre categorias. Para variáveis nominais sem ordem natural, use `OneHotEncoder(handle_unknown="ignore")`.',
          },
          {
            myth: 'Fazer `fillna` e `StandardScaler` no DataFrame inteiro antes da divisão treino/teste só economiza linhas de código.',
            reality:
              'Isso introduz **Data Leakage** silencioso porque a mediana, a média e o desvio padrão do conjunto de teste vazam para o treino. Coloque todas as transformações aprendidas dentro de um `Pipeline`.',
          },
          {
            myth: 'Se o F1 e a ROC-AUC globais no conjunto de teste estão altos, o modelo trata todos os subgrupos de clientes igualmente bem.',
            reality:
              'Métricas médias são dominadas pelo grupo majoritário e escondem quedas bruscas de Recall ou aumento de falsos positivos em grupos menores. Audite sempre os erros por subgrupo relevante.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Por que encapsulamos `SimpleImputer`, `StandardScaler` e `OneHotEncoder` dentro de um `Pipeline` ao rodar `cross_validate` com `StratifiedKFold`?',
            options: [
              'Porque o `cross_validate` do scikit-learn exige obrigatoriamente que todas as colunas categóricas sejam removidas antes da divisão.',
              'Para garantir que imputadores, escalonadores e codificadores ajustem seus parâmetros só nas dobras de treino, evitando vazamento.',
              'Para substituir a métrica de Impureza de Gini pela Entropia de Shannon automaticamente em todas as árvores de decisão.',
              'Porque o `Pipeline` multiplica o tamanho da base por $K$ gerando exemplos sintéticos para equilibrar as classes minoritárias.',
            ],
            correctIndex: 1,
            explanation:
              'Ao passar um `Pipeline` para a validação cruzada, cada dobra executa `.fit()` do pré-processamento exclusivamente na porção de treino daquela dobra e apenas `.transform()` na dobra de validação, impedindo Data Leakage.',
          },
          {
            question:
              'Um nó de árvore de decisão contém 10 exemplos divididos igualmente: 5 da classe $0$ e 5 da classe $1$. Qual é a sua Impureza de Gini $G$?',
            options: [
              '$0{,}00$, indicando pureza absoluta.',
              '$0{,}25$, pois $0{,}5^2 = 0{,}25$.',
              '$0{,}50$, o valor máximo para 2 classes.',
              '$1{,}00$, igual à entropia em bits.',
            ],
            correctIndex: 2,
            explanation:
              'Com $p_0 = 0{,}5$ e $p_1 = 0{,}5$, temos $G = 1 - (0{,}5^2 + 0{,}5^2) = 1 - (0{,}25 + 0{,}25) = 0{,}50$, que é a impureza máxima possível em um problema binário.',
          },
          {
            question:
              'Por que simplesmente excluir a coluna sensível (como `regiao` ou `genero`) da tabela **não** garante ausência de viés discriminatório no modelo?',
            options: [
              'Porque o scikit-learn rejeita DataFrames que tenham menos de cinco colunas categóricas no `ColumnTransformer`.',
              'Porque apagar uma coluna força o `OneHotEncoder` a preencher todos os valores numéricos ausentes com zero.',
              'Porque a Impureza de Gini só funciona quando todas as colunas originais do banco de dados permanecem na matriz.',
              'Porque outras variáveis correlacionadas (proxies, como CEP ou renda) podem reconstruir o viés histórico sem medição.',
            ],
            correctIndex: 3,
            explanation:
              'A estratégia de apenas omitir a variável sensível (*fairness through unawareness*) falha sempre que existem colunas *proxy* correlacionadas. É necessário auditar taxas de erro (Recall, FPR, Precisão) por subgrupo.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um nó pai de uma árvore tem $N = 8$ pacientes: $2$ de alto risco ($y=1$) e $6$ de baixo risco ($y=0$). Um corte candidato gera o filho esquerdo $E$ ($4$ pacientes: $2$ altos, $2$ baixos) e o filho direito $D$ ($4$ pacientes: $0$ altos, $4$ baixos). Calcule $G(\\text{pai})$, $G(E)$, $G(D)$ e o Ganho de Gini $\\Delta G$.',
            hint: 'Aplique $G = 1 - (p_1^2 + p_0^2)$ em cada nó e lembre de ponderar $G(E)$ e $G(D)$ por $4/8 = 0{,}5$.',
            solution:
              '1. **Nó pai ($2$ altos, $6$ baixos):** $p_1 = 2/8 = 0{,}25$, $p_0 = 6/8 = 0{,}75 \\implies G(\\text{pai}) = 1 - (0{,}25^2 + 0{,}75^2) = 1 - (0{,}0625 + 0{,}5625) = 0{,}375$.\n2. **Filho esquerdo $E$ ($2$ altos, $2$ baixos):** $p_1 = 0{,}5, p_0 = 0{,}5 \\implies G(E) = 1 - (0{,}25 + 0{,}25) = 0{,}50$.\n3. **Filho direito $D$ ($0$ altos, $4$ baixos):** $p_1 = 0, p_0 = 1 \\implies G(D) = 1 - (0 + 1) = 0{,}00$ (nó puro).\n4. **Gini ponderado e Ganho:** $G_{\\text{corte}} = \\frac{4}{8}(0{,}50) + \\frac{4}{8}(0{,}00) = 0{,}25$, logo $\\Delta G = 0{,}375 - 0{,}25 = 0{,}125$. Mesmo com $G(E) > G(\\text{pai})$, a pureza total de $D$ reduz a impureza média ponderada.',
          },
          {
            prompt:
              'Um colega escreveu o seguinte fluxo antes de treinar uma Regressão Logística:\n```python\ndf["renda"] = df["renda"].fillna(df["renda"].median())\nX = pd.get_dummies(df.drop(columns=["alvo"]))\nX = StandardScaler().fit_transform(X)\nX_tr, X_te, y_tr, y_te = train_test_split(X, df["alvo"], test_size=0.2)\n```\nIdentifique os vazamentos de dados desse trecho e explique como reescrevê-lo corretamente.',
            hint: 'Verifique quais operações estatísticas foram ajustadas antes da divisão em treino e teste e o que acontece com categorias novas em produção.',
            solution:
              '- **Vazamento 1 (`fillna` com mediana global):** a mediana de `renda` usou valores do conjunto de teste.\n- **Vazamento 2 (`pd.get_dummies` global):** o conjunto de categorias observadas no teste vazou para a estrutura de colunas (além de não tratar categorias inéditas em produção).\n- **Vazamento 3 (`StandardScaler().fit_transform(X)` global):** média e desvio padrão de todas as colunas incorporaram os dados de teste.\n- **Correção:** faça primeiro `train_test_split(X_bruto, y, stratify=y, random_state=42)` e encapsule `SimpleImputer(strategy="median")` + `StandardScaler()` (numéricas) e `SimpleImputer(strategy="most_frequent")` + `OneHotEncoder(handle_unknown="ignore")` (categóricas) dentro de um `ColumnTransformer` acoplado ao `Pipeline`, ajustando com `.fit(X_tr, y_tr)`.',
          },
          {
            prompt:
              'Um modelo de aprovação de crédito (classe $1$ = bom pagador aprovado) foi testado em $200$ clientes e gerou os seguintes resultados por região:\n- **Região A ($150$ clientes):** $\\text{VP}=90, \\text{FP}=10, \\text{FN}=10, \\text{VN}=40$.\n- **Região B ($50$ clientes):** $\\text{VP}=15, \\text{FP}=5, \\text{FN}=15, \\text{VN}=15$.\nCalcule a acurácia e o Recall **globais** e depois **por região**. Que problema a auditoria por subgrupo revela?',
            hint: 'Some as quatro células das duas regiões para obter a matriz global; lembre que $\\text{Recall} = \\text{VP}/(\\text{VP}+\\text{FN})$.',
            solution:
              '1. **Métricas globais ($N = 200$):** $\\text{VP}=105, \\text{FP}=15, \\text{FN}=25, \\text{VN}=55$.\n   - Acurácia global $= (105 + 55)/200 = 160/200 = 80{,}0\\%$.\n   - Recall global $= 105/(105 + 25) = 105/130 \\approx 80{,}8\\%$.\n2. **Região A ($N = 150$):** Acurácia $= 130/150 \\approx 86{,}7\\%$; Recall $= 90/(90 + 10) = 90{,}0\\%$.\n3. **Região B ($N = 50$):** Acurácia $= 30/50 = 60{,}0\\%$; Recall $= 15/(15 + 15) = 50{,}0\\%$.\n4. **Diagnóstico:** as métricas globais (em torno de $80\\%$) escondem uma disparidade grave: enquanto $90\\%$ dos bons pagadores da Região A são aprovados, **metade ($50\\%$) dos bons pagadores da Região B é injustamente rejeitada**. Antes de ir para produção, é preciso investigar sub-representação, qualidade dos dados e limiares na Região B.',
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
