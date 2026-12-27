# Auditoria do curso AXION IA — 27/12/2026

Escopo lido: as 36 aulas, flashcards, fórmulas, exame, 12 labs, app e site publicado.

## O que está bom (não mexer sem motivo)
- Os 36 exemplos de código reproduzem exatamente a `expectedOutput`; as 12 soluções de lab passam nos 55 testes e os 12 starters falham, como devem.
- As 4.584 expressões KaTeX renderizam sem erro. Nenhum gabarito (108 quizzes + 24 do exame) está errado.
- Transformers, inferência, alinhamento, difusão e áudio têm profundidade acima da média.

## Resumo do que impede o curso de ser "do zero ao fim"
1. **Não começa do zero**: Python, notação ($\Sigma$, $\theta$, $\mathbb{R}^d$), exponencial/log e ambiente nunca são ensinados, mas a aula 1.1 já usa todos.
2. **Falta o miolo prático**: métricas de classificação, não supervisionado, pandas/scikit-learn, laço de treino em PyTorch, transfer learning, detecção/segmentação.
3. **RL nunca é ensinado**, e a semana 9 depende dele.
4. **O final é teórico**: RAG, agentes, MCP, evals, segurança, produção e capstone cabem em 2 aulas; o capstone é um parágrafo. Não há MLOps, LGPD, AI Act nem equidade.
5. **Avaliação viciada**: 84 de 108 quizzes têm a alternativa B como correta e em 91 a correta é a mais longa (21 de 24 no exame).
6. **Rótulos enganosos**: o "Cluster Linux/GPU" é um simulador com saídas prontas, e o certificado sai para quem fez 0 aulas.

---

