import type { ExamQuestion, Flashcard, PythonLab, Week } from '../types/course';

export const week0: Week[] = [
  // ============================================================================
  // SEMANA 0: Nivelamento — Python, Matemática Essencial e Ambiente
  // ============================================================================
  {
    id: 0,
    slug: 'nivelamento-python-matematica-ambiente',
    phase: 'Nivelamento',
    title: 'Nivelamento: Python, Matemática Essencial e Ambiente',
    subtitle:
      'O ponto de partida para quem sabe apenas aritmética: programar em Python com NumPy, ler fórmulas sem susto e preparar o ambiente de trabalho.',
    estimatedHours: '5–7 horas',
    difficulty: 'Iniciante',
    accent: 'emerald',
    mathPrereq:
      'Apenas as quatro operações de aritmética: soma, subtração, multiplicação e divisão.',
    learningGoals: [
      'Escrever scripts curtos em Python usando variáveis, listas, dicionários, decisões, laços, funções e arrays do NumPy.',
      'Ler e calcular funções, somatórios, potências, logaritmos, seno, cosseno e símbolos comuns de Inteligência Artificial.',
      'Usar o terminal, criar ambientes virtuais com venv, trabalhar em Jupyter/Colab e versionar projetos com Git.',
      'Interpretar mensagens de erro do Python e planejar o consumo de memória de tabelas numéricas.',
    ],
    pythonLabId: 'lab-w0',
    lessons: [
      // ------------------------------------------------------------------------
      // AULA 0.1
      // ------------------------------------------------------------------------
      {
        id: 'w0-l1',
        weekId: 0,
        number: '0.1',
        title: 'Python Essencial e NumPy — Do Zero às Primeiras Contas com Dados',
        tagline:
          'O que é uma variável, como o computador segue instruções passo a passo e como fazer contas em bloco com NumPy.',
        durationMin: 40,
        intuition: {
          hook: 'Você já anotou contas do mês num papel ou numa calculadora e pensou: "queria apertar um botão e refazer tudo quando um preço muda"? Programar em Python é exatamente ensinar o computador a guardar esses números e repetir a conta sem errar.',
          analogyTitle: 'Gavetas com Etiqueta e uma Planilha Automática',
          analogyBody:
            'Pense na memória do computador como um armário cheio de gavetas. Quando escrevemos `preco = 12.50`, criamos uma **variável**: colamos a etiqueta `preco` numa gaveta e guardamos o número `12.50` dentro dela. Uma **lista** é uma prateleira numerada cheia de itens em fila. Uma **função** é uma receita pronta que recebe ingredientes e devolve o prato pronto. Por fim, o **NumPy** transforma essas prateleiras em calculadoras paralelas: em vez de aplicar um desconto item por item, ele faz a conta na fila inteira de uma vez.',
          keyTakeaways: [
            'Uma variável guarda um valor com um nome legível; em Python, `=` significa "guardar valor", enquanto `==` significa "comparar se é igual".',
            'Listas guardam sequências ordenadas começando sempre no índice `0`; dicionários guardam pares de chave e valor.',
            'Blocos de `if`, `for` e `def` usam recuo de 4 espaços (indentação) para mostrar ao Python o que pertence a cada comando.',
            'Arrays do NumPy (`np.array`) permitem somar, multiplicar e tirar médias de tabelas inteiras sem escrever laços manuais.',
          ],
        },
        sections: [
          {
            title: 'O Que é uma Variável e Quais Tipos de Dados Existem',
            body: `Uma **variável** é um nome que você escolhe para guardar um dado na memória do computador. Em vez de repetir o número \`249.90\` em dez lugares diferentes, você guarda uma vez e usa o nome sempre que precisar:

\`\`\`python
preco_cafe = 24.50       # float (número decimal; em Python usa-se ponto, não vírgula)
pacotes = 3              # int (número inteiro)
loja = "Mercado Central" # str (texto, chamado de string, sempre entre aspas)
tem_desconto = True      # bool (valor lógico: True para verdadeiro, False para falso)
total = preco_cafe * pacotes
\`\`\`

Cada linha acima executa uma ordem de cima para baixo. Repare no texto após o símbolo \`#\`: isso é um **comentário**. O Python ignora comentários; eles servem apenas para humanos lerem o código com facilidade.

As operações básicas seguem a aritmética que você já conhece:
- \`+\` soma e \`-\` subtração.
- \`*\` multiplicação e \`/\` divisão (em Python, \`10 / 2\` resulta no decimal \`5.0\`).
- \`**\` potência: \`2 ** 3\` significa $2 \\times 2 \\times 2 = 8$.

Um detalhe que confunde no começo: o sinal \`=\` não pergunta se os dois lados são iguais — ele **atribui** o resultado da direita ao nome da esquerda. Quando escrevemos \`contador = contador + 1\`, o computador lê o valor antigo de \`contador\`, soma \`1\` e guarda o resultado de volta na mesma gaveta. Para perguntar se dois valores são iguais, usamos dois sinais: \`==\`.`,
            callout: {
              type: 'tip',
              title: 'Ponto no Lugar da Vírgula',
              content:
                'No português escrevemos `19,90`, mas Python segue o padrão internacional e usa ponto para casas decimais: `19.90`. Se você escrever `preco = 19,90`, o Python entende dois números separados (uma tupla `(19, 90)`), e não dezenove inteiros e noventa centavos.',
            },
          },
          {
            title: 'Listas, Dicionários, Decisões e Repetições',
            body: `Quando trabalhamos com dados reais — gastos do mês, notas de alunos ou temperaturas da semana — não faz sentido criar 50 variáveis soltas como \`gasto1\`, \`gasto2\`, \`gasto3\`. Usamos **estruturas de dados**:

- **Lista (\`list\`):** uma fila ordenada entre colchetes. Exemplo: \`gastos = [185.0, 210.0, 165.0, 200.0]\`. Para pegar um item, usamos o número da posição (**índice**) entre colchetes. **Atenção:** a contagem em Python começa no \`0\`! Logo, \`gastos[0]\` é \`185.0\` (o primeiro item), \`gastos[1]\` é \`210.0\` (o segundo) e \`gastos[-1]\` é \`200.0\` (o último).
- **Dicionário (\`dict\`):** guarda pares \`chave: valor\` entre chaves, como uma ficha cadastral. Exemplo: \`cliente = {"nome": "Ana", "idade": 34}\`. Acessamos pelo nome da chave: \`cliente["nome"]\` devolve \`"Ana"\`.

Para fazer o programa tomar decisões e repetir tarefas, usamos \`if/else\` e \`for\`:

\`\`\`python
limite = 200.0
for valor in gastos:          # percorre cada número da lista, um de cada vez
    if valor > limite:        # testa a condição (maior que 200.0)
        print("Alto:", valor) # os 4 espaços mostram que esta linha está dentro do if
    else:
        print("Ok:", valor)
\`\`\`

Repare no recuo à esquerda (chamado de **indentação**, por padrão 4 espaços). Em Python, esse recuo não é apenas estética: ele define exatamente quais linhas pertencem ao \`for\` e quais pertencem ao \`if\`. Se o recuo ficar desalinhado, o Python acusa \`IndentationError\`.`,
            callout: {
              type: 'warning',
              title: 'Por Que o Índice Começa em Zero?',
              content:
                'Pense no índice como a distância (quantos passos pular) a partir do início da fila. Para chegar ao primeiro item você dá `0` passos (`lista[0]`); para chegar ao segundo, dá `1` passo (`lista[1]`). Em uma lista com 4 itens, os índices válidos são `0, 1, 2, 3` — pedir `lista[4]` causa `IndexError`.',
            },
          },
          {
            title: 'Funções: Empacotando Contas Para Reutilizar',
            body: `Uma **função** é um bloco de código com nome próprio que recebe entradas (chamadas de **parâmetros**), faz um processamento e devolve um resultado com \`return\`. Em vez de copiar e colar a mesma conta dez vezes, você define a função uma vez com \`def\` e chama quantas vezes quiser:

\`\`\`python
def aplicar_desconto(preco, percentual):
    fator = 1.0 - (percentual / 100.0)
    return preco * fator

print(aplicar_desconto(200.0, 15))  # devolve 170.0
print(aplicar_desconto(80.0, 10))   # devolve 72.0
\`\`\`

Explicando cada linha:
- Linha 1: \`def aplicar_desconto(preco, percentual):\` cria a função e avisa que ela precisa de duas entradas. Os dois-pontos \`:\` anunciam o início do bloco interno.
- Linha 2: calcula quanto sobra do preço após tirar o desconto (por exemplo, $1 - 15/100 = 0{,}85$).
- Linha 3: \`return preco * fator\` encerra a função e entrega o resultado para quem a chamou. Sem \`return\`, a função devolve \`None\` (vazio).
- Linhas 5 e 6: chamam a função com valores reais e exibem o resultado na tela usando \`print(...)\`.

Note a diferença entre \`print\` e \`return\`: \`print\` apenas escreve texto na tela para você ler; \`return\` entrega o valor de volta para o restante do programa continuar fazendo contas com ele.`,
            callout: {
              type: 'tip',
              title: 'Funções Curtas São Mais Fáceis de Testar',
              content:
                'Uma boa prática desde o primeiro dia é dar a cada função uma única responsabilidade clara — por exemplo, uma função para calcular o total e outra para calcular a média. Fica muito mais fácil achar erros quando cada peça faz uma coisa só.',
            },
          },
          {
            title: 'NumPy: Listas Numéricas Rápidas e Contas em Bloco',
            body: `Python puro é excelente para organizar a lógica de um programa, mas fazer milhões de contas dentro de laços \`for\` fica lento. Por isso, praticamente toda biblioteca de Inteligência Artificial usa o **NumPy** (*Numerical Python*), importado por convenção com o apelido \`np\`:

\`\`\`python
import numpy as np

gastos = np.array([185.0, 210.0, 165.0, 200.0])
com_desconto = gastos * 0.90  # multiplica todos os 4 números de uma vez
\`\`\`

A estrutura central do NumPy é o **array** (\`np.array\`), que guarda números do mesmo tipo em blocos contínuos na memória. Veja o que muda em relação a uma lista comum:
- **Contas elemento a elemento:** se \`a = np.array([10, 20])\` e \`b = np.array([3, 5])\`, então \`a + b\` produz \`array([13, 25])\`. Em listas comuns do Python, \`[10, 20] + [3, 5]\` apenas cola uma fila atrás da outra, gerando \`[10, 20, 3, 5]\`!
- **Tabelas 2D e \`.shape\`:** um array pode ter linhas e colunas, como uma planilha. Se \`notas = np.array([[7, 8, 9], [6, 5, 10]])\`, a propriedade \`notas.shape\` devolve \`(2, 3)\` — sempre **(linhas, colunas)**.
- **Resumos em uma linha:** \`np.sum(gastos)\` soma tudo, \`np.mean(gastos)\` calcula a média aritmética, \`np.min(gastos)\` acha o menor valor e \`np.max(gastos)\` acha o maior.

Nas próximas semanas, esses arrays 1D e 2D receberão os nomes matemáticos de **vetores** e **matrizes**. O código que você acabou de aprender já é a mesma base usada em modelos de aprendizado de máquina.`,
            callout: {
              type: 'math',
              title: 'Vetorização: Adeus aos Laços Lentos',
              content:
                'Quando você escreve `gastos * 0.90` no NumPy, o laço de repetição ainda existe, mas roda em código C compilado por baixo dos panos. Esse estilo de escrever contas inteiras sem `for` em Python chama-se **vetorização** e deixa o código mais curto e muito mais rápido.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Média Aritmética Simples e Média Ponderada',
          formulaLatex:
            '\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n}, \\qquad \\bar{x}_w = \\frac{w_1 x_1 + w_2 x_2 + \\dots + w_n x_n}{w_1 + w_2 + \\dots + w_n}',
          explanation:
            'A média aritmética simples ($\\bar{x}$) trata todos os valores igualmente: somamos todos os $n$ números e dividimos pela quantidade $n$. Já a média ponderada ($\\bar{x}_w$) atribui a cada valor $x_i$ um peso $w_i$ de importância — exatamente a mesma lógica que um neurônio artificial usa ao dar pesos diferentes para cada informação de entrada.',
          symbolGlossary: [
            {
              symbol: '\\bar{x}',
              meaning: 'Média aritmética simples dos valores (lida como "x barra")',
              intuition:
                'O ponto de equilíbrio dos números: o valor que cada item teria se o total fosse repartido em partes iguais.',
            },
            {
              symbol: 'x_1, x_2, \\dots, x_n',
              meaning: 'Os $n$ valores individuais de uma lista de dados',
              intuition:
                'Por exemplo, as notas de um estudante ou os gastos de cada semana do mês.',
            },
            {
              symbol: 'n',
              meaning: 'Quantidade total de elementos na lista',
              intuition:
                'Em Python, corresponde exatamente a `len(valores)` (o comprimento da lista).',
            },
            {
              symbol: 'w_i',
              meaning: 'Peso associado ao valor $x_i$',
              intuition:
                'Define o quanto aquele item influencia o resultado final; um peso maior puxa a média na direção daquele valor.',
            },
            {
              symbol: '\\bar{x}_w',
              meaning: 'Média ponderada pelos pesos $w$',
              intuition:
                'A média "justa" quando alguns itens valem mais do que outros, como provas com pesos diferentes.',
            },
          ],
          workedExample: {
            title: 'Calculando a Nota Final de um Curso (Simples vs. Ponderada)',
            steps: [
              'Suponha três avaliações: Prova 1 com nota $x_1 = 6{,}0$ (peso $w_1 = 2$), Trabalho com nota $x_2 = 9{,}0$ (peso $w_2 = 3$) e Prova 2 com nota $x_3 = 8{,}0$ (peso $w_3 = 5$).',
              'Na **média simples**, ignoramos os pesos: $\\bar{x} = \\frac{6{,}0 + 9{,}0 + 8{,}0}{3} = \\frac{23{,}0}{3} \\approx 7{,}67$.',
              'Na **média ponderada**, primeiro multiplicamos cada nota pelo seu peso: $(2 \\times 6{,}0) = 12{,}0$, $(3 \\times 9{,}0) = 27{,}0$ e $(5 \\times 8{,}0) = 40{,}0$.',
              'Somamos esses produtos: $12{,}0 + 27{,}0 + 40{,}0 = 79{,}0$.',
              'Dividimos pela soma dos pesos ($2 + 3 + 5 = 10$): $\\bar{x}_w = \\frac{79{,}0}{10} = 7{,}90$.',
            ],
            conclusion:
              'Como a Prova 2 tinha metade do peso total ($5$ em $10$) e a nota foi $8{,}0$, a média ponderada ($7{,}90$) subiu em relação à média simples ($7{,}67$). No NumPy, essa conta inteira cabe em uma linha: `np.sum(pesos * notas) / np.sum(pesos)`.',
          },
        },
        codeExample: {
          title: 'Controle de Gastos do Mês em Python Puro e NumPy',
          language: 'python',
          description:
            'Este script compara uma lista comum do Python (com laço `for`, `if/else` e função `def`) com o mesmo cálculo vetorizado em `np.array`. Cada linha está comentada para você acompanhar o fluxo exato de execução.',
          code: `import numpy as np

# 1. Variáveis simples: guardam um valor único na memória
orcamento_mensal = 800.0
categoria = "Supermercado"

# 2. Lista em Python: sequência ordenada (o primeiro item fica no índice 0)
gastos_semanais = [185.0, 210.0, 165.0, 200.0]
print("Categoria:", categoria)
print("Gasto da 1a semana (índice 0):", gastos_semanais[0])

# 3. Função com 'def' e laço 'for': soma os valores passo a passo
def calcular_total(valores):
    acumulador = 0.0
    for valor in valores:
        acumulador = acumulador + valor
    return acumulador

total_mes = calcular_total(gastos_semanais)
if total_mes <= orcamento_mensal:
    status = "Dentro do orçamento"
else:
    status = "Acima do orçamento"
print(f"Total no mês: {total_mes:.2f} reais ({status})")

# 4. NumPy: transforma a lista em array para fazer contas sem laço 'for'
gastos_np = np.array(gastos_semanais, dtype=float)
gastos_com_desconto = gastos_np * 0.90  # aplica 10% de desconto em todas as semanas
print("Formato (shape):", gastos_np.shape)
print(f"Média semanal: {np.mean(gastos_np):.2f} reais")
print("Semanas com 10% de desconto:", np.round(gastos_com_desconto, 2))
print(f"Novo total com desconto: {np.sum(gastos_com_desconto):.2f} reais")`,
          expectedOutput: `Categoria: Supermercado
Gasto da 1a semana (índice 0): 185.0
Total no mês: 760.00 reais (Dentro do orçamento)
Formato (shape): (4,)
Média semanal: 190.00 reais
Semanas com 10% de desconto: [166.5 189.  148.5 180. ]
Novo total com desconto: 684.00 reais`,
        },
        commonPitfalls: [
          {
            myth: 'Para pegar o primeiro item de uma lista em Python devo escrever `lista[1]`.',
            reality:
              'Em Python (e na maioria das linguagens usadas em IA), os índices começam em `0`. `lista[0]` devolve o primeiro elemento e `lista[1]` devolve o segundo.',
          },
          {
            myth: 'Escrever `lista_a + lista_b` em Python puro soma os números das duas listas posição por posição.',
            reality:
              'Em listas comuns do Python, o operador `+` faz concatenação (junta as duas filas em uma lista maior). Para somar posição por posição, converta para `np.array` no NumPy.',
          },
          {
            myth: 'Se uma função usa `print(resultado)` no final, já posso guardar a saída dela em outra variável.',
            reality:
              '`print` apenas exibe o texto na tela e devolve `None`. Para reaproveitar o valor calculado em outras contas, a função precisa terminar com `return resultado`.',
          },
        ],
        miniQuiz: [
          {
            question:
              'No Python, temos a lista `precos = [12, 25, 18, 40]`. Qual valor a expressão `precos[1]` retorna e por quê?',
            options: [
              'Retorna 25, porque os índices de listas em Python começam no zero.',
              'Retorna 12, porque o índice 1 sempre aponta para o primeiro item da lista.',
              'Retorna [12, 25], porque o número entre colchetes pega todos os itens até 1.',
              'Gera erro de sintaxe, porque listas em Python só aceitam nomes de texto.',
            ],
            correctIndex: 0,
            explanation:
              'Como a contagem começa em `0`, `precos[0]` é `12` e `precos[1]` é o segundo elemento da lista, que vale `25`.',
          },
          {
            question:
              'Qual é o resultado de `[10, 20] + [30, 40]` em Python puro, comparado com `np.array([10, 20]) + np.array([30, 40])` no NumPy?',
            options: [
              'Ambos retornam [40, 60], pois o operador + sempre faz soma aritmética em Python.',
              'Ambos retornam [10, 20, 30, 40], pois somar sequências apenas junta os elementos.',
              'A lista gera [10, 20, 30, 40]; o array NumPy soma posição a posição: [40, 60].',
              'A lista gera [40, 60]; o array NumPy devolve erro por exigir um laço for explícito.',
            ],
            correctIndex: 2,
            explanation:
              'Listas nativas usam `+` para concatenar sequências, enquanto arrays do NumPy executam operações matemáticas elemento a elemento.',
          },
          {
            question:
              'Você cria a tabela `notas = np.array([[7, 8, 9], [6, 5, 10]])`. O que `notas.shape` informa sobre essa estrutura?',
            options: [
              'Retorna (3, 2), indicando 3 linhas horizontais e 2 colunas verticais de números.',
              'Retorna (2, 3), indicando 2 linhas e 3 colunas armazenadas nessa tabela NumPy.',
              'Retorna 6, indicando apenas a quantidade total de números guardados na memória.',
              'Retorna (2, 3, 6), listando linhas, colunas e o total de elementos na sequência.',
            ],
            correctIndex: 1,
            explanation:
              'O atributo `.shape` descreve as dimensões na ordem `(linhas, colunas)`. Como há duas listas internas de 3 números cada, o formato é `(2, 3)`.',
          },
        ],
        exercises: [
          {
            prompt:
              'Escreva uma função `media_simples(valores)` em Python puro (usando `for` e `len`, sem `np.mean`) que receba uma lista não vazia de números e retorne a média aritmética. Teste mentalmente com `[10, 20, 30, 40]`.',
            hint: 'Inicialize `soma = 0.0`, some cada item no laço `for` e divida por `len(valores)` no `return`.',
            solution:
              '```python\ndef media_simples(valores):\n    soma = 0.0\n    for v in valores:\n        soma = soma + v\n    return soma / len(valores)\n\nprint(media_simples([10, 20, 30, 40]))  # saída: 25.0\n```\nPasso a passo: a soma acumula `10 + 20 + 30 + 40 = 100.0`; `len(valores)` vale `4`; `100.0 / 4 = 25.0`.',
          },
          {
            prompt:
              'Usando NumPy, você tem `notas = np.array([6.0, 9.0, 8.0])` e `pesos = np.array([2.0, 3.0, 5.0])`. Escreva a expressão vetorizada que calcula a média ponderada $\\bar{x}_w$ e confira o valor numérico.',
            hint: 'Multiplique `notas * pesos`, some com `np.sum(...)` e divida pela soma dos pesos.',
            solution:
              '```python\nimport numpy as np\nnotas = np.array([6.0, 9.0, 8.0])\npesos = np.array([2.0, 3.0, 5.0])\nmedia_ponderada = np.sum(notas * pesos) / np.sum(pesos)\nprint(media_ponderada)  # saída: 7.9\n```\nConferência: `notas * pesos` resulta em `[12.0, 27.0, 40.0]`, cuja soma é `79.0`. Dividindo por `2 + 3 + 5 = 10.0`, obtemos `7.9`.',
          },
          {
            prompt:
              'Um array 2D `vendas` guarda as vendas de 3 lojas ao longo de 4 meses. Qual será `vendas.shape`? Como você seleciona toda a primeira linha (Loja 0) e apenas o valor da segunda loja no terceiro mês?',
            hint: 'Lembre-se de que tanto o índice de linha quanto o de coluna começam em `0`.',
            solution:
              'O formato é `(3, 4)` (3 linhas para as lojas, 4 colunas para os meses). A primeira linha inteira é acessada por `vendas[0]` (ou `vendas[0, :]`). A segunda loja tem índice de linha `1` e o terceiro mês tem índice de coluna `2`, então o valor exato é `vendas[1, 2]`.',
          },
        ],
        references: [
          {
            title: 'Tutorial Oficial do Python 3 (em português)',
            url: 'https://docs.python.org/pt-br/3/tutorial/',
            kind: 'docs',
          },
          {
            title: 'NumPy: The Absolute Basics for Beginners (Documentação Oficial)',
            url: 'https://numpy.org/doc/stable/user/absolute_beginners.html',
            kind: 'docs',
          },
          {
            title: 'Tipos Embutidos do Python — Listas, Dicionários e Números (Documentação Oficial)',
            url: 'https://docs.python.org/pt-br/3/library/stdtypes.html',
            kind: 'docs',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 0.2
      // ------------------------------------------------------------------------
      {
        id: 'w0-l2',
        weekId: 0,
        number: '0.2',
        title:
          'Funções, Somatório, Exponencial, Logaritmo, Seno/Cosseno e Notação Matemática',
        tagline:
          'Desmistifique os símbolos que aparecem em toda aula de IA — começando pela aritmética do dia a dia.',
        durationMin: 45,
        intuition: {
          hook: 'Muitos iniciantes travam diante de uma página de IA não porque a conta é difícil, mas porque parece outro idioma: $\\Sigma$, $\\theta$, $\\mathbb{R}^d$, $\\log$, $\\cos\\theta$. Quando você descobre que quase todo símbolo é apenas um apelido curto para uma conta simples, o susto desaparece.',
          analogyTitle: 'Símbolos Matemáticos Como Ícones de Aplicativo',
          analogyBody:
            'No celular, você não lê "abrir ferramenta para registrar foto com a lente" — você toca num ícone pequeno de câmera. Na matemática, os símbolos fazem o mesmo papel: $\\Sigma$ é o ícone de "somar uma fila de números", $\\log_2(x)$ é o ícone de "quantas vezes preciso dobrar para chegar em $x$", e $\\mathbb{R}^d$ é apenas o rótulo de "uma lista com $d$ números reais". A matemática por trás de muita IA moderna é aritmética empacotada em ícones curtos.',
          keyTakeaways: [
            'Uma função $f_\\theta(x)$ recebe uma entrada $x$, usa parâmetros ajustáveis $\\theta$ e devolve uma saída; $\\hat{y}$ indica uma previsão do modelo.',
            'O somatório $\\sum_{i=1}^{n} x_i$ é exatamente o equivalente matemático de um laço `for` que acumula somas.',
            'Logaritmo responde "quantas vezes preciso multiplicar a base para chegar neste número?" e transforma multiplicações em somas.',
            'Cosseno e seno medem as coordenadas horizontal e vertical de um giro em um círculo de raio $1$; em Python, ângulos entram em radianos.',
          ],
        },
        sections: [
          {
            title: 'Funções e o Vocabulário de Símbolos da IA',
            body: `Uma **função** é uma regra fixa que recebe uma entrada, faz uma conta e devolve uma saída. Pense no preço de uma corrida por aplicativo: bandeirada fixa de 5 reais mais 2 reais por quilômetro rodado. Se chamarmos a distância de $x$, escrevemos:

$$f(x) = 5 + 2x$$

- Para $x = 3$ quilômetros: $f(3) = 5 + 2 \\times 3 = 11$ reais.
- Para $x = 10$ quilômetros: $f(10) = 5 + 2 \\times 10 = 25$ reais.

Em Inteligência Artificial, os números fixos de uma função (como o $5$ e o $2$) são justamente o que o computador aprende a ajustar a partir dos dados. Chamamos esses botões ajustáveis de **parâmetros** e costumamos reuni-los sob a letra grega $\\theta$ (lida **teta**). Daí nasce a notação $f_\\theta(x)$: "a função $f$ configurada pelos parâmetros $\\theta$, aplicada à entrada $x$".

Veja outros quatro símbolos que aparecerão logo na Semana 1:
- **$\\mathbb{R}$ e $\\in$:** $\\mathbb{R}$ é o conjunto de todos os números reais (inteiros, decimais, zero e negativos). Escrever $x \\in \\mathbb{R}$ significa "$x$ pertence aos números reais", ou seja, $x$ é um número real.
- **$\\mathbf{x} \\in \\mathbb{R}^d$:** significa uma lista ordenada (vetor) com $d$ números reais. Por exemplo, o cadastro \`[idade, renda, score]\` tem $3$ números, então pertence a $\\mathbb{R}^3$.
- **$\\hat{y}$ ("y chapéu"):** o valor **previsto** pelo modelo, para diferenciá-lo do valor real observado $y$.
- **$\\approx$, $\\ge$, $\\le$:** significam, respectivamente, "aproximadamente igual", "maior ou igual" e "menor ou igual".`,
            callout: {
              type: 'tip',
              title: 'Negrito Para Listas, Normal Para Um Número Só',
              content:
                'Em textos de IA, uma letra comum como $x$ costuma representar um único número (escalar), enquanto a letra em negrito $\\mathbf{x}$ representa uma lista inteira de números (um vetor em $\\mathbb{R}^d$).',
            },
          },
          {
            title: 'O Somatório: Um Laço for Escrito em Um Único Símbolo',
            body: `A letra grega $\\Sigma$ (sigma maiúscula) se chama **somatório**. Ela não esconde nenhuma operação nova: é apenas uma forma compacta de escrever uma soma repetida. Leia $\\sum_{i=1}^{n} x_i$ de baixo para cima:

- **$i = 1$ (embaixo):** o contador $i$ começa no número $1$.
- **$n$ (em cima):** o contador avança de um em um até chegar em $n$.
- **$x_i$ (à direita):** a expressão que somamos a cada passo.

Se os gastos de 4 dias forem $x_1 = 10$, $x_2 = 25$, $x_3 = 15$ e $x_4 = 30$, então:

$$\\sum_{i=1}^{4} x_i = x_1 + x_2 + x_3 + x_4 = 10 + 25 + 15 + 30 = 80$$

Na Semana 1, você verá imediatamente o somatório ponderado $\\sum_{i=1}^{n} w_i x_i$, onde cada entrada $x_i$ é multiplicada por um peso $w_i$ antes da soma. Por exemplo, com $x = [2, 5, 3]$ e $w = [10, 4, 2]$:

$$\\sum_{i=1}^{3} w_i x_i = (10 \\times 2) + (4 \\times 5) + (2 \\times 3) = 20 + 20 + 6 = 46$$

Em Python, esse símbolo vira literalmente um laço \`for\` — ou uma única chamada \`np.sum(w * x)\` no NumPy:

\`\`\`python
total = 0
for i in range(len(x)):
    total = total + w[i] * x[i]
\`\`\``,
            callout: {
              type: 'math',
              title: 'Matemática Começa em 1; Python Começa em 0',
              content:
                'Nas fórmulas matemáticas costuma-se numerar os termos de $i = 1$ até $n$ ($x_1, \\dots, x_n$). Ao traduzir para Python, lembre-se de que `range(n)` vai de `0` até `n - 1` (`x[0]` até `x[n - 1]`). A quantidade de termos somados é exatamente a mesma: $n$.',
            },
          },
          {
            title: 'Potência, Exponencial e Logaritmo: Quantas Vezes Preciso Multiplicar?',
            body: `Uma **potência** $b^k$ significa multiplicar a **base** $b$ por ela mesma $k$ vezes:
- $2^3 = 2 \\times 2 \\times 2 = 8$ e $10^2 = 10 \\times 10 = 100$.
- Expoente zero sempre vale $1$: $2^0 = 1$, $10^0 = 1$ (para qualquer base diferente de zero).
- Expoente negativo troca multiplicação por divisão: $2^{-1} = \\frac{1}{2} = 0{,}5$ e $2^{-3} = \\frac{1}{2^3} = \\frac{1}{8} = 0{,}125$.

Quando fixamos a base no **número de Euler** $e \\approx 2{,}71828$, obtemos a **função exponencial** $e^x$ (escrita \`np.exp(x)\` no NumPy). Ela cresce suavemente, é sempre positiva e aparece em quase toda fórmula de probabilidade em IA (como a *softmax* da Semana 2).

Agora vem o **logaritmo** ($\\log_b(y)$), que faz exatamente a pergunta inversa da potência: **"quantas vezes preciso multiplicar a base $b$ para chegar em $y$?"** Faça as contas devagar:
- $\\log_2(8) = 3$, porque preciso multiplicar $2$ três vezes: $2 \\times 2 \\times 2 = 8$.
- $\\log_2(16) = 4$, porque $2^4 = 16$ (quatro multiplicações).
- $\\log_{10}(1000) = 3$, porque $10^3 = 1000$ (três multiplicações).
- $\\log_2(1) = 0$, porque $2^0 = 1$ (zero multiplicações).
- $\\log_2(0{,}5) = -1$, porque $2^{-1} = 0{,}5$ (em vez de multiplicar, dividi por $2$ uma vez).

No curso você encontrará três bases: $\\log_2$ (bits, \`np.log2\`), $\\log_{10}$ (potências de dez, \`np.log10\`) e o **logaritmo natural** $\\ln(x) = \\log_e(x)$ (base $e$, escrito \`np.log\` no NumPy).

Por que modelos de IA usam tanto logaritmo? Porque ele **transforma multiplicação em soma**:

$$\\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)$$

Confira com números simples: $4 \\times 8 = 32$. Quantas vezes multiplico $2$ para chegar em $32$? São $5$ vezes ($\\log_2 32 = 5$). E quantas vezes para chegar em $4$ e em $8$? $2$ vezes e $3$ vezes, e $2 + 3 = 5$! Quando uma rede neural multiplica centenas de probabilidades menores que $1$, o produto fica tão minúsculo que vira zero no computador (**underflow**). Ao somar os logaritmos, a conta nunca zera por acidente.`,
            callout: {
              type: 'warning',
              title: 'Logaritmo Só Aceita Números Positivos',
              content:
                'Não existe nenhum expoente real $k$ tal que $2^k = 0$ ou $2^k = -4$ (uma base positiva multiplicada ou dividida nunca fica negativa nem chega a zero). Por isso, $\\log_b(y)$ só é definido para $y > 0$. Em NumPy, `np.log(0)` devolve `-inf` e `np.log(-4)` devolve `nan`.',
            },
          },
          {
            title: 'Seno e Cosseno: Medindo Direções e Ondas',
            body: `Imagine um relógio cujo ponteiro tem comprimento exato igual a $1$, preso no centro $(0, 0)$ de um plano (o **círculo unitário**). Quando o ponteiro aponta direto para a direita, dizemos que o ângulo é $\\theta = 0^\\circ$. Ao girar o ponteiro no sentido anti-horário:

- **Cosseno ($\\cos\\theta$):** é a posição **horizontal** da ponta do ponteiro (vai de $-1$ à esquerda até $+1$ à direita).
- **Seno ($\\sin\\theta$):** é a altura **vertical** da ponta do ponteiro (vai de $-1$ embaixo até $+1$ em cima).

Basta lembrar três posições-chave para ter intuição imediata:
- **$\\theta = 0^\\circ$ ($0$ rad):** ponteiro para a direita $\\to \\cos(0^\\circ) = 1$ e $\\sin(0^\\circ) = 0$.
- **$\\theta = 90^\\circ$ ($\\frac{\\pi}{2}$ rad):** ponteiro reto para cima (perpendicular) $\\to \\cos(90^\\circ) = 0$ e $\\sin(90^\\circ) = 1$.
- **$\\theta = 180^\\circ$ ($\\pi$ rad):** ponteiro para a esquerda (sentido oposto) $\\to \\cos(180^\\circ) = -1$ e $\\sin(180^\\circ) = 0$.

Repare nas duas unidades de ângulo acima: **graus** (volta inteira $= 360^\\circ$) e **radianos** (meia volta $180^\\circ = \\pi \\approx 3{,}14159$ rad; volta inteira $360^\\circ = 2\\pi$ rad). As funções \`np.cos\` e \`np.sin\` do NumPy esperam **radianos**, então use \`np.deg2rad(graus)\` sempre que partir de graus.

Em IA, o cosseno mede se duas flechas apontam na mesma direção ($+1$), são perpendiculares ($0$) ou opostas ($-1$) — base da busca semântica da Semana 1. Já ondas combinadas de seno e cosseno descrevem sons (Semana 11) e posições de palavras em Transformers (Semana 7).`,
            callout: {
              type: 'fun',
              title: 'Truque de Memória Para Nunca Trocar Seno e Cosseno',
              content:
                'Em $0^\\circ$, o ponteiro está deitado na horizontal: toda a projeção está no eixo $x$ ($\\cos 0^\\circ = 1$) e a altura é zero ($\\sin 0^\\circ = 0$). Guarde: **cosseno** mede a abertura horizontal; **seno** mede a altura vertical.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Logaritmo Como Inverso da Potência e Regra do Produto',
          formulaLatex:
            '\\log_b(b^k) = k, \\qquad \\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)',
          explanation:
            'A primeira igualdade formaliza que o logaritmo desfaz a potência (se elevamos $b$ a $k$, o $\\log_b$ recupera exatamente $k$, para $b > 0$ e $b \\neq 1$). A segunda mostra que o logaritmo de uma multiplicação de números positivos ($a > 0, c > 0$) equivale à soma dos logaritmos individuais — a ponte que transforma produtos de probabilidades em somas estáveis.',
          symbolGlossary: [
            {
              symbol: '\\log_b(y)',
              meaning: 'Logaritmo de $y$ na base $b$',
              intuition:
                'Pergunta: "quantas vezes preciso multiplicar $b$ por ele mesmo para obter $y$?"',
            },
            {
              symbol: 'b',
              meaning: 'Base da potência e do logaritmo ($b > 0$, $b \\neq 1$)',
              intuition:
                'O fator repetido nas multiplicações; as mais usadas em IA são $2$, $10$ e $e$.',
            },
            {
              symbol: 'e',
              meaning: 'Número de Euler ($e \\approx 2{,}71828$)',
              intuition:
                'A base natural do crescimento contínuo; o logaritmo na base $e$ escreve-se $\\ln(x)$.',
            },
            {
              symbol: '\\sum_{i=1}^{n} x_i',
              meaning: 'Somatório dos termos $x_1 + x_2 + \\dots + x_n$',
              intuition:
                'Um laço `for` matemático que percorre o índice $i$ de $1$ até $n$ somando os valores.',
            },
            {
              symbol: '\\mathbb{R}^d',
              meaning: 'Espaço de listas ordenadas (vetores) com $d$ números reais',
              intuition:
                'Cada item da lista é uma coordenada; um ponto no plano mora em $\\mathbb{R}^2$.',
            },
          ],
          workedExample: {
            title: 'De Multiplicações de Probabilidades a Somas de Logaritmos',
            steps: [
              'Primeiro, calcule $\\log_2(64)$ contando quantas vezes multiplicamos $2$: $2^1 = 2$, $2^2 = 4$, $2^3 = 8$, $2^4 = 16$, $2^5 = 32$, $2^6 = 64$. Logo, $\\log_2(64) = 6$.',
              'Confira a regra do produto escrevendo $64 = 4 \\times 16$: como $\\log_2(4) = 2$ e $\\log_2(16) = 4$, temos $\\log_2(4) + \\log_2(16) = 2 + 4 = 6 = \\log_2(64)$.',
              'Agora considere três eventos independentes com probabilidades $p_1 = 0{,}5 = \\frac{1}{2}$, $p_2 = 0{,}25 = \\frac{1}{4}$ e $p_3 = 0{,}125 = \\frac{1}{8}$. A chance de os três ocorrerem juntos é $0{,}5 \\times 0{,}25 \\times 0{,}125 = \\frac{1}{64} = 0{,}015625$.',
              'Calculamos $\\log_2$ de cada probabilidade: $\\log_2(0{,}5) = -1$ ($2^{-1}$), $\\log_2(0{,}25) = -2$ ($2^{-2}$) e $\\log_2(0{,}125) = -3$ ($2^{-3}$).',
              'Somando os logaritmos obtemos $(-1) + (-2) + (-3) = -6$. Na volta, $2^{-6} = \\frac{1}{2^6} = \\frac{1}{64} = 0{,}015625$, recuperando exatamente o produto original.',
            ],
            conclusion:
              'Multiplicar três frações e somar seus logaritmos chegam exatamente ao mesmo resultado — e, quando houver $1.000$ probabilidades em vez de $3$, a soma de logaritmos evita que o computador perca precisão.',
          },
        },
        codeExample: {
          title: 'Traduzindo Função, Somatório, Logaritmo e Cosseno Para NumPy',
          language: 'python',
          description:
            'Cada bloco do script implementa diretamente uma ideia desta aula: função de tarifa, somatório ponderado, propriedades de logaritmos/exponenciais e seno/cosseno convertendo graus para radianos.',
          code: `import numpy as np

# 1. Função f(x) = 5 + 2x (corrida por aplicativo: taxa fixa 5 + 2 por km)
def preco_corrida(km):
    return 5.0 + 2.0 * km

print("Corrida de 10 km:", preco_corrida(10), "reais")

# 2. Somatório ponderado: sum(w_i * x_i) com laço 'for' e com NumPy
x = np.array([2.0, 5.0, 3.0])
w = np.array([10.0, 4.0, 2.0])
soma_for = 0.0
for i in range(len(x)):
    soma_for = soma_for + w[i] * x[i]
soma_np = np.sum(w * x)
print(f"Somatório ponderado -> for: {soma_for:.1f} | NumPy: {soma_np:.1f}")

# 3. Logaritmo ("quantas vezes multiplicar") e regra do produto
print("log2(8) =", np.log2(8))
print("log2(0.5) =", np.log2(0.5))
print("log10(1000) =", np.log10(1000))
lado_esq = np.log2(4 * 16)
lado_dir = np.log2(4) + np.log2(16)
print(f"Regra do produto: log2(4*16) = {lado_esq:.1f} | log2(4)+log2(16) = {lado_dir:.1f}")

# Exponencial e logaritmo natural (base e) são inversos um do outro
valor = 5.0
print(f"ln(5) = {np.log(valor):.4f} | exp(ln(5)) = {np.exp(np.log(valor)):.4f}")

# 4. Seno e cosseno em graus (convertendo para radianos com np.deg2rad)
for angulo in [0, 90, 180]:
    rad = np.deg2rad(angulo)
    print(f"Ângulo {angulo:3d} graus -> cos = {np.cos(rad):+.1f}, sin = {np.sin(rad):+.1f}")`,
          expectedOutput: `Corrida de 10 km: 25.0 reais
Somatório ponderado -> for: 46.0 | NumPy: 46.0
log2(8) = 3.0
log2(0.5) = -1.0
log10(1000) = 3.0
Regra do produto: log2(4*16) = 6.0 | log2(4)+log2(16) = 6.0
ln(5) = 1.6094 | exp(ln(5)) = 5.0000
Ângulo   0 graus -> cos = +1.0, sin = +0.0
Ângulo  90 graus -> cos = +0.0, sin = +1.0
Ângulo 180 graus -> cos = -1.0, sin = +0.0`,
        },
        commonPitfalls: [
          {
            myth: '`np.log(100)` calcula o logaritmo na base 10 e devolve `2.0`.',
            reality:
              'Em NumPy, PyTorch e na maioria das linguagens científicas, `log` sem número significa logaritmo natural ($\\ln$, base $e$). `np.log(100)` devolve aproximadamente `4.6052`. Para base 10, use explicitamente `np.log10(100)`.',
          },
          {
            myth: 'O logaritmo da soma é igual à soma dos logaritmos: $\\log_2(a + c) = \\log_2(a) + \\log_2(c)$.',
            reality:
              'A regra vale para **multiplicação**, não para soma! Teste com $a = 4$ e $c = 4$: $\\log_2(4 + 4) = \\log_2(8) = 3$, enquanto $\\log_2(4) + \\log_2(4) = 2 + 2 = 4$. São valores diferentes.',
          },
          {
            myth: 'Para obter o cosseno de 90 graus em Python basta chamar `np.cos(90)`.',
            reality:
              '`np.cos` e `np.sin` interpretam a entrada em **radianos**, não em graus. `np.cos(90)` calcula o cosseno de $90$ radianos ($\\approx -0{,}448$), e não $0$. Sempre converta antes com `np.deg2rad(90)`.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Pense no logaritmo como "quantas vezes preciso multiplicar a base". Qual é o valor de $\\log_2(32)$ e de $\\log_2(0{,}25)$?',
            options: [
              'Valem 16 e -4, porque basta dividir o número por 2 e inverter o sinal.',
              'Valem 5 e 0,25, porque o logaritmo de frações repete o número original.',
              'Valem 6 e -2, porque 2 multiplicado por si mesmo 6 vezes chega em 32.',
              'Valem 5 e -2, porque $2^5 = 32$ e $2^{-2} = 1/4 = 0{,}25$.',
            ],
            correctIndex: 3,
            explanation:
              'Como $2 \\times 2 \\times 2 \\times 2 \\times 2 = 32$, são $5$ multiplicações ($\\log_2 32 = 5$). Já $0{,}25 = \\frac{1}{4} = \\frac{1}{2^2} = 2^{-2}$, correspondendo a duas divisões por $2$ ($\\log_2 0{,}25 = -2$).',
          },
          {
            question:
              'Como se traduz o somatório $\\sum_{i=1}^{3} w_i x_i$ para uma conta com $x = [2, 5, 3]$ e $w = [10, 4, 2]$?',
            options: [
              'Calcula $10 \\cdot 2 + 4 \\cdot 5 + 2 \\cdot 3 = 20 + 20 + 6 = 46$.',
              'Soma todos os itens e multiplica no fim: $(2+5+3) \\times (10+4+2) = 160$.',
              'Multiplica tudo em sequência: $(10\\cdot 2)\\cdot(4\\cdot 5)\\cdot(2\\cdot 3) = 2400$.',
              'Faz a média das entradas ponderada por 3: $(20 + 20 + 6) / 3 \\approx 15{,}33$.',
            ],
            correctIndex: 0,
            explanation:
              'O somatório percorre cada índice $i$, multiplica $w_i$ por $x_i$ e soma os resultados: $20 + 20 + 6 = 46$.',
          },
          {
            question:
              'Em NumPy, você quer calcular o cosseno de $90^\\circ$ e o logaritmo na base $10$ de $1000$. Qual par de chamadas produz os valores corretos ($0$ e $3$)?',
            options: [
              'np.cos(90) e np.log(1000), pois NumPy usa graus e base 10 por padrão.',
              'np.cos(np.deg2rad(90)) e np.log(1000), pois np.log sempre usa base decimal.',
              'np.cos(np.deg2rad(90)) e np.log10(1000), pois o padrão é radianos e base e.',
              'np.cos(90) e np.log10(1000), pois apenas os logaritmos mudam a base padrão.',
            ],
            correctIndex: 2,
            explanation:
              'As funções trigonométricas do NumPy operam em radianos (exigindo `np.deg2rad(90)`) e `np.log` usa a base natural $e$, sendo necessário chamar `np.log10(1000)` para a base $10$.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule à mão, pensando em "quantas vezes preciso multiplicar": (a) $\\log_2(128)$; (b) $\\log_{10}(100.000)$; (c) $\\log_2(1)$; (d) $\\log_2(0{,}125)$.',
            hint: 'Escreva cada número como potência da base (por exemplo, $0{,}125 = 1/8 = 1/2^3 = 2^{-3}$).',
            solution:
              '(a) $\\log_2(128) = 7$, pois $2^7 = 128$ ($2, 4, 8, 16, 32, 64, 128$). (b) $\\log_{10}(100.000) = 5$, pois $10^5 = 100.000$. (c) $\\log_2(1) = 0$, pois $2^0 = 1$. (d) $\\log_2(0{,}125) = -3$, pois $0{,}125 = \\frac{1}{8} = 2^{-3}$.',
          },
          {
            prompt:
              'Dado o vetor de preços $\\mathbf{x} = [12, 8, 20] \\in \\mathbb{R}^3$ e as quantidades compradas $\\mathbf{w} = [2, 5, 1] \\in \\mathbb{R}^3$, calcule $\\sum_{i=1}^{3} w_i x_i$ à mão e escreva a linha equivalente em NumPy.',
            hint: 'Multiplique cada preço pela quantidade correspondente e some os três produtos.',
            solution:
              'À mão: $(2 \\times 12) + (5 \\times 8) + (1 \\times 20) = 24 + 40 + 20 = 84$. Em NumPy:\n```python\nimport numpy as np\nx = np.array([12, 8, 20])\nw = np.array([2, 5, 1])\nprint(np.sum(w * x))  # saída: 84\n```',
          },
          {
            prompt:
              'Sabendo que $\\log_2(8) = 3$ e $\\log_2(32) = 5$, encontre $\\log_2(256)$ usando apenas a regra do produto (sem contar potências até $256$).',
            hint: 'Note que $8 \\times 32 = 256$.',
            solution:
              'Como $256 = 8 \\times 32$, aplicamos $\\log_2(8 \\times 32) = \\log_2(8) + \\log_2(32) = 3 + 5 = 8$. Conferindo: $2^8 = 256$.',
          },
        ],
        references: [
          {
            title: 'Funções Matemáticas do NumPy — Exponenciais, Logaritmos e Trigonometria (Documentação Oficial)',
            url: 'https://numpy.org/doc/stable/reference/routines.math.html',
            kind: 'docs',
          },
          {
            title: 'Módulo math do Python 3 (Documentação Oficial em português)',
            url: 'https://docs.python.org/pt-br/3/library/math.html',
            kind: 'docs',
          },
          {
            title: 'Mathematics for Machine Learning — Deisenroth, Faisal & Ong (Livro aberto)',
            url: 'https://mml-book.github.io/',
            kind: 'livro',
          },
        ],
      },

      // ------------------------------------------------------------------------
      // AULA 0.3
      // ------------------------------------------------------------------------
      {
        id: 'w0-l3',
        weekId: 0,
        number: '0.3',
        title:
          'Ambiente de Trabalho: Terminal, venv, Jupyter/Colab, Git e Como Pedir Ajuda',
        tagline:
          'Prepare sua bancada profissional de IA: comandos de terminal, ambientes isolados, cadernos interativos, versionamento e diagnóstico de erros.',
        durationMin: 40,
        intuition: {
          hook: 'Muita gente desiste de programar antes mesmo da primeira rede neural porque trava em uma mensagem vermelha na tela ou em uma biblioteca que "funciona no computador do colega, mas não no meu". Dominar o ambiente elimina quase toda essa frustração.',
          analogyTitle: 'A Bancada de Oficina Bem Organizada',
          analogyBody:
            'Pense no seu computador como uma oficina. O **terminal** é a comunicação direta com as máquinas; o **ambiente virtual (`venv`)** é uma caixa de ferramentas separada para cada projeto, evitando que parafusos de um trabalho misturem com os de outro; o **Jupyter/Colab** é o caderno de rascunho onde você testa ideias e anota resultados; e o **Git** é um álbum de fotos de cada etapa pronta, permitindo voltar no tempo sempre que um experimento dá errado.',
          keyTakeaways: [
            'Com poucos comandos de terminal (`pwd`, `ls`, `cd`, `mkdir`, `python`) você navega pelas pastas e executa qualquer script.',
            'Criar um ambiente virtual (`venv`) por projeto e registrar `requirements.txt` evita conflitos de versões e garante reprodutibilidade.',
            'Jupyter Notebooks e Google Colab são ideais para explorar e testar, mas sempre confira o resultado com "Reiniciar e executar tudo".',
            'O Git guarda o histórico do projeto (com `.gitignore` protegendo `.venv` e senhas), e ler tracebacks de baixo para cima aponta o erro em segundos.',
          ],
        },
        sections: [
          {
            title: 'O Terminal: Conversando Diretamente Com o Computador',
            body: `O **terminal** (também chamado de linha de comando ou *shell*) é uma janela de texto onde você digita instruções curtas para o sistema operacional em vez de clicar em pastas com o mouse. No macOS e no Linux ele se chama Terminal; no Windows moderno, use o **PowerShell** (ou o Windows Terminal).

Dois conceitos simples destravam tudo: **diretório** é apenas outro nome para pasta, e **caminho** (*path*) é o endereço completo de uma pasta no disco. Você sempre está "dentro" de um diretório atual.

Veja os seis comandos mais usados no dia a dia (funcionam em Linux, macOS e PowerShell):

\`\`\`bash
pwd                  # mostra o caminho da pasta atual
ls                   # lista arquivos e subpastas do local atual
mkdir curso_ia       # cria uma nova pasta chamada curso_ia
cd curso_ia          # entra na pasta curso_ia ("cd .." volta um nível)
python --version     # verifica a versão instalada do Python (ou python3)
python aula0.py      # executa o script Python aula0.py
\`\`\`

Uma dica prática: ao digitar o começo do nome de uma pasta ou arquivo e apertar a tecla \`Tab\`, o terminal completa o nome automaticamente — economizando tempo e evitando erros de digitação.`,
            callout: {
              type: 'warning',
              title: 'Atenção Antes de Apagar Arquivos no Terminal',
              content:
                'Diferente de clicar em "Excluir" no gerenciador de arquivos, apagar pelo terminal (`rm` no Linux/macOS ou `Remove-Item` no PowerShell) remove o arquivo permanentemente, sem enviar para a Lixeira. Sempre confirme sua pasta atual com `pwd` antes de apagar qualquer coisa.',
            },
          },
          {
            title: 'Ambientes Virtuais (venv) e pip: Cada Projeto na Sua Caixa',
            body: `Em Python, bibliotecas externas (como NumPy, pandas ou scikit-learn) são instaladas pelo **pip**, o gerenciador oficial de pacotes. Mas há um problema clássico: um projeto antigo pode exigir a versão \`1.26\` de uma biblioteca, enquanto um projeto novo exige a versão \`2.1\`. Se você instalar tudo no Python global do computador, um projeto quebra o outro — o famoso conflito de **dependências**.

A solução padrão do próprio Python é criar um **ambiente virtual** (\`venv\`): uma pasta isolada dentro do seu projeto (geralmente chamada \`.venv\`) que guarda sua própria cópia do Python e das bibliotecas daquele trabalho.

\`\`\`bash
# 1. Cria o ambiente virtual na pasta .venv
python -m venv .venv

# 2. Ativa o ambiente no macOS ou Linux:
source .venv/bin/activate
# No Windows (PowerShell), use: .venv\\Scripts\\Activate.ps1

# 3. Instala bibliotecas apenas dentro desse ambiente
pip install numpy pandas scikit-learn

# 4. Grava as versões exatas instaladas em um arquivo de receita
pip freeze > requirements.txt
\`\`\`

Quando outra pessoa baixar seu projeto — ou quando você trocar de computador —, basta criar o \`.venv\`, ativá-lo e rodar \`pip install -r requirements.txt\`. Isso garante **reprodutibilidade**: todos executam o código sobre o mesmo conjunto de versões.`,
            callout: {
              type: 'tip',
              title: 'Como Saber Se o Ambiente Virtual Está Ativo',
              content:
                'Depois da ativação, o terminal exibe `(.venv)` no começo da linha. Se você fechar o terminal e abrir outro no dia seguinte, o ambiente começa desativado: lembre-se de ativar o `.venv` novamente antes de rodar seus scripts.',
            },
          },
          {
            title: 'Jupyter Notebook e Google Colab: Cadernos Interativos',
            body: `Um **Jupyter Notebook** (arquivo com extensão \`.ipynb\`) é um caderno interativo dividido em blocos chamados **células**. Algumas células guardam texto formatado e fórmulas; outras guardam código Python que você executa individualmente, vendo resultados, tabelas e gráficos logo abaixo do código.

O **Google Colab** oferece notebooks prontos diretamente no navegador, rodando em servidores na nuvem do Google. Você não precisa instalar nada no seu computador para testar códigos maiores, e ainda tem acesso gratuito (com limites de uso) a **GPUs** — processadores gráficos essenciais nas semanas futuras de Deep Learning.

Saber quando escolher notebook ou script economiza muita dor de cabeça:
- **Use notebook (\`.ipynb\`):** para explorar dados novos, testar hipóteses, visualizar gráficos passo a passo e apresentar análises.
- **Use script (\`.py\`):** para funções reutilizáveis, programas maiores, testes automatizados e código que vai para produção.

O maior perigo dos notebooks é o **estado oculto**: como você pode executar células fora de ordem (rodar a célula 5, editar a célula 2 e esquecer de rodar a célula 3), variáveis antigas continuam vivas na memória e escondem erros. Antes de encerrar ou compartilhar um notebook, sempre use a opção **Reiniciar e executar tudo** (*Restart & Run All*).`,
            callout: {
              type: 'tip',
              title: 'Como Este Curso Usa o Ambiente',
              content:
                'Os exemplos e laboratórios das semanas iniciais rodam diretamente aqui no navegador usando Pyodide (Python real compilado para a web). Nas aulas mais adiante marcadas para execução local (como PyTorch com GPU), você poderá usar o Google Colab ou o seu `.venv` local.',
            },
          },
          {
            title: 'Git Básico, Leitura de Erros (Traceback) e Como Pedir Ajuda',
            body: `O **Git** é uma ferramenta de **controle de versão** instalada no seu computador. Em vez de salvar cópias confusas como \`modelo_v1.py\`, \`modelo_final.py\` e \`modelo_final2.py\`, o Git registra **commits** — retratos datados das mudanças no seu projeto (chamado de **repositório**), permitindo comparar versões e voltar atrás se algo quebrar. Já o **GitHub** (e serviços parecidos) é a plataforma na nuvem onde você guarda e compartilha esses repositórios.

Cinco comandos cobrem a rotina diária:

\`\`\`bash
git init                             # cria um repositório Git na pasta atual
git status                           # lista arquivos novos ou modificados
git add analise.py                   # marca o arquivo para o próximo commit
git commit -m "Calcula media mensal" # grava o retrato no histórico com descrição
git log --oneline                    # exibe o histórico resumido de commits
\`\`\`

Sempre crie um arquivo chamado \`.gitignore\` na raiz do projeto listando pastas e arquivos que **nunca** devem entrar no Git: \`.venv/\`, arquivos temporários, bases de dados gigantes e arquivos de segredos ou senhas (como \`.env\`).

**Como ler uma mensagem de erro (traceback):** quando um script falha, o Python imprime um rastro chamado *traceback*. Leia sempre **de baixo para cima**:
1. A **última linha** informa o tipo do erro e o motivo (por exemplo, \`ZeroDivisionError: division by zero\` ou \`IndexError: list index out of range\`).
2. As linhas **imediatamente acima** mostram o nome do arquivo, o número da linha e o comando exato onde o programa parou.

**Como pedir ajuda com eficiência:** ao perguntar a colegas, fóruns ou assistentes de IA, envie um **Exemplo Mínimo Reproduzível (MRE)** com quatro elementos: (1) o resultado que você esperava, (2) o menor código possível que reproduz a falha, (3) o traceback completo copiado em texto (não uma foto borrada da tela) e (4) o que você já testou junto com a versão do Python.`,
            callout: {
              type: 'warning',
              title: 'Nunca Compartilhe Segredos Nem Dados Reais',
              content:
                'Antes de colar código em um fórum ou subir arquivos para o GitHub, remova chaves de API, senhas e dados pessoais reais (CPFs, e-mails, nomes de clientes). Troque sempre por exemplos fictícios pequenos.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Estimando o Uso de Memória RAM de uma Tabela Numérica',
          formulaLatex:
            '\\text{Memória (bytes)} = N_{\\text{linhas}} \\times N_{\\text{colunas}} \\times b_{\\text{tipo}}, \\qquad \\text{Memória (MiB)} = \\frac{\\text{Memória (bytes)}}{1024^2}',
          explanation:
            'Antes de carregar uma grande tabela no seu computador ou no Google Colab, uma conta de multiplicação evita travamentos por falta de memória RAM. Cada número em um array NumPy ocupa um tamanho fixo em bytes (`float64` usa $8$ bytes; `float32` usa $4$ bytes). Em computação, os múltiplos binários usam potências de $2$: $1\\text{ KiB} = 2^{10} = 1.024$ bytes, $1\\text{ MiB} = 1024^2 = 1.048.576$ bytes e $1\\text{ GiB} = 1024^3 = 1.073.741.824$ bytes.',
          symbolGlossary: [
            {
              symbol: 'N_{\\text{linhas}}',
              meaning: 'Quantidade de linhas (exemplos ou registros) da tabela',
              intuition:
                'Cada linha costuma representar um item analisado, como um cliente, uma venda ou uma foto.',
            },
            {
              symbol: 'N_{\\text{colunas}}',
              meaning: 'Quantidade de colunas numéricas (características) por linha',
              intuition:
                'Quantos atributos descrevem cada exemplo (idade, renda, temperatura etc.).',
            },
            {
              symbol: 'b_{\\text{tipo}}',
              meaning: 'Bytes ocupados por cada número na memória',
              intuition:
                'Vale $8$ para `float64` (padrão do NumPy) e $4$ para `float32` (padrão frequente em redes neurais).',
            },
            {
              symbol: '1024^2',
              meaning: 'Número exato de bytes em $1\\text{ MiB}$ (mebibyte)',
              intuition:
                'Equivale a $2^{20} = 1.048.576$ bytes; dividir bytes por $1024^2$ converte para MiB.',
            },
          ],
          workedExample: {
            title: 'Esta Tabela Cabe na Memória do Meu Notebook?',
            steps: [
              'Suponha uma tabela de $N_{\\text{linhas}} = 100.000$ clientes e $N_{\\text{colunas}} = 64$ variáveis numéricas armazenadas em `float64` ($b_{\\text{tipo}} = 8$ bytes).',
              'Multiplicamos linhas por colunas para achar o total de elementos: $100.000 \\times 64 = 6.400.000$ números.',
              'Multiplicamos por $8$ bytes por elemento: $6.400.000 \\times 8 = 51.200.000$ bytes.',
              'Dividimos por $1024^2 = 1.048.576$ para converter para mebibytes: $\\frac{51.200.000}{1.048.576} \\approx 48{,}83\\text{ MiB}$ — cabe folgado na memória de qualquer notebook atual.',
              'Em `float32` ($4$ bytes), o consumo cai exatamente pela metade: $\\approx 24{,}41\\text{ MiB}$. Já uma tabela com $10.000.000$ de linhas e $512$ colunas em `float64` exigiria $10.000.000 \\times 512 \\times 8 = 40.960.000.000$ bytes; dividindo por $1024^3 = 1.073.741.824$, obtemos $\\approx 38{,}15\\text{ GiB}$, estourando um computador com $16\\text{ GiB}$ de RAM.',
            ],
            conclusion:
              'Uma conta de trinta segundos antes de rodar o código diz se o experimento cabe no seu computador, se basta trocar `float64` por `float32` ou se será preciso processar os dados em lotes menores.',
          },
        },
        codeExample: {
          title: 'Reprodutibilidade Com Semente, Memória de Arrays e Diagnóstico de Erros',
          language: 'python',
          description:
            'Este script reúne três hábitos práticos de ambiente: fixar semente aleatória para resultados reprodutíveis, conferir a memória real em bytes (`nbytes`) de arrays `float64` e `float32`, e inspecionar o tipo e a mensagem de erros comuns do Python.',
          code: `import numpy as np

# 1. Reprodutibilidade: fixar a semente (seed) gera exatamente os mesmos números
rng_a = np.random.default_rng(seed=42)
rng_b = np.random.default_rng(seed=42)
amostra_a = np.round(rng_a.uniform(0, 10, size=4), 2)
amostra_b = np.round(rng_b.uniform(0, 10, size=4), 2)
print("Amostra A (seed=42):", amostra_a)
print("Amostra B (seed=42):", amostra_b)
print("Resultados idênticos?", np.array_equal(amostra_a, amostra_b))

# 2. Memória real de uma tabela 1000 x 64 em float64 (8 bytes) e float32 (4 bytes)
linhas, colunas = 1000, 64
tabela_f64 = np.zeros((linhas, colunas), dtype=np.float64)
tabela_f32 = np.zeros((linhas, colunas), dtype=np.float32)
mib = 1024 ** 2
print(f"float64: {tabela_f64.nbytes} bytes ({tabela_f64.nbytes / mib:.3f} MiB)")
print(f"float32: {tabela_f32.nbytes} bytes ({tabela_f32.nbytes / mib:.3f} MiB)")

# 3. Inspecionando tipo e mensagem de erros comuns (como no final de um traceback)
def inspecionar_erro(caso, funcao):
    try:
        funcao()
    except Exception as erro:
        print(f"[{caso}] {type(erro).__name__}: {erro}")

lista_curta = [10, 20, 30]
inspecionar_erro("Índice fora do limite", lambda: lista_curta[3])
inspecionar_erro("Divisão por zero", lambda: 100 / 0)`,
          expectedOutput: `Amostra A (seed=42): [7.74 4.39 8.59 6.97]
Amostra B (seed=42): [7.74 4.39 8.59 6.97]
Resultados idênticos? True
float64: 512000 bytes (0.488 MiB)
float32: 256000 bytes (0.244 MiB)
[Índice fora do limite] IndexError: list index out of range
[Divisão por zero] ZeroDivisionError: division by zero`,
        },
        commonPitfalls: [
          {
            myth: 'Depois de rodar `pip install numpy` uma vez dentro do `.venv`, o comando `python script.py` sempre encontrará o NumPy em qualquer terminal novo.',
            reality:
              'Cada nova janela de terminal abre fora do ambiente virtual. Você precisa ativar o `.venv` novamente naquele terminal para que o Python enxergue as bibliotecas instaladas lá dentro.',
          },
          {
            myth: 'Se a última célula de um Jupyter Notebook rodou sem erro agora, o notebook inteiro está pronto para ser entregue.',
            reality:
              'Executar células fora de ordem pode deixar variáveis antigas ou já apagadas na memória (estado oculto). Só considere o notebook pronto após rodar **Reiniciar e executar tudo** do início ao fim.',
          },
          {
            myth: 'Guardar a pasta `.venv` e o arquivo `.env` no GitHub ajuda outras pessoas a rodarem o projeto mais rápido.',
            reality:
              'A pasta `.venv` tem milhares de arquivos ligados ao seu sistema operacional, e `.env` costuma conter senhas e chaves privadas. Liste ambos no `.gitignore` e compartilhe apenas o `requirements.txt`.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Você instalou o NumPy dentro de um ambiente virtual `.venv`. No dia seguinte, abre um novo terminal, roda `python analise.py` e recebe `ModuleNotFoundError: No module named \'numpy\'`. Qual é a causa mais provável?',
            options: [
              'O arquivo .venv é apagado automaticamente sempre que o computador é reiniciado.',
              'O novo terminal iniciou sem ativar o ambiente virtual criado no projeto.',
              'O comando pip install só vale durante uma hora e precisa ser repetido depois.',
              'O NumPy não pode ser importado em arquivos .py, funcionando apenas no Jupyter.',
            ],
            correctIndex: 1,
            explanation:
              'Cada janela nova de terminal volta para o Python padrão do sistema. Ativar o `.venv` (`source .venv/bin/activate` ou `.venv\\Scripts\\Activate.ps1`) faz o terminal usar o Python onde o NumPy foi instalado.',
          },
          {
            question:
              'Ao executar um script Python aparece um traceback de 12 linhas na tela. Qual é a forma mais eficiente de ler essa mensagem para localizar o erro?',
            options: [
              'Ler apenas a primeira linha do topo, porque ela sempre traz o tipo do erro.',
              'Ignorar o texto e reinstalar o Python antes de testar o código novamente.',
              'Procurar apenas palavras em maiúsculas, pois o Python não mostra a linha.',
              'Ler de baixo para cima: o fim indica o tipo do erro e, acima, o local.',
            ],
            correctIndex: 3,
            explanation:
              'O traceback lista a sequência de chamadas de cima para baixo; por isso, a última linha mostra a exceção exata e as linhas imediatamente acima mostram o arquivo, o número da linha e o comando que falhou.',
          },
          {
            question:
              'Qual combinação de práticas evita problemas clássicos ao compartilhar um projeto com Jupyter Notebook e Git?',
            options: [
              'Subir a pasta .venv no Git e rodar apenas as células modificadas antes de salvar.',
              'Copiar o código para um arquivo de texto sem versionamento e remover o .gitignore.',
              'Usar .gitignore para excluir .venv/segredos e rodar Reiniciar e executar tudo.',
              'Salvar as chaves de API dentro do notebook para facilitar os testes da equipe.',
            ],
            correctIndex: 2,
            explanation:
              'O `.gitignore` impede o envio acidental da pasta `.venv` e de credenciais sensíveis, enquanto "Reiniciar e executar tudo" garante que o notebook não depende de estado oculto de células executadas fora de ordem.',
          },
        ],
        exercises: [
          {
            prompt:
              'Leia o traceback abaixo e identifique: (a) o tipo do erro, (b) o número da linha onde ocorreu e (c) por que aconteceu.\n```text\nTraceback (most recent call last):\n  File "notas.py", line 3, in <module>\n    print(notas[3])\nIndexError: list index out of range\n```\nConsidere que na linha 1 estava escrito `notas = [7.5, 8.0, 9.0]`.',
            hint: 'Leia de baixo para cima e lembre-se de que os índices de uma lista de 3 elementos são `0, 1, 2`.',
            solution:
              '(a) Tipo do erro: `IndexError` (índice fora do intervalo da lista). (b) Ocorreu na linha `3` do arquivo `notas.py`. (c) A lista `notas` tem 3 itens, logo os índices válidos são `0`, `1` e `2`. Pedir `notas[3]` tenta acessar um quarto item que não existe; para imprimir o último item, use `notas[2]` ou `notas[-1]`.',
          },
          {
            prompt:
              'Calcule quantos mebibytes (MiB) ocupa um array NumPy de tipo `float32` ($4$ bytes por número) com $200.000$ linhas e $128$ colunas. Use $1\\text{ MiB} = 1024^2 = 1.048.576$ bytes.',
            hint: 'Multiplique $200.000 \\times 128 \\times 4$ e divida o resultado por $1.048.576$.',
            solution:
              'Total de elementos: $200.000 \\times 128 = 25.600.000$. Total de bytes: $25.600.000 \\times 4 = 102.400.000$ bytes. Em MiB: $\\frac{102.400.000}{1.048.576} = 97{,}65625 \\approx 97{,}66\\text{ MiB}$.',
          },
          {
            prompt:
              'Escreva a sequência de comandos de terminal (para Linux/macOS ou Windows PowerShell) para: criar uma pasta chamada `projeto_zero`, entrar nela, criar o ambiente virtual `.venv` e iniciar um repositório Git.',
            hint: 'Use `mkdir`, `cd`, `python -m venv` e `git init`.',
            solution:
              '```bash\nmkdir projeto_zero\ncd projeto_zero\npython -m venv .venv\ngit init\n```\nDepois, crie um arquivo `.gitignore` contendo a linha `.venv/` antes de fazer o primeiro `git add` e `git commit`.',
          },
        ],
        references: [
          {
            title: 'Módulo venv — Criação de Ambientes Virtuais (Documentação Oficial do Python em português)',
            url: 'https://docs.python.org/pt-br/3/library/venv.html',
            kind: 'docs',
          },
          {
            title: 'Pro Git — Livro Oficial do Git (em português, acesso aberto)',
            url: 'https://git-scm.com/book/pt-br/v2',
            kind: 'livro',
          },
          {
            title: 'Documentação Oficial do Projeto Jupyter',
            url: 'https://docs.jupyter.org/en/latest/',
            kind: 'docs',
          },
        ],
      },
    ],
  },
];

export const week0Labs: PythonLab[] = [
  // =========================================================================
  // LAB 0 — Semana 0: Nivelamento em Python, NumPy e Matemática Essencial
  // =========================================================================
  {
    id: 'lab-w0',
    weekId: 0,
    title: 'Kit Inicial de Python, NumPy e Matemática Essencial',
    subtitle:
      'Implemente resumo de gastos, soma ponderada, logaritmo em base qualquer e estimativa de memória RAM em NumPy.',
    difficulty: 'Iniciante',
    xp: 120,
    scenario:
      'Antes de treinar qualquer modelo de IA, você precisa se sentir confortável escrevendo funções em Python, manipulando arrays no NumPy e conferindo contas básicas. Neste laboratório, você vai implementar quatro funções reutilizáveis que aplicam diretamente o conteúdo das aulas 0.1, 0.2 e 0.3.',
    mathReminderLatex:
      '\\sum_{i=1}^{n} w_i x_i, \\quad \\log_b(y) = \\frac{\\ln(y)}{\\ln(b)}, \\quad \\text{MiB} = \\frac{N_{\\text{linhas}} \\times N_{\\text{colunas}} \\times b_{\\text{tipo}}}{1024^2}',
    requirements: [
      'Implementar resumo_gastos(valores) retornando dicionário {"total": float, "media": float, "maximo": float} a partir de uma lista ou array não vazio.',
      'Implementar soma_ponderada(valores, pesos) retornando float com o somatório dos produtos w_i * x_i usando NumPy.',
      'Implementar contar_multiplicacoes(base, alvo) retornando float com o logaritmo na base informada ("quantas vezes multiplicar base para obter alvo").',
      'Implementar memoria_array_mib(linhas, colunas, bytes_por_elemento=8) retornando float com o tamanho teórico da tabela em MiB.',
    ],
    starterCode: `import numpy as np


def resumo_gastos(valores) -> dict[str, float]:
    """Recebe uma lista ou array não vazio e retorna {'total', 'media', 'maximo'} como floats."""
    # TODO: converta para np.asarray(..., dtype=float) e use np.sum, np.mean e np.max
    return {"total": 0.0, "media": 0.0, "maximo": 0.0}


def soma_ponderada(valores, pesos) -> float:
    """Calcula o somatório sum(w_i * x_i) entre duas sequências numéricas de mesmo tamanho."""
    # TODO: converta ambas para arrays float e retorne float(np.sum(...))
    return 0.0


def contar_multiplicacoes(base: float, alvo: float) -> float:
    """Calcula log_base(alvo): quantas vezes multiplicar 'base' para obter 'alvo'."""
    # TODO: use a mudança de base np.log(alvo) / np.log(base) e retorne float
    return 0.0


def memoria_array_mib(linhas: int, colunas: int, bytes_por_elemento: int = 8) -> float:
    """Calcula quantos mebibytes (MiB) ocupa uma tabela de (linhas x colunas) elementos."""
    # TODO: (linhas * colunas * bytes_por_elemento) / (1024 ** 2)
    return 0.0


# --- Demonstração rápida ---
_gastos = [185.0, 210.0, 165.0, 200.0]
print("Resumo de gastos:", resumo_gastos(_gastos))
print("Soma ponderada:", soma_ponderada([6.0, 9.0, 8.0], [2.0, 3.0, 5.0]))
print("log2(16):", contar_multiplicacoes(2, 16))
print("Tabela 1024x1024 float32 (MiB):", memoria_array_mib(1024, 1024, 4))
`,
    solutionCode: `import numpy as np


def resumo_gastos(valores) -> dict[str, float]:
    """Recebe uma lista ou array não vazio e retorna {'total', 'media', 'maximo'} como floats."""
    arr = np.asarray(valores, dtype=np.float64)
    return {
        "total": float(np.sum(arr)),
        "media": float(np.mean(arr)),
        "maximo": float(np.max(arr)),
    }


def soma_ponderada(valores, pesos) -> float:
    """Calcula o somatório sum(w_i * x_i) entre duas sequências numéricas de mesmo tamanho."""
    vx = np.asarray(valores, dtype=np.float64)
    vw = np.asarray(pesos, dtype=np.float64)
    return float(np.sum(vx * vw))


def contar_multiplicacoes(base: float, alvo: float) -> float:
    """Calcula log_base(alvo): quantas vezes multiplicar 'base' para obter 'alvo'."""
    return float(np.log(alvo) / np.log(base))


def memoria_array_mib(linhas: int, colunas: int, bytes_por_elemento: int = 8) -> float:
    """Calcula quantos mebibytes (MiB) ocupa uma tabela de (linhas x colunas) elementos."""
    total_bytes = linhas * colunas * bytes_por_elemento
    return float(total_bytes / (1024 ** 2))


# --- Demonstração rápida ---
_gastos = [185.0, 210.0, 165.0, 200.0]
print("Resumo de gastos:", resumo_gastos(_gastos))
print("Soma ponderada:", soma_ponderada([6.0, 9.0, 8.0], [2.0, 3.0, 5.0]))
print("log2(16):", contar_multiplicacoes(2, 16))
print("Tabela 1024x1024 float32 (MiB):", memoria_array_mib(1024, 1024, 4))
`,
    testCode: `import math
import numpy as np


def _test_resumo_gastos():
    res = resumo_gastos([100.0, 250.0, 50.0, 400.0])
    assert isinstance(res, dict), f"resumo_gastos deve retornar dict, obtido {type(res)}"
    for chave, esperado in [("total", 800.0), ("media", 200.0), ("maximo", 400.0)]:
        assert chave in res, f"Chave '{chave}' ausente no dicionário retornado"
        assert isinstance(res[chave], float), f"Valor de '{chave}' deve ser float nativo"
        assert math.isclose(res[chave], esperado, abs_tol=1e-6), (
            f"resumo_gastos['{chave}'] deveria ser {esperado}, mas retornou {res[chave]}"
        )
    unico = resumo_gastos(np.array([42.5]))
    assert math.isclose(unico["media"], 42.5, abs_tol=1e-6), (
        f"Para um único valor [42.5], media deveria ser 42.5, obtido {unico['media']}"
    )


def _test_soma_ponderada():
    val = soma_ponderada([8.0, 6.0, 10.0], [0.2, 0.3, 0.5])
    assert isinstance(val, float), f"soma_ponderada deve retornar float, obtido {type(val)}"
    assert math.isclose(val, 8.4, abs_tol=1e-6), (
        f"soma_ponderada([8,6,10], [0.2,0.3,0.5]) deveria ser 8.4, obtido {val}"
    )
    val_neg = soma_ponderada(np.array([10.0, 4.0]), np.array([2.0, -3.0]))
    assert math.isclose(val_neg, 8.0, abs_tol=1e-6), (
        f"soma_ponderada com peso negativo deveria ser 8.0, obtido {val_neg}"
    )


def _test_contar_multiplicacoes():
    casos = [
        (2, 8, 3.0),
        (2, 1, 0.0),
        (2, 0.5, -1.0),
        (10, 1000, 3.0),
    ]
    for base, alvo, esperado in casos:
        obtido = contar_multiplicacoes(base, alvo)
        assert isinstance(obtido, float), "contar_multiplicacoes deve retornar float"
        assert math.isclose(obtido, esperado, abs_tol=1e-6), (
            f"log_{base}({alvo}) deveria ser {esperado}, mas retornou {obtido}"
        )
    # Propriedade do produto: log2(4 * 16) == log2(4) + log2(16)
    esq = contar_multiplicacoes(2, 4 * 16)
    dir_ = contar_multiplicacoes(2, 4) + contar_multiplicacoes(2, 16)
    assert math.isclose(esq, dir_, abs_tol=1e-6), (
        f"Regra do produto falhou: {esq} != {dir_}"
    )


def _test_memoria_array_mib():
    m64 = memoria_array_mib(1024, 1024, 8)
    assert math.isclose(m64, 8.0, abs_tol=1e-6), (
        f"1024x1024 em float64 deveria ocupar 8.0 MiB, obtido {m64}"
    )
    m32 = memoria_array_mib(1024, 1024, 4)
    assert math.isclose(m32, 4.0, abs_tol=1e-6), (
        f"1024x1024 em float32 deveria ocupar 4.0 MiB, obtido {m32}"
    )
    m_aula = memoria_array_mib(100_000, 64)
    esperado = (100_000 * 64 * 8) / (1024 ** 2)
    assert math.isclose(m_aula, esperado, abs_tol=1e-6), (
        f"100000x64 em float64 (padrão) deveria dar {esperado:.4f} MiB, obtido {m_aula:.4f}"
    )


def _test_media_ponderada_integrada():
    notas = [6.0, 9.0, 8.0]
    pesos = [2.0, 3.0, 5.0]
    numerador = soma_ponderada(notas, pesos)
    denominador = resumo_gastos(pesos)["total"]
    media_pond = numerador / denominador
    assert math.isclose(media_pond, 7.9, abs_tol=1e-6), (
        f"Média ponderada integrada deveria ser 7.9, obtido {media_pond}"
    )


VALIDATION_TESTS = [
    ("Resumo de gastos (total, média, máximo e lista de 1 item)", _test_resumo_gastos),
    ("Soma ponderada (pesos positivos e negativos)", _test_soma_ponderada),
    ("Logaritmo em base arbitrária e regra do produto", _test_contar_multiplicacoes),
    ("Estimativa de memória RAM em MiB (float64 e float32)", _test_memoria_array_mib),
    ("Integração: média ponderada usando resumo_gastos + soma_ponderada", _test_media_ponderada_integrada),
]
`,
    hints: [
      'Use `np.asarray(valores, dtype=np.float64)` para aceitar tanto listas comuns do Python quanto arrays do NumPy.',
      'Converta resultados do NumPy com `float(...)` para devolver números decimais nativos do Python.',
      'Para calcular $\\log_b(y)$ em qualquer base $b$, use a mudança de base `np.log(alvo) / np.log(base)`.',
    ],
  },
];

export const week0Flashcards: Flashcard[] = [
  {
    id: 'fc-w00-1',
    weekId: 0,
    category: 'Python & NumPy',
    front:
      'Qual é a diferença prática entre `[10, 20] + [30, 40]` em Python puro e `np.array([10, 20]) + np.array([30, 40])` no NumPy, e o que indica `.shape`?',
    back:
      'Em listas nativas do Python, `+` **concatena** (cola uma fila após a outra), produzindo `[10, 20, 30, 40]`. Em arrays do NumPy, `+` soma **posição por posição**, produzindo `array([40, 60])`. Já `.shape` informa as dimensões de uma tabela na ordem `(linhas, colunas)`, sempre com índices começando em `0`.',
  },
  {
    id: 'fc-w00-2',
    weekId: 0,
    category: 'Notação Matemática',
    front:
      'Ao ler $\\hat{y} = f_\\theta(\\mathbf{x})$ com $\\mathbf{x} \\in \\mathbb{R}^d$ e $\\sum_{i=1}^{n} w_i x_i$, o que significa cada um desses símbolos?',
    back:
      '$\\mathbf{x} \\in \\mathbb{R}^d$ é uma lista ordenada de $d$ números reais; $\\theta$ representa os parâmetros ajustáveis do modelo; $f_\\theta(\\mathbf{x})$ devolve a previsão $\\hat{y}$ ("y chapéu"). Já o somatório $\\sum_{i=1}^{n} w_i x_i$ é o equivalente matemático de um laço `for` que multiplica cada entrada $x_i$ pelo peso $w_i$ e soma tudo.',
    formulaLatex:
      '\\hat{y} = f_\\theta(\\mathbf{x}), \\qquad \\sum_{i=1}^{n} w_i x_i = w_1 x_1 + \\dots + w_n x_n',
  },
  {
    id: 'fc-w00-3',
    weekId: 0,
    category: 'Funções & Logaritmo',
    front:
      'Qual pergunta intuitiva o logaritmo $\\log_b(y)$ responde, e por que transformar produtos em somas ajuda modelos de IA?',
    back:
      '$\\log_b(y)$ pergunta: **"quantas vezes preciso multiplicar a base $b$ para chegar em $y$?"** (ex.: $\\log_2 8 = 3$ porque $2^3 = 8$; $\\log_2 0{,}5 = -1$ porque $2^{-1} = 0{,}5$). Pela regra $\\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)$, a IA substitui multiplicações longas de probabilidades pequenas (que causariam *underflow* para zero) por somas estáveis. No NumPy, `np.log` usa a base natural $e$.',
    formulaLatex:
      '\\log_b(b^k) = k, \\qquad \\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)',
  },
  {
    id: 'fc-w00-4',
    weekId: 0,
    category: 'Funções & Logaritmo',
    front:
      'No círculo unitário (raio $1$), quais valores $\\cos(\\theta)$ e $\\sin(\\theta)$ assumem em $0^\\circ$, $90^\\circ$ e $180^\\circ$, e qual unidade o NumPy espera?',
    back:
      '$\\cos(\\theta)$ mede a posição **horizontal** e $\\sin(\\theta)$ mede a altura **vertical**: em $0^\\circ$ temos $(\\cos = 1, \\sin = 0)$; em $90^\\circ$ temos $(0, 1)$; em $180^\\circ$ temos $(-1, 0)$. Como `np.cos` e `np.sin` operam em **radianos** ($180^\\circ = \\pi\\text{ rad}$), converta graus antes usando `np.deg2rad(angulo)`.',
    formulaLatex:
      '\\cos(0^\\circ) = 1, \\quad \\cos(90^\\circ) = 0, \\quad \\cos(180^\\circ) = -1',
  },
  {
    id: 'fc-w00-5',
    weekId: 0,
    category: 'Ambiente & Fluxo',
    front:
      'Para que serve o ambiente virtual (`venv`), como ler um *traceback* de erro do Python e o que deve ficar no `.gitignore`?',
    back:
      'O `venv` isola as versões de bibliotecas de cada projeto (reproduzidas via `requirements.txt`), evitando conflitos entre projetos. Um *traceback* deve ser lido **de baixo para cima**: a última linha mostra o tipo e o motivo do erro, e as linhas imediatamente acima mostram o arquivo, o número da linha e o comando. No `.gitignore`, exclua `.venv/`, arquivos de dados grandes e segredos/senhas como `.env`.',
  },
];

export const week0Exam: ExamQuestion[] = [
  {
    id: 'ex-w00-1',
    weekId: 0,
    topic: 'Python e NumPy: Vetorização, Índices e Funções',
    difficulty: 'Iniciante',
    question:
      'Considere `a = np.array([4.0, 6.0, 10.0])` e `b = [4.0, 6.0, 10.0]`. Qual alternativa descreve corretamente o resultado de `a * 2`, o valor de `b[0]` e o papel de `return` dentro de uma função `def`?',
    options: [
      'a * 2 gera [4.0, 6.0, 10.0, 4.0, 6.0, 10.0], b[0] causa erro e return só escreve na tela.',
      'a * 2 gera [8.0, 12.0, 20.0], b[0] vale 4.0 e return devolve o valor para o código.',
      'a * 2 exige um laço for prévio, b[0] vale 6.0 e return funciona exatamente como print().',
      'a * 2 gera apenas a soma 40.0, b[0] vale 4.0 e return reinicia todas as variáveis do if.',
    ],
    correctIndex: 1,
    explanation:
      'Em um array NumPy, `a * 2` multiplica cada elemento por `2` (`[8.0, 12.0, 20.0]`); em Python, os índices começam em `0`, logo `b[0]` é `4.0`; e `return` entrega o resultado da função para quem a chamou (ao contrário de `print`, que apenas exibe texto e retorna `None`).',
  },
  {
    id: 'ex-w00-2',
    weekId: 0,
    topic: 'Somatório, Logaritmos e Notação Matemática',
    difficulty: 'Iniciante',
    question:
      'Dados os vetores $\\mathbf{x} = [3, 5, 2] \\in \\mathbb{R}^3$ e $\\mathbf{w} = [2, 1, 4] \\in \\mathbb{R}^3$, quais são os valores exatos do somatório $\\sum_{i=1}^{3} w_i x_i$ e da expressão $\\log_2(8 \\times 16)$?',
    options: [
      'O somatório vale 70 (soma das listas multiplicadas) e o logaritmo vale 12.',
      'O somatório vale 19 e o logaritmo vale 12, pois $\\log_2(8) \\cdot \\log_2(16) = 12$.',
      'O somatório vale 17 e o logaritmo vale 64, pois metade de 128 equivale a 64.',
      'O somatório vale 19 e o logaritmo vale 7, pois $\\log_2 8 + \\log_2 16 = 7$.',
    ],
    correctIndex: 3,
    explanation:
      'No somatório ponderado fazemos $(2 \\times 3) + (1 \\times 5) + (4 \\times 2) = 6 + 5 + 8 = 19$. No logaritmo aplicamos a regra do produto: $\\log_2(8 \\times 16) = \\log_2(8) + \\log_2(16) = 3 + 4 = 7$ (conferindo: $8 \\times 16 = 128 = 2^7$).',
  },
  {
    id: 'ex-w00-3',
    weekId: 0,
    topic: 'Ambiente Virtual, Memória RAM e Reprodutibilidade',
    difficulty: 'Iniciante',
    question:
      'Um array NumPy de tipo `float32` ($4$ bytes por número) tem formato `(1024, 1024)`. Quanto de memória RAM ele ocupa e qual prática garante que outra pessoa rode o mesmo projeto Python sem conflito de bibliotecas?',
    options: [
      'Ocupa 4 MiB; usar ambiente virtual (.venv) e compartilhar o requirements.txt.',
      'Ocupa 8 MiB; enviar a pasta .venv inteira no GitHub sem usar arquivo de requisitos.',
      'Ocupa 4 MiB; instalar todas as bibliotecas no Python global sem usar o .gitignore.',
      'Ocupa 1 MiB; rodar apenas a última célula do Jupyter Notebook antes de encerrar.',
    ],
    correctIndex: 0,
    explanation:
      'O total de bytes é $1024 \\times 1024 \\times 4 = 4 \\times 1024^2$ bytes; dividindo por $1024^2$ bytes por MiB obtemos exatamente $4\\text{ MiB}$. Para reprodutibilidade sem conflitos, isola-se o projeto em um `.venv` (excluído no `.gitignore`) e compartilha-se o `requirements.txt`.',
  },
];
