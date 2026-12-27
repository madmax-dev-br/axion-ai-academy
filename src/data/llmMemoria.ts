import type { Lesson } from '../types/course';

export const aulaMemoria: Lesson = {
  id: 'w13-l5',
  weekId: 13,
  number: '13.5',
  title: 'Contexto em tarefas longas',
  tagline:
    'Gerencie o orçamento de atenção em agentes com busca na hora, compactação, subagentes e skills sob demanda.',
  durationMin: 55,
  intuition: {
    hook: 'No décimo turno de uma depuração, o agente ainda sabe exatamente qual defeito está investigando. No trigésimo quinto turno, depois de acumular logs extensos, saídas de testes e vários arquivos inteiros, ele esquece uma restrição que você deu na primeira mensagem e repete uma tentativa que já tinha falhado. A janela técnica ainda aceitaria mais texto, mas a atenção do modelo se perdeu no excesso acumulado.',
    analogyTitle: '',
    analogyBody: '',
    keyTakeaways: [
      'Atenção funciona como um orçamento finito: cada turno reenvia o histórico inteiro, e saídas grandes de ferramentas costumam ser o que mais infla a janela.',
      'Compactar o histórico perto do limite preserva decisões, erros abertos e pedidos literais, mas pode perder detalhes e quebra o cache de prefixo; notas em arquivo sobrevivem à limpeza.',
      'Subagentes isolam tarefas independentes numa janela limpa e devolvem só um resumo curto, gastando mais tokens no total e exigindo cuidado para não editar o mesmo arquivo ao mesmo tempo.',
      'Skills usam revelação progressiva (nome e descrição no início, corpo e arquivos extras sob demanda) e pedem revisão linha por linha quando vêm de terceiros.',
    ],
  },
  sections: [
    {
      title: 'O orçamento de atenção e a busca na hora',
      body: `Na aula 8.7 vimos o fenômeno do *context rot*, medido pela Chroma: à medida que a entrada cresce, o desempenho do modelo cai bem antes de atingir o limite anunciado na ficha técnica. Quando construímos agentes, essa limitação transforma a janela num **orçamento de atenção** (expressão adotada no guia de engenharia de contexto da Anthropic). Cada token adicional compete pela atenção do modelo com tudo o que já estava ali; texto útil ajuda, mas cada trecho a mais rende menos, e conteúdo velho ou irrelevante atrapalha.

Em um agente de vários passos, esse problema se multiplica porque o modelo não guarda memória própria entre chamadas. Como vimos na aula 13.3, cada turno novo reenvia as instruções iniciais junto com todo o histórico anterior. Se o harness apenas empilha cada nova interação, a soma de tokens lidos ao longo da tarefa cresce de forma quadrática, elevando custo, tempo de resposta e chance de o modelo ignorar uma regra do começo.

O que mais consome esse orçamento quase nunca são as mensagens curtas do usuário. Na maior parte das tarefas técnicas, o grande volume vem dos resultados de ferramentas: uma busca que retorna dezenas de arquivos, um registro enorme vindo de uma API ou a saída integral de uma bateria de testes. Cinco turnos depois, aquele bloco já serviu ao propósito, mas continua ocupando espaço e sendo cobrado a cada nova chamada.

Para segurar esse crescimento, agentes bem desenhados trocam o hábito de carregar tudo antes pela **busca na hora** (*just-in-time retrieval*). Em vez de despejar documentos inteiros no primeiro turno, o harness mantém na janela apenas ponteiros leves, como caminhos de arquivos, links, códigos de chamados e consultas prontas. Quando a etapa atual precisa conferir um dado, o agente lê apenas aquele trecho naquele momento. Um meio-termo funciona bem em projetos estáveis: deixar um mapa curto fixo no topo (como vimos na aula 13.4) e buscar cada arquivo específico apenas quando o trabalho chegar até ele.`,
      callout: {
        type: 'tip',
        title: 'Guarde ponteiros em vez de colar arquivos inteiros',
        content:
          'Se o agente só precisa verificar uma regra de taxa dentro de um manual de cem páginas, guarde no histórico o caminho do documento e o parágrafo localizado, nunca o manual completo.',
      },
    },
    {
      title: 'Compactação, limpeza de saídas e notas em arquivo',
      body: `Mesmo buscando dados só quando preciso, uma tarefa com dezenas de turnos acaba se aproximando do teto útil da janela. A estratégia principal para continuar sem perder o rumo é a **compactação** (*compaction*): perto do limite definido pelo harness, um modelo resume o histórico acumulado e o trabalho segue numa janela nova contendo as instruções fixas mais esse resumo.

A utilidade da compactação depende do que ela preserva e do que descarta. O resumo precisa manter decisões já tomadas e seus motivos, erros ainda sem solução, a lista de arquivos lidos ou alterados, o próximo passo concreto e os pedidos literais do usuário (como restrições obrigatórias e formato esperado). Já saídas repetidas de ferramentas, tentativas antigas abandonadas e listagens longas já analisadas saem do histórico.

Antes de resumir a conversa inteira, existe uma opção mais leve e determinística: a **limpeza de resultados de ferramentas** (*tool result clearing*). Como a maior parcela de tokens mora nas saídas antigas das ferramentas, o harness preserva as mensagens do diálogo e as decisões do agente, mas substitui resultados antigos de ferramentas (mantendo completos apenas os últimos turnos) por um aviso curto indicando que o conteúdo já foi lido. Esse corte não gasta nenhuma chamada extra de resumo e libera espaço na hora, mas também muda o histórico: o cache de prefixo se perde a partir do primeiro resultado trocado. Por isso, limpe vários resultados de uma vez, e não um a cada turno.

Compactar envolve dois custos concretos. O primeiro é a perda de detalhe: todo resumo comprime informação, e uma exceção mencionada no começo ou um número de erro específico pode desaparecer se o molde de resumo for genérico. O segundo é de desempenho: reescrever o histórico perto do início da conversa muda a sequência de tokens e quebra o cache de prefixo (visto na aula 13.1), obrigando o servidor a recalcular o prefill do trecho novo até o cache voltar a aquecer.

Para informações que não podem depender da fidelidade de um resumo, use **memória externa em arquivos**. O agente grava fora da janela notas estruturadas, como uma lista de tarefas pendentes, um diário de decisões ou o arquivo de progresso visto na aula 13.4. Essas notas sobrevivem intactas à compactação; ao abrir a janela nova, o agente lê o arquivo e retoma exatamente de onde parou.`,
      callout: {
        type: 'warning',
        title: 'Compactar cedo demais perde detalhe e cache',
        content:
          'Resumir a conversa a cada poucos turnos invalida o cache de prefixo o tempo todo e acumula perdas de resumo sobre resumo. Limpe primeiro resultados antigos de ferramentas e compacte apenas perto do limite útil da janela.',
      },
    },
    {
      title: 'Subagentes com janela própria e limpa',
      body: `Certas etapas de uma tarefa pedem exploração pesada: vasculhar dezenas de arquivos de um repositório, comparar várias versões de um documento ou testar pistas falsas até achar a causa de um defeito. Fazer essa varredura na conversa principal enche o contexto do agente principal com milhares de tokens que só serviram para chegar a uma conclusão curta. A solução é delegar esse recorte a um **subagente**, uma execução separada que nasce com janela própria e limpa, resolve a missão fechada no seu espaço isolado e devolve apenas o resultado condensado.

No guia da Anthropic sobre engenharia de contexto para agentes, essa resposta devolvida pelo subagente ao coordenador fica em geral entre $1.000$ e $2.000$ tokens, mesmo quando o subagente leu dezenas de milhares de tokens durante a busca. O agente principal recebe os fatos destilados sem herdar listagens extensas, tentativas descartadas nem ruído de ferramenta.

Subagentes rendem bem em pesquisas amplas (como mapear todos os lugares onde uma regra de desconto é aplicada) e em frentes de trabalho independentes que não precisam conversar entre si a cada passo. Por outro lado, rendem mal quando as partes dependem umas das outras de perto: se o subagente A precisa constantemente das escolhas que o subagente B ainda está fazendo, os dois acabam tomando decisões conflitantes ou gastando turnos extras tentando se sincronizar.

Dois cuidados evitam problemas em produção. Primeiro, subagentes protegem a janela principal, mas custam mais tokens no total, porque cada instância carrega seu próprio bloco de instruções, definições de ferramentas e passos de raciocínio. Segundo, dois agentes atuando no mesmo arquivo ao mesmo tempo se atropelam: um sobrescreve a edição do outro e quebra o estado do projeto. Sempre que paralelizar escritas, dê a cada subagente arquivos separados ou cópias isoladas de trabalho.`,
      callout: {
        type: 'warning',
        title: 'Isolar contexto custa mais tokens somados',
        content:
          'Trocar um único agente por um coordenador e vários subagentes raramente reduz a conta total da API. A vantagem está em manter a atenção limpa na tarefa principal e paralelizar investigações independentes.',
      },
    },
    {
      title: 'Skills sob demanda e o custo das ferramentas',
      body: `À medida que um agente passa a cuidar de tarefas variadas, surgem manuais específicos para cada rotina: gerar um relatório financeiro, revisar uma migração de banco de dados ou conferir um padrão de acessibilidade. Colar todos esses roteiros nas instruções fixas consome o orçamento de atenção antes mesmo de o usuário falar. Para carregar procedimentos especializados sem inflar a abertura, surgiram as **skills** (habilidades modulares), com especificação aberta publicada em \`agentskills.io\` e detalhada pela Anthropic no artigo sobre Agent Skills.

Uma skill é uma pasta com um arquivo \`SKILL.md\` e, quando necessário, documentos de referência ou scripts auxiliares. Ela funciona por **revelação progressiva** (*progressive disclosure*) em três camadas. Ao abrir a sessão, entram no contexto apenas o nome e a descrição curta de cada skill instalada. Quando o pedido do usuário combina com aquela descrição, o agente lê o corpo completo do \`SKILL.md\`. Arquivos extras e scripts dentro da pasta só entram em cena se aquela etapa realmente precisar deles.

Vale diferenciar quatro peças que costumam ser confundidas ao montar um agente. Uma instrução fixa (como o prompt do sistema ou um mapa curto do repositório) entra sempre no contexto e guarda apenas regras universais. Uma skill carrega um procedimento detalhado sob demanda para tarefas específicas. Uma ferramenta ou servidor MCP (visto na aula 13.3) executa uma ação concreta no ambiente ou num serviço externo. Por fim, o RAG (visto na aula 13.2) busca trechos por conteúdo dentro de uma base grande de documentos.

O mesmo risco de excesso aparece no catálogo de ferramentas. Conectar dezenas de ferramentas ou vários servidores MCP de uma vez coloca dezenas de esquemas JSON na abertura da janela, consumindo milhares de tokens em todo turno e dificultando a escolha certa. Assim como nas skills, sistemas atuais contornam isso carregando definições de ferramentas sob demanda, usando uma busca leve para trazer só os esquemas ligados à tarefa atual.

Por fim, skill baixada da internet exige revisão de segurança. Uma skill de terceiros junta instruções que orientam o comportamento do modelo com scripts que podem rodar no seu ambiente. Antes de instalar ou ativar qualquer skill que você não escreveu, leia o \`SKILL.md\` e todos os arquivos e scripts da pasta para conferir se não há comandos escondidos nem envio de dados para fora.`,
      callout: {
        type: 'tip',
        title: 'Qual peça usar para cada necessidade',
        content:
          'Vale para toda conversa? Instrução fixa curta. É um roteiro especializado usado às vezes? Skill. Precisa agir num sistema externo? Ferramenta ou MCP. Precisa localizar fatos num acervo grande? RAG.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Crescimento quadrático e economia da compactação',
    formulaLatex:
      'T_{\\text{total}}(n) = n \\cdot b + a \\cdot \\frac{n(n - 1)}{2}, \\qquad T_{\\text{comp}} = \\underbrace{k \\cdot b + a \\cdot \\frac{k(k - 1)}{2}}_{\\text{bloco 1}} + (m - 1)\\underbrace{\\left(k(b + r) + a \\cdot \\frac{k(k - 1)}{2}\\right)}_{\\text{blocos seguintes}}',
    explanation:
      'Sem poda do histórico, o turno $t$ envia $b + (t - 1)a$ tokens de entrada, formando uma progressão aritmética cuja soma em $n$ turnos cresce com $n^2$. Ao compactar a cada $k$ turnos (dividindo $n$ em $m = n/k$ blocos iguais) para um resumo de $r$ tokens, o crescimento volta a recomeçar a cada bloco com base $b + r$, cortando tanto o pico da janela quanto a soma total de tokens lidos (descontando as chamadas extras feitas para gerar cada resumo).',
    symbolGlossary: [
      {
        symbol: 'n',
        meaning: 'Número total de turnos executados pelo agente na tarefa',
        intuition: 'Sem compactação, dobrar $n$ quase quadruplica o termo acumulado do histórico.',
      },
      {
        symbol: 'b',
        meaning: 'Tokens de base enviados em todo turno (instruções fixas, mapa e esquemas)',
        intuition: 'Parcela fixa que entra em toda chamada e aproveita o cache de prefixo quando permanece estável.',
      },
      {
        symbol: 'a',
        meaning: 'Tokens novos acrescentados ao histórico em cada turno (diálogo e saídas de ferramentas)',
        intuition: 'É o principal motor do crescimento quadrático quando ferramentas devolvem saídas grandes.',
      },
      {
        symbol: 'k',
        meaning: 'Quantidade de turnos em cada bloco antes de disparar uma compactação',
        intuition: 'Um $k$ menor abaixa o pico da janela, mas aciona mais resumos e quebra o cache mais vezes.',
      },
      {
        symbol: 'm = n / k',
        meaning: 'Número inteiro de blocos de $k$ turnos ao longo da tarefa',
        intuition: 'O primeiro bloco parte da base $b$; os $m - 1$ blocos seguintes partem de $b + r$.',
      },
      {
        symbol: 'r',
        meaning: 'Tamanho em tokens do resumo preservado após cada compactação',
        intuition: 'Substitui o histórico crescido do bloco anterior por uma síntese compacta no bloco seguinte.',
      },
      {
        symbol: 'T_{\\text{total}}, \\; T_{\\text{comp}}',
        meaning: 'Tokens de entrada somados em $n$ turnos sem poda e com compactação por blocos',
        intuition: 'Compara o gasto acumulado das duas estratégias (sem contar o custo das chamadas de resumo).',
      },
    ],
    workedExample: {
      title: 'Quarenta turnos sem poda e com compactação',
      steps: [
        'Considere uma tarefa de $n = 40$ turnos com base fixa $b = 5.000$ tokens e acréscimo médio $a = 2.000$ tokens por turno.',
        'Guardando tudo sem poda, o total de tokens de entrada somados nos $40$ turnos vale $T_{\\text{total}}(40) = 40 \\times 5.000 + 2.000 \\times \\frac{40 \\times 39}{2} = 200.000 + 2.000 \\times 780 = 200.000 + 1.560.000 = 1.760.000$ tokens. O pico da janela no turno $40$ chega a $5.000 + 39 \\times 2.000 = 83.000$ tokens.',
        'Agora aplique compactação a cada $k = 10$ turnos ($m = 4$ blocos) reduzindo o histórico a um resumo de $r = 3.000$ tokens. Observe que $\\frac{k(k - 1)}{2} = \\frac{10 \\times 9}{2} = 45$.',
        'No primeiro bloco (turnos $1$ a $10$), a base é $5.000$ tokens, somando $10 \\times 5.000 + 2.000 \\times 45 = 50.000 + 90.000 = 140.000$ tokens.',
        'Em cada um dos $3$ blocos seguintes (turnos $11$ a $20$, $21$ a $30$ e $31$ a $40$), a base sobe para $b + r = 5.000 + 3.000 = 8.000$ tokens. Cada bloco soma $10 \\times 8.000 + 2.000 \\times 45 = 80.000 + 90.000 = 170.000$ tokens, com pico de $8.000 + 9 \\times 2.000 = 26.000$ tokens.',
        'Somando os $4$ blocos (sem contar as $3$ chamadas extras que geram os resumos), obtemos $T_{\\text{comp}} = 140.000 + 3 \\times 170.000 = 140.000 + 510.000 = 650.000$ tokens.',
      ],
      conclusion:
        'Compactar a cada $10$ turnos reduz os tokens de entrada somados de $1.760.000$ para $650.000$ (queda de $63{,}1\\%$, sem contar as chamadas de resumo) e derruba o pico da janela de $83.000$ para $26.000$ tokens.',
    },
  },
  codeExample: {
    title: 'Comparando três estratégias em 40 turnos de agente',
    language: 'python',
    description:
      'Simula 40 turnos com base de 5.000 tokens e acréscimo de 2.000 tokens por turno (400 de diálogo e 1.600 de ferramenta), comparando guardar tudo, limpar resultados antigos mantendo os 3 últimos e compactar a cada 10 turnos.',
    code: `# Simula 40 turnos sob tres estrategias de gestao de contexto
N_TURNOS = 40
BASE = 5_000          # instrucoes fixas e esquemas iniciais
MSG_TURNO = 400       # dialogo e decisao do agente por turno
SAIDA_FERR = 1_600    # resultado de ferramenta por turno (400 + 1600 = 2000)
MARCADOR = 40         # marcador curto que substitui resultado antigo limpo
INTERVALO_COMP = 10   # compacta a cada 10 turnos
RESUMO = 3_000        # tamanho do resumo apos a compactacao
MANTER_ULTIMOS = 3    # resultados de ferramenta mantidos inteiros na limpeza


def simular_guardar_tudo(n):
    # Reenvia a base mais todo o historico acumulado a cada turno
    janelas, historico = [], 0
    for _ in range(n):
        janelas.append(BASE + historico)
        historico += MSG_TURNO + SAIDA_FERR
    return sum(janelas), max(janelas)


def simular_limpar_ferramentas(n, manter=MANTER_ULTIMOS):
    # Preserva o dialogo e troca resultados antigos de ferramenta por marcador
    janelas, dialogo, qtd_ferr = [], 0, 0
    for _ in range(n):
        antigos = max(0, qtd_ferr - manter)
        recentes = min(qtd_ferr, manter)
        tokens_ferr = antigos * MARCADOR + recentes * SAIDA_FERR
        janelas.append(BASE + dialogo + tokens_ferr)
        dialogo += MSG_TURNO
        qtd_ferr += 1
    return sum(janelas), max(janelas)


def simular_compactar(n, intervalo=INTERVALO_COMP):
    # A cada bloco de 10 turnos, troca o historico por um resumo de 3.000 tokens
    # (nao inclui as 3 chamadas extras usadas para gerar os resumos)
    janelas, base_bloco, historico = [], BASE, 0
    for turno in range(1, n + 1):
        janelas.append(base_bloco + historico)
        historico += MSG_TURNO + SAIDA_FERR
        if turno % intervalo == 0 and turno < n:
            base_bloco = BASE + RESUMO
            historico = 0
    return sum(janelas), max(janelas)


estrategias = [
    ("Guardar tudo", simular_guardar_tudo(N_TURNOS)),
    ("Limpar saidas (manter 3 ultimas)", simular_limpar_ferramentas(N_TURNOS)),
    ("Compactar a cada 10 turnos", simular_compactar(N_TURNOS)),
]

total_cheio = estrategias[0][1][0]
print(f"Simulacao de {N_TURNOS} turnos (base={BASE}, +{MSG_TURNO + SAIDA_FERR}/turno)")
print("-" * 68)
for nome, (soma, pico) in estrategias:
    econ = 100.0 * (total_cheio - soma) / total_cheio
    print(f"{nome:34s} | soma={soma:>9,} | pico={pico:>6,} | -{econ:5.1f}%")`,
    expectedOutput: `Simulacao de 40 turnos (base=5000, +2000/turno)
--------------------------------------------------------------------
Guardar tudo                       | soma=1,760,000 | pico=83,000 | -  0.0%
Limpar saidas (manter 3 ultimas)   | soma=  721,040 | pico=26,840 | - 59.0%
Compactar a cada 10 turnos         | soma=  650,000 | pico=26,000 | - 63.1%`,
  },
  commonPitfalls: [
    {
      myth: 'Se a janela do modelo comporta centenas de milhares de tokens, vale carregar todos os arquivos logo no primeiro turno.',
      reality:
        'Tudo o que entra no primeiro turno é reenviado e cobrado em todos os turnos seguintes, e isso agrava a deterioração de contexto (*context rot*, vista na aula 8.7). Guardar ponteiros leves e buscar o trecho necessário na hora mantém a atenção focada.',
    },
    {
      myth: 'Dividir o trabalho entre vários subagentes sempre gasta menos tokens do que rodar um único agente.',
      reality:
        'Subagentes deixam a janela do coordenador limpa, mas cada instância carrega seu próprio prefixo de instruções e ferramentas e executa turnos extras. O total somado de tokens costuma subir; use subagentes quando o isolamento ou a pesquisa paralela compensarem esse custo.',
    },
    {
      myth: 'Uma skill baixada de terceiros é só texto em Markdown, então não oferece risco de segurança.',
      reality:
        'Uma pasta de skill reúne instruções seguidas pelo modelo e pode trazer scripts executáveis. Habilitar skills externas sem ler o `SKILL.md` e cada arquivo da pasta abre espaço para comandos indesejados ou vazamento de dados.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Um agente chega ao turno 25 com a janela cheia de saídas antigas de ferramentas e você decide compactar o histórico. Qual ponto precisa guiar essa escolha?',
      options: [
        'Descartar pedidos literais do usuário e arquivos editados, guardando só o texto completo dos logs mais antigos.',
        'Disparar a compactação ao fim de todo turno para preservar o cache de prefixo e eliminar notas em arquivo.',
        'Preservar decisões, erros abertos e pedidos literais, sabendo que compactar quebra o cache de prefixo.',
        'Evitar limpar resultados antigos de ferramentas antes de resumir, pois eles não entram nos turnos seguintes.',
      ],
      correctIndex: 2,
      explanation:
        'Compactar encolhe o histórico, mas pode perder detalhes e altera a sequência inicial de tokens, quebrando o cache de prefixo; por isso o resumo deve reter decisões, erros em aberto, arquivos e pedidos literais, além de apoiar fatos críticos em notas de arquivo. O erro mais comum é compactar cedo demais achando que o cache de prefixo continua ativo ou que o resumo substitui arquivos de notas.',
    },
    {
      question:
        'Em qual cenário subagentes trazem ganho claro, e qual cuidado operacional evita falhas no projeto?',
      options: [
        'Em pesquisa ampla ou partes independentes, evitando colocar dois agentes editando o mesmo arquivo.',
        'Em tarefas curtas nas quais cada passo depende do anterior, reduzindo o total de tokens cobrados.',
        'Quando dois agentes editam juntos o mesmo módulo ao mesmo tempo para terminar os testes mais cedo.',
        'Sempre que o subagente precisa devolver todos os arquivos lidos na íntegra para o coordenador.',
      ],
      correctIndex: 0,
      explanation:
        'Subagentes funcionam bem em pesquisas amplas e frentes independentes, mantendo a janela principal limpa e devolvendo um resumo curto (em geral de 1.000 a 2.000 tokens), desde que não editem o mesmo arquivo em paralelo. O erro mais comum é supor que subagentes barateiam o total de tokens ou resolvem bem etapas fortemente acopladas.',
    },
    {
      question:
        'Como funciona a revelação progressiva nas skills especificadas em agentskills.io, e em que uma skill difere de uma instrução fixa?',
      options: [
        'A skill cola o corpo do `SKILL.md` e todos os scripts no topo do prompt em toda chamada, substituindo ferramentas.',
        'A skill substitui o RAG em bases grandes porque indexa automaticamente todos os documentos da empresa sem busca.',
        'A skill executa diretamente chamadas remotas no sistema externo sem precisar de ferramentas ou servidores MCP.',
        'Só nome e descrição entram no início; o corpo do `SKILL.md` e arquivos extras são lidos só quando a tarefa pede.',
      ],
      correctIndex: 3,
      explanation:
        'Na revelação progressiva, a skill ocupa apenas nome e descrição na abertura e carrega o corpo do `SKILL.md` e arquivos extras sob demanda, enquanto uma instrução fixa entra sempre no contexto. O erro mais comum é confundir skill com instrução permanente no prompt ou com a execução de ações de uma ferramenta/MCP.',
    },
  ],
  references: [
    {
      title: 'Anthropic Engineering, Effective context engineering for AI agents',
      url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
      kind: 'artigo',
    },
    {
      title: 'Anthropic Engineering, Equipping agents for the real world with Agent Skills',
      url: 'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills',
      kind: 'artigo',
    },
    {
      title: 'Agent Skills, Especificação aberta (agentskills.io)',
      url: 'https://agentskills.io/specification',
      kind: 'docs',
    },
    {
      title: 'Chroma Research, Context Rot',
      url: 'https://research.trychroma.com/context-rot',
      kind: 'artigo',
    },
  ],
  exercises: [
    {
      prompt:
        'Um agente inicia cada turno com base $b = 4.000$ tokens e soma $a = 1.500$ tokens ao histórico por turno. (a) Calcule o total de tokens de entrada somados em $n = 20$ turnos sem compactação e o pico da janela no turno $20$. (b) Agora compacte o histórico após o turno $10$ para um resumo de $r = 2.000$ tokens (dois blocos de $k = 10$ turnos) e calcule o novo total somado (sem contar a chamada de resumo) e o novo pico.',
      hint: 'Aplique $n \\cdot b + a \\cdot n(n - 1)/2$ e lembre que o segundo bloco começa com base $b + r$.',
      solution:
        'No item (a), sem compactação: $T_{\\text{total}}(20) = 20 \\times 4.000 + 1.500 \\times \\frac{20 \\times 19}{2} = 80.000 + 1.500 \\times 190 = 80.000 + 285.000 = 365.000$ tokens, com pico no turno $20$ de $4.000 + 19 \\times 1.500 = 32.500$ tokens. No item (b), o bloco $1$ soma $10 \\times 4.000 + 1.500 \\times 45 = 40.000 + 67.500 = 107.500$ tokens; o bloco $2$ parte da base $4.000 + 2.000 = 6.000$ e soma $10 \\times 6.000 + 67.500 = 127.500$ tokens. O total cai para $235.000$ tokens (economia de $35{,}6\\%$, sem contar a chamada de resumo) e o pico cai para $6.000 + 9 \\times 1.500 = 19.500$ tokens.',
    },
    {
      prompt:
        'Sua equipe monta um agente interno de suporte com quatro necessidades: (1) regra curta de tom e segurança que vale em todo atendimento, (2) roteiro detalhado de 80 linhas usado só em casos de erro de conciliação de Pix, (3) consultar e alterar o status de um chamado no sistema interno e (4) procurar trechos relevantes em 5.000 manuais de produtos. Associe cada item à peça mais adequada (instrução fixa, skill, ferramenta/MCP ou RAG) e justifique em uma frase.',
      hint: 'Separe o que vale sempre, o que entra sob demanda, o que executa ação num sistema externo e o que busca por conteúdo num acervo grande.',
      solution:
        '(1) Instrução fixa: é curta e se aplica a todas as conversas, ficando estável no topo para aproveitar o cache de prefixo. (2) Skill: é um procedimento especializado usado apenas em parte dos atendimentos; pela revelação progressiva, só nome e descrição ficam no início e o `SKILL.md` entra quando surgir conciliação de Pix. (3) Ferramenta ou servidor MCP: consultar e atualizar um chamado é uma ação concreta num sistema externo, sujeita às permissões do harness. (4) RAG: localizar passagens pertinentes em 5.000 manuais exige busca por conteúdo, sem despejar o acervo inteiro na janela.',
    },
  ],
};
