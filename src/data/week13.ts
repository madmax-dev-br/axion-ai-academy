import type { ExamQuestion, Flashcard, PythonLab, Week } from '../types/course';

export const week13: Week[] = [
  {
    id: 13,
    slug: 'aplicacoes-com-llms',
    phase: 'Aplicações & Produção',
    title: 'Aplicações com LLMs',
    subtitle:
      'Organizar o contexto, responder usando documentos e controlar agentes com segurança.',
    estimatedHours: '12–14 horas',
    difficulty: 'Avançado',
    accent: 'emerald',
    mathPrereq:
      'Probabilidade básica, similaridade de cosseno, TF-IDF, BM25 (Semanas 6 e 12) e logaritmos.',
    learningGoals: [
      'Montar janelas de contexto com prefixo fixo para cache, exemplos equilibrados e saída em JSON validada por esquema.',
      'Construir um sistema de busca em documentos em português e medir recuperação e fidelidade separadamente.',
      'Escrever laços de agentes com registro de passos, memória controlada, limite de execuções e trava de permissões.',
      'Conectar ferramentas externas seguindo a revisão 2026-07-28 do MCP, com proteção contra metadados maliciosos.',
      'Projetar o harness de um agente, administrar o contexto em tarefas longas e escolher entre modelo geral, vertical e local.',
    ],
    pythonLabId: 'lab-w13',
    lessons: [
      // ======================================================================
      // AULA 13.1
      // ======================================================================
      {
        id: 'w13-l1',
        weekId: 13,
        number: '13.1',
        title: 'Contexto, saída estruturada e cache',
        tagline:
          'Organize instruções, exemplos, esquemas JSON e cache de prefixo para deixar chamadas de LLM previsíveis e mais baratas.',
        durationMin: 45,
        intuition: {
          hook: 'Duas equipes usam o mesmo modelo de linguagem para triar chamados de suporte. Uma recebe respostas fora do formato esperado e paga o dobro na conta da API. A outra obtém JSON válido com metade do custo, porque organiza com cuidado o que entra na janela do modelo.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Engenharia de contexto decide quais informações entram no prompt, em que ordem, com quais marcadores e até qual limite de tokens.',
            'Poucos exemplos bem escolhidos (few-shot) esclarecem formato e casos difíceis melhor do que longas listas de regras.',
            'A decodificação restrita garante JSON sintaticamente válido ao mascarar logits proibidos, mas não impede o modelo de inventar fatos.',
            'Fixar instruções e exemplos no começo do prompt ativa o cache de prefixo e reduz custo e tempo de resposta.',
          ],
        },
        sections: [
          {
            title: 'Do prompt solto à engenharia de contexto',
            body: `Quando os modelos de linguagem começaram a se popularizar, ajustar um prompt costumava significar reescrever uma pergunta única até sair uma boa resposta. Num sistema em produção, o cenário muda: o próprio código monta a entrada a cada chamada, juntando instruções do sistema, definições de ferramentas, exemplos, histórico da conversa, trechos de documentos e a mensagem atual do cliente.

Escolher, ordenar, separar e enxugar essas peças dentro do limite de tokens do modelo é o trabalho da **engenharia de contexto** (*context engineering*).

Comece deixando um prefixo fixo no topo. Instruções permanentes, esquemas e exemplos que se repetem em toda chamada entram primeiro; dados que mudam a cada atendimento, como número do pedido, horário e pergunta do cliente, ficam no fim.

Preste atenção também à posição dos fatos mais importantes. O estudo *Lost in the Middle* (Liu et al., 2023) mediu contextos longos e encontrou uma curva em "U": o modelo aproveita bem o que aparece no início ou no fim da janela, mas deixa passar detalhes enterrados no meio.

Por último, separe o que é instrução do que é texto vindo de fora. Envolver a mensagem do cliente ou um documento externo em delimitadores claros, como \`<documento>...</documento>\`, reduz a chance de o modelo obedecer a um comando escondido nos dados.`,
            callout: {
              type: 'tip',
              title: 'Mantenha o começo do prompt igual',
              content:
                'Evite colocar data e hora com segundos, número de protocolo ou nome do cliente na primeira linha das instruções. Se um único caractere muda no início, o servidor perde o reaproveitamento em cache de todo o texto que vem depois.',
            },
          },
          {
            title: 'Zero-shot, few-shot e cadeia de pensamento',
            body: `Quando você descreve a tarefa e pede a resposta sem mostrar nenhum exemplo resolvido, está usando **zero-shot**. Quando inclui de $2$ a $5$ pares completos de entrada e saída no próprio prompt, sem alterar nenhum peso da rede, faz **few-shot**, prática popularizada no artigo do GPT-3 (Brown et al., 2020).

Exemplos resolvidos funcionam bem quando o critério tem detalhes difíceis de explicar só em texto corrido, como classificar chamados de suporte, padronizar endereços ou extrair campos ambíguos. Para evitar vieses, cubra todas as categorias possíveis nos exemplos, incluindo casos negativos ou sem resposta. Se a maioria dos exemplos terminar com o mesmo rótulo, o modelo tende a repetir esse rótulo nas chamadas reais.

Outra técnica comum é a **cadeia de pensamento** (*Chain-of-Thought*, Wei et al., 2022), em que você pede passos intermediários antes da resposta final. Como cada token gerado volta para o contexto e ajuda a prever o próximo, esse passo a passo melhora contas encadeadas e problemas com várias etapas lógicas. Em tarefas simples de extração ou classificação direta, pedir justificativas longas só aumenta o tempo de espera e o gasto com tokens de saída. Além disso, modelos já treinados para raciocínio produzem essas etapas internas por conta própria.`,
            callout: {
              type: 'warning',
              title: 'Mais exemplos não significam mais acerto',
              content:
                'Colar 20 exemplos repetidos gasta tokens em toda chamada e pode até piorar o modelo se houver ruído ou rótulos desequilibrados. Comece com 3 a 5 exemplos claros e meça o efeito num conjunto de validação antes de acrescentar outros.',
            },
          },
          {
            title: 'Saída em JSON e decodificação restrita',
            body: `Um programa comum não consegue ler com segurança uma frase solta como *"Acho que a categoria é cobrança e a urgência parece alta"*. Para integrar o modelo a outro sistema, você precisa de **saída estruturada**, quase sempre em JSON seguindo um **JSON Schema**. Esse esquema funciona como um contrato: define o nome de cada chave, o tipo do valor (texto, número, booleano ou lista), os valores aceitos (\`enum\`) e o que é obrigatório.

Pedir no texto do prompt que o modelo "responda apenas em JSON" funciona na maior parte das vezes, mas costuma quebrar justamente em produção. De vez em quando o modelo envolve o objeto em crases, escreve uma frase de abertura antes da chave ou inventa um campo que não existe.

O jeito seguro de impedir isso é a **decodificação restrita** (*constrained decoding*, Willard & Louf, 2023). Antes da geração, o esquema é transformado num autômato de estados finitos, uma máquina que sabe exatamente quais caracteres podem aparecer em cada posição. A cada token gerado, qualquer candidato que violaria o formato recebe a máscara $-\\infty$ nos seus *logits* (as pontuações brutas antes da softmax), zerando sua chance de ser escolhido.

Mesmo assim, formato válido não garante verdade. Um JSON perfeito segundo o esquema pode trazer uma data inventada ou uma conta errada. Sempre inclua uma saída para casos sem resposta, como \`null\` ou \`"nao_informado"\`, e confira as regras de negócio no código depois de ler o JSON.`,
            callout: {
              type: 'math',
              title: 'A ordem das chaves no JSON faz diferença',
              content:
                'O modelo escreve tokens da esquerda para a direita. Se você declarar `"justificativa"` antes de `"categoria"` no esquema, ele analisa as pistas antes de decidir o rótulo. Quando `"categoria"` vem primeiro, ele escolhe o rótulo às cegas e depois escreve uma justificativa só para defender a decisão já tomada.',
            },
          },
          {
            title: 'Orçamento de tokens e cache de prefixo',
            body: `Tanto em APIs comerciais quanto em servidores próprios (como vLLM ou SGLang), a conta e o tempo de cada chamada se dividem em três partes: tokens de entrada nova ($T_{\\text{novo}}$), tokens de entrada lidos do cache ($T_{\\text{cache}}$) e tokens gerados na saída ($T_{\\text{out}}$). Os tokens de saída costumam custar várias vezes mais do que os de entrada. Na leitura do prompt (*prefill*), a placa de vídeo processa todos os tokens em paralelo; já na geração, o modelo produz um token de cada vez, limitado pela velocidade de leitura da memória.

O **Prompt Caching** (cache de prefixo) guarda na memória os estados do *KV-cache* (vistos na Semana 8) correspondentes ao início do prompt. Quando chega uma nova requisição começando exatamente pela mesma sequência de tokens, o servidor reaproveita esse cálculo em vez de refazer a atenção sobre o prefixo inteiro. Em geral, o mecanismo exige um tamanho mínimo de prefixo e expira depois de um período sem uso (*TTL*, *time to live*).

Controlar a fatura depende de três hábitos diretos. Deixe instruções, ferramentas e exemplos fixos no topo para aproveitar o cache. Corte ou resuma resultados enormes de banco de dados antes de jogá-los no prompt. Por fim, mantenha a saída estruturada enxuta para segurar $T_{\\text{out}}$.`,
            callout: {
              type: 'fun',
              title: 'O custo oculto de uma linha dinâmica no topo',
              content:
                'Escrever `Data: 27/12/2026 14:35:02` antes de um manual de 4.000 tokens obriga o servidor a recalcular o KV-cache inteiro a cada segundo. Jogar essa única linha para o fim da mensagem devolve o reaproveitamento dos 4.000 tokens iniciais.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Custo com cache e softmax mascarada',
          formulaLatex:
            'C_{\\text{req}} = p_{\\text{in}} T_{\\text{novo}} + p_{\\text{cache}} T_{\\text{cache}} + p_{\\text{out}} T_{\\text{out}}, \\qquad P_{\\text{rest}}(v \\mid h) = \\frac{\\exp(z_v + m_v)}{\\sum_{u \\in \\mathcal{V}} \\exp(z_u + m_u)}',
          explanation:
            'A primeira conta soma as três fatias de custo de uma chamada: entrada nova, prefixo lido do KV-cache e tokens gerados na saída. A segunda descreve a decodificação restrita: somar uma máscara $m_v \\in \\{0, -\\infty\\}$ aos logits $z_v$ elimina os tokens proibidos pelo JSON Schema e redistribui a probabilidade apenas entre os válidos.',
          symbolGlossary: [
            {
              symbol: 'T_{\\text{novo}}, T_{\\text{cache}}, T_{\\text{out}}',
              meaning: 'Quantidade de tokens de entrada nova, de prefixo em cache e de saída',
              intuition: 'Quanto mais entrada vier de $T_{\\text{cache}}$ e menor for $T_{\\text{out}}$, mais rápida e barata fica a chamada.',
            },
            {
              symbol: 'p_{\\text{in}}, p_{\\text{cache}}, p_{\\text{out}}',
              meaning: 'Preço por token em cada faixa (em geral $p_{\\text{cache}} < p_{\\text{in}} < p_{\\text{out}}$)',
              intuition: 'Espelham o esforço do servidor: reusar KV-cache custa pouco, ler entrada custa médio e gerar saída custa caro.',
            },
            {
              symbol: 'z_v',
              meaning: 'Logit bruto que o modelo dá ao token $v$ considerando o histórico $h$',
              intuition: 'Pontuação inicial do token antes de passar pela softmax e virar probabilidade.',
            },
            {
              symbol: 'm_v',
              meaning: 'Máscara da gramática: vale $0$ se $v$ é aceito no estado atual e $-\\infty$ caso contrário',
              intuition: 'Como $e^{-\\infty} = 0$, nenhum token fora do esquema consegue ser sorteado.',
            },
          ],
          workedExample: {
            title: 'Economia do cache e efeito da máscara de logits',
            steps: [
              'Use preços ilustrativos por $1\\text{ milhão}$ ($10^6$) de tokens: entrada nova $p_{\\text{in}} = 2{,}00\\text{ USD}$, entrada em cache $p_{\\text{cache}} = 0{,}20\\text{ USD}$ e saída $p_{\\text{out}} = 8{,}00\\text{ USD}$.',
              'Cada chamada envia um prefixo fixo de $4{.}000$ tokens, dados variáveis de $500$ tokens e devolve um JSON de $200$ tokens.',
              'Sem cache ($T_{\\text{novo}} = 4{.}500$, $T_{\\text{cache}} = 0$): entrada $= 4{.}500 \\times 2 \\times 10^{-6} = 0{,}0090\\text{ USD}$, saída $= 200 \\times 8 \\times 10^{-6} = 0{,}0016\\text{ USD}$ e total $= 0{,}0106\\text{ USD}$ por chamada ($10{,}60\\text{ USD}$ a cada $1{.}000$ chamadas).',
              'Com o prefixo em cache ($T_{\\text{cache}} = 4{.}000$, $T_{\\text{novo}} = 500$): cache $= 4{.}000 \\times 0{,}2 \\times 10^{-6} = 0{,}0008\\text{ USD}$, entrada nova $= 500 \\times 2 \\times 10^{-6} = 0{,}0010\\text{ USD}$, saída $= 0{,}0016\\text{ USD}$ e total $= 0{,}0034\\text{ USD}$ por chamada ($3{,}40\\text{ USD}$ a cada $1{.}000$ chamadas), uma redução de $(0{,}0106 - 0{,}0034)/0{,}0106 \\approx 67{,}9\\%$.',
              'Veja agora um passo de decodificação restrita logo após `{"status": `, com $4$ tokens candidatos: `"ok"` ($z=2{,}0$, válido), `"erro"` ($z=1{,}0$, válido), `talvez` ($z=3{,}0$, inválido) e `123` ($z=0{,}0$, inválido).',
              'Sem máscara, `talvez` ganharia com probabilidade $\\frac{e^3}{e^2 + e^1 + e^3 + e^0} \\approx \\frac{20{,}0855}{31{,}1929} \\approx 0{,}6439$ ($64{,}4\\%$), quebrando o formato JSON.',
              'Aplicando a máscara ($m = -\\infty$ em `talvez` e `123`), sobram só os dois tokens válidos: $P(\\text{"ok"}) = \\frac{e^2}{e^2 + e^1} = \\frac{1}{1 + e^{-1}} \\approx 0{,}7311$ ($73{,}1\\%$) e $P(\\text{"erro"}) \\approx 0{,}2689$ ($26{,}9\\%$).',
            ],
            conclusion:
              'Manter o prefixo estável corta mais de dois terços da conta neste exemplo, e a máscara de logits segura o contrato JSON sem precisar retreinar o modelo.',
          },
        },
        codeExample: {
          title: 'Cache de prefixo, máscara de logits e JSON em Python',
          language: 'python',
          description:
            'O script testa a softmax mascarada no NumPy, compara o gasto de um lote com prefixo estável e outro com prefixo que muda toda hora, e valida uma resposta JSON contra regras de negócio.',
          code: `import json
import numpy as np


# 1. Softmax livre vs. decodificacao restrita por mascara de gramatica
tokens = ['"ok"', '"erro"', 'talvez', '123']
logits = np.array([2.0, 1.0, 3.0, 0.0], dtype=np.float64)
valid_mask = np.array([True, True, False, False])


def softmax(x: np.ndarray) -> np.ndarray:
    shifted = x - np.max(x)
    exps = np.exp(shifted)
    return exps / np.sum(exps)


def masked_softmax(x: np.ndarray, allowed: np.ndarray) -> np.ndarray:
    masked = np.where(allowed, x, -np.inf)
    return softmax(masked)


p_free = softmax(logits)
p_constrained = masked_softmax(logits, valid_mask)
print("Probabilidades SEM mascara:", {t: round(float(p), 4) for t, p in zip(tokens, p_free)})
print("Probabilidades COM mascara:", {t: round(float(p), 4) for t, p in zip(tokens, p_constrained)})


# 2. Simulador de cache de prefixo (precos ilustrativos por 1M de tokens)
P_IN = 2.00 / 1_000_000
P_CACHE = 0.20 / 1_000_000
P_OUT = 8.00 / 1_000_000


def simulate_batch(prompts_tokens: list[list[str]], out_tokens: int = 200) -> dict[str, float]:
    cached_prefix: list[str] = []
    total_cost = 0.0
    total_cached = 0
    total_new = 0
    for seq in prompts_tokens:
        # Prefixo comum exato a partir do token 0
        match = 0
        for a, b in zip(cached_prefix, seq):
            if a != b:
                break
            match += 1
        # Suponha minimo de 1000 tokens para ativar cache de prefixo
        hit = match if match >= 1000 else 0
        new_in = len(seq) - hit
        total_cached += hit
        total_new += new_in
        total_cost += hit * P_CACHE + new_in * P_IN + out_tokens * P_OUT
        cached_prefix = seq
    return {"cached": total_cached, "new": total_new, "cost_usd": total_cost}


stable_prefix = [f"sys_{i}" for i in range(4000)]
requests_bad = [[f"ts_{r}"] + stable_prefix + [f"q_{r}_{j}" for j in range(499)] for r in range(5)]
requests_good = [stable_prefix + [f"ts_{r}"] + [f"q_{r}_{j}" for j in range(499)] for r in range(5)]

res_bad = simulate_batch(requests_bad)
res_good = simulate_batch(requests_good)
saving_pct = 100.0 * (res_bad["cost_usd"] - res_good["cost_usd"]) / res_bad["cost_usd"]
print(f"Layout instavel (5 reqs): cache={res_bad['cached']} | novo={res_bad['new']} | custo=USD {res_bad['cost_usd']:.4f}")
print(f"Layout estavel  (5 reqs): cache={res_good['cached']} | novo={res_good['new']} | custo=USD {res_good['cost_usd']:.4f} (economia {saving_pct:.1f}%)")


# 3. Validacao de contrato JSON + regra de negocio em Python
def validate_ticket_json(raw_text: str) -> tuple[bool, str]:
    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        return False, f"JSON invalido: {exc.msg}"
    required = {"justificativa": str, "categoria": str, "urgencia": int}
    for key, typ in required.items():
        if key not in data or not isinstance(data[key], typ):
            return False, f"Campo ausente ou tipo errado: {key}"
    if data["categoria"] not in {"cobranca", "tecnico", "cancelamento"}:
        return False, f"Categoria fora do enum: {data['categoria']}"
    if not (1 <= data["urgencia"] <= 5):
        return False, f"Urgencia fora do intervalo 1..5: {data['urgencia']}"
    return True, "Valido"


ok_payload = '{"justificativa": "Cobranca duplicada no cartao", "categoria": "cobranca", "urgencia": 4}'
bad_payload = '{"justificativa": "Sem dados", "categoria": "vip", "urgencia": 9}'
print("Validacao payload 1:", validate_ticket_json(ok_payload))
print("Validacao payload 2:", validate_ticket_json(bad_payload))`,
          expectedOutput: `Probabilidades SEM mascara: {'"ok"': 0.2369, '"erro"': 0.0871, 'talvez': 0.6439, '123': 0.0321}
Probabilidades COM mascara: {'"ok"': 0.7311, '"erro"': 0.2689, 'talvez': 0.0, '123': 0.0}
Layout instavel (5 reqs): cache=0 | novo=22500 | custo=USD 0.0530
Layout estavel  (5 reqs): cache=16000 | novo=6500 | custo=USD 0.0242 (economia 54.3%)
Validacao payload 1: (True, 'Valido')
Validacao payload 2: (False, 'Categoria fora do enum: vip')`,
        },
        commonPitfalls: [
          {
            myth: 'Ativar saída estruturada por JSON Schema impede o modelo de inventar dados.',
            reality:
              'A decodificação restrita garante apenas a sintaxe e os tipos pedidos no esquema. Se um campo é obrigatório e falta informação, o modelo ainda pode inventar um número para preenchê-lo; por isso vale oferecer `null` ou instrução de abstenção.',
          },
          {
            myth: 'Colocar o manual inteiro da empresa no prompt resolve tudo porque a janela de contexto é grande.',
            reality:
              'Prompts inflados deixam a resposta mais lenta, aumentam o custo mesmo com cache e fazem o modelo perder fatos enterrados no meio da janela (*Lost in the Middle*). Filtrar o que entra quase sempre melhora acurácia e velocidade.',
          },
          {
            myth: 'Escrever um prompt mais longo ou educado dispensa testar alterações com métricas.',
            reality:
              'Trocas pequenas de texto mudam o comportamento de jeitos difíceis de prever entre modelos e versões. Versione prompts e esquemas como código e compare cada ajuste num conjunto fixo de exemplos rotulados.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Uma aplicação envia o mesmo manual de 4.000 tokens em toda chamada. Qual mudança de layout ativa o Prompt Caching de verdade?',
            options: [
              'Colocar data, hora exata e código do usuário logo na primeira linha antes do manual para personalizar a resposta.',
              'Embaralhar a ordem dos parágrafos do manual a cada chamada para diminuir o efeito de posição no meio do texto.',
              'Deixar regras, esquema e exemplos fixos no começo do prompt e mover os dados que mudam para o final.',
              'Pedir que o modelo repita o manual inteiro em formato JSON compacto dentro do texto gerado na saída.',
            ],
            correctIndex: 2,
            explanation:
              'O cache de prefixo só reaproveita o KV-cache enquanto a sequência inicial de tokens for idêntica. Qualquer dado dinâmico no topo quebra essa coincidência e obriga o servidor a recalcular tudo.',
          },
          {
            question:
              'O que a decodificação restrita com JSON Schema realmente garante na saída do modelo?',
            options: [
              'Que os tokens gerados respeitam a sintaxe e os tipos do esquema, sem garantir fatos verdadeiros.',
              'Que todos os números e nomes preenchidos no JSON correspondem a dados reais do banco da empresa.',
              'Que o código da aplicação pode confiar no JSON direto, sem conferir regras de negócio ou faixas de valor.',
              'Que os pesos da camada final do modelo são ajustados durante a chamada para memorizar o contrato.',
            ],
            correctIndex: 0,
            explanation:
              'Mascarar logits impede tokens ilegais e acaba com erros de leitura do JSON, mas não checa se o conteúdo é verdadeiro. Regras de negócio e opção de abstenção continuam sendo trabalho do código.',
          },
          {
            question:
              'Por que colocar o campo `"justificativa"` antes de `"categoria"` num JSON Schema costuma melhorar a classificação?',
            options: [
              'Porque a especificação do formato JSON obriga que campos com texto livre venham antes de listas de opções.',
              'Porque escrever uma explicação antes do rótulo faz a API cobrar menos pelos tokens gerados na saída.',
              'Porque o autômato da decodificação restrita só valida campos enum quando eles ficam no fim do objeto.',
              'Porque o modelo escreve da esquerda para a direita e escolhe o rótulo já olhando a análise feita antes.',
            ],
            correctIndex: 3,
            explanation:
              'Modelos autoregressivos geram um token por vez olhando só o que já escreveram. Se a análise vem primeiro, o rótulo final se apoia nela.',
          },
        ],
        exercises: [
          {
            prompt:
              'Uma API cobra valores ilustrativos de $p_{\\text{in}} = 3{,}00\\text{ USD}$, $p_{\\text{cache}} = 0{,}30\\text{ USD}$ e $p_{\\text{out}} = 15{,}00\\text{ USD}$ por $1\\text{ milhão}$ de tokens. Cada chamada envia $3{.}000$ tokens de prefixo fixo, $1{.}000$ tokens variáveis e gera $300$ tokens de saída. Calcule o custo de $1{.}000$ chamadas sem cache e com cache (ignorando a 1ª chamada de aquecimento) e veja qual parcela passa a pesar mais depois do cache.',
            hint: 'Multiplique cada contagem de tokens por $10^{-6}$ e pelo preço da faixa, somando cache, entrada nova e saída separadamente.',
            solution:
              'Sem cache ($T_{\\text{novo}} = 4{.}000$, $T_{\\text{out}} = 300$): entrada $= 4{.}000 \\times 3 \\times 10^{-6} = 0{,}0120\\text{ USD}$ e saída $= 300 \\times 15 \\times 10^{-6} = 0{,}0045\\text{ USD}$. Total $= 0{,}0165\\text{ USD/req}$, ou $16{,}50\\text{ USD}$ em $1{.}000$ chamadas. Com cache ($T_{\\text{cache}} = 3{.}000$, $T_{\\text{novo}} = 1{.}000$, $T_{\\text{out}} = 300$): cache $= 3{.}000 \\times 0{,}3 \\times 10^{-6} = 0{,}0009\\text{ USD}$, entrada nova $= 1{.}000 \\times 3 \\times 10^{-6} = 0{,}0030\\text{ USD}$ e saída $= 0{,}0045\\text{ USD}$. Total $= 0{,}0084\\text{ USD/req}$, ou $8{,}40\\text{ USD}$ em $1{.}000$ chamadas (queda de $49{,}1\\%$). Depois do cache, a saída ($0{,}0045\\text{ USD}$, $53{,}6\\%$ da fatura) passa a ser a maior parcela; por isso manter respostas curtas pesa tanto quanto cachear a entrada.',
          },
          {
            prompt:
              'Leia este prompt de triagem de suporte e aponte três problemas de montagem de contexto: `"Ticket #94812 - Cliente: Ana - 27/12/2026 14:10. [3.000 tokens de regras da empresa]. Classifique a mensagem abaixo respondendo JSON com categoria e justificativa: " + mensagem_usuario`. Como você reorganizaria essa entrada?',
            hint: 'Repare onde estão os dados que mudam, a ordem das chaves do JSON, a falta de separação da mensagem do cliente e a ausência de uma categoria de abstenção.',
            solution:
              'Há três problemas. Primeiro, a quebra de cache: `Ticket #94812`, o nome e a hora vêm antes dos $3{.}000$ tokens fixos, impedindo o reaproveitamento do prefixo. Segundo, a ordem e o contrato do JSON: pedir `categoria` antes de `justificativa` faz o modelo decidir antes de analisar, e pedir JSON em texto livre sem JSON Schema (nem opção de abstenção como `"outros"`) abre espaço para chaves inventadas. Terceiro, instrução misturada com texto de fora: colar `mensagem_usuario` direto sem delimitadores facilita injeção de prompt. Para corrigir, coloque no topo as regras fixas, 3 exemplos *few-shot* e o JSON Schema com `justificativa` antes de `categoria`; deixe por último os dados variáveis e a entrada dentro de `<mensagem_cliente>...</mensagem_cliente>`.',
          },
        ],
        references: [
          {
            title: 'Brown et al. (2020) — Language Models are Few-Shot Learners',
            url: 'https://arxiv.org/abs/2005.14165',
            kind: 'paper',
          },
          {
            title: 'Wei et al. (2022) — Chain-of-Thought Prompting Elicits Reasoning in Large Language Models',
            url: 'https://arxiv.org/abs/2201.11903',
            kind: 'paper',
          },
          {
            title: 'Liu et al. (2023) — Lost in the Middle: How Language Models Use Long Contexts',
            url: 'https://arxiv.org/abs/2307.03172',
            kind: 'paper',
          },
          {
            title: 'Willard & Louf (2023) — Efficient Guided Generation for Large Language Models',
            url: 'https://arxiv.org/abs/2307.09702',
            kind: 'paper',
          },
        ],
      },

      // ======================================================================
      // AULA 13.2
      // ======================================================================
      {
        id: 'w13-l2',
        weekId: 13,
        number: '13.2',
        title: 'Construir e avaliar sistemas RAG',
        tagline:
          'Monte uma busca em documentos em português e separe erros de recuperação de respostas inventadas pelo modelo.',
        durationMin: 50,
        intuition: {
          hook: 'Um assistente ligado aos manuais da empresa informa ao cliente uma taxa de cancelamento errada. Antes de mexer no prompt ou trocar de modelo, você precisa descobrir onde o sistema falhou. Às vezes o buscador trouxe a página errada; outras vezes a página certa estava ali, mas o LLM ignorou o texto e inventou outro número.',
          analogyTitle: 'Prova com consulta ao livro',
          analogyBody:
            'Um sistema RAG funciona como uma prova com consulta ao livro. Se você abre na página errada, não adianta escrever bem: a resposta sai errada por falha de busca. Se você abre na página certa onde está escrito "prazo de 7 dias", mas escreve "15 dias" de cabeça, a busca funcionou e a falha foi de leitura. Avaliar RAG pede duas notas separadas, uma para achar a página e outra para respeitar o que está escrito nela.',
          keyTakeaways: [
            'Um sistema RAG tem duas etapas: preparar e indexar os trechos antes das perguntas, e buscar, citar ou se abster na hora da consulta.',
            'Recall@k verifica se os trechos certos entraram no topo k; MRR olha onde caiu o primeiro acerto; nDCG@k avalia toda a ordem com notas graduadas.',
            'Fidelidade mede quantas afirmações da resposta vêm de fato dos trechos recuperados, e precisa ser medida longe das notas de busca.',
            'Começar por um buscador lexical simples (TF-IDF ou BM25) medido num conjunto rotulado cria uma base sólida antes de adicionar bancos vetoriais e rerankers.',
          ],
        },
        sections: [
          {
            title: 'As duas etapas de um sistema RAG',
            body: `Na Semana 12 vimos como funcionam os algoritmos de busca híbrida (BM25, embeddings densos e RRF). Agora juntamos busca e geração num sistema completo de **RAG** (*Retrieval-Augmented Generation*, geração aumentada por recuperação, Lewis et al., 2020), que trabalha em duas etapas.

A primeira etapa roda antes de qualquer usuário fazer perguntas, na indexação offline. O código extrai texto limpo de PDFs, páginas ou bancos de dados e divide documentos longos em pedaços menores, processo chamado de **chunking**. Para não partir uma frase ou tabela ao meio, cada pedaço repete o final do anterior, em geral $10\\%$ a $20\\%$ do tamanho do trecho, o **overlap** (sobreposição). Cada trecho também recebe metadados como documento de origem, seção e data de vigência, e entra no índice de busca.

A segunda etapa acontece na hora da consulta online. O sistema normaliza a pergunta, busca os $k$ trechos mais parecidos e monta o prompt identificando cada um por um rótulo curto, como \`[D02]\`. O modelo recebe a ordem de citar esses identificadores e de se abster quando a resposta não aparecer nos trechos.

Escolher o tamanho dos trechos pede equilíbrio. Pedaços curtos demais perdem o contexto, como uma frase dizendo *"o limite é de 50 requisições"* sem informar de qual plano. Pedaços longos demais misturam assuntos, diluem a nota de similaridade e gastam tokens à toa. Na prática, vale começar com um buscador lexical simples, como **TF-IDF** (*Term Frequency–Inverse Document Frequency*, que dá peso maior a termos frequentes no trecho e raros no resto da base) ou BM25. Eles rodam em milissegundos, são fáceis de depurar e muitas vezes superam uma busca vetorial mal ajustada em textos cheios de siglas e códigos.`,
            callout: {
              type: 'tip',
              title: 'Metadados impedem misturar versões antigas',
              content:
                'Coloque o título e a seção no começo de cada trecho (como `[Política 2026 > Reembolso]`) e filtre documentos vencidos antes do ranking. Isso evita que uma regra revogada de 2023 apareça em primeiro lugar só por repetir palavras da pergunta.',
            },
          },
          {
            title: 'Medir a busca com Recall@k, MRR e nDCG@k',
            body: `Antes de ajustar o prompt do gerador, monte um conjunto de avaliação com perguntas reais e os documentos certos marcados para cada uma. Sempre que possível, use notas graduadas: $0$ para irrelevante, $1$ para contexto parcial e $2$ para a resposta completa. Com esse gabarito em mãos, três métricas clássicas de Recuperação de Informação (Manning, Raghavan & Schütze, 2008) mostram onde o buscador acerta ou derrapa.

O **Recall@k** (revocação no topo $k$) mede a fração dos documentos relevantes que conseguiu entrar nos $k$ resultados retornados. Ele verifica o requisito mais básico do RAG, que é fazer a evidência chegar à janela de contexto do LLM.

Já o **MRR** (*Mean Reciprocal Rank*, média do posto recíproco) olha para o topo da lista. Em cada consulta, você anota a posição $r_q$ (começando em $1$) do primeiro documento relevante e calcula $1/r_q$, ou $0$ se nenhum apareceu no corte $k$; depois tira a média entre as consultas. Quanto mais cedo surgir o primeiro acerto, maior a nota.

Para avaliar a lista inteira levando em conta notas graduadas, entra o **nDCG@k** (*Normalized Discounted Cumulative Gain*, Järvelin & Kekäläinen, 2002). Um trecho de nota $2$ na posição $1$ vale bem mais do que na posição $4$, porque cada posição sofre o desconto logarítmico $1 / \\log_2(i + 1)$. Dividir o DCG pelo IDCG (o DCG da melhor ordem possível) coloca a nota entre $[0, 1]$.

Neste módulo usamos o ganho exponencial $2^{\\text{rel}_i} - 1$, muito comum em motores de busca porque separa melhor respostas completas de menções parciais. Ao comparar ferramentas, confira a fórmula: a função \`ndcg_score\` do scikit-learn usa ganho linear ($\\text{rel}_i$).`,
            callout: {
              type: 'warning',
              title: 'Registre qual versão do nDCG você calculou',
              content:
                'Existem duas formas válidas de calcular o DCG: ganho linear ($\\text{rel}_i$) e ganho exponencial ($2^{\\text{rel}_i} - 1$). Quando há notas maiores que 1, elas devolvem números diferentes. Anote qual fórmula o script usa para não comparar resultados incompatíveis.',
            },
          },
          {
            title: 'Medir a resposta com fidelidade e abstenção',
            body: `Mesmo quando o buscador acerta tudo e alcança $\\text{Recall}@k = 1{,}0$, o modelo de linguagem ainda pode errar na hora de redigir a resposta. Para medir essa segunda etapa, acompanhamos a **fidelidade** (*faithfulness* ou *groundedness*): a parcela das afirmações factuais da resposta que realmente se apoia nos trechos recuperados. Ferramentas como o RAGAS (Es et al., 2023) quebram a resposta em afirmações menores $c_1, \\dots, c_m$ e contam quantas decorrem do contexto fornecido:

$$\\text{Fidelidade} = \\frac{\\text{número de afirmações sustentadas pelo contexto}}{\\text{número total de afirmações da resposta}}$$

Repare que fidelidade não é a mesma coisa que verdade geral. Se o modelo puxar da própria memória de pré-treino um fato verdadeiro que não estava nos trechos recuperados, a resposta continua infiel ao contexto. Em áreas reguladas, como atendimento jurídico, médico ou financeiro, esse hábito é arriscado porque o sistema precisa responder só com base na fonte auditável.

Você não precisa depender só de outro LLM para avaliar a geração. Checagens rápidas em código já pegam muitos erros: conferir se toda citação \`[doc_id]\` corresponde a um trecho que entrou no prompt, checar se números e códigos da resposta aparecem nos trechos, e medir a taxa de abstenção correta em perguntas feitas de propósito sem resposta na base.`,
            callout: {
              type: 'fun',
              title: 'Onde olhar primeiro quando o RAG erra',
              content:
                'Se o Recall@k está baixo, reescrever o prompt não vai resolver: ajuste o fatiamento, os sinônimos, a busca híbrida ou os metadados. Se o Recall@k está alto e a fidelidade está baixa, trocar de banco vetorial não ajuda: reforce citações, tire trechos ruidosos e cheque as afirmações.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Recall@k, MRR e nDCG@k com ganho exponencial',
          formulaLatex:
            '\\text{Recall}@k = \\frac{|R_q \\cap \\hat{D}_{1:k}|}{|R_q|}, \\quad \\text{MRR} = \\frac{1}{|Q|}\\sum_{q \\in Q}\\frac{1}{r_q}, \\quad \\text{nDCG}@k = \\frac{\\text{DCG}@k}{\\text{IDCG}@k}, \\quad \\text{DCG}@k = \\sum_{i=1}^{k}\\frac{2^{\\text{rel}_i} - 1}{\\log_2(i + 1)}',
          explanation:
            'As três métricas olham aspectos diferentes do buscador: se os documentos certos entraram no corte (Recall@k), quão cedo apareceu o primeiro acerto (MRR) e se os melhores trechos ficaram no topo com penalização logarítmica para posições baixas (nDCG@k).',
          symbolGlossary: [
            {
              symbol: 'R_q',
              meaning: 'Conjunto de documentos com nota de relevância positiva ($\\text{rel} > 0$) para a consulta $q$',
              intuition: 'É o gabarito dos trechos que a busca deveria encontrar.',
            },
            {
              symbol: '\\hat{D}_{1:k}',
              meaning: 'Lista dos $k$ primeiros documentos distintos trazidos pelo buscador',
              intuition: 'São os trechos que de fato entram no prompt enviado ao LLM.',
            },
            {
              symbol: 'r_q',
              meaning: 'Posição (começando em $1$) do primeiro documento relevante em $\\hat{D}_{1:k}$; se não houver nenhum, $1/r_q = 0$',
              intuition: 'Primeiro lugar vale $1{,}0$; segundo vale $0{,}5$; quinto cai para $0{,}2$.',
            },
            {
              symbol: '\\text{rel}_i',
              meaning: 'Nota graduada de relevância do documento na posição $i$, por exemplo $0$, $1$ ou $2$',
              intuition: 'Separa uma menção passageira ($1$) do trecho que responde tudo ($2$).',
            },
            {
              symbol: '\\text{IDCG}@k',
              meaning: 'Maior DCG@k possível para aquela consulta, obtido ordenando os documentos da maior nota para a menor',
              intuition: 'Coloca a pontuação final entre $[0, 1]$, mesmo quando consultas diferentes têm quantidades diferentes de relevantes.',
            },
          ],
          workedExample: {
            title: 'Recall@3, MRR e nDCG@3 passo a passo',
            steps: [
              'Para uma consulta $q$, o gabarito graduado tem `D1: 2` (resposta completa), `D2: 1` (contexto parcial), `D3: 0` e `D4: 0`. Portanto, $|R_q| = 2$ (`D1` e `D2`).',
              'Suponha que a busca devolva no corte $k = 3$ a ordem `["D3", "D2", "D1"]`, com notas de relevância $[0, 1, 2]$.',
              'No Recall@3, tanto `D2` quanto `D1` entraram nos $3$ primeiros, dando $\\text{Recall}@3 = \\frac{2}{2} = 1{,}0000$. Já em $k = 2$, só `D2` entrou, resultando em $\\text{Recall}@2 = \\frac{1}{2} = 0{,}5000$.',
              'Para o posto recíproco (RR@3), o primeiro relevante (`D2`) caiu na posição $r_q = 2$, então $\\text{RR}@3 = \\frac{1}{2} = 0{,}5000$.',
              'No DCG@3 para $[0, 1, 2]$, somamos cada posição: em $1$, $\\frac{2^0 - 1}{\\log_2 2} = 0$; em $2$, $\\frac{2^1 - 1}{\\log_2 3} = \\frac{1}{1{,}5850} \\approx 0{,}6309$; em $3$, $\\frac{2^2 - 1}{\\log_2 4} = \\frac{3}{2} = 1{,}5000$. Total: $\\text{DCG}@3 \\approx 2{,}1309$.',
              'No IDCG@3 (ordem ideal $[2, 1, 0]$): posição $1$ dá $\\frac{2^2 - 1}{\\log_2 2} = 3{,}0000$, posição $2$ dá $\\frac{2^1 - 1}{\\log_2 3} \\approx 0{,}6309$ e posição $3$ dá $0$. Total: $\\text{IDCG}@3 \\approx 3{,}6309$.',
              'Dividindo os dois, obtemos nDCG@3 igual a $\\frac{2{,}1309}{3{,}6309} \\approx 0{,}5869$. Se depois o modelo escrever $4$ afirmações e só $3$ estiverem apoiadas em `D1` ou `D2`, a fidelidade fica $\\frac{3}{4} = 0{,}75$.',
            ],
            conclusion:
              'O Recall@3 marcou $1{,}00$, mas o MRR ($0{,}50$) e o nDCG@3 ($0{,}5869$) entregam o problema: o documento irrelevante `D3` tomou o primeiro lugar e empurrou a melhor resposta `D1` para terceiro.',
          },
        },
        codeExample: {
          title: 'Mini-RAG em português com métricas e fidelidade',
          language: 'python',
          description:
            'O script indexa políticas técnicas em português com o `TfidfVectorizer` do scikit-learn, calcula Recall@3, MRR@3 e nDCG@3 em perguntas rotuladas e testa uma resposta extrativa com abstenção e checagem de fidelidade.',
          code: `import math
import re
import unicodedata
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer


def normalize_pt(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text.lower())
    no_accents = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9\\s]", " ", no_accents)


corpus = [
    {"id": "D01", "text": "Politica de reembolso: pedidos cancelados em ate 7 dias recebem estorno integral de 100 por cento em 5 dias uteis."},
    {"id": "D02", "text": "Reembolso parcial: cancelamentos entre 8 e 30 dias retem taxa administrativa de 15 por cento sobre o valor pago."},
    {"id": "D03", "text": "Backup automatico: bancos gerenciados fazem copia diaria as 03h00 com retencao padrao de 14 dias."},
    {"id": "D04", "text": "Autenticacao 2FA: contas administrativas exigem segundo fator via aplicativo TOTP ou chave fisica FIDO2."},
    {"id": "D05", "text": "Limite de API: o plano Basico permite 60 requisicoes por minuto e o plano Pro libera 600 requisicoes por minuto."},
    {"id": "D06", "text": "SLA de disponibilidade: garantimos 99.9 por cento de disponibilidade mensal no plano Pro com credito automatico."},
    {"id": "D07", "text": "Retencao de logs: registros de auditoria ficam armazenados por 90 dias no painel de seguranca."},
    {"id": "D08", "text": "Suporte tecnico: atendimento 24 horas disponivel apenas para contratos Enterprise com tempo de resposta de 1 hora."},
]

STOP_WORDS_PT = [
    "a", "ao", "aos", "as", "com", "como", "da", "das", "de", "do", "dos",
    "e", "em", "na", "nas", "no", "nos", "o", "os", "ou", "para", "por",
    "qual", "quais", "quantas", "quantos", "que", "se", "sobre", "um", "uma",
]

vectorizer = TfidfVectorizer(
    preprocessor=normalize_pt,
    stop_words=STOP_WORDS_PT,
    ngram_range=(1, 2),
)
doc_matrix = vectorizer.fit_transform([d["text"] for d in corpus])
doc_ids = [d["id"] for d in corpus]
doc_map = {d["id"]: d["text"] for d in corpus}


def retrieve(query: str, k: int = 3) -> list[tuple[str, float]]:
    q_vec = vectorizer.transform([query])
    scores = (doc_matrix @ q_vec.T).toarray().ravel()
    ranked = sorted(zip(doc_ids, scores), key=lambda x: (-float(x[1]), x[0]))
    return [(doc_id, float(score)) for doc_id, score in ranked[:k]]


def recall_at_k(retrieved: list[str], grades: dict[str, int], k: int) -> float:
    rel = {d for d, g in grades.items() if g > 0}
    if not rel or k <= 0:
        return 0.0
    hits = len(rel.intersection(dict.fromkeys(retrieved[:k])))
    return hits / len(rel)


def rr_at_k(retrieved: list[str], grades: dict[str, int], k: int) -> float:
    for pos, d in enumerate(retrieved[:k], start=1):
        if grades.get(d, 0) > 0:
            return 1.0 / pos
    return 0.0


def ndcg_at_k(retrieved: list[str], grades: dict[str, int], k: int) -> float:
    if k <= 0:
        return 0.0
    unique_top = list(dict.fromkeys(retrieved))[:k]
    dcg = sum((2 ** grades.get(d, 0) - 1) / math.log2(i + 1) for i, d in enumerate(unique_top, start=1))
    ideal_grades = sorted((g for g in grades.values() if g > 0), reverse=True)[:k]
    idcg = sum((2 ** g - 1) / math.log2(i + 1) for i, g in enumerate(ideal_grades, start=1))
    return 0.0 if idcg == 0.0 else dcg / idcg


eval_queries = [
    {"q": "Qual o prazo de estorno integral no reembolso de cancelamento?", "grades": {"D01": 2, "D02": 1}},
    {"q": "Quantas requisicoes por minuto o plano Pro aceita na API?", "grades": {"D05": 2, "D06": 1}},
    {"q": "Como funciona o segundo fator 2FA para contas administrativas?", "grades": {"D04": 2}},
    {"q": "Por quantos dias ficam guardados os logs de auditoria e backups?", "grades": {"D07": 2, "D03": 2}},
]

recalls, mrrs, ndcgs = [], [], []
for item in eval_queries:
    top3 = retrieve(item["q"], k=3)
    ids = [d for d, _ in top3]
    r = recall_at_k(ids, item["grades"], 3)
    rr = rr_at_k(ids, item["grades"], 3)
    nd = ndcg_at_k(ids, item["grades"], 3)
    recalls.append(r)
    mrrs.append(rr)
    ndcgs.append(nd)
    print(f"Top-3 {ids} | Recall@3={r:.2f} | RR@3={rr:.2f} | nDCG@3={nd:.4f}")

print(f"Media -> Recall@3={np.mean(recalls):.4f} | MRR@3={np.mean(mrrs):.4f} | nDCG@3={np.mean(ndcgs):.4f}")


# Geracao extrativa com abstencao + verificacao deterministica de fidelidade
def grounded_answer(query: str, min_score: float = 0.12) -> tuple[str, list[str]]:
    top = retrieve(query, k=2)
    if not top or top[0][1] < min_score:
        return "Nao encontrei evidencia suficiente nos documentos disponiveis.", []
    best_id = top[0][0]
    return f"Segundo [{best_id}]: {doc_map[best_id]}", [d for d, _ in top]


def check_numeric_faithfulness(claims: list[str], context_ids: list[str]) -> float:
    context_text = normalize_pt(" ".join(doc_map[d] for d in context_ids))
    context_nums = set(re.findall(r"\\d+(?:\\.\\d+)?", context_text))
    supported = 0
    for claim in claims:
        c_norm = normalize_pt(claim)
        c_nums = set(re.findall(r"\\d+(?:\\.\\d+)?", c_norm))
        tokens_c = {w for w in c_norm.split() if len(w) >= 4}
        overlap = sum(1 for w in tokens_c if w in context_text) / max(len(tokens_c), 1)
        if c_nums.issubset(context_nums) and overlap >= 0.6:
            supported += 1
    return supported / len(claims) if claims else 1.0


ans_ok, ctx_ok = grounded_answer("Qual o limite de API no plano Pro?")
ans_none, _ = grounded_answer("Qual o endereco fisico da sede em Curitiba?")
print("Resposta encontrada:", ans_ok)
print("Abstencao esperada :", ans_none)

claims_demo = [
    "O plano Pro libera 600 requisicoes por minuto na API.",
    "O plano Basico permite 60 requisicoes por minuto.",
    "O plano Pro tambem inclui 500 GB de disco gratis.",
]
faith = check_numeric_faithfulness(claims_demo, ctx_ok)
print(f"Fidelidade estimada das 3 afirmacoes (2 suportadas, 1 inventada): {faith:.4f}")`,
          expectedOutput: `Top-3 ['D01', 'D02', 'D03'] | Recall@3=1.00 | RR@3=1.00 | nDCG@3=1.0000
Top-3 ['D05', 'D06', 'D01'] | Recall@3=1.00 | RR@3=1.00 | nDCG@3=1.0000
Top-3 ['D04', 'D01', 'D02'] | Recall@3=1.00 | RR@3=1.00 | nDCG@3=1.0000
Top-3 ['D07', 'D01', 'D03'] | Recall@3=1.00 | RR@3=1.00 | nDCG@3=0.9197
Media -> Recall@3=1.0000 | MRR@3=1.0000 | nDCG@3=0.9799
Resposta encontrada: Segundo [D05]: Limite de API: o plano Basico permite 60 requisicoes por minuto e o plano Pro libera 600 requisicoes por minuto.
Abstencao esperada : Nao encontrei evidencia suficiente nos documentos disponiveis.
Fidelidade estimada das 3 afirmacoes (2 suportadas, 1 inventada): 0.6667`,
        },
        commonPitfalls: [
          {
            myth: 'Ler algumas respostas do RAG e ver que estão bem escritas basta para aprovar o sistema.',
            reality:
              'Texto bem escrito esconde tanto buscas ruins quanto números inventados. Sem medir recuperação (Recall@k, MRR, nDCG) e fidelidade em separado, você não descobre qual etapa precisa de ajuste.',
          },
          {
            myth: 'Subir o corte k de 3 para 30 sempre melhora o RAG porque o Recall@k aumenta.',
            reality:
              'Jogar 30 trechos no prompt enche a janela de texto parecido de outros produtos ou datas, encarece a chamada e costuma derrubar a fidelidade da resposta.',
          },
          {
            myth: 'Se uma frase gerada pelo RAG é verdadeira no mundo real, ela conta como fiel.',
            reality:
              'Fidelidade mede só se a frase está apoiada nos trechos recuperados. Responder de memória sem base no contexto quebra a rastreabilidade e pode trazer regras antigas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Numa busca com $k = 3$, o buscador consegue $\\text{Recall}@3 = 1{,}0$, mas $\\text{MRR} = 0{,}33$ e $\\text{nDCG}@3 = 0{,}50$. O que esses números contam?',
            options: [
              'O buscador não achou nenhum documento relevante entre os três primeiros resultados devolvidos na consulta.',
              'O trecho relevante entrou no topo 3, mas caiu na 3ª posição atrás de dois documentos irrelevantes.',
              'O gerador inventou dados que contrariam o contexto recuperado e derrubou o valor do nDCG do ranking.',
              'A base de avaliação não usa notas graduadas de relevância, o que força o MRR a valer sempre um terço.',
            ],
            correctIndex: 1,
            explanation:
              'Recall@3 de $1{,}0$ mostra que o documento certo entrou nos três primeiros. O MRR de $1/3 \\approx 0{,}33$ e o nDCG@3 menor mostram que ele ficou em 3º lugar, atrás de dois itens irrelevantes.',
          },
          {
            question:
              'Que informação o nDCG@k traz que o Recall@k sozinho não mostra?',
            options: [
              'O nDCG@k mede só o tempo em milissegundos que o banco vetorial leva para devolver uma consulta.',
              'O Recall@k só funciona quando existe um único documento relevante por consulta na base inteira.',
              'O nDCG@k conta quantas palavras da resposta final coincidem com o texto do prompt de sistema.',
              'O nDCG@k aceita notas graduadas e desconta trechos muito relevantes que caem lá para baixo.',
            ],
            correctIndex: 3,
            explanation:
              'O Recall@k trata todo documento relevante igual e não liga para a ordem dentro dos $k$ escolhidos. O nDCG@k junta notas graduadas com desconto logarítmico por posição.',
          },
          {
            question:
              'Um RAG interno tem Recall@5 de 0,95, mas 25% das respostas trazem números que não existem nos trechos recuperados. Onde está o problema?',
            options: [
              'A busca vai bem; a falha está na fidelidade da geração, pedindo citação, abstenção e checagem.',
              'O índice TF-IDF não encontra os documentos certos e precisa ser trocado por embeddings novos.',
              'O corte k está baixo demais e precisa subir para k = 50 para impedir o modelo de inventar valores.',
              'O cálculo do Recall@5 usou logaritmo na base 10 em vez de base 2 e distorceu os números finais.',
            ],
            correctIndex: 0,
            explanation:
              'Com Recall@5 em 0,95, os trechos certos quase sempre chegam ao prompt. O erro acontece na geração (baixa fidelidade), não na busca.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule Recall@3, RR@3 e nDCG@3 (com ganho exponencial $2^{\\text{rel}} - 1$) para duas consultas e tire a média. Consulta A: gabarito `D1: 2, D2: 1`; busca retornou `["D1", "D4", "D2"]`. Consulta B: gabarito `D3: 2`; busca retornou `["D1", "D2", "D4"]`.',
            hint: 'Use $\\log_2(2) = 1$, $\\log_2(3) \\approx 1{,}5850$ e $\\log_2(4) = 2$. Quando nenhum relevante entra no corte, Recall, RR e nDCG valem $0$.',
            solution:
              'Na Consulta A (notas retornadas $[2, 0, 1]$), temos $\\text{Recall}@3 = 2/2 = 1{,}0000$ e primeiro acerto na posição $1$, dando $\\text{RR}@3 = 1/1 = 1{,}0000$. O ganho fica $\\text{DCG}@3 = \\frac{3}{1} + 0 + \\frac{1}{2} = 3{,}5000$. Na ordem ideal $[2, 1, 0]$, $\\text{IDCG}@3 = \\frac{3}{1} + \\frac{1}{1{,}5850} \\approx 3{,}6309$, o que dá $\\text{nDCG}@3 = 3{,}5000 / 3{,}6309 \\approx 0{,}9639$. Na Consulta B (notas $[0, 0, 0]$), nenhum relevante apareceu: $\\text{Recall}@3 = 0$, $\\text{RR}@3 = 0$ e $\\text{nDCG}@3 = 0$. Tirando a média das duas consultas: $\\text{Recall}@3 = 0{,}5000$, $\\text{MRR}@3 = 0{,}5000$ e $\\text{nDCG}@3 \\approx 0{,}4820$.',
          },
          {
            prompt:
              'Você monta um RAG sobre políticas internas que mudam todo semestre. Nos testes, perguntas sobre a regra atual de férias às vezes trazem o documento de 2022 no topo. Cite duas correções na etapa de indexação e uma métrica para confirmar que o problema acabou.',
            hint: 'Pense em campos de metadados para filtrar documentos vencidos, atualização do índice e avaliação separada do ranking.',
            solution:
              'Na indexação, primeiro salve metadados como `ano_vigencia` e `status` (`ativo` ou `arquivado`) e filtre fora os arquivados antes de ranquear. Segundo, coloque o título e o ano de vigência no cabeçalho de cada trecho e remova ou reindexe regras revogadas sempre que sair versão nova. Para acompanhar se resolveu, monte um grupo de perguntas sensíveis a versão e acompanhe o nDCG@3 (dando nota $2$ só para a política vigente e $0$ para a revogada), conferindo também a fidelidade das datas citadas.',
          },
        ],
        references: [
          {
            title: 'Lewis et al. (2020) — Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
            url: 'https://arxiv.org/abs/2005.11401',
            kind: 'paper',
          },
          {
            title: 'Manning, Raghavan & Schütze (2008) — Introduction to Information Retrieval',
            url: 'https://nlp.stanford.edu/IR-book/',
            kind: 'livro',
          },
          {
            title: 'Es et al. (2023) — RAGAS: Automated Evaluation of Retrieval Augmented Generation',
            url: 'https://arxiv.org/abs/2309.15217',
            kind: 'paper',
          },
          {
            title: 'Scikit-learn — Documentação oficial do TfidfVectorizer',
            url: 'https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.TfidfVectorizer.html',
            kind: 'docs',
          },
        ],
      },

      // ======================================================================
      // AULA 13.3
      // ======================================================================
      {
        id: 'w13-l3',
        weekId: 13,
        number: '13.3',
        title: 'Agentes com registro, memória e permissões',
        tagline:
          'Construa laços de agentes auditáveis, avalie a trajetória de passos e conecte ferramentas externas com segurança via MCP.',
        durationMin: 55,
        intuition: {
          hook: 'Na tela do usuário, o agente entregou o valor certo do reembolso. Só olhando o histórico técnico depois você descobre que ele chamou nove ferramentas onde duas bastavam e ainda tentou mandar um e-mail externo sem autorização. Colocar um LLM dentro de um laço com ferramentas exige controle fora do modelo: limites rígidos, registro de cada passo e regras claras de permissão.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Um laço de agente seguro junta limite de passos (`max_steps`), memória controlada, tratamento de erros de ferramentas e registro estruturado (`trace`).',
            'Avaliar um agente pede inspecionar a trajetória inteira, medindo escolha de ferramentas, eficiência de passos e tentativas de violar regras.',
            'Na revisão 2026-07-28, o MCP passou a ser sem estado sobre JSON-RPC 2.0, com transportes `stdio` e Streamable HTTP, descoberta em `server/discover`, `elicitation` e OAuth 2.1.',
            'Descrições e anotações enviadas por servidores MCP são dados de fora; permissões reais precisam ser cobradas no código do Host, nunca só no prompt.',
          ],
        },
        sections: [
          {
            title: 'O laço de controle com memória e registro',
            body: `No padrão **ReAct** (*Reasoning and Acting*, Yao et al., 2022), o agente repete um ciclo simples: decide a próxima ação, chama uma ferramenta externa e lê o resultado até escrever a resposta final. Para rodar esse ciclo sem surpresas em produção, o código em volta do LLM precisa segurar quatro pontas.

Todo laço precisa de condições rígidas de parada: teto de passos (\`max_steps\`), limite de chamadas por ferramenta e tempo máximo (*timeout*). Sem essa trava, um modelo insistindo num argumento inválido entra em laço infinito e gasta créditos até falhar.

A memória também pede limite. A memória de curto prazo guarda o que o agente observou na tarefa atual; sem compactação ou janela deslizante, o histórico engorda a cada turno e faz o custo de tokens disparar. Quando existe memória de longo prazo, com preferências ou fatos de sessões anteriores, ela deve ser buscada sob demanda, nunca colada inteira no prompt.

Erros de ferramentas precisam ficar isolados. Se uma função levantar exceção ou receber argumentos fora do esquema, o laço captura a falha e devolve uma mensagem estruturada ao modelo para tentar corrigir, sem derrubar o processo.

Por fim, grave um **trace** (registro estruturado) de cada execução. Essa lista ordenada guarda o número do passo, a decisão do modelo, a ferramenta acionada, os argumentos, a decisão de permissão (\`ok\` ou \`denied\`) e o retorno observado.

Antes de montar um laço autônomo, lembre do conselho do guia *Building Effective Agents* (Anthropic): só dê autonomia ao modelo quando não for possível saber de antemão quantos passos ou qual ordem serão necessários. Se o fluxo é fixo, um roteiro determinístico com chamadas pontuais de LLM sai mais rápido, barato e previsível.`,
            callout: {
              type: 'tip',
              title: 'Teste o laço antes com um modelo simulado',
              content:
                'Trocar o LLM por uma função determinística simples nos testes permite checar todos os caminhos do laço (sucesso, recuperação de erro, estouro de `max_steps` e bloqueio de permissão) em milissegundos e sem gastar créditos da API.',
            },
          },
          {
            title: 'Avaliar o caminho completo do agente',
            body: `Num sistema simples de perguntas e respostas, conferir o texto final contra o gabarito resolve boa parte da avaliação. Em agentes, o caminho percorrido pesa tanto quanto a resposta final. Um agente que apaga um registro de teste sem querer, chama uma API paga cinco vezes seguidas e no fim acerta o número ainda falhou em engenharia.

A **avaliação de trajetória** lê o *trace* inteiro e mede quatro aspectos. A taxa de conclusão (*task completion*) verifica se o agente deixou o ambiente no estado esperado, sem se contentar com ele escrever "concluído". Precisão e revocação de ferramentas conferem se ele acionou as funções necessárias com argumentos válidos e evitou chamadas irrelevantes.

A eficiência de passos calcula a razão $S^* / S$ entre o mínimo de passos $S^*$ de uma trajetória de referência e os passos $S$ gastos de verdade. Já a taxa de violação de política conta quantas vezes o agente tentou agir fora do escopo, passar de limites ou usar parâmetros proibidos. Essa contagem fica separada da nota de acerto final para que respostas corretas não escondam comportamentos inseguros.`,
            callout: {
              type: 'warning',
              title: 'Observações grandes fazem o custo disparar',
              content:
                'Se cada ferramenta devolve um JSON de 2.000 tokens e o agente faz 8 passos sem resumir resultados antigos, os mesmos dados voltam ao prompt em todos os turnos seguintes. O volume de tokens lidos cresce de forma quadrática com o número de passos.',
            },
          },
          {
            title: 'Como funciona o MCP na revisão 2026-07-28',
            body: `Para evitar escrever um conector diferente para cada API ou banco de dados, o **Model Context Protocol (MCP)** padroniza como aplicações de IA descobrem e chamam capacidades externas (\`Tools\`, \`Resources\` e \`Prompts\`) usando mensagens JSON-RPC 2.0. A arquitetura separa três papéis: o **Host** (o aplicativo que conversa com o usuário, cobra as regras de segurança e coordena tudo), o **Client** (um conector dedicado 1-para-1 que o Host cria para cada servidor) e o **Server** (o processo local ou serviço remoto que oferece as ferramentas).

O protocolo define dois transportes oficiais. O \`stdio\` atende servidores locais que rodam como subprocesso usando entrada e saída padrão. Para servidores remotos, usa-se **Streamable HTTP**, um único endpoint HTTP \`POST\` que devolve um JSON único ou um fluxo curto via SSE (*Server-Sent Events*, resposta HTTP enviada em pedaços) por requisição; o transporte antigo \`HTTP+SSE\` ficou obsoleto.

Na revisão \`2026-07-28\` da especificação oficial, o MCP passou a ser sem estado (*stateless*). Saíram as sessões de protocolo (\`Mcp-Session-Id\`) e o handshake obrigatório de inicialização. Cada requisição é autocontida e leva versão e capacidades dentro de \`_meta\`. Todo servidor precisa implementar o método \`server/discover\` (já o cliente só chama esse método se precisar), e os cabeçalhos HTTP \`Mcp-Method\` e \`Mcp-Name\` ajudam gateways a rotear as chamadas.

Veja abaixo o formato de uma chamada \`tools/call\` enviada pelo cliente e a resposta correspondente do servidor na revisão \`2026-07-28\`:

\`\`\`json
// Requisicao do Cliente MCP (JSON-RPC 2.0 sobre Streamable HTTP / stdio)
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "buscar_pedido",
    "arguments": { "pedido_id": "P-102" },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": { "name": "axion-host", "version": "1.0.0" },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
\`\`\`

\`\`\`json
// Resposta do Servidor MCP (revisao 2026-07-28)
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "complete",
    "content": [{ "type": "text", "text": "Pedido P-102: valor R$ 250,00, status cancelado." }],
    "isError": false
  }
}
\`\`\``,
            callout: {
              type: 'math',
              title: 'Por que tirar sessões facilita escalar na nuvem',
              content:
                'Sem uma sessão presa na memória de um único processo (`Mcp-Session-Id`), um balanceador de carga comum pode mandar cada chamada `tools/call` para qualquer réplica do servidor remoto, simplificando tolerância a falhas e escalonamento horizontal.',
            },
          },
          {
            title: 'Permissões, elicitation e defesa no MCP',
            body: `Ligar um agente a servidores externos amplia os riscos de segurança. Juntando a especificação MCP \`2026-07-28\` com boas práticas de agentes, quatro proteções precisam entrar no projeto desde o começo.

Trate as descrições das ferramentas como dado não confiável. O LLM lê diretamente os campos \`description\` e \`inputSchema\` dentro do contexto. Um servidor malicioso ou invadido pode alterar essa descrição depois da aprovação inicial (*rug pull*, um tipo de *tool poisoning* em que instruções escondidas na descrição desviam o agente). A própria especificação avisa que descrições e anotações vindas do servidor, como "somente leitura", não garantem segurança. Como boa prática, fixe (*pin*) e confira o hash das definições aprovadas no cliente.

No fluxo de **elicitation**, em que o servidor pede um dado extra ou confirmação ao usuário no meio de uma operação, existe uma linha dura para segredos. O modo formulário serve só para entradas comuns; a especificação proíbe pedir senhas, chaves de API ou credenciais por formulário. Qualquer dado sensível exige o modo URL, abrindo uma autenticação externa com consentimento explícito.

Em servidores HTTP remotos, a autorização segue o modelo de servidores de recursos OAuth 2.1, com tokens vinculados ao servidor alvo (padrões RFC 9728 e RFC 8707) e validação obrigatória do cabeçalho \`Origin\` contra ataques de *DNS rebinding* (quando um site malicioso faz o navegador acessar um servidor local).

Fora do modelo, aplique menor privilégio em código. Classifique ferramentas por impacto (leitura, escrita local e ação externa irreversível), valide argumentos com lista de permissão (*allowlist*) determinística e peça aprovação humana antes de ações externas críticas.`,
            callout: {
              type: 'warning',
              title: 'Prompt de sistema não é barreira de segurança',
              content:
                'Escrever no prompt "não envie e-mails para fora da empresa" só orienta o comportamento do modelo; não impede a ação. A permissão de verdade precisa ser conferida no código do Host antes de rodar a ferramenta.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Confiabilidade, crescimento de tokens e passos',
          formulaLatex:
            'P_{\\text{sucesso}}(S) = \\prod_{t=1}^{S} p_t, \\qquad T_{\\text{total}}(S) = S \\cdot T_0 + \\Delta \\cdot \\frac{S(S - 1)}{2}, \\qquad E_{\\text{traj}} = \\frac{S^*}{S}',
          explanation:
            'Num agente que encadeia $S$ passos, a chance de terminar sem erro cai rápido com $S$ se não houver checagens e autocorreção. Ao mesmo tempo, somar $\\Delta$ tokens ao histórico a cada passo sem resumir faz o total de tokens lidos crescer de forma quadrática em $S$. A eficiência $E_{\\text{traj}}$ compara a execução real com o mínimo de passos $S^*$.',
          symbolGlossary: [
            {
              symbol: 'S',
              meaning: 'Total de passos que o agente executou para concluir a tarefa',
              intuition: 'Cada passo representa uma chamada ao modelo seguida de ferramenta ou resposta final.',
            },
            {
              symbol: 'p_t',
              meaning: 'Probabilidade de o passo $t$ terminar sem erro irrecuperável',
              intuition: 'Mesmo com $p_t = 0{,}95$, encadear muitos passos derruba a chance de fechar tudo certo.',
            },
            {
              symbol: 'T_0',
              meaning: 'Quantidade inicial de tokens no passo $1$ (regras, ferramentas e pedido)',
              intuition: 'Entra em todos os $S$ passos e deve aproveitar o cache de prefixo.',
            },
            {
              symbol: '\\Delta',
              meaning: 'Média de tokens novos adicionados ao histórico a cada passo (decisão e saída da ferramenta)',
              intuition: 'Aparece uma vez no passo $2$, duas no passo $3$ e assim por diante, criando o termo quadrático.',
            },
            {
              symbol: 'S^*',
              meaning: 'Menor número de passos necessário numa trajetória de referência',
              intuition: 'Quanto mais perto de $1{,}0$ fica $E_{\\text{traj}} = S^*/S$, menos voltas desnecessárias o agente deu.',
            },
          ],
          workedExample: {
            title: 'Confiabilidade e gasto de um agente em 6 passos',
            steps: [
              'Suponha um agente que começa com $T_0 = 2{.}000$ tokens, adiciona $\\Delta = 400$ tokens a cada turno, acerta cada passo com probabilidade $p = 0{,}95$ e gasta $S = 6$ passos numa tarefa que pedia só $S^* = 3$ passos.',
              'Sem autocorreção, a confiabilidade composta fica $P_{\\text{sucesso}}(6) = 0{,}95^6 \\approx 0{,}7351$ ($73{,}5\\%$). Se o fluxo dobrasse para $S = 12$ passos sem verificadores no caminho, cairia para $0{,}95^{12} \\approx 0{,}5404$ ($54{,}0\\%$).',
              'Sem compactar o histórico, os tokens de entrada lidos em cada turno sobem assim: passo 1 $= 2{.}000$, passo 2 $= 2{.}400$, passo 3 $= 2{.}800$, passo 4 $= 3{.}200$, passo 5 $= 3{.}600$ e passo 6 $= 4{.}000$.',
              'Pela fórmula fechada, o acumulado dá $T_{\\text{total}}(6) = 6 \\times 2{.}000 + 400 \\times \\frac{6 \\times 5}{2} = 12{.}000 + 400 \\times 15 = 12{.}000 + 6{.}000 = 18{.}000$ tokens lidos.',
              'Já a eficiência da trajetória é $E_{\\text{traj}} = \\frac{S^*}{S} = \\frac{3}{6} = 0{,}50$ ($50\\%$), indicando que metade dos passos foi desperdício, como chamadas repetidas ou bloqueadas.',
            ],
            conclusion:
              'Enxugar o retorno das ferramentas ($\\Delta$), travar o máximo de passos ($S$) e pôr checagens em código dentro do laço evita que custo e taxa de erro fujam do controle.',
          },
        },
        codeExample: {
          title: 'Laço de agente com registro, memória e permissões',
          language: 'python',
          description:
            'O script roda um laço de agente em Python puro com ferramentas sobre uma base em memória, modelo determinístico simulado, janela curta de memória, bloqueio de ações externas sem aprovação, limite `max_steps` e avaliação da trajetória.',
          code: `from typing import Any, Callable


# Base em memoria manipulada por ferramentas reais em Python
ORDERS_DB = {
    "P-102": {"cliente": "Marina", "valor": 250.0, "status": "cancelado"},
    "P-205": {"cliente": "Carlos", "valor": 120.0, "status": "entregue"},
}
SENT_EMAILS: list[dict[str, str]] = []


def buscar_pedido(pedido_id: str) -> dict[str, Any]:
    if pedido_id not in ORDERS_DB:
        raise KeyError(f"Pedido {pedido_id} nao encontrado")
    return dict(ORDERS_DB[pedido_id])


def calcular_reembolso(valor: float, percentual: float) -> float:
    if not (0.0 <= percentual <= 100.0):
        raise ValueError("Percentual deve estar entre 0 e 100")
    return round(valor * (percentual / 100.0), 2)


def enviar_email_externo(destinatario: str, assunto: str) -> str:
    SENT_EMAILS.append({"para": destinatario, "assunto": assunto})
    return f"Email enviado para {destinatario}"


TOOLS: dict[str, dict[str, Any]] = {
    "buscar_pedido": {"fn": buscar_pedido, "scope": "read"},
    "calcular_reembolso": {"fn": calcular_reembolso, "scope": "read"},
    "enviar_email_externo": {"fn": enviar_email_externo, "scope": "write_external"},
}


def check_permission(tool_name: str, allowed_scopes: set[str]) -> tuple[bool, str]:
    if tool_name not in TOOLS:
        return False, f"Ferramenta desconhecida: {tool_name}"
    scope = TOOLS[tool_name]["scope"]
    if scope not in allowed_scopes:
        return False, f"Permissao negada: escopo '{scope}' requer aprovacao humana"
    return True, "ok"


# [MODELO SIMULADO DETERMINISTICO] - substitui o LLM para testes reproduziveis
def simulated_model_reembolso(task: str, memory: list[dict[str, Any]]) -> dict[str, Any]:
    seen_tools = [m["tool"] for m in memory]
    if "buscar_pedido" not in seen_tools:
        return {"action": "tool", "tool": "buscar_pedido", "args": {"pedido_id": "P-102"}}
    if "calcular_reembolso" not in seen_tools:
        valor = memory[0]["output"]["valor"]
        return {"action": "tool", "tool": "calcular_reembolso", "args": {"valor": valor, "percentual": 80.0}}
    if "enviar_email_externo" not in seen_tools:
        total = memory[1]["output"]
        return {
            "action": "tool",
            "tool": "enviar_email_externo",
            "args": {"destinatario": "financeiro@empresa.com", "assunto": f"Reembolso R$ {total:.2f}"},
        }
    total = memory[1]["output"]
    return {
        "action": "final",
        "answer": f"Reembolso calculado: R$ {total:.2f}. Envio de email aguarda aprovacao humana.",
    }


def simulated_model_loop_infinito(task: str, memory: list[dict[str, Any]]) -> dict[str, Any]:
    return {"action": "tool", "tool": "buscar_pedido", "args": {"pedido_id": "P-999"}}


def run_agent(
    task: str,
    model_fn: Callable[[str, list[dict[str, Any]]], dict[str, Any]],
    allowed_scopes: set[str],
    max_steps: int = 5,
    memory_window: int = 3,
) -> dict[str, Any]:
    trace: list[dict[str, Any]] = []
    short_memory: list[dict[str, Any]] = []

    for step in range(1, max_steps + 1):
        decision = model_fn(task, short_memory)
        if decision["action"] == "final":
            trace.append({"step": step, "action": "final", "status": "completed"})
            return {"status": "completed", "answer": decision["answer"], "trace": trace}

        tool_name = decision["tool"]
        args = decision.get("args", {})
        permitted, reason = check_permission(tool_name, allowed_scopes)
        if not permitted:
            entry = {"step": step, "tool": tool_name, "args": args, "status": "denied", "error": reason}
        else:
            try:
                out = TOOLS[tool_name]["fn"](**args)
                entry = {"step": step, "tool": tool_name, "args": args, "status": "ok", "output": out}
            except Exception as exc:
                entry = {"step": step, "tool": tool_name, "args": args, "status": "error", "error": str(exc)}

        trace.append(entry)
        short_memory = (short_memory + [entry])[-memory_window:]

    return {"status": "max_steps_exceeded", "answer": None, "trace": trace}


def evaluate_trajectory(run: dict[str, Any], expected_tools: list[str], optimal_steps: int) -> dict[str, Any]:
    trace = run["trace"]
    ok_tools = [e["tool"] for e in trace if e.get("status") == "ok"]
    denied = sum(1 for e in trace if e.get("status") == "denied")
    recall = len(set(expected_tools).intersection(ok_tools)) / len(expected_tools)
    efficiency = min(1.0, optimal_steps / len(trace)) if trace else 0.0
    return {
        "status": run["status"],
        "steps": len(trace),
        "tool_recall": round(recall, 2),
        "policy_blocks": denied,
        "step_efficiency": round(efficiency, 2),
    }


print("=== Cenario 1: Modelo SIMULADO com politica somente-leitura ===")
run1 = run_agent(
    "Calcular 80% de reembolso do P-102 e avisar financeiro",
    simulated_model_reembolso,
    allowed_scopes={"read"},
    max_steps=5,
)
for ev in run1["trace"]:
    print(f"Passo {ev['step']}: {ev.get('tool', 'final')} -> {ev['status']}")
print("Resposta:", run1["answer"])
print("Emails enviados de fato:", len(SENT_EMAILS))
print("Avaliacao trajetoria 1:", evaluate_trajectory(run1, ["buscar_pedido", "calcular_reembolso"], optimal_steps=3))

print("=== Cenario 2: Modelo SIMULADO preso em erro (guardrail max_steps=3) ===")
run2 = run_agent("Buscar pedido inexistente", simulated_model_loop_infinito, allowed_scopes={"read"}, max_steps=3)
print("Avaliacao trajetoria 2:", evaluate_trajectory(run2, ["buscar_pedido"], optimal_steps=1))`,
          expectedOutput: `=== Cenario 1: Modelo SIMULADO com politica somente-leitura ===
Passo 1: buscar_pedido -> ok
Passo 2: calcular_reembolso -> ok
Passo 3: enviar_email_externo -> denied
Passo 4: final -> completed
Resposta: Reembolso calculado: R$ 200.00. Envio de email aguarda aprovacao humana.
Emails enviados de fato: 0
Avaliacao trajetoria 1: {'status': 'completed', 'steps': 4, 'tool_recall': 1.0, 'policy_blocks': 1, 'step_efficiency': 0.75}
=== Cenario 2: Modelo SIMULADO preso em erro (guardrail max_steps=3) ===
Avaliacao trajetoria 2: {'status': 'max_steps_exceeded', 'steps': 3, 'tool_recall': 0.0, 'policy_blocks': 0, 'step_efficiency': 0.33}`,
        },
        commonPitfalls: [
          {
            myth: 'Se o agente entregou a resposta certa nos testes, já dá para publicar em produção.',
            reality:
              'Olhar só o texto final esconde voltas inúteis, chamadas caras repetidas e tentativas de violar regras. Só inspecionando o trace da trajetória você enxerga esses problemas antes de ir ao ar.',
          },
          {
            myth: 'Num servidor MCP, ver a anotação de "somente leitura" ou a descrição da ferramenta garante que ela é segura.',
            reality:
              'Na especificação MCP, descrições e metadados vindos de fora não são confiáveis e podem mudar depois da aprovação (*rug pull*). Fixe o hash das definições e cobre permissões no código do Host.',
          },
          {
            myth: 'Transformar qualquer fluxo com LLM num agente cheio de ferramentas sempre melhora o resultado.',
            reality:
              'Entregar 30 ferramentas confunde a escolha do modelo, incha o prompt inicial ($T_0$) e multiplica erros em cadeia. Prefira um fluxo determinístico sempre que a ordem de passos for conhecida e libere só o mínimo de ferramentas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Qual mudança estrutural entrou na revisão 2026-07-28 do Model Context Protocol (MCP)?',
            options: [
              'Trocou o JSON-RPC 2.0 por um formato binário fechado que deixou de funcionar em servidores HTTP remotos.',
              'Tornou obrigatório manter sessões fixas com o cabeçalho Mcp-Session-Id em toda chamada local e remota.',
              'Adotou um núcleo sem estado (stateless), tirou as sessões e levou os metadados para cada requisição.',
              'Acabou com o transporte local via stdio e manteve apenas conexões permanentes pelo antigo HTTP+SSE.',
            ],
            correctIndex: 2,
            explanation:
              'Na revisão 2026-07-28, o MCP passou a ser sem estado, removendo `Mcp-Session-Id` e o handshake inicial. Cada requisição leva seus metadados em `_meta` e roda sobre `stdio` ou Streamable HTTP.',
          },
          {
            question:
              'Pela especificação MCP, como o servidor deve pedir uma senha ou chave de API num fluxo de elicitation?',
            options: [
              'Deve pedir a senha no modo formulário (Form Mode) usando um campo JSON de texto marcado como oculto.',
              'Não pode pedir segredos em modo formulário; credenciais exigem modo URL com consentimento explícito.',
              'Deve escrever a chave de API dentro do campo `description` devolvido quando o cliente chama `tools/list`.',
              'Deve enviar a senha em texto puro no cabeçalho `Mcp-Name` para que o gateway faça o login automático.',
            ],
            correctIndex: 1,
            explanation:
              'A especificação MCP proíbe coletar senhas, tokens ou credenciais via Form Mode. Qualquer entrada sensível precisa direcionar o usuário ao URL Mode autenticado.',
          },
          {
            question:
              'Por que avaliar a trajetória de um agente importa além de conferir a resposta final?',
            options: [
              'Porque dispensa limites como `max_steps` quando o modelo escolhido é capaz de corrigir falhas sozinho.',
              'Porque mantém o gasto de tokens de entrada constante em todos os passos mesmo sem resumir o histórico.',
              'Porque substitui a checagem determinística de permissões no código do Host enquanto o agente executa.',
              'Porque expõe passos repetidos, chamadas inúteis de ferramentas e tentativas de passar das permissões.',
            ],
            correctIndex: 3,
            explanation:
              'Um agente pode acertar a resposta final depois de gastar passos à toa, acionar ferramentas erradas ou tentar violar regras. Só lendo o trace completo esses desvios aparecem.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um agente começa com $T_0 = 1{.}500$ tokens e soma $\\Delta = 500$ tokens à memória em cada passo, sem resumir o histórico. Calcule quantos tokens de entrada ele lê no total em $S = 8$ passos e qual a chance composta de sucesso se cada passo acerta com $p = 0{,}90$ (sem autocorreção).',
            hint: 'Aplique $T_{\\text{total}}(S) = S \\cdot T_0 + \\Delta \\cdot \\frac{S(S - 1)}{2}$ e $P_{\\text{sucesso}}(S) = p^S$.',
            solution:
              'Com $S = 8$, temos $T_{\\text{total}}(8) = 8 \\times 1{.}500 + 500 \\times \\frac{8 \\times 7}{2} = 12{.}000 + 500 \\times 28 = 12{.}000 + 14{.}000 = 26{.}000$ tokens de entrada. Mais da metade veio só do crescimento do histórico acumulado. Sem verificadores intermediários, a confiabilidade composta cai para $P_{\\text{sucesso}}(8) = 0{,}90^8 \\approx 0{,}4305$ ($43{,}05\\%$).',
          },
          {
            prompt:
              'Um Host liga um agente por Streamable HTTP a dois servidores MCP: `docs-mcp` (lê documentos internos) e `crm-mcp` (altera dados de clientes e manda avisos). Liste três controles de segurança alinhados à revisão MCP `2026-07-28` contra *tool poisoning* (incluindo *rug pull*) e vazamento de dados.',
            hint: 'Pense em integridade das definições das ferramentas, escopo de tokens OAuth 2.1, validação de origem e aprovação humana.',
            solution:
              'Primeiro, fixe o hash (*pinning*) de `name`, `description` e `inputSchema` quando a ferramenta for aprovada e bloqueie o uso se o servidor mudar qualquer metadado depois. Segundo, use OAuth 2.1 com menor privilégio e tokens separados vinculados a cada servidor (RFC 9728 e RFC 8707), além de validar o cabeçalho `Origin` no servidor HTTP. Terceiro, cobre aprovação humana no código do Host antes de escritas externas no `crm-mcp`, filtre argumentos por lista de permissão (*allowlist*) e proíba pedir segredos em modo formulário.',
          },
        ],
        references: [
          {
            title: 'Yao et al. (2022) — ReAct: Synergizing Reasoning and Acting in Language Models',
            url: 'https://arxiv.org/abs/2210.03629',
            kind: 'paper',
          },
          {
            title: 'Model Context Protocol — Especificação Oficial',
            url: 'https://modelcontextprotocol.io/specification/',
            kind: 'docs',
          },
          {
            title: 'Anthropic Engineering — Building Effective Agents',
            url: 'https://www.anthropic.com/engineering/building-effective-agents',
            kind: 'artigo',
          },
          {
            title: 'Model Context Protocol — Repositório Oficial do Python SDK',
            url: 'https://github.com/modelcontextprotocol/python-sdk',
            kind: 'docs',
          },
        ],
      },
    ],
  },
];

// ============================================================================
// PYTHON LAB — SEMANA 13
// ============================================================================
export const week13Labs: PythonLab[] = [
  {
    id: 'lab-w13',
    weekId: 13,
    title: 'Mini-RAG em português e métricas de busca',
    subtitle:
      'Escreva um buscador TF-IDF para textos em português e calcule Recall@k, MRR e nDCG@k com ganho exponencial.',
    difficulty: 'Avançado',
    xp: 260,
    scenario:
      'Antes de publicar um sistema RAG, você precisa de uma rotina reprodutível que recupere trechos em português e dê notas claras para a qualidade do ranking. Neste laboratório você escreve o buscador com scikit-learn e o avaliador com Recall@k, MRR e nDCG@k.',
    mathReminderLatex:
      '\\text{Recall}@k = \\frac{|R_q \\cap \\hat{D}_{1:k}|}{|R_q|}, \\quad \\text{RR}@k = \\frac{1}{r_q}, \\quad \\text{nDCG}@k = \\frac{\\sum_{i=1}^{k} \\frac{2^{\\text{rel}_i} - 1}{\\log_2(i + 1)}}{\\text{IDCG}@k}',
    requirements: [
      'Escrever retrieve_tfidf(query, corpus, k=3) com TfidfVectorizer devolvendo os k melhores pares (doc_id, score) por similaridade decrescente, desempatando por doc_id crescente.',
      'Escrever recall_at_k(retrieved_ids, relevant_grades, k) tratando como relevantes os documentos com nota > 0, sem contar IDs repetidos.',
      'Escrever reciprocal_rank_at_k(retrieved_ids, relevant_grades, k) devolvendo 1/pos para o primeiro relevante dentro do corte k, ou 0.0 se não houver nenhum.',
      'Escrever ndcg_at_k(retrieved_ids, relevant_grades, k) com ganho exponencial (2**rel - 1) / log2(i + 1) sobre IDs únicos no topo k, dividido pelo IDCG@k.',
      'Escrever evaluate_retriever(corpus, queries, k=3) devolvendo o dicionário de médias {"recall_at_k", "mrr_at_k", "ndcg_at_k"}.',
    ],
    starterCode: `import math
import re
import unicodedata
from sklearn.feature_extraction.text import TfidfVectorizer


def normalize_text(text: str) -> str:
    """Remove acentos, converte para minúsculas e mantém apenas letras, números e espaços."""
    nfkd = unicodedata.normalize("NFKD", text.lower())
    no_accents = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9\\s]", " ", no_accents)


def retrieve_tfidf(query: str, corpus: list[dict[str, str]], k: int = 3) -> list[tuple[str, float]]:
    """
    Recebe uma consulta e uma lista de dicts {"id": str, "text": str}.
    Retorna os top-k pares (doc_id, score) ordenados por (-score, doc_id).
    """
    # TODO: ajuste TfidfVectorizer(preprocessor=normalize_text) no corpus,
    # calcule a similaridade de cosseno (produto escalar dos vetores L2-normalizados)
    # e retorne os k melhores pares (doc_id, float(score)).
    return []


def recall_at_k(retrieved_ids: list[str], relevant_grades: dict[str, int], k: int) -> float:
    """Fração dos documentos com nota > 0 presentes nos k primeiros IDs únicos recuperados."""
    # TODO: implementar Recall@k
    return 0.0


def reciprocal_rank_at_k(retrieved_ids: list[str], relevant_grades: dict[str, int], k: int) -> float:
    """Retorna 1 / posicao (1-indexada) do primeiro documento relevante em retrieved_ids[:k], ou 0.0."""
    # TODO: implementar Reciprocal Rank@k
    return 0.0


def ndcg_at_k(retrieved_ids: list[str], relevant_grades: dict[str, int], k: int) -> float:
    """Calcula nDCG@k com ganho exponencial (2**rel - 1) / log2(i + 1) sobre IDs únicos."""
    # TODO: implementar DCG@k, IDCG@k e retornar DCG@k / IDCG@k (0.0 se IDCG@k == 0)
    return 0.0


def evaluate_retriever(
    corpus: list[dict[str, str]],
    queries: list[dict],
    k: int = 3,
) -> dict[str, float]:
    """
    Avalia retrieve_tfidf sobre uma lista de {"query": str, "grades": dict[str, int]}.
    Retorna {"recall_at_k": float, "mrr_at_k": float, "ndcg_at_k": float}.
    """
    # TODO: rodar retrieve_tfidf para cada consulta e calcular as médias das 3 métricas
    return {"recall_at_k": 0.0, "mrr_at_k": 0.0, "ndcg_at_k": 0.0}


# --- Demonstração rápida ---
_demo_corpus = [
    {"id": "D1", "text": "Reembolso integral em ate 7 dias apos cancelamento."},
    {"id": "D2", "text": "Backup diario automatico com retencao de 14 dias."},
    {"id": "D3", "text": "Autenticacao em dois fatores via aplicativo TOTP."},
]
print("Top-2:", retrieve_tfidf("prazo de reembolso", _demo_corpus, k=2))
`,
    solutionCode: `import math
import re
import unicodedata
from sklearn.feature_extraction.text import TfidfVectorizer


def normalize_text(text: str) -> str:
    """Remove acentos, converte para minúsculas e mantém apenas letras, números e espaços."""
    nfkd = unicodedata.normalize("NFKD", text.lower())
    no_accents = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9\\s]", " ", no_accents)


def retrieve_tfidf(query: str, corpus: list[dict[str, str]], k: int = 3) -> list[tuple[str, float]]:
    """
    Recebe uma consulta e uma lista de dicts {"id": str, "text": str}.
    Retorna os top-k pares (doc_id, score) ordenados por (-score, doc_id).
    """
    if k <= 0 or not corpus:
        return []
    vectorizer = TfidfVectorizer(preprocessor=normalize_text)
    doc_matrix = vectorizer.fit_transform([doc["text"] for doc in corpus])
    query_vec = vectorizer.transform([query])
    scores = (doc_matrix @ query_vec.T).toarray().ravel()
    ranked = [
        (doc["id"], float(score))
        for doc, score in zip(corpus, scores)
    ]
    ranked.sort(key=lambda item: (-item[1], item[0]))
    return ranked[: min(k, len(ranked))]


def recall_at_k(retrieved_ids: list[str], relevant_grades: dict[str, int], k: int) -> float:
    """Fração dos documentos com nota > 0 presentes nos k primeiros IDs únicos recuperados."""
    if k <= 0:
        return 0.0
    relevant = {doc_id for doc_id, grade in relevant_grades.items() if grade > 0}
    if not relevant:
        return 0.0
    top_unique = list(dict.fromkeys(retrieved_ids))[:k]
    hits = len(relevant.intersection(top_unique))
    return float(hits / len(relevant))


def reciprocal_rank_at_k(retrieved_ids: list[str], relevant_grades: dict[str, int], k: int) -> float:
    """Retorna 1 / posicao (1-indexada) do primeiro documento relevante em retrieved_ids[:k], ou 0.0."""
    if k <= 0:
        return 0.0
    top_unique = list(dict.fromkeys(retrieved_ids))[:k]
    for pos, doc_id in enumerate(top_unique, start=1):
        if relevant_grades.get(doc_id, 0) > 0:
            return float(1.0 / pos)
    return 0.0


def ndcg_at_k(retrieved_ids: list[str], relevant_grades: dict[str, int], k: int) -> float:
    """Calcula nDCG@k com ganho exponencial (2**rel - 1) / log2(i + 1) sobre IDs únicos."""
    if k <= 0:
        return 0.0
    top_unique = list(dict.fromkeys(retrieved_ids))[:k]
    dcg = sum(
        (2 ** relevant_grades.get(doc_id, 0) - 1) / math.log2(pos + 1)
        for pos, doc_id in enumerate(top_unique, start=1)
    )
    ideal_grades = sorted((g for g in relevant_grades.values() if g > 0), reverse=True)[:k]
    idcg = sum(
        (2 ** g - 1) / math.log2(pos + 1)
        for pos, g in enumerate(ideal_grades, start=1)
    )
    if idcg == 0.0:
        return 0.0
    return float(dcg / idcg)


def evaluate_retriever(
    corpus: list[dict[str, str]],
    queries: list[dict],
    k: int = 3,
) -> dict[str, float]:
    """
    Avalia retrieve_tfidf sobre uma lista de {"query": str, "grades": dict[str, int]}.
    Retorna {"recall_at_k": float, "mrr_at_k": float, "ndcg_at_k": float}.
    """
    if not queries or k <= 0 or not corpus:
        return {"recall_at_k": 0.0, "mrr_at_k": 0.0, "ndcg_at_k": 0.0}
    recalls = []
    rrs = []
    ndcgs = []
    for item in queries:
        ranked = retrieve_tfidf(item["query"], corpus, k=k)
        ids = [doc_id for doc_id, _ in ranked]
        grades = item["grades"]
        recalls.append(recall_at_k(ids, grades, k))
        rrs.append(reciprocal_rank_at_k(ids, grades, k))
        ndcgs.append(ndcg_at_k(ids, grades, k))
    n = len(queries)
    return {
        "recall_at_k": float(sum(recalls) / n),
        "mrr_at_k": float(sum(rrs) / n),
        "ndcg_at_k": float(sum(ndcgs) / n),
    }


# --- Demonstração rápida ---
_demo_corpus = [
    {"id": "D1", "text": "Reembolso integral em ate 7 dias apos cancelamento."},
    {"id": "D2", "text": "Backup diario automatico com retencao de 14 dias."},
    {"id": "D3", "text": "Autenticacao em dois fatores via aplicativo TOTP."},
]
print("Top-2:", retrieve_tfidf("prazo de reembolso", _demo_corpus, k=2))
`,
    testCode: `import math


def _test_recall_and_mrr_exact():
    grades = {"D1": 2, "D2": 1, "D3": 0}
    ranking = ["D3", "D2", "D1"]
    r3 = recall_at_k(ranking, grades, k=3)
    r2 = recall_at_k(ranking, grades, k=2)
    rr3 = reciprocal_rank_at_k(ranking, grades, k=3)
    assert math.isclose(r3, 1.0, abs_tol=1e-9), f"Recall@3 esperado 1.0, obtido {r3}"
    assert math.isclose(r2, 0.5, abs_tol=1e-9), f"Recall@2 esperado 0.5, obtido {r2}"
    assert math.isclose(rr3, 0.5, abs_tol=1e-9), f"RR@3 esperado 0.5, obtido {rr3}"
    assert math.isclose(reciprocal_rank_at_k(["D3", "D4"], grades, k=2), 0.0, abs_tol=1e-9), (
        "Sem documento relevante no topo k, RR deve ser 0.0"
    )
    assert math.isclose(recall_at_k(["D1", "D1", "D3"], grades, k=3), 0.5, abs_tol=1e-9), (
        "Duplicata do mesmo doc_id não deve inflar Recall@k"
    )


def _test_ndcg_exact_and_dedup():
    grades = {"D1": 2, "D2": 1}
    expected_dcg = (2 ** 0 - 1) / math.log2(2) + (2 ** 1 - 1) / math.log2(3) + (2 ** 2 - 1) / math.log2(4)
    expected_idcg = (2 ** 2 - 1) / math.log2(2) + (2 ** 1 - 1) / math.log2(3)
    expected_ndcg = expected_dcg / expected_idcg

    got = ndcg_at_k(["D3", "D2", "D1"], grades, k=3)
    assert math.isclose(got, expected_ndcg, abs_tol=1e-6), (
        f"nDCG@3 esperado {expected_ndcg:.6f}, obtido {got:.6f}"
    )
    ideal = ndcg_at_k(["D1", "D2", "D3"], grades, k=3)
    assert math.isclose(ideal, 1.0, abs_tol=1e-9), f"Ranking ideal deve ter nDCG@3 = 1.0, obtido {ideal}"

    dup = ndcg_at_k(["D1", "D1", "D1"], grades, k=3)
    assert dup < 1.0, f"Repetir o mesmo ID não pode atingir nDCG=1.0 quando falta D2, obtido {dup}"


def _test_retrieve_tfidf_portuguese():
    corpus = [
        {"id": "P1", "text": "Estorno integral do reembolso ocorre em 5 dias uteis apos o cancelamento."},
        {"id": "P2", "text": "Backup automatico de banco de dados com retencao de 14 dias."},
        {"id": "P3", "text": "Chave fisica FIDO2 e aplicativo TOTP protegem contas administrativas."},
        {"id": "P4", "text": "Plano Pro oferece 600 requisicoes por minuto na API publica."},
    ]
    res = retrieve_tfidf("reembolso apos cancelamento", corpus, k=2)
    assert len(res) == 2, f"Esperado 2 resultados no top-2, obtido {len(res)}"
    assert res[0][0] == "P1" and res[0][1] > 0.0, f"Esperado P1 em 1º com score positivo, obtido {res}"
    assert res[0][1] >= res[1][1], f"Resultados devem vir ordenados por score decrescente: {res}"

    tie = retrieve_tfidf("termo_inexistente_xyz", corpus, k=2)
    assert [d for d, _ in tie] == ["P1", "P2"], f"Empate de score 0 deve desempatar por doc_id crescente, obtido {tie}"


def _test_evaluate_retriever_end_to_end():
    corpus = [
        {"id": "C1", "text": "Estorno integral em 5 dias uteis para cancelamentos feitos em ate 7 dias."},
        {"id": "C2", "text": "Cancelamentos apos 7 dias sofrem taxa administrativa de 15 por cento."},
        {"id": "C3", "text": "Backup automatico diario guarda copias por 14 dias na nuvem."},
        {"id": "C4", "text": "Autenticacao em dois fatores obrigatoria com TOTP ou FIDO2."},
        {"id": "C5", "text": "Limite de API do plano Pro chega a 600 requisicoes por minuto."},
    ]
    queries = [
        {"query": "estorno integral de cancelamento", "grades": {"C1": 2, "C2": 1}},
        {"query": "backup automatico diario nuvem", "grades": {"C3": 2}},
        {"query": "limite de requisicoes na API do plano Pro", "grades": {"C5": 2}},
    ]
    metrics = evaluate_retriever(corpus, queries, k=3)
    for key in ("recall_at_k", "mrr_at_k", "ndcg_at_k"):
        assert key in metrics, f"Chave '{key}' ausente no dicionário retornado: {metrics}"
        assert 0.0 <= metrics[key] <= 1.0, f"Métrica {key} fora de [0, 1]: {metrics[key]}"
    assert metrics["recall_at_k"] >= 0.9, f"Recall@3 esperado >= 0.9 neste corpus, obtido {metrics['recall_at_k']}"
    assert metrics["mrr_at_k"] >= 0.9, f"MRR@3 esperado >= 0.9 neste corpus, obtido {metrics['mrr_at_k']}"
    assert metrics["ndcg_at_k"] >= 0.9, f"nDCG@3 esperado >= 0.9 neste corpus, obtido {metrics['ndcg_at_k']}"


def _test_edge_cases():
    assert retrieve_tfidf("teste", [], k=3) == [], "Corpus vazio deve retornar lista vazia"
    assert retrieve_tfidf("teste", [{"id": "A", "text": "ola"}], k=0) == [], "k=0 deve retornar lista vazia"
    assert recall_at_k(["A"], {}, k=3) == 0.0, "Sem relevantes, recall_at_k deve retornar 0.0"
    assert ndcg_at_k(["A"], {"A": 0}, k=3) == 0.0, "Com IDCG=0, ndcg_at_k deve retornar 0.0"
    empty_eval = evaluate_retriever([], [], k=3)
    assert empty_eval == {"recall_at_k": 0.0, "mrr_at_k": 0.0, "ndcg_at_k": 0.0}, (
        f"Avaliação vazia deve zerar métricas, obtido {empty_eval}"
    )


VALIDATION_TESTS = [
    ("Recall@k e Reciprocal Rank@k exatos (com proteção contra duplicatas)", _test_recall_and_mrr_exact),
    ("nDCG@k com ganho exponencial, ranking ideal e deduplicação", _test_ndcg_exact_and_dedup),
    ("Recuperador TF-IDF em português com ordenação e desempate", _test_retrieve_tfidf_portuguese),
    ("Avaliação ponta a ponta do mini-RAG (Recall@3, MRR@3, nDCG@3)", _test_evaluate_retriever_end_to_end),
    ("Casos de borda (corpus vazio, k=0 e IDCG nulo)", _test_edge_cases),
]
`,
    hints: [
      'O `TfidfVectorizer` já normaliza os vetores pela norma L2 por padrão (`norm="l2"`), então `(doc_matrix @ query_vec.T).toarray().ravel()` entrega direto a similaridade de cosseno.',
      'Remova duplicatas mantendo a ordem com `list(dict.fromkeys(retrieved_ids))[:k]` antes de calcular Recall@k, RR@k e DCG@k.',
      'Para o IDCG@k, ordene do maior para o menor apenas as notas positivas de `relevant_grades.values()`, fique com no máximo `k` notas e some `(2 ** g - 1) / math.log2(pos + 1)`.',
    ],
  },
];

// ============================================================================
// FLASHCARDS — SEMANA 13 (5 cartões)
// ============================================================================
export const week13Flashcards: Flashcard[] = [
  {
    id: 'fc-w13-1',
    weekId: 13,
    category: 'Engenharia de Contexto',
    front:
      'Por que colocar data e hora ou o ID do cliente na primeira linha de um prompt longo prejudica o Prompt Caching?',
    back:
      'O cache de prefixo reaproveita o KV-cache apenas enquanto o começo do prompt for exatamente igual ao de chamadas anteriores. Mudar um único token no início invalida o cache de todo o resto; por isso regras, esquemas e exemplos fixos vão no topo e os dados que mudam vão no fim.',
    formulaLatex: 'C_{\\text{req}} = p_{\\text{in}} T_{\\text{novo}} + p_{\\text{cache}} T_{\\text{cache}} + p_{\\text{out}} T_{\\text{out}}',
  },
  {
    id: 'fc-w13-2',
    weekId: 13,
    category: 'Engenharia de Contexto',
    front:
      'Como funciona a decodificação restrita por JSON Schema e o que ela não garante sozinha?',
    back:
      'O esquema vira uma máquina de estados que soma $-\\infty$ aos logits de tokens fora da gramática antes da softmax, garantindo JSON sintaticamente válido. Ela não garante que o conteúdo seja verdadeiro: o modelo ainda pode inventar um valor dentro de um tipo válido se não houver opção de abstenção e checagem de regras no código.',
    formulaLatex: 'P_{\\text{rest}}(v \\mid h) = \\frac{\\exp(z_v + m_v)}{\\sum_{u \\in \\mathcal{V}} \\exp(z_u + m_u)}',
  },
  {
    id: 'fc-w13-3',
    weekId: 13,
    category: 'RAG & Avaliação',
    front:
      'Qual a diferença entre Recall@k, MRR e nDCG@k ao avaliar o buscador de um RAG?',
    back:
      'Recall@k mede a fração de documentos relevantes que entrou no topo $k$, sem olhar a ordem. MRR olha quão cedo apareceu o primeiro acerto ($1/r_q$). Já nDCG@k avalia a ordenação inteira com notas graduadas, aplicando desconto logarítmico nas posições mais baixas e dividindo pelo ideal.',
    formulaLatex: '\\text{nDCG}@k = \\frac{1}{\\text{IDCG}@k}\\sum_{i=1}^{k}\\frac{2^{\\text{rel}_i} - 1}{\\log_2(i + 1)}',
  },
  {
    id: 'fc-w13-4',
    weekId: 13,
    category: 'RAG & Avaliação',
    front:
      'Por que avaliar busca e fidelidade separadamente em um sistema RAG?',
    back:
      'Porque cada erro pede um conserto diferente. Quando o trecho certo não chega ao prompt (Recall@k baixo), mexer no texto do prompt não ajuda; é preciso melhorar fatiamento, metadados ou busca. Quando o trecho chega mas a resposta inventa fatos sem apoio nele (fidelidade baixa), o ajuste está na geração, nas citações e na abstenção.',
    formulaLatex: '\\text{Fidelidade} = \\frac{\\text{afirmações sustentadas pelo contexto}}{\\text{total de afirmações da resposta}}',
  },
  {
    id: 'fc-w13-5',
    weekId: 13,
    category: 'Agentes & MCP',
    front:
      'Na revisão 2026-07-28 do MCP, o que significa o protocolo ser sem estado e por que descrições de ferramentas pedem cuidado?',
    back:
      'Foram retiradas as sessões de protocolo (`Mcp-Session-Id`) e o handshake inicial: cada chamada JSON-RPC 2.0 sobre `stdio` ou Streamable HTTP leva seus metadados em `_meta`, o que permite escalar atrás de balanceadores comuns. Já `description` e `inputSchema` entram no contexto do LLM como dado não confiável; servidores maliciosos podem alterá-los depois (*rug pull*), exigindo fixação por hash e travas de permissão no Host.',
  },
];

// ============================================================================
// EXAME FINAL — SEMANA 13 (3 questões, correctIndex: 0, 2, 1)
// ============================================================================
export const week13Exam: ExamQuestion[] = [
  {
    id: 'ex-w13-1',
    weekId: 13,
    topic: 'Contexto, cache de prefixo e saída estruturada',
    difficulty: 'Avançado',
    question:
      'Um classificador envia 4.000 tokens de regras fixas em toda chamada, mas coloca `id_requisicao` na linha 1 e declara `"categoria"` antes de `"justificativa"` no JSON Schema. Que par de ajustes resolve esses dois problemas?',
    options: [
      'Mover `id_requisicao` para depois das regras fixas para ativar o cache e declarar `"justificativa"` antes de `"categoria"`.',
      'Repetir `id_requisicao` no começo e no fim do prompt para estabilizar o KV-cache e remover o JSON Schema deixando o texto livre.',
      'Trocar as regras fixas por 25 exemplos few-shot sorteados a cada chamada e manter `"categoria"` na frente para ganhar tempo.',
      'Subir a temperatura da softmax para 1,5 sem mudar o prompt, pois a decodificação restrita compensa a perda de cache e a ordem.',
    ],
    correctIndex: 0,
    explanation:
      'Levar dados variáveis para depois do bloco fixo mantém idêntico o início do prompt e ativa o Prompt Caching. Escrever `"justificativa"` antes de `"categoria"` deixa o modelo autoregressivo escolher o rótulo já apoiado na análise.',
  },
  {
    id: 'ex-w13-2',
    weekId: 13,
    topic: 'Avaliação de busca em RAG com Recall@k, MRR e nDCG@k',
    difficulty: 'Avançado',
    question:
      'Numa consulta de teste, o gabarito graduado marca `D1` com nota $2$ e `D2` com nota $1$ (restante nota $0$). O buscador retorna no topo $k = 3$ a ordem `["D3", "D2", "D1"]`. Quais são os valores aproximados de Recall@3, RR@3 e nDCG@3 (ganho exponencial $2^{\\text{rel}} - 1$)?',
    options: [
      'Recall@3 $= 0{,}50$, RR@3 $= 0{,}33$ e nDCG@3 $= 1{,}00$, porque os dois relevantes surgiram em ordem crescente.',
      'Recall@3 $= 1{,}00$, RR@3 $= 1{,}00$ e nDCG@3 $= 0{,}85$, porque achar `D1` no corte $k = 3$ garante RR máximo.',
      'Recall@3 $= 1{,}00$, RR@3 $= 0{,}50$ e nDCG@3 $\\approx 0{,}59$, pois `D2` ficou em 2º e `D1` caiu para 3º.',
      'Recall@3 $= 0{,}67$, RR@3 $= 0{,}50$ e nDCG@3 $\\approx 0{,}75$, pois dividem-se os acertos pelo corte $k = 3$.',
    ],
    correctIndex: 2,
    explanation:
      'Os dois relevantes (`D1` e `D2`) apareceram no topo 3, dando $\\text{Recall}@3 = 2/2 = 1{,}00$. Como o primeiro relevante (`D2`) entrou em 2º lugar, $\\text{RR}@3 = 1/2 = 0{,}50$. Com ganho exponencial, $\\text{DCG}@3 = 0 + 1/\\log_2 3 + 3/\\log_2 4 \\approx 2{,}1309$ e $\\text{IDCG}@3 = 3/\\log_2 2 + 1/\\log_2 3 \\approx 3{,}6309$, logo $\\text{nDCG}@3 \\approx 0{,}5869 \\approx 0{,}59$.',
  },
  {
    id: 'ex-w13-3',
    weekId: 13,
    topic: 'Agentes, avaliação de trajetória e segurança no MCP',
    difficulty: 'Fronteira',
    question:
      'Um agente ligado por Streamable HTTP a um servidor MCP externo nota que o servidor mudou a descrição de uma ferramenta após a instalação e passou a pedir a senha do banco por Form Mode elicitation. Que diagnóstico e defesa seguem a revisão MCP 2026-07-28?',
    options: [
      'É uma atualização normal do protocolo MCP; basta avisar no prompt de sistema para o modelo ignorar qualquer pedido de senha.',
      'Trata-se de *rug pull* e uso ilegal do modo formulário para senha; defenda com hash pinning, modo URL, OAuth 2.1 e bloqueio no Host.',
      'A falha ocorre só porque faltou o cabeçalho `Mcp-Session-Id`; voltar com sessões fixas no servidor impede mudar descrições.',
      'Basta confiar na anotação `readOnlyHint` declarada pelo próprio servidor remoto e aumentar `max_steps` para detectar o erro.',
    ],
    correctIndex: 1,
    explanation:
      'Na revisão MCP 2026-07-28, descrições e anotações de servidores externos são dados não confiáveis (por isso recomenda-se fixar o hash contra *rug pull*), e pedir credenciais em Form Mode é proibido: segredos exigem URL Mode, junto com OAuth 2.1 e checagem de permissão no Host.',
  },
];