## Pacote A — Aplicativo (`src/` exceto `src/data/weeks*`)
- A1. Embaralhar alternativas a cada tentativa em quiz e exame, corrigindo pelo índice original.
- A2. Rotas por hash (`#/aula/w1-l1`, `#/lab/lab-w1`, `#/playground/...`, `#/exame` etc.): botão voltar, link direto e recarga mantêm a posição. Compatível com GitHub Pages.
- A3. `RichMathText`: listas numeradas (18 trechos) e listas precedidas de frase introdutória (53 trechos) são achatadas em um parágrafo só. Renderizar `<ol>`/`<ul>` por blocos de linhas. Suportar também blocos ``` e tabelas simples `|`.
- A4. Títulos com `$...$` ou crase aparecem crus (17 casos: seção, callout, exemplo). Usar `InlineMathText` em todos os títulos.
- A5. Títulos das semanas 4 a 12 começam com "1. ", "2. " e o app já mostra o número: remover o prefixo na exibição.
- A6. "Testar na VM" abre o lab da semana, não o código da aula. Executar o código da aula na própria página, editável, com saída ao lado da esperada, via Pyodide. Código que exige pacote não suportado (campo opcional `runtime: 'local'`) mostra "rode no Colab/local" em vez do botão.
- A7. Pyodide: carregar pacotes usados pelo código (`loadPackagesFromImports`), para aceitar pandas, scikit-learn e matplotlib. Se o worker falhar (`onerror`), rejeitar as promessas pendentes em vez de deixar a tela esperando.
- A8. Certificado: só emitir nome/impressão com exame ≥ 75%, todas as aulas concluídas e o capstone autoavaliado. Antes disso, mostrar o que falta. Trocar "APROVADO COM DISTINÇÃO" por "APROVADO" (distinção só ≥ 90%) e registrar a data de emissão. Informar que é um certificado autodeclarado, sem verificação externa.
- A9. Cluster: dizer claramente "simulador guiado (saídas pré-gravadas)" em todos os lugares, inclusive README e início; não contar como "VM real". O Python (Pyodide) e o Docker são reais.
- A10. Flashcards: no filtro "Para Revisar", avaliar um cartão remove-o da lista e ainda avança o índice, pulando cartões. Corrigir. XP só na primeira revisão do dia por cartão.
- A11. Salvar no `localStorage` o código dos labs e a última aula aberta. Botões de exportar, importar (com validação) e zerar progresso (com confirmação); `resetProgress` existe mas não aparece na tela.
- A12. Celular: na tela de aulas a lista das semanas empurra o conteúdo 829 px para baixo, a cada troca de aula. Usar seletor recolhível no topo. Cabeçalho estoura ~42 px na horizontal perto de 1016 px de largura.
- A13. Números fixos ("12 Semanas", "36 Aulas", "18 VMs", S1–S12, "18 acertos") devem vir dos dados. Semana 0 deve funcionar em todas as telas.
- A14. Desempenho: um único JS de 1,48 MB. Carregar abas e dados pesados sob demanda.
- A15. `index.html`: descrição, Open Graph e favicon. Acessibilidade: `aria-pressed`/`aria-live` nos quizzes, flashcard operável por teclado, foco visível.
- A16. Tipos novos e opcionais em `Lesson`: `references?: {title, url, kind}[]`, `exercises?: {prompt, hint?, solution}[]`; em `CodeExample`: `runtime?: 'pyodide' | 'local'`. Exibir ambos na aula. Busca global por aula/conceito e glossário.

## Pacote B1 — Semanas 1 a 3
Erros:
- 1.1: "O Primeiro Neurônio Artificial" → McCulloch–Pitts (1943) veio antes; Perceptron é o primeiro *que aprende*. O 2º inverno é do fim dos anos 80, não de 1969–1985.
- 1.1 e quiz: ML definido só como "Dados + Respostas" (isso é o supervisionado). Definir também não supervisionado, autossupervisionado e por reforço.
- 1.2: produto escalar negativo ≠ "conceitos antagônicos"; antônimos costumam ter cosseno alto.
- 1.3: H100 tem ~16.896 núcleos CUDA e 528 Tensor Cores; não "milhares de Tensor Cores". Tirar "80% dos erros" sem fonte.
- 2.1: ponto de sela: gradiente zero, sobe numa direção e desce em outra; em 1D o análogo é o ponto de inflexão.
- 2.2: NLL gaussiana equivale a MSE com variância fixa, a menos de constantes.
- 2.3: H em log2 mas PPL = e^H. Usar 2^H em bits ou e^H em nats; em LLM, H é a cross-entropy média. Entropia é o limite *inferior* do número médio de perguntas, atingível só codificando em bloco.
- 3.1: quiz diz "memória e tempo cúbicos"; memória é O(d²), tempo O(d³). MSE tem mínimo único só com colunas linearmente independentes. BCE com classes separáveis não tem mínimo finito (o próprio exemplo de spam da aula é separável): usar como gancho para L2. z-score só vira círculo se as features forem descorrelacionadas.
- 3.2: L2 e weight decay coincidem no SGD puro, não no Adam (contradiz 3.3). Tirar "9 de cada 10 casos".
- 3.3: gradiente negativo do MSE é proporcional ao resíduo. Boosting é muito forte, mas modelos fundacionais tabulares (TabPFN) lideram em bases pequenas. Citar Muon. Momentum é "uma discretização".
- `studyAssets.ts`: fc-w02-2: estouro da softmax é ~88,7 em FP32 e ~11,09 em FP16. fc-w03-2 é sobre warmup, mas a fórmula é decaimento cosseno.
- Explicar $\Sigma$, $\theta$, $w^\top x$ no primeiro uso (ou remeter à semana 0). Derivar a derivada da sigmoide em 2.1/3.1; incluir regras da soma e do produto.
Aulas novas:
- **3.4 Avaliação de modelos**: matriz de confusão, precisão, recall, F1, ROC-AUC, PR-AUC, limiar, classes desbalanceadas, calibração, baseline.
- **3.5 Não supervisionado**: k-means (feito na mão), PCA/SVD, noções de DBSCAN e detecção de anomalias.
- **3.6 Projeto tabular de ponta a ponta**: pandas + scikit-learn, limpeza, categóricas, `Pipeline` sem vazamento, validação cruzada, árvore com Gini calculado à mão, viés nos dados.

## Pacote B2 — Semanas 4 a 6
Erros:
- 4.1: versão "não polinomial" do teorema é de Leshno et al. (1993). Montúfar é limite *inferior* do máximo de regiões. O título do código promete Perceptron vs. MLP mas não roda o Perceptron.
- 4.2 e `studyAssets.ts`: Gemma usa GeGLU, não SwiGLU. Os experimentos são de Shazeer (2020), não de PaLM/LLaMA; tirar "todos os benchmarks". Padronizar N(0, 2/n) como variância.
- 4.3: gradientes de 100B não saem de "uma GPU em milissegundos". Unificar pai/filho entre texto, `_prev` e `_children`.
- 5.1: a ResNet atribui a degradação a dificuldade de otimização, não a gradiente sumindo.
- 5.2: `sobel_v` é um kernel de Prewitt. "V1→V4→IT" é a via visual ventral. Conv 1×1 é camada *linear* compartilhada. `max_pool2d` é definido e nunca chamado.
- 5.3: Stable Diffusion v1 usa o codificador de *texto* do CLIP; remover GPT-4V (não divulgado). "Prompt engineering nasceu no CLIP" é falso. Self-attention é *equivariante*. Resolução dinâmica: Qwen2-VL / SigLIP 2 NaFlex. Incluir uma introdução curta à self-attention, pois ela só vem na semana 7.
- 6.1: dizer que a analogia rei−homem+mulher exclui as palavras de entrada.
- 6.2: a LSTM de 1997 não tinha forget gate (Gers et al., 1999/2000). Valor singular > 1 é necessário, não suficiente, para explodir; quem rege potências são os autovalores.
- 6.3: LLaMA-1/2 e Gemma usam BPE (SentencePiece é biblioteca); Unigram = T5, XLNet. DeepSeek-V3 agrupa 1–3 dígitos. O exemplo de pares omite `("w","e") = 8`; declarar o critério de desempate. "20% a 40% mais tokens" sem fonte. A demo PT vs EN usa palavra de treino em inglês: usar palavra fora do treino.
- `studyAssets.ts`: "Var(ReLU(y)) ≈ ½Var(y)" vale para o segundo momento E[ReLU²]; a variância é ≈0,34·Var(y). Cartões/questões de VAE/ELBO marcados na semana 6 vão para a 10; ViT/CLIP vão para a 5; FP16/BF16 vão para a 8; LoRA (ex-w01-2) vai para a 9. Itens de SVD, MAP, Hessiana e VJP só ficam onde o tema é ensinado.
Aulas novas:
- **4.4 PyTorch na prática**: tensores, `nn.Module`, `Dataset/DataLoader`, laço de treino/validação, checkpoint, "overfit em um batch", early stopping (`runtime: 'local'`).
- **5.4 Transfer learning e data augmentation**: congelar/descongelar, fine-tuning de ResNet/ViT.
- **5.5 Detecção e segmentação**: IoU na mão, NMS, YOLO/DETR, U-Net, Dice, mAP.
- **6.4 NLP clássico**: TF-IDF calculado, classificação de texto, avaliação e comparação com embeddings.

## Pacote B3 — Semanas 7 a 9
Erros:
- 7.1: induction heads precisam de uma camada anterior e uma posterior, não consecutivas; a evidência causal é forte em modelos pequenos.
- 7.2: Llama 3 8B já nascia com `rope_theta` 500000; o 3.1 acrescentou escala por faixa (fator 8, contexto original 8192). O código chama de "Erro relativo" um erro absoluto.
- 7.3: 14336 é 3,5×4096, não 8/3; usar Llama 2 7B (11008). Nem todos os modelos de ponta são híbridos.
- 8.2: a ordem dos samplers depende do motor (no llama.cpp a temperatura vem por último). Speculative decoding depende de KV cache: mover para depois da 8.3 ou explicar antes.
- 8.3: continuous batching vem do Orca (2022), não do PagedAttention; fragmentação cai para <4%, não some. Arredondamento é ~4,9e-4 em FP16 e ~3,9e-3 em BF16. 140 GB não cabe em uma H100: usar 8B (16 GB, ≈209 tok/s de teto). SRAM da H100: ~34 MB de L1 + 50 MB de L2.
- 9.1: LoRA não "iguala" sempre o full fine-tuning (Biderman 2024). Citar rsLoRA e merge de QLoRA.
- 9.3: o1/o3/R1 não resolvem a IMO; citar AIME. O código de self-consistency desempata a favor da resposta certa (`argmax`): desempatar ao acaso, regenerar a saída (≈63% em K=5, ≈88% em K=16) e corrigir o ">90%". Verificadores reduzem, mas não eliminam, reward hacking. A razão do GRPO é por token. "Descobriu espontaneamente" é contestado (Liu et al., 2025).
- Tirar números sem fonte ("~10–15%" do RMSNorm).
Aulas novas:
- **7.4 Famílias de Transformers**: BERT, GPT, T5, cross-attention, embeddings de sentenças.
- **8.4 Precisão numérica e treino distribuído**: sinal/expoente/mantissa, FP16/BF16/FP8/NF4, loss scaling, checkpointing, DDP/FSDP/ZeRO.
- **8.5 Mini-GPT do zero**: treinar, amostrar e ajustar um GPT pequeno.
- **Fundamentos de RL** (nova 9.2, `id: 'w9-l4'`; as atuais 9.2 e 9.3 viram 9.3 e 9.4 **mantendo os ids**): MDP, retorno, Bellman, Q-learning, REINFORCE, baseline/vantagem, PPO.
- Incluir RLAIF/Constitutional AI e destilação na 9.3/9.4.

## Pacote B4 — Semanas 10 a 12
Erros:
- 10.2: o código só tem DDIM; incluir o amostrador DDPM ou mudar o título.
- 10.3: 1280×720×120 = 110,6 milhões de pixels (332 milhões de valores RGB). "8× por eixo (64× em área)". O app do Sora foi encerrado em 2026: tratar como histórico e não afirmar receita não divulgada.
- 11.1: distâncias *iguais* em Mel soam como saltos iguais.
- 11.2: Whisper v3: ~1 M h fracamente rotuladas + 4 M h *pseudo-rotuladas*.
- 11.3: EnCodec 24 kHz roda a 75 Hz; 8×1024 dá 6 kbps. Rotular o de 50 Hz como hipotético ou refazer. 1º codebook só é "semântico" em codecs destilados (Mimi). Atualizar "GPT-4o Realtime".
- 12.1: Transfusion é AR + difusão; Show-o é difusão discreta; Janus-Pro é AR sobre tokens VQ. Qwen2.5-Omni parte de componentes pré-treinados. Flamingo usa Perceiver Resampler. 1 h de vídeo = 1.011.600 tokens, estoura 1.000.000. FlashAttention não reduz KV cache. VAE precisa preservar *alta* frequência. τ = 0,07 é o valor inicial do CLIP.
- 12.2: MCP atualizado à especificação 2026-07-28: papéis host/cliente/servidor, Streamable HTTP (HTTP+SSE obsoleto), protocolo sem estado, elicitation, autorização e descrições de ferramentas como dado não confiável. Conferir na especificação oficial.
- 12.3: SWE-bench Verified e GPQA são estáticos; a OpenAI deixou de reportar o Verified em 2026 por contaminação.
- `studyAssets.ts` fc-w10-3: 64× menos *posições*; em valores, 48× (C=4) ou 12× (C=16).
- Definir no primeiro uso: GAN, LPIPS, Jensen, ODE, FID, VQ-VAE, HNSW, kappa de Cohen, bootstrap.
Aula nova:
- **10.4 Avaliar e controlar geração**: FID, CLIPScore, preferência humana, ControlNet, LoRA de imagem, edição, C2PA, deepfake e direitos autorais.

## Pacote C — Módulos novos
- **Semana 0 — Nivelamento** (`src/data/week0.ts`): 0.1 Python essencial e NumPy; 0.2 funções, somatório, exponencial, log, seno/cosseno e notação; 0.3 ambiente: terminal, venv, Jupyter/Colab, Git e como pedir ajuda.
- **Semana 13 — Aplicações com LLMs** (`src/data/week13.ts`): 13.1 prompt e engenharia de contexto, few-shot, saída estruturada, custo e cache; 13.2 RAG de ponta a ponta com Recall@k, MRR, nDCG e fidelidade calculados; 13.3 agentes: laço completo com trace, memória, avaliação de trajetória, cliente e servidor MCP, permissões.
- **Semana 14 — Produção, Responsabilidade e Capstone** (`src/data/week14.ts`): 14.1 MLOps: API, Docker, CI de evals, observabilidade, drift, custo; 14.2 IA responsável: equidade medida, interpretabilidade (SHAP, sondas), privacidade, LGPD, AI Act, PL 2338, red teaming; 14.3 Capstone guiado: 3 trilhas, marcos, entregáveis, rubrica com pontuação, autoavaliação e portfólio/carreira.
- Um lab Python testado para cada semana nova; 5 flashcards e 2 questões de exame por semana nova, e pelo menos 1 questão por aula nova.
- Fora do escopo desta rodada: vídeos, certificado com verificação externa, playgrounds novos.

## Critério de aceite
`npm run build` e `npm run validar` sem erros. O validador executa todos os exemplos e labs, renderiza o KaTeX e mede o viés dos gabaritos.
