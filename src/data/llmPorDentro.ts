import type { Lesson } from '../types/course';

export const aulaPorDentro: Lesson = {
  id: 'w9-l6',
  weekId: 9,
  number: '9.6',
  title: 'Por que LLMs inventam e como olhar por dentro',
  tagline:
    'Entenda as causas das alucinações, aplique medidas práticas para reduzi-las e use sondas, patching e steering para investigar ativações.',
  durationMin: 55,
  intuition: {
    hook: 'Você pede a um assistente o número de uma portaria antiga e ele responde na hora, com data, ementa e português impecável, mas a portaria nunca existiu. Baixar a temperatura para zero não resolve: ele repete o mesmo número inventado com cara de certeza. Para lidar com esse erro de verdade, precisamos entender tanto o incentivo matemático por trás do chute quanto o que acontece dentro das ativações do modelo.',
    analogyTitle: 'Prova sem desconto por erro',
    analogyBody:
      'Num vestibular em que deixar em branco vale zero e errar também vale zero, chutar qualquer alternativa sempre rende mais do que não responder. Só quando a prova desconta pontos por erro é que o candidato passa a deixar em branco aquilo de que não tem certeza. Com modelos de linguagem acontece a mesma conta: avaliações que dão zero para "não sei" empurram o modelo a responder com segurança mesmo sem base.',
    keyTakeaways: [
      'Alucinação é uma afirmação falsa dita com fluência; ela nasce tanto da dificuldade de memorizar fatos raros sem padrão no pré-treino quanto de avaliações que dão zero para "não sei" e premiam o chute.',
      'Temperatura zero não elimina alucinações; reduzir o risco exige busca com citação de trecho, permissão para dizer "não sei", ferramentas para contas e datas, verificação separada e pontuação que pune erro confiante.',
      'Sondas lineares, patching de ativação, autoencoders esparsos (SAE) e steering permitem investigar e deslocar conceitos nas ativações, lidando com a superposição que torna neurônios isolados difíceis de ler.',
      'A interpretabilidade ainda dá explicações parciais: uma sonda não prova uso causal, mapas de atenção não bastam sozinhos e o método ajuda a depurar e pesquisar segurança sem substituir auditorias externas.',
    ],
  },
  sections: [
    {
      title: 'Por que modelos inventam fatos com fluência',
      body: `Quando um modelo de linguagem enuncia com clareza e tom firme uma afirmação falsa, como uma data trocada, uma lei inexistente ou um artigo que ninguém escreveu, chamamos esse erro de **alucinação** (*hallucination*). O modelo não está mentindo de propósito nem travando por falta de vocabulário: ele gera uma continuação estatisticamente plausível para o texto que recebeu.

O estudo *Why Language Models Hallucinate* (arXiv 2509.04664) organiza duas causas centrais para esse comportamento. A primeira surge já no pré-treino. A rede aprende bem regras gerais e padrões recorrentes da língua, mas fatos raros e arbitrários sem estrutura previsível (como a data exata de nascimento de alguém pouco citado ou um código interno isolado) ficam difíceis de separar de continuações falsas que seguem o mesmo formato. Mesmo minimizando a perda de próximo token, o modelo acaba dando probabilidade relevante a frases bem formadas que não correspondem à realidade.

A segunda causa vem da forma como avaliamos e treinamos assistentes no pós-treino. Quase todas as provas e placares públicos atribuem nota $1$ para a resposta certa e nota $0$ tanto para o erro quanto para "não sei". Nessa régua, admitir ignorância nunca ganha ponto, enquanto chutar um nome ou data plausível tem alguma chance de acertar. Modelos selecionados e recompensados sob esse critério aprendem a responder com confiança mesmo quando deveriam se abster.

Um equívoco frequente é acreditar que zerar a temperatura na decodificação (estratégia *greedy* vista na Semana 8) acaba com alucinações. A temperatura zero apenas elimina a aleatoriedade do sorteio, escolhendo sempre o token de maior probabilidade em cada passo. Se o modelo atribui probabilidade mais alta a uma data inventada do que a uma recusa, a temperatura zero faz com que ele produza exatamente o mesmo erro toda vez.`,
      callout: {
        type: 'warning',
        title: 'Fluência não garante fato verdadeiro',
        content:
          'Um modelo de linguagem gera texto que parece correto do ponto de vista linguístico. Sem consulta externa nem penalidade forte para erro confiante, uma frase impecável pode carregar um dado completamente fabricado.',
      },
    },
    {
      title: 'O que reduz alucinações sem prometer zero',
      body: `Como a alucinação decorre da própria mecânica estatística do modelo e dos incentivos de avaliação, nenhuma medida isolada consegue zerar o problema em texto aberto. Em engenharia, o trabalho é baixar a frequência do erro e travar o impacto quando ele aparecer, combinando cinco controles práticos.

Primeiro, tire o peso da memória do modelo: busque a fonte atualizada na hora da pergunta e obrigue a resposta a citar o trecho usado (arquitetura RAG, que aprofundaremos nas Semanas 12 e 13). Segundo, ofereça uma saída explícita para "não sei" no prompt e nos campos de saída, deixando claro que a ausência de evidência na fonte deve gerar abstenção em vez de chute.

Terceiro, delegue contas, datas, calendários e consultas exatas a ferramentas determinísticas em código. Calcular juros de um boleto, contar dias úteis ou cruzar códigos numa tabela em Python nunca inventa dígitos. Quarto, coloque uma etapa separada de verificação depois da geração, conferindo em código se números e citações batem com a fonte ou usando uma revisão independente voltada apenas para checar contradições.

Quinto, mude a régua de avaliação: adote uma pontuação que penalize o erro confiante bem mais do que a abstenção honesta. Essa escolha alinha limiares de decisão e prepara o uso de calibração de confiança e abstenção seletiva, temas que vamos medir em detalhe na Aula 12.3. Mesmo juntando todas essas camadas, trate a taxa de alucinação como um risco contínuo a ser medido, nunca como um defeito resolvido de vez.

Guarde também uma separação importante: **injeção de prompt** (*prompt injection*) é outro problema e não deve ser confundida com alucinação. Na alucinação, o modelo gera um fato falso mesmo recebendo uma entrada legítima; na injeção de prompt, um texto vindo de fora tenta dar novas instruções e desviar o comportamento do sistema. Citar fontes e liberar "não sei" ajuda contra alucinações, mas não impede um documento externo malicioso de tentar enganar o modelo.`,
      callout: {
        type: 'tip',
        title: 'Não confunda alucinação com injeção de prompt',
        content:
          'Se o assistente inventou uma cláusula que não consta no contrato, o ajuste está em busca, citação, verificação e abstenção. Se uma frase escondida no contrato mandou o assistente ignorar suas regras, a defesa precisa estar nas permissões do código fora do modelo.',
      },
    },
    {
      title: 'Sondas, patching, autoencoders esparsos e steering',
      body: `Além de controlar o que entra e sai do modelo, pesquisadores tentam abrir a caixa-preta olhando diretamente os vetores numéricos produzidos entre as camadas, as ativações internas. Esse campo busca ligar peças internas do Transformer ao comportamento observado na saída.

O método mais direto é treinar um classificador linear simples sobre as ativações congeladas de uma camada intermediária para testar se determinado conceito (como idioma, recusa ou presença de um erro) está separável ali dentro; essa ferramenta recebe o nome de **sonda linear** (*linear probe*), e voltaremos a encontrá-la em auditorias na Aula 14.2. Já para testar se uma ativação específica realmente participa da decisão, usa-se **patching de ativação** (*activation patching*): rodamos o modelo em duas entradas parecidas, copiamos a ativação de uma camada ou cabeça de uma execução para dentro da outra e medimos se a resposta muda.

Uma pergunta natural ao abrir a rede é por que não basta inspecionar um neurônio por vez e rotular o que ele faz. Em modelos reais, neurônios isolados quase sempre confundem porque disparam para vários assuntos sem relação entre si. O motivo geométrico é a **superposição** (*superposition*): o modelo precisa representar muito mais conceitos do que possui dimensões nos seus vetores. Como apenas poucos conceitos ficam ativos na mesma frase, a rede consegue empacotar direções extras quase ortogonais no mesmo espaço, trocando separação perfeita por capacidade muito maior.

Para desembaralhar esses conceitos misturados, entram os **autoencoders esparsos** (**SAE**, *Sparse Autoencoders*). Um SAE projeta o vetor de ativação para um espaço bem mais largo e obriga quase todas as novas coordenadas a permanecerem em zero ao reconstruir o vetor original. Na prática, esse dicionário esparso separa muitas direções que correspondem a características mais limpas e legíveis do que neurônios crus.

Quando encontramos a direção de um conceito no espaço de ativações (por sonda linear, diferença de médias ou característica de um SAE), podemos somar um múltiplo dessa direção ao fluxo residual durante a inferência. Essa intervenção, chamada de **steering**, desloca o comportamento gerado sem alterar os pesos treinados do modelo, permitindo testar hipóteses sobre o efeito daquela direção na saída.`,
      callout: {
        type: 'math',
        title: 'Como cabem mais conceitos do que dimensões',
        content:
          'Num plano 2D só existem 2 vetores ortogonais entre si, mas em espaços de alta dimensão cabem exponencialmente muitas direções quase ortogonais (com produto escalar pequeno). Se poucos conceitos disparam juntos, a interferência entre eles fica baixa e a rede consegue guardar bem mais conceitos do que dimensões.',
      },
    },
    {
      title: 'Limites da interpretabilidade e onde ela já ajuda',
      body: `Entender sondas, *patching*, SAEs e *steering* costuma despertar a expectativa de que já podemos inspecionar qualquer LLM como quem lê um código-fonte comum. Na prática, a área ainda oferece explicações parciais. Modelos grandes somam muitas camadas e inúmeras interações; mapear um circuito numa tarefa limpa está longe de explicar tudo o que acontece numa conversa aberta em produção.

Há dois limites técnicos que você precisa manter em mente para não tirar conclusões exageradas. O primeiro é a diferença entre presença e uso: uma sonda linear com acerto alto numa camada mostra que a informação está armazenada e acessível naquela representação, mas não garante que as camadas seguintes realmente leiam essa direção para produzir o próximo token. Confirmar papel causal exige intervenção controlada, como *patching* ou ablação (apagar a ativação, trocando-a por zero ou pela média, e ver o que muda na saída).

O segundo limite envolve a atenção, ponto que já comentamos na Aula 7.1. Um mapa de pesos de atenção não é uma explicação completa do motivo de uma resposta. Ele mostra apenas como aquela cabeça combinou posições naquela camada, deixando de fora a magnitude dos vetores de valor $V$, o que já vinha somado pela via residual e as transformações não lineares dos blocos MLP.

Mesmo com esses limites, técnicas de interpretabilidade já trazem ganhos concretos hoje: ajudam a depurar em qual camada um sinal do contexto se perde, a construir detectores internos para levantar alertas sobre falhas e a conduzir pesquisas de segurança sobre recusa, vieses e controle de comportamento. O que ela ainda não é, e não deve ser vendida como tal, é uma auditoria pronta que dispensa avaliação externa em casos reais, verificação em código e supervisão humana.`,
      callout: {
        type: 'warning',
        title: 'Microscópio útil, mas não auditoria pronta',
        content:
          'Sondas e SAEs ampliam o que conseguimos enxergar dentro do modelo, mas não provam que um sistema está seguro para produção. Use esses sinais junto com testes em casos reais, verificação determinística e monitoramento contínuo.',
      },
    },
  ],
  mathDeepDive: {
    title: 'Valor esperado de responder ou dizer "não sei"',
    formulaLatex:
      '\\mathbb{E}[\\text{resp}] = p \\cdot (+1) + (1 - p) \\cdot (-c) = p - c(1 - p), \\qquad \\mathbb{E}[\\text{resp}] > 0 \\iff p > p^* = \\frac{c}{1 + c}',
    explanation:
      'Suponha uma regra de pontuação em que acertar vale $+1$, dizer "não sei" vale $0$ e errar com confiança vale $-c$ (com $c \\ge 0$). Se a probabilidade real de acerto do modelo naquela pergunta for $p$, responder só traz valor esperado maior do que se abster quando $p$ supera o limiar $p^* = c / (1 + c)$. Repare que essa regra pressupõe que $p$ reflita a taxa real de acerto (modelo calibrado, assunto da Aula 12.3).',
    symbolGlossary: [
      {
        symbol: 'p',
        meaning: 'Probabilidade real de a resposta do modelo estar correta ($0 \\le p \\le 1$)',
        intuition: 'Quanto mais perto de $1$, maior a chance de o modelo acertar aquela pergunta.',
      },
      {
        symbol: '1 - p',
        meaning: 'Probabilidade de a resposta estar errada',
        intuition: 'Peso da chance de pagar a penalidade $-c$ ao responder sem certeza.',
      },
      {
        symbol: 'c',
        meaning: 'Penalidade de um erro confiante em relação ao ganho $+1$ de um acerto ($c \\ge 0$)',
        intuition: 'Em tarefas críticas como saúde ou finanças, $c$ é bem maior do que $1$.',
      },
      {
        symbol: '\\mathbb{E}[\\text{resp}]',
        meaning: 'Valor esperado de responder em vez de se abster',
        intuition: 'Quando esse número fica negativo, responder perde em média para dizer "não sei".',
      },
      {
        symbol: 'p^* = \\frac{c}{1 + c}',
        meaning: 'Limiar mínimo de confiança para compensar responder',
        intuition: 'Cresce conforme o erro fica mais caro, exigindo certeza cada vez maior.',
      },
    ],
    workedExample: {
      title: 'Limiar de confiança para c = 0, 1 e 3',
      steps: [
        'Partimos da condição de responder somente quando o valor esperado supera o valor zero de dizer "não sei": $p - c(1 - p) > 0 \\iff p(1 + c) > c \\iff p > \\frac{c}{1 + c}$.',
        'Caso $c = 0$ (prova tradicional que dá $0$ para erro e $0$ para "não sei"): o limiar vira $p^* = \\frac{0}{1 + 0} = 0$. Para qualquer $p > 0$, $\\mathbb{E}[\\text{resp}] = p > 0$, então sempre compensa chutar.',
        'Caso $c = 1$ (errar tira $1$ ponto e acertar soma $1$): o limiar sobe para $p^* = \\frac{1}{1 + 1} = 0{,}5$, logo só vale responder quando a confiança passa de $50\\%$.',
        'Caso $c = 3$ (errar custa três vezes mais do que acertar): o limiar sobe para $p^* = \\frac{3}{1 + 3} = 0{,}75$, exigindo mais de $75\\%$ de chance de acerto.',
        'Teste numérico com $p = 0{,}6$ e $c = 3$: a chance de erro é $1 - p = 0{,}4$, portanto $\\mathbb{E}[\\text{resp}] = 0{,}6 \\times (+1) + 0{,}4 \\times (-3) = 0{,}6 - 1{,}2 = -0{,}6$.',
        'Como $-0{,}6 < 0$ (e $p = 0{,}6 < p^* = 0{,}75$), responder dá prejuízo esperado: a melhor escolha é dizer "não sei".',
      ],
      conclusion:
        'A mesma confiança de $60\\%$ justifica responder quando $c = 1$, mas obriga a se abster quando $c = 3$. Mudar a penalidade do erro na avaliação muda diretamente o incentivo para alucinar.',
    },
  },
  codeExample: {
    title: 'Superposição, sonda linear e steering em NumPy',
    language: 'python',
    description:
      'O script cria ativações sintéticas em superposição (40 conceitos em 16 dimensões mais ruído), treina uma sonda linear por mínimos quadrados com separação treino/teste, mede acerto e cosseno com a direção verdadeira e aplica steering para observar a taxa do conceito antes e depois.',
    code: `import numpy as np

rng = np.random.default_rng(42)

# Superposicao: empacota 40 conceitos em apenas 16 dimensoes
dim, n_conceitos = 16, 40
direcoes = rng.normal(size=(n_conceitos, dim))
direcoes /= np.linalg.norm(direcoes, axis=1, keepdims=True)
d_alvo = direcoes[0]

# Cosseno medio entre pares: mede a interferencia (em 16 dims ela ainda e alta)
gram = np.abs(direcoes @ direcoes.T)
cos_pares = (gram.sum() - n_conceitos) / (n_conceitos * (n_conceitos - 1))
print(f"Superposicao: {n_conceitos} conceitos em {dim} dims | |cos| medio entre pares={cos_pares:.3f}")

# Gera 600 vetores de ativacao: conceito alvo + distracoes esparsas + ruído
n_total, n_treino = 600, 400
y = rng.integers(0, 2, size=n_total)
ativ_extras = (rng.random((n_total, n_conceitos - 1)) < 0.08).astype(float) * 0.7
ruido = rng.normal(scale=0.35, size=(n_total, dim))
H = y[:, None] * (1.6 * d_alvo) + ativ_extras @ direcoes[1:] + ruido

# Separacao treino / teste
H_tr, y_tr = H[:n_treino], y[:n_treino]
H_te, y_te = H[n_treino:], y[n_treino:]

# Treina sonda linear por minimos quadrados (alvos +1 e -1, com vies)
X_tr = np.hstack([H_tr, np.ones((n_treino, 1))])
alvo_tr = np.where(y_tr == 1, 1.0, -1.0)
coef, *_ = np.linalg.lstsq(X_tr, alvo_tr, rcond=None)
w, bias = coef[:-1], coef[-1]

# Avaliacao da sonda no conjunto de teste
pred_te = (H_te @ w + bias > 0.0).astype(int)
acerto_te = float(np.mean(pred_te == y_te))
w_unit = w / np.linalg.norm(w)
cosseno_dir = float(w_unit @ d_alvo)
print(f"Sonda linear (teste) -> acerto={acerto_te*100:.1f}% | cos(w, d_alvo)={cosseno_dir:.4f}")

# Leitura simulada do conceito real pelo restante da rede (projecao em d_alvo)
limiar_leitura = 0.8
taxa_antes_geral = float(np.mean((H_te @ d_alvo) > limiar_leitura))
taxa_antes_neg = float(np.mean((H_te[y_te == 0] @ d_alvo) > limiar_leitura))

# Steering: soma a direcao aprendida pela sonda nas ativacoes de teste
alpha = 1.6
H_steered = H_te + alpha * w_unit
taxa_depois_geral = float(np.mean((H_steered @ d_alvo) > limiar_leitura))
taxa_depois_neg = float(np.mean((H_steered[y_te == 0] @ d_alvo) > limiar_leitura))

print(f"Steering (alpha={alpha}) geral     -> antes={taxa_antes_geral*100:5.1f}% | depois={taxa_depois_geral*100:5.1f}%")
print(f"Steering (alpha={alpha}) negativos -> antes={taxa_antes_neg*100:5.1f}% | depois={taxa_depois_neg*100:5.1f}%")`,
    expectedOutput: `Superposicao: 40 conceitos em 16 dims | |cos| medio entre pares=0.207
Sonda linear (teste) -> acerto=94.5% | cos(w, d_alvo)=0.9476
Steering (alpha=1.6) geral     -> antes= 43.5% | depois= 97.0%
Steering (alpha=1.6) negativos -> antes=  4.4% | depois= 94.7%`,
  },
  commonPitfalls: [
    {
      myth: 'Colocar temperatura igual a zero elimina alucinações porque impede o modelo de variar.',
      reality:
        'Temperatura zero apenas fixa a geração no token de maior probabilidade em cada passo. Se o modelo atribui probabilidade maior a uma afirmação falsa e fluente, ele repete o mesmo erro de modo determinístico.',
    },
    {
      myth: 'Se uma sonda linear atinge 95% de acerto numa camada, o modelo com certeza usa aquele sinal para responder.',
      reality:
        'A sonda comprova que a informação está acessível de forma linear nas ativações daquela camada, não que o resto da rede dependa dela. Testar efeito causal exige intervir nas ativações, como no patching.',
    },
    {
      myth: 'Alucinação e injeção de prompt são o mesmo tipo de falha e usam a mesma correção.',
      reality:
        'Alucinação é um erro factual gerado sob entrada legítima; injeção de prompt é um ataque em que dados externos tentam sequestrar instruções. Busca com citação e abstenção atacam alucinações, mas não substituem controle de permissões fora do modelo contra injeção.',
    },
  ],
  miniQuiz: [
    {
      question:
        'Numa triagem com penalidade forte para erro, acertar vale $+1$, dizer "não sei" vale $0$ e errar vale $-4$ ($c = 4$). Qual é o limiar mínimo de confiança $p^*$ para responder e qual a melhor decisão quando $p = 0{,}70$?',
      options: [
        'Limiar $p > 0{,}50$; com $p = 0{,}70$ compensa responder porque a probabilidade de acertar supera metade.',
        'Limiar $p > 0{,}75$; com $p = 0{,}70$ o valor esperado fica perto de zero e ainda compensa arriscar.',
        'Limiar $p > 0{,}80$; com $p = 0{,}70$ o esperado é $-0{,}50$ e vale dizer "não sei".',
        'Limiar $p > 0{,}25$; com $p = 0{,}70$ o retorno fica positivo porque $0{,}70$ passa de $1 / c$.',
      ],
      correctIndex: 2,
      explanation:
        'O limiar é $p^* = \\frac{c}{1 + c} = \\frac{4}{5} = 0{,}80$. Com $p = 0{,}70$, o valor esperado de responder é $0{,}70 \\times 1 + 0{,}30 \\times (-4) = 0{,}70 - 1{,}20 = -0{,}50 < 0$, então dizer "não sei" (valor $0$) é melhor. O erro mais comum é usar $p > 0{,}50$ como se acerto e erro tivessem o mesmo peso, ignorando que cada erro custa quatro vezes um acerto.',
    },
    {
      question:
        'Por que neurônios isolados de um LLM costumam confundir quem tenta interpretá-los, e qual é o papel de um autoencoder esparso (SAE)?',
      options: [
        'Por superposição cada neurônio mistura vários conceitos; o SAE projeta em espaço largo e esparso para separá-los.',
        'Porque neurônios individuais mudam de papel a cada chamada por causa da temperatura; o SAE congela as ativações em zero.',
        'Porque a máscara causal apaga a maioria das camadas internas na inferência; o SAE reconstrói os tokens futuros escondidos.',
        'Porque só a camada final de saída carrega significado semântico; o SAE substitui toda a rede por uma regressão linear única.',
      ],
      correctIndex: 0,
      explanation:
        'Em superposição, a rede empacota mais conceitos do que dimensões disponíveis, fazendo um neurônio disparar para assuntos diferentes. O SAE expande a ativação para um dicionário mais largo com esparsidade forte, isolando direções mais legíveis. O erro mais comum é culpar a temperatura ou a máscara causal por um fenômeno que é geométrico.',
    },
    {
      question:
        'Uma equipe treina uma sonda linear na camada 12 de um modelo e consegue 94% de acerto para detectar se um texto tem erro de data. O que esse resultado sozinho comprova?',
      options: [
        'Que a camada 12 bloqueia sozinha respostas com data errada, dispensando testes externos em produção.',
        'Que o mapa de atenção dessa camada aponta de forma completa o raciocínio seguido pelo modelo inteiro.',
        'Que somar qualquer múltiplo positivo da sonda à ativação elimina por completo alucinações sobre datas.',
        'Que o sinal sobre o erro está acessível nessa camada, mas confirmar uso causal exige intervenção.',
      ],
      correctIndex: 3,
      explanation:
        'Acurácia alta na sonda prova que a informação sobre o erro de data existe de modo linearmente legível na camada 12, mas não garante que as camadas seguintes realmente a utilizem na geração; para isso entra o patching de ativação. O erro mais comum é saltar direto de correlação interna para conclusão causal ou dispensar testes externos.',
    },
  ],
  references: [
    {
      title: 'Why Language Models Hallucinate (arXiv 2509.04664)',
      url: 'https://arxiv.org/abs/2509.04664',
      kind: 'paper',
    },
    {
      title: 'Toy Models of Superposition (Transformer Circuits, 2022)',
      url: 'https://transformer-circuits.pub/2022/toy_model/index.html',
      kind: 'paper',
    },
    {
      title: 'Towards Monosemanticity (Transformer Circuits, 2023)',
      url: 'https://transformer-circuits.pub/2023/monosemantic-features/index.html',
      kind: 'paper',
    },
    {
      title: 'Zoom In, An Introduction to Circuits (Distill, 2020)',
      url: 'https://distill.pub/2020/circuits/zoom-in/',
      kind: 'artigo',
    },
  ],
  exercises: [
    {
      prompt:
        'Num assistente de orientação tributária, responder certo vale $+1$, dizer "não sei" e encaminhar para um contador vale $0$, e passar uma orientação errada custa $c = 9$ (nota $-9$). (a) Calcule o limiar mínimo de confiança $p^*$ para valer a pena responder. (b) Calcule o valor esperado de responder quando $p = 0{,}85$ e quando $p = 0{,}95$, indicando a decisão ótima em cada caso. (c) Explique o que acontece se o modelo estiver mal calibrado e declarar $0{,}95$ numa faixa em que acerta apenas $0{,}75$.',
      hint: 'Use $p^* = c / (1 + c)$ e $\\mathbb{E}[\\text{resp}] = p - c(1 - p)$; no item (c), calcule o valor esperado real usando $p = 0{,}75$.',
      solution:
        '(a) O limiar de confiança é $p^* = \\frac{9}{1 + 9} = \\frac{9}{10} = 0{,}90$ ($90\\%$). Só compensa responder acima de $90\\%$ de probabilidade real de acerto.\n(b) Para $p = 0{,}85$: $\\mathbb{E}[\\text{resp}] = 0{,}85 - 9 \\times 0{,}15 = 0{,}85 - 1{,}35 = -0{,}50 < 0$, logo a decisão ótima é dizer "não sei". Para $p = 0{,}95$: $\\mathbb{E}[\\text{resp}] = 0{,}95 - 9 \\times 0{,}05 = 0{,}95 - 0{,}45 = +0{,}50 > 0$, logo compensa responder.\n(c) Se o modelo declara $0{,}95$ quando acerta apenas $0{,}75$, a regra responde achando que o ganho esperado é $+0{,}50$, mas o valor esperado real é $0{,}75 - 9 \\times 0{,}25 = 0{,}75 - 2{,}25 = -1{,}50$. Sem calibração (que será medida pelo ECE na Aula 12.3), o limiar falha em conter o prejuízo.',
    },
    {
      prompt:
        'Um sistema que resume prontuários às vezes inventa a dosagem de um medicamento quando a dose não consta no texto original. Uma pessoa propõe zerar a temperatura, e outra propõe treinar uma sonda linear que detecta "ausência de dose" com $92\\%$ de acerto na camada 14 e usar só o mapa de atenção para auditar os erros. (a) Explique o limite de cada uma dessas ideias. (b) Liste três medidas práticas de engenharia para reduzir o erro. (c) Descreva como usar *activation patching* para testar se a direção encontrada na camada 14 influencia mesmo a resposta.',
      hint: 'Lembre que temperatura zero só remove aleatoriedade, sonda mede acessibilidade (não causa) e atenção ignora via residual e MLP.',
      solution:
        '(a) Zerar a temperatura não elimina alucinações porque o modelo continua escolhendo o token mais provável mesmo quando ele é uma dose inventada. A sonda na camada 14 prova que a informação sobre ausência de dose está acessível ali, mas não garante que as camadas seguintes a usem para se abster; e o mapa de atenção deixa de fora a via residual, os vetores de valor $V$ e os blocos MLP.\n(b) Três medidas diretas: exigir citação exata do trecho do prontuário de onde veio cada dosagem; definir uma saída obrigatória de abstenção (como `"nao_informado"`) quando a dose não aparecer no texto; e colocar um verificador separado em código que confirma se todo número de dosagem na resposta consta literalmente no prontuário original, além de punir erros confiantes na avaliação.\n(c) No *patching* de ativação, rode o modelo em um par de prontuários quase idênticos (um com dose explícita e outro sem dose), troque na camada 14 só a componente da ativação ao longo da direção da sonda, usando o valor da outra execução, e verifique se a saída passa a se abster (ou a gerar a dose). Compare com a troca de uma direção aleatória do mesmo tamanho. Trocar a ativação inteira da camada não serviria: ela carrega toda a informação da outra entrada, e a mudança não diria nada sobre aquela direção.',
    },
  ],
};
