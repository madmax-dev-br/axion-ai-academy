# AXION IA — Curso Completo de Inteligência Artificial (Do Zero à Produção)

**Site publicado (GitHub Pages):** https://madmax-dev-br.github.io/axion-ai-academy/

Plataforma educacional aberta e interativa em português com **15 semanas (0 a 14)** e **57 aulas**, desenhada para quem começa sabendo apenas aritmética e quer chegar à engenharia de sistemas modernos de Inteligência Artificial: nivelamento em Python/NumPy e notação matemática, álgebra linear, cálculo, probabilidade, Machine Learning tabular com pandas e scikit-learn, Deep Learning e PyTorch, visão computacional, NLP, Transformers, inferência e quantização, aprendizado por reforço e alinhamento (RLHF/DPO/GRPO), difusão e flow matching, áudio IA, multimodalidade, RAG, agentes/MCP, MLOps, IA responsável e projeto capstone.

## O que está incluído

- **15 Semanas (0 a 14) · 57 Aulas Estruturadas**:
  - Intuição inicial sem jargões e definições no primeiro uso
  - Matemática renderizada em **KaTeX** com decodificador de símbolos e exemplos numéricos resolvidos passo a passo
  - Código Python editável e executável direto na página da aula via **Pyodide WebAssembly** (com comparação lado a lado com a saída esperada; exemplos que dependem de PyTorch ou ambiente externo são sinalizados para execução no Google Colab ou local)
  - Armadilhas comuns (mito vs. realidade), exercícios com dica e solução completa, referências primárias e mini-quizzes com alternativas embaralhadas a cada tentativa
- **Prática & Ambientes de Execução**:
  - **15 Laboratórios Python Reais (Pyodide WebAssembly)** rodando diretamente no navegador com carregamento automático de pacotes (`numpy`, `pandas`, `scikit-learn`, `matplotlib`), testes unitários automatizados e salvamento automático de rascunhos no `localStorage`
  - **6 Simuladores Guiados de Cluster Linux/GPU (saídas pré-gravadas)**: terminais interativos com sistema de arquivos e saídas simuladas (`nvidia-smi`, `grep`, pipes `|`, `patches`, `pytest`) para praticar diagnóstico de incidentes de ML — são simuladores educacionais, não VMs reais
  - **Laboratório Docker Local Real (`docker-lab/`)**: container Linux Debian real com Python 3.12, NumPy, SciPy e Pytest para validação local offline
- **6 Playgrounds Visuais Interativos**:
  1. Transformação Linear 2D & Corrida de Otimizadores (SGD, Momentum, Adam)
  2. Rede Neural MLP treinando ao vivo no navegador (XOR, Círculos, Espiral)
  3. Raio-X do Transformer (Self-Attention, máscara causal, amostragem Top-k/Top-p e BPE)
  4. Estúdio de Áudio IA com **Web Audio API real** (som audível, PCM, Nyquist/Aliasing, FFT, Mel-Espectrograma e Codec RVQ)
  5. Simulador de Difusão (DDPM) & Flow Matching com CFG Scale
  6. Calculadora de GPU VRAM, KV Cache (MHA vs. GQA), Quantização e Leis de Escala Chinchilla
- **Ferramentas de Estudo & Busca**:
  - **Flashcards 3D com Repetição Espaçada (SM-2)** operáveis por teclado
  - **Folha de Fórmulas em KaTeX** e **Glossário pesquisável** cobrindo as 15 semanas
  - **Busca global (`Ctrl+K` / `⌘K`)** por aulas, conceitos, glossário, fórmulas e labs
- **Exame Final, Autoavaliação de Capstone & Certificado Autodeclarado**:
  - Exame com embaralhamento de alternativas por tentativa (aprovação com ≥ 75%, distinção com ≥ 90%)
  - Rubrica de autoavaliação do Capstone na Semana 14
  - Certificado imprimível liberado apenas após concluir todas as aulas, aprovação no exame (≥ 75%) e autoavaliação do capstone (≥ 70 pontos). Trata-se de um documento autodeclarado gerado localmente no navegador, sem verificação externa
- **Navegação & Persistência**:
  - Rotas por hash (`#/aula/...`, `#/lab/...`, `#/playground/...`, `#/exame`) compatíveis com GitHub Pages, recarga e botão voltar
  - Modo Escuro e Modo Claro, salvamento da última aula aberta e dos códigos dos labs, além de exportação, importação validada e reset com confirmação do progresso local

## Executar localmente

```bash
npm install
npm run dev
```

## Build de produção e validação

```bash
npm run build
npm run validar
```

## Laboratório Docker Linux Local (Opcional)

```bash
cd docker-lab
docker compose up --build
```
