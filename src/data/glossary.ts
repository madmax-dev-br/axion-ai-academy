import type { GlossaryEntry } from '../types/course';

export const glossaryEntries: GlossaryEntry[] = [
  // Semana 0 — Nivelamento
  {
    id: 'gl-variavel',
    term: 'Variável',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Nome dado a um espaço na memória do computador para guardar um valor (número, texto, lista ou tabela) e reutilizá-lo no código.',
  },
  {
    id: 'gl-numpy-array',
    term: 'Array NumPy',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Estrutura numérica do pacote NumPy que armazena números do mesmo tipo em bloco contínuo de memória e executa contas vetorizadas sem laços manuais.',
  },
  {
    id: 'gl-somatorio',
    term: 'Somatório ($\\Sigma$)',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Notação matemática compacta para somar vários termos em sequência; por exemplo, $\\sum_{i=1}^{3} x_i = x_1 + x_2 + x_3$.',
  },
  {
    id: 'gl-logaritmo',
    term: 'Logaritmo ($\\ln$ e $\\log_2$)',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Operação inversa da exponenciação: indica a que potência elevar a base para obter um número. Transforma produtos de probabilidades em somas estáveis.',
  },
  {
    id: 'gl-venv',
    term: 'Ambiente virtual (`venv`)',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Pasta isolada que guarda uma instalação própria de Python e pacotes para um projeto, evitando conflitos de versão entre trabalhos diferentes.',
  },
  {
    id: 'gl-git',
    term: 'Git',
    category: 'Nivelamento',
    weekId: 0,
    definition:
      'Sistema de controle de versão que registra o histórico de alterações do código em commits, permitindo comparar mudanças e trabalhar em ramificações.',
  },

  // Semana 1 — Fundações & Álgebra Linear
  {
    id: 'gl-supervisionado',
    term: 'Aprendizado supervisionado',
    category: 'Fundações',
    weekId: 1,
    definition:
      'Treinamento em que cada exemplo vem acompanhado da resposta correta (rótulo), permitindo ao modelo aprender um mapeamento de entradas para saídas.',
  },
  {
    id: 'gl-nao-supervisionado',
    term: 'Aprendizado não supervisionado',
    category: 'Fundações',
    weekId: 1,
    definition:
      'Aprendizado a partir de dados sem rótulos, voltado a descobrir agrupamentos, reduzir dimensões ou detectar padrões incomuns.',
  },
  {
    id: 'gl-autossupervisionado',
    term: 'Aprendizado autossupervisionado',
    category: 'Fundações',
    weekId: 1,
    definition:
      'Treinamento em que os próprios dados geram o alvo de previsão — como prever o próximo token de um texto sem anotação humana manual.',
  },
  {
    id: 'gl-perceptron',
    term: 'Perceptron',
    category: 'Fundações',
    weekId: 1,
    definition:
      'Modelo linear proposto por Frank Rosenblatt (1958) que soma entradas ponderadas por pesos, adiciona viés e ajusta esses pesos quando erra a classificação.',
  },
  {
    id: 'gl-vetor-embedding',
    term: 'Vetor e Embedding',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Vetor é uma lista ordenada de números em $\\mathbb{R}^d$. Um embedding é um vetor aprendido que posiciona itens parecidos (palavras, imagens) próximos no espaço.',
  },
  {
    id: 'gl-produto-escalar',
    term: 'Produto escalar (Dot Product)',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Soma dos produtos elemento a elemento de dois vetores: $\\mathbf{a} \\cdot \\mathbf{b} = \\sum_i a_i b_i$. Mede alinhamento combinado com magnitude.',
  },
  {
    id: 'gl-cosseno',
    term: 'Similaridade de cosseno',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Produto escalar dividido pelo produto das normas: $\\frac{\\mathbf{a} \\cdot \\mathbf{b}}{\\|\\mathbf{a}\\|\\|\\mathbf{b}\\|}$. Compara apenas a direção dos vetores, entre $-1$ e $1$.',
  },
  {
    id: 'gl-tensor',
    term: 'Tensor e Shape',
    category: 'Álgebra Linear',
    weekId: 1,
    definition:
      'Generalização de escalar (0D), vetor (1D) e matriz (2D) para qualquer número de eixos; o shape descreve o tamanho de cada eixo, como `(lote, tokens, dim)`.',
  },

  // Semana 2 — Cálculo, Probabilidade & Informação
  {
    id: 'gl-derivada',
    term: 'Derivada',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Taxa de variação instantânea de uma função em relação a uma entrada: mede quanto a saída muda quando damos um passo minúsculo na variável.',
  },
  {
    id: 'gl-gradiente',
    term: 'Gradiente ($\\nabla L$)',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Vetor formado por todas as derivadas parciais de uma função de perda; aponta na direção de maior crescimento do erro, por isso descemos no sentido oposto.',
  },
  {
    id: 'gl-regra-cadeia',
    term: 'Regra da cadeia',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Regra do cálculo para derivar funções compostas multiplicando as derivadas locais ao longo do caminho: base matemática do backpropagation.',
  },
  {
    id: 'gl-bayes',
    term: 'Teorema de Bayes',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Fórmula que atualiza a probabilidade de uma hipótese à luz de nova evidência, combinando probabilidade prévia (prior) e verossimilhança.',
  },
  {
    id: 'gl-softmax',
    term: 'Softmax',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Função que transforma pontuações reais (logits) em probabilidades positivas que somam 1. Na prática subtrai-se o maior logit antes da exponencial para evitar overflow.',
  },
  {
    id: 'gl-mle',
    term: 'Máxima Verossimilhança (MLE)',
    category: 'Cálculo & Probabilidade',
    weekId: 2,
    definition:
      'Princípio estatístico que escolhe os parâmetros do modelo que tornam os dados observados o mais prováveis possível; equivale a minimizar a log-verossimilhança negativa.',
  },
  {
    id: 'gl-entropia',
    term: 'Entropia ($H$)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Medida média de incerteza de uma distribuição de probabilidade; define o limite inferior teórico de bits médios necessários para codificar amostras em bloco.',
  },
  {
    id: 'gl-cross-entropy',
    term: 'Entropia cruzada (Cross-Entropy)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Função de perda padrão em classificação e LLMs que penaliza fortemente o modelo quando ele atribui baixa probabilidade à classe ou token verdadeiro.',
  },
  {
    id: 'gl-kl',
    term: 'Divergência KL ($D_{\\text{KL}}$)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Medida assimétrica de quanto uma distribuição prevista $Q$ se afasta de uma distribuição de referência $P$; é sempre $\\ge 0$ e vale $0$ apenas se $P = Q$.',
  },
  {
    id: 'gl-perplexidade',
    term: 'Perplexidade (PPL)',
    category: 'Teoria da Informação',
    weekId: 2,
    definition:
      'Exponencial da entropia cruzada média ($e^H$ em nats ou $2^H$ em bits): indica o número efetivo de opções igualmente prováveis entre as quais um LLM está em dúvida.',
  },

  // Semana 3 — Machine Learning Clássico & Prática Tabular
  {
    id: 'gl-mse',
    term: 'MSE (Erro Quadrático Médio)',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Média dos quadrados das diferenças entre previsões e valores reais: $\\frac{1}{n}\\sum (\\hat{y}_i - y_i)^2$. Penaliza erros grandes mais fortemente.',
  },
  {
    id: 'gl-regressao-logistica',
    term: 'Regressão logística e BCE',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Classificador linear que passa a combinação linear pela sigmoide para estimar probabilidades binárias, treinado com Binary Cross-Entropy (BCE).',
  },
  {
    id: 'gl-regularizacao',
    term: 'Regularização L2 e Weight Decay',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Técnicas que limitam o crescimento dos pesos para melhorar a generalização. Coincidem no SGD puro, mas divergem em otimizadores adaptativos como Adam (por isso existe AdamW).',
  },
  {
    id: 'gl-sgd-adam',
    term: 'SGD, Momentum e Adam',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Otimizadores iterativos que ajustam parâmetros usando gradientes de minilotes. Momentum acumula velocidade; Adam adapta o passo por parâmetro usando média e variância dos gradientes.',
  },
  {
    id: 'gl-overfitting',
    term: 'Overfitting e Underfitting',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Overfitting ocorre quando o modelo memoriza ruído do treino e vai mal em dados novos; underfitting ocorre quando o modelo é simples demais para capturar o padrão real.',
  },
  {
    id: 'gl-precisao-recall',
    term: 'Precisão, Recall e F1',
    category: 'Avaliação',
    weekId: 3,
    definition:
      'Precisão mede quantos positivos previstos são corretos; Recall mede quantos positivos reais foram encontrados; F1 é a média harmônica entre os dois.',
  },
  {
    id: 'gl-roc-pr-auc',
    term: 'ROC-AUC e PR-AUC',
    category: 'Avaliação',
    weekId: 3,
    definition:
      'Áreas sob curvas de classificação ao variar o limiar de decisão. Em bases muito desbalanceadas, a PR-AUC costuma revelar erros que a ROC-AUC mascara.',
  },
  {
    id: 'gl-kmeans',
    term: 'k-means',
    category: 'Não Supervisionado',
    weekId: 3,
    definition:
      'Algoritmo de agrupamento que divide pontos em $k$ grupos alternando entre associar cada ponto ao centroide mais próximo e recalcular a média de cada grupo.',
  },
  {
    id: 'gl-pca',
    term: 'PCA (Análise de Componentes Principais)',
    category: 'Não Supervisionado',
    weekId: 3,
    definition:
      'Método linear de redução de dimensionalidade que projeta os dados nos eixos ortogonais de maior variância, calculado na prática via decomposição SVD.',
  },
  {
    id: 'gl-data-leakage',
    term: 'Data Leakage (Vazamento de Dados)',
    category: 'Machine Learning',
    weekId: 3,
    definition:
      'Uso indevido de informação do conjunto de validação ou teste durante o pré-processamento ou treino (como normalizar antes de dividir os dados), inflando métricas falsamente.',
  },
  {
    id: 'gl-validacao-cruzada',
    term: 'Validação cruzada ($k$-fold)',
    category: 'Avaliação',
    weekId: 3,
    definition:
      'Divide o treino em $k$ partes, treina $k$ vezes deixando uma parte de fora para validar e tira a média do desempenho para reduzir dependência de uma única divisão.',
  },

  // Semana 4 — Deep Learning, MLP & PyTorch
  {
    id: 'gl-mlp',
    term: 'MLP (Multi-Layer Perceptron)',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Rede neural composta por camadas lineares intercaladas com funções de ativação não lineares, capaz de dobrar o espaço e separar padrões complexos como XOR.',
  },
  {
    id: 'gl-ativacao',
    term: 'Função de ativação (ReLU, GELU, SiLU)',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Transformação não linear aplicada elemento a elemento após cada camada linear; sem ela, várias camadas empilhadas colapsam em uma única matriz linear.',
  },
  {
    id: 'gl-init',
    term: 'Inicialização Xavier e He',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Regras para sortear os pesos iniciais com variância calibrada pelo número de entradas, evitando que ativações e gradientes morram ou explodam nas primeiras iterações.',
  },
  {
    id: 'gl-backprop',
    term: 'Backpropagation (Autograd)',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Algoritmo que aplica a regra da cadeia de trás para frente no grafo computacional para calcular em uma única passada o gradiente da perda em relação a todos os pesos.',
  },
  {
    id: 'gl-early-stopping',
    term: 'Early Stopping',
    category: 'Deep Learning',
    weekId: 4,
    definition:
      'Critério que interrompe o treino e recupera o melhor checkpoint quando a perda de validação para de melhorar por várias épocas seguidas.',
  },

  // Semana 5 — CNNs, Visão Computacional & Transfer Learning
  {
    id: 'gl-norm',
    term: 'BatchNorm e LayerNorm',
    category: 'Deep Learning',
    weekId: 5,
    definition:
      'Camadas que normalizam ativações intermediárias para estabilizar o treino. BatchNorm normaliza ao longo do lote; LayerNorm normaliza ao longo das features de cada exemplo.',
  },
  {
    id: 'gl-resnet',
    term: 'Conexão residual (Skip Connection)',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Atalho que soma a entrada de um bloco à sua saída ($y = x + F(x)$), facilitando a otimização de redes muito profundas e o fluxo direto de gradientes.',
  },
  {
    id: 'gl-conv2d',
    term: 'Convolução 2D e Pooling',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'A convolução desliza filtros pequenos com pesos compartilhados sobre uma imagem para extrair bordas e texturas; o pooling reduz a resolução espacial.',
  },
  {
    id: 'gl-transfer-learning',
    term: 'Transfer Learning e Fine-Tuning',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Reaproveitamento de um modelo pré-treinado em uma base grande, congelando ou ajustando finamente seus pesos para resolver uma tarefa nova com menos dados.',
  },
  {
    id: 'gl-data-aug',
    term: 'Data Augmentation',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Aplicação de transformações válidas durante o treino (recorte, espelhamento, variação de brilho) para aumentar a diversidade aparente dos dados e reduzir overfitting.',
  },
  {
    id: 'gl-vit',
    term: 'Vision Transformer (ViT)',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'Arquitetura que recorta uma imagem em blocos quadrados (patches), projeta cada patch em um vetor e processa a sequência com blocos Transformer.',
  },
  {
    id: 'gl-iou-nms',
    term: 'IoU e NMS',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'IoU (Intersection over Union) mede a sobreposição entre duas caixas delimitadoras; NMS (Non-Maximum Suppression) descarta detecções duplicadas do mesmo objeto.',
  },
  {
    id: 'gl-unet-dice',
    term: 'U-Net e Índice Dice',
    category: 'Visão Computacional',
    weekId: 5,
    definition:
      'U-Net é uma arquitetura codificador-decodificador com atalhos espaciais para segmentação por pixel; Dice mede a sobreposição entre a máscara prevista e a real.',
  },

  // Semana 6 — Sequências, Embeddings & NLP
  {
    id: 'gl-rnn-lstm',
    term: 'RNN e LSTM',
    category: 'NLP & Sequências',
    weekId: 6,
    definition:
      'Redes recorrentes que processam sequências passo a passo mantendo um estado oculto; a LSTM acrescenta portas (como entrada, esquecimento e saída) para reter dependências longas.',
  },
  {
    id: 'gl-bpe',
    term: 'BPE (Byte-Pair Encoding)',
    category: 'NLP & Sequências',
    weekId: 6,
    definition:
      'Algoritmo de tokenização por subpalavras que mescla iterativamente os pares de símbolos adjacentes mais frequentes no corpus até atingir o tamanho desejado de vocabulário.',
  },
  {
    id: 'gl-tfidf',
    term: 'TF-IDF',
    category: 'NLP & Sequências',
    weekId: 6,
    definition:
      'Peso clássico para textos que combina frequência do termo no documento (TF) com raridade na coleção inteira (IDF), destacando palavras mais informativas.',
  },

  // Semana 7 — Transformers
  {
    id: 'gl-self-attention',
    term: 'Self-Attention (Q, K, V)',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Mecanismo em que cada token gera consulta ($Q$), chave ($K$) e valor ($V$) para ponderar dinamicamente quais outros tokens da sequência são mais relevantes para seu contexto.',
  },
  {
    id: 'gl-mha',
    term: 'Multi-Head Attention',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Executa várias cabeças de atenção em paralelo em subespaços menores, permitindo ao modelo capturar simultaneamente relações sintáticas, semânticas e posicionais.',
  },
  {
    id: 'gl-mascara-causal',
    term: 'Máscara causal',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Matriz triangular aplicada antes da softmax que zera a atenção para tokens futuros, impedindo que modelos autoregressivos espiem a resposta durante o treino.',
  },
  {
    id: 'gl-rope',
    term: 'RoPE (Rotary Position Embedding)',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Codificação posicional que rotaciona pares de coordenadas de $Q$ e $K$ por ângulos proporcionais à posição, fazendo o produto escalar depender da distância relativa.',
  },
  {
    id: 'gl-rmsnorm-swiglu',
    term: 'RMSNorm e SwiGLU',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Blocos padrão de LLMs modernos: RMSNorm normaliza apenas pela raiz da média quadrática (sem subtrair média), e SwiGLU usa multiplicação com porta ativada por SiLU na FFN.',
  },
  {
    id: 'gl-moe',
    term: 'Mixture of Experts (MoE)',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Arquitetura esparsa em que um roteador envia cada token apenas a um subconjunto de redes especialistas (top-$k$), aumentando a capacidade total sem multiplicar o custo por token.',
  },
  {
    id: 'gl-cross-attention',
    term: 'Cross-Attention',
    category: 'Transformers',
    weekId: 7,
    definition:
      'Atenção em que as consultas ($Q$) vêm de uma sequência (como o decodificador) e as chaves e valores ($K, V$) vêm de outra fonte (como o codificador de texto ou imagem).',
  },

  // Semana 8 — Inferência, Quantização & Escala
  {
    id: 'gl-chinchilla',
    term: 'Leis de escala (Chinchilla)',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Relações empíricas entre parâmetros, tokens de treino e perda final; mostram que, para um orçamento fixo de computação, modelo e volume de dados devem crescer juntos.',
  },
  {
    id: 'gl-sampling',
    term: 'Temperatura, Top-k e Top-p',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Controles de decodificação de LLMs: temperatura ajusta a nitidez da distribuição; top-$k$ restringe aos $k$ tokens mais prováveis; top-$p$ (nucleus) corta na massa acumulada $p$.',
  },
  {
    id: 'gl-kv-cache',
    term: 'KV Cache',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Memória em GPU que guarda os vetores $K$ e $V$ dos tokens já processados para evitar recomputá-los a cada novo token gerado.',
  },
  {
    id: 'gl-paged-attention',
    term: 'PagedAttention e Continuous Batching',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'PagedAttention aloca o KV Cache em blocos não contíguos reduzindo fragmentação para menos de 4%; Continuous Batching insere e remove requisições a cada iteração de decodificação.',
  },
  {
    id: 'gl-speculative',
    term: 'Speculative Decoding',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Acelera geração usando um modelo pequeno (rascunho) para propor vários tokens e o modelo grande para verificá-los em paralelo, preservando exatamente a distribuição original.',
  },
  {
    id: 'gl-fp16-bf16',
    term: 'FP16, BF16 e FP8',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Formatos de ponto flutuante reduzidos para acelerar treino e inferência em GPUs. BF16 mantém o mesmo alcance numérico do FP32 com menos precisão decimal, evitando overflow frequente.',
  },
  {
    id: 'gl-quantizacao',
    term: 'Quantização (INT8 / INT4 / NF4)',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Compressão de pesos (e às vezes ativações) de ponto flutuante para representações com menos bits, reduzindo uso de VRAM e largura de banda de memória.',
  },
  {
    id: 'gl-ddp-fsdp',
    term: 'DDP, FSDP e ZeRO',
    category: 'Inferência & Escala',
    weekId: 8,
    definition:
      'Estratégias de treino distribuído em múltiplas GPUs: DDP replica o modelo inteiro e sincroniza gradientes; FSDP e ZeRO particionam estados do otimizador, gradientes e pesos entre GPUs.',
  },

  // Semana 9 — Alinhamento, RL & Raciocínio
  {
    id: 'gl-lora',
    term: 'LoRA e QLoRA',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Ajuste fino eficiente em parâmetros que congela os pesos base e treina apenas matrizes de posto baixo ($A$ e $B$). QLoRA aplica LoRA sobre o modelo base quantizado em 4 bits.',
  },
  {
    id: 'gl-mdp',
    term: 'MDP (Processo de Decisão de Markov)',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Formulação matemática do aprendizado por reforço composta por estados, ações, transições, recompensas e fator de desconto $\\gamma$.',
  },
  {
    id: 'gl-bellman',
    term: 'Equação de Bellman',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Relação recursiva que expressa o valor de um estado como a recompensa imediata somada ao valor descontado dos estados futuros alcançáveis.',
  },
  {
    id: 'gl-ppo',
    term: 'PPO (Proximal Policy Optimization)',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Algoritmo de aprendizado por reforço que limita (clip) o tamanho da atualização da política a cada passo para evitar colapsos de desempenho.',
  },
  {
    id: 'gl-rlhf-dpo',
    term: 'RLHF e DPO',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'RLHF treina um modelo de recompensa com preferências humanas e otimiza o LLM via RL; DPO otimiza diretamente a política sobre pares preferido/rejeitado sem treinar modelo de recompensa separado.',
  },
  {
    id: 'gl-grpo',
    term: 'GRPO (Group Relative Policy Optimization)',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Método de RL que amostra várias respostas para o mesmo prompt e estima a vantagem relativa normalizando as recompensas dentro do grupo, dispensando rede crítica separada.',
  },
  {
    id: 'gl-reward-hacking',
    term: 'Reward Hacking',
    category: 'Alinhamento & RL',
    weekId: 9,
    definition:
      'Fenômeno em que o modelo explora brechas da função de recompensa para conseguir nota alta sem cumprir de fato a intenção da tarefa.',
  },

  // Semana 10 — Difusão, Flow Matching & Controle
  {
    id: 'gl-vae-elbo',
    term: 'VAE e ELBO',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Autoencoder Variacional que aprende um espaço latente probabilístico maximizando o ELBO — equilíbrio entre reconstrução fiel e proximidade a uma distribuição normal padrão.',
  },
  {
    id: 'gl-difusao',
    term: 'Difusão (DDPM / DDIM)',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Família generativa que aprende a reverter gradualmente a adição de ruído gaussiano; DDIM permite trajetórias determinísticas com muito menos passos de amostragem.',
  },
  {
    id: 'gl-flow-matching',
    term: 'Flow Matching',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Treina uma rede para prever o campo de velocidade ao longo de caminhos retos entre ruído e dados, simplificando o treinamento e acelerando a geração por EDO.',
  },
  {
    id: 'gl-cfg',
    term: 'Classifier-Free Guidance (CFG)',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Técnica que combina as previsões condicionada (com prompt) e incondicionada (sem prompt) para reforçar a fidelidade ao comando em troca de menor diversidade.',
  },
  {
    id: 'gl-fid-clipscore',
    term: 'FID e CLIPScore',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'FID compara a distribuição de imagens geradas com imagens reais no espaço de features; CLIPScore mede o alinhamento semântico entre a imagem gerada e o texto do prompt.',
  },
  {
    id: 'gl-controlnet',
    term: 'ControlNet',
    category: 'Modelos Generativos',
    weekId: 10,
    definition:
      'Ramo auxiliar conectado a modelos de difusão pré-treinados para impor controles espaciais precisos, como mapas de bordas, profundidade ou pose humana.',
  },

  // Semana 11 — Áudio IA
  {
    id: 'gl-nyquist',
    term: 'PCM e Teorema de Nyquist',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'PCM representa áudio como amostras periódicas de amplitude. Pelo teorema de Nyquist, a taxa de amostragem deve ser maior que o dobro da maior frequência do sinal para evitar aliasing.',
  },
  {
    id: 'gl-stft-mel',
    term: 'STFT e Mel-Espectrograma',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'A STFT calcula o espectro de frequências em janelas curtas ao longo do tempo; o Mel-espectrograma reagrupa essas frequências numa escala em que passos iguais soam perceptualmente iguais.',
  },
  {
    id: 'gl-ctc-wer',
    term: 'CTC e WER',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'CTC é uma função de perda que alinha frames de áudio a sequências de texto sem marcação de tempo por letra; WER (Word Error Rate) mede a taxa de erros de palavras na transcrição.',
  },
  {
    id: 'gl-rvq',
    term: 'Codec neural e RVQ',
    category: 'Áudio IA',
    weekId: 11,
    definition:
      'Compressor neural que transforma ondas sonoras em tokens discretos; a Quantização Vetorial Residual (RVQ) quantiza em múltiplos estágios sucessivos o erro deixado pelo estágio anterior.',
  },

  // Semana 12 — Multimodalidade, Agentes & Evals
  {
    id: 'gl-clip',
    term: 'CLIP e Perda InfoNCE',
    category: 'Multimodal',
    weekId: 12,
    definition:
      'Treinamento contrastivo que aproxima no mesmo espaço vetorial pares corretos de imagem e texto enquanto afasta pares incorretos dentro do lote.',
  },
  {
    id: 'gl-rrf',
    term: 'Busca híbrida (BM25 + RRF)',
    category: 'RAG & Agentes',
    weekId: 12,
    definition:
      'Combina busca lexical exata (BM25) e busca vetorial semântica; o Reciprocal Rank Fusion (RRF) junta os rankings somando $\\frac{1}{k + \\text{posição}}$ sem precisar normalizar escalas.',
  },
  {
    id: 'gl-prompt-injection',
    term: 'Prompt Injection',
    category: 'Segurança',
    weekId: 12,
    definition:
      'Ataque em que instruções maliciosas escondidas em texto externo (documentos, páginas, descrições de ferramentas) tentam desviar o comportamento ou exfiltrar dados do modelo.',
  },
  {
    id: 'gl-passk-ece',
    term: '`pass@k` e Calibração (ECE)',
    category: 'Avaliação',
    weekId: 12,
    definition:
      '`pass@k` estima a probabilidade de pelo menos uma entre $k$ gerações passar nos testes; ECE (Expected Calibration Error) mede a diferença entre a confiança declarada e o acerto real.',
  },

  // Semana 13 — Aplicações com LLMs
  {
    id: 'gl-context-engineering',
    term: 'Engenharia de contexto e Few-shot',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Seleção, formatação e ordenação cuidadosa das instruções, exemplos (few-shot), histórico e documentos enviados na janela de contexto para maximizar precisão e controlar custo.',
  },
  {
    id: 'gl-rag',
    term: 'RAG (Retrieval-Augmented Generation)',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Arquitetura que busca trechos relevantes numa base de documentos externa e os fornece ao LLM como evidência para gerar respostas fundamentadas e atualizáveis.',
  },
  {
    id: 'gl-ir-metrics',
    term: 'Recall@k, MRR e nDCG',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Métricas de recuperação de informação: Recall@k mede a fração de documentos relevantes no topo $k$; MRR avalia quão cedo aparece o primeiro acerto; nDCG pondera relevância graduada pela posição.',
  },
  {
    id: 'gl-agente-mcp',
    term: 'Agente de IA e MCP',
    category: 'Aplicações LLM',
    weekId: 13,
    definition:
      'Agente é um sistema em que um LLM decide em laço quais ferramentas chamar e analisa resultados até concluir um objetivo. MCP (Model Context Protocol) padroniza a conexão entre hosts/clientes e servidores de ferramentas.',
  },

  // Semana 14 — Produção, Responsabilidade & Capstone
  {
    id: 'gl-mlops',
    term: 'MLOps',
    category: 'Produção',
    weekId: 14,
    definition:
      'Conjunto de práticas para versionar dados, modelos e prompts, automatizar testes/evals em CI, empacotar APIs (como Docker) e monitorar sistemas de IA em produção.',
  },
  {
    id: 'gl-drift',
    term: 'Data Drift e Concept Drift',
    category: 'Produção',
    weekId: 14,
    definition:
      'Data drift é a mudança na distribuição das entradas ao longo do tempo; concept drift é a mudança na própria relação entre entradas e resposta correta.',
  },
  {
    id: 'gl-observabilidade',
    term: 'TTFT e Latência p95',
    category: 'Produção',
    weekId: 14,
    definition:
      'TTFT (Time To First Token) mede o tempo até o primeiro token aparecer ao usuário; latência p95 indica o tempo máximo cumprido por 95% das requisições.',
  },
  {
    id: 'gl-shap',
    term: 'Interpretabilidade e SHAP',
    category: 'IA Responsável',
    weekId: 14,
    definition:
      'Métodos para explicar previsões de modelos. SHAP atribui a cada variável de entrada uma contribuição justa baseada em valores de Shapley da teoria dos jogos.',
  },
  {
    id: 'gl-lgpd-aiact',
    term: 'LGPD, AI Act e Red Teaming',
    category: 'IA Responsável',
    weekId: 14,
    definition:
      'LGPD (Brasil) regula o tratamento de dados pessoais; o AI Act (União Europeia) classifica sistemas de IA por risco; Red Teaming são testes adversariais estruturados para descobrir falhas e abusos antes do lançamento.',
  },
];
