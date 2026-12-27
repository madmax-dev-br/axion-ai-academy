import type { Lesson } from '../types/course';

export const aulaLocal: Lesson = {
  id: 'w8-l8',
  weekId: 8,
  number: '8.8',
  title: 'Rodar um LLM no seu computador',
  tagline:
    'Calcule se um modelo cabe na sua máquina, estime a velocidade de geração e escolha as ferramentas para uso local.',
  durationMin: 55,
  intuition: {
    hook: 'Um consultório médico ou um escritório de contabilidade quer resumir prontuários e contratos com um modelo de linguagem sem mandar arquivos de clientes para servidores de fora. Você baixa um modelo aberto no computador, tenta abrir e esbarra em dois problemas comuns: o programa fecha por falta de memória ou devolve uma palavra a cada dois segundos. Antes de comprar equipamento ou escolher um arquivo para baixar, duas contas simples mostram se o modelo cabe e quão rápido ele vai responder.',
    analogyTitle: 'A prateleira e a esteira da memória',
    analogyBody:
      'Para rodar um modelo em casa, todos os pesos precisam caber juntos na prateleira da memória rápida, deixando espaço livre para o KV Cache da conversa. A cada token gerado, o computador puxa os pesos ativos por uma esteira de velocidade fixa, que é a banda da memória. Reduzir os bits por peso diminui o volume que passa na esteira, e um modelo MoE mantém a maior parte da coleção parada na prateleira enquanto movimenta só os especialistas acionados.',
    keyTakeaways: [
      'Rodar um LLM localmente traz privacidade, custo previsível, uso sem internet e controle de versão, mas não dispensa cumprir a LGPD nem substitui APIs comerciais quando você precisa de qualidade máxima ou elasticidade em picos.',
      'Um modelo só cabe quando a soma de pesos ($\\text{GB} \\approx \\text{bilhões de parâmetros} \\times \\text{bits} / 8$), KV Cache e folga fica abaixo da memória disponível; arquivos GGUF como `Q4_K_M` ficam perto de $5$ bits médios.',
      'No decode para um usuário, o teto de velocidade é dado pela banda da memória dividida pelos bytes lidos por token; por isso modelos MoE com poucos parâmetros ativos correm bem em casa, enquanto prompts longos dependem de cálculo no prefill.',
      'Ferramentas como `llama.cpp` (GGUF), Ollama, LM Studio, MLX, vLLM e SGLang cobrem do notebook ao servidor compartilhado; comece testando em $4$ bits no seu caso real e adote cuidados de procedência, formato e rede.',
    ],
  },
  sections: [
    {
      title: 'Por que rodar em casa e quando preferir API',
      body: `Antes de baixar gigabytes de pesos para o computador, vale perguntar se a sua tarefa realmente ganha com execução local. Quatro motivos costumam justificar esse caminho: privacidade, porque prontuários, folhas de pagamento ou contratos não saem da sua máquina nem passam por servidores externos; custo previsível, pois depois de investir no equipamento você paga energia e manutenção em vez de uma conta variável por token; funcionamento sem internet, útil em campo, em viagens ou em redes isoladas; e controle, já que o arquivo congelado no seu disco não muda de comportamento de surpresa nem sai do ar por decisão de terceiros.

Por outro lado, uma API hospedada continua sendo a escolha melhor em três situações frequentes. A primeira é quando você precisa da maior qualidade disponível nos modelos de fronteira: em famílias fechadas como GPT, Claude e Gemini, o tamanho e a arquitetura não são públicos, e rodar algo equivalente exige infraestrutura de servidor fora do alcance doméstico. A segunda é o uso em picos irregulares, quando dezenas de pessoas acionam o sistema juntas em poucos dias do mês e o equipamento próprio ficaria parado no resto do tempo. A terceira é a simplicidade operacional, sem precisar atualizar drivers, gerenciar placas nem monitorar espaço em disco.

Um erro recorrente é achar que manter os dados em casa encerra as obrigações legais. Mesmo sem chamar uma API externa, tratar dados pessoais de clientes ou pacientes continua sujeito à **LGPD** (Lei Geral de Proteção de Dados). Você segue responsável por ter base legal, controlar quem acessa o computador, criptografar o disco, limpar históricos quando não forem mais necessários e impedir que outras máquinas da rede leiam o serviço local.`,
      callout: {
        type: 'warning',
        title: 'Execução local não dispensa cuidado com a LGPD',
        content:
          'Tirar o texto da nuvem elimina o envio para terceiros, mas um notebook sem senha de disco, um servidor local aberto na rede do escritório ou registros de conversa guardados sem prazo continuam gerando risco de vazamento.',
      },
    },
    {
      title: 'O modelo cabe na sua máquina',
      body: `Para saber se um modelo aberto roda sem travar, você soma três parcelas: o tamanho dos pesos, o tamanho do KV Cache para a janela de contexto que pretende usar (visto nas Aulas 8.3 e 8.7) e uma folga para ativações temporárias, buffers do motor e o sistema operacional.

O peso ocupa espaço proporcional ao número de parâmetros e aos bits usados em cada número (vimos formatos como BF16, FP8 e NF4 na Aula 8.4). Usando gigabytes decimais ($1\\text{ GB} = 10^9$ bytes), uma regra prática direta estima os pesos assim:

$$\\text{Pesos (GB)} \\approx \\text{bilhões de parâmetros} \\times \\frac{\\text{bits por peso}}{8}$$

Em $16$ bits ($2$ bytes), um modelo de $8\\text{B}$ pede cerca de $16\\text{ GB}$. Baixando para $4$ bits ($0{,}5$ byte), a conta teórica cairia para $4\\text{ GB}$. Na prática, porém, arquivos GGUF muito populares como ` + '`Q4_K_M`' + ` gastam em média quase $5$ bits por peso (no Llama 3.1 8B, a tabela do llama.cpp registra $4{,}89$ bits; nas contas desta aula usamos $4{,}5$ bits como valor de exemplo), porque preservam camadas mais sensíveis em precisão maior e armazenam as escalas de cada bloco. Use a fórmula como estimativa inicial e confira sempre o tamanho real do arquivo antes de baixar.

Também importa onde essa memória mora. Em PCs com placa de vídeo dedicada, os pesos precisam caber na **VRAM** rápida da GPU, que fica separada da RAM da CPU. Já em máquinas com **memória unificada** (como Macs com Apple Silicon e alguns PCs recentes), CPU e GPU compartilham o mesmo bloco de memória rápida, o que permite carregar modelos maiores sem depender de uma placa discreta cara. Mesmo assim, o sistema operacional e outros aplicativos abertos consomem parte dessa memória, então uma máquina de $16\\text{ GB}$ nunca entrega os $16\\text{ GB}$ inteiros ao LLM.

Um caso concreto ajuda a enxergar a conta. Na ficha publicada até dezembro de 2026, o cartão do modelo ` + '`gpt-oss-20b`' + ` (um MoE de $21\\text{B}$ parâmetros totais e $3{,}6\\text{B}$ ativos) informa que ele roda em $16\\text{ GB}$ de memória usando quantização em **MXFP4** (ponto flutuante de $4$ bits com escalas por bloco). Os arquivos publicados somam cerca de $13{,}8\\text{ GB}$, porque a atenção, o roteador e os embeddings ficam fora do MXFP4. Sobra pouco para o KV Cache e o sistema, então some os dois antes de contar com uma máquina de $16\\text{ GB}$.`,
      callout: {
        type: 'tip',
        title: 'Confira sempre o tamanho real do arquivo',
        content:
          'Nomes como `Q4_K_M` ou `Q5_K_M` indicam receitas mistas de quantização, não uma taxa fixa de exatamente $4$ ou $5$ bits por parâmetro. Olhe o tamanho do arquivo em gigabytes e some o KV Cache do contexto escolhido.',
      },
    },
    {
      title: 'A que velocidade o modelo responde',
      body: `Caber na memória é só metade da história; a outra metade é o ritmo em que o texto aparece na tela. Como vimos na Aula 8.3, na geração passo a passo (decode) para um único usuário, cada token novo exige ler quase todos os pesos ativos da memória para fazer poucas contas por byte. Por isso a velocidade esbarra na **banda da memória** (*memory bandwidth*, em GB/s):

$$\\text{tok/s}_{\\max} \\approx \\frac{\\text{banda da memória (GB/s)}}{\\text{bytes lidos por token (GB)}}$$

Veja dois exemplos didáticos de banda, sem atribuir a nenhum produto específico. Um modelo denso de $8\\text{B}$ ocupando $4{,}5\\text{ GB}$ de pesos atinge teto perto de $100 / 4{,}5 \\approx 22\\text{ tok/s}$ numa memória de $100\\text{ GB/s}$, e perto de $400 / 4{,}5 \\approx 89\\text{ tok/s}$ numa memória de $400\\text{ GB/s}$. Na prática, o ritmo real fica abaixo desse teto porque o motor também lê o KV Cache a cada passo e paga sobrecarga de controle.

Essa mesma equação explica por que modelos MoE (*Mixture of Experts*, vistos nas Aulas 7.3, 7.6 e 7.7) com poucos parâmetros ativos funcionam tão bem em computadores pessoais. Você ainda precisa de memória para guardar todos os parâmetros na prateleira, já que o roteador pode acionar qualquer especialista no próximo passo, mas em cada token o hardware lê apenas os especialistas ativos. Se um MoE guarda $21\\text{B}$ parâmetros no total e ativa só $3{,}6\\text{B}$, a leitura por token cai para cerca de $2{,}0\\text{ GB}$ a $4{,}5$ bits, mais que dobrando o teto de velocidade em relação ao denso de $8\\text{B}$ na mesma máquina.

O comportamento muda na leitura inicial do prompt (prefill). Como vimos na Aula 8.3, o prefill processa todos os tokens de entrada juntos em multiplicações de matrizes grandes e depende principalmente da capacidade de cálculo, não só da banda de memória. Por isso uma máquina pode gerar palavras depressa depois de começar, mas demorar vários segundos em silêncio ao receber um documento longo de entrada.

Quando um modelo não cabe inteiro na VRAM da placa de vídeo, vários motores permitem fazer **offload**, descarregando parte das camadas (ou parte dos especialistas de um MoE) para a RAM principal, onde a CPU faz o cálculo daquele pedaço. O modelo deixa de dar erro de memória, mas cada token espera a leitura mais lenta da RAM e a passagem pelo barramento PCIe, derrubando bastante os tokens por segundo.`,
      callout: {
        type: 'math',
        title: 'Em contextos longos o KV Cache também entra na leitura',
        content:
          'A divisão da banda pelos pesos ativos dá o teto teórico com contexto curto. Quando o KV Cache cresce para vários gigabytes, ler o cache inteiro a cada token soma-se aos pesos e reduz a velocidade real do decode.',
      },
    },
    {
      title: 'Ferramentas, quantização e cuidados de segurança',
      body: `O ecossistema para rodar modelos localmente se organiza em camadas claras. Na base para uso pessoal está o **llama.cpp**, um motor em C e C++ que popularizou o formato **GGUF** (arquivo único com pesos quantizados, metadados e tokenizador) e roda tanto em CPU quanto em GPU e memória unificada. Para facilitar o dia a dia, o **Ollama** automatiza o download e o gerenciamento pelo terminal, enquanto o **LM Studio** oferece interface gráfica para buscar arquivos GGUF, ajustar uso de memória e testar prompts. Em computadores Apple Silicon, o **MLX** aproveita direto a memória unificada para rodar e ajustar modelos com eficiência. Já quando você quer servir várias pessoas ao mesmo tempo numa GPU dedicada com PagedAttention e continuous batching (Aula 8.3), o caminho passa por servidores como **vLLM** e **SGLang**.

Quase todas essas ferramentas expõem uma **API local compatível com a da OpenAI**, permitindo conectar seus scripts Python ou editores de código trocando apenas o endereço base para a sua própria máquina. Dois comandos curtos de terminal mostram como iniciar no Ollama ou direto com o servidor do ` + '`llama.cpp`' + `:

` + '```bash' + `
ollama run gpt-oss:20b
llama-server -m modelo.gguf -c 8192
` + '```' + `

O primeiro comando baixa o modelo na primeira vez (cerca de $14\\text{ GB}$) e abre uma conversa no terminal pelo Ollama; o segundo sobe o servidor HTTP do ` + '`llama.cpp`' + ` carregando o arquivo ` + '`modelo.gguf`' + ` com janela de contexto de $8.192$ tokens.

Antes de colocar qualquer modelo baixado em uso real, aplique cinco verificações básicas. Baixe pesos apenas de fontes confiáveis (repositórios oficiais dos autores ou quantizações reconhecidas). Prefira arquivos **safetensors** ou GGUF a formatos baseados em ` + '`pickle`' + `, porque carregar um ` + '`pickle`' + ` adulterado pode executar código arbitrário no seu computador. Leia a licença do modelo antes de usar em produto comercial. Confira se o chat template configurado no motor bate com o do modelo, pois marcadores errados degradam a resposta ou impedem o assistente de parar. Por fim, mantenha o servidor escutando apenas localmente e não abra a porta para a rede externa sem autenticação.

Para escolher a quantização, evite adivinhar: comece em $4$ bits (como ` + '`Q4_K_M`' + `), teste nas tarefas que realmente importam no seu trabalho e só suba a precisão se aparecerem erros de raciocínio, código ou formato. No extremo da redução de bits estão abordagens como o **BitNet b1.58** (arXiv 2402.17764), que treina os pesos diretamente no conjunto ternário $\\{-1, 0, 1\\}$. Vale não confundir as duas ideias: treinar a rede desde o começo para viver em três valores é diferente de pegar um modelo treinado em $16$ bits e quantizá-lo depois do treino.`,
      callout: {
        type: 'tip',
        title: 'Comece em 4 bits e valide nos seus exemplos',
        content:
          'Em vez de pagar o dobro de memória por $8$ bits sem testar, monte uma bateria curta com seus prompts reais (incluindo saída em JSON e português técnico) em $4$ bits e só aumente a precisão onde houver queda mensurável.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Memória total necessária e teto de velocidade local',
    formulaLatex:
      'M_{\\text{total}} = \\frac{N_{\\text{total}} \\cdot b_{\\text{peso}}}{8} + S \\cdot B_{\\text{KV}} + M_{\\text{folga}}, \\qquad v_{\\max} \\approx \\frac{W_{\\text{mem}}}{N_{\\text{ativo}} \\cdot b_{\\text{peso}} / 8}',
    explanation:
      'A primeira equação soma os gigabytes decimais ($1\\text{ GB} = 10^9$ bytes) de pesos, KV Cache e folga para decidir se o modelo cabe na máquina. A segunda divide a banda da memória pelos gigabytes de pesos ativos lidos por token, dando o teto teórico de velocidade no decode com $B = 1$ (antes de contar a leitura do KV Cache).',
    symbolGlossary: [
      {
        symbol: 'M_{\\text{total}}',
        meaning: 'Memória total estimada para rodar o modelo, em GB ($1\\text{ GB} = 10^9$ bytes)',
        intuition: 'Precisa ficar abaixo da memória livre na GPU ou na memória unificada.',
      },
      {
        symbol: 'N_{\\text{total}}, \\; N_{\\text{ativo}}',
        meaning: 'Parâmetros totais e parâmetros ativos por token, em bilhões',
        intuition: 'Em modelos densos são iguais; em MoE, $N_{\\text{total}}$ define o espaço e $N_{\\text{ativo}}$ define a leitura por token.',
      },
      {
        symbol: 'b_{\\text{peso}}',
        meaning: 'Média efetiva de bits por peso ($4{,}5$ nos exemplos desta aula; receitas mistas de 4 bits vão de cerca de $4{,}5$ a $4{,}9$)',
        intuition: 'Dividir por $8$ converte bits por parâmetro em bytes por parâmetro (ou GB por bilhão).',
      },
      {
        symbol: 'S, \\; B_{\\text{KV}}',
        meaning: 'Tamanho da janela de contexto em tokens e custo do KV Cache por token (em GB)',
        intuition: 'Como o KV costuma vir em KiB ($1\\text{ KiB} = 1.024$ bytes), converta para $10^9$ bytes antes de somar em GB.',
      },
      {
        symbol: 'M_{\\text{folga}}',
        meaning: 'Memória reservada para ativações, buffers do motor e sobrecarga do sistema, em GB',
        intuition: 'Sem essa margem, o processo falha ao abrir o contexto ou competir com o sistema operacional.',
      },
      {
        symbol: 'W_{\\text{mem}}, \\; v_{\\max}',
        meaning: 'Banda da memória em GB/s e teto teórico de geração no decode em tokens por segundo',
        intuition: 'Mostra o limite físico de leitura dos pesos ativos numa única chamada.',
      },
    ],
    workedExample: {
      title: 'Denso 8B contra MoE com 3,6B ativos em 100 GB/s',
      steps: [
        'Adotamos $1\\text{ GB} = 10^9$ bytes, $1\\text{ KiB} = 2^{10} = 1.024$ bytes e $1\\text{ GiB} = 2^{30} = 1.073.741.824$ bytes. Primeiro, calculamos a memória de um modelo denso de $N_{\\text{total}} = 8\\text{B}$ a $b_{\\text{peso}} = 4{,}5$ bits médios: os pesos ocupam $8 \\times \\frac{4{,}5}{8} = 4{,}5\\text{ GB}$.',
        'Para o KV Cache de $144\\text{ KiB/token}$ (mesmo valor do Qwen3-8B da Aula 8.7) em um contexto de $S = 8.192$ tokens, multiplicamos $144 \\times 8.192 = 1.179.648\\text{ KiB}$. Dividindo por $2^{20} = 1.048.576\\text{ KiB/GiB}$, obtemos exatamente $1{,}125\\text{ GiB}$.',
        'Convertendo para gigabytes decimais para somar na mesma unidade: $1{,}125 \\times 2^{30} = 1.207.959.552\\text{ bytes} \\approx 1{,}21\\text{ GB}$. Somando $M_{\\text{folga}} = 1{,}0\\text{ GB}$, a memória total dá $4{,}5 + 1{,}21 + 1{,}0 = 6{,}71\\text{ GB}$ ($\\approx 6{,}7\\text{ GB}$).',
        'Numa memória didática com banda $W_{\\text{mem}} = 100\\text{ GB/s}$, o teto teórico no decode para esse modelo denso de $8\\text{B}$ (lendo $4{,}5\\text{ GB}$ de pesos por token) vale $v_{\\max} = \\frac{100}{4{,}5} \\approx 22{,}2\\text{ tok/s}$ ($\\approx 22\\text{ tok/s}$).',
        'Compare agora com um modelo MoE que ativa $N_{\\text{ativo}} = 3{,}6\\text{B}$ parâmetros por token a $4{,}5$ bits: a cada passo o hardware lê apenas $3{,}6 \\times \\frac{4{,}5}{8} = 2{,}025\\text{ GB}$ de pesos, elevando o teto na mesma banda de $100\\text{ GB/s}$ para $v_{\\max} = \\frac{100}{2{,}025} \\approx 49{,}4\\text{ tok/s}$ ($\\approx 49\\text{ tok/s}$).',
      ],
      conclusion:
        'Com $6{,}7\\text{ GB}$ no total, o denso de $8\\text{B}$ cabe numa máquina com $8\\text{ GB}$ dedicados e alcança teto perto de $22\\text{ tok/s}$ em $100\\text{ GB/s}$; já o MoE de $3{,}6\\text{B}$ ativos lê menos da metade dos bytes por passo e passa para perto de $49\\text{ tok/s}$.',
    },
  },
  codeExample: {
    title: 'Calculadora local de memória e velocidade de LLMs',
    language: 'python',
    description:
      'Calcula memória de pesos, KV Cache em 8.192 tokens, memória total, se cada modelo cabe em máquinas de 8, 16 e 32 GB e o teto teórico em tokens por segundo numa banda de 100 GB/s.',
    code: `# Calculadora local: 1 GB = 10^9 bytes, 1 KiB = 1024 bytes
BITS_PESO = 4.5
CONTEXTO = 8192
FOLGA_GB = 1.0
BANDA_GBS = 100.0
MAQUINAS_GB = (8, 16, 32)

# KV por token:
# - Denso 8B: 36 camadas x 2 x 8 x 128 x 2 bytes = 144 KiB
# - Denso 27B (Qwen3.8-27B): so 16 das 64 camadas tem atencao completa; 16 x 2 x 4 x 256 x 2 bytes = 64 KiB
# - MoE 21B (gpt-oss-20b): 12 camadas completas x 2048 bytes = 24 KiB
modelos = [
    {"nome": "Denso 8B", "total_b": 8.0, "ativo_b": 8.0, "kv_kib": 144},
    {"nome": "Denso 27B", "total_b": 27.0, "ativo_b": 27.0, "kv_kib": 64},
    {"nome": "MoE 21B (3.6B ativos)", "total_b": 21.0, "ativo_b": 3.6, "kv_kib": 24},
]


def avaliar_modelo(m):
    pesos_gb = m["total_b"] * BITS_PESO / 8.0
    pesos_ativos_gb = m["ativo_b"] * BITS_PESO / 8.0
    kv_bytes = m["kv_kib"] * 1024 * CONTEXTO
    kv_gb = kv_bytes / 1e9
    total_gb = pesos_gb + kv_gb + FOLGA_GB
    # Teto teorico lendo apenas os pesos ativos (sem custo de leitura do KV)
    tok_s_teto = BANDA_GBS / pesos_ativos_gb
    cabe = {gb: ("sim" if total_gb <= gb else "nao") for gb in MAQUINAS_GB}
    return pesos_gb, kv_gb, total_gb, tok_s_teto, cabe


print(f"Cenario: {BITS_PESO} bits | contexto {CONTEXTO} | folga {FOLGA_GB:.0f} GB | banda {BANDA_GBS:.0f} GB/s")
cabecalho = f"{'Modelo':<22} {'Pesos':>7} {'KV':>6} {'Total':>7} {'8GB':>5} {'16GB':>5} {'32GB':>5} {'Teto tok/s':>11}"
print(cabecalho)
print("-" * len(cabecalho))

for m in modelos:
    pesos_gb, kv_gb, total_gb, tok_s, cabe = avaliar_modelo(m)
    print(
        f"{m['nome']:<22} "
        f"{pesos_gb:>6.2f}G "
        f"{kv_gb:>5.2f}G "
        f"{total_gb:>6.2f}G "
        f"{cabe[8]:>5} "
        f"{cabe[16]:>5} "
        f"{cabe[32]:>5} "
        f"{tok_s:>10.1f}"
    )`,
    expectedOutput: `Cenario: 4.5 bits | contexto 8192 | folga 1 GB | banda 100 GB/s
Modelo                   Pesos     KV   Total   8GB  16GB  32GB  Teto tok/s
---------------------------------------------------------------------------
Denso 8B                 4.50G  1.21G   6.71G   sim   sim   sim       22.2
Denso 27B               15.19G  0.54G  16.72G   nao   nao   sim        6.6
MoE 21B (3.6B ativos)   11.81G  0.20G  13.01G   nao   sim   sim       49.4`,
  },
  commonPitfalls: [
    {
      myth: 'Um arquivo de 4 bits ocupa sempre exatamente 0,5 byte por parâmetro e cabe na conta sem folga.',
      reality:
        'Receitas como `Q4_K_M` mantêm camadas sensíveis em precisão maior e salvam escalas de bloco, ficando acima de $4$ bits médios. Além dos pesos, você precisa reservar memória para o KV Cache do contexto escolhido e para o sistema.',
    },
    {
      myth: 'Rodar o modelo sem internet no próprio computador elimina qualquer preocupação com a LGPD.',
      reality:
        'O uso local evita enviar textos para servidores externos, mas o tratamento de dados pessoais continua sujeito à LGPD. Controle de acesso, criptografia do disco, base legal e descarte de históricos seguem sob sua responsabilidade.',
    },
    {
      myth: 'Quantizar um modelo pronto para 2 bits produz o mesmo efeito que treinar um modelo ternário como o BitNet b1.58.',
      reality:
        'Quantizar um modelo treinado em $16$ bits depois de pronto costuma perder muita qualidade abaixo de $4$ bits. No BitNet b1.58, a rede treina desde o início com pesos em $\\{-1, 0, 1\\}$ para se adaptar a essa restrição.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Um modelo denso de $12\\text{B}$ parâmetros a $4$ bits médios por peso ($1\\text{ GB} = 10^9$ bytes) roda numa memória com banda de $120\\text{ GB/s}$. Qual o tamanho dos pesos e o teto teórico no decode (lendo só os pesos)?',
      options: [
        'Cerca de $12\\text{ GB}$ de pesos e teto de $10\\text{ tok/s}$, pois cada parâmetro quantizado ocupa $1$ byte completo na memória.',
        'Cerca de $24\\text{ GB}$ de pesos e teto de $5\\text{ tok/s}$, porque o modelo volta inteiro para $16$ bits na RAM antes do decode.',
        'Cerca de $6\\text{ GB}$ de pesos e teto de $20\\text{ tok/s}$, dividindo $120\\text{ GB/s}$ pelos $6\\text{ GB}$ lidos por token.',
        'Cerca de $3\\text{ GB}$ de pesos e teto de $40\\text{ tok/s}$, já que a quantização de $4$ bits divide o total de bilhões por $4$.',
      ],
      correctIndex: 2,
      explanation:
        'A $4$ bits médios ($0{,}5$ byte por parâmetro), $12\\text{B}$ pesos ocupam $12 \\times 4 / 8 = 6\\text{ GB}$. Dividindo a banda de $120\\text{ GB/s}$ por $6\\text{ GB}$, o teto teórico fica em $20\\text{ tok/s}$. O erro mais comum é confundir $4$ bits com $1$ byte ($12\\text{ GB}$ e $10\\text{ tok/s}$) ou dividir por $4$ em vez de multiplicar por $4/8$.',
    },
    {
      question:
        'Por que um modelo MoE com $21\\text{B}$ parâmetros totais e $3{,}6\\text{B}$ ativos gera tokens mais rápido em casa do que um denso de $8\\text{B}$ na mesma precisão?',
      options: [
        'Porque o decode trava na banda da memória, e o MoE lê apenas os $3{,}6\\text{B}$ pesos ativos em cada token.',
        'Porque a máquina carrega na memória só os $3{,}6\\text{B}$ pesos ativos e deixa o restante guardado no disco sem ler.',
        'Porque arquiteturas MoE eliminam totalmente o KV Cache e não gastam banda de memória lendo o histórico da conversa.',
        'Porque o roteador do MoE converte automaticamente as camadas ativas para pesos ternários como no BitNet b1.58.',
      ],
      correctIndex: 0,
      explanation:
        'No decode individual, o gargalo é ler pesos da memória: como o MoE aciona $3{,}6\\text{B}$ parâmetros por token contra $8\\text{B}$ do modelo denso, trafega menos da metade dos bytes por passo. Um erro comum é achar que ele também ocupa só $3{,}6\\text{B}$ de memória; todos os $21\\text{B}$ precisam ficar carregados porque qualquer especialista pode ser chamado no passo seguinte.',
    },
    {
      question:
        'Ao baixar pesos de um modelo aberto para rodar no computador, qual prática evita a execução de código malicioso durante o carregamento do arquivo?',
      options: [
        'Aumentar o parâmetro de contexto para $8.192$ tokens no comando do servidor local antes de abrir a conversa.',
        'Substituir o chat template oficial do modelo por um texto livre sem marcadores especiais de usuário e assistente.',
        'Descarregar metade das camadas da placa de vídeo para a memória RAM principal usando offload no motor local.',
        'Baixar de fonte confiável e preferir safetensors ou GGUF em vez de arquivos em pickle.',
      ],
      correctIndex: 3,
      explanation:
        'Arquivos baseados em `pickle` podem executar código arbitrário do Python no momento em que o programa carrega o arquivo, enquanto `safetensors` e `GGUF` guardam apenas tensores e metadados passivos. O erro comum é se preocupar só com parâmetros de execução (como contexto ou offload) e ignorar a procedência e o formato do arquivo.',
    },
  ],
  references: [
    {
      title: 'Repositório oficial do llama.cpp (ggml-org)',
      url: 'https://github.com/ggml-org/llama.cpp',
      kind: 'docs',
    },
    {
      title: 'Guia de quantização GGUF no llama.cpp',
      url: 'https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md',
      kind: 'docs',
    },
    {
      title: 'Cartão do modelo gpt-oss-20b no Hugging Face',
      url: 'https://huggingface.co/openai/gpt-oss-20b',
      kind: 'docs',
    },
    {
      title: 'Documentação oficial do vLLM',
      url: 'https://docs.vllm.ai/en/latest/',
      kind: 'docs',
    },
    {
      title: 'BitNet b1.58: modelos treinados com pesos ternários em {-1, 0, 1} (arXiv 2402.17764)',
      url: 'https://arxiv.org/abs/2402.17764',
      kind: 'paper',
    },
  ],
  exercises: [
    {
      prompt:
        'Considere o modelo denso de $8\\text{B}$ do exemplo resolvido ($4{,}5$ bits médios por peso, KV Cache de $144\\text{ KiB/token}$ em BF16 e folga de $1{,}0\\text{ GB}$, com $1\\text{ GB} = 10^9$ bytes e $1\\text{ KiB} = 1.024$ bytes), mas subindo o contexto para $S = 32.768$ tokens. (a) Calcule a memória total e diga se cabe numa máquina de $8\\text{ GB}$ ou se exige $16\\text{ GB}$. (b) Calcule o teto teórico no decode (considerando só a leitura dos pesos) numa memória de $100\\text{ GB/s}$ e numa de $400\\text{ GB/s}$.',
      hint: 'Os pesos continuam em $4{,}5\\text{ GB}$, mas quadruplicar o contexto de $8.192$ para $32.768$ também quadruplica o KV Cache ($4 \\times 1{,}125\\text{ GiB}$).',
      solution:
        '(a) Os pesos ocupam $8 \\times 4{,}5 / 8 = 4{,}50\\text{ GB}$. Para $32.768$ tokens, o KV Cache soma $32.768 \\times 144\\text{ KiB} = 4.718.592\\text{ KiB} = 4{,}5\\text{ GiB}$, que em bytes dá $4.718.592 \\times 1.024 = 4.831.838.208\\text{ bytes} \\approx 4{,}83\\text{ GB}$. Somando $1{,}00\\text{ GB}$ de folga, o total chega a $4{,}50 + 4{,}83 + 1{,}00 = 10{,}33\\text{ GB}$: não cabe mais em $8\\text{ GB}$ e passa a exigir $16\\text{ GB}$. (b) Contando apenas a leitura dos $4{,}5\\text{ GB}$ de pesos por token, o teto fica em $100 / 4{,}5 \\approx 22{,}2\\text{ tok/s}$ numa memória de $100\\text{ GB/s}$ e $400 / 4{,}5 \\approx 88{,}9\\text{ tok/s}$ numa de $400\\text{ GB/s}$. Como em $32.768$ tokens o KV Cache ($4{,}83\\text{ GB}$) supera o tamanho dos próprios pesos, a velocidade real perto do fim da janela cai para menos da metade desse teto.',
    },
    {
      prompt:
        'Um escritório de advocacia com $25$ profissionais quer revisar minutas sigilosas com um LLM, com picos de até $15$ pessoas enviando pedidos ao mesmo tempo perto de prazos. Compare manter um servidor interno compartilhado contra instalar o modelo no notebook de cada pessoa, indicando ferramenta, formato de arquivo e três cuidados de segurança.',
      hint: 'Considere concorrência, custo de hardware para $25$ máquinas, diferença entre `Ollama`/`llama.cpp` e `vLLM`/`SGLang`, formato seguro de pesos e controle de rede.',
      solution:
        'Colocar um modelo grande em $25$ notebooks exige comprar equipamento caro para todos e ainda deixa a velocidade travada se as máquinas tiverem pouca memória ou banda. Um servidor interno compartilhado com GPU dedicada rodando vLLM ou SGLang atende os picos de $15$ pessoas usando PagedAttention, continuous batching e cache de prefixo, concentrando o investimento e a manutenção num só lugar (deixando `llama.cpp`, `Ollama` ou `MLX` em `GGUF` apenas para uso pontual offline). No servidor, use pesos em `safetensors` (ou `GGUF` em `llama-server`), nunca `pickle`. Três cuidados essenciais: baixar só de fonte confiável conferindo licença comercial e `chat template`; expor a API compatível com OpenAI apenas na rede interna com autenticação (sem porta aberta para fora); e aplicar políticas da LGPD no servidor, incluindo criptografia em disco, controle de acesso e descarte periódico dos registros de conversa.',
    },
  ],
};
