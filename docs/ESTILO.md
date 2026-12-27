# Guia de escrita e visual do Axion IA

O curso precisa soar como uma professora explicando para um adulto inteligente que nunca viu o assunto.
Referência de tom: a aula em `docs/amostra-visual/index.html#aula`.

## Texto

Escreva
- Comece a aula por uma situação concreta ou um problema, em 2 a 4 frases. Nada de "Imagine..." como muleta.
- Uma ideia por frase. Varie o tamanho das frases. Fale com "você".
- Termo técnico: explique na primeira vez e depois use sempre o mesmo nome. Mantenha o nome em inglês quando é o que se usa no trabalho.
- Diga o que a coisa faz antes de dizer como ela se chama.
- Prosa por padrão. Lista só para itens que são mesmo uma lista; tabela não é suportada no texto das aulas.
- Exemplo concreto do Brasil quando couber naturalmente (Pix, SUS, ônibus, conta de luz). Sem forçar.
- Título curto (até 55 caracteres), em caixa de frase, dizendo o assunto: "Como medir se o modelo acertou". Siglas e nomes próprios mantêm maiúsculas.
- Subtítulo (tagline) em uma frase que diz o que a pessoa vai saber fazer.

Não escreva
- Travessão (—). Use ponto, vírgula, parênteses ou dois-pontos dentro da frase. Meia-risca (–) só em intervalo numérico.
- Título com dois-pontos, travessão, parêntese explicativo ou "X vs. Y" em Todas As Maiúsculas.
- Negrito para dar ênfase. No máximo o termo que está sendo definido, uma vez.
- Lista em que todo item começa com "**Coisa:** explicação", salvo definição de símbolos ou passos.
- "não é apenas X, é Y", "não só... mas também", "mais do que X", "no coração de", "por baixo do capô", "a virada", "brilha", "poderoso", "robusto", "revolucionou", "mergulhar", "desvendar", "jornada", "rigor", "bússola", "motor secreto", "o segredo", "na unha", "de ponta a ponta", "do zero" (salvo quando for literal), "vale destacar", "é importante notar", "em resumo".
- Trincas de adjetivos ou de exemplos só pelo ritmo. Pergunta retórica no fim do parágrafo. Ponto de exclamação.
- Frase final que repete o que o parágrafo já disse.
- Analogia que não ajuda a prever nada. Se a analogia for boa, conte-a em 2 a 4 frases simples; se não, deixe `analogyTitle: ''` e `analogyBody: ''` (a página esconde o bloco). O título da analogia, se houver, é uma frase curta e normal.

Não mude
- Fatos, números, fórmulas, símbolos, código, saídas esperadas, URLs, ids, ordem de aulas, seções, quizzes, alternativas e exercícios, nem qual alternativa é a certa. As ressalvas técnicas que tornam a frase correta ficam.
- Pode encurtar bastante. Não pode simplificar até ficar errado.

## Visual

Uma escola, não um painel de software.
- Cores claras: papel #ffffff, tinta #1a2420, grafite #55635c, linha #d5ded9, lousa #17463a, giz #f1f6f2, amarelo-giz #f5d765, azul-caneta #1f3fbf (links e foco), vermelho-corretor #b92d26 (erro), verde de acerto #e4f1ea com borda lousa.
- Tema escuro: a página inteira vira lousa. Fundo #12362c, superfície #17463a, texto giz, secundário #b9ccc2, linha #2f5f51, link amarelo-giz. Sem preto azulado.
- Fonte única: Atkinson Hyperlegible Next. Monoespaçada só em código e terminal.
- Texto de aula com 18px, entrelinha 1,6, largura até 68 caracteres, alinhado à esquerda. Nada abaixo de 15px.
- Hierarquia por tamanho, peso e espaço. Uma linha fina separa blocos. Sem cartão dentro de cartão; caixa só para código, pergunta e controle.
- Cantos de 4px. Sem sombra, desfoque, brilho, gradiente, grade de fundo nem pílula.
- Sem etiqueta em maiúsculas, sem "A · B · C", sem número em quadradinho, sem ícone ao lado de título. Ícone só em botão cujo significado ele esclarece.
- Um botão principal por tela (amarelo sobre lousa, ou lousa sobre papel). Os outros são secundários ou links.
- Sem patente, nível ou foguinho. XP não aparece; progresso é "3 de 69 aulas".
- Nome dos botões diz o que acontece: "Rodar o código", "Conferir respostas", "Próxima aula".
- Contraste AA nos dois temas, foco visível, celular a partir de 360px.
