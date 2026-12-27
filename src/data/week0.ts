import type { ExamQuestion, Flashcard, PythonLab, Week } from '../types/course';

export const week0: Week[] = [
  // ============================================================================
  // SEMANA 0: Nivelamento — Python, Matemática Essencial e Ambiente
  // ============================================================================
  {
    id: 0,
    slug: 'nivelamento-python-matematica-ambiente',
    phase: 'Nivelamento',
    title: 'Python, matemática básica e ambiente',
    subtitle:
      'O começo do curso para quem traz só as quatro operações: programar em Python com NumPy, ler fórmulas sem susto e montar o ambiente de trabalho.',
    estimatedHours: '5–7 horas',
    difficulty: 'Iniciante',
    accent: 'emerald',
    mathPrereq: 'Somar, subtrair, multiplicar e dividir.',
    learningGoals: [
      'Escrever programas curtos em Python usando variáveis, listas, dicionários, decisões, repetições, funções e arrays do NumPy.',
      'Ler e calcular funções, somatórios, potências, logaritmos, seno, cosseno e símbolos comuns de IA.',
      'Usar o terminal, criar ambientes virtuais com venv, trabalhar em Jupyter ou Colab e salvar versões com Git.',
      'Ler mensagens de erro do Python e estimar quanta memória RAM uma tabela numérica ocupa.',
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
        title: 'Primeiros programas em Python e arrays NumPy',
        tagline:
          'Você vai guardar valores, automatizar contas com funções e calcular tabelas inteiras com NumPy.',
        durationMin: 40,
        intuition: {
          hook: 'Você soma os gastos do mercado do mês num papel e descobre que anotou um preço errado. Agora precisa refazer a conta inteira na calculadora. Programar em Python resolve isso: você escreve a conta uma vez, guarda os números com nomes fáceis de achar e deixa o computador recalcular tudo quando algum valor mudar.',
          analogyTitle: 'Gavetas com etiqueta',
          analogyBody:
            'Uma variável funciona como uma gaveta com etiqueta. Escrever `preco = 12.50` guarda esse número dentro da gaveta chamada `preco`. Se mais tarde você escrever `preco = 15.00`, o valor novo substitui o antigo. É por isso que `contador = contador + 1` funciona: o computador abre a gaveta, lê o número que está lá, soma 1 e guarda o resultado de volta.',
          keyTakeaways: [
            'Uma variável guarda um valor com um nome; `=` atribui um valor e `==` testa se dois valores são iguais.',
            'Listas guardam itens em ordem a partir do índice `0`; dicionários guardam pares de chave e valor.',
            'O recuo de 4 espaços mostra ao Python quais linhas pertencem a cada `if`, `for` ou `def`.',
            'Arrays do NumPy (`np.array`) fazem somas, multiplicações e médias em tabelas inteiras sem escrever laços.',
          ],
        },
        sections: [
          {
            title: 'Guardar valores e fazer contas básicas',
            body: `Em vez de repetir o número \`24.50\` em dez lugares de um programa, você guarda esse valor na memória com um nome. Esse nome ligado a um valor se chama **variável**.

\`\`\`python
preco_cafe = 24.50       # float (número decimal; em Python usa-se ponto, não vírgula)
pacotes = 3              # int (número inteiro)
loja = "Mercado Central" # str (texto, chamado de string, sempre entre aspas)
tem_desconto = True      # bool (valor lógico: True para verdadeiro, False para falso)
total = preco_cafe * pacotes
\`\`\`

O Python lê essas linhas de cima para baixo. Tudo o que aparece depois de \`#\` é um comentário: o programa ignora esse trecho, que existe só para ajudar quem lê o código. Os quatro tipos mais comuns aparecem logo acima: decimais (\`float\`), inteiros (\`int\`), textos entre aspas (\`str\`, de string) e valores lógicos (\`bool\`, que só podem ser \`True\` ou \`False\`).

As contas usam sinais parecidos com os da calculadora. Soma é \`+\`, subtração é \`-\`, multiplicação é \`*\` e divisão é \`/\`, que em Python devolve um decimal mesmo quando a conta é exata (\`10 / 2\` dá \`5.0\`). Para potência usamos \`**\`: \`2 ** 3\` calcula $2 \\times 2 \\times 2 = 8$.

Um sinal pede atenção no começo: \`=\` não pergunta se dois lados são iguais. Ele guarda o valor da direita no nome da esquerda. Por isso \`contador = contador + 1\` faz sentido: o computador lê o valor atual de \`contador\`, soma \`1\` e guarda o resultado no mesmo nome. Quando você quer testar igualdade, usa dois sinais: \`==\`.`,
            callout: {
              type: 'tip',
              title: 'Ponto no lugar da vírgula',
              content:
                'Em português escrevemos `19,90`, mas o Python usa ponto para decimais: `19.90`. Se você digitar `preco = 19,90`, o programa entende dois números separados, uma tupla `(19, 90)`, e não dezenove reais e noventa centavos.',
            },
          },
          {
            title: 'Listas, dicionários, decisões e repetições',
            body: `Para guardar os gastos de quatro semanas do mercado, criar \`gasto1\`, \`gasto2\`, \`gasto3\` e \`gasto4\` vira bagunça rápido. Quando você precisa manter vários valores em ordem, coloca todos entre colchetes numa **lista** (\`list\`): \`gastos = [185.0, 210.0, 165.0, 200.0]\`. Para pegar um item, você informa a posição dele, chamada de índice, também entre colchetes. Em Python a contagem começa em \`0\`, então \`gastos[0]\` vale \`185.0\`, \`gastos[1]\` vale \`210.0\` e \`gastos[-1]\` pega o último item, \`200.0\`.

Quando cada dado tem um rótulo próprio, como uma ficha de cadastro, entra o **dicionário** (\`dict\`). Ele guarda pares \`chave: valor\` entre chaves, por exemplo \`cliente = {"nome": "Ana", "idade": 34}\`. Em vez de usar posição numérica, você busca pelo nome da chave: \`cliente["nome"]\` devolve \`"Ana"\`.

Com os dados organizados, o próximo passo é repetir uma conta para cada item e escolher caminhos diferentes conforme uma condição. Fazemos isso com \`for\` e \`if/else\`:

\`\`\`python
limite = 200.0
for valor in gastos:          # percorre cada número da lista, um de cada vez
    if valor > limite:        # testa a condição (maior que 200.0)
        print("Alto:", valor) # os 4 espaços mostram que esta linha está dentro do if
    else:
        print("Ok:", valor)
\`\`\`

Note o espaço em branco à esquerda das linhas internas, chamado de indentação (por padrão, 4 espaços). Em Python, esse recuo define quais linhas pertencem ao \`for\` e quais pertencem ao \`if\`. Se o alinhamento falhar, o programa para com \`IndentationError\`.`,
            callout: {
              type: 'warning',
              title: 'Por que a contagem começa em zero',
              content:
                'O índice mede quantos passos você dá a partir do começo da fila. Para chegar ao primeiro item você anda `0` passos (`lista[0]`); para o segundo, anda `1` passo (`lista[1]`). Numa lista de 4 itens, os índices válidos vão de `0` a `3`. Pedir `lista[4]` gera `IndexError`.',
            },
          },
          {
            title: 'Reaproveitar contas com funções',
            body: `Quando a mesma conta aparece em vários lugares do código, em vez de copiar e colar você empacota o cálculo num bloco com nome próprio. Esse bloco se chama **função** e começa com \`def\`. Ele recebe entradas (os parâmetros), faz a conta e devolve o resultado com \`return\`.

\`\`\`python
def aplicar_desconto(preco, percentual):
    fator = 1.0 - (percentual / 100.0)
    return preco * fator

print(aplicar_desconto(200.0, 15))  # devolve 170.0
print(aplicar_desconto(80.0, 10))   # devolve 72.0
\`\`\`

Na primeira linha, \`def aplicar_desconto(preco, percentual):\` define o nome da função e avisa que ela espera duas entradas; os dois-pontos abrem o bloco recuado. A segunda linha calcula qual fração do preço sobra depois do desconto, por exemplo $1 - 15/100 = 0{,}85$. A terceira linha encerra a função com \`return preco * fator\` e devolve o resultado para quem a chamou. Sem \`return\`, a função devolve \`None\` (vazio). As duas últimas linhas chamam a função com números concretos e mostram o resultado na tela com \`print(...)\`.

Não confunda \`print\` com \`return\`. O \`print\` só escreve na tela para você ver; o \`return\` devolve o valor para o restante do programa continuar fazendo contas com ele.`,
            callout: {
              type: 'tip',
              title: 'Uma tarefa por função',
              content:
                'Dê a cada função uma única responsabilidade, como uma para somar os gastos e outra para calcular a média. Quando algo dá errado, fica bem mais fácil localizar o erro em peças pequenas.',
            },
          },
          {
            title: 'Fazer contas em bloco com NumPy',
            body: `Python puro organiza bem a lógica de um programa, mas repetir milhões de contas dentro de laços \`for\` demora demais. Por isso, quase toda biblioteca de IA usa o **NumPy** (Numerical Python), importado por convenção com o apelido \`np\`.

\`\`\`python
import numpy as np

gastos = np.array([185.0, 210.0, 165.0, 200.0])
com_desconto = gastos * 0.90  # multiplica todos os 4 números de uma vez
\`\`\`

A peça principal do NumPy é o array (\`np.array\`), que guarda números do mesmo tipo lado a lado na memória. Ele se comporta de um jeito diferente das listas comuns do Python. Se \`a = np.array([10, 20])\` e \`b = np.array([3, 5])\`, escrever \`a + b\` soma posição por posição e produz \`array([13, 25])\`. Já com listas comuns, \`[10, 20] + [3, 5]\` apenas cola uma fila atrás da outra e gera \`[10, 20, 3, 5]\`.

Um array também pode ter linhas e colunas, como uma planilha. Se \`notas = np.array([[7, 8, 9], [6, 5, 10]])\`, o atributo \`notas.shape\` devolve \`(2, 3)\`, sempre na ordem (linhas, colunas). Para resumir uma lista inteira em uma linha de código, o NumPy traz funções prontas: \`np.sum(gastos)\` soma tudo, \`np.mean(gastos)\` calcula a média aritmética, \`np.min(gastos)\` encontra o menor valor e \`np.max(gastos)\` encontra o maior.

Na Semana 1, esses arrays de uma e duas dimensões passam a se chamar vetores e matrizes, e as mesmas contas em bloco reaparecem nos modelos de aprendizado de máquina.`,
            callout: {
              type: 'math',
              title: 'Por que a vetorização é mais rápida',
              content:
                'Quando você escreve `gastos * 0.90` no NumPy, a repetição ainda acontece, mas dentro de código em linguagem C já compilado. Escrever contas em bloco sem laço `for` em Python chama-se vetorização, e deixa o código mais curto e muito mais rápido.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Média aritmética simples e média ponderada',
          formulaLatex:
            '\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n}, \\qquad \\bar{x}_w = \\frac{w_1 x_1 + w_2 x_2 + \\dots + w_n x_n}{w_1 + w_2 + \\dots + w_n}',
          explanation:
            'A média aritmética simples ($\\bar{x}$) trata todos os valores com a mesma importância: somamos os $n$ números e dividimos por $n$. Na média ponderada ($\\bar{x}_w$), cada valor $x_i$ recebe um peso $w_i$. Um neurônio artificial faz a mesma conta quando dá pesos diferentes para cada informação de entrada.',
          symbolGlossary: [
            {
              symbol: '\\bar{x}',
              meaning: 'Média aritmética simples dos valores (lê-se "x barra")',
              intuition:
                'O valor que cada item teria se o total fosse dividido em partes iguais.',
            },
            {
              symbol: 'x_1, x_2, \\dots, x_n',
              meaning: 'Os $n$ valores individuais de uma lista',
              intuition:
                'As notas de um aluno ou os gastos de cada semana do mês.',
            },
            {
              symbol: 'n',
              meaning: 'Quantidade total de itens na lista',
              intuition:
                'Em Python, é o mesmo número que `len(valores)` devolve.',
            },
            {
              symbol: 'w_i',
              meaning: 'Peso ligado ao valor $x_i$',
              intuition:
                'Mede quanto aquele item puxa o resultado final para perto dele.',
            },
            {
              symbol: '\\bar{x}_w',
              meaning: 'Média ponderada pelos pesos $w$',
              intuition:
                'A média usada quando alguns itens valem mais do que outros, como provas com pesos diferentes.',
            },
          ],
          workedExample: {
            title: 'Nota final com média simples e ponderada',
            steps: [
              'Considere três avaliações: Prova 1 com nota $x_1 = 6{,}0$ (peso $w_1 = 2$), Trabalho com nota $x_2 = 9{,}0$ (peso $w_2 = 3$) e Prova 2 com nota $x_3 = 8{,}0$ (peso $w_3 = 5$).',
              'Na média simples, ignoramos os pesos e dividimos a soma por 3: $\\bar{x} = \\frac{6{,}0 + 9{,}0 + 8{,}0}{3} = \\frac{23{,}0}{3} \\approx 7{,}67$.',
              'Na média ponderada, multiplicamos primeiro cada nota pelo seu peso: $(2 \\times 6{,}0) = 12{,}0$, $(3 \\times 9{,}0) = 27{,}0$ e $(5 \\times 8{,}0) = 40{,}0$.',
              'Somamos esses três produtos: $12{,}0 + 27{,}0 + 40{,}0 = 79{,}0$.',
              'Dividimos pela soma dos pesos ($2 + 3 + 5 = 10$): $\\bar{x}_w = \\frac{79{,}0}{10} = 7{,}90$.',
            ],
            conclusion:
              'Como a Prova 2 tinha metade do peso total ($5$ em $10$) e a nota foi $8{,}0$, a média ponderada ($7{,}90$) ficou acima da média simples ($7{,}67$). No NumPy, essa conta cabe numa linha: `np.sum(pesos * notas) / np.sum(pesos)`.',
          },
        },
        codeExample: {
          title: 'Controle de gastos mensais em Python e NumPy',
          language: 'python',
          description:
            'O script abaixo soma os gastos semanais primeiro com lista, laço `for`, `if/else` e função `def`, e depois repete o cálculo em bloco com `np.array`. Leia os comentários para acompanhar a ordem de execução.',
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
            myth: 'O primeiro item de uma lista em Python fica em `lista[1]`.',
            reality:
              'Em Python e na maior parte das linguagens usadas em IA, os índices começam em `0`. `lista[0]` pega o primeiro item e `lista[1]` pega o segundo.',
          },
          {
            myth: 'Em Python puro, `lista_a + lista_b` soma os números posição por posição.',
            reality:
              'Com listas comuns do Python, o `+` só junta as duas filas numa lista maior. Para somar posição por posição, converta as listas para `np.array`.',
          },
          {
            myth: 'Se uma função termina com `print(resultado)`, dá para guardar esse valor em outra variável.',
            reality:
              'O `print` só mostra o texto na tela e devolve `None`. Para usar o resultado em outra conta, a função precisa terminar com `return resultado`.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Na lista `precos = [12, 25, 18, 40]`, o que `precos[1]` devolve?',
            options: [
              'Devolve 25, porque os índices de listas em Python começam em zero.',
              'Devolve 12, porque o índice 1 aponta para o primeiro item da lista.',
              'Devolve [12, 25], porque o número entre colchetes pega tudo até ali.',
              'Dá erro de sintaxe, porque listas em Python não usam números assim.',
            ],
            correctIndex: 0,
            explanation:
              'A contagem começa em `0`. Assim, `precos[0]` é `12` e `precos[1]` é o segundo item, `25`.',
          },
          {
            question:
              'O que acontece com `[10, 20] + [30, 40]` em Python puro e com `np.array([10, 20]) + np.array([30, 40])` no NumPy?',
            options: [
              'Os dois devolvem [40, 60], pois o operador + sempre soma números.',
              'Os dois devolvem [10, 20, 30, 40], pois o operador + só cola filas.',
              'A lista cola e gera [10, 20, 30, 40]; o array soma e gera [40, 60].',
              'A lista soma e gera [40, 60]; o array dá erro sem um laço for antes.',
            ],
            correctIndex: 2,
            explanation:
              'Em listas comuns do Python, `+` cola uma sequência na outra. Em arrays do NumPy, `+` soma cada posição com a correspondente.',
          },
          {
            question:
              'Você cria `notas = np.array([[7, 8, 9], [6, 5, 10]])`. O que `notas.shape` devolve?',
            options: [
              'Devolve (3, 2), mostrando 3 linhas e 2 colunas guardadas na tabela.',
              'Devolve (2, 3), mostrando 2 linhas e 3 colunas na tabela do NumPy.',
              'Devolve 6, contando apenas o total de números guardados no array.',
              'Devolve (2, 3, 6), com linhas, colunas e o total de valores juntos.',
            ],
            correctIndex: 1,
            explanation:
              'O atributo `.shape` mostra as dimensões na ordem `(linhas, colunas)`. Como há 2 listas internas com 3 números cada, o resultado é `(2, 3)`.',
          },
        ],
        exercises: [
          {
            prompt:
              'Escreva uma função `media_simples(valores)` em Python puro, usando `for` e `len` (sem `np.mean`), que receba uma lista não vazia de números e devolva a média aritmética. Teste no papel com `[10, 20, 30, 40]`.',
            hint: 'Comece com `soma = 0.0`, some cada valor dentro do `for` e divida por `len(valores)` no `return`.',
            solution:
              '```python\ndef media_simples(valores):\n    soma = 0.0\n    for v in valores:\n        soma = soma + v\n    return soma / len(valores)\n\nprint(media_simples([10, 20, 30, 40]))  # saída: 25.0\n```\nA soma acumula `10 + 20 + 30 + 40 = 100.0`, `len(valores)` vale `4`, e `100.0 / 4` dá `25.0`.',
          },
          {
            prompt:
              'No NumPy, você tem `notas = np.array([6.0, 9.0, 8.0])` e `pesos = np.array([2.0, 3.0, 5.0])`. Escreva a conta vetorizada para a média ponderada $\\bar{x}_w$ e confira o resultado.',
            hint: 'Multiplique `notas * pesos`, some com `np.sum(...)` e divida pela soma dos pesos.',
            solution:
              '```python\nimport numpy as np\nnotas = np.array([6.0, 9.0, 8.0])\npesos = np.array([2.0, 3.0, 5.0])\nmedia_ponderada = np.sum(notas * pesos) / np.sum(pesos)\nprint(media_ponderada)  # saída: 7.9\n```\n`notas * pesos` gera `[12.0, 27.0, 40.0]`, que soma `79.0`. Dividindo por `2 + 3 + 5 = 10.0`, o resultado é `7.9`.',
          },
          {
            prompt:
              'Um array 2D `vendas` guarda as vendas de 3 lojas em 4 meses. Qual é `vendas.shape`? Como você pega a primeira linha inteira (Loja 0) e o valor da segunda loja no terceiro mês?',
            hint: 'Tanto o índice de linha quanto o de coluna começam em `0`.',
            solution:
              'O formato é `(3, 4)`: 3 linhas para as lojas e 4 colunas para os meses. A primeira linha inteira sai com `vendas[0]` (ou `vendas[0, :]`). A segunda loja está na linha `1` e o terceiro mês na coluna `2`, então o valor fica em `vendas[1, 2]`.',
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
        title: 'Ler fórmulas e símbolos sem susto',
        tagline:
          'Aprenda a traduzir funções, somatórios, logaritmos, seno e cosseno para contas simples e código NumPy.',
        durationMin: 45,
        intuition: {
          hook: 'Abra um artigo de IA e logo aparecem símbolos como $\\Sigma$, $\\theta$, $\\mathbb{R}^d$, $\\log$ e $\\cos\\theta$. A página parece escrita em outro idioma, mesmo quando a conta atrás dela é soma e multiplicação. Nesta aula, traduzimos cada um desses sinais para aritmética comum e para linhas de Python.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Uma função $f_\\theta(x)$ recebe uma entrada $x$, usa parâmetros ajustáveis $\\theta$ e devolve uma saída; $\\hat{y}$ marca a previsão do modelo.',
            'O somatório $\\sum_{i=1}^{n} x_i$ escreve num símbolo só o mesmo trabalho de um laço `for` que soma itens.',
            'O logaritmo conta quantas vezes você multiplica a base para chegar num número e transforma produtos em somas.',
            'Cosseno e seno dão as posições horizontal e vertical de um giro num círculo de raio $1$, e o NumPy lê ângulos em radianos.',
          ],
        },
        sections: [
          {
            title: 'Funções e os símbolos mais usados em IA',
            body: `Veja o preço de uma corrida por aplicativo: 5 reais de bandeirada mais 2 reais por quilômetro rodado. Se a distância for $x$, a conta fica:

$$f(x) = 5 + 2x$$

Para $x = 3$ quilômetros, $f(3) = 5 + 2 \\times 3 = 11$ reais. Para $x = 10$ quilômetros, $f(10) = 5 + 2 \\times 10 = 25$ reais. Essa regra fixa, que pega uma entrada e devolve uma saída, é uma **função**.

Nos modelos de IA, os números fixos da fórmula (como o $5$ e o $2$) são justamente o que o computador ajusta olhando os dados. Chamamos esses números ajustáveis de **parâmetros** e costumamos agrupá-los na letra grega $\\theta$ (teta). Quando você vir $f_\\theta(x)$, leia assim: a função $f$, regulada pelos parâmetros $\\theta$, aplicada à entrada $x$.

Quatro outros símbolos aparecem já na Semana 1:
- $\\mathbb{R}$ e $\\in$: $\\mathbb{R}$ representa todos os números reais (inteiros, decimais, zero e negativos). Escrever $x \\in \\mathbb{R}$ quer dizer que $x$ pertence aos reais, ou seja, $x$ é um número real.
- $\\mathbf{x} \\in \\mathbb{R}^d$: indica uma lista ordenada (vetor) com $d$ números reais. O cadastro \`[idade, renda, score]\` tem $3$ números, então está em $\\mathbb{R}^3$.
- $\\hat{y}$ ("y chapéu"): marca o valor previsto pelo modelo, para separá-lo do valor real observado $y$.
- $\\approx$, $\\ge$ e $\\le$: querem dizer aproximadamente igual, maior ou igual, e menor ou igual.`,
            callout: {
              type: 'tip',
              title: 'Negrito para listas e normal para um número',
              content:
                'Nos textos de IA, uma letra comum como $x$ indica um único número (um escalar). Já a letra em negrito $\\mathbf{x}$ indica uma lista inteira de números, um vetor em $\\mathbb{R}^d$.',
            },
          },
          {
            title: 'O somatório como um laço for compacto',
            body: `Quando precisamos somar uma fila de números sem escrever $x_1 + x_2 + x_3 + \\dots$, usamos a letra grega $\\Sigma$ (sigma maiúscula), chamada de **somatório**. Não há nenhuma conta nova escondida ali. Leia $\\sum_{i=1}^{n} x_i$ de baixo para cima: o contador $i$ começa em $i = 1$, anda de um em um até chegar em $n$ (o número no topo) e, a cada passo, acumula o termo $x_i$ à direita.

Se os gastos de quatro dias forem $x_1 = 10$, $x_2 = 25$, $x_3 = 15$ e $x_4 = 30$, a conta completa é:

$$\\sum_{i=1}^{4} x_i = x_1 + x_2 + x_3 + x_4 = 10 + 25 + 15 + 30 = 80$$

Logo na Semana 1 aparece o somatório ponderado $\\sum_{i=1}^{n} w_i x_i$, em que cada entrada $x_i$ é multiplicada por um peso $w_i$ antes de entrar na soma. Com $x = [2, 5, 3]$ e $w = [10, 4, 2]$:

$$\\sum_{i=1}^{3} w_i x_i = (10 \\times 2) + (4 \\times 5) + (2 \\times 3) = 20 + 20 + 6 = 46$$

Em Python, esse símbolo vira um laço \`for\`, ou uma única linha \`np.sum(w * x)\` com NumPy:

\`\`\`python
total = 0
for i in range(len(x)):
    total = total + w[i] * x[i]
\`\`\``,
            callout: {
              type: 'math',
              title: 'Matemática começa em 1 e Python começa em 0',
              content:
                'Fórmulas costumam numerar os termos de $i = 1$ até $n$ ($x_1, \\dots, x_n$). Ao passar a conta para Python, lembre que `range(n)` vai de `0` até `n - 1` (`x[0]` até `x[n - 1]`). A quantidade de termos somados continua sendo $n$.',
            },
          },
          {
            title: 'Potência, exponencial e logaritmo',
            body: `Multiplicar uma base $b$ por ela mesma $k$ vezes escreve-se como **potência**, $b^k$. Assim, $2^3 = 2 \\times 2 \\times 2 = 8$ e $10^2 = 10 \\times 10 = 100$. Para qualquer base diferente de zero, o expoente zero dá $1$: $2^0 = 1$ e $10^0 = 1$. Já o expoente negativo troca multiplicação por divisão: $2^{-1} = \\frac{1}{2} = 0{,}5$ e $2^{-3} = \\frac{1}{2^3} = \\frac{1}{8} = 0{,}125$.

Quando a base é o número de Euler, $e \\approx 2{,}71828$, temos a função exponencial $e^x$, escrita \`np.exp(x)\` no NumPy. Ela cresce de forma suave, nunca fica negativa e aparece em fórmulas de probabilidade como a softmax da Semana 2.

Se você conhece a base $b$ e o resultado $y$ e quer saber quantas vezes precisou multiplicar $b$ para chegar em $y$, essa conta inversa da potência se chama **logaritmo**, escrito $\\log_b(y)$. Confira em exemplos diretos:
- $\\log_2(8) = 3$, porque $2 \\times 2 \\times 2 = 8$ (três multiplicações).
- $\\log_2(16) = 4$, porque $2^4 = 16$.
- $\\log_{10}(1000) = 3$, porque $10^3 = 1000$.
- $\\log_2(1) = 0$, porque $2^0 = 1$ (nenhuma multiplicação).
- $\\log_2(0{,}5) = -1$, porque $2^{-1} = 0{,}5$ (uma divisão por $2$).

Ao longo do curso aparecem três bases: $\\log_2$ (usada para bits, \`np.log2\`), $\\log_{10}$ (potências de dez, \`np.log10\`) e o logaritmo natural $\\ln(x) = \\log_e(x)$, na base $e$, que no NumPy se chama simplesmente \`np.log\`.

O motivo de o logaritmo aparecer tanto em IA é que ele transforma multiplicação em soma:

$$\\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)$$

Teste com números pequenos: $4 \\times 8 = 32$. Para chegar em $32$ você multiplica $2$ cinco vezes ($\\log_2 32 = 5$). Para chegar em $4$ são $2$ vezes, para $8$ são $3$ vezes, e $2 + 3 = 5$. Quando uma rede neural multiplica centenas de probabilidades menores que $1$, o produto fica tão pequeno que o computador arredonda para zero, problema chamado de underflow. Somando os logaritmos, a conta continua estável e não zera por acidente.`,
            callout: {
              type: 'warning',
              title: 'Logaritmo só aceita números positivos',
              content:
                'Nenhum expoente real $k$ satisfaz $2^k = 0$ ou $2^k = -4$, porque multiplicar ou dividir uma base positiva nunca produz zero nem número negativo. Por isso $\\log_b(y)$ só existe para $y > 0$. No NumPy, `np.log(0)` devolve `-inf` e `np.log(-4)` devolve `nan`.',
            },
          },
          {
            title: 'Seno e cosseno para direções e ondas',
            body: `Prenda um ponteiro de comprimento $1$ no centro $(0, 0)$ de um plano, formando o que se chama de círculo unitário. Quando o ponteiro aponta reto para a direita, o ângulo é $\\theta = 0^\\circ$. Ao girar esse ponteiro no sentido anti-horário, duas medidas descrevem onde a ponta dele parou. A posição horizontal é o **cosseno** ($\\cos\\theta$), que vai de $-1$ na esquerda até $+1$ na direita. A altura vertical é o **seno** ($\\sin\\theta$), que vai de $-1$ embaixo até $+1$ no topo.

Três posições bastam para enxergar o comportamento inteiro:
- Em $\\theta = 0^\\circ$ ($0$ rad), o ponteiro aponta para a direita: $\\cos(0^\\circ) = 1$ e $\\sin(0^\\circ) = 0$.
- Em $\\theta = 90^\\circ$ ($\\frac{\\pi}{2}$ rad), o ponteiro aponta reto para cima (perpendicular): $\\cos(90^\\circ) = 0$ e $\\sin(90^\\circ) = 1$.
- Em $\\theta = 180^\\circ$ ($\\pi$ rad), o ponteiro aponta para a esquerda (sentido oposto): $\\cos(180^\\circ) = -1$ e $\\sin(180^\\circ) = 0$.

Esses exemplos mostram as duas unidades de ângulo usadas no dia a dia: graus (volta inteira $= 360^\\circ$) e radianos (meia volta $180^\\circ = \\pi \\approx 3{,}14159$ rad; volta inteira $360^\\circ = 2\\pi$ rad). Como \`np.cos\` e \`np.sin\` no NumPy esperam radianos, converta primeiro com \`np.deg2rad(graus)\` sempre que tiver um ângulo em graus.

Em IA, o cosseno mede se duas direções apontam para o mesmo lado ($+1$), são perpendiculares ($0$) ou opostas ($-1$), ideia usada na busca semântica da Semana 1. Ondas de seno e cosseno também representam sinais de áudio (Semana 11) e posições de palavras em Transformers (Semana 7).`,
            callout: {
              type: 'fun',
              title: 'Como não trocar seno e cosseno',
              content:
                'Em $0^\\circ$, o ponteiro está deitado na horizontal: toda a projeção cai no eixo $x$ ($\\cos 0^\\circ = 1$) e a altura é zero ($\\sin 0^\\circ = 0$). Cosseno mede o lado horizontal; seno mede a altura.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Logaritmo como inverso da potência e regra do produto',
          formulaLatex:
            '\\log_b(b^k) = k, \\qquad \\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)',
          explanation:
            'A primeira igualdade mostra que o logaritmo desfaz a potência: ao elevar $b$ a $k$, aplicar $\\log_b$ recupera exatamente $k$ (com $b > 0$ e $b \\neq 1$). A segunda mostra que o logaritmo do produto de dois números positivos ($a > 0, c > 0$) é igual à soma dos logaritmos individuais, o que permite trocar produtos de probabilidades por somas estáveis.',
          symbolGlossary: [
            {
              symbol: '\\log_b(y)',
              meaning: 'Logaritmo de $y$ na base $b$',
              intuition:
                'Responde quantas vezes você multiplica $b$ por ele mesmo para chegar em $y$.',
            },
            {
              symbol: 'b',
              meaning: 'Base da potência e do logaritmo ($b > 0$, $b \\neq 1$)',
              intuition:
                'O número multiplicado repetidamente; em IA, as bases mais comuns são $2$, $10$ e $e$.',
            },
            {
              symbol: 'e',
              meaning: 'Número de Euler ($e \\approx 2{,}71828$)',
              intuition:
                'A base do crescimento contínuo; o logaritmo nessa base escreve-se $\\ln(x)$.',
            },
            {
              symbol: '\\sum_{i=1}^{n} x_i',
              meaning: 'Somatório de $x_1 + x_2 + \\dots + x_n$',
              intuition:
                'O equivalente matemático de um laço `for` que percorre $i$ de $1$ até $n$ somando cada item.',
            },
            {
              symbol: '\\mathbb{R}^d',
              meaning: 'Espaço das listas ordenadas (vetores) com $d$ números reais',
              intuition:
                'Cada posição da lista é uma coordenada; um ponto num plano mora em $\\mathbb{R}^2$.',
            },
          ],
          workedExample: {
            title: 'De produtos de probabilidades a somas de logaritmos',
            steps: [
              'Para calcular $\\log_2(64)$, contamos quantas vezes multiplicamos $2$: $2^1 = 2$, $2^2 = 4$, $2^3 = 8$, $2^4 = 16$, $2^5 = 32$ e $2^6 = 64$. Logo, $\\log_2(64) = 6$.',
              'Testamos a regra do produto escrevendo $64 = 4 \\times 16$: como $\\log_2(4) = 2$ e $\\log_2(16) = 4$, obtemos $\\log_2(4) + \\log_2(16) = 2 + 4 = 6 = \\log_2(64)$.',
              'Agora pegue três eventos independentes com probabilidades $p_1 = 0{,}5 = \\frac{1}{2}$, $p_2 = 0{,}25 = \\frac{1}{4}$ e $p_3 = 0{,}125 = \\frac{1}{8}$. A chance de os três acontecerem juntos é $0{,}5 \\times 0{,}25 \\times 0{,}125 = \\frac{1}{64} = 0{,}015625$.',
              'Aplicamos $\\log_2$ em cada probabilidade: $\\log_2(0{,}5) = -1$ ($2^{-1}$), $\\log_2(0{,}25) = -2$ ($2^{-2}$) e $\\log_2(0{,}125) = -3$ ($2^{-3}$).',
              'Somando os três resultados temos $(-1) + (-2) + (-3) = -6$. Voltando pela potência, $2^{-6} = \\frac{1}{2^6} = \\frac{1}{64} = 0{,}015625$, o mesmo valor do produto.',
            ],
            conclusion:
              'Multiplicar as frações e somar os logaritmos levam ao mesmo resultado. Quando a conta envolve $1.000$ probabilidades em vez de $3$, somar logaritmos evita que o número desapareça por falta de precisão.',
          },
        },
        codeExample: {
          title: 'Função, somatório, logaritmo e cosseno no NumPy',
          language: 'python',
          description:
            'Cada parte do script testa um tópico desta aula: preço de corrida como função, somatório ponderado com `for` e NumPy, propriedades de logaritmos e exponenciais, e seno e cosseno a partir de graus convertidos para radianos.',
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
              'No NumPy, no PyTorch e em quase toda biblioteca científica, `log` sem número indica logaritmo natural ($\\ln$, base $e$). `np.log(100)` dá cerca de `4.6052`. Para base 10, chame `np.log10(100)`.',
          },
          {
            myth: 'O logaritmo da soma é a soma dos logaritmos: $\\log_2(a + c) = \\log_2(a) + \\log_2(c)$.',
            reality:
              'A regra vale para multiplicação, não para soma. Com $a = 4$ e $c = 4$, $\\log_2(4 + 4) = \\log_2(8) = 3$, mas $\\log_2(4) + \\log_2(4) = 2 + 2 = 4$. Os resultados são diferentes.',
          },
          {
            myth: 'Para calcular o cosseno de 90 graus no NumPy basta chamar `np.cos(90)`.',
            reality:
              'As funções `np.cos` e `np.sin` recebem radianos, não graus. `np.cos(90)` calcula o cosseno de $90$ radianos ($\\approx -0{,}448$), e não $0$. Converta antes com `np.deg2rad(90)`.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Usando a ideia de quantas vezes multiplicar a base, quanto valem $\\log_2(32)$ e $\\log_2(0{,}25)$?',
            options: [
              'Valem 16 e -4, porque basta dividir por 2 e trocar o sinal.',
              'Valem 5 e 0,25, porque o logaritmo de frações mantém o valor.',
              'Valem 6 e -2, porque 2 multiplicado 6 vezes resulta em 32.',
              'Valem 5 e -2, porque $2^5 = 32$ e $2^{-2} = 1/4 = 0{,}25$.',
            ],
            correctIndex: 3,
            explanation:
              'Como $2 \\times 2 \\times 2 \\times 2 \\times 2 = 32$, são $5$ multiplicações ($\\log_2 32 = 5$). Já $0{,}25 = \\frac{1}{4} = \\frac{1}{2^2} = 2^{-2}$ representa duas divisões por $2$, então $\\log_2 0{,}25 = -2$.',
          },
          {
            question:
              'Quanto dá o somatório $\\sum_{i=1}^{3} w_i x_i$ para $x = [2, 5, 3]$ e $w = [10, 4, 2]$?',
            options: [
              'Faz $10 \\cdot 2 + 4 \\cdot 5 + 2 \\cdot 3 = 20 + 20 + 6 = 46$.',
              'Soma tudo antes e multiplica: $(2+5+3) \\times (10+4+2) = 160$.',
              'Multiplica os pares em cadeia: $(10\\cdot 2)\\cdot(4\\cdot 5)\\cdot(2\\cdot 3) = 2400$.',
              'Tira a média dos produtos por 3: $(20 + 20 + 6) / 3 \\approx 15{,}33$.',
            ],
            correctIndex: 0,
            explanation:
              'Para cada índice $i$, você multiplica $w_i$ por $x_i$ e soma tudo no final: $20 + 20 + 6 = 46$.',
          },
          {
            question:
              'No NumPy, qual par de chamadas calcula o cosseno de $90^\\circ$ e o logaritmo na base $10$ de $1000$, devolvendo $0$ e $3$?',
            options: [
              'np.cos(90) e np.log(1000), pois o NumPy usa graus e base 10 por padrão.',
              'np.cos(np.deg2rad(90)) e np.log(1000), pois np.log usa base decimal.',
              'np.cos(np.deg2rad(90)) e np.log10(1000), usando radianos e base 10.',
              'np.cos(90) e np.log10(1000), pois só o logaritmo precisa trocar base.',
            ],
            correctIndex: 2,
            explanation:
              'O NumPy espera ângulos em radianos (por isso `np.deg2rad(90)`) e `np.log` usa a base natural $e$, então a base $10$ exige `np.log10(1000)`.',
          },
        ],
        exercises: [
          {
            prompt:
              'Calcule no papel, perguntando quantas vezes multiplicar a base: (a) $\\log_2(128)$; (b) $\\log_{10}(100.000)$; (c) $\\log_2(1)$; (d) $\\log_2(0{,}125)$.',
            hint: 'Reescreva cada valor como potência da base, como $0{,}125 = 1/8 = 1/2^3 = 2^{-3}$.',
            solution:
              '(a) $\\log_2(128) = 7$, pois $2^7 = 128$ ($2, 4, 8, 16, 32, 64, 128$). (b) $\\log_{10}(100.000) = 5$, pois $10^5 = 100.000$. (c) $\\log_2(1) = 0$, pois $2^0 = 1$. (d) $\\log_2(0{,}125) = -3$, pois $0{,}125 = \\frac{1}{8} = 2^{-3}$.',
          },
          {
            prompt:
              'Com o vetor de preços $\\mathbf{x} = [12, 8, 20] \\in \\mathbb{R}^3$ e as quantidades $\\mathbf{w} = [2, 5, 1] \\in \\mathbb{R}^3$, calcule $\\sum_{i=1}^{3} w_i x_i$ no papel e escreva a conta equivalente em NumPy.',
            hint: 'Multiplique cada preço pela sua quantidade e some os três produtos.',
            solution:
              'No papel: $(2 \\times 12) + (5 \\times 8) + (1 \\times 20) = 24 + 40 + 20 = 84$. Em NumPy:\n```python\nimport numpy as np\nx = np.array([12, 8, 20])\nw = np.array([2, 5, 1])\nprint(np.sum(w * x))  # saída: 84\n```',
          },
          {
            prompt:
              'Sabendo que $\\log_2(8) = 3$ e $\\log_2(32) = 5$, ache $\\log_2(256)$ usando só a regra do produto, sem contar potências até $256$.',
            hint: 'Repare que $8 \\times 32 = 256$.',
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
        title: 'Montar o ambiente de trabalho',
        tagline:
          'Configure o terminal, ambientes virtuais, notebooks e Git para rodar projetos e ler erros sem travar.',
        durationMin: 40,
        intuition: {
          hook: 'O código funciona no computador do colega, mas no seu trava com um erro vermelho dizendo que falta um pacote. Em outros dias, uma célula do caderno roda sem erro agora e quebra quando você abre o arquivo amanhã. Quase sempre o problema não está na matemática nem no Python, e sim no ambiente em volta dele.',
          analogyTitle: '',
          analogyBody: '',
          keyTakeaways: [
            'Cinco comandos de terminal (`pwd`, `ls`, `cd`, `mkdir` e `python`) bastam para navegar pelas pastas e rodar seus scripts.',
            'Um ambiente virtual (`venv`) por projeto, junto com `requirements.txt`, evita conflitos entre versões de bibliotecas.',
            'Jupyter e Colab servem bem para explorar dados, desde que você confira o resultado com "Reiniciar e executar tudo".',
            'Git guarda o histórico do projeto (com `.gitignore` barrando `.venv` e senhas), e ler tracebacks de baixo para cima mostra logo onde o código quebrou.',
          ],
        },
        sections: [
          {
            title: 'Usar o terminal sem depender do mouse',
            body: `Em vez de clicar em janelas e pastas com o mouse, você pode digitar comandos curtos numa janela de texto ligada direto ao sistema operacional. Essa janela se chama **terminal** (ou linha de comando, e às vezes shell). No macOS e no Linux o programa se chama Terminal; no Windows moderno, use o PowerShell ou o Windows Terminal.

Duas palavras aparecem o tempo todo: diretório é só outro nome para pasta, e caminho (path) é o endereço completo de uma pasta no disco. A cada instante o terminal está parado dentro de uma pasta atual.

Estes comandos resolvem a maior parte da rotina e funcionam no Linux, no macOS e no PowerShell:

\`\`\`bash
pwd                  # mostra o caminho da pasta atual
ls                   # lista arquivos e subpastas do local atual
mkdir curso_ia       # cria uma nova pasta chamada curso_ia
cd curso_ia          # entra na pasta curso_ia ("cd .." volta um nível)
python --version     # verifica a versão instalada do Python (ou python3)
python aula0.py      # executa o script Python aula0.py
\`\`\`

Ao começar a digitar o nome de um arquivo ou pasta, aperte \`Tab\`. O terminal completa o nome sozinho, economizando tempo e evitando erros de digitação.`,
            callout: {
              type: 'warning',
              title: 'Cuidado ao apagar arquivos pelo terminal',
              content:
                'Ao contrário do gerenciador de arquivos, apagar pelo terminal (`rm` no Linux/macOS ou `Remove-Item` no PowerShell) remove o arquivo direto, sem passar pela Lixeira. Confira sempre onde você está com `pwd` antes de apagar qualquer coisa.',
            },
          },
          {
            title: 'Isolar bibliotecas com venv e pip',
            body: `Para instalar bibliotecas externas como NumPy, pandas ou scikit-learn, o Python traz o gerenciador oficial de pacotes, o **pip**. O problema aparece quando você trabalha em dois projetos ao mesmo tempo: um projeto antigo pede a versão \`1.26\` de uma biblioteca, enquanto um projeto novo pede a \`2.1\`. Se tudo ficar instalado no Python global da máquina, atualizar um quebra o outro. Esse choque se chama conflito de dependências.

O próprio Python resolve isso criando uma pasta isolada dentro de cada projeto (em geral chamada \`.venv\`), com sua própria cópia do Python e das bibliotecas daquele trabalho. Essa pasta é um **ambiente virtual** (\`venv\`).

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

Se outra pessoa baixar seu projeto, ou se você trocar de computador, basta criar o \`.venv\`, ativar e rodar \`pip install -r requirements.txt\`. Todo mundo passa a executar o código com as mesmas versões, garantindo reprodutibilidade.`,
            callout: {
              type: 'tip',
              title: 'Como conferir se o ambiente está ativo',
              content:
                'Quando o ambiente está ativo, aparece `(.venv)` no começo da linha do terminal. Se você fechar o terminal e abrir outro no dia seguinte, o ambiente começa desativado e precisa ser ativado de novo antes de rodar os scripts.',
            },
          },
          {
            title: 'Como usar cadernos no Jupyter e no Colab',
            body: `Você também pode misturar texto formatado, fórmulas e código executável num mesmo arquivo dividido em blocos, chamados células. Esse caderno interativo é um **Jupyter Notebook** (arquivo \`.ipynb\`). Ao rodar uma célula de código, o resultado, a tabela ou o gráfico aparecem logo abaixo dela.

O **Google Colab** abre esses cadernos direto no navegador, rodando em servidores do Google na nuvem. Você não precisa instalar nada para testar códigos maiores e ainda ganha acesso gratuito (com limites de uso) a GPUs, processadores gráficos que farão diferença nas semanas de Deep Learning.

Cada formato funciona melhor num momento. Use notebooks (\`.ipynb\`) quando estiver explorando dados novos, testando hipóteses, olhando gráficos passo a passo ou apresentando análises. Passe para scripts (\`.py\`) quando escrever funções reutilizáveis, programas maiores, testes automatizados ou código que vai rodar em produção.

O erro mais comum nos notebooks é o estado oculto. Como dá para rodar células fora de ordem (por exemplo, executar a célula 5, editar a 2 e esquecer de rodar a 3), variáveis antigas ficam presas na memória e mascaram falhas. Antes de fechar ou enviar um notebook, rode sempre a opção Reiniciar e executar tudo (Restart & Run All).`,
            callout: {
              type: 'tip',
              title: 'Como o código roda neste curso',
              content:
                'Nas primeiras semanas, os exemplos e laboratórios rodam aqui mesmo no navegador via Pyodide, que é Python real compilado para a web. Nas aulas adiante marcadas para execução local (como PyTorch com GPU), você pode usar o Google Colab ou o seu `.venv`.',
            },
          },
          {
            title: 'Versionar com Git e ler mensagens de erro',
            body: `Em vez de acumular cópias como \`modelo_v1.py\`, \`modelo_final.py\` e \`modelo_final2.py\`, programadores registram cada etapa pronta do projeto com um sistema de controle de versão instalado no computador: o **Git**. Cada retrato salvo com data e descrição se chama commit, guardado dentro de uma pasta versionada (o repositório), permitindo comparar mudanças e desfazer um experimento que deu errado. O GitHub e serviços parecidos servem para hospedar e compartilhar esses repositórios na nuvem.

Cinco comandos cobrem o uso diário:

\`\`\`bash
git init                             # cria um repositório Git na pasta atual
git status                           # lista arquivos novos ou modificados
git add analise.py                   # marca o arquivo para o próximo commit
git commit -m "Calcula media mensal" # grava o retrato no histórico com descrição
git log --oneline                    # exibe o histórico resumido de commits
\`\`\`

Crie sempre um arquivo \`.gitignore\` na raiz do projeto listando o que nunca deve entrar no histórico: a pasta \`.venv/\`, arquivos temporários, bases de dados enormes e arquivos com senhas ou chaves, como \`.env\`.

Quando um script falha, o Python imprime um rastro chamado **traceback**. Leia esse texto de baixo para cima. A última linha diz o tipo do erro e o motivo (como \`ZeroDivisionError: division by zero\` ou \`IndexError: list index out of range\`). Logo acima aparecem o arquivo, o número da linha e o comando exato onde o programa parou.

Se ainda assim você travar e precisar pedir ajuda a colegas, fóruns ou assistentes de IA, monte um Exemplo Mínimo Reproduzível (MRE) com quatro informações: o resultado que você esperava, o menor código capaz de repetir a falha, o traceback inteiro copiado como texto (nunca foto borrada da tela) e o que você já testou junto com a versão do Python.`,
            callout: {
              type: 'warning',
              title: 'Nunca compartilhe senhas nem dados reais',
              content:
                'Antes de colar código num fórum ou enviar arquivos para o GitHub, retire chaves de API, senhas e dados pessoais reais como CPFs, e-mails e nomes de clientes. Troque tudo por um exemplo pequeno e fictício.',
            },
          },
        ],
        mathDeepDive: {
          title: 'Estimar a memória RAM de uma tabela numérica',
          formulaLatex:
            '\\text{Memória (bytes)} = N_{\\text{linhas}} \\times N_{\\text{colunas}} \\times b_{\\text{tipo}}, \\qquad \\text{Memória (MiB)} = \\frac{\\text{Memória (bytes)}}{1024^2}',
          explanation:
            'Antes de abrir uma tabela grande no seu computador ou no Google Colab, uma multiplicação simples evita que o programa trave por falta de RAM. Cada número num array NumPy ocupa um tamanho fixo em bytes: `float64` usa $8$ bytes e `float32` usa $4$ bytes. Em computação, os múltiplos binários usam potências de $2$: $1\\text{ KiB} = 2^{10} = 1.024$ bytes, $1\\text{ MiB} = 1024^2 = 1.048.576$ bytes e $1\\text{ GiB} = 1024^3 = 1.073.741.824$ bytes.',
          symbolGlossary: [
            {
              symbol: 'N_{\\text{linhas}}',
              meaning: 'Número de linhas (exemplos ou registros) da tabela',
              intuition:
                'Cada linha costuma representar um item analisado, como um cliente, uma venda ou uma foto.',
            },
            {
              symbol: 'N_{\\text{colunas}}',
              meaning: 'Número de colunas numéricas (características) por linha',
              intuition:
                'Quantas medidas descrevem cada exemplo, como idade, renda ou temperatura.',
            },
            {
              symbol: 'b_{\\text{tipo}}',
              meaning: 'Bytes ocupados por cada número na memória',
              intuition:
                'Vale $8$ em `float64` (padrão do NumPy) e $4$ em `float32` (comum em redes neurais).',
            },
            {
              symbol: '1024^2',
              meaning: 'Quantidade exata de bytes em $1\\text{ MiB}$ (mebibyte)',
              intuition:
                'Equivale a $2^{20} = 1.048.576$ bytes; dividir por $1024^2$ converte bytes para MiB.',
            },
          ],
          workedExample: {
            title: 'Conferir se a tabela cabe na memória RAM',
            steps: [
              'Considere uma tabela com $N_{\\text{linhas}} = 100.000$ clientes e $N_{\\text{colunas}} = 64$ colunas numéricas em `float64` ($b_{\\text{tipo}} = 8$ bytes).',
              'Multiplicamos linhas por colunas para achar o total de números: $100.000 \\times 64 = 6.400.000$.',
              'Multiplicamos pelos $8$ bytes de cada número: $6.400.000 \\times 8 = 51.200.000$ bytes.',
              'Dividimos por $1024^2 = 1.048.576$ para passar para mebibytes: $\\frac{51.200.000}{1.048.576} \\approx 48{,}83\\text{ MiB}$, o que cabe com folga em qualquer notebook comum.',
              'Usando `float32` ($4$ bytes), o espaço cai pela metade: $\\approx 24{,}41\\text{ MiB}$. Já uma tabela de $10.000.000$ de linhas e $512$ colunas em `float64` ocupa $10.000.000 \\times 512 \\times 8 = 40.960.000.000$ bytes; dividindo por $1024^3 = 1.073.741.824$, chegamos a $\\approx 38{,}15\\text{ GiB}$, o que estoura um computador de $16\\text{ GiB}$ de RAM.',
            ],
            conclusion:
              'Fazer essa conta rápida antes de carregar os dados já avisa se a tabela cabe na máquina, se trocar `float64` por `float32` resolve ou se será preciso ler os dados em blocos menores.',
          },
        },
        codeExample: {
          title: 'Semente fixa, memória de arrays e leitura de erros',
          language: 'python',
          description:
            'O script junta três rotinas de ambiente: travar a semente aleatória para repetir os mesmos números, medir os bytes reais (`nbytes`) de arrays `float64` e `float32`, e exibir o tipo e a mensagem de dois erros comuns do Python.',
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
            myth: 'Depois de instalar o NumPy dentro do `.venv`, qualquer terminal novo já enxerga o pacote ao rodar `python script.py`.',
            reality:
              'Cada terminal novo abre fora do ambiente virtual. Você precisa ativar o `.venv` outra vez naquela janela para o Python usar as bibliotecas instaladas nele.',
          },
          {
            myth: 'Se a última célula do Jupyter Notebook rodou sem erro agora, o arquivo inteiro está pronto.',
            reality:
              'Rodar células fora de ordem pode deixar variáveis antigas ou já apagadas na memória (estado oculto). Só dê o notebook por pronto depois de rodar Reiniciar e executar tudo do começo ao fim.',
          },
          {
            myth: 'Subir a pasta `.venv` e o arquivo `.env` no GitHub ajuda outras pessoas a rodarem o projeto.',
            reality:
              'A pasta `.venv` reúne milhares de arquivos ligados ao seu sistema operacional, e o `.env` guarda senhas e chaves privadas. Coloque os dois no `.gitignore` e compartilhe só o `requirements.txt`.',
          },
        ],
        miniQuiz: [
          {
            question:
              'Você instalou o NumPy num ambiente `.venv`. No dia seguinte, abre um terminal novo, roda `python analise.py` e recebe `ModuleNotFoundError: No module named \'numpy\'`. O que provavelmente aconteceu?',
            options: [
              'A pasta .venv é apagada sozinha toda vez que o computador é desligado.',
              'O terminal novo abriu sem ativar o ambiente virtual do projeto.',
              'O comando pip install expira em uma hora e precisa rodar novamente.',
              'O NumPy só pode ser importado no Jupyter, nunca em arquivos .py.',
            ],
            correctIndex: 1,
            explanation:
              'Todo terminal novo volta ao Python padrão do sistema. Ativar o `.venv` (`source .venv/bin/activate` ou `.venv\\Scripts\\Activate.ps1`) aponta o terminal para o ambiente onde o NumPy está instalado.',
          },
          {
            question:
              'Um script Python falha e imprime um traceback de 12 linhas. Qual o jeito mais direto de ler essa saída para achar o erro?',
            options: [
              'Ler só a primeira linha do topo, onde o Python informa o tipo do erro.',
              'Ignorar o texto e reinstalar o Python antes de rodar o código de novo.',
              'Buscar apenas palavras em maiúsculas, pois o erro não indica a linha.',
              'Ler de baixo para cima: o fim dá o tipo do erro e, acima, o local.',
            ],
            correctIndex: 3,
            explanation:
              'O traceback lista as chamadas de cima para baixo. Por isso a última linha traz a exceção e o motivo, e as linhas logo acima apontam o arquivo, o número da linha e o comando que falhou.',
          },
          {
            question:
              'Que dupla de hábitos evita os problemas mais comuns ao compartilhar um projeto com Jupyter Notebook e Git?',
            options: [
              'Subir a pasta .venv no Git e executar apenas as células editadas no fim.',
              'Copiar o código para um arquivo sem Git e apagar o arquivo .gitignore.',
              'Listar .venv e senhas no .gitignore e reiniciar e executar tudo.',
              'Guardar as chaves de API dentro do notebook para facilitar os testes.',
            ],
            correctIndex: 2,
            explanation:
              'O `.gitignore` evita subir a pasta `.venv` e senhas por engano, e "Reiniciar e executar tudo" confirma que o notebook roda limpo, sem depender de células executadas fora de ordem.',
          },
        ],
        exercises: [
          {
            prompt:
              'Leia o traceback abaixo e diga: (a) qual o tipo do erro, (b) em que linha ocorreu e (c) por que aconteceu.\n```text\nTraceback (most recent call last):\n  File "notas.py", line 3, in <module>\n    print(notas[3])\nIndexError: list index out of range\n```\nConsidere que a linha 1 era `notas = [7.5, 8.0, 9.0]`.',
            hint: 'Leia de baixo para cima e lembre que uma lista com 3 itens tem índices `0, 1, 2`.',
            solution:
              '(a) Tipo do erro: `IndexError` (índice fora dos limites da lista). (b) Aconteceu na linha `3` de `notas.py`. (c) Como `notas` tem 3 itens, os índices válidos são `0`, `1` e `2`. Pedir `notas[3]` busca um quarto item que não existe; o último item é `notas[2]` ou `notas[-1]`.',
          },
          {
            prompt:
              'Calcule quantos mebibytes (MiB) ocupa um array NumPy `float32` ($4$ bytes por número) com $200.000$ linhas e $128$ colunas. Use $1\\text{ MiB} = 1024^2 = 1.048.576$ bytes.',
            hint: 'Multiplique $200.000 \\times 128 \\times 4$ e divida por $1.048.576$.',
            solution:
              'Total de números: $200.000 \\times 128 = 25.600.000$. Total de bytes: $25.600.000 \\times 4 = 102.400.000$ bytes. Em MiB: $\\frac{102.400.000}{1.048.576} = 97{,}65625 \\approx 97{,}66\\text{ MiB}$.',
          },
          {
            prompt:
              'Escreva os comandos de terminal (Linux/macOS ou Windows PowerShell) para criar uma pasta chamada `projeto_zero`, entrar nela, criar o ambiente virtual `.venv` e iniciar um repositório Git.',
            hint: 'Use `mkdir`, `cd`, `python -m venv` e `git init`.',
            solution:
              '```bash\nmkdir projeto_zero\ncd projeto_zero\npython -m venv .venv\ngit init\n```\nAntes do primeiro `git add` e `git commit`, crie um arquivo `.gitignore` com a linha `.venv/`.',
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
    title: 'Quatro funções iniciais em Python e NumPy',
    subtitle:
      'Escreva quatro funções para resumir gastos, calcular soma ponderada, achar logaritmos em qualquer base e estimar memória RAM.',
    difficulty: 'Iniciante',
    xp: 120,
    scenario:
      'Antes de partir para os primeiros modelos, você precisa se sentir à vontade escrevendo funções curtas em Python e NumPy. Este laboratório pede quatro funções que aplicam direto o conteúdo das Aulas 0.1, 0.2 e 0.3.',
    mathReminderLatex:
      '\\sum_{i=1}^{n} w_i x_i, \\quad \\log_b(y) = \\frac{\\ln(y)}{\\ln(b)}, \\quad \\text{MiB} = \\frac{N_{\\text{linhas}} \\times N_{\\text{colunas}} \\times b_{\\text{tipo}}}{1024^2}',
    requirements: [
      'Escrever resumo_gastos(valores) devolvendo o dicionário {"total": float, "media": float, "maximo": float} a partir de uma lista ou array não vazio.',
      'Escrever soma_ponderada(valores, pesos) devolvendo um float com o somatório dos produtos w_i * x_i usando NumPy.',
      'Escrever contar_multiplicacoes(base, alvo) devolvendo um float com o logaritmo na base pedida (quantas vezes multiplicar base para chegar em alvo).',
      'Escrever memoria_array_mib(linhas, colunas, bytes_por_elemento=8) devolvendo um float com o espaço da tabela em MiB.',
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
      'Envolva o resultado do NumPy com `float(...)` para devolver um número decimal nativo do Python.',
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
      'O que muda entre `[10, 20] + [30, 40]` em Python puro e `np.array([10, 20]) + np.array([30, 40])` no NumPy, e o que `.shape` mostra?',
    back:
      'Com listas comuns do Python, `+` cola uma fila na outra e gera `[10, 20, 30, 40]`. Com arrays do NumPy, `+` soma posição por posição e gera `array([40, 60])`. O atributo `.shape` indica as dimensões da tabela na ordem `(linhas, colunas)`, sempre com índices a partir de `0`.',
  },
  {
    id: 'fc-w00-2',
    weekId: 0,
    category: 'Notação Matemática',
    front:
      'O que significa cada símbolo em $\\hat{y} = f_\\theta(\\mathbf{x})$ com $\\mathbf{x} \\in \\mathbb{R}^d$ e em $\\sum_{i=1}^{n} w_i x_i$?',
    back:
      '$\\mathbf{x} \\in \\mathbb{R}^d$ é uma lista ordenada de $d$ números reais; $\\theta$ reúne os parâmetros ajustáveis do modelo; $f_\\theta(\\mathbf{x})$ devolve a previsão $\\hat{y}$ ("y chapéu"). Já $\\sum_{i=1}^{n} w_i x_i$ faz o papel de um laço `for` que multiplica cada entrada $x_i$ pelo peso $w_i$ e soma tudo.',
    formulaLatex:
      '\\hat{y} = f_\\theta(\\mathbf{x}), \\qquad \\sum_{i=1}^{n} w_i x_i = w_1 x_1 + \\dots + w_n x_n',
  },
  {
    id: 'fc-w00-3',
    weekId: 0,
    category: 'Funções & Logaritmo',
    front:
      'Que pergunta o logaritmo $\\log_b(y)$ responde, e por que trocar produtos por somas ajuda modelos de IA?',
    back:
      '$\\log_b(y)$ pergunta quantas vezes você precisa multiplicar a base $b$ para chegar em $y$ (por exemplo, $\\log_2 8 = 3$ porque $2^3 = 8$, e $\\log_2 0{,}5 = -1$ porque $2^{-1} = 0{,}5$). Pela regra $\\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)$, modelos trocam multiplicações longas de probabilidades pequenas (que virariam zero por underflow) por somas estáveis. No NumPy, `np.log` usa a base natural $e$.',
    formulaLatex:
      '\\log_b(b^k) = k, \\qquad \\log_b(a \\cdot c) = \\log_b(a) + \\log_b(c)',
  },
  {
    id: 'fc-w00-4',
    weekId: 0,
    category: 'Funções & Logaritmo',
    front:
      'No círculo unitário (raio $1$), quanto valem $\\cos(\\theta)$ e $\\sin(\\theta)$ em $0^\\circ$, $90^\\circ$ e $180^\\circ$, e em que unidade o NumPy lê ângulos?',
    back:
      '$\\cos(\\theta)$ dá a posição horizontal e $\\sin(\\theta)$ dá a altura vertical: em $0^\\circ$ temos $(\\cos = 1, \\sin = 0)$, em $90^\\circ$ temos $(0, 1)$ e em $180^\\circ$ temos $(-1, 0)$. Como `np.cos` e `np.sin` recebem radianos ($180^\\circ = \\pi\\text{ rad}$), converta graus antes com `np.deg2rad(angulo)`.',
    formulaLatex:
      '\\cos(0^\\circ) = 1, \\quad \\cos(90^\\circ) = 0, \\quad \\cos(180^\\circ) = -1',
  },
  {
    id: 'fc-w00-5',
    weekId: 0,
    category: 'Ambiente & Fluxo',
    front:
      'Para que serve um ambiente virtual (`venv`), em que ordem se lê um traceback do Python e o que deve ir para o `.gitignore`?',
    back:
      'O `venv` isola as versões das bibliotecas de cada projeto (registradas em `requirements.txt`) para evitar conflitos. Leia um traceback de baixo para cima: a última linha diz o tipo e o motivo do erro, e as linhas acima mostram arquivo, linha e comando. No `.gitignore`, coloque `.venv/`, arquivos de dados grandes e segredos como `.env`.',
  },
];

export const week0Exam: ExamQuestion[] = [
  {
    id: 'ex-w00-1',
    weekId: 0,
    topic: 'Python e NumPy com arrays, índices e funções',
    difficulty: 'Iniciante',
    question:
      'Temos `a = np.array([4.0, 6.0, 10.0])` e `b = [4.0, 6.0, 10.0]`. O que acontece com `a * 2`, quanto vale `b[0]` e o que faz `return` numa função `def`?',
    options: [
      'a * 2 gera [4.0, 6.0, 10.0, 4.0, 6.0, 10.0], b[0] dá erro e return só imprime na tela.',
      'a * 2 gera [8.0, 12.0, 20.0], b[0] vale 4.0 e return devolve o valor ao programa.',
      'a * 2 exige um laço for antes, b[0] vale 6.0 e return faz o mesmo papel que print().',
      'a * 2 devolve só a soma 40.0, b[0] vale 4.0 e return zera todas as variáveis do if.',
    ],
    correctIndex: 1,
    explanation:
      'Num array NumPy, `a * 2` multiplica cada item por `2` (`[8.0, 12.0, 20.0]`). Em Python os índices começam em `0`, então `b[0]` vale `4.0`. E `return` entrega o resultado para quem chamou a função, enquanto `print` só mostra texto e devolve `None`.',
  },
  {
    id: 'ex-w00-2',
    weekId: 0,
    topic: 'Somatório, logaritmos e notação matemática',
    difficulty: 'Iniciante',
    question:
      'Com $\\mathbf{x} = [3, 5, 2] \\in \\mathbb{R}^3$ e $\\mathbf{w} = [2, 1, 4] \\in \\mathbb{R}^3$, quanto valem o somatório $\\sum_{i=1}^{3} w_i x_i$ e a expressão $\\log_2(8 \\times 16)$?',
    options: [
      'O somatório dá 70 (soma das duas listas multiplicadas) e o logaritmo dá 12.',
      'O somatório dá 19 e o logaritmo dá 12, pois $\\log_2(8) \\cdot \\log_2(16) = 12$.',
      'O somatório dá 17 e o logaritmo dá 64, porque metade de 128 equivale a 64.',
      'O somatório dá 19 e o logaritmo dá 7, pois $\\log_2 8 + \\log_2 16 = 7$.',
    ],
    correctIndex: 3,
    explanation:
      'No somatório ponderado temos $(2 \\times 3) + (1 \\times 5) + (4 \\times 2) = 6 + 5 + 8 = 19$. No logaritmo vale a regra do produto: $\\log_2(8 \\times 16) = \\log_2(8) + \\log_2(16) = 3 + 4 = 7$ (já que $8 \\times 16 = 128 = 2^7$).',
  },
  {
    id: 'ex-w00-3',
    weekId: 0,
    topic: 'Ambiente virtual, memória RAM e reprodutibilidade',
    difficulty: 'Iniciante',
    question:
      'Um array NumPy `float32` ($4$ bytes por número) tem formato `(1024, 1024)`. Quanta RAM ele ocupa e qual hábito permite que outra pessoa rode o projeto sem conflito de pacotes?',
    options: [
      'Ocupa 4 MiB; usar ambiente (.venv) e compartilhar o requirements.txt.',
      'Ocupa 8 MiB; subir a pasta .venv inteira no GitHub sem arquivo de requisitos.',
      'Ocupa 4 MiB; instalar os pacotes no Python global sem usar o .gitignore.',
      'Ocupa 1 MiB; executar apenas a última célula do Jupyter antes de salvar.',
    ],
    correctIndex: 0,
    explanation:
      'O total de bytes é $1024 \\times 1024 \\times 4 = 4 \\times 1024^2$. Dividindo por $1024^2$ bytes por MiB, chegamos a $4\\text{ MiB}$. Para repetir o ambiente sem conflito, isole os pacotes no `.venv` (listado no `.gitignore`) e compartilhe o `requirements.txt`.',
  },
];
