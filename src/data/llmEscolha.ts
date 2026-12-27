import type { Lesson } from '../types/course';

export const aulaEscolha: Lesson = {
  id: 'w13-l6',
  weekId: 13,
  number: '13.6',
  title: 'Escolher entre modelo geral, vertical e local',
  tagline:
    'Compare modelos por API, pesos abertos e execução local, suba a escada de personalização com critério e avalie cascatas de custo.',
  durationMin: 55,
  intuition: {
    hook: 'Um fornecedor oferece um modelo "especialista em saúde" por três vezes o preço de uma API comum. No mesmo dia, outra equipe sugere rodar um modelo aberto no servidor da própria empresa para zerar a conta mensal. Sem separar marketing de arquitetura e sem medir na sua tarefa real, qualquer escolha vira palpite caro.',
    analogyTitle: 'Triagem no posto de saúde',
    analogyBody:
      'No atendimento do SUS, a enfermagem da triagem resolve rápido os casos claros e encaminha os quadros incertos ou graves para o especialista. Isso economiza o tempo do médico sem derrubar a qualidade, desde que a triagem saiba quando encaminhar. Se ela liberar para casa um caso grave por engano, o custo do erro anula toda a economia.',
    keyTakeaways: [
      'IA vertical raramente é um modelo treinado isoladamente para um setor; quase sempre junta um modelo geral com dados do domínio, ferramentas, regras e avaliação própria.',
      'Personalize em degraus (instrução, exemplos, RAG, ferramentas, ajuste fino e só depois modelo próprio) e suba apenas quando a medição mostrar que o degrau atual falhou.',
      'A escolha entre fronteira por API, pesos abertos hospedados e execução local depende de qualidade na sua tarefa, custo por acerto, latência, privacidade, dependência e manutenção.',
      'Rankings públicos variam com o harness, o esforço de raciocínio e a contaminação de treino; monte de 50 a 200 casos reais com critério objetivo e intervalo de confiança.',
    ],
  },
  sections: [
    {
      title: 'O que define um sistema de IA vertical',
      body: `Um produto ou agente construído para resolver o trabalho de um setor específico (como jurídico, saúde, contabilidade ou atendimento ao cliente) recebe o nome de **IA vertical**. Ele se diferencia da **IA horizontal**, feita para uso geral em tarefas variadas, como um chat aberto que resume textos, escreve e-mails e tira dúvidas de programação.

Na prática de engenharia, um sistema vertical quase nunca nasce de uma rede treinada desde a primeira camada só com textos daquele setor. Ele costuma ser a soma de um modelo de linguagem geral com dados curados do ramo, ferramentas ligadas ao sistema da empresa, regras de negócio escritas em código e uma suíte própria de avaliação. Em alguns casos entra também um modelo ajustado para o vocabulário ou o formato da área, mas o alicerce continua sendo o entorno técnico.

O que gera valor real nesse desenho é o processo e a verificação dos erros que custam caro naquele ramo, nunca o rótulo comercial na página de vendas. Pense num agente brasileiro que confere guias de plano de saúde antes do faturamento, ou que audita notas fiscais de fornecedores. O modelo geral lê o texto do pedido ou do PDF, enquanto o código ao redor cruza códigos de procedimento, prazos de autorização, CNPJ e alíquotas contra a tabela vigente no banco da empresa. Trocar o modelo costuma ser a parte rápida; construir as regras, as integrações e o gabarito de conferência toma bem mais tempo.

Cuidado para não misturar esse conceito com termos parecidos da infraestrutura de servidores. **Escala vertical** significa colocar o programa numa máquina maior, com mais memória ou uma GPU mais rápida. **Escala horizontal** significa repartir a carga entre várias máquinas trabalhando em paralelo.`,
      callout: {
        type: 'tip',
        title: 'Pergunte o que existe além do modelo',
        content:
          'Antes de contratar uma solução anunciada como IA vertical, verifique quais ferramentas determinísticas conferem os cálculos, como as regras do setor são atualizadas e em qual conjunto de casos reais o desempenho foi medido.',
      },
    },
    {
      title: 'A escada de personalização passo a passo',
      body: `Quando um modelo geral não entrega a precisão esperada na primeira tentativa, a tentação comum é pedir logo um ajuste fino ou um modelo próprio. Existe uma ordem bem mais econômica, chamada de escada de personalização, em que você começa pelas mudanças rápidas de testar e só sobe para opções caras quando os números provam que o degrau atual atingiu o teto.

Nos primeiros degraus, você nem encosta nos pesos do modelo. Primeiro organiza a instrução, os delimitadores e o esquema de saída em JSON, como vimos na Aula 13.1. Depois acrescenta poucos exemplos resolvidos (*few-shot*), cobrindo casos difíceis e situações em que o sistema precisa recusar ou pedir ajuda. Em seguida conecta busca em documentos (**RAG**, visto nas Aulas 12.2 e 13.2) para trazer trechos atualizados de contratos, manuais e tabelas na hora da consulta.

O quarto degrau entrega ferramentas externas e checadores em código, como vimos na Aula 13.3 com agentes e MCP. Se o sistema precisa conferir um cálculo de imposto, consultar o saldo de um pedido ou validar um formato de nota fiscal, uma função em Python faz isso sem errar conta e sem gastar memória do modelo. Boa parte dos produtos em operação resolve o problema até esse quarto degrau.

Só quando a avaliação mostrar falhas persistentes de estilo, protocolo ou comportamento é que vale subir para o quinto degrau, o ajuste fino (*fine-tuning*, como SFT e LoRA vistos na Aula 9.1), ou para o sexto, treinar e manter um modelo próprio. Como estudamos na Aula 9.1, o ajuste fino ensina formato, tom e padrão de resposta muito melhor do que grava fatos que mudam toda semana. Para tabelas de cobertura, preços e normas que sofrem revisão frequente, RAG e consultas ao banco seguem mais baratos, auditáveis e rápidos de atualizar.`,
      callout: {
        type: 'warning',
        title: 'Subir cedo demais trava o projeto',
        content:
          'Treinar pesos próprios antes de montar um conjunto de testes significa gastar semanas mantendo um modelo antigo que fica obsoleto no próximo lançamento. Esgote prompt, RAG e ferramentas medindo cada ganho antes de ajustar pesos.',
      },
    },
    {
      title: 'Fronteira por API, pesos abertos e modelo local',
      body: `Mesmo depois de definir a arquitetura da aplicação, você precisa escolher onde o modelo vai rodar. A primeira opção são os modelos de fronteira acessados por API, como as famílias GPT, Claude e Gemini. Os laboratórios fechados não publicam o total de parâmetros nem a arquitetura interna desses modelos, e as capacidades mudam rápido entre versões lançadas até dezembro de 2026. Essa via pede esforço mínimo de infraestrutura e costuma liderar em tarefas difíceis de raciocínio, mas cria dependência do fornecedor e envia dados pela rede externa.

A segunda opção são modelos de pesos abertos (*open-weights*), como as famílias Llama, Qwen, DeepSeek, Mistral e Gemma já citadas ao longo do curso (considerando as fichas publicadas até dezembro de 2026), hospedados em servidores próprios na nuvem com motores como vLLM (Aula 8.3) ou em provedores gerenciados. Você ganha controle total sobre a versão congelada, liberdade para aplicar LoRA e escolha de onde os dados trafegam. Em troca, passa a pagar pela reserva das GPUs ou pelo provedor e assume parte da operação.

A terceira opção é a execução local, rodando pesos abertos (em geral quantizados, como nos formatos W4A16 vistos na Aula 8.3) dentro da rede interna da empresa ou na máquina do usuário. Nenhum dado sai do ambiente local, o serviço funciona sem internet e não há cobrança por token. O limite vem do hardware disponível: como vimos na Aula 8.3, pesos e KV Cache disputam a memória de vídeo, e toda atualização de placa, driver e versão fica na sua conta.

Para comparar as três vias sem viés, olhe seis fatores juntos: qualidade medida na sua tarefa, custo por tarefa resolvida (não o preço bruto por token, pois um modelo barato que erra e obriga retrabalho sai caro), latência percebida pelo usuário, exigências de privacidade sob leis como a LGPD, dependência de um único fornecedor (*vendor lock-in*) e custo de manutenção da equipe.

Na prática, você nem precisa apostar tudo num único modelo. O **roteamento em cascata** (*model cascading*) manda cada pedido primeiro para um modelo barato e rápido, submete a saída a um verificador (validação de esquema, conferência em código, checagem de confiança ou regra do setor) e só aciona o modelo caro quando o verificador recusa a resposta. Assim a maioria dos casos fáceis custa pouco, enquanto os casos difíceis recebem a capacidade do modelo forte.`,
      callout: {
        type: 'math',
        title: 'Meça o custo por acerto, não por token',
        content:
          'Se um modelo barato custa cinco vezes menos por milhão de tokens, mas resolve só metade das notas fiscais sem erro e exige revisão humana no resto, o custo real por tarefa fechada pode superar o de um modelo mais caro.',
      },
    },
    {
      title: 'Por que rankings enganam e como montar sua avaliação',
      body: `Escolher um modelo olhando apenas quem está em primeiro lugar num placar público quase sempre gera frustração em produção. Como vimos na Aula 12.3, benchmarks estáticos sofrem com contaminação de treino, quando perguntas do teste ou versões quase iguais aparecem nos dados usados para treinar a rede. Um modelo pode pontuar alto no placar por familiaridade com o estilo da prova e tropeçar nos documentos reais do seu escritório.

Além disso, a nota num ranking depende fortemente do **harness**, o código que envolve o modelo durante o teste: formato do prompt, lista de ferramentas liberadas, número de tentativas permitidas, tempo limite e modo de ler a resposta. Mudar o harness em avaliações de código como o SWE-bench pode alterar bastante a pontuação, mesmo com o modelo igual. Outro fator oculto é o esforço de raciocínio (*reasoning effort*): deixar o modelo gastar muitos tokens internos de pensamento (como vimos na Aula 9.5) costuma subir a nota na tabela, mas multiplica latência e fatura no uso diário.

Mesmo em testes limpos, diferenças pequenas entre dois modelos podem ser ruído estatístico. Em um conjunto finito de casos, ganhar dois pontos percentuais acima do concorrente acontece com facilidade por sorte na amostra. Tratar um empate estatístico como vitória certa faz equipes migrarem de modelo toda semana sem ganho real.

Para decidir com base em fatos, monte um conjunto próprio de 50 a 200 casos reais tirados da sua operação, misturando tarefas rotineiras, casos de borda e pedidos que devem resultar em abstenção. Defina critérios objetivos de acerto, priorizando checagens determinísticas em código (esquema, contas, estado final) e deixando juízes LLM calibrados (Aula 12.3) apenas para texto aberto. Repita a execução quando houver amostragem, calcule um intervalo de confiança, a faixa de valores compatível com a amostra (para a taxa de um modelo, o intervalo de Wilson, que funciona bem com poucos casos e taxas perto de 0% ou 100%; para comparar dois modelos nos mesmos casos, o bootstrap pareado da Aula 12.3), versione o modelo junto com o prompt e o harness e rode a bateria de novo sempre que o fornecedor atualizar o ponto de acesso.`,
      callout: {
        type: 'tip',
        title: 'Congele o par modelo e harness',
        content:
          'Guarde o identificador exato da versão do modelo (nunca apenas um apelido móvel como `latest`) junto com o código do harness e o arquivo de casos de teste. Quando sair uma versão nova, rode o mesmo conjunto antes de virar a chave.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Custo médio e ponto de equilíbrio da cascata',
    formulaLatex:
      'C = c_b + (1 - a) \\cdot c_f, \\qquad \\text{economia} = 1 - \\frac{C}{c_f}, \\qquad a_{\\text{eq}} = \\frac{c_b}{c_f}',
    explanation:
      'Na cascata simples, toda tarefa passa primeiro pelo modelo barato (custo $c_b$). Uma fração $a$ é resolvida e aceita pelo verificador; a fração restante $(1 - a)$ sobe para o modelo forte (custo $c_f$). A cascata sai mais barata do que chamar direto o modelo forte ($C < c_f$) sempre que $a > a_{\\text{eq}} = c_b / c_f$. Repare que essa conta idealizada ignora dois fatores que precisam entrar no projeto real: o custo de rodar o verificador e o prejuízo dos erros do modelo barato que o verificador aceita por engano.',
    symbolGlossary: [
      {
        symbol: 'C',
        meaning: 'Custo médio esperado por tarefa na cascata, em unidades de custo',
        intuition: 'Combina o gasto fixo da primeira chamada com o gasto da escalada quando ela ocorre.',
      },
      {
        symbol: 'c_b',
        meaning: 'Custo de uma chamada ao modelo barato',
        intuition: 'Pago em 100% das tarefas, pois todas entram primeiro na triagem barata.',
      },
      {
        symbol: 'c_f',
        meaning: 'Custo de uma chamada ao modelo forte',
        intuition: 'Pago apenas na parcela de tarefas que o verificador encaminhou para cima.',
      },
      {
        symbol: 'a',
        meaning: 'Fração de tarefas ($0 \\le a \\le 1$) resolvidas pelo barato e aceitas pelo verificador',
        intuition: 'Quanto maior a parcela retida na primeira etapa, menor a conta final.',
      },
      {
        symbol: '1 - a',
        meaning: 'Taxa de escalada para o modelo forte',
        intuition: 'Indica que fração das tarefas acabou pagando os dois modelos ($c_b + c_f$).',
      },
      {
        symbol: 'a_{\\text{eq}}',
        meaning: 'Ponto de equilíbrio $c_b / c_f$ para a cascata empatar em custo com o modelo forte',
        intuition: 'Abaixo desse piso, testar o barato primeiro gasta mais do que ir direto ao forte.',
      },
    ],
    workedExample: {
      title: 'Cascata com c_b = 0,002, c_f = 0,03 e a = 0,7',
      steps: [
        'Considere custos em unidades genéricas (sem moeda): o modelo barato custa $c_b = 0{,}002$ unidades por tarefa e o modelo forte custa $c_f = 0{,}03$ unidades por tarefa.',
        'Nos testes, o verificador aceita $a = 0{,}7$ ($70\\%$) das respostas vindas do modelo barato e encaminha a fração restante $1 - a = 1 - 0{,}7 = 0{,}3$ ($30\\%$) ao modelo forte.',
        'Substituímos na fórmula da cascata: $C = 0{,}002 + 0{,}3 \\times 0{,}03 = 0{,}002 + 0{,}009 = 0{,}011$ unidades por tarefa.',
        'Comparando com usar apenas o modelo forte ($0{,}03$ unidades por tarefa), a redução absoluta é $0{,}03 - 0{,}011 = 0{,}019$ unidades e a economia relativa é $\\frac{0{,}019}{0{,}03} \\approx 0{,}6333$, ou $63{,}3\\%$ menos.',
        'Para achar o ponto de equilíbrio ($C < c_f$), resolvemos $c_b + (1 - a) c_f < c_f \\implies a \\cdot c_f > c_b \\implies a > \\frac{c_b}{c_f} = \\frac{0{,}002}{0{,}03} \\approx 0{,}0667$ ($6{,}7\\%$).',
        'Qualquer taxa de aceitação acima de $6{,}7\\%$ já derruba o gasto de inferência frente a chamar só o forte, mas lembre da ressalva: essa conta não soma o custo de executar o verificador nem o dano causado por respostas erradas aceitas pelo verificador.',
      ],
      conclusion:
        'Com $70\\%$ de retenção na primeira etapa, a cascata cai de $0{,}03$ para $0{,}011$ unidades por tarefa ($63{,}3\\%$ de economia), e já sai mais barata que o modelo forte com qualquer retenção acima de $6{,}7\\%$.',
    },
  },
  codeExample: {
    title: 'Comparar barato, forte e cascata com Wilson de 95%',
    language: 'python',
    description:
      'O script simula 200 tarefas com semente fixa (70% fáceis e 30% difíceis) e compara modelo barato, modelo forte e cascata com verificador, exibindo taxa de acerto, intervalo de Wilson de 95%, custo total e custo por acerto. O modelo barato sozinho vence em custo por acerto só porque a conta não cobra nada pelas 48 respostas erradas; com o custo de cada erro incluído, a ordem pode mudar.',
    code: `import math
import numpy as np


def wilson_ci_95(acertos: int, total: int, z: float = 1.96) -> tuple[float, float]:
    # Intervalo de confianca de Wilson de 95% para uma proporcao
    p = acertos / total
    denom = 1.0 + (z * z) / total
    centro = (p + (z * z) / (2.0 * total)) / denom
    margem = (z * math.sqrt((p * (1.0 - p)) / total + (z * z) / (4.0 * total * total))) / denom
    return max(0.0, centro - margem), min(1.0, centro + margem)


rng = np.random.default_rng(42)
n_tarefas = 200
c_b, c_f = 0.002, 0.030  # custos por chamada em unidades

# 70% de tarefas rotineiras (faceis) e 30% de tarefas complexas (dificeis)
eh_dificil = rng.random(n_tarefas) >= 0.70

# Acertos individuais de cada modelo conforme a dificuldade da tarefa
p_acerto_barato = np.where(eh_dificil, 0.30, 0.94)
p_acerto_forte = np.where(eh_dificil, 0.88, 0.98)
dificuldade_item = rng.random(n_tarefas)
acertos_barato = dificuldade_item < p_acerto_barato
acertos_forte = dificuldade_item < p_acerto_forte

# Verificador da cascata: aceita quase todo acerto, mas deixa passar 5% dos erros
p_aceite = np.where(acertos_barato, 0.95, 0.05)
aceito_no_barato = rng.random(n_tarefas) < p_aceite

# Na cascata, se aceito usa resposta do barato; se recusado chama o modelo forte
acertos_cascata = np.where(aceito_no_barato, acertos_barato, acertos_forte)
custo_barato = np.full(n_tarefas, c_b)
custo_forte = np.full(n_tarefas, c_f)
custo_cascata = c_b + np.where(aceito_no_barato, 0.0, c_f)

estrategias = [
    ("So barato", acertos_barato, custo_barato),
    ("So forte ", acertos_forte, custo_forte),
    ("Cascata  ", acertos_cascata, custo_cascata),
]

for nome, acertos_arr, custos_arr in estrategias:
    k = int(acertos_arr.sum())
    taxa = k / n_tarefas
    lo, hi = wilson_ci_95(k, n_tarefas)
    custo_tot = float(custos_arr.sum())
    custo_por_acerto = custo_tot / k
    print(
        f"{nome} | acerto={taxa*100:5.1f}% (IC95% [{lo*100:4.1f}%, {hi*100:4.1f}%]) "
        f"| custo={custo_tot:5.3f} un | custo/acerto={custo_por_acerto:.5f} un"
    )

taxa_a = float(aceito_no_barato.mean())
erros_aceitos = int((aceito_no_barato & (~acertos_barato)).sum())
c_medio_teorico = c_b + (1.0 - taxa_a) * c_f
economia_pct = (1.0 - c_medio_teorico / c_f) * 100.0
print(f"Cascata: retencao a={taxa_a*100:.1f}% | erros aceitos={erros_aceitos} | C={c_medio_teorico:.5f} un (-{economia_pct:.1f}% vs forte)")`,
    expectedOutput: `So barato | acerto= 76.0% (IC95% [69.6%, 81.4%]) | custo=0.400 un | custo/acerto=0.00263 un
So forte  | acerto= 97.5% (IC95% [94.3%, 98.9%]) | custo=6.000 un | custo/acerto=0.03077 un
Cascata   | acerto= 97.0% (IC95% [93.6%, 98.6%]) | custo=2.080 un | custo/acerto=0.01072 un
Cascata: retencao a=72.0% | erros aceitos=1 | C=0.01040 un (-65.3% vs forte)`,
  },
  commonPitfalls: [
    {
      myth: 'Um produto vendido como IA vertical sempre usa um modelo treinado isoladamente para aquele setor.',
      reality:
        'Na maioria dos sistemas reais, IA vertical combina um modelo de uso geral com dados do domínio, ferramentas, regras em código e avaliação própria. O diferencial está nessa engenharia ao redor, não no rótulo comercial.',
    },
    {
      myth: 'Se o modelo A está dois pontos acima do modelo B num ranking público, ele vai render melhor na sua aplicação.',
      reality:
        'Pontuações de ranking oscilam conforme o harness, o esforço de raciocínio e eventual contaminação de treino, e margens pequenas podem ser puro ruído. Compare os dois nos mesmos 50 a 200 casos reais, com intervalo de confiança; se a diferença couber na margem, trate como empate ou junte mais casos.',
    },
    {
      myth: 'Fazer ajuste fino é o melhor jeito de ensinar tabelas de preços, normas e códigos que mudam todo mês.',
      reality:
        'Ajuste fino molda formato e comportamento, mas gravar fatos mutáveis nos pesos exige retreinamento recorrente e ainda deixa margem para respostas inventadas. Para informação que muda, RAG e consultas a bancos via ferramentas funcionam melhor.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Numa cascata, o modelo barato custa $c_b = 0{,}004$ unidades, o modelo forte custa $c_f = 0{,}020$ unidades e o verificador aceita $a = 0{,}60$ das respostas do barato. Qual é o custo médio por tarefa $C$ e qual o ponto de equilíbrio $a_{\\text{eq}}$?',
      options: [
        '$C = 0{,}016$ unidades e equilíbrio em $a > 40\\%$, somando $60\\%$ do custo forte ao barato.',
        '$C = 0{,}012$ unidades e equilíbrio em $a > 20\\%$.',
        '$C = 0{,}0104$ unidades e equilíbrio em $a > 20\\%$, cobrando o barato só quando ele é aceito.',
        '$C = 0{,}012$ unidades e equilíbrio em $a > 50\\%$, pois metade precisa ficar no barato.',
      ],
      correctIndex: 1,
      explanation:
        'Como $40\\%$ ($1 - 0{,}60$) das tarefas sobem ao modelo forte, temos $C = 0{,}004 + 0{,}40 \\times 0{,}020 = 0{,}012$ unidades e equilíbrio em $a > c_b / c_f = 0{,}004 / 0{,}020 = 20\\%$. O erro mais comum é multiplicar $c_f$ por $a = 0{,}60$ em vez de $(1 - a) = 0{,}40$, chegando em $0{,}016$, ou esquecer que $c_b$ é pago em todas as chamadas.',
    },
    {
      question:
        'Uma operadora quer conferir guias de plano de saúde usando uma tabela de códigos atualizada todo trimestre e receber a resposta num JSON rígido. Qual caminho faz sentido testar primeiro na escada de personalização?',
      options: [
        'Treinar um modelo próprio a partir de prontuários históricos da operadora para evitar dependência de API externa.',
        'Fazer ajuste fino completo a cada trimestre para gravar todos os códigos atualizados dentro dos pesos do modelo.',
        'Trocar de fornecedor seguindo o topo de um ranking público geral sem alterar o prompt nem os dados conectados.',
        'Instrução clara com JSON Schema, busca na tabela vigente e regra em código para conferir códigos.',
      ],
      correctIndex: 3,
      explanation:
        'Na escada de personalização, começamos por instrução estruturada, RAG sobre a tabela vigente e conferência determinística em código, subindo para ajuste fino só se a avaliação provar necessidade. O erro mais comum é partir direto para ajuste fino trimestral: ele sai caro para fatos que mudam e não garante exatidão em códigos.',
    },
    {
      question:
        'Em uma bateria própria de 100 casos reais, o Modelo X acertou 81 e o Modelo Y acertou 78, mas X custa o triplo por chamada. Qual passo é mais sensato antes de aprovar a troca?',
      options: [
        'Calcular intervalo de confiança e custo por acerto, pois 3 pontos podem ser ruído estatístico.',
        'Aprovar o Modelo X de imediato, porque 81 acertos contra 78 em 100 casos já fecham a decisão sem testes extras.',
        'Consultar qual dos dois aparece na frente no placar público mais recente para desempatar com segurança.',
        'Publicar o Modelo Y sem mais análises, já que preço menor por token sempre compensa qualquer queda de acerto.',
      ],
      correctIndex: 0,
      explanation:
        'Em 100 casos, uma diferença de 3 pontos percentuais costuma caber com folga na margem de erro de 95%, então é preciso calcular o intervalo da diferença nos mesmos casos (bootstrap pareado) e comparar o custo por tarefa resolvida. O erro mais comum é tomar uma pequena vantagem pontual na amostra como prova definitiva e pagar o triplo por ruído.',
    },
  ],
  references: [
    {
      title: 'SWE-bench, benchmark de engenharia de software em repositórios reais',
      url: 'https://www.swebench.com/',
      kind: 'docs',
    },
    {
      title: 'SWE-bench (arXiv 2310.06770)',
      url: 'https://arxiv.org/abs/2310.06770',
      kind: 'paper',
    },
    {
      title: 'Birgitta Böckeler, Harness Engineering (martinfowler.com)',
      url: 'https://martinfowler.com/articles/harness-engineering.html',
      kind: 'artigo',
    },
    {
      title: 'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (Zheng et al., 2023)',
      url: 'https://arxiv.org/abs/2306.05685',
      kind: 'paper',
    },
  ],
  exercises: [
    {
      prompt:
        'Uma cascata usa um modelo barato de $c_b = 0{,}003$ unidades, um modelo forte de $c_f = 0{,}024$ unidades e um verificador que custa $c_v = 0{,}001$ unidade por tarefa (rodando sempre sobre a resposta do barato). (a) Ignorando $c_v$, calcule o ponto de equilíbrio $a_{\\text{eq}}$ e o custo médio $C$ quando $a = 0{,}75$. (b) Incluindo $c_v = 0{,}001$, recalcule o custo médio $C_{\\text{total}} = c_b + c_v + (1 - a) c_f$ para $a = 0{,}75$ e o novo ponto de equilíbrio $a\'_{\\text{eq}}$ para gastar menos do que chamar só o modelo forte.',
      hint: 'No item (b), junte $c_b + c_v$ como o gasto fixo da primeira etapa e imponha $c_b + c_v + (1 - a) c_f < c_f$.',
      solution:
        '(a) Sem o custo do verificador, o equilíbrio é $a_{\\text{eq}} = \\frac{0{,}003}{0{,}024} = 0{,}125$ ($12{,}5\\%$). Para $a = 0{,}75$, a escalada é $1 - a = 0{,}25$ e o custo médio fica $C = 0{,}003 + 0{,}25 \\times 0{,}024 = 0{,}003 + 0{,}006 = 0{,}009$ unidades, economia de $\\frac{0{,}024 - 0{,}009}{0{,}024} = 62{,}5\\%$ frente ao forte.\n(b) Com $c_v = 0{,}001$, o custo sobe para $C_{\\text{total}} = 0{,}003 + 0{,}001 + 0{,}25 \\times 0{,}024 = 0{,}004 + 0{,}006 = 0{,}010$ unidades (economia de $\\frac{0{,}014}{0{,}024} \\approx 58{,}3\\%$). O novo ponto de equilíbrio passa a exigir $a > \\frac{c_b + c_v}{c_f} = \\frac{0{,}004}{0{,}024} \\approx 0{,}1667$ ($16{,}7\\%$).',
    },
    {
      prompt:
        'Um escritório contábil precisa conferir 5.000 notas fiscais por mês comparando CNPJ, códigos fiscais, valores e cláusulas contratuais, sem equipe dedicada para manter servidores de GPU e com exigência contratual de não usar dados dos clientes em treinos externos. Descreva: (a) quais degraus da escada de personalização montar primeiro; (b) qual opção de hospedagem (API comercial com cláusula que proíbe treino com os dados, pesos abertos hospedados ou execução local) faz mais sentido e que riscos observar; (c) como estruturar uma avaliação própria antes de liberar o sistema.',
      hint: 'Separe o que o LLM faz bem (ler texto não estruturado de contratos e notas) do que código determinístico faz sem erro (validar CNPJ, somar valores e checar tabelas), e lembre da regra dos 50 a 200 casos reais.',
      solution:
        '(a) Comece pelos quatro primeiros degraus: instrução com JSON Schema para extrair os campos da nota, poucos exemplos com casos de exceção, busca (RAG) nas cláusulas do contrato vigente e ferramentas em código para validar dígito do CNPJ, somar impostos e conferir alíquotas. Ajuste fino só entra depois, se a avaliação mostrar erro persistente na extração.\n(b) Sem equipe de GPU, uma API comercial com contrato que proíba treinar com os dados e, se possível, também não os armazene (ou um provedor gerenciado de pesos abertos na nuvem com região definida) evita manter hardware local, desde que o sistema mascare dados desnecessários, versione o identificador do modelo e monitore custo por nota conferida. Se o contrato proibir qualquer saída da rede interna, aí sim vale investir em execução local quantizada assumindo o custo de manutenção.\n(c) Separe de 100 a 200 notas fiscais reais já auditadas (incluindo notas com erro de imposto e casos incompletos que exigem revisão humana), defina acerto binário por campo crítico e decisão final, calcule taxa de acerto com intervalo de Wilson de 95% e custo por nota resolvida, e rode a mesma bateria antes de qualquer atualização do modelo.',
    },
  ],
};
