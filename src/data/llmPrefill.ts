import type { Lesson } from '../types/course';

export const aulaPrefill: Lesson = {
  id: 'w8-l6',
  weekId: 8,
  number: '8.6',
  title: 'Prefill, decode e a espera pela resposta',
  tagline:
    'Meça TTFT e ITL, entenda chunked prefill e desagregação e calcule quando o cache de prefixo se paga.',
  durationMin: 55,
  intuition: {
    hook: 'Um atendimento por chat usa um LLM rodando num servidor próprio. O texto começa a sair fluido na tela, mas de repente congela por quase meio segundo antes de voltar a escrever. Essa travada acontece porque um pedido longo de outro usuário entrou na mesma GPU e bloqueou quem já estava recebendo a resposta.',
    analogyTitle: '',
    analogyBody: '',
    keyTakeaways: [
      'A espera percebida por quem usa o sistema divide-se em tempo até o primeiro token (TTFT) e intervalo entre tokens seguintes (ITL ou TPOT), somando cerca de TTFT + (N - 1) * TPOT.',
      'No mesmo servidor, um prefill longo pode congelar os decodes ativos; o chunked prefill fatia o prompt e mistura cada pedaço com os decodes, cortando picos de ITL ao preço de atrasar um pouco o TTFT.',
      'Separar prefill e decode em máquinas distintas (desagregação) transfere o KV Cache pela rede para controlar TTFT e ITL em separado e segurar a cauda do ITL, sem aumentar a vazão total.',
      'O cache de prefixo evita refazer prefill em prompts repetidos, mas só compensa quando o prefixo é reutilizado antes de expirar; já o outro sentido de prefill (iniciar a fala do assistente) vem sendo trocado por saída estruturada.',
    ],
  },
  sections: [
    {
      title: 'A linha do tempo de uma resposta no servidor',
      body: `Na aula 8.3 vimos que a inferência de um LLM tem duas fases físicas diferentes na GPU: o *prefill*, limitado por cálculo ao ler o prompt em paralelo, e o *decode*, limitado por banda de memória ao gerar um token de cada vez usando o KV Cache. Olhando agora do ponto de vista do servidor e das métricas de produto, cada chamada percorre quatro momentos em sequência: espera na fila, leitura do prompt (*prefill*), emissão do primeiro token e geração dos tokens restantes (*decode*).

Para medir essa espera sem misturar fenômenos diferentes, acompanhamos quatro números. O tempo que passa desde a chegada do pedido até o primeiro token aparecer na tela chama-se **TTFT** (*Time To First Token*, tempo até o primeiro token), que soma o tempo de fila com a duração do prefill. Depois que a resposta começa, o intervalo entre um token e o seguinte é o **ITL** (*Inter-Token Latency*, latência entre tokens), cuja média ao longo da resposta costuma ser reportada como **TPOT** (*Time Per Output Token*, tempo por token de saída).

Juntando as duas partes, a latência total de uma resposta com $N$ tokens fecha em aproximadamente $\\text{TTFT} + (N - 1) \\cdot \\text{TPOT}$, pois o primeiro token já chegou no fim do TTFT e restam $N - 1$ intervalos de geração. Do lado da infraestrutura, mede-se também a **vazão** (*throughput*), que conta quantos tokens por segundo o servidor entrega somando todos os usuários ativos ao mesmo tempo.

Essa separação explica dois comportamentos comuns em qualquer chat. Um prompt muito longo, como colar um contrato inteiro ou um histórico gigante de atendimento, demora mais no prefill e atrasa o começo da resposta (sobe o TTFT). Já uma resposta extensa demora mais para terminar porque acumula centenas de passos sequenciais de decode, multiplicando $(N - 1) \\cdot \\text{TPOT}$.

O mesmo gargalo explica por que tokens de saída custam mais caro do que tokens de entrada nas tabelas de preço de APIs. No prefill, a GPU processa milhares de tokens de entrada em paralelo usando bem os núcleos de cálculo. No decode, cada token de saída obriga a ler todos os pesos do modelo da HBM e mantém o KV Cache preso na memória de vídeo durante toda a duração da resposta, reduzindo quantas pessoas cabem juntas na mesma placa.`,
      callout: {
        type: 'math',
        title: 'Por que acompanhar ITL além do TPOT médio',
        content:
          'Um TPOT médio de $30\\text{ ms}$ parece suave na tela, mas esconde uma travada de $450\\text{ ms}$ no meio da frase se o resto saiu rápido. Medir o ITL em percentis altos (como o p99, valor que só $1\\%$ dos intervalos ultrapassa) revela engasgos que a média mascara.',
      },
    },
    {
      title: 'Interferência entre prefill e decode e chunked prefill',
      body: `Com o *continuous batching* que vimos na aula 8.3, o servidor junta pedidos em fases diferentes na mesma GPU para não desperdiçar vagas. Essa convivência cria um conflito direto conhecido como **interferência entre prefill e decode**.

Num horário de pico, três usuários já estão recebendo respostas palavra por palavra, com passos rápidos de decode, e chega um quarto usuário mandando um prompt de vários milhares de tokens. Se o agendador rodar esse prefill inteiro de uma vez, a GPU fica ocupada por centenas de milissegundos nas multiplicações matriciais do novo prompt. Enquanto isso, os três usuários em decode ficam congelados esperando o próximo passo, fazendo o ITL disparar.

A solução proposta no artigo do Sarathi-Serve (arXiv 2403.02310) é o **chunked prefill** (prefill em fatias). Em vez de engolir o prompt longo num bloco único, o servidor corta o prompt em fatias menores e empacota uma fatia de prefill no mesmo passo que roda os decodes em andamento. Como os decodes já precisavam ler os pesos do modelo da memória de vídeo e quase não ocupavam os núcleos de cálculo, colocar uma fatia de prefill junto aproveita essa mesma leitura de pesos sem esticar demais a duração da iteração.

No vLLM atual, o *chunked prefill* vem ligado por padrão quando a arquitetura e a configuração permitem. O agendador controla cada iteração por um teto de tokens chamado \`max_num_batched_tokens\`: primeiro ele reserva espaço para os tokens de decode que já estão ativos, garantindo fluidez para quem está lendo, e depois preenche o orçamento restante com fatias de prefill.

Fatiar o prompt não sai de graça; existe uma troca clara. Fatias menores derrubam a maior pausa entre tokens (o ITL máximo) e deixam o streaming uniforme para os usuários ativos. Por outro lado, o novo prompt precisa esperar vários passos para terminar de ser lido, o que aumenta um pouco o TTFT de quem acabou de chegar.`,
      callout: {
        type: 'tip',
        title: 'Ajuste de max_num_batched_tokens na prática',
        content:
          'Um teto `max_num_batched_tokens` baixo protege o ITL dos usuários em decode, mas alonga o TTFT de prompts grandes. Um teto alto acelera o prefill de prompts longos, mas faz o passo demorar mais e aumenta as pausas percebidas durante a leitura.',
      },
    },
    {
      title: 'Separar prefill e decode em máquinas distintas',
      body: `Mesmo com *chunked prefill*, dividir a mesma GPU entre pedidos com prompts enormes e respostas interativas ainda obriga as duas fases a disputarem o mesmo orçamento de passo e a mesma memória de vídeo. Para serviços com metas rígidas de tempo de resposta, surgiu a **desagregação de prefill e decode** (*prefill-decode disaggregation*), estudada em sistemas como DistServe (arXiv 2401.09670) e Mooncake (arXiv 2407.00079).

A ideia é separar o parque de servidores em dois grupos especializados. As máquinas de prefill recebem o prompt, rodam a ingestão em paralelo e constroem o KV Cache daquela entrada. Assim que o primeiro token fica pronto, o KV Cache viaja pela rede até uma máquina de decode, que assume a geração dos tokens restantes sem nunca ser interrompida por um prompt gigante de outro cliente.

No DistServe, essa divisão permite escolher o paralelismo e o tamanho de lote ideais para cada fase sem um atrapalhar o outro. Já o Mooncake organiza o serviço em torno de um conjunto distribuído de KV Cache reaproveitável entre máquinas, roteando pedidos para aproveitar prefixos já calculados e evitar sobrecarga nos nós de prefill.

Existe, porém, um aviso essencial registrado na documentação oficial do vLLM: separar prefill e decode não aumenta a vazão total do sistema. O trabalho total de cálculo e de memória continua o mesmo, e ainda entra o custo extra de transferir o KV Cache pela rede entre nós. Os ganhos publicados pelo DistServe são de outra medida, o *goodput*: quantos pedidos são atendidos dentro das metas de TTFT e TPOT. É para isso que a desagregação serve: controlar o TTFT e o ITL de forma independente e segurar a cauda do ITL, impedindo travadas abruptas quando chegam rajadas de prompts longos.`,
      callout: {
        type: 'warning',
        title: 'Desagregação controla latência, não multiplica vazão',
        content:
          'Como destaca a documentação do vLLM, desagregar prefill e decode não existe para produzir mais tokens por segundo no agregado. Se o gargalo do seu serviço é custo por token gerado e o ITL já está sob controle, manter prefill e decode juntos com chunked prefill costuma ser mais simples.',
      },
    },
    {
      title: 'Cache de prefixo e o outro sentido de prefill',
      body: `O jeito mais rápido de encurtar o prefill é não fazê-lo de novo. Na aula 8.3 vimos que o PagedAttention permite compartilhar blocos de KV Cache entre requisições que começam pelos mesmos tokens, técnica chamada de **cache de prefixo** (*prefix caching*), que voltaremos a organizar do lado da aplicação na aula 13.1. Tanto servidores próprios (como o vLLM) quanto APIs comerciais oferecem esse reaproveitamento para instruções fixas, ferramentas e documentos repetidos no topo do prompt.

Em APIs comerciais, porém, o cache entra direto na fatura com regras próprias que precisam fechar na conta. Na documentação da Anthropic publicada até dezembro de 2026, por exemplo, gravar tokens no cache de $5$ minutos custa $1{,}25$ vez o preço normal de entrada, gravar no cache de $1$ hora custa $2$ vezes, e ler tokens já em cache custa $0{,}1$ vez o preço de entrada (alguns modelos recentes cobram menos na leitura, $0{,}05$ ou $0{,}025$ vez; confira a página do provedor).

Esses multiplicadores mostram quando o cache se paga. Se um prefixo entra numa única chamada e expira sem ser lido de novo, gravar no cache sai mais caro do que não usar cache ($1{,}25\\times$ ou $2\\times$ contra $1\\times$). No cache de $5$ minutos, basta uma segunda chamada dentro da janela para compensar ($1{,}25 + 0{,}1 = 1{,}35$ contra $2{,}0$). No cache de $1$ hora, a segunda chamada ainda fica levemente acima ($2{,}0 + 0{,}1 = 2{,}1$ contra $2{,}0$), mas a partir da terceira ($2{,}2$ contra $3{,}0$) a economia já aparece, o que faz sentido para sistemas com chamadas espaçadas a cada 15 ou 20 minutos, onde um cache de $5$ minutos expiraria toda hora.

Por fim, vale desfazer uma homonímia comum no trabalho com APIs. Além da fase de leitura do prompt na GPU, a palavra **prefill** também era usada para o truque de enviar o começo da mensagem do assistente preenchido por você, por exemplo colocando uma chave \`{\` para forçar o modelo a continuar em JSON. Até dezembro de 2026, vários modelos e APIs recentes deixaram de aceitar esse preenchimento prévio da fala do assistente, sobretudo em modelos de raciocínio. No lugar dele, o padrão confiável é usar **saída estruturada** (*structured output*) com esquema JSON validado na decodificação.`,
      callout: {
        type: 'fun',
        title: 'Duas coisas diferentes com o mesmo nome',
        content:
          'Se um colega de infraestrutura fala de prefill, está falando da fase da GPU que lê o prompt e cria o KV Cache. Se alguém de produto menciona prefill da resposta do assistente, está falando de começar a mensagem do modelo com texto fixo, prática hoje substituída por saída estruturada.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Latência total e ponto de retorno do cache de prefixo',
    formulaLatex:
      'L_{\\text{total}} \\approx \\text{TTFT} + (N - 1) \\cdot \\text{TPOT}, \\qquad C_{\\text{cache}}(n) = w + r(n - 1) < n \\iff n > \\frac{w - r}{1 - r}',
    explanation:
      'A primeira expressão soma a espera até o primeiro token com os $N - 1$ intervalos de geração restantes. A segunda compara o custo acumulado de reutilizar um mesmo prefixo $n$ vezes usando cache (uma escrita com multiplicador $w$ e $n - 1$ leituras com multiplicador $r$) contra pagar preço cheio $n$ vezes sem cache.',
    symbolGlossary: [
      {
        symbol: '\\text{TTFT}',
        meaning: 'Tempo até o primeiro token (*Time To First Token*)',
        intuition: 'Soma o tempo na fila e o prefill do prompt; cresce com o tamanho da entrada.',
      },
      {
        symbol: '\\text{TPOT}',
        meaning: 'Tempo médio por token gerado (*Time Per Output Token*)',
        intuition: 'Equivale ao inverso da taxa de geração por usuário ($1 / v_{\\text{dec}}$).',
      },
      {
        symbol: 'N',
        meaning: 'Total de tokens gerados na resposta',
        intuition: 'Como o 1º token chega no TTFT, restam $N - 1$ intervalos de TPOT até o fim.',
      },
      {
        symbol: 'S_{\\text{in}}, \\; v_{\\text{pre}}, \\; v_{\\text{dec}}',
        meaning: 'Tokens do prompt e taxas ilustrativas de prefill e decode (tokens/s)',
        intuition: 'Sem fila, $\\text{TTFT} = S_{\\text{in}} / v_{\\text{pre}}$ e $\\text{TPOT} = 1 / v_{\\text{dec}}$.',
      },
      {
        symbol: 'w, \\; r',
        meaning: 'Multiplicadores de escrita e leitura no cache sobre o preço base de entrada',
        intuition: 'Na regra da Anthropic de dezembro de 2026: $w = 1{,}25$ (5 min) ou $2$ (1 h) e $r = 0{,}1$.',
      },
      {
        symbol: 'n',
        meaning: 'Total de chamadas com o mesmo prefixo dentro do prazo do cache, contando a primeira, que grava',
        intuition: 'Se $n$ não ultrapassar o limiar $(w - r)/(1 - r)$, ativar cache custa mais caro.',
      },
    ],
    workedExample: {
      title: 'Latência de resposta e economia do cache de 5 minutos',
      steps: [
        'Parte 1 (latência com velocidades de exemplo, sem fila): considere um prompt de $S_{\\text{in}} = 8.000$ tokens lido a uma velocidade de exemplo $v_{\\text{pre}} = 10.000\\text{ tok/s}$, seguido de uma resposta de $N = 500$ tokens gerada a $v_{\\text{dec}} = 50\\text{ tok/s}$.',
        'O tempo até o primeiro token é o tempo do prefill: $\\text{TTFT} = \\frac{8.000}{10.000} = 0{,}80\\text{ s}$.',
        'A $50\\text{ tok/s}$, cada token seguinte leva $\\text{TPOT} = \\frac{1}{50} = 0{,}02\\text{ s}$ ($20\\text{ ms}$). Como o 1º token já saiu em $0{,}80\\text{ s}$, faltam $N - 1 = 499$ passos de decode: $499 \\times 0{,}02 = 9{,}98\\text{ s}$.',
        'Somando as duas fases, a latência total fecha em $L_{\\text{total}} = 0{,}80 + 9{,}98 = 10{,}78\\text{ s}$.',
        'Parte 2 (ponto em que o cache se paga): com a regra publicada da Anthropic em dezembro de 2026 para o cache de $5$ minutos ($w = 1{,}25$ e $r = 0{,}1$), o custo em unidades de entrada base para $n$ chamadas é $C_{\\text{cache}}(n) = 1{,}25 + 0{,}1(n - 1)$ contra $n$ sem cache.',
        'Para $n = 1$, temos $1{,}25$ contra $1{,}00$ (prejuízo de $25\\%$). Para $n = 2$, temos $1{,}25 + 0{,}1(1) = 1{,}35$ contra $2{,}00$, uma redução de $(2{,}00 - 1{,}35) / 2{,}00 = 32{,}5\\%$. Pela desigualdade, $n > \\frac{1{,}25 - 0{,}1}{1 - 0{,}1} = \\frac{1{,}15}{0{,}9} \\approx 1{,}28$, logo já vale a pena a partir da segunda chamada.',
      ],
      conclusion:
        'Com velocidades de exemplo, quase $93\\%$ da espera total ($9{,}98\\text{ s}$ de $10{,}78\\text{ s}$) ficou no decode. Já no cache de $5$ minutos, reutilizar o prefixo uma única vez antes de expirar já reduz a fatura de entrada ($1{,}35$ contra $2{,}00$).',
    },
  },
  codeExample: {
    title: 'Simulador de prefill inteiro e chunked prefill',
    language: 'python',
    description:
      'Simula 3 usuários em decode enquanto chega um prompt de 4.000 tokens (com tempos ilustrativos de exemplo) e compara prefill inteiro com fatias de 500 tokens em ITL máximo e TTFT.',
    code: `# Simulador de servidor com tempos ilustrativos de exemplo
# 3 usuarios ja estao em decode quando chega um prompt de 4.000 tokens

PROMPT_TOKENS = 4000
DECODE_USERS = 3
TOKENS_POR_USUARIO = 10
T_BASE_MS = 20.0          # custo base de um passo de decode (50 tok/s por usuario)
MS_POR_TOKEN_PREFILL = 0.1  # taxa ilustrativa de prefill: 10.000 tok/s


def simular_servidor(chunk_size: int | None) -> dict[str, float]:
    tempo_ms = 0.0
    restante_prefill = PROMPT_TOKENS
    ttft_novo = 0.0
    # Todos os 3 usuarios em decode receberam o token anterior em t = 0.0 ms
    ultimo_token_decode = 0.0
    intervalos_itl: list[float] = []
    tokens_gerados = 0

    while tokens_gerados < TOKENS_POR_USUARIO or restante_prefill > 0:
        if chunk_size is None and restante_prefill > 0:
            # Prefill inteiro bloqueia os decodes ate processar todo o prompt
            duracao = T_BASE_MS + restante_prefill * MS_POR_TOKEN_PREFILL
            tempo_ms += duracao
            restante_prefill = 0
            ttft_novo = tempo_ms
            continue

        # Em chunked prefill (ou apos o prefill terminar), decodes rodam em todo passo
        fatia = min(chunk_size, restante_prefill) if (chunk_size and restante_prefill > 0) else 0
        duracao = T_BASE_MS + fatia * MS_POR_TOKEN_PREFILL
        tempo_ms += duracao

        if fatia > 0:
            restante_prefill -= fatia
            if restante_prefill == 0:
                ttft_novo = tempo_ms

        if tokens_gerados < TOKENS_POR_USUARIO:
            intervalos_itl.append(tempo_ms - ultimo_token_decode)
            ultimo_token_decode = tempo_ms
            tokens_gerados += 1

    return {
        "itl_max_ms": max(intervalos_itl),
        "itl_medio_ms": sum(intervalos_itl) / len(intervalos_itl),
        "ttft_novo_ms": ttft_novo,
    }


sem_fatia = simular_servidor(chunk_size=None)
com_fatia = simular_servidor(chunk_size=500)

reducao_itl = 100.0 * (sem_fatia["itl_max_ms"] - com_fatia["itl_max_ms"]) / sem_fatia["itl_max_ms"]
aumento_ttft = com_fatia["ttft_novo_ms"] - sem_fatia["ttft_novo_ms"]

print(f"Cenario: {DECODE_USERS} usuarios em decode + chegada de prompt com {PROMPT_TOKENS} tokens")
print(f"Prefill inteiro       -> ITL max: {sem_fatia['itl_max_ms']:5.1f} ms | ITL medio: {sem_fatia['itl_medio_ms']:4.1f} ms | TTFT novo: {sem_fatia['ttft_novo_ms']:5.1f} ms")
print(f"Prefill fatias de 500 -> ITL max: {com_fatia['itl_max_ms']:5.1f} ms | ITL medio: {com_fatia['itl_medio_ms']:4.1f} ms | TTFT novo: {com_fatia['ttft_novo_ms']:5.1f} ms")
print(f"Troca: fatiar cortou o ITL max em {reducao_itl:.1f}% e atrasou o TTFT do novo usuario em +{aumento_ttft:.1f} ms")`,
    expectedOutput: `Cenario: 3 usuarios em decode + chegada de prompt com 4000 tokens
Prefill inteiro       -> ITL max: 440.0 ms | ITL medio: 62.0 ms | TTFT novo: 420.0 ms
Prefill fatias de 500 -> ITL max:  70.0 ms | ITL medio: 60.0 ms | TTFT novo: 560.0 ms
Troca: fatiar cortou o ITL max em 84.1% e atrasou o TTFT do novo usuario em +140.0 ms`,
  },
  commonPitfalls: [
    {
      myth: 'Separar prefill e decode em máquinas diferentes sempre aumenta a vazão total de tokens por segundo do cluster.',
      reality:
        'A documentação oficial do vLLM alerta que a desagregação não aumenta a vazão e acrescenta tráfego de rede para enviar o KV Cache. O ganho real está em controlar TTFT e ITL em separado e cortar picos na cauda do ITL.',
    },
    {
      myth: 'Ativar cache de prefixo em API comercial sempre reduz a conta, mesmo em perguntas únicas que não se repetem.',
      reality:
        'Gravar no cache custa acima do preço normal de entrada (na regra da Anthropic até dezembro de 2026, $1{,}25\\times$ no cache de $5$ minutos e $2\\times$ no de $1$ hora). Sem reutilização antes de o prazo vencer, o cache aumenta o gasto.',
    },
    {
      myth: 'Quando o usuário reclama de lentidão no chat, basta olhar a latência total para saber o que ajustar no servidor.',
      reality:
        'Duas respostas de $6\\text{ s}$ têm causas opostas se uma gastou $5\\text{ s}$ no TTFT (prompt longo ou fila de prefill) e a outra gastou $0{,}3\\text{ s}$ no TTFT e travou no decode. Sem separar TTFT e ITL, você otimiza a fase errada.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Por que um servidor como o vLLM ativa *chunked prefill*, fatiando prompts longos e misturando cada fatia com os decodes em andamento?',
      options: [
        'Para dobrar a velocidade de leitura do prompt longo e reduzir o TTFT do novo usuário para a metade do tempo original.',
        'Para eliminar o KV Cache da memória de vídeo, dispensando armazenar chaves e valores das fatias anteriores do texto.',
        'Para cortar pausas longas no ITL dos usuários em decode, aceitando um pequeno atraso no TTFT do novo prompt.',
        'Para substituir o agendamento contínuo e forçar todas as requisições do lote a encerrarem exatamente no mesmo passo.',
      ],
      correctIndex: 2,
      explanation:
        'Fatiar o prompt impede que um único prefill longo congele os usuários em decode, derrubando o ITL máximo ao custo de um leve aumento no TTFT do prompt fatiado. A primeira alternativa erra ao inverter essa troca: o TTFT sobe um pouco, não cai pela metade.',
    },
    {
      question:
        'Segundo a documentação do vLLM, qual é o objetivo principal de separar *prefill* e *decode* em máquinas distintas (desagregação)?',
      options: [
        'Controlar TTFT e ITL em separado e segurar picos na cauda do ITL, sem promessa de aumentar a vazão total.',
        'Multiplicar a vazão total de tokens por segundo do cluster inteiro eliminando qualquer tráfego de rede entre nós.',
        'Dispensar o cálculo do KV Cache durante o prefill, já que a máquina de decode lê o prompt bruto a cada token novo.',
        'Evitar o uso de quantização ou PagedAttention, pois máquinas separadas deixam de precisar gerenciar blocos de memória.',
      ],
      correctIndex: 0,
      explanation:
        'A desagregação isola as duas fases e evita que rajadas de prompts longos travem os decodes, mantendo a cauda do ITL sob controle, enquanto transfere o KV Cache pela rede. A segunda alternativa reproduz o erro mais comum: achar que desagregar multiplica a vazão agregada.',
    },
    {
      question:
        'Com a regra publicada na documentação da Anthropic em dezembro de 2026 ($1{,}25\\times$ para gravar no cache de 5 minutos e $0{,}1\\times$ para ler), quando gravar um prefixo passa a ficar mais barato do que não usar cache?',
      options: [
        'Já na primeira chamada, porque a gravação no cache tem desconto automático sobre o preço normal dos tokens de entrada.',
        'Apenas a partir da quinta chamada seguida dentro de 5 minutos, quando a soma das leituras iguala o custo da escrita.',
        'Nunca fica mais barato em dinheiro; o cache de prefixo em API comercial reduz apenas o TTFT sem alterar a fatura.',
        'Já na segunda chamada dentro de 5 minutos, somando $1{,}35\\times$ contra $2{,}0\\times$ sem cache.',
      ],
      correctIndex: 3,
      explanation:
        'Na primeira chamada o cache sai mais caro ($1{,}25\\times$ contra $1\\times$), o que derruba a primeira alternativa. Na segunda chamada dentro dos $5$ minutos, o acumulado fica $1{,}25 + 0{,}1 = 1{,}35\\times$, já bem abaixo de $2{,}0\\times$ sem cache.',
    },
  ],
  exercises: [
    {
      prompt:
        'Considere a regra publicada na documentação da Anthropic em dezembro de 2026: escrever no cache de $5$ minutos custa $1{,}25\\times$ o preço base de entrada, escrever no cache de $1$ hora custa $2\\times$ e ler custa $0{,}1\\times$. Uma rotina interna envia o mesmo prefixo fixo a cada $15$ minutos, fazendo $4$ chamadas em $45$ minutos (nos minutos $0$, $15$, $30$ e $45$). Compare o custo total em unidades de preço base de entrada para: (a) sem cache, (b) cache de $5$ minutos e (c) cache de $1$ hora. Depois indique a partir de qual chamada $n$ o cache de $1$ hora passa a compensar.',
      hint: 'Como as chamadas chegam a cada $15$ minutos, o cache de $5$ minutos expira antes de toda nova chamada, obrigando a gravar de novo. No de $1$ hora, você grava uma vez e lê nas demais.',
      solution:
        '(a) Sem cache: $4$ chamadas pagam $4 \\times 1 = 4{,}00$ unidades. (b) Cache de $5$ minutos: como passam $15$ minutos entre chamadas, o cache sempre expira e paga escrita toda vez: $4 \\times 1{,}25 = 5{,}00$ unidades ($25\\%$ mais caro do que sem cache). (c) Cache de $1$ hora: paga $1$ escrita no minuto $0$ e $3$ leituras nos minutos $15$, $30$ e $45$, somando $2{,}00 + 3 \\times 0{,}10 = 2{,}30$ unidades (economia de $(4{,}00 - 2{,}30)/4{,}00 = 42{,}5\\%$ frente a sem cache). Para achar o ponto de retorno do cache de $1$ hora, resolvemos $2{,}0 + 0{,}1(n - 1) < n \\implies 1{,}9 < 0{,}9 n \\implies n > 2{,}11$: na 2ª chamada ainda custa $2{,}1$ contra $2{,}0$, então passa a compensar a partir da 3ª chamada ($2{,}2$ contra $3{,}0$).',
    },
    {
      prompt:
        'Num servidor sem fila com velocidades de exemplo de $v_{\\text{pre}} = 8.000\\text{ tok/s}$ e $v_{\\text{dec}} = 40\\text{ tok/s}$, compare duas chamadas: Chamada A com prompt de $16.000$ tokens e resposta de $41$ tokens; Chamada B com prompt de $1.600$ tokens e resposta de $400$ tokens. Calcule TTFT, TPOT e latência total ($\\text{TTFT} + (N - 1) \\cdot \\text{TPOT}$) para cada uma e diga qual fase domina a espera em cada caso.',
      hint: 'Calcule primeiro $\\text{TPOT} = 1 / v_{\\text{dec}}$ em segundos e lembre de multiplicar por $N - 1$ na fase de decode.',
      solution:
        'A velocidade de decode de $40\\text{ tok/s}$ dá $\\text{TPOT} = 1 / 40 = 0{,}025\\text{ s}$ ($25\\text{ ms}$). Na Chamada A: $\\text{TTFT}_A = 16.000 / 8.000 = 2{,}00\\text{ s}$, decode $= (41 - 1) \\times 0{,}025 = 1{,}00\\text{ s}$ e latência total $= 2{,}00 + 1{,}00 = 3{,}00\\text{ s}$; o prefill (TTFT) responde por $2{,}00 / 3{,}00 \\approx 66{,}7\\%$ da espera. Na Chamada B: $\\text{TTFT}_B = 1.600 / 8.000 = 0{,}20\\text{ s}$, decode $= (400 - 1) \\times 0{,}025 = 9{,}975\\text{ s}$ e latência total $= 0{,}20 + 9{,}975 = 10{,}175\\text{ s}$; o decode domina com $9{,}975 / 10{,}175 \\approx 98{,}0\\%$ do tempo total.',
    },
  ],
  references: [
    {
      title: 'Sarathi-Serve e chunked prefill (arXiv 2403.02310)',
      url: 'https://arxiv.org/abs/2403.02310',
      kind: 'paper',
    },
    {
      title: 'DistServe e desagregação de prefill e decode (arXiv 2401.09670)',
      url: 'https://arxiv.org/abs/2401.09670',
      kind: 'paper',
    },
    {
      title: 'Mooncake e arquitetura desagregada centrada em KV Cache (arXiv 2407.00079)',
      url: 'https://arxiv.org/abs/2407.00079',
      kind: 'paper',
    },
    {
      title: 'Documentação do vLLM sobre Disaggregated Prefill',
      url: 'https://docs.vllm.ai/en/latest/features/disagg_prefill.html',
      kind: 'docs',
    },
    {
      title: 'Documentação da Anthropic sobre Prompt Caching',
      url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
      kind: 'docs',
    },
  ],
};
