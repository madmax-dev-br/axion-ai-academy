# AXION IA — Curso Completo de Inteligência Artificial (Do Zero à Fronteira)

🔗 **Site publicado (GitHub Pages):** https://madmax-dev-br.github.io/axion-ai-academy/

Plataforma educacional interativa e densa de **12 semanas (36 aulas)** cobrindo Inteligência Artificial desde aritmética, vetores e cálculo do zero absoluto até **Transformers, RoPE, MoE, KV Cache, Quantização, RLHF/DPO/GRPO, Difusão/Flow Matching, Áudio IA (DSP/FFT/Mel/Whisper/Codecs Neurais/TTS), Multimodalidade Nativa e Agentes com RAG & MCP**.

## O que está incluído

- **12 Semanas · 36 Aulas Profundas e Didáticas**:
  - Explicação intuitiva sem jargões para iniciantes absolutos
  - Matemática rigorosa renderizada em **KaTeX** com **Decodificador de Símbolos** e **Exemplos Numéricos Feitos na Mão**
  - Código real em Python/NumPy, armadilhas comuns (mitos vs realidade) e mini-quizzes interativos
- **Máquinas Virtuais Funcionando para Validar**:
  - **VM Python 3.12 + NumPy (Pyodide WebAssembly)** rodando diretamente no navegador com **12 laboratórios práticos** (1 por semana) e suíte automatizada de testes unitários matemáticos
  - **Cluster Linux/GPU Interativo (6 VMs)**: terminais stateful com filesystem, `nvidia-smi`, `grep`, pipes (`|`), `patches`, `python3` e `pytest` para depurar incidentes reais (Data Leakage, NaN/Exploding Gradients em H100, OOM de KV Cache no vLLM, CFG/Flow Matching, Sample-Rate/Mel no Whisper e Reward Hacking GRPO/Agentes)
  - **Laboratório Docker Local (`docker-lab/`)**: container Linux Debian real com Python 3.12 + NumPy + SciPy + Pytest para validação local offline
- **6 Playgrounds Visuais Interativos em Tempo Real**:
  1. Transformação Linear 2D & Corrida de Otimizadores (SGD vs Momentum vs Adam)
  2. Rede Neural MLP treinando ao vivo no navegador (XOR, Círculos, Espiral)
  3. Raio-X do Transformer (Self-Attention + Máscara Causal + Amostragem Top-k/Top-p + BPE)
  4. Estúdio de Áudio IA com **Web Audio API real** (som audível, PCM, Nyquist/Aliasing, FFT, Mel-Espectrograma e Codec Neural RVQ)
  5. Simulador de Difusão (DDPM) & Flow Matching com CFG Scale
  6. Calculadora de GPU VRAM, KV Cache (MHA vs GQA), Quantização e Leis de Escala Chinchilla
- **60 Flashcards 3D com Repetição Espaçada (SM-2)** + **Folha de Fórmulas (32 equações em KaTeX)**
- **Exame Final de Certificação (24 questões)** + **Certificado Imprimível**
- **Modo Estúdio (Escuro) & Modo Caderno (Claro)** com progresso persistido no `localStorage`.

## Executar localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
```

## Laboratório Docker Linux Local (Opcional)

```bash
cd docker-lab
docker compose up --build
```
