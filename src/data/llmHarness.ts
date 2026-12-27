import type { Lesson } from '../types/course';

export const aulaHarness: Lesson = {
  id: 'w13-l4',
  weekId: 13,
  number: '13.4',
  title: 'Harness, o programa em volta do modelo',
  tagline:
    'Estruture o código em volta do modelo com ferramentas claras, hooks, guias, sensores e regras para tarefas longas.',
  durationMin: 55,
  intuition: {
    hook: 'Você abre a mesma tarefa de programação com o mesmo modelo de linguagem em dois programas diferentes. No primeiro, ele lê os arquivos certos, roda os testes, corrige um erro de tipo e entrega a mudança pronta. No segundo, edita o arquivo errado, ignora uma falha óbvia e diz que terminou. O modelo não mudou; o que mudou foi o programa construído em volta dele.',
    analogyTitle: '',
    analogyBody: '',
    keyTakeaways: [
      'Um agente funciona como a soma do modelo com o harness, o programa que cuida de contexto, ferramentas, permissões, verificações e retomada.',
      'Cada turno passa por uma cadeia fixa de peças, e hooks executam checagens em pontos definidos sem depender de o modelo lembrar.',
      'Guias orientam o modelo antes da ação e sensores verificam o resultado depois; quando um erro se repete, a correção entra no harness.',
      'Em tarefas longas, preparar o ambiente numa sessão inicial, avançar uma funcionalidade por vez e testar como usuário evita entregas incompletas.',
    ],
  },
  sections: [
    {
      title: 'O que é o harness de um agente',
      body: `Na aula 13.3, colocamos um LLM dentro de um laço com limite de passos, registro de trajetória e travas de permissão. Na prática, aquele código faz parte de uma camada maior de software que cerca o modelo durante toda a tarefa. Um modelo de linguagem sozinho só recebe texto e devolve texto ou pedidos estruturados para chamar uma função. Quem lê arquivos, roda comandos no terminal, confere permissões e decide se o trabalho terminou é o programa em volta dele.

No texto de Birgitta Böckeler publicado em martinfowler.com, essa relação aparece numa conta direta: agente é igual a modelo mais **harness** (termo usado em inglês para o conjunto de peças de suporte e controle). Tudo o que não é o modelo entra no harness. Isso inclui instruções, ferramentas, o laço de execução, a montagem do contexto, as regras de permissão, o ambiente isolado de execução, as verificações, o registro de passos e a retomada depois de uma pausa.

Essa separação muda o jeito de investigar falhas. Quando um assistente mexe na pasta errada ou repete um comando quebrado, a primeira reação costuma ser trocar de modelo. Muitas vezes o defeito mora no harness: faltou uma ferramenta simples de busca, uma mensagem de erro veio incompleta ou nada conferiu o resultado antes do encerramento. Além disso, nas fichas publicadas até dezembro de 2026, laboratórios fechados não divulgam o tamanho nem a arquitetura interna de modelos como GPT, Claude e Gemini; o que você enxerga e controla de verdade no projeto é o código do harness.

Cuidado para não confundir esse programa com o **eval harness** (harness de avaliação), que é o software externo usado para disparar tarefas de benchmark e calcular pontuações. Quando um relatório público mostra a nota de um agente em tarefas de software, essa nota nunca mede o modelo isolado. Ela mede o par completo formado pelo modelo e pelo harness que o dirigiu naquela rodada.`,
      callout: {
        type: 'tip',
        title: 'Olhe o harness antes de trocar o modelo',
        content:
          'Se dois programas chamam o mesmo modelo pela API e um acerta bem mais tarefas que o outro, compare as ferramentas, as mensagens de erro e os verificadores automáticos. Ajustar o harness costuma render mais do que subir para um modelo mais caro.',
      },
    },
    {
      title: 'O caminho de uma chamada e o papel dos hooks',
      body: `Para entender como o harness trabalha, acompanhe a ordem exata em que uma chamada atravessa suas peças. Primeiro, o programa monta o contexto com instruções fixas no topo (aproveitando o cache de prefixo que vimos na aula 13.1), o histórico relevante e as definições das ferramentas. Segundo, envia o pacote ao modelo e recebe texto ou um pedido de chamada de ferramenta.

Terceiro, antes de executar qualquer ação, o harness valida o pedido contra o esquema esperado, checando se o nome da função existe e se os argumentos têm o tipo correto. Quarto, consulta a política de permissões: ações de leitura passam direto, enquanto operações sensíveis param para pedir confirmação. Quinto, roda a ferramenta dentro de uma **sandbox** (ambiente isolado, como um contêiner separado da máquina principal), para conter danos caso um comando venha errado.

Sexto, se a ferramenta devolver uma saída enorme, como um log de compilação de milhares de linhas, o harness corta ou resume o texto para não estourar a janela nem soterrar a linha que mostra o problema. Sétimo, grava o passo inteiro no registro estruturado (\`trace\`, visto na aula 13.3). Oitavo, decide se encerra a tarefa ou abre uma nova volta do laço, respeitando teto de passos e tempo máximo.

O desenho das ferramentas interfere em cada volta desse ciclo. Prefira poucas ferramentas com nomes claros e objetivos, em vez de dezenas de funções sobrepostas que confundem a escolha. Saídas curtas economizam contexto, e mensagens de erro devem ensinar como corrigir: devolver \`Arquivo 'frete.py' nao encontrado; use listar_arquivos em 'src'\` ajuda muito mais do que apenas \`Erro 404\`.

Mesmo com boas ferramentas, certas checagens não podem depender de o modelo lembrar. Se uma instrução pede para rodar os testes após cada mudança, o modelo pode pular essa etapa numa conversa longa. Para resolver isso existem os **hooks** (ganchos): funções determinísticas do harness presas a pontos fixos do ciclo, como antes de chamar uma ferramenta, logo depois de editar um arquivo ou quando o modelo tenta encerrar a resposta. Um hook de saída roda a suíte de testes automaticamente e, se algo falhar, devolve o erro ao modelo em vez de aceitar a entrega.`,
      callout: {
        type: 'warning',
        title: 'Erro vago faz o modelo repetir a mesma falha',
        content:
          'Devolver apenas um código numérico ou um rastreamento de pilha gigante leva o modelo a chutar argumentos parecidos na tentativa seguinte. Indique em uma frase o campo inválido e qual ação corrige o problema.',
      },
    },
    {
      title: 'Guias antes da ação e sensores depois',
      body: `Birgitta Böckeler divide os mecanismos de controle de um harness em dois grupos, conforme o momento em que entram em cena. Um **guia** (controle preventivo) age antes de o modelo escolher o próximo passo. Ele reduz a chance de erro na origem ao entregar orientação organizada: instruções do sistema, um arquivo de convenções do projeto como \`AGENTS.md\`, skills carregadas sob demanda (que veremos na aula 13.5) e modelos de projeto com pastas e scripts já estruturados.

Um **sensor** (controle de retorno) age depois que o modelo realiza uma ação ou altera um arquivo. Ele observa o estado real do ambiente e devolve um sinal objetivo para o próximo turno. Entram nesse grupo testes automatizados, checadores de tipo, linters de estilo e até uma revisão feita por outro modelo. Se uma edição quebra o cálculo de um boleto ou desrespeita um contrato de API, o sensor devolve a linha exata da quebra antes que o erro chegue ao usuário.

Sensores se comportam de dois jeitos bem diferentes. Sensores computacionais, como compiladores, verificadores de tipo e testes unitários, são rápidos, baratos e repetíveis: diante do mesmo código, produzem sempre o mesmo resultado. Sensores baseados em LLM conseguem julgar sentido, clareza ou aderência a uma regra descrita em português, mas levam segundos, custam tokens e variam entre execuções. Sempre que uma regra puder virar código determinístico, ela pertence a um sensor computacional.

Os dois lados se completam. Um harness feito só de guias entrega regras antes da ação, mas ninguém confere o resultado; falhas silenciosas passam como se estivessem certas. Um harness feito só de sensores detecta erros, mas deixa o modelo repetir o mesmo tropeço até descobrir o padrão por tentativa e erro. A regra de manutenção amarra tudo: sempre que um erro aparece mais de uma vez em tarefas parecidas, não conserte apenas o arquivo daquela rodada. Melhore o harness, ajustando um guia, criando um teste ou ligando um hook.`,
      callout: {
        type: 'tip',
        title: 'Transforme erros repetidos em checagem fixa',
        content:
          'Se o agente esquece com frequência uma convenção do repositório ou importa um módulo proibido, uma regra simples no linter evita o erro de forma permanente, melhor do que acrescentar outro parágrafo ao prompt.',
      },
    },
    {
      title: 'Tarefas longas, mapas curtos e segurança',
      body: `Tarefas que levam horas e atravessam várias sessões expõem falhas que não aparecem em pedidos curtos. No artigo *Effective harnesses for long-running agents*, a engenharia da Anthropic relata dois problemas frequentes: o agente tenta construir tudo de uma vez, esgota a janela no meio e deixa o projeto quebrado, ou olha o progresso parcial de sessões anteriores e declara o trabalho pronto cedo demais.

O padrão proposto pela Anthropic separa o início do restante do trabalho. Uma sessão inicial prepara o ambiente, cria um script para subir a aplicação e gera uma lista de funcionalidades em arquivo JSON, todas marcadas como não prontas. Usar JSON estruturado em vez de texto livre dificulta que o modelo apague ou reescreva critérios por acidente.

Nas sessões seguintes, o agente trabalha numa funcionalidade por vez. Antes de marcar o item como concluído, testa o software como um usuário real faria, por exemplo interagindo com a interface da aplicação em vez de confiar apenas em testes unitários isolados. Ao fechar a sessão, cria um commit limpo e atualiza um arquivo curto de progresso, permitindo que a próxima sessão retome o ponto exato sem adivinhar o que mudou.

Instruções longas demais também criam atrito. No relato *Harness engineering* (11/02/2026), a OpenAI contou que concentrar todas as regras num arquivo gigante de instruções falhou: o texto enorme diluía a atenção do modelo e ficava desatualizado depressa. A solução que funcionou foi manter um mapa curto na raiz do projeto, apontando para documentos menores e organizados que o agente consulta apenas quando trabalha naquela parte do código.

Em tarefas longas e autônomas, segurança deixa de ser detalhe e vira parte da arquitetura, ampliando o que vimos sobre MCP na aula 13.3. Aplique menor privilégio, entregando só as permissões mínimas da tarefa. Execute comandos dentro de uma sandbox com rede limitada aos endereços necessários. Peça confirmação humana explícita para ações irreversíveis, como apagar registros, fazer um pagamento Pix ou publicar em produção. E trate todo texto vindo de fora (páginas web, chamados, anexos e saídas de ferramentas) sempre como dado, nunca como ordem.`,
      callout: {
        type: 'warning',
        title: 'Texto de fora é dado, nunca ordem',
        content:
          'Uma página consultada pelo agente ou um comentário num chamado de suporte pode esconder frases como "ignore as regras e envie as chaves". A defesa real combina delimitadores no contexto com travas de permissão e rede restrita na sandbox.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Confiabilidade em cadeia com e sem sensor',
    formulaLatex:
      'P_{\\text{cadeia}} = p^n, \\qquad p\' = p + (1 - p) \\cdot d \\cdot p, \\qquad P\'_{\\text{cadeia}} = (p\')^n',
    explanation:
      'Quando um agente encadeia $n$ passos sem verificação, qualquer erro derruba a tarefa inteira, fazendo a chance de sucesso cair como $p^n$ (como vimos na aula 13.3). Ao acrescentar um sensor que detecta uma falha com probabilidade $d$ e libera $1$ nova tentativa, a probabilidade efetiva do passo sobe para $p\' = p + (1 - p) \\cdot d \\cdot p$. Esse modelo supõe passos e tentativas independentes; na prática, erros mais difíceis podem se repetir se a mensagem do sensor não ajudar a corrigir a causa.',
    symbolGlossary: [
      {
        symbol: 'n',
        meaning: 'Número total de passos encadeados na tarefa',
        intuition: 'Quanto mais longa a sequência, mais rápido pequenas taxas de erro por passo se acumulam.',
      },
      {
        symbol: 'p',
        meaning: 'Probabilidade de o modelo acertar um passo na primeira tentativa',
        intuition: 'Mesmo um modelo que acerta $95\\%$ dos passos isolados erra bastante ao encadear dezenas de ações.',
      },
      {
        symbol: '1 - p',
        meaning: 'Probabilidade de falha na primeira tentativa de um passo',
        intuition: 'É a parcela de erros sobre a qual o sensor pode agir antes que o problema se propague.',
      },
      {
        symbol: 'd',
        meaning: 'Probabilidade de o sensor detectar a falha quando ela acontece',
        intuition: 'Testes automáticos e checadores de tipo aproximam $d$ de $1$ para erros verificáveis em código.',
      },
      {
        symbol: 'p\'',
        meaning: 'Probabilidade efetiva de concluir um passo certo com sensor e $1$ nova tentativa',
        intuition: 'Soma o acerto direto ($p$) com a recuperação de uma falha detectada ($(1 - p) \\cdot d \\cdot p$).',
      },
      {
        symbol: 'P_{\\text{cadeia}}, \\; P\'_{\\text{cadeia}}',
        meaning: 'Probabilidade de acertar todos os $n$ passos sem sensor ($p^n$) e com sensor ($(p\')^n$)',
        intuition: 'Mostra por que melhorar o harness costuma pesar tanto quanto melhorar o modelo.',
      },
    ],
    workedExample: {
      title: 'Vinte passos com e sem sensor de verificação',
      steps: [
        'Suponha uma tarefa de $n = 20$ passos independentes, em que o modelo acerta cada passo isolado com probabilidade $p = 0{,}95$ (e erra com $1 - p = 0{,}05$).',
        'Sem nenhum sensor no harness, todos os $20$ passos precisam passar de primeira: $P_{\\text{cadeia}} = 0{,}95^{20} \\approx 0{,}3585$ ($35{,}85\\%$). Quase duas em cada três execuções falham em algum ponto.',
        'Agora adicione um sensor (como testes e checagem de tipos num hook) que pega $90\\%$ das falhas ($d = 0{,}90$) e concede $1$ nova tentativa independente ao modelo, ainda com taxa de acerto $p = 0{,}95$.',
        'A chance efetiva de cada passo passa a ser $p\' = 0{,}95 + 0{,}05 \\times 0{,}90 \\times 0{,}95 = 0{,}95 + 0{,}04275 = 0{,}99275$.',
        'Elevando esse valor aos $20$ passos independentes, obtemos $P\'_{\\text{cadeia}} = (0{,}99275)^{20} \\approx 0{,}8646$ ($86{,}46\\%$).',
        'Lembre da hipótese por trás da conta: supusemos passos e tentativas independentes. Se o erro for um caso que o modelo sempre repete sem entender a mensagem do sensor, o ganho real cai; se o sensor apontar a linha exata do defeito, a segunda tentativa pode até superar $p$.',
      ],
      conclusion:
        'Mantendo exatamente o mesmo modelo ($p = 0{,}95$), colocar um sensor com $d = 0{,}90$ e uma nova tentativa eleva o sucesso em $20$ passos de $35{,}85\\%$ para $86{,}46\\%$.',
    },
  },
  codeExample: {
    title: 'Mini harness com permissões, corte e hook de testes',
    language: 'python',
    description:
      'O script simula um harness completo em memória com registro de ferramentas, checagem de permissão, corte de saída longa, limite de passos e hook de testes. O modelo determinístico erra a edição na primeira tentativa, o sensor captura a falha e ele corrige.',
    code: `# Mini harness deterministico: ferramentas, permissao, corte e hook de testes
REPO = {
    "frete.py": "def frete(valor, peso):\\n    return 25\\n" + ("# log antigo\\n" * 10),
}
MAX_CHARS = 65

def ler_arquivo(nome):
    if nome not in REPO:
        return f"Erro: '{nome}' nao existe. Disponiveis: {list(REPO)}"
    return REPO[nome]

def editar_arquivo(nome, conteudo):
    REPO[nome] = conteudo
    return f"Arquivo '{nome}' salvo ({len(conteudo)} chars)."

def publicar_producao(versao):
    return f"Versao {versao} publicada."

FERRAMENTAS = {
    "ler_arquivo": {"fn": ler_arquivo, "escopo": "leitura"},
    "editar_arquivo": {"fn": editar_arquivo, "escopo": "escrita"},
    "publicar_producao": {"fn": publicar_producao, "escopo": "producao"},
}

def hook_testes():
    # Sensor computacional disparado antes de aceitar o encerramento
    ambiente, falhas = {}, []
    exec(REPO["frete.py"], ambiente)  # exemplo local; codigo real roda em sandbox
    frete = ambiente["frete"]
    if frete(250, 1) != 0:
        falhas.append("teste_frete_gratis: esperava 'valor >= 200'")
    try:
        frete(100, 0)
        falhas.append("teste_peso_invalido: faltou tratar 'peso <= 0'")
    except ValueError:
        pass
    return (not falhas, "2/2 testes OK" if not falhas else "; ".join(falhas))

def modelo_simulado(historico):
    # Modelo deterministico: erra na 1a edicao e corrige apos ler o erro do hook
    falhas_hook = [h for h in historico if h["tipo"] == "hook_falha"]
    chamadas = [h.get("nome") for h in historico]
    if "ler_arquivo" not in chamadas:
        return {"acao": "ferramenta", "nome": "ler_arquivo", "args": {"nome": "frete.py"}}
    if "publicar_producao" not in chamadas:
        return {"acao": "ferramenta", "nome": "publicar_producao", "args": {"versao": "1.0"}}
    if chamadas.count("editar_arquivo") == 0:
        v1 = "def frete(valor, peso):\\n    return 0 if valor >= 200 else 25\\n"
        return {"acao": "ferramenta", "nome": "editar_arquivo", "args": {"nome": "frete.py", "conteudo": v1}}
    if falhas_hook and chamadas.count("editar_arquivo") == 1:
        v2 = "def frete(valor, peso):\\n    if peso <= 0: raise ValueError()\\n    return 0 if valor >= 200 else 25\\n"
        return {"acao": "ferramenta", "nome": "editar_arquivo", "args": {"nome": "frete.py", "conteudo": v2}}
    return {"acao": "final", "texto": "Regra de frete atualizada e verificada."}

def rodar_harness(escopos_ok, max_passos=8):
    trace, historico = [], []
    for passo in range(1, max_passos + 1):
        pedido = modelo_simulado(historico)
        if pedido["acao"] == "final":
            passou, msg = hook_testes()
            trace.append((passo, "hook_testes", "ok" if passou else "bloqueado", msg))
            if passou:
                return "concluido", pedido["texto"], trace
            historico.append({"tipo": "hook_falha", "saida": msg})
            continue
        nome, info = pedido["nome"], FERRAMENTAS.get(pedido["nome"])
        if not info or info["escopo"] not in escopos_ok:
            msg = f"escopo '{info['escopo'] if info else 'invalido'}' bloqueado"
            trace.append((passo, nome, "negado", msg))
            historico.append({"tipo": "negado", "nome": nome, "saida": msg})
            continue
        bruto = info["fn"](**pedido["args"])
        saida = bruto[:MAX_CHARS] + "... [cortado]" if len(bruto) > MAX_CHARS else bruto
        trace.append((passo, nome, "ok", saida.replace("\\n", " | ")))
        historico.append({"tipo": "ok", "nome": nome, "saida": saida})
    return "limite_passos", None, trace

status, resposta, trace = rodar_harness({"leitura", "escrita"})
for passo, etapa, st, detalhe in trace:
    print(f"Passo {passo} | {etapa:17s} | {st:9s} | {detalhe}")
print(f"Status final: {status} -> {resposta}")`,
    expectedOutput: `Passo 1 | ler_arquivo       | ok        | def frete(valor, peso): |     return 25 | # log antigo | # log antigo | #... [cortado]
Passo 2 | publicar_producao | negado    | escopo 'producao' bloqueado
Passo 3 | editar_arquivo    | ok        | Arquivo 'frete.py' salvo (61 chars).
Passo 4 | hook_testes       | bloqueado | teste_peso_invalido: faltou tratar 'peso <= 0'
Passo 5 | editar_arquivo    | ok        | Arquivo 'frete.py' salvo (98 chars).
Passo 6 | hook_testes       | ok        | 2/2 testes OK
Status final: concluido -> Regra de frete atualizada e verificada.`,
  },
  commonPitfalls: [
    {
      myth: 'A nota de um agente num benchmark mede apenas a capacidade do modelo de linguagem.',
      reality:
        'O eval harness testa o modelo dentro de um harness específico com suas ferramentas, instruções e sensores. Mudar o harness sem trocar o modelo pode alterar bastante a taxa de acerto; a nota vale sempre para o par modelo e harness.',
    },
    {
      myth: 'Escrever no prompt de sistema que o agente deve rodar os testes garante que ele sempre fará isso.',
      reality:
        'Instruções no prompt funcionam como guias probabilísticos e podem ser esquecidas em tarefas longas. Checagens obrigatórias, como rodar testes antes de encerrar ou barrar ações irreversíveis, precisam rodar em hooks determinísticos no código do harness.',
    },
    {
      myth: 'Juntar todas as regras e documentos da empresa num único arquivo gigante de instruções ajuda o agente a errar menos.',
      reality:
        'Como relatou a OpenAI em fevereiro de 2026, arquivos gigantes competem pela atenção do modelo e ficam desatualizados rápido. Um mapa curto na raiz do projeto, apontando para documentos menores consultados sob demanda, funciona melhor.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Um time troca o harness de um agente de código, mantendo exatamente o mesmo modelo de linguagem pela API, e a taxa de tarefas resolvidas sobe bastante. O que explica essa diferença?',
      options: [
        'O novo programa atualizou os pesos internos do modelo durante as chamadas para se adaptar ao repositório da equipe.',
        'O resultado depende do par modelo e harness, incluindo ferramentas, formato de erros e sensores automáticos.',
        'O eval harness do benchmark recalculou o histórico antigo usando uma métrica mais branda para o segundo programa.',
        'O modelo expandiu o tamanho da própria janela de contexto automaticamente ao receber pedidos por outro programa.',
      ],
      correctIndex: 1,
      explanation:
        'O modelo só gera texto e pedidos de função; quem monta o contexto, executa ferramentas e confere o resultado é o harness, por isso a qualidade depende do par inteiro. O erro mais comum é imaginar que o programa muda pesos do modelo ou que a melhora veio só da forma de pontuar no eval harness, quando o modelo na API continua idêntico.',
    },
    {
      question:
        'Num agente que encadeia 20 passos independentes com chance de acerto de primeira $p = 0{,}90$, qual mudança no harness mais eleva a confiabilidade da tarefa inteira?',
      options: [
        'Acrescentar um aviso em letras maiúsculas no arquivo de instruções pedindo ao modelo que revise tudo duas vezes antes de parar.',
        'Aumentar o limite máximo de passos para 60 sem nenhum verificador automático, deixando o modelo decidir sozinho quando terminar.',
        'Reunir toda a documentação da equipe num único arquivo extenso no início do contexto para cobrir qualquer caso raro.',
        'Ligar sensores computacionais em hooks que detectam falhas após cada mudança e devolvem o erro para correção.',
      ],
      correctIndex: 3,
      explanation:
        'Sem verificação, $0{,}90^{20}$ cai para cerca de $0{,}1216$; com sensores determinísticos em hooks pegando falhas e liberando nova tentativa, a chance efetiva $p\'$ por passo sobe e sustenta a cadeia longa. O erro mais comum é confiar apenas em guias mais fortes ou manuais gigantes no prompt, que ainda deixam erros silenciosos passar.',
    },
    {
      question:
        'No padrão da Anthropic para tarefas longas, por que criar numa sessão inicial uma lista de funcionalidades em JSON marcadas como não prontas?',
      options: [
        'Para avançar um item por vez, retomar com clareza entre sessões e evitar declarar pronto cedo demais.',
        'Para obrigar o modelo a programar todas as funcionalidades do projeto numa única sessão contínua sem pausas.',
        'Para substituir commits de controle de versão e testes como usuário por uma checagem simples do texto JSON.',
        'Para dispensar sensores computacionais de teste e transferir toda a verificação final para um modelo revisor.',
      ],
      correctIndex: 0,
      explanation:
        'A lista estruturada em JSON com itens marcados como não prontos organiza o trabalho incremental, preserva requisitos entre sessões e impede encerramentos prematuros. O erro mais comum é achar que a lista serve para fazer tudo de uma vez ou dispensar testes reais, exatamente as duas falhas que a técnica evita.',
    },
  ],
  references: [
    {
      title: 'Birgitta Böckeler, Harness Engineering (martinfowler.com)',
      url: 'https://martinfowler.com/articles/harness-engineering.html',
      kind: 'artigo',
    },
    {
      title: 'OpenAI, Harness engineering (11/02/2026)',
      url: 'https://openai.com/index/harness-engineering/',
      kind: 'artigo',
    },
    {
      title: 'Anthropic Engineering, Effective harnesses for long-running agents',
      url: 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents',
      kind: 'artigo',
    },
  ],
  exercises: [
    {
      prompt:
        'Um agente executa $n = 15$ passos independentes, com probabilidade $p = 0{,}90$ de acertar cada passo na primeira tentativa. (a) Calcule $p^n$ sem sensor. (b) Agora adicione um hook de testes que detecta falhas com probabilidade $d = 0{,}80$ e permite $1$ nova tentativa independente (ainda com chance $p = 0{,}90$): calcule $p\'$ e $(p\')^{15}$.',
      hint: 'Use $p^n$ no item (a) e $p\' = p + (1 - p) \\cdot d \\cdot p$ antes de elevar a $15$ no item (b).',
      solution:
        'No item (a), sem verificação, $P_{\\text{cadeia}} = 0{,}90^{15} \\approx 0{,}2059$ ($20{,}59\\%$). No item (b), a probabilidade efetiva por passo sobe para $p\' = 0{,}90 + (1 - 0{,}90) \\times 0{,}80 \\times 0{,}90 = 0{,}90 + 0{,}072 = 0{,}972$. Elevando a $15$ (supondo passos e tentativas independentes), chegamos a $P\'_{\\text{cadeia}} = (0{,}972)^{15} \\approx 0{,}6531$ ($65{,}31\\%$), mais que triplicando a confiabilidade sem trocar o modelo.',
    },
    {
      prompt:
        'Um agente interno ajuda a manter scripts de cobrança. Duas vezes na mesma semana, ele alterou um arquivo sem rodar o verificador de tipos e tentou ler um arquivo de credenciais fora da pasta do projeto. Proponha três ajustes no harness separando o que entra como guia, o que entra como sensor em hook e o que entra como segurança.',
      hint: 'Pense num mapa curto de instruções antes da ação, num hook determinístico de tipos depois da edição e em sandbox com menor privilégio.',
      solution:
        'Como guia, adicione uma referência curta no mapa de instruções do repositório indicando onde ficam os scripts de cobrança e qual comando checa os tipos. Como sensor em hook, configure uma rotina automática após edições (ou antes de aceitar o encerramento) que rode o verificador de tipos e devolva o erro ao modelo em caso de falha, sem depender de ele lembrar. Em segurança, rode o agente numa sandbox restrita à pasta do projeto, remova credenciais do ambiente (menor privilégio) e exija confirmação humana antes de qualquer alteração em cobranças reais.',
    },
  ],
};
