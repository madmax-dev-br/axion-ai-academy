import type { GlossaryEntry } from '../types/course';

export const glossaryEntries: GlossaryEntry[] = [
  // Semana 0 — Nivelamento
  {
    id: 'gl-variavel',
    term: 'Variável',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Nome que guarda um valor na memória (número, texto, lista ou tabela) para você reutilizar ou alterar esse dado ao longo do programa.',
  },
  {
    id: 'gl-numpy-array',
    term: 'Array NumPy',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Tabela numérica do NumPy que mantém valores do mesmo tipo juntos na memória e faz contas em bloco, sem precisar escrever laços `for` em Python.',
  },
  {
    id: 'gl-somatorio',
    term: 'Somatório ($\\Sigma$)',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Jeito curto de escrever a soma de vários termos em sequência, como $\\sum_{i=1}^{3} x_i = x_1 + x_2 + x_3$. No código, faz o mesmo papel de um laço que acumula valores.',
  },
  {
    id: 'gl-logaritmo',
    term: 'Logaritmo ($\\ln$ e $\\log_2$)',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Conta inversa da potência: diz a que potência elevar a base para chegar num número. Em IA, troca produtos longos de probabilidades por somas que não zeram por underflow.',
  },
  {
    id: 'gl-venv',
    term: 'Ambiente virtual (`venv`)',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Pasta separada que guarda o Python e as bibliotecas de um único projeto. Evita que instalar um pacote novo quebre outro trabalho na mesma máquina.',
  },
  {
    id: 'gl-git',
    term: 'Git',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Ferramenta que grava o histórico de mudanças do código em versões chamadas commits. Permite voltar atrás, comparar alterações e trabalhar em ramos separados.',
  },

  // Semana 1 — Fundações & Álgebra Linear
  {
    id: 'gl-supervisionado',
    term: 'Aprendizado supervisionado',
    category: 'Fundações',
    weekId: 1,
    definition:
      'Treinamento em que cada exemplo vem com a resposta certa (o rótulo). Olhando milhares desses pares, o modelo aprende a prever a saída para dados novos.',
  },
  {
    id: 'gl-nao-supervisionado',
    term: 'Aprendizado não supervisionado',
    category: 'Fundações',
    weekId: 1,
    definition:
      'Aqui os dados chegam sem rótulos. O algoritmo busca estrutura por conta própria, como agrupar itens parecidos, reduzir colunas ou apontar casos fora do padrão.',
  },
  {
    id: 'gl-autossupervisionado',
    term: 'Aprendizado autossupervisionado',
    category: 'Fundações',
    weekId: 1,
    definition:
      'O próprio dado vira o gabarito, sem marcação humana. É assim que um LLM treina ao esconder o próximo token de uma frase e tentar prevê-lo.',
  },
  {
    id: 'gl-perceptron',
    term: 'Perceptron',
    category: 'Fundações',
    weekId: 1,
    definition:
      'Classificador linear criado por Frank Rosenblatt em 1958. Ele multiplica cada entrada por um peso, soma um viés e corrige esses pesos toda vez que erra a classe.',
  },
  {
    id: 'gl-vetor-embedding',
    term: 'Vetor e embedding',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Um vetor é uma lista ordenada de números em $\\mathbb{R}^d$. Um embedding é um vetor aprendido pelo modelo que coloca itens parecidos (palavras, frases ou imagens) perto uns dos outros no espaço.',
  },
  {
    id: 'gl-produto-escalar',
    term: 'Produto escalar (Dot Product)',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Multiplica duas listas posição por posição e soma tudo: $\\mathbf{a} \\cdot \\mathbf{b} = \\sum_i a_i b_i$. O resultado junta o alinhamento das direções com o tamanho de cada vetor.',
  },
  {
    id: 'gl-cosseno',
    term: 'Similaridade de cosseno',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Divide o produto escalar pelo produto dos comprimentos dos vetores: $\\frac{\\mathbf{a} \\cdot \\mathbf{b}}{\\|\\mathbf{a}\\|\\|\\mathbf{b}\\|}$. Fica entre $-1$ e $1$ e compara só a direção, ignorando o tamanho.',
  },
  {
    id: 'gl-tensor',
    term: 'Tensor e shape',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Estende a ideia de número (0D), vetor (1D) e matriz (2D) para quantos eixos você precisar. O `shape` indica o tamanho de cada eixo, como `(lote, tokens, dim)`.',
  },

  // Semana 2 — Cálculo, Probabilidade & Informação
  {
    id: 'gl-derivada',
    term: 'Derivada',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Mede quanto a saída de uma função muda quando você mexe bem pouquinho numa entrada. Mostra a inclinação da curva naquele ponto.',
  },
  {
    id: 'gl-gradiente',
    term: 'Gradiente ($\\nabla L$)',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Vetor que reúne todas as derivadas parciais da função de perda. Como ele aponta para onde o erro sobe mais depressa, o treino dá passos na direção contrária.',
  },
  {
    id: 'gl-regra-cadeia',
    term: 'Regra da cadeia',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Regra do cálculo para derivar uma função dentro de outra multiplicando as derivadas de cada etapa pelo caminho. É a conta por trás do backpropagation.',
  },
  {
    id: 'gl-bayes',
    term: 'Teorema de Bayes',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Fórmula para atualizar a chance de uma hipótese quando chega uma evidência nova, combinando a probabilidade inicial (prior) com o quanto o dado é esperado (verossimilhança).',
  },
  {
    id: 'gl-softmax',
    term: 'Softmax',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Converte uma lista de pontuações reais (logits) em probabilidades positivas que somam 1. No código, subtrai-se o maior logit antes da exponencial para não passar do maior número que o ponto flutuante representa (overflow).',
  },
  {
    id: 'gl-mle',
    term: 'Máxima verossimilhança (MLE)',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Critério estatístico que ajusta os parâmetros para deixar os dados observados o mais prováveis possível. Na prática, equivale a minimizar a log-verossimilhança negativa.',
  },
  {
    id: 'gl-entropia',
    term: 'Entropia ($H$)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Mede a incerteza média de uma distribuição de probabilidade. Também marca o mínimo teórico de bits médios necessários para codificar amostras dela em bloco.',
  },
  {
    id: 'gl-cross-entropy',
    term: 'Entropia cruzada (Cross-Entropy)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Função de perda usada em classificação e LLMs. Ela aplica uma multa grande sempre que o modelo dá probabilidade baixa para a classe ou o token que realmente aconteceu.',
  },
  {
    id: 'gl-kl',
    term: 'Divergência KL ($D_{\\text{KL}}$)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Mede quanto uma distribuição prevista $Q$ se afasta de uma distribuição de referência $P$. Não é simétrica, é sempre $\\ge 0$ e só dá $0$ quando $P = Q$.',
  },
  {
    id: 'gl-perplexidade',
    term: 'Perplexidade (PPL)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Exponencial da entropia cruzada média ($e^H$ em nats ou $2^H$ em bits). Mostra entre quantos tokens igualmente prováveis o LLM ainda fica em dúvida em média.',
  },

  // Semana 3 — Machine Learning Clássico & Prática Tabular
  {
    id: 'gl-mse',
    term: 'MSE (erro quadrático médio)',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Calcula a média dos erros ao quadrado entre o previsto e o real: $\\frac{1}{n}\\sum (\\hat{y}_i - y_i)^2$. Por elevar ao quadrado, castiga erros grandes muito mais do que desvios pequenos.',
  },
  {
    id: 'gl-regressao-logistica',
    term: 'Regressão logística e BCE',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Modelo linear para classificação binária que passa a soma ponderada pela sigmoide para devolver uma probabilidade entre 0 e 1, ajustado com Binary Cross-Entropy (BCE).',
  },
  {
    id: 'gl-regularizacao',
    term: 'Regularização L2 e Weight Decay',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Seguram o crescimento dos pesos para ajudar o modelo a generalizar melhor. Dão a mesma atualização no SGD puro, mas divergem em otimizadores adaptativos como o Adam, motivo pelo qual se usa o AdamW.',
  },
  {
    id: 'gl-sgd-adam',
    term: 'SGD, Momentum e Adam',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Otimizadores que atualizam os pesos usando o gradiente de minilotes. O Momentum soma uma inércia aos passos; o Adam ajusta o tamanho do passo para cada parâmetro usando a média e a variância dos gradientes.',
  },
  {
    id: 'gl-overfitting',
    term: 'Overfitting e underfitting',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'No overfitting, o modelo decora o ruído dos dados de treino e vai mal em exemplos novos. No underfitting, o modelo é simples demais e não aprende nem o padrão principal.',
  },
  {
    id: 'gl-precisao-recall',
    term: 'Precisão, recall e F1',
    category: 'Avaliação',
    weekId: 3,
    definition:
      'A precisão diz quantos alarmes positivos acertaram; o recall diz quantos casos positivos reais o modelo encontrou. O F1 combina os dois pela média harmônica.',
  },
  {
    id: 'gl-roc-pr-auc',
    term: 'ROC-AUC e PR-AUC',
    category: 'Avaliação',
    weekId: 3,
    definition:
      'Áreas sob curvas que avaliam o classificador em todos os limiares de corte. Quando a classe positiva é rara, a PR-AUC costuma expor erros que a ROC-AUC esconde.',
  },
  {
    id: 'gl-kmeans',
    term: 'k-means',
    category: 'Não Supervisionado',
    weekId: 3,
    definition:
      'Algoritmo que separa pontos em $k$ grupos repetindo dois passos: liga cada ponto ao centroide mais perto e move cada centroide para a média do seu grupo.',
  },
  {
    id: 'gl-pca',
    term: 'PCA (análise de componentes principais)',
    category: 'Não Supervisionado',
    weekId: 3,
    definition:
      'Técnica linear para reduzir o número de colunas projetando os dados nos eixos perpendiculares de maior variância. Em bibliotecas numéricas, costuma ser calculada via decomposição SVD.',
  },
  {
    id: 'gl-data-leakage',
    term: 'Data Leakage (vazamento de dados)',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Acontece quando informações da validação ou do teste entram sem querer no pré-processamento ou no treino, como normalizar a tabela inteira antes de dividir. As métricas sobem de forma enganosa.',
  },
  {
    id: 'gl-validacao-cruzada',
    term: 'Validação cruzada ($k$-fold)',
    category: 'Avaliação',
    weekId: 3,
    definition:
      'Divide os dados de treino em $k$ pedaços iguais e treina $k$ vezes, sempre deixando um pedaço de fora para avaliar. A média das notas evita depender de uma divisão só.',
  },

  // Semana 4 — Deep Learning, MLP & PyTorch
  {
    id: 'gl-mlp',
    term: 'MLP (Multi-Layer Perceptron)',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Rede neural formada por camadas lineares intercaladas com funções não lineares. Essa mistura permite dobrar o espaço e separar padrões que nenhuma reta consegue dividir, como o XOR.',
  },
  {
    id: 'gl-ativacao',
    term: 'Função de ativação (ReLU, GELU, SiLU)',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Transformação não linear aplicada número a número depois de cada camada linear. Sem ela, empilhar várias camadas equivaleria a multiplicar por uma única matriz.',
  },
  {
    id: 'gl-init',
    term: 'Inicialização Xavier e He',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Regras para sortear os pesos iniciais com variância ajustada ao número de entradas. Evitam que sinais e gradientes desapareçam ou explodam já nos primeiros passos.',
  },
  {
    id: 'gl-backprop',
    term: 'Backpropagation (Autograd)',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Algoritmo que aplica a regra da cadeia de trás para frente no grafo de contas. Assim, calcula numa única passada o gradiente da perda em relação a todos os pesos.',
  },
  {
    id: 'gl-early-stopping',
    term: 'Early Stopping',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Regra que interrompe o treino e restaura o melhor checkpoint salvo quando a perda de validação para de cair por várias épocas seguidas.',
  },

  // Semana 5 — CNNs, Visão Computacional & Transfer Learning
  {
    id: 'gl-norm',
    term: 'BatchNorm e LayerNorm',
    category: 'Deep Learning',
    weekId: 5,
    definition:
      'Camadas que colocam as ativações intermediárias numa escala estável durante o treino. A BatchNorm normaliza ao longo do lote; a LayerNorm normaliza ao longo das colunas de cada exemplo.',
  },
  {
    id: 'gl-resnet',
    term: 'Conexão residual (Skip Connection)',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Atalho que soma a entrada de um bloco direto na saída ($y = x + F(x)$). Isso deixa o gradiente passar sem enfraquecer e torna viável treinar redes muito profundas.',
  },
  {
    id: 'gl-conv2d',
    term: 'Convolução 2D e pooling',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'A convolução desliza filtros pequenos com pesos compartilhados pela imagem para achar bordas e texturas. O pooling resume regiões vizinhas para diminuir altura e largura.',
  },
  {
    id: 'gl-transfer-learning',
    term: 'Transfer Learning e Fine-Tuning',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Reaproveita um modelo já treinado numa base grande para resolver uma tarefa nova com menos dados, congelando parte das camadas ou ajustando os pesos aos poucos.',
  },
  {
    id: 'gl-data-aug',
    term: 'Data Augmentation',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Cria variações válidas das amostras durante o treino, como recorte, espelhamento e mudança de brilho. Ajuda o modelo a ver mais diversidade e a decorar menos.',
  },
  {
    id: 'gl-vit',
    term: 'Vision Transformer (ViT)',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Arquitetura que corta a imagem em quadradinhos (patches), transforma cada pedaço num vetor e processa essa fila com blocos Transformer.',
  },
  {
    id: 'gl-iou-nms',
    term: 'IoU e NMS',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'IoU (Intersection over Union) mede quanto duas caixas delimitadoras se sobrepõem. NMS (Non-Maximum Suppression) descarta caixas duplicadas apontando para o mesmo objeto.',
  },
  {
    id: 'gl-unet-dice',
    term: 'U-Net e índice Dice',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'U-Net é uma arquitetura que reduz a imagem e depois a reconstrói usando atalhos espaciais para classificar pixel por pixel. O índice Dice mede quanto a máscara prevista coincide com a real.',
  },

  // Semana 6 — Sequências, Embeddings & NLP
  {
    id: 'gl-rnn-lstm',
    term: 'RNN e LSTM',
    category: 'NLP & Sequências',
    weekId: 6,
    definition:
      'Redes recorrentes que leem sequências um passo por vez mantendo um resumo interno (estado oculto). A LSTM adiciona portas (entrada, esquecimento e saída) para guardar informações mais antigas.',
  },
  {
    id: 'gl-bpe',
    term: 'BPE (Byte-Pair Encoding)',
    category: 'NLP & Sequências',
    weekId: 6,
    definition:
      'Algoritmo de tokenização por subpalavras que junta repetidamente os pares de símbolos vizinhos mais comuns no texto até atingir o tamanho de vocabulário escolhido.',
  },
  {
    id: 'gl-tfidf',
    term: 'TF-IDF',
    category: 'NLP & Sequências',
    weekId: 6,
    definition:
      'Pontuação clássica para busca em texto que multiplica a frequência da palavra no documento (TF) pela raridade dela na coleção inteira (IDF), dando peso maior a termos específicos.',
  },

  // Semana 7 — Transformers
  {
    id: 'gl-self-attention',
    term: 'Self-Attention (Q, K, V)',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Cada token produz uma consulta ($Q$), uma chave ($K$) e um valor ($V$). Comparando $Q$ com as chaves $K$, o modelo decide quanto peso dar a cada outro token da sequência.',
  },
  {
    id: 'gl-mha',
    term: 'Multi-Head Attention',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Roda várias cabeças de atenção em paralelo em subespaços menores. Cada cabeça pode acompanhar um tipo de relação, como concordância, significado ou proximidade.',
  },
  {
    id: 'gl-mascara-causal',
    term: 'Máscara causal',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Matriz triangular aplicada antes da softmax que zera a atenção para tokens futuros. Impede que modelos autoregressivos espiem o que ainda devem prever no treino.',
  },
  {
    id: 'gl-rope',
    term: 'RoPE (Rotary Position Embedding)',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Codificação de posição que gira pares de coordenadas de $Q$ e $K$ por ângulos proporcionais ao índice do token. Com isso, o produto escalar passa a depender só da distância relativa.',
  },
  {
    id: 'gl-rmsnorm-swiglu',
    term: 'RMSNorm e SwiGLU',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Peças comuns em LLMs atuais: RMSNorm normaliza só pela raiz da média dos quadrados (sem subtrair a média), e SwiGLU usa uma porta multiplicativa com ativação SiLU na camada feed-forward.',
  },
  {
    id: 'gl-moe',
    term: 'Mixture of Experts (MoE)',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Arquitetura em que um roteador encaminha cada token para apenas um subconjunto de redes especialistas (top-$k$). Aumenta o total de parâmetros sem multiplicar a conta feita por token.',
  },
  {
    id: 'gl-cross-attention',
    term: 'Cross-Attention',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Atenção entre duas fontes diferentes: as consultas ($Q$) vêm de uma sequência, como o decodificador, e as chaves e valores ($K, V$) vêm de outra, como um codificador de texto ou imagem.',
  },

  // Semana 8 — Inferência, Quantização & Escala
  {
    id: 'gl-chinchilla',
    term: 'Leis de escala (Chinchilla)',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Relações medidas em experimentos entre número de parâmetros, tokens de treino e erro final. Mostram que, com um orçamento fixo de computação, o tamanho do modelo e a quantidade de dados devem crescer juntos.',
  },
  {
    id: 'gl-sampling',
    term: 'Temperatura, Top-k e Top-p',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Controles usados para escolher o próximo token num LLM. A temperatura deixa a distribuição mais concentrada ou espalhada; top-$k$ mantém só os $k$ tokens mais prováveis; top-$p$ (nucleus) corta assim que a soma das probabilidades passa de $p$.',
  },
  {
    id: 'gl-kv-cache',
    term: 'KV Cache',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Área na memória da GPU que guarda os vetores $K$ e $V$ dos tokens já lidos para o modelo não recalcular tudo a cada palavra nova gerada.',
  },
  {
    id: 'gl-paged-attention',
    term: 'PagedAttention e Continuous Batching',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'PagedAttention divide o KV Cache em blocos que não precisam ficar seguidos na memória, derrubando o desperdício para menos de 4%. Continuous Batching encaixa e libera pedidos a cada passo de geração.',
  },
  {
    id: 'gl-speculative',
    term: 'Speculative Decoding',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Acelera a geração colocando um modelo menor para sugerir vários tokens seguidos enquanto o modelo grande confere todos de uma vez. A saída preserva a mesma distribuição de probabilidades do modelo original.',
  },
  {
    id: 'gl-fp16-bf16',
    term: 'FP16, BF16 e FP8',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Formatos numéricos mais curtos para rodar treino e inferência mais rápido em GPU. O BF16 guarda o mesmo alcance de expoente do FP32, com menos casas decimais, o que evita estouros frequentes.',
  },
  {
    id: 'gl-quantizacao',
    term: 'Quantização (INT8 / INT4 / NF4)',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Troca pesos em ponto flutuante (e às vezes ativações) por números com menos bits. Diminui o gasto de VRAM e a quantidade de dados movidos da memória a cada passo.',
  },
  {
    id: 'gl-ddp-fsdp',
    term: 'DDP, FSDP e ZeRO',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Formas de treinar um modelo em várias GPUs ao mesmo tempo. No DDP, cada GPU guarda uma cópia completa e sincroniza os gradientes (pela média); FSDP e ZeRO repartem estados do otimizador, gradientes e pesos entre as placas.',
  },

  // Semana 9 — Alinhamento, RL & Raciocínio
  {
    id: 'gl-lora',
    term: 'LoRA e QLoRA',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Técnicas de ajuste fino que congelam o modelo original e treinam só matrizes pequenas de posto baixo ($A$ e $B$). A QLoRA faz o mesmo em cima de um modelo base quantizado em 4 bits.',
  },
  {
    id: 'gl-mdp',
    term: 'MDP (processo de decisão de Markov)',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Modelo matemático do aprendizado por reforço formado por estados, ações, regras de transição, recompensas e um fator de desconto $\\gamma$ para ganhos futuros.',
  },
  {
    id: 'gl-bellman',
    term: 'Equação de Bellman',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Relação recursiva que define o valor de um estado como a recompensa imediata somada ao valor descontado dos próximos estados possíveis.',
  },
  {
    id: 'gl-ppo',
    term: 'PPO (Proximal Policy Optimization)',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Algoritmo de aprendizado por reforço que trava o tamanho de cada mudança na política (clipping) para impedir que uma atualização brusca estrague o que o agente já aprendeu.',
  },
  {
    id: 'gl-rlhf-dpo',
    term: 'RLHF e DPO',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'No RLHF, você treina um modelo de recompensa com preferências humanas e depois ajusta o LLM por reforço. No DPO, otimiza a política direto sobre pares de resposta preferida e rejeitada, sem treinar modelo de recompensa separado.',
  },
  {
    id: 'gl-grpo',
    term: 'GRPO (Group Relative Policy Optimization)',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Algoritmo de reforço que gera várias respostas para o mesmo pedido e calcula a vantagem de cada uma comparando com a média e o desvio do grupo, dispensando uma rede crítica separada.',
  },
  {
    id: 'gl-reward-hacking',
    term: 'Reward Hacking',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Acontece quando o modelo descobre um atalho na função de recompensa para tirar nota alta sem fazer o que realmente era esperado.',
  },

  // Semana 10 — Difusão, Flow Matching & Controle
  {
    id: 'gl-vae-elbo',
    term: 'VAE e ELBO',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Autoencoder variacional que aprende um espaço latente probabilístico maximizando o ELBO, um termo que equilibra reconstruir bem o dado original e manter o espaço latente perto de uma distribuição normal padrão.',
  },
  {
    id: 'gl-difusao',
    term: 'Difusão (DDPM / DDIM)',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Família de modelos geradores que aprende a desfazer aos poucos a adição de ruído gaussiano. O DDIM segue trajetórias determinísticas e precisa de bem menos passos para gerar uma imagem.',
  },
  {
    id: 'gl-flow-matching',
    term: 'Flow Matching',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Treina a rede para prever a direção e a velocidade ao longo de caminhos retos entre o ruído e o dado real. Simplifica o treino e acelera a geração ao resolver uma equação diferencial ordinária (EDO).',
  },
  {
    id: 'gl-cfg',
    term: 'Classifier-Free Guidance (CFG)',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Mistura a previsão feita com o prompt e a previsão feita sem prompt para puxar a imagem na direção do texto pedido, trocando um pouco de variedade por mais obediência.',
  },
  {
    id: 'gl-fid-clipscore',
    term: 'FID e CLIPScore',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'O FID compara a distribuição das imagens geradas com a de imagens reais num espaço de características. O CLIPScore mede o quanto a imagem gerada combina com o texto do pedido.',
  },
  {
    id: 'gl-controlnet',
    term: 'ControlNet',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Ramo extra ligado a um modelo de difusão já treinado para obedecer a guias espaciais exatos, como contornos de borda, mapa de profundidade ou pose de uma pessoa.',
  },

  // Semana 11 — Áudio IA
  {
    id: 'gl-nyquist',
    term: 'PCM e teorema de Nyquist',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'PCM grava o som como uma fila de medições periódicas de amplitude. Pelo teorema de Nyquist, a taxa de amostragem precisa superar o dobro da frequência mais alta do sinal para não distorcer o áudio (aliasing).',
  },
  {
    id: 'gl-stft-mel',
    term: 'STFT e mel-espectrograma',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'A STFT mede quais frequências aparecem em janelas curtas ao longo do tempo. O mel-espectrograma reagrupa essas frequências numa escala próxima de como o ouvido humano percebe intervalos de altura.',
  },
  {
    id: 'gl-ctc-wer',
    term: 'CTC e WER',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'CTC é uma função de perda que alinha quadros de áudio ao texto sem precisar marcar o instante exato de cada letra. WER (Word Error Rate) mede a fração de erros de palavras numa transcrição.',
  },
  {
    id: 'gl-rvq',
    term: 'Codec neural e RVQ',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'Compressor neural que transforma ondas sonoras em tokens discretos. Na quantização vetorial residual (RVQ), cada estágio seguinte codifica o erro que sobrou do estágio anterior.',
  },

  // Semana 12 — Multimodalidade, Agentes & Evals
  {
    id: 'gl-clip',
    term: 'CLIP e perda InfoNCE',
    category: 'Multimodal',
    weekId: 12,
    definition:
      'Treino contrastivo que coloca imagens e textos no mesmo espaço vetorial, aproximando pares que combinam e afastando pares errados dentro do lote.',
  },
  {
    id: 'gl-rrf',
    term: 'Busca híbrida (BM25 + RRF)',
    category: 'RAG & Agentes',
    weekId: 12,
    definition:
      'Mistura busca exata por palavras (BM25) com busca vetorial por significado. O Reciprocal Rank Fusion (RRF) junta as listas somando $\\frac{1}{k + \\text{posição}}$, sem precisar colocar as pontuações na mesma escala.',
  },
  {
    id: 'gl-prompt-injection',
    term: 'Prompt Injection',
    category: 'Segurança',
    weekId: 12,
    definition:
      'Ataque em que instruções escondidas em conteúdo externo (documentos, páginas da web ou descrições de ferramentas) tentam desviar o modelo ou vazar dados.',
  },
  {
    id: 'gl-passk-ece',
    term: '`pass@k` e calibração (ECE)',
    category: 'Avaliação',
    weekId: 12,
    definition:
      '`pass@k` estima a chance de pelo menos uma entre $k$ tentativas passar nos testes. ECE (Expected Calibration Error) mede a distância entre a confiança informada pelo modelo e a taxa real de acerto.',
  },

  // Semana 13 — Aplicações com LLMs
  {
    id: 'gl-context-engineering',
    term: 'Engenharia de contexto e few-shot',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Escolha e organização das instruções, exemplos (few-shot), histórico e documentos enviados na janela de contexto para melhorar a resposta sem desperdiçar tokens.',
  },
  {
    id: 'gl-rag',
    term: 'RAG (Retrieval-Augmented Generation)',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Busca trechos relevantes numa base externa e entrega esse material junto com a pergunta para o LLM responder com apoio em fontes que podem ser atualizadas sem retreinar o modelo.',
  },
  {
    id: 'gl-ir-metrics',
    term: 'Recall@k, MRR e nDCG',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Métricas para avaliar sistemas de busca: Recall@k mede quantos itens relevantes entraram no topo $k$; MRR olha quão cedo aparece o primeiro acerto; nDCG dá peso maior a itens muito relevantes no alto da lista.',
  },
  {
    id: 'gl-agente-mcp',
    term: 'Agente de IA e MCP',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Um agente usa um LLM num laço que escolhe ferramentas, lê os resultados e decide o próximo passo até terminar a tarefa. O MCP (Model Context Protocol) padroniza como clientes se ligam a servidores de ferramentas.',
  },

  // Semana 14 — Produção, Responsabilidade & Capstone
  {
    id: 'gl-mlops',
    term: 'MLOps',
    category: 'Produção',
    weekId: 14,
    definition:
      'Rotina de engenharia para versionar dados, modelos e prompts, rodar testes e evals automáticos em integração contínua, empacotar APIs (com Docker, por exemplo) e vigiar sistemas de IA em produção.',
  },
  {
    id: 'gl-drift',
    term: 'Data Drift e Concept Drift',
    category: 'Produção',
    weekId: 14,
    definition:
      'Data drift ocorre quando o perfil dos dados de entrada muda com o tempo. Concept drift ocorre quando muda a própria relação entre as entradas e a resposta correta.',
  },
  {
    id: 'gl-observabilidade',
    term: 'TTFT e latência p95',
    category: 'Produção',
    weekId: 14,
    definition:
      'TTFT (Time To First Token) mede quanto tempo leva até o primeiro token aparecer na tela. Latência p95 indica o tempo máximo cumprido por 95% das requisições.',
  },
  {
    id: 'gl-shap',
    term: 'Interpretabilidade e SHAP',
    category: 'IA Responsável',
    weekId: 14,
    definition:
      'Formas de explicar por que um modelo deu certa previsão. O SHAP reparte a contribuição de cada variável de entrada usando os valores de Shapley da teoria dos jogos.',
  },
  {
    id: 'gl-lgpd-aiact',
    term: 'LGPD, AI Act e Red Teaming',
    category: 'IA Responsável',
    weekId: 14,
    definition:
      'A LGPD regula o uso de dados pessoais no Brasil; o AI Act classifica sistemas de IA por nível de risco na União Europeia; Red Teaming reúne testes adversariais planejados para achar falhas e abusos antes do lançamento.',
  },
];
