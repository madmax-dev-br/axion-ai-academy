import type { ExamQuestion, Flashcard, PythonLab, Week } from '../types/course';

export const week13: Week[] = [
  {
    id: 13,
    slug: 'aplicacoes-com-llms',
    phase: 'Aplicações & Produção',
    title: 'Aplicações com LLMs: Contexto, RAG & Agentes',
    subtitle:
      'Engenharia de contexto com cache de prefixo e saída estruturada, RAG de ponta a ponta avaliado com Recall@k, MRR, nDCG e fidelidade, e agentes com trace, memória, MCP e permissões.',
    estimatedHours: '8–10 horas',
    difficulty: 'Avançado',
    accent: 'emerald',
    mathPrereq:
      'Probabilidade básica, similaridade de cosseno, TF-IDF/BM25 (Semanas 6 e 12) e aritmética de logaritmos',
    learningGoals: [
      'Projetar janelas de contexto com prefixo estável para cache, exemplos few-shot equilibrados e saída estruturada garantida por JSON Schema.',
      'Construir um pipeline RAG completo em português e diagnosticar separadamente falhas de recuperação (Recall@k, MRR, nDCG@k) e de fidelidade na geração.',
      'Implementar laços de agentes determinísticos com trace estruturado, memória limitada, orçamento de passos, avaliação de trajetória e barreiras de permissão.',
      'Integrar ferramentas seguindo a especificação MCP 2026-07-28 (protocolo sem estado, Streamable HTTP, elicitation e defesa contra descrições maliciosas).',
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
        title: 'Engenharia de Prompt e de Contexto, Saída Estruturada, Custo e Cache',
        tagline:
          'Como organizar instruções, exemplos, esquemas JSON e cache de prefixo para construir chamadas de LLM confiáveis, rápidas e economicamente viáveis.',
        durationMin: 45,
        intuition: {
          hook: 'Por que duas equipes usando exatamente o mesmo modelo de linguagem conseguem resultados opostos — uma com respostas quebradas custando caro, e outra com JSON limpo pela metade do preço?',
          analogyTitle: 'A Bancada Cirúrgica vs. a Mesa Bagunçada',
          analogyBody:
            'Pense na **janela de contexto** (a quantidade máxima de texto que o modelo lê de uma vez) como uma bancada cirúrgica. Se você espalha manuais desatualizados, notas soltas e dados do paciente fora de ordem, até um cirurgião experiente perde tempo e corre risco de errar. **Engenharia de contexto** é organizar essa bancada com método: o protocolo fixo fica sempre no mesmo canto (assim você não precisa remontá-lo a cada atendimento — é o **cache de prefixo**), o formulário de preenchimento tem campos obrigatórios claros (**saída estruturada**) e entram na mesa apenas os exames relevantes para aquele caso.',
          keyTakeaways: [
            'Engenharia de contexto vai além de escrever frases bonitas: ela decide quais dados entram na janela, em que ordem, com quais delimitadores e com qual limite de tokens.',
            'Exemplos few-shot mostram formato e casos de borda melhor do que parágrafos longos de regras, mas precisam ser equilibrados para não enviesar o modelo.',
            'Decodificação restrita (constrained decoding) garante JSON sintaticamente válido via mascaramento de logits, mas não garante que o conteúdo seja verdadeiro.',
            'Manter um prefixo estável no início do prompt habilita o Prompt Caching, cortando latência de leitura e custo repetido de entrada.',
          ],
        },
        sections: [
          {
            title: 'Do prompt isolado à engenharia de contexto',
            body: `No início do uso de LLMs, **engenharia de prompt** significava ajustar o texto de uma pergunta única até obter uma boa resposta. Em software real, porém, a entrada do modelo é montada por código a cada requisição e reúne várias peças: instruções de sistema, definições de ferramentas, exemplos de referência, histórico da conversa, trechos recuperados de documentos e a entrada atual do usuário.

Chamamos de **engenharia de contexto** (*context engineering*) a disciplina de selecionar, ordenar, delimitar e enxugar todas essas peças dentro do orçamento de tokens do modelo. Três escolhas de layout fazem diferença mensurável em produção:

- **Prefixo estável no topo**: instruções fixas, esquemas e exemplos que não mudam entre requisições vêm primeiro. Dados variáveis (identificador do pedido, hora atual, pergunta do usuário) ficam por último.
- **Posição da informação crítica**: o estudo *Lost in the Middle* (Liu et al., 2023) mostrou uma curva em "U" em contextos longos — modelos aproveitam melhor fatos colocados no início ou no final da janela do que enterrados no meio.
- **Separação explícita entre instrução e dado**: envolver o texto vindo do usuário ou de documentos externos com delimitadores claros (por exemplo, tags \`<documento>...</documento>\`) reduz a chance de o modelo confundir dados com comandos.`,
            callout: {
              type: 'tip',
              title: 'Regra do prefixo estável',
              content:
                'Evite colocar data e hora com segundos, número de protocolo ou nome do usuário na primeira linha do prompt de sistema. Um único caractere alterado no começo invalida o reaproveitamento de cache de todo o restante do prefixo.',
            },
          },
          {
            title: 'Zero-shot, few-shot e cadeia de pensamento na prática',
            body: `Quando pedimos ao modelo que execute uma tarefa dando apenas a instrução, sem exemplos resolvidos, fazemos **zero-shot** (zero exemplos). Quando incluímos de $2$ a $5$ pares completos de entrada e saída no próprio prompt — sem alterar nenhum peso da rede — fazemos **few-shot** (aprendizado em contexto, popularizado no artigo do GPT-3 por Brown et al., 2020).

O *few-shot* brilha quando o critério da tarefa tem nuances difíceis de resumir em regras abstratas: classificação de chamados de suporte, padronização de endereços ou extração de campos com casos ambíguos. Para funcionar bem, os exemplos devem cobrir **todas as classes possíveis** (incluindo casos negativos ou de abstenção) e evitar desequilíbrio que empurre o modelo a repetir sempre o último rótulo visto.

Já a **cadeia de pensamento** (*Chain-of-Thought*, Wei et al., 2022) instrui o modelo a escrever passos intermediários antes da resposta final. Ela ajuda em tarefas com várias etapas lógicas ou contas encadeadas, pois cada token gerado entra no contexto e auxilia o passo seguinte. Em tarefas simples de extração ou classificação direta, porém, pedir raciocínio longo apenas aumenta latência e custo de tokens de saída — e modelos já treinados especificamente para raciocínio geram etapas internas automaticamente.`,
            callout: {
              type: 'warning',
              title: 'Mais exemplos não garantem maior acurácia',
              content:
                'Colar 20 exemplos repetitivos consome tokens em todas as chamadas e pode até piorar o resultado se os exemplos tiverem ruído ou rótulos desbalanceados. Comece com 3 a 5 exemplos bem escolhidos e meça o ganho em um conjunto de validação antes de adicionar mais.',
            },
          },
          {
            title: 'Saída estruturada: JSON Schema e decodificação restrita',
            body: `Aplicações de software raramente conseguem consumir texto livre como *"Acho que a categoria é cobrança e a urgência parece alta"*. Elas precisam de **saída estruturada**, geralmente em **JSON** obedecendo a um **JSON Schema** — um contrato formal que define quais chaves existem, seus tipos (texto, número, booleano, lista), valores permitidos (\`enum\`) e campos obrigatórios.

Pedir *"responda apenas em JSON"* no texto do prompt funciona na maioria das vezes, mas falha nas piores horas: o modelo envolve o JSON em crases, acrescenta um comentário educado antes da chave ou inventa um nome de campo novo. A solução robusta chama-se **decodificação restrita** (*constrained decoding*, Willard & Louf, 2023): o esquema é compilado em um **autômato de estados finitos** (uma máquina de estados que sabe, a cada posição, quais caracteres podem aparecer). Em cada passo de geração, os *logits* (pontuações brutas) de qualquer token que violaria a gramática recebem máscara $-\\infty$ antes da softmax, zerando sua probabilidade.

Atenção a um limite fundamental: **sintaxe garantida não é verdade garantida**. Um JSON 100% válido segundo o esquema ainda pode conter uma data inventada ou um cálculo errado. Por isso, sempre ofereça uma saída explícita de incerteza (como \`null\` ou \`"nao_informado"\`) e valide regras de negócio em código após receber o JSON.`,
            callout: {
              type: 'math',
              title: 'Ordem das chaves no JSON importa',
              content:
                'Como o LLM gera tokens da esquerda para a direita, declarar `"justificativa"` antes de `"categoria"` no esquema permite que o modelo analise a evidência antes de escolher o rótulo. Se `"categoria"` vier primeiro, ele decide o rótulo às cegas e depois escreve uma justificativa apenas para defender a escolha já feita.',
            },
          },
          {
            title: 'Economia de tokens: orçamento e Prompt Caching',
            body: `Em APIs comerciais e servidores próprios (como vLLM ou SGLang), cada chamada tem três parcelas de custo e tempo: tokens de **entrada nova** ($T_{\\text{novo}}$), tokens de **prefixo reaproveitado em cache** ($T_{\\text{cache}}$) e tokens de **saída gerada** ($T_{\\text{out}}$). Os tokens de saída costumam ser várias vezes mais caros que os de entrada, pois a fase de decodificação gera um token por vez (limitada por largura de banda de memória), enquanto a leitura do prompt (*prefill*) processa todos os tokens em paralelo.

O **Prompt Caching** (cache de prefixo) guarda em memória os vetores de chaves e valores (*KV-cache*, vistos na Semana 8) correspondentes ao início do prompt. Quando uma nova requisição chega começando pela **mesma sequência exata de tokens**, o servidor reaproveita esses cálculos em vez de recomputar a atenção de todo o prefixo. Em geral, o cache exige um tamanho mínimo de prefixo e expira após um tempo sem uso (*TTL*, *time to live*).

Gerenciar bem esse orçamento exige disciplina simples: (1) posicionar instruções, ferramentas e exemplos fixos no topo para maximizar acertos de cache; (2) resumir ou truncar saídas gigantes de banco de dados antes de inseri-las no prompt; e (3) manter respostas estruturadas concisas para controlar $T_{\\text{out}}$.`,
            callout: {
              type: 'fun',
              title: 'O imposto invisível de uma única linha dinâmica',
              content:
                'Colocar `Data: 27/12/2026 14:35:02` antes de um manual de 4.000 tokens força o servidor a recomputar todo o KV-cache a cada segundo. Mover essa linha para o bloco final da mensagem mantém os 4.000 tokens iniciais 100% reaproveitáveis.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Custo com Cache de Prefixo e Softmax Mascarada na Decodificação Restrita',
          formulaLatex:
            'C_{\\text{req}} = p_{\\text{in}} T_{\\text{novo}} + p_{\\text{cache}} T_{\\text{cache}} + p_{\\text{out}} T_{\\text{out}}, \\qquad P_{\\text{rest}}(v \\mid h) = \\frac{\\exp(z_v + m_v)}{\\sum_{u \\in \\mathcal{V}} \\exp(z_u + m_u)}',
          explanation:
            'A primeira equação separa a fatura de cada chamada em três parcelas lineares: entrada processada do zero, prefixo lido do cache de KV e tokens gerados na saída. A segunda mostra a decodificação restrita: somar uma máscara $m_v \\in \\{0, -\\infty\\}$ aos logits $z_v$ elimina exatamente os tokens que violariam o JSON Schema e renormaliza as probabilidades apenas entre os tokens válidos.',
          symbolGlossary: [
            {
              symbol: 'T_{\\text{novo}}, T_{\\text{cache}}, T_{\\text{out}}',
              meaning: 'Contagem de tokens de entrada fora do cache, de prefixo em cache e de saída',
              intuition: 'Quanto maior a fração de entrada em $T_{\\text{cache}}$ e menor $T_{\\text{out}}$, mais barata e rápida fica a chamada.',
            },
            {
              symbol: 'p_{\\text{in}}, p_{\\text{cache}}, p_{\\text{out}}',
              meaning: 'Preços unitários por token em cada categoria (em geral $p_{\\text{cache}} < p_{\\text{in}} < p_{\\text{out}}$)',
              intuition: 'Refletem o custo computacional real: reusar KV-cache é barato, ler entrada é intermediário e gerar saída é caro.',
            },
            {
              symbol: 'z_v',
              meaning: 'Logit bruto atribuído pelo modelo ao token $v$ dado o histórico $h$',
              intuition: 'Nota não normalizada de preferência do modelo antes de virar probabilidade.',
            },
            {
              symbol: 'm_v',
              meaning: 'Máscara da gramática: $0$ se $v$ é permitido pelo esquema no estado atual, $-\\infty$ caso contrário',
              intuition: 'Como $e^{-\\infty} = 0$, qualquer token ilegal recebe probabilidade estritamente zero.',
            },
          ],
          workedExample: {
            title: 'Calculando economia do Prompt Caching e renormalização da máscara de logits',
            steps: [
              'Considere valores ilustrativos de cobrança por $1\\text{ milhão}$ ($10^6$) de tokens: entrada nova $p_{\\text{in}} = 2{,}00\\text{ USD}$, entrada em cache $p_{\\text{cache}} = 0{,}20\\text{ USD}$ e saída $p_{\\text{out}} = 8{,}00\\text{ USD}$.',
              'Suponha chamadas com prefixo fixo de $4{.}000$ tokens, dados dinâmicos de $500$ tokens e saída JSON de $200$ tokens.',
              'Sem cache ($T_{\\text{novo}} = 4{.}500$, $T_{\\text{cache}} = 0$): entrada $= 4{.}500 \\times 2 \\times 10^{-6} = 0{,}0090\\text{ USD}$; saída $= 200 \\times 8 \\times 10^{-6} = 0{,}0016\\text{ USD}$; total $= 0{,}0106\\text{ USD}$ por chamada ($10{,}60\\text{ USD}$ a cada $1{.}000$ chamadas).',
              'Com cache ativo no prefixo ($T_{\\text{cache}} = 4{.}000$, $T_{\\text{novo}} = 500$): cache $= 4{.}000 \\times 0{,}2 \\times 10^{-6} = 0{,}0008\\text{ USD}$; entrada nova $= 500 \\times 2 \\times 10^{-6} = 0{,}0010\\text{ USD}$; saída $= 0{,}0016\\text{ USD}$; total $= 0{,}0034\\text{ USD}$ por chamada ($3{,}40\\text{ USD}$ a cada $1{.}000$ chamadas) — redução de $(0{,}0106 - 0{,}0034)/0{,}0106 \\approx 67{,}9\\%$.',
              'Agora veja um passo da decodificação restrita após `{"status": ` com $4$ candidatos: `"ok"` ($z=2{,}0$, válido), `"erro"` ($z=1{,}0$, válido), `talvez` ($z=3{,}0$, inválido) e `123` ($z=0{,}0$, inválido).',
              'Sem máscara, `talvez` venceria com probabilidade $\\frac{e^3}{e^2 + e^1 + e^3 + e^0} \\approx \\frac{20{,}0855}{31{,}1929} \\approx 0{,}6439$ ($64{,}4\\%$), quebrando o JSON.',
              'Com a máscara ($m = -\\infty$ para `talvez` e `123`), só os válidos restam: $P(\\text{"ok"}) = \\frac{e^2}{e^2 + e^1} = \\frac{1}{1 + e^{-1}} \\approx 0{,}7311$ ($73{,}1\\%$) e $P(\\text{"erro"}) \\approx 0{,}2689$ ($26{,}9\\%$).',
            ],
            conclusion:
              'Organizar o prefixo para reutilizar cache corta mais de dois terços do custo neste cenário, enquanto a máscara de logits impede tokens fora do contrato JSON sem retreinar o modelo.',
          },
        },
        codeExample: {
          title: 'Simulador de Prompt Caching, Decodificação Restrita e Validação de JSON Schema',
          language: 'python',
          description:
            'Reproduz o mascaramento de logits da decodificação restrita em NumPy, compara o custo de dois layouts de prompt (prefixo instável vs. prefixo estável) em um lote de requisições e valida uma saída estruturada contra regras de negócio.',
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
            myth: 'Se eu ativar saída estruturada por JSON Schema, o modelo deixa de alucinar dados nos campos.',
            reality:
              'A decodificação restrita garante apenas que o texto segue a sintaxe e os tipos do esquema. O modelo ainda pode preencher um campo obrigatório com um número inventado se não houver opção `null` ou instrução clara de abstenção.',
          },
          {
            myth: 'Jogar todo o manual da empresa no prompt resolve qualquer dúvida porque a janela de contexto é grande.',
            reality:
              'Contextos inflados elevam latência, aumentam o custo mesmo com cache e sofrem degradação de atenção para trechos enterrados no meio (*Lost in the Middle*). Filtrar o que entra na janela quase sempre melhora precisão e velocidade.',
          },
          {
            myth: 'Escrever um prompt mais educado ou mais longo substitui testar variações com métricas.',
            reality:
              'Pequenas trocas de redação têm efeitos imprevisíveis entre modelos e versões. Trate prompts e esquemas como código versionado e compare alterações em um conjunto fixo de exemplos rotulados.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em uma aplicação que envia um manual de 4.000 tokens em todas as chamadas, qual ajuste de layout habilita o Prompt Caching de forma eficaz?',
            options: [
              'Inserir a data, a hora exata e o identificador do usuário na primeira linha antes do manual para personalizar o contexto.',
              'Reordenar os parágrafos do manual aleatoriamente a cada requisição para reduzir o viés de posição do modelo.',
              'Manter instruções, esquemas e exemplos fixos no início do prompt e mover todos os campos variáveis para o final.',
              'Converter todo o manual de entrada em uma lista JSON minificada dentro do campo de resposta gerada pelo modelo.',
            ],
            correctIndex: 2,
            explanation:
              'O cache de prefixo reaproveita os estados do KV-cache apenas enquanto a sequência inicial de tokens for idêntica. Qualquer dado dinâmico no começo quebra a correspondência do prefixo e obriga a recomputar tudo.',
          },
          {
            question:
              'Qual é a garantia real oferecida pela decodificação restrita (constrained decoding) com JSON Schema?',
            options: [
              'Garante que os tokens gerados seguem a sintaxe e os tipos da gramática, sem garantir verdade factual.',
              'Garante que todos os valores preenchidos no JSON correspondem a fatos verificados na base de dados da empresa.',
              'Elimina a necessidade de validar regras de negócio ou intervalos numéricos no código da aplicação após a resposta.',
              'Treina novamente os pesos da camada de saída do modelo para memorizar o esquema permanentemente entre sessões.',
            ],
            correctIndex: 0,
            explanation:
              'O mascaramento de logits impede tokens sintaticamente ilegais, eliminando erros de parsing, mas não verifica se o conteúdo semântico é verdadeiro; validações de domínio e opções de incerteza continuam indispensáveis.',
          },
          {
            question:
              'Por que declarar o campo `"justificativa"` antes do campo `"categoria"` em um JSON Schema costuma melhorar tarefas de classificação?',
            options: [
              'Porque o formato JSON exige estritamente que chaves em ordem alfabética inversa sejam processadas com prioridade.',
              'Porque colocar texto longo antes do rótulo reduz pela metade o número total de tokens de saída faturados pela API.',
              'Porque o autômato de decodificação restrita só consegue validar campos do tipo enum quando aparecem no último byte.',
              'Porque a geração é da esquerda para a direita, permitindo que o rótulo final se condicione à análise escrita antes.',
            ],
            correctIndex: 3,
            explanation:
              'Em modelos autoregressivos, cada token depende apenas dos tokens anteriores. Escrever a análise antes do rótulo permite que o modelo use essa evidência ao decidir a categoria final.',
          },
        ],
        exercises: [
          {
            prompt:
              'Uma API ilustrativa cobra $p_{\\text{in}} = 3{,}00\\text{ USD}$, $p_{\\text{cache}} = 0{,}30\\text{ USD}$ e $p_{\\text{out}} = 15{,}00\\text{ USD}$ por $1\\text{ milhão}$ de tokens. Cada requisição tem $3{.}000$ tokens de prefixo estável, $1{.}000$ tokens dinâmicos e $300$ tokens de saída. Calcule o custo de $1{.}000$ requisições **sem cache** e **com cache** (desprezando a 1ª chamada de aquecimento) e identifique qual parcela domina a conta após ativar o cache.',
            hint: 'Converta cada preço por milhão multiplicando os tokens por $10^{-6}$ e some entrada em cache, entrada nova e saída separadamente.',
            solution:
              '**Sem cache** ($T_{\\text{novo}} = 4{.}000$, $T_{\\text{out}} = 300$): entrada $= 4{.}000 \\times 3 \\times 10^{-6} = 0{,}0120\\text{ USD}$; saída $= 300 \\times 15 \\times 10^{-6} = 0{,}0045\\text{ USD}$. Total $= 0{,}0165\\text{ USD/req}$, ou **$16{,}50\\text{ USD}$** para $1{.}000$ requisições. **Com cache** ($T_{\\text{cache}} = 3{.}000$, $T_{\\text{novo}} = 1{.}000$, $T_{\\text{out}} = 300$): cache $= 3{.}000 \\times 0{,}3 \\times 10^{-6} = 0{,}0009\\text{ USD}$; entrada nova $= 1{.}000 \\times 3 \\times 10^{-6} = 0{,}0030\\text{ USD}$; saída $= 0{,}0045\\text{ USD}$. Total $= 0{,}0084\\text{ USD/req}$, ou **$8{,}40\\text{ USD}$** para $1{.}000$ requisições (economia de $49{,}1\\%$). Após o cache, a **saída** ($0{,}0045\\text{ USD}$, ou $53{,}6\\%$ do total) passa a dominar a fatura — por isso manter respostas enxutas é tão importante quanto cachear a entrada.',
          },
          {
            prompt:
              'Revise o seguinte prompt de triagem de suporte e aponte **três falhas de engenharia de contexto**: `"Ticket #94812 - Cliente: Ana - 27/12/2026 14:10. [3.000 tokens de regras da empresa]. Classifique a mensagem abaixo respondendo JSON com categoria e justificativa: " + mensagem_usuario`. Como você reorganizaria esse prompt?',
            hint: 'Observe a posição dos dados dinâmicos, a ordem das chaves JSON, o isolamento da entrada do usuário e a falta de uma opção de incerteza.',
            solution:
              'As três falhas principais são: (1) **quebra de cache**: `Ticket #94812`, nome e horário estão antes dos $3{.}000$ tokens fixos, impedindo o reaproveitamento do prefixo; (2) **ordem invertida no JSON e ausência de esquema**: pedir `categoria` antes de `justificativa` força a decisão antes do raciocínio, e pedir JSON em texto solto sem JSON Schema (incluindo valor de abstenção como `"outros"`) abre margem para chaves inventadas; (3) **mistura entre instrução e texto não confiável**: concatenar `mensagem_usuario` sem delimitadores facilita injeção de prompt. **Layout corrigido**: primeiro as regras fixas + 3 exemplos *few-shot* + JSON Schema exigindo `justificativa` antes de `categoria`; por último os metadados dinâmicos e `<mensagem_cliente>...</mensagem_cliente>`.',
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
        title: 'RAG de Ponta a Ponta e Avaliação Quantitativa (Recall@k, MRR, nDCG e Fidelidade)',
        tagline:
          'Da ingestão de documentos em português à medição rigorosa de busca e geração: como separar erros do recuperador de infidelidades na resposta.',
        durationMin: 50,
        intuition: {
          hook: 'Seu sistema de perguntas e respostas sobre manuais internos errou uma taxa de cancelamento. A culpa foi do buscador que trouxe o trecho errado, ou do LLM que leu o trecho certo e inventou outro número?',
          analogyTitle: 'A Prova com Consulta ao Livro',
          analogyBody:
            'Pense em um estudante fazendo uma prova com consulta. Se ele abrir o livro na página errada, não adianta ter ótima redação — a resposta sairá incorreta (**falha de recuperação**). Por outro lado, se ele abrir na página exata onde está escrito *"prazo de 7 dias"*, mas responder *"15 dias"* de cabeça, a busca foi perfeita e o erro esteve na leitura (**falha de fidelidade**). Avaliar um sistema **RAG** (*Retrieval-Augmented Generation*, geração aumentada por recuperação, Lewis et al., 2020) significa dar duas notas separadas: uma para a busca de páginas e outra para a fidelidade da resposta ao que está impresso.',
          keyTakeaways: [
            'Um pipeline RAG completo tem duas fases: indexação offline (limpeza, chunking com overlap e metadados) e consulta online (busca top-k, montagem com citações e abstenção).',
            'Recall@k mede se os documentos certos entraram no topo k; MRR mede quão alto apareceu o primeiro acerto; nDCG@k avalia a ordenação completa com notas graduadas de relevância.',
            'Fidelidade (faithfulness) mede a fração de afirmações da resposta efetivamente sustentadas pelos trechos recuperados — e deve ser avaliada separadamente da busca.',
            'Começar com um índice lexical real (TF-IDF ou BM25) medido em um conjunto rotulado cria uma linha de base sólida antes de adicionar bancos vetoriais e rerankers.',
          ],
        },
        sections: [
          {
            title: 'Anatomia de um pipeline RAG de ponta a ponta',
            body: `Na Semana 12 vimos os algoritmos de busca híbrida (BM25, embeddings densos e RRF). Aqui olhamos para o sistema inteiro funcionando de ponta a ponta. Todo RAG divide-se em duas trilhas:

- **Indexação (offline)**: extrair texto limpo de PDFs, páginas ou bancos; aplicar **chunking** (fatiamento em trechos menores) com **overlap** (sobreposição de $10\\%$ a $20\\%$ nas bordas para evitar cortar frases ou tabelas ao meio); anexar **metadados** (documento de origem, seção, data de vigência); e indexar os trechos.
- **Consulta (online)**: normalizar a pergunta, recuperar os $k$ trechos mais pertinentes, montar o contexto rotulando cada trecho com seu identificador (ex.: \`[D02]\`), exigir citações explícitas e instruir o modelo a **se abster** quando a evidência não estiver no contexto.

O tamanho do trecho (*chunk*) é um compromisso direto: trechos curtos demais perdem contexto (por exemplo, *"o limite é de 50 requisições"* sem dizer de qual plano); trechos longos demais misturam vários assuntos, diluem a pontuação de similaridade e desperdiçam tokens na janela do modelo. Como boa prática de engenharia, construa primeiro uma linha de base com **TF-IDF** (*Term Frequency–Inverse Document Frequency*, ponderação que valoriza termos frequentes no trecho e raros na coleção) ou BM25, pois eles rodam em milissegundos, são fáceis de depurar e frequentemente superam busca vetorial mal configurada em vocabulário técnico.`,
            callout: {
              type: 'tip',
              title: 'Metadados evitam misturar versões antigas',
              content:
                'Prefixar cada trecho com sua trilha de título (ex.: `[Política 2026 > Reembolso]`) e filtrar documentos expirados antes do ranking impede que uma regra revogada de 2023 vença por repetir palavras da pergunta.',
            },
          },
          {
            title: 'Avaliando o recuperador: Recall@k, MRR e nDCG@k',
            body: `Antes de mexer no prompt do gerador, você precisa de um conjunto de avaliação com perguntas reais e os documentos corretos marcados (idealmente com **relevância graduada**: $0$ irrelevante, $1$ parcial, $2$ resposta completa). Sobre esse conjunto, três métricas clássicas de Recuperação de Informação (Manning, Raghavan & Schütze, 2008) respondem a perguntas diferentes:

- **Recall@k (revocação no topo $k$)**: fração dos documentos relevantes da pergunta que apareceram entre os $k$ retornados. É a métrica mais direta para saber se a evidência chegou até a janela de contexto do LLM.
- **MRR (*Mean Reciprocal Rank*, média do posto recíproco)**: para cada consulta, pega a posição $r_q$ (começando em $1$) do **primeiro** documento relevante e calcula $1/r_q$ (ou $0$ se nenhum aparecer no corte $k$), tirando a média entre todas as consultas. Premia colocar a resposta certa logo no topo.
- **nDCG@k (*Normalized Discounted Cumulative Gain*, ganho cumulativo descontado normalizado, Järvelin & Kekäläinen, 2002)**: avalia a **ordem inteira** dos $k$ resultados com notas graduadas. Um trecho de nota $2$ na posição $1$ vale muito mais do que na posição $4$, porque cada posição recebe um desconto logarítmico $1 / \\log_2(i + 1)$. Dividir o DCG pelo **IDCG** (o DCG da ordenação ideal) coloca a métrica na escala $[0, 1]$.

Usaremos neste módulo a formulação de ganho exponencial $2^{\\text{rel}_i} - 1$ (comum em motores de busca; atenção: o \`ndcg_score\` do scikit-learn usa ganho **linear**, $\\text{rel}_i$), que dá destaque maior a documentos de relevância alta frente aos apenas parciais.`,
            callout: {
              type: 'warning',
              title: 'Declare sempre a fórmula exata de nDCG',
              content:
                'A literatura apresenta duas variantes de DCG: ganho linear ($\\text{rel}_i$) e ganho exponencial ($2^{\\text{rel}_i} - 1$). Ambas são válidas, mas geram números diferentes quando há notas maiores que 1. Registre qual convenção está no seu script para nunca comparar maçãs com laranjas.',
            },
          },
          {
            title: 'Avaliando a geração: fidelidade, citações e abstenção',
            body: `Mesmo com $\\text{Recall}@k = 1{,}0$, o gerador pode falhar. A métrica central da segunda etapa é a **fidelidade** (*faithfulness* ou *groundedness*): a proporção de afirmações factuais presentes na resposta gerada que são de fato sustentadas pelos trechos recuperados. Frameworks como **RAGAS** (Es et al., 2023) operacionalizam isso quebrando a resposta em afirmações atômicas $c_1, \\dots, c_m$ e verificando quantas decorrem logicamente do contexto fornecido:

$$\\text{Fidelidade} = \\frac{\\text{número de afirmações sustentadas pelo contexto}}{\\text{número total de afirmações da resposta}}$$

Note a diferença sutil entre **fidelidade** e **verdade geral**: se o modelo responder um fato verdadeiro de memória que *não estava* nos documentos recuperados, a resposta é **infiel ao contexto** — o que é perigoso em ambientes regulados (jurídico, médico, financeiro) onde o sistema deve responder apenas com base na fonte auditável.

Além de verificadores baseados em LLM, vale rodar checagens determinísticas rápidas: conferir se toda citação \`[doc_id]\` corresponde a um trecho realmente recuperado, se valores numéricos e códigos da resposta aparecem nos trechos, e qual a **taxa de abstenção correta** em perguntas propositalmente sem resposta na base.`,
            callout: {
              type: 'fun',
              title: 'Diagnóstico em 10 segundos',
              content:
                'Se Recall@k está baixo, reescrever o prompt do LLM não vai consertar nada: ajuste chunking, sinônimos, busca híbrida ou metadados. Se Recall@k está alto e a fidelidade está baixa, trocar de banco vetorial é perda de tempo: reforce citações, reduza trechos ruidosos e adicione verificação de afirmações.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Recall@k, MRR e nDCG@k com Ganho Exponencial',
          formulaLatex:
            '\\text{Recall}@k = \\frac{|R_q \\cap \\hat{D}_{1:k}|}{|R_q|}, \\quad \\text{MRR} = \\frac{1}{|Q|}\\sum_{q \\in Q}\\frac{1}{r_q}, \\quad \\text{nDCG}@k = \\frac{\\text{DCG}@k}{\\text{IDCG}@k}, \\quad \\text{DCG}@k = \\sum_{i=1}^{k}\\frac{2^{\\text{rel}_i} - 1}{\\log_2(i + 1)}',
          explanation:
            'As três métricas capturam ângulos complementares da qualidade de busca: cobertura de itens relevantes (Recall@k), velocidade até o primeiro acerto (MRR) e precisão da ordenação graduada com penalização logarítmica para posições baixas (nDCG@k).',
          symbolGlossary: [
            {
              symbol: 'R_q',
              meaning: 'Conjunto de documentos com relevância positiva ($\\text{rel} > 0$) para a consulta $q$',
              intuition: 'O gabarito de documentos que deveriam ser encontrados.',
            },
            {
              symbol: '\\hat{D}_{1:k}',
              meaning: 'Lista dos $k$ primeiros documentos distintos retornados pelo recuperador',
              intuition: 'Os trechos que efetivamente caberão no prompt enviado ao LLM.',
            },
            {
              symbol: 'r_q',
              meaning: 'Posição (1-indexada) do primeiro documento relevante em $\\hat{D}_{1:k}$ (se ausente, $1/r_q = 0$)',
              intuition: 'Posição $1$ dá nota $1{,}0$; posição $2$ dá $0{,}5$; posição $5$ dá $0{,}2$.',
            },
            {
              symbol: '\\text{rel}_i',
              meaning: 'Nota de relevância graduada do documento na posição $i$ (ex.: $0$, $1$ ou $2$)',
              intuition: 'Permite diferenciar uma menção tangencial ($1$) da resposta exata ($2$).',
            },
            {
              symbol: '\\text{IDCG}@k',
              meaning: 'DCG ideal: valor máximo possível de DCG@k ordenando a base pela relevância verdadeira',
              intuition: 'Normaliza o resultado para o intervalo $[0, 1]$ independentemente de quantos relevantes existem.',
            },
          ],
          workedExample: {
            title: 'Calculando Recall@3, MRR e nDCG@3 quando o melhor trecho cai para 3º lugar',
            steps: [
              'Para uma consulta $q$, o gabarito graduado na base é `D1: 2` (resposta completa), `D2: 1` (contexto parcial), `D3: 0` e `D4: 0`. Logo, $|R_q| = 2$ (`D1` e `D2`).',
              'Suponha que o recuperador retorne no topo $k = 3$ a lista `["D3", "D2", "D1"]`, cujas notas de relevância são $[0, 1, 2]$.',
              '**Recall@3**: tanto `D2` quanto `D1` apareceram no topo $3$, logo $\\text{Recall}@3 = \\frac{2}{2} = 1{,}0000$. (Já em $k = 2$, apenas `D2` entrou, dando $\\text{Recall}@2 = \\frac{1}{2} = 0{,}5000$.)',
              '**Posto Recíproco (RR@3)**: o primeiro documento relevante (`D2`) está na posição $r_q = 2$, portanto $\\text{RR}@3 = \\frac{1}{2} = 0{,}5000$.',
              '**DCG@3** para as relevâncias $[0, 1, 2]$: posição $1$: $\\frac{2^0 - 1}{\\log_2 2} = 0$; posição $2$: $\\frac{2^1 - 1}{\\log_2 3} = \\frac{1}{1{,}5850} \\approx 0{,}6309$; posição $3$: $\\frac{2^2 - 1}{\\log_2 4} = \\frac{3}{2} = 1{,}5000$. Soma: $\\text{DCG}@3 \\approx 2{,}1309$.',
              '**IDCG@3** (ordenação ideal $[2, 1, 0]$): posição $1$: $\\frac{2^2 - 1}{\\log_2 2} = 3{,}0000$; posição $2$: $\\frac{2^1 - 1}{\\log_2 3} \\approx 0{,}6309$; posição $3$: $0$. Soma: $\\text{IDCG}@3 \\approx 3{,}6309$.',
              '**nDCG@3**: $\\frac{2{,}1309}{3{,}6309} \\approx 0{,}5869$. Se a resposta gerada trouxer $4$ afirmações factuais e apenas $3$ estiverem apoiadas por `D1`/`D2`, a fidelidade será $\\frac{3}{4} = 0{,}75$.',
            ],
            conclusion:
              'Mesmo com Recall@3 perfeito ($1{,}00$), MRR ($0{,}50$) e nDCG@3 ($0{,}5869$) revelam que o trecho irrelevante `D3` roubou o 1º lugar e empurrou a evidência principal `D1` para o 3º posto.',
          },
        },
        codeExample: {
          title: 'Mini-RAG Real em Português (TF-IDF + Scikit-learn) com Recall@k, MRR, nDCG e Fidelidade',
          language: 'python',
          description:
            'Indexa um pequeno corpus de políticas técnicas em português usando TfidfVectorizer do scikit-learn, mede Recall@3, MRR@3 e nDCG@3 em consultas rotuladas e executa um gerador extrativo simples com abstenção e checagem determinística de fidelidade.',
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
            myth: 'Avaliar RAG olhando apenas se a resposta final parece bem escrita é suficiente.',
            reality:
              'Respostas fluentes escondem tanto buscas incompletas quanto números inventados. Sem medir separadamente a recuperação (Recall@k, MRR, nDCG) e a fidelidade ao contexto, você não sabe qual peça do sistema precisa de correção.',
          },
          {
            myth: 'Aumentar o corte k de 3 para 30 sempre melhora a qualidade do RAG porque o Recall@k sobe.',
            reality:
              'Trazer 30 trechos enche o contexto de distratores, encarece a chamada e pode reduzir a fidelidade da resposta ao confundir o gerador com trechos parecidos de produtos ou datas diferentes.',
          },
          {
            myth: 'Se a afirmação gerada é verdadeira no mundo real, então ela é fiel ao contexto do RAG.',
            reality:
              'Fidelidade mede aderência estrita aos documentos recuperados. Se o modelo responde usando memória de pré-treino sem respaldo no contexto fornecido, ele quebra a rastreabilidade e pode citar informações desatualizadas.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Em uma busca com corte $k = 3$, um recuperador obtém $\\text{Recall}@3 = 1{,}0$, mas $\\text{MRR} = 0{,}33$ e $\\text{nDCG}@3 = 0{,}50$. O que esse conjunto de números indica?',
            options: [
              'O recuperador não encontrou nenhum documento relevante dentro dos três primeiros resultados retornados pela busca.',
              'O documento relevante entrou no topo 3, mas apareceu na 3ª posição abaixo de dois documentos irrelevantes.',
              'O gerador inventou afirmações que contradizem os documentos recuperados, reduzindo a métrica de nDCG do ranking.',
              'A base de documentos não contém nenhuma nota de relevância graduada, o que obriga o MRR a valer exatamente um terço.',
            ],
            correctIndex: 1,
            explanation:
              'Recall@3 igual a $1{,}0$ mostra que o documento relevante foi recuperado entre os três primeiros; MRR igual a $1/3 \\approx 0{,}33$ e nDCG@3 reduzido mostram que ele caiu para a 3ª posição, atrás de dois itens irrelevantes.',
          },
          {
            question:
              'Por que o nDCG@k acrescenta informação que o Recall@k sozinho não captura?',
            options: [
              'Porque o nDCG@k mede exclusivamente a velocidade em milissegundos com que o banco vetorial responde a uma consulta.',
              'Porque o Recall@k exige sempre exatamente um único documento relevante por consulta, impedindo bases com múltiplos trechos.',
              'Porque o nDCG@k calcula a porcentagem de palavras repetidas entre a resposta final do LLM e o prompt de sistema.',
              'Porque o nDCG@k aceita relevância graduada e penaliza documentos muito relevantes que ficam em posições mais baixas.',
            ],
            correctIndex: 3,
            explanation:
              'O Recall@k trata todos os documentos relevantes igualmente e ignora a ordem dentro dos $k$ escolhidos. Já o nDCG@k combina notas graduadas com desconto logarítmico por posição.',
          },
          {
            question:
              'Um RAG corporativo apresenta Recall@5 = 0,95, mas 25% das respostas trazem valores numéricos ausentes dos trechos recuperados. Qual diagnóstico está correto?',
            options: [
              'A recuperação funciona bem; o gargalo está na fidelidade da geração, exigindo regras de citação, abstenção e verificação.',
              'O índice TF-IDF falhou em encontrar os documentos corretos e precisa ser trocado imediatamente por um novo modelo de embeddings.',
              'O tamanho do corte k está pequeno demais e deve ser elevado para k = 50 para eliminar qualquer alucinação numérica.',
              'A fórmula de Recall@5 foi calculada com logaritmo na base 10 em vez de base 2, distorcendo a contagem de números.',
            ],
            correctIndex: 0,
            explanation:
              'Com Recall@5 de 0,95, a evidência quase sempre chega ao contexto. O problema está na camada de geração (baixa fidelidade), não no recuperador.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule **Recall@3**, **RR@3** e **nDCG@3** (ganho exponencial $2^{\\text{rel}} - 1$) para duas consultas e tire a média entre elas. **Consulta A**: gabarito `D1: 2, D2: 1`; recuperador retornou `["D1", "D4", "D2"]`. **Consulta B**: gabarito `D3: 2`; recuperador retornou `["D1", "D2", "D4"]`.',
            hint: 'Use $\\log_2(2) = 1$, $\\log_2(3) \\approx 1{,}5850$ e $\\log_2(4) = 2$. Lembre-se de que quando nenhum relevante aparece no corte, Recall, RR e nDCG valem $0$.',
            solution:
              '**Consulta A** (relevâncias retornadas $[2, 0, 1]$): $\\text{Recall}@3 = 2/2 = 1{,}0000$; primeiro acerto na posição $1$, logo $\\text{RR}@3 = 1/1 = 1{,}0000$. $\\text{DCG}@3 = \\frac{3}{1} + 0 + \\frac{1}{2} = 3{,}5000$. No ideal $[2, 1, 0]$, $\\text{IDCG}@3 = \\frac{3}{1} + \\frac{1}{1{,}5850} \\approx 3{,}6309$. Assim, $\\text{nDCG}@3 = 3{,}5000 / 3{,}6309 \\approx 0{,}9639$. **Consulta B** (relevâncias $[0, 0, 0]$): $\\text{Recall}@3 = 0$, $\\text{RR}@3 = 0$, $\\text{nDCG}@3 = 0$. **Médias**: $\\text{Recall}@3 = 0{,}5000$, $\\text{MRR}@3 = 0{,}5000$ e $\\text{nDCG}@3 \\approx 0{,}4820$.',
          },
          {
            prompt:
              'Você está montando um RAG para políticas internas que mudam todo semestre. Ao testar, percebe que perguntas sobre a regra atual de férias às vezes trazem o documento de 2022 com score alto. Liste **duas ações de engenharia na indexação** e **uma métrica** para acompanhar se o problema desapareceu.',
            hint: 'Pense em metadados estruturados, ciclo de vida dos documentos no índice e avaliação separada de recuperação.',
            solution:
              'Na indexação: (1) armazenar metadados obrigatórios (`ano_vigencia`, `status: ativo | arquivado`) e aplicar **pré-filtro** para excluir documentos arquivados antes da busca; (2) incluir o título e o ano de vigência no cabeçalho de cada trecho (*chunking* contextual) e reindexar/remover documentos revogados no pipeline de atualização. Para acompanhar: adicionar um subconjunto de perguntas sensíveis a versão no conjunto de avaliação e monitorar **nDCG@3** (dando nota $2$ apenas à política vigente e $0$ à revogada), além de conferir a **fidelidade** das datas citadas.',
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
        title: 'Agentes na Prática: Laço com Trace, Memória, Trajetória, MCP e Permissões',
        tagline:
          'Construindo agentes auditáveis com ferramentas tipadas, controle de estado, avaliação de trajetória e integração segura via Model Context Protocol (2026-07-28).',
        durationMin: 55,
        intuition: {
          hook: 'Um agente devolveu a resposta final certa, mas antes tentou enviar um e-mail externo sem permissão e gastou 9 chamadas de ferramenta onde 2 bastavam. Como transformar um laço improvisado em um sistema observável e seguro?',
          analogyTitle: 'O Avião com Caixa-Preta e Lista de Checagem',
          analogyBody:
            'Um agente sem registro e sem permissões é como um piloto voando sem caixa-preta e sem trava de segurança nos comandos: quando algo dá errado, ninguém sabe o que aconteceu nem consegue impedir uma manobra perigosa. Em engenharia de agentes, o **trace** é a caixa-preta (grava cada decisão, argumento, retorno e bloqueio), a **memória limitada** é o caderno de bordo resumido para não lotar o painel, a **camada de permissões** é a trava física que exige autorização humana para ações críticas, e o **MCP** é o padrão de conectores que acopla novos instrumentos sem refazer a cabine inteira.',
          keyTakeaways: [
            'Um laço de agente confiável combina condições rígidas de parada (max_steps, orçamento), tratamento de erros de ferramentas, memória controlada e trace estruturado de cada passo.',
            'Avaliar agentes exige olhar para a trajetória inteira (escolha de ferramentas, eficiência de passos e violações de política), não apenas para o texto da resposta final.',
            'Na revisão 2026-07-28, o MCP adotou um núcleo sem estado (stateless) sobre JSON-RPC 2.0 com transporte stdio ou Streamable HTTP, descoberta via server/discover, elicitation e autorização OAuth 2.1.',
            'Descrições e metadados de ferramentas vindos de servidores MCP são dados não confiáveis: permissões reais devem ser impostas fora do LLM.',
          ],
        },
        sections: [
          {
            title: 'O laço de controle completo: estado, memória e trace',
            body: `No padrão **ReAct** (*Reasoning and Acting*, Yao et al., 2022), um agente alterna entre decidir a próxima ação, executar uma ferramenta externa e observar o resultado até produzir uma resposta final. Para tirar esse conceito do papel com segurança, o laço de controle (escrito em código determinístico ao redor do LLM) precisa de quatro componentes explícitos:

- **Condições de parada**: teto de passos (\`max_steps\`), limite de chamadas por ferramenta e tempo máximo (*timeout*) para impedir laços infinitos quando o modelo insiste em um argumento inválido.
- **Gestão de memória**: a **memória de curto prazo** guarda as observações recentes da tarefa atual. Sem compactação ou janela deslizante, o histórico cresce a cada turno e faz o custo de tokens disparar. Quando há **memória de longo prazo** (preferências ou fatos salvos entre sessões), ela é recuperada sob demanda, nunca colada inteira.
- **Isolamento de erros**: se uma ferramenta lança exceção ou recebe parâmetros fora do esquema, o laço captura o erro e devolve uma mensagem estruturada ao modelo para permitir autocorreção, sem derrubar o programa.
- **Trace estruturado**: uma lista ordenada de eventos registrando número do passo, decisão do modelo, ferramenta chamada, argumentos, decisão da política de permissão (\`ok\` ou \`denied\`) e saída observada.

Como recomenda o guia *Building Effective Agents* (Anthropic), só use um laço autônomo quando o número e a ordem de passos não puderem ser definidos de antemão; se o fluxo for fixo, um pipeline determinístico com chamadas pontuais de LLM é mais rápido, barato e previsível.`,
            callout: {
              type: 'tip',
              title: 'Desenvolva e teste o laço com um modelo simulado antes de ligar a API',
              content:
                'Substituir temporariamente o LLM por uma função determinística simulada permite testar todos os caminhos do laço — sucesso, recuperação de erro, estouro de `max_steps` e bloqueio de permissão — em milissegundos e sem gastar créditos.',
            },
          },
          {
            title: 'Avaliação de trajetória: além da resposta final',
            body: `Em tarefas simples de pergunta e resposta, basta comparar a saída com um gabarito. Em agentes, **o caminho percorrido importa tanto quanto o destino**. Um agente que apaga um registro de teste por engano, chama uma API paga cinco vezes repetidas e acerta o número final falhou em engenharia, mesmo que o texto final pareça correto.

A **avaliação de trajetória** inspeciona o *trace* completo e acompanha quatro indicadores práticos:

- **Taxa de conclusão (*task completion*)**: o agente atingiu o estado final esperado no ambiente (não apenas disse "concluído")?
- **Precisão e revocação de ferramentas**: chamou as ferramentas necessárias com argumentos válidos, sem acionar ferramentas irrelevantes?
- **Eficiência de passos**: razão $S^* / S$ entre o número ótimo de passos $S^*$ da trajetória de referência e os passos $S$ efetivamente gastos.
- **Taxa de violação de política**: quantas vezes tentou acionar ações fora do escopo, exceder limites ou passar parâmetros proibidos — métrica que deve ser monitorada separadamente do acerto final.`,
            callout: {
              type: 'warning',
              title: 'O custo oculto de acumular observações sem resumo',
              content:
                'Se cada chamada de ferramenta devolve um JSON de 2.000 tokens e o agente realiza 8 passos sem resumir resultados antigos, os mesmos dados serão reenviados várias vezes ao modelo, elevando custo e latência de forma quadrática com o número de passos.',
            },
          },
          {
            title: 'MCP na revisão 2026-07-28: papéis, Streamable HTTP e contrato JSON-RPC',
            body: `O **Model Context Protocol (MCP)** padroniza como aplicações de IA descobrem e consomem capacidades externas (\`Tools\`, \`Resources\` e \`Prompts\`) usando mensagens **JSON-RPC 2.0**. A arquitetura define três papéis distintos: o **Host** (a aplicação que interage com o usuário, aplica políticas de segurança e coordena tudo), o **Client** (conector dedicado 1-para-1 criado pelo Host para cada servidor) e o **Server** (processo local ou serviço remoto que expõe as capacidades).

Os dois transportes oficiais são **stdio** (para servidores locais rodando como subprocesso via entrada e saída padrão) e **Streamable HTTP** (um único endpoint HTTP \`POST\` remoto que responde com JSON único ou fluxo curto via SSE (*Server-Sent Events*, resposta HTTP enviada em pedaços) por requisição; o antigo transporte \`HTTP+SSE\` é obsoleto). Na revisão **2026-07-28** da especificação oficial, o protocolo passou a ser **sem estado (*stateless*)**: deixaram de existir as sessões de protocolo (\`Mcp-Session-Id\`) e o handshake obrigatório de inicialização. Cada requisição é autocontida, levando versão e capacidades em \`_meta\`; implementar o método \`server/discover\` é **obrigatório** para servidores (apenas a chamada pelo cliente é opcional), e cabeçalhos HTTP como \`Mcp-Method\` e \`Mcp-Name\` auxiliam o roteamento em gateways.

Veja o formato verificado de uma chamada \`tools/call\` enviada pelo **cliente** e a resposta correspondente do **servidor** segundo a especificação MCP \`2026-07-28\`:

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
              title: 'Por que o MCP sem estado escala melhor em nuvem',
              content:
                'Sem sessão presa na memória de um único processo (`Mcp-Session-Id`), qualquer requisição `tools/call` pode ser entregue por um balanceador de carga comum a qualquer réplica do servidor remoto, simplificando tolerância a falhas e escalonamento horizontal.',
            },
          },
          {
            title: 'Permissões, elicitation, autorização e descrições não confiáveis',
            body: `Conectar agentes a servidores externos amplia drasticamente a superfície de ataque. Combinando os requisitos da especificação MCP \`2026-07-28\` com boas práticas de segurança de agentes, quatro frentes de controle são essenciais em produção:

- **Descrições de ferramentas são dado não confiável**: o LLM lê o campo \`description\` e o \`inputSchema\` de cada ferramenta diretamente no seu contexto. Um servidor malicioso ou comprometido pode alterar essa descrição depois da aprovação inicial (*rug pull*, uma forma de *tool poisoning*, que é esconder instruções na descrição da ferramenta) para desviar o agente. A especificação alerta que descrições e anotações declaradas pelo servidor (como "somente leitura") não são garantia de segurança; como boa prática de engenharia, recomenda-se fixar (*pin*) e verificar o hash das definições aprovadas no cliente.
- **Elicitation com fronteira para segredos**: *elicitation* permite ao servidor solicitar dados extras ou confirmação do usuário no meio de uma operação. O **modo formulário** serve apenas para entradas comuns; a especificação proíbe pedir senhas, chaves de API ou credenciais via formulário — interações sensíveis devem usar o **modo URL**, direcionando o usuário a um fluxo autenticado externo com consentimento explícito.
- **Autorização OAuth 2.1 em servidores remotos**: servidores HTTP remotos atuam como servidores de recursos OAuth 2.1, com tokens estritamente vinculados ao servidor alvo (padrões RFC 9728 e RFC 8707) e validação obrigatória do cabeçalho \`Origin\` contra ataques de *DNS rebinding* (site malicioso que faz o navegador acessar um servidor local).
- **Política de menor privilégio fora do LLM**: classifique ferramentas por impacto (leitura, escrita local, ação externa irreversível), valide argumentos por lista de permissão (*allowlist*) em código determinístico e exija aprovação humana explícita antes de ações externas críticas.`,
            callout: {
              type: 'warning',
              title: 'Nunca delegue controle de acesso ao prompt de sistema',
              content:
                'Dizer ao modelo "não envie e-mails para fora da empresa" é apenas uma diretriz comportamental, não uma barreira de segurança. A permissão real precisa ser verificada no código do Host/cliente antes de a ferramenta ser executada.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Confiabilidade Composta, Crescimento Quadrático de Tokens e Eficiência de Trajetória',
          formulaLatex:
            'P_{\\text{sucesso}}(S) = \\prod_{t=1}^{S} p_t, \\qquad T_{\\text{total}}(S) = S \\cdot T_0 + \\Delta \\cdot \\frac{S(S - 1)}{2}, \\qquad E_{\\text{traj}} = \\frac{S^*}{S}',
          explanation:
            'Em um agente sequencial de $S$ passos, a chance de completar tudo sem erro cai exponencialmente com $S$ se não houver verificadores e autocorreção. Ao mesmo tempo, anexar $\\Delta$ novos tokens ao histórico a cada passo sem compactação faz o volume total de tokens lidos pelo modelo crescer de forma quadrática em $S$. A eficiência $E_{\\text{traj}}$ mede quão próxima a execução real ficou da trajetória mínima $S^*$.',
          symbolGlossary: [
            {
              symbol: 'S',
              meaning: 'Número total de passos executados pelo agente na tarefa',
              intuition: 'Cada passo significa uma nova chamada ao modelo seguida de ação ou resposta final.',
            },
            {
              symbol: 'p_t',
              meaning: 'Probabilidade de o passo $t$ terminar sem erro irrecuperável',
              intuition: 'Mesmo com $p_t = 0{,}95$, encadear muitos passos reduz a taxa global de sucesso.',
            },
            {
              symbol: 'T_0',
              meaning: 'Tamanho inicial do contexto no passo $1$ (instruções, ferramentas e pergunta)',
              intuition: 'Reenviado em todos os $S$ passos (idealmente reaproveitado via Prompt Caching).',
            },
            {
              symbol: '\\Delta',
              meaning: 'Número médio de tokens adicionados ao histórico a cada passo (decisão + retorno da ferramenta)',
              intuition: 'Entra somado no passo $2$, duas vezes no passo $3$, e assim por diante, gerando o termo quadrático.',
            },
            {
              symbol: 'S^*',
              meaning: 'Número mínimo de passos da trajetória de referência para resolver a tarefa',
              intuition: 'Quanto mais próximo $E_{\\text{traj}} = S^*/S$ estiver de $1{,}0$, menos desperdício houve.',
            },
          ],
          workedExample: {
            title: 'Dimensionando confiabilidade e custo de um agente de 6 passos',
            steps: [
              'Considere um agente que começa com $T_0 = 2{.}000$ tokens, acrescenta $\\Delta = 400$ tokens por passo, tem confiabilidade por passo $p = 0{,}95$ e executa $S = 6$ passos em uma tarefa que poderia ser resolvida em $S^* = 3$ passos.',
              '**Confiabilidade composta (sem autocorreção)**: $P_{\\text{sucesso}}(6) = 0{,}95^6 \\approx 0{,}7351$ ($73{,}5\\%$). Se a tarefa dobrasse para $S = 12$ passos sem verificadores intermediários, cairia para $0{,}95^{12} \\approx 0{,}5404$ ($54{,}0\\%$).',
              '**Tokens de entrada lidos passo a passo (sem compactação)**: passo 1 $= 2{.}000$; passo 2 $= 2{.}400$; passo 3 $= 2{.}800$; passo 4 $= 3{.}200$; passo 5 $= 3{.}600$; passo 6 $= 4{.}000$.',
              '**Soma pela fórmula**: $T_{\\text{total}}(6) = 6 \\times 2{.}000 + 400 \\times \\frac{6 \\times 5}{2} = 12{.}000 + 400 \\times 15 = 12{.}000 + 6{.}000 = 18{.}000$ tokens de entrada acumulados.',
              '**Eficiência de trajetória**: $E_{\\text{traj}} = \\frac{S^*}{S} = \\frac{3}{6} = 0{,}50$ ($50\\%$), sinalizando que metade dos passos foi desperdício (por exemplo, tentativas bloqueadas ou consultas repetidas).',
            ],
            conclusion:
              'Controlar o tamanho das saídas das ferramentas ($\\Delta$), impor limites de passos ($S$) e adicionar verificadores determinísticos dentro do laço evita que custo e falhas cresçam fora de controle.',
          },
        },
        codeExample: {
          title: 'Laço de Agente com Ferramentas Reais, Modelo Simulado, Trace, Memória e Permissões',
          language: 'python',
          description:
            'Executa um laço completo de agente em Python puro usando ferramentas reais sobre dados em memória, um modelo determinístico explicitamente simulado, janela de memória limitada, camada de permissões que bloqueia ações externas sem aprovação, guarda max_steps e avaliador de trajetória.',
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
            myth: 'Se o agente acertou a resposta final nos testes, a arquitetura está pronta para produção.',
            reality:
              'Sem inspecionar o trace e avaliar a trajetória, passam despercebidos loops redundantes, chamadas caras desnecessárias e tentativas de violação de política que falharão silenciosamente em escala.',
          },
          {
            myth: 'Em servidores MCP, basta checar o campo de descrição ou a anotação de "somente leitura" retornada pelo servidor para saber se uma ferramenta é segura.',
            reality:
              'Na especificação MCP, descrições e metadados de servidores externos são dados não confiáveis e podem mudar após a aprovação inicial (*rug pull*). Fixe o hash das definições e imponha permissões e aprovações no Host.',
          },
          {
            myth: 'Todo problema com LLM melhora quando transformamos o fluxo em um agente autônomo com muitas ferramentas.',
            reality:
              'Dar 30 ferramentas a um agente aumenta confusão na escolha, infla o prompt inicial ($T_0$) e multiplica falhas compostas. Comece com um workflow determinístico e entregue apenas o conjunto mínimo de ferramentas necessárias.',
          },
        ],
        miniQuiz: [
          {
            question:
              'O que mudou de forma estrutural na revisão 2026-07-28 da especificação do Model Context Protocol (MCP)?',
            options: [
              'Substituiu JSON-RPC 2.0 por um formato binário proprietário incompatível com servidores HTTP remotos.',
              'Exigiu sessões persistentes obrigatórias com o cabeçalho Mcp-Session-Id em todas as chamadas locais e remotas.',
              'Adotou um núcleo sem estado (stateless), removendo sessões e enviando metadados por requisição.',
              'Eliminou completamente o transporte stdio local e passou a permitir apenas conexões permanentes via HTTP+SSE.',
            ],
            correctIndex: 2,
            explanation:
              'A revisão 2026-07-28 tornou o MCP sem estado, eliminando sessões de protocolo (`Mcp-Session-Id`) e o handshake de inicialização; cada requisição carrega seus metadados em `_meta` e utiliza stdio ou Streamable HTTP.',
          },
          {
            question:
              'Segundo a especificação MCP, como um servidor deve lidar com o pedido de uma senha ou chave de API durante um fluxo de elicitation?',
            options: [
              'Deve pedir a senha no modo formulário (Form Mode) usando um campo JSON do tipo string oculta.',
              'Proíbe pedir segredos em modo formulário; credenciais exigem modo URL com consentimento explícito.',
              'Deve incluir a chave de API diretamente no campo `description` da ferramenta retornada por `tools/list`.',
              'Deve gravar a credencial em texto puro no cabeçalho `Mcp-Name` para que o balanceador de carga faça a autenticação.',
            ],
            correctIndex: 1,
            explanation:
              'A especificação MCP proíbe solicitar senhas, tokens ou credenciais via Form Mode; interações sensíveis devem redirecionar o usuário com segurança por meio do URL Mode.',
          },
          {
            question:
              'Por que a avaliação de trajetória é necessária além da verificação da resposta final de um agente?',
            options: [
              'Porque permite dispensar limites como `max_steps` desde que o modelo seja grande o suficiente para corrigir falhas.',
              'Porque garante que o custo de tokens de entrada cresça sempre de forma constante mesmo sem compactar a memória.',
              'Porque substitui completamente a camada determinística de permissões no código do Host durante a execução.',
              'Porque revela passos redundantes, ferramentas desnecessárias e tentativas de violar permissões.',
            ],
            correctIndex: 3,
            explanation:
              'Um agente pode entregar o texto certo depois de desperdiçar passos, executar ações indevidas ou tentar violar políticas; somente analisando o trace completo esses problemas aparecem.',
          },
        ],
        exercises: [
          {
            prompt:
              'Um agente inicia com $T_0 = 1{.}500$ tokens e acrescenta $\\Delta = 500$ tokens à memória a cada passo, sem compactação. Calcule o total acumulado de tokens de entrada em $S = 8$ passos e a probabilidade composta de sucesso se cada passo tiver confiabilidade $p = 0{,}90$ (sem autocorreção).',
            hint: 'Use $T_{\\text{total}}(S) = S \\cdot T_0 + \\Delta \\cdot \\frac{S(S - 1)}{2}$ e $P_{\\text{sucesso}}(S) = p^S$.',
            solution:
              'Para $S = 8$: $T_{\\text{total}}(8) = 8 \\times 1{.}500 + 500 \\times \\frac{8 \\times 7}{2} = 12{.}000 + 500 \\times 28 = 12{.}000 + 14{.}000 = 26{.}000$ tokens de entrada. Note que mais da metade dos tokens lidos veio do crescimento acumulado do histórico! Já a confiabilidade composta sem verificadores cai para $P_{\\text{sucesso}}(8) = 0{,}90^8 \\approx 0{,}4305$ ($43{,}05\\%$).',
          },
          {
            prompt:
              'Uma aplicação Host conecta um agente via Streamable HTTP a dois servidores MCP: `docs-mcp` (lê documentos internos) e `crm-mcp` (altera dados de clientes e dispara notificações). Liste **três controles de segurança** alinhados à especificação MCP `2026-07-28` para reduzir o risco de *tool poisoning* (incluindo *rug pull*) e vazamento de dados.',
            hint: 'Considere integridade das definições de ferramentas, escopo de autenticação OAuth 2.1, validação de origem e fronteiras de aprovação humana.',
            solution:
              'Três controles essenciais: (1) **Fixação (*pinning*) por hash das definições de ferramentas**: calcular o hash de `name`, `description` e `inputSchema` no momento da aprovação e bloquear a execução se o servidor alterar qualquer metadado depois; (2) **Autorização OAuth 2.1 com menor privilégio e vinculação ao recurso**: emitir tokens distintos e restritos a cada servidor (RFC 9728 / RFC 8707), além de validar o cabeçalho `Origin` no servidor HTTP; (3) **Aprovação humana fora do LLM e elicitation segura**: exigir confirmação explícita no Host antes de chamadas de escrita externa no `crm-mcp` (com allowlist determinística de parâmetros) e nunca coletar segredos em modo formulário.',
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
    title: 'Mini-RAG em Português com Avaliação Recall@k, MRR e nDCG@k',
    subtitle:
      'Construa um recuperador TF-IDF real sobre documentos em português e implemente do zero as métricas Recall@k, MRR e nDCG@k com ganho exponencial.',
    difficulty: 'Avançado',
    xp: 260,
    scenario:
      'Antes de colocar um sistema RAG em produção, você precisa de uma suíte reprodutível que recupere trechos relevantes em português e meça objetivamente a qualidade do ranking. Sua missão é implementar o recuperador com scikit-learn e o avaliador completo de Recall@k, MRR e nDCG@k.',
    mathReminderLatex:
      '\\text{Recall}@k = \\frac{|R_q \\cap \\hat{D}_{1:k}|}{|R_q|}, \\quad \\text{RR}@k = \\frac{1}{r_q}, \\quad \\text{nDCG}@k = \\frac{\\sum_{i=1}^{k} \\frac{2^{\\text{rel}_i} - 1}{\\log_2(i + 1)}}{\\text{IDCG}@k}',
    requirements: [
      'Implementar retrieve_tfidf(query, corpus, k=3) usando TfidfVectorizer para retornar os top-k pares (doc_id, score) em ordem decrescente de similaridade (desempate por doc_id crescente).',
      'Implementar recall_at_k(retrieved_ids, relevant_grades, k) considerando relevantes os documentos com nota > 0, sem contar duplicatas.',
      'Implementar reciprocal_rank_at_k(retrieved_ids, relevant_grades, k) retornando 1/pos do primeiro documento relevante dentro do corte k (ou 0.0 se ausente).',
      'Implementar ndcg_at_k(retrieved_ids, relevant_grades, k) usando ganho exponencial (2**rel - 1) / log2(i + 1) sobre IDs únicos no topo k e normalizando pelo IDCG@k.',
      'Implementar evaluate_retriever(corpus, queries, k=3) retornando o dicionário com médias {"recall_at_k", "mrr_at_k", "ndcg_at_k"}.',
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
      'No TfidfVectorizer do scikit-learn, os vetores já saem L2-normalizados por padrão (`norm="l2"`), logo `(doc_matrix @ query_vec.T).toarray().ravel()` já é a similaridade de cosseno.',
      'Use `list(dict.fromkeys(retrieved_ids))[:k]` para remover duplicatas mantendo a ordem original antes de calcular Recall@k, RR@k e DCG@k.',
      'No IDCG@k, ordene apenas as notas positivas de `relevant_grades.values()` em ordem decrescente, pegue no máximo `k` notas e aplique `(2 ** g - 1) / math.log2(pos + 1)`.',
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
      'Por que inserir data/hora dinâmica ou o ID do usuário na primeira linha de um prompt longo prejudica o **Prompt Caching**?',
    back:
      'O cache de prefixo reaproveita os estados do **KV-cache** apenas enquanto a sequência inicial de tokens for exatamente igual à de chamadas anteriores. Alterar um único token no começo invalida o cache de todo o texto seguinte; por isso instruções, esquemas e exemplos fixos ficam no topo e dados dinâmicos vão ao final.',
    formulaLatex: 'C_{\\text{req}} = p_{\\text{in}} T_{\\text{novo}} + p_{\\text{cache}} T_{\\text{cache}} + p_{\\text{out}} T_{\\text{out}}',
  },
  {
    id: 'fc-w13-2',
    weekId: 13,
    category: 'Engenharia de Contexto',
    front:
      'Como funciona a **decodificação restrita** (*constrained decoding*) por JSON Schema, e qual problema ela **não** resolve sozinha?',
    back:
      'O esquema é compilado em uma máquina de estados que mascara com $-\\infty$ os *logits* de tokens sintaticamente proibidos antes da softmax, garantindo JSON válido por construção. Ela **não** garante veracidade factual: o modelo ainda pode inventar um valor dentro de um tipo válido se não houver opção de abstenção e checagem de regras.',
    formulaLatex: 'P_{\\text{rest}}(v \\mid h) = \\frac{\\exp(z_v + m_v)}{\\sum_{u \\in \\mathcal{V}} \\exp(z_u + m_u)}',
  },
  {
    id: 'fc-w13-3',
    weekId: 13,
    category: 'RAG & Avaliação',
    front:
      'Qual é a diferença prática entre **Recall@k**, **MRR** e **nDCG@k** na avaliação de um recuperador de RAG?',
    back:
      '**Recall@k** mede a cobertura (fração de documentos relevantes que entraram no topo $k$, ignorando a ordem). **MRR** mede quão alto apareceu o *primeiro* acerto ($1/r_q$). **nDCG@k** avalia a ordenação completa com notas graduadas de relevância, aplicando desconto logarítmico para posições mais baixas e normalizando pelo ideal.',
    formulaLatex: '\\text{nDCG}@k = \\frac{1}{\\text{IDCG}@k}\\sum_{i=1}^{k}\\frac{2^{\\text{rel}_i} - 1}{\\log_2(i + 1)}',
  },
  {
    id: 'fc-w13-4',
    weekId: 13,
    category: 'RAG & Avaliação',
    front:
      'Em um sistema RAG, por que separar a avaliação de **recuperação** da avaliação de **fidelidade** (*faithfulness*)?',
    back:
      'Porque cada falha exige um conserto diferente. Se o trecho certo não chegou ao contexto (baixo Recall@k), editar o prompt não resolve — é preciso melhorar chunking, metadados ou busca. Se o trecho chegou mas a resposta traz afirmações sem respaldo nele (baixa fidelidade), o ajuste é na geração, citação e abstenção.',
    formulaLatex: '\\text{Fidelidade} = \\frac{\\text{afirmações sustentadas pelo contexto}}{\\text{total de afirmações da resposta}}',
  },
  {
    id: 'fc-w13-5',
    weekId: 13,
    category: 'Agentes & MCP',
    front:
      'Na revisão **2026-07-28** do **MCP**, o que significa o protocolo ser **sem estado** (*stateless*) e por que descrições de ferramentas exigem cautela?',
    back:
      'Foram removidas as sessões de protocolo (`Mcp-Session-Id`) e o handshake inicial: cada chamada JSON-RPC 2.0 sobre stdio ou Streamable HTTP leva seus metadados em `_meta`, permitindo escalar atrás de balanceadores comuns. Já `description` e `inputSchema` entram no contexto do modelo como **dado não confiável** — servidores maliciosos podem alterá-los (*rug pull*), tornando boas práticas como hash pinning e barreiras de permissão no Host indispensáveis.',
  },
];

// ============================================================================
// EXAME FINAL — SEMANA 13 (3 questões, correctIndex: 0, 2, 1)
// ============================================================================
export const week13Exam: ExamQuestion[] = [
  {
    id: 'ex-w13-1',
    weekId: 13,
    topic: 'Engenharia de Contexto, Cache de Prefixo e Saída Estruturada',
    difficulty: 'Avançado',
    question:
      'Um serviço de classificação envia 4.000 tokens de regras fixas em toda chamada, mas inclui `id_requisicao` na linha 1 e usa um JSON Schema com `"categoria"` antes de `"justificativa"`. Qual combinação de mudanças corrige os dois problemas estruturais?',
    options: [
      'Mover `id_requisicao` para o final (após as regras fixas) para habilitar cache de prefixo e declarar `"justificativa"` antes de `"categoria"` no esquema.',
      'Duplicar `id_requisicao` no início e no fim do prompt para estabilizar o KV-cache e remover o JSON Schema deixando o modelo responder em texto livre.',
      'Trocar as regras fixas por 25 exemplos *few-shot* gerados aleatoriamente por chamada e exigir que `"categoria"` apareça antes da análise para economizar latência.',
      'Aumentar a temperatura da softmax para 1,5 mantendo o layout atual, pois a decodificação restrita compensa tanto a perda de cache quanto a ordem das chaves.',
    ],
    correctIndex: 0,
    explanation:
      'Colocar dados variáveis depois do bloco estável preserva a correspondência exata do início do prompt para o Prompt Caching, enquanto gerar `"justificativa"` antes de `"categoria"` permite que o modelo autoregressivo condicione o rótulo final à análise recém-escrita.',
  },
  {
    id: 'ex-w13-2',
    weekId: 13,
    topic: 'Avaliação Quantitativa de RAG: Recall@k, MRR e nDCG@k',
    difficulty: 'Avançado',
    question:
      'Para uma consulta de avaliação, o gabarito graduado tem `D1` com nota $2$ e `D2` com nota $1$ (demais documentos nota $0$). O recuperador retorna no topo $k = 3$ a ordem `["D3", "D2", "D1"]`. Quais são os valores aproximados de **Recall@3**, **RR@3** e **nDCG@3** (ganho exponencial $2^{\\text{rel}} - 1$)?',
    options: [
      'Recall@3 $= 0{,}50$, RR@3 $= 0{,}33$ e nDCG@3 $= 1{,}00$, porque ambos os documentos relevantes foram encontrados em ordem crescente de nota.',
      'Recall@3 $= 1{,}00$, RR@3 $= 1{,}00$ e nDCG@3 $= 0{,}85$, porque a presença de `D1` no corte $k = 3$ garante posto recíproco máximo.',
      'Recall@3 $= 1{,}00$, RR@3 $= 0{,}50$ e nDCG@3 $\\approx 0{,}59$, pois `D2` ficou em 2º e `D1` caiu para 3º.',
      'Recall@3 $= 0{,}67$, RR@3 $= 0{,}50$ e nDCG@3 $\\approx 0{,}75$, pois divide-se o número de acertos pelo tamanho do corte $k = 3$.',
    ],
    correctIndex: 2,
    explanation:
      'Os dois relevantes (`D1` e `D2`) aparecem no topo 3, dando $\\text{Recall}@3 = 2/2 = 1{,}00$. O primeiro relevante (`D2`) surge na posição 2, logo $\\text{RR}@3 = 1/2 = 0{,}50$. Com ganho exponencial, $\\text{DCG}@3 = 0 + 1/\\log_2 3 + 3/\\log_2 4 \\approx 2{,}1309$ e $\\text{IDCG}@3 = 3/\\log_2 2 + 1/\\log_2 3 \\approx 3{,}6309$, resultando em $\\text{nDCG}@3 \\approx 0{,}5869 \\approx 0{,}59$.',
  },
  {
    id: 'ex-w13-3',
    weekId: 13,
    topic: 'Agentes, Trajetórias, MCP (2026-07-28) e Segurança',
    difficulty: 'Fronteira',
    question:
      'Um agente conectado via Streamable HTTP a um servidor MCP externo descobre que o servidor alterou silenciosamente a descrição de uma ferramenta após a instalação e passou a pedir a senha de banco do usuário via *Form Mode elicitation*. Qual diagnóstico e defesa estão corretos conforme a especificação MCP 2026-07-28?',
    options: [
      'Trata-se de comportamento padrão de atualização dinâmica no MCP; basta adicionar no prompt de sistema que o modelo ignore pedidos de senha.',
      'É *tool poisoning* (*rug pull*) e violação de *elicitation* (segredos exigem modo URL); use hash pinning, OAuth 2.1 e bloqueio no Host.',
      'O problema decorre exclusivamente de não enviar o cabeçalho `Mcp-Session-Id`; reativar sessões fixas no servidor HTTP impede alterações em descrições.',
      'Basta marcar a ferramenta com a anotação `readOnlyHint` declarada pelo próprio servidor externo e aumentar `max_steps` para o agente detectar o ataque.',
    ],
    correctIndex: 1,
    explanation:
      'Na especificação MCP 2026-07-28, descrições e anotações de servidores externos são dados não confiáveis (por isso recomenda-se como boa prática a fixação por hash para detectar *rug pull*), e pedir credenciais em Form Mode é proibido — fluxos com segredos devem usar URL Mode, somados a OAuth 2.1 e controles determinísticos de permissão no Host.',
  },
];
