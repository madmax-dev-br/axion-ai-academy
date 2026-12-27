import type { ClusterVm } from '../types/course';

export const clusterVms: ClusterVm[] = [
  // =========================================================================
  // VM 1 — Semanas 1–3: Data Leakage & Softmax NaN
  // =========================================================================
  {
    id: 'vm-math-01',
    hostname: 'ws-math-01',
    ip: '10.42.1.11',
    os: 'Ubuntu 24.04.1 LTS (x86_64 · Python 3.12 · NumPy 2.1)',
    gpuSummary: '1× NVIDIA RTX 4090 24GB',
    role: 'Estação de pré-processamento e inferência',
    weekRange: 'Semanas 1–3',
    difficulty: 'Iniciante',
    xp: 200,
    briefing:
      'O classificador de fraude marcou 99,4% de AUC na validação interna, mas caiu para 61,2% em produção. Além disso, o serviço de inferência passou a devolver NaN para compras de valor alto. Leia os logs, corrija o vazamento de dados no StandardScaler e estabilize a conta da softmax.',
    objectives: [
      {
        id: 'math-inspect-log',
        description: 'Conferir o alerta de queda na AUC e o erro de overflow em /var/log/pipeline_audit.log',
        hint: 'Rode cat /var/log/pipeline_audit.log para abrir o relatório de auditoria.',
      },
      {
        id: 'math-fix-leakage',
        description: 'Corrigir o vazamento de dados em /home/ml/preprocess.py, ajustando o StandardScaler só no treino',
        hint: 'Veja /home/ml/preprocess.py e aplique a correção com patch fix-leakage.',
      },
      {
        id: 'math-fix-softmax',
        description: 'Evitar o overflow da softmax em /home/ml/inference.py subtraindo max(logits)',
        hint: 'Abra /home/ml/inference.py e aplique patch fix-softmax.',
      },
      {
        id: 'math-validate',
        description: 'Rodar python3 /home/ml/validate_pipeline.py para confirmar zero NaN e AUC consistente',
        hint: 'Depois de aplicar os dois patches, execute python3 /home/ml/validate_pipeline.py.',
      },
    ],
    initialFiles: {
      '/home/ml/README.md': `# ws-math-01 · Incidente: Data Leakage & Softmax NaN

## Sintomas reportados
1. Benchmark offline acusa ROC-AUC = 0.994, mas produção mede 0.612.
2. Transações com logits > 710 retornam [nan, nan, nan] no serviço de inferência.

## Arquivos relevantes
- /var/log/pipeline_audit.log
- /home/ml/preprocess.py
- /home/ml/inference.py
- /home/ml/validate_pipeline.py

## Patches disponíveis após diagnóstico
- patch fix-leakage
- patch fix-softmax
`,
      '/var/log/pipeline_audit.log': `[2026-03-14 08:11:02] INFO  audit: iniciando comparação Offline vs Produção (n=50,000)
[2026-03-14 08:11:04] WARN  metrics: offline_val_auc=0.9942 | prod_shadow_auc=0.6128 (DELTA = -0.3814!)
[2026-03-14 08:11:05] WARN  leakage_check: média/desvio do conjunto de teste idênticos aos estatísticos do scaler global!
[2026-03-14 08:11:05] HINT  suspeita: StandardScaler.fit_transform() chamado ANTES de train_test_split() em /home/ml/preprocess.py
[2026-03-14 08:11:09] ERROR inference: /home/ml/inference.py:11: RuntimeWarning: overflow encountered in exp
[2026-03-14 08:11:09] ERROR inference: logits=[812.4, 795.1, -12.0] -> softmax=[nan, nan, 0.0]
[2026-03-14 08:11:09] CRIT  audit: PIPELINE REPROVADO (2 falhas críticas ativas)
`,
      '/home/ml/preprocess.py': `import numpy as np

def prepare_dataset(X_all: np.ndarray, y_all: np.ndarray, test_ratio: float = 0.2):
    # BUG: calcula média e desvio usando TODO o dataset (incluindo o conjunto de teste!)
    mean = X_all.mean(axis=0)
    std = X_all.std(axis=0) + 1e-8
    X_scaled = (X_all - mean) / std

    split = int(len(X_scaled) * (1.0 - test_ratio))
    return X_scaled[:split], X_scaled[split:], y_all[:split], y_all[split:]
`,
      '/home/ml/inference.py': `import numpy as np

def softmax(logits: np.ndarray) -> np.ndarray:
    # BUG: np.exp(812.4) excede float64 max (~1.8e308) -> inf / inf = NaN!
    exps = np.exp(logits)
    return exps / np.sum(exps, axis=-1, keepdims=True)
`,
      '/home/ml/validate_pipeline.py': `"""Valida integridade estatística (sem leakage) e estabilidade numérica da softmax."""
import numpy as np
from preprocess import prepare_dataset
from inference import softmax

print("Executando suíte de auditoria matemática...")
# Checa separação treino/teste + logits extremos [812.4, 795.1, -12.0]
`,
    },
    gpus: [
      {
        index: 0,
        name: 'NVIDIA GeForce RTX 4090',
        memoryTotalMiB: 24564,
        memoryUsedMiB: 1840,
        utilizationPct: 12,
        tempC: 41,
        processes: ['python3 /home/ml/inference.py (1420 MiB)'],
      },
    ],
    patches: {
      'fix-leakage': {
        id: 'fix-leakage',
        targetFile: '/home/ml/preprocess.py',
        description: 'Faz train/test split ANTES de calcular mean/std e aplica estatísticas do treino no teste',
        newContent: `import numpy as np

def prepare_dataset(X_all: np.ndarray, y_all: np.ndarray, test_ratio: float = 0.2):
    # FIX: divide primeiro para isolar totalmente o conjunto de teste
    split = int(len(X_all) * (1.0 - test_ratio))
    X_train_raw, X_test_raw = X_all[:split], X_all[split:]
    y_train, y_test = y_all[:split], y_all[split:]

    # Ajusta estatísticas (fit) EXCLUSIVAMENTE no treino
    mean = X_train_raw.mean(axis=0)
    std = X_train_raw.std(axis=0) + 1e-8

    X_train = (X_train_raw - mean) / std
    X_test = (X_test_raw - mean) / std
    return X_train, X_test, y_train, y_test
`,
        resolvesObjectiveId: 'math-fix-leakage',
        effectLog:
          '[PATCH fix-leakage] /home/ml/preprocess.py atualizado: split executado antes do escalonamento; média e desvio calculados exclusivamente em X_train.',
      },
      'fix-softmax': {
        id: 'fix-softmax',
        targetFile: '/home/ml/inference.py',
        description: 'Subtrai max(logits, axis=-1, keepdims=True) antes da exponencial para estabilidade numérica',
        newContent: `import numpy as np

def softmax(logits: np.ndarray) -> np.ndarray:
    # FIX: invariância a translação evita overflow em float64/float32
    shifted = logits - np.max(logits, axis=-1, keepdims=True)
    exps = np.exp(shifted)
    return exps / np.sum(exps, axis=-1, keepdims=True)
`,
        resolvesObjectiveId: 'math-fix-softmax',
        effectLog:
          '[PATCH fix-softmax] /home/ml/inference.py atualizado: truque de subtração do máximo ativado (zero overflow até logits ±1e9).',
        updatedGpuMemUsedMiB: 1680,
        updatedGpuUtilPct: 18,
      },
    },
    scripts: {
      '/home/ml/preprocess.py': {
        requiresPatchId: 'fix-leakage',
        beforeFix: `[preprocess.py] ALERTA DE DATA LEAKAGE!
  train_mean = 0.0000 | test_mean = 0.0000 (estatísticas do teste vazaram para o scaler!)
  offline_auc = 0.9942 (inflado artificialmente) vs prod_auc = 0.6128`,
        afterFix: `[preprocess.py] OK · Isolamento treino/teste validado!
  scaler fitado apenas em X_train (n=40,000); X_test (n=10,000) transformado com parâmetros do treino.
  Zero vazamento estatístico detectado.`,
      },
      '/home/ml/validate_pipeline.py': {
        requiresPatchId: 'fix-softmax',
        resolvesObjectiveId: 'math-validate',
        beforeFix: `=== Auditoria Matemática ws-math-01 ===
[FAIL] Teste 1 (Leakage Check): scaler ainda utiliza estatísticas globais ou softmax instável
[FAIL] Teste 2 (Extreme Logits [812.4, 795.1, -12.0]): RuntimeWarning: overflow encountered in exp -> [nan, nan, 0.0]
[FAIL] Status: REPROVADO — aplique os patches fix-leakage e fix-softmax antes de validar.`,
        afterFix: `=== Auditoria Matemática ws-math-01 ===
[PASS] Teste 1 (Isolamento Train/Test): StandardScaler ajustado apenas em X_train (0% leakage)
[PASS] Teste 2 (AUC Honesta): val_auc = 0.874 | prod_shadow_auc = 0.869 (delta = 0.005)
[PASS] Teste 3 (Extreme Logits [812.4, 795.1, -12.0]): softmax = [1.000000, 0.000000, 0.000000] (0 NaN, soma = 1.0)
[PASS] Teste 4 (Stress 10k lotes): 0 overflows, 0 NaNs.
>>> PIPELINE VALIDADO PARA PRODUÇÃO!`,
      },
    },
    inspectTriggers: [
      {
        pattern: 'pipeline_audit.log',
        resolvesObjectiveId: 'math-inspect-log',
        feedback:
          'Diagnóstico confirmado: StandardScaler antes do split causou Data Leakage e np.exp() sem subtrair o máximo causou overflow/NaN.',
      },
    ],
    suggestedCommands: [
      'cat /var/log/pipeline_audit.log',
      'cat /home/ml/preprocess.py',
      'cat /home/ml/inference.py',
      'patch fix-leakage',
      'patch fix-softmax',
      'python3 /home/ml/validate_pipeline.py',
    ],
  },

  // =========================================================================
  // VM 2 — Semanas 4–6: 4× H100 Explosão de Gradientes (NaN Loss)
  // =========================================================================
  {
    id: 'vm-train-h100',
    hostname: 'gpu-train-h100',
    ip: '10.42.4.100',
    os: 'Ubuntu 22.04.5 LTS (CUDA 12.6 · PyTorch 2.5 · NCCL 2.23)',
    gpuSummary: '4× NVIDIA H100 80GB SXM5',
    role: 'Nó de pré-treino distribuído em quatro H100',
    weekRange: 'Semanas 4–6',
    difficulty: 'Intermediário',
    xp: 260,
    briefing:
      'O pré-treino distribuído do modelo axion-1.3b parou no passo 418 com grad_norm=inf e loss=NaN, deixando quatro GPUs H100 paradas em 0% de uso. Cheque o estado das placas com nvidia-smi, leia /var/log/train_run.log, ajuste a configuração com gradient_clipping, lr_warmup e precisão bf16, e confirme se o treino volta a convergir.',
    objectives: [
      {
        id: 'h100-check-smi',
        description: 'Checar a memória ocupada e o uso parado nas quatro H100 com nvidia-smi',
        hint: 'Digite nvidia-smi no terminal.',
      },
      {
        id: 'h100-read-log',
        description: 'Acompanhar a explosão dos gradientes em /var/log/train_run.log',
        hint: 'Rode cat /var/log/train_run.log para ver a norma do gradiente subir até inf e a perda virar NaN.',
      },
      {
        id: 'h100-patch-cfg',
        description: 'Ativar gradient_clipping (1.0), lr_warmup (2000 passos) e bf16 em /etc/train/h100_config.yaml',
        hint: 'Leia /etc/train/h100_config.yaml e aplique patch fix-grad-stability.',
      },
      {
        id: 'h100-validate',
        description: 'Rodar python3 /home/ml/train_step.py e verificar se a perda cai sem gerar NaN',
        hint: 'Execute python3 /home/ml/train_step.py depois do patch.',
      },
    ],
    initialFiles: {
      '/home/ml/README.md': `# gpu-train-h100 · Runbook de Estabilidade de Treino

Cluster: 4× NVIDIA H100 80GB SXM5 (NVLink 900 GB/s)
Modelo: axion-1.3b (24 camadas, d_model=2048)

## Checklist de incidente
1. Rode \`nvidia-smi\` para confirmar estado das 4 GPUs.
2. Leia \`/var/log/train_run.log\` e \`/etc/train/h100_config.yaml\`.
3. Aplique \`patch fix-grad-stability\` para ativar clipping + warmup + bf16.
4. Valide com \`python3 /home/ml/train_step.py\`.
`,
      '/var/log/train_run.log': `[step 0400] loss=4.128 | lr=3.00e-03 | grad_norm=2.84  | dtype=fp16 | tok/s=182,400
[step 0410] loss=4.391 | lr=3.00e-03 | grad_norm=19.62 | dtype=fp16 | WARN: spike de gradiente sem warmup!
[step 0414] loss=6.842 | lr=3.00e-03 | grad_norm=248.9 | dtype=fp16 | WARN: max_grad_norm desativado (null)
[step 0417] loss=18.92 | lr=3.00e-03 | grad_norm=9421. | dtype=fp16 | WARN: fp16 dynamic range overflow (max 65504)
[step 0418] loss=NaN   | lr=3.00e-03 | grad_norm=inf   | ERROR: Gradiente explodiu no rank 0..3!
[step 0418] FATAL ddp_watchdog: parâmetros corrompidos por NaN; suspendendo workers nas 4× H100.
`,
      '/etc/train/h100_config.yaml': `model: axion-1.3b
distributed: fsdp_4x_h100
precision: fp16
optimizer:
  name: adamw
  learning_rate: 3.0e-3
  weight_decay: 0.1
  betas: [0.9, 0.95]
scheduler:
  type: constant
  warmup_steps: 0
stability:
  max_grad_norm: null
  detect_anomaly: false
`,
      '/home/ml/train_step.py': `"""Retoma 50 passos de smoke-test no nó 4× H100 lendo /etc/train/h100_config.yaml."""
import yaml

with open("/etc/train/h100_config.yaml") as f:
    cfg = yaml.safe_load(f)
print("Carregado config:", cfg["precision"], "warmup=", cfg["scheduler"]["warmup_steps"])
`,
      '/home/ml/check_grads.py': `"""Telemetria rápida de normas L2 de gradiente por camada."""
print("Consulte /var/log/train_run.log para histórico completo de grad_norm.")
`,
    },
    gpus: [
      {
        index: 0,
        name: 'NVIDIA H100 80GB HBM3',
        memoryTotalMiB: 81559,
        memoryUsedMiB: 68420,
        utilizationPct: 0,
        tempC: 39,
        processes: ['torchrun rank0 (STALLED · NaN)'],
      },
      {
        index: 1,
        name: 'NVIDIA H100 80GB HBM3',
        memoryTotalMiB: 81559,
        memoryUsedMiB: 68410,
        utilizationPct: 0,
        tempC: 38,
        processes: ['torchrun rank1 (STALLED · NaN)'],
      },
      {
        index: 2,
        name: 'NVIDIA H100 80GB HBM3',
        memoryTotalMiB: 81559,
        memoryUsedMiB: 68416,
        utilizationPct: 0,
        tempC: 39,
        processes: ['torchrun rank2 (STALLED · NaN)'],
      },
      {
        index: 3,
        name: 'NVIDIA H100 80GB HBM3',
        memoryTotalMiB: 81559,
        memoryUsedMiB: 68408,
        utilizationPct: 0,
        tempC: 38,
        processes: ['torchrun rank3 (STALLED · NaN)'],
      },
    ],
    patches: {
      'fix-grad-stability': {
        id: 'fix-grad-stability',
        targetFile: '/etc/train/h100_config.yaml',
        description: 'Ativa max_grad_norm: 1.0, warmup cosine de 2000 steps, lr=6.0e-4 e precisão bf16 nativa da H100',
        newContent: `model: axion-1.3b
distributed: fsdp_4x_h100
precision: bf16
optimizer:
  name: adamw
  learning_rate: 6.0e-4
  weight_decay: 0.1
  betas: [0.9, 0.95]
scheduler:
  type: cosine_with_warmup
  warmup_steps: 2000
stability:
  max_grad_norm: 1.0
  detect_anomaly: true
`,
        resolvesObjectiveId: 'h100-patch-cfg',
        effectLog:
          '[PATCH fix-grad-stability] /etc/train/h100_config.yaml atualizado: bf16 + cosine_with_warmup(2000) + max_grad_norm=1.0 + lr=6.0e-4. Workers reiniciados nas 4× H100!',
        updatedGpuMemUsedMiB: 61200,
        updatedGpuUtilPct: 96,
      },
    },
    scripts: {
      '/home/ml/train_step.py': {
        requiresPatchId: 'fix-grad-stability',
        resolvesObjectiveId: 'h100-validate',
        beforeFix: `[FSDP 4×H100] Carregando /etc/train/h100_config.yaml (precision=fp16, warmup=0, max_grad_norm=None)
[step 0001] loss=10.84 | grad_norm=42.10 | lr=3.00e-03
[step 0005] loss=34.19 | grad_norm=1820. | lr=3.00e-03
[step 0007] loss=NaN   | grad_norm=inf   | FATAL: Explosão de gradientes reproduzida!
>>> FALHA: Aplique \`patch fix-grad-stability\` antes de retomar o pré-treino.`,
        afterFix: `[FSDP 4×H100] Carregando /etc/train/h100_config.yaml (precision=bf16, warmup=2000, max_grad_norm=1.0)
[step 0001] loss=10.82 | grad_norm=1.00 (clipped from 3.41) | lr=3.00e-07 | 214,800 tok/s
[step 0025] loss=6.94  | grad_norm=0.87                     | lr=7.50e-06 | 218,120 tok/s
[step 0050] loss=5.41  | grad_norm=0.72                     | lr=1.50e-05 | 219,450 tok/s
[PASS] 50/50 passos concluídos sem NaN/Inf · MFU = 54.2% nas 4× H100!
>>> PRÉ-TREINO ESTABILIZADO COM SUCESSO!`,
      },
      '/home/ml/check_grads.py': {
        requiresPatchId: 'fix-grad-stability',
        beforeFix: `Layer 00..23 grad L2 norm: MAX=9421.4 (UNCLIPPED · OVERFLOW RISK)`,
        afterFix: `Layer 00..23 grad L2 norm: MAX=0.98 (CLIPPED <= 1.0 · SAUDÁVEL)`,
      },
    },
    inspectTriggers: [
      {
        pattern: 'nvidia-smi',
        resolvesObjectiveId: 'h100-check-smi',
        feedback:
          'Confirmado via nvidia-smi: as 4× H100 estão travadas a 0% de utilização segurando 68 GB de VRAM cada após o crash.',
      },
      {
        pattern: 'train_run.log',
        resolvesObjectiveId: 'h100-read-log',
        feedback:
          'Causa raiz identificada no log: lr=3e-3 sem warmup, ausência de gradient clipping e overflow de range dinâmico em FP16.',
      },
    ],
    suggestedCommands: [
      'nvidia-smi',
      'cat /var/log/train_run.log',
      'cat /etc/train/h100_config.yaml',
      'patch fix-grad-stability',
      'python3 /home/ml/train_step.py',
    ],
  },

  // =========================================================================
  // VM 3 — Semanas 7–8: Servidor vLLM 2× A100 (KV Cache OOM & Máscara Causal)
  // =========================================================================
  {
    id: 'vm-llm-serve',
    hostname: 'llm-serve-vllm',
    ip: '10.42.7.80',
    os: 'Ubuntu 22.04.5 LTS (CUDA 12.4 · vLLM 0.7 · FlashAttention-2)',
    gpuSummary: '2× NVIDIA A100 80GB PCIe',
    role: 'Servidor de inferência de LLM com vLLM',
    weekRange: 'Semanas 7–8',
    difficulty: 'Avançado',
    xp: 300,
    briefing:
      'Um modelo de 70 bilhões de parâmetros rodando em duas A100 está caindo com CUDA OutOfMemoryError sob tráfego real. A causa está na reserva contígua do KV Cache em FP16 somada ao limite max_num_seqs=512. O teste de qualidade também acusou vazamento causal (causal_mask: false). Verifique a memória e a configuração, ative KV Cache em FP8, PagedAttention e máscara causal, e valide latência e vazão.',
    objectives: [
      {
        id: 'vllm-check-smi',
        description: 'Confirmar a lotação de VRAM (99,4%) nas duas A100 com nvidia-smi',
        hint: 'Rode nvidia-smi para conferir quanta memória está ocupada em cada GPU.',
      },
      {
        id: 'vllm-inspect-cfg',
        description: 'Revisar /etc/vllm/serve.yaml para achar o KV Cache em FP16, max_num_seqs e causal_mask',
        hint: 'Use cat /etc/vllm/serve.yaml e, se quiser ver os erros, cat /var/log/vllm_server.log.',
      },
      {
        id: 'vllm-patch-kv',
        description: 'Ativar KV Cache em FP8, PagedAttention e causal_mask=true na configuração do servidor',
        hint: 'Aplique patch fix-vllm-kv para atualizar /etc/vllm/serve.yaml.',
      },
      {
        id: 'vllm-bench',
        description: 'Rodar python3 /home/ml/bench_vllm.py e conferir TTFT abaixo de 120 ms, zero OOM e máscara causal ativa',
        hint: 'Depois do patch, execute python3 /home/ml/bench_vllm.py.',
      },
    ],
    initialFiles: {
      '/home/ml/README.md': `# llm-serve-vllm · Otimização de KV Cache & Inferência

Hardware: 2× NVIDIA A100 80GB PCIe (Tensor Parallel = 2)
Modelo: axion-70b-int4 (pesos ~38 GB totais = ~19 GB/GPU)

## Problema
Com \`kv_cache_dtype: fp16\`, \`enable_paged_attention: false\` e \`max_num_seqs: 512\`,
a pré-alocação contígua do KV Cache estoura os 80 GB da A100!
`,
      '/var/log/vllm_server.log': `[2026-03-14 14:22:10] INFO  engine: loaded weights (19.4 GiB/GPU across TP=2)
[2026-03-14 14:22:12] WARN  attention: causal_mask=false detectado no perfil de benchmark (PERIGO: vazamento de tokens futuros!)
[2026-03-14 14:22:18] ERROR kv_alloc: tentando reservar 64.2 GiB/GPU para KV Cache contíguo (FP16, max_num_seqs=512, max_model_len=32768)
[2026-03-14 14:22:18] ERROR runtime: torch.cuda.OutOfMemoryError: CUDA out of memory. Tried to allocate 2.40 GiB (GPU 0; 79.99 GiB total, 79.50 GiB already allocated)
[2026-03-14 14:22:19] CRIT  http_api: retornando HTTP 503 Service Unavailable (TTFT=timeout)
`,
      '/etc/vllm/serve.yaml': `model: axion-70b-awq-int4
tensor_parallel_size: 2
max_model_len: 32768
max_num_seqs: 512
kv_cache:
  dtype: fp16
  enable_paged_attention: false
  block_size: 0
  gpu_memory_utilization: 0.99
attention:
  backend: flash_attn_2
  causal_mask: false
`,
      '/home/ml/bench_vllm.py': `"""Benchmark de inferência vLLM: verifica OOM, causal_mask, TTFT p95 e throughput."""
print("Executando carga sintética de 64 requisições concorrentes (prompt=2048, out=256)...")
`,
      '/home/ml/kv_calc.py': `"""Calcula footprint teórico do KV Cache por token (GQA 8 KV heads, 80 camadas, d_head=128)."""
# 2 (K+V) * 80 layers * 8 kv_heads * 128 dim * bytes_per_elem
print("FP16: 320 KB/token | FP8: 160 KB/token (economia de 50% de VRAM no KV Cache!)")
`,
    },
    gpus: [
      {
        index: 0,
        name: 'NVIDIA A100-PCIE-80GB',
        memoryTotalMiB: 81920,
        memoryUsedMiB: 81410,
        utilizationPct: 18,
        tempC: 74,
        processes: ['vllm.entrypoints.api_server (OOM thrashing · 81410 MiB)'],
      },
      {
        index: 1,
        name: 'NVIDIA A100-PCIE-80GB',
        memoryTotalMiB: 81920,
        memoryUsedMiB: 81388,
        utilizationPct: 16,
        tempC: 72,
        processes: ['vllm.worker tp1 (OOM thrashing · 81388 MiB)'],
      },
    ],
    patches: {
      'fix-vllm-kv': {
        id: 'fix-vllm-kv',
        targetFile: '/etc/vllm/serve.yaml',
        description: 'Ativa KV Cache FP8, PagedAttention (block_size=16), max_num_seqs=128 e causal_mask=true',
        newContent: `model: axion-70b-awq-int4
tensor_parallel_size: 2
max_model_len: 32768
max_num_seqs: 128
kv_cache:
  dtype: fp8
  enable_paged_attention: true
  block_size: 16
  gpu_memory_utilization: 0.88
attention:
  backend: flash_attn_2
  causal_mask: true
`,
        resolvesObjectiveId: 'vllm-patch-kv',
        effectLog:
          '[PATCH fix-vllm-kv] /etc/vllm/serve.yaml recarregado: KV Cache FP8 (-50% VRAM) + PagedAttention (fragmentação < 4%) + causal_mask=true. VRAM estabilizada em 46.2 GiB/GPU!',
        updatedGpuMemUsedMiB: 46200,
        updatedGpuUtilPct: 89,
      },
    },
    scripts: {
      '/home/ml/bench_vllm.py': {
        requiresPatchId: 'fix-vllm-kv',
        resolvesObjectiveId: 'vllm-bench',
        beforeFix: `=== Benchmark vLLM (64 reqs concorrentes) ===
[FAIL] Causal Mask Sanity Check: atenção vazou peso 0.142 no triângulo superior (causal_mask=false!)
[FAIL] Memory Stress: torch.cuda.OutOfMemoryError na requisição #19 (81,410 / 81,920 MiB)
[FAIL] TTFT p95: TIMEOUT | Throughput: 142 tok/s (thrashing)
>>> Aplique \`patch fix-vllm-kv\` para corrigir o KV Cache e a máscara causal.`,
        afterFix: `=== Benchmark vLLM (64 reqs concorrentes · TP=2 A100) ===
[PASS] Causal Mask Sanity Check: soma no triângulo superior = 0.000000 (100% autoregressivo)
[PASS] VRAM Peak: 46,200 / 81,920 MiB por GPU (headroom de 35.7 GiB · 0 OOM!)
[PASS] KV Cache Hit / Fragmentação: FP8 PagedAttention block_size=16 (desperdício 2.1%)
[PASS] TTFT p95: 84 ms (meta < 120 ms) | Throughput agregado: 2,340 tok/s (meta > 1,800 tok/s)
>>> SERVIDOR vLLM APROVADO PARA PRODUÇÃO!`,
      },
      '/home/ml/kv_calc.py': {
        beforeFix: `KV Cache (80 camadas, GQA 8 heads, d=128):
  FP16 (atual): 320 KB/token -> 32k ctx × 512 seqs exige ~5.2 TB sem paginação!
  FP8 + PagedAttention: 160 KB/token alocados sob demanda por blocos de 16 tokens.`,
        afterFix: `KV Cache (80 camadas, GQA 8 heads, d=128):
  Config ativa: FP8 (160 KB/token) + PagedAttention (blocos de 16 tokens) + max_num_seqs=128.
  Capacidade simultânea dentro do orçamento de VRAM das 2× A100: APROVADA.`,
      },
    },
    inspectTriggers: [
      {
        pattern: 'nvidia-smi',
        resolvesObjectiveId: 'vllm-check-smi',
        feedback: 'VRAM crítica detectada nas 2× A100: 81.4 GiB / 81.9 GiB alocados com utilização baixa (thrashing de OOM).',
      },
      {
        pattern: 'serve.yaml',
        resolvesObjectiveId: 'vllm-inspect-cfg',
        feedback:
          'Gargalos localizados em /etc/vllm/serve.yaml: kv_cache FP16 sem PagedAttention, max_num_seqs=512 e causal_mask=false.',
      },
    ],
    suggestedCommands: [
      'nvidia-smi',
      'cat /var/log/vllm_server.log',
      'cat /etc/vllm/serve.yaml',
      'patch fix-vllm-kv',
      'python3 /home/ml/bench_vllm.py',
    ],
  },

  // =========================================================================
  // VM 4 — Semana 10: Nó DiT / Flow Matching (CFG Overshoot & Euler Steps)
  // =========================================================================
  {
    id: 'vm-diff-gen',
    hostname: 'diff-dit-node',
    ip: '10.42.10.15',
    os: 'Ubuntu 24.04.1 LTS (CUDA 12.6 · Diffusers 0.32)',
    gpuSummary: '1× NVIDIA H100 80GB PCIe',
    role: 'Nó de geração de imagens por difusão',
    weekRange: 'Semana 10',
    difficulty: 'Avançado',
    xp: 300,
    briefing:
      'Depois de uma mudança recente, o gerador de imagens (DiT com Rectified Flow) passou a devolver figuras estouradas, saturadas e sem nitidez, com FID em 68,4. Leia /var/log/diffusion.log e /etc/dit/pipeline.yaml, ajuste o cfg_scale alto demais e a quantidade de passos de Euler, e rode a avaliação para checar FID e CLIP Score.',
    objectives: [
      {
        id: 'dit-read-log',
        description: 'Checar a taxa de pixels saturados e o FID elevado em /var/log/diffusion.log',
        hint: 'Rode cat /var/log/diffusion.log.',
      },
      {
        id: 'dit-read-cfg',
        description: 'Conferir cfg_scale e num_inference_steps em /etc/dit/pipeline.yaml',
        hint: 'Rode cat /etc/dit/pipeline.yaml.',
      },
      {
        id: 'dit-patch-cfg',
        description: 'Ajustar CFG para 4.5, passos de Euler para 28 e timestep_shift para 3.0 com patch fix-dit-schedule',
        hint: 'Execute patch fix-dit-schedule para corrigir a configuração do amostrador.',
      },
      {
        id: 'dit-eval',
        description: 'Rodar python3 /home/ml/eval_dit.py para confirmar FID abaixo de 12,0 e CLIP Score acima de 0,31',
        hint: 'Depois do patch, execute python3 /home/ml/eval_dit.py.',
      },
    ],
    initialFiles: {
      '/home/ml/README.md': `# diff-dit-node · Diagnóstico DiT & Flow Matching

Modelo: Axion-DiT-XL/2 (Rectified Flow, latente 16 canais, resolução 1024×1024)

## Alerta de Qualidade
- FID subiu de 9.2 para 68.4 após mudança de deploy.
- 41,8% dos pixels estão estourando clip [0, 255] ("deep-fried CFG").
`,
      '/var/log/diffusion.log': `[2026-03-14 16:04:11] INFO  sampler: scheduler=euler_uniform | steps=3 | dt=0.3333 | cfg_scale=28.0
[2026-03-14 16:04:12] WARN  cfg_monitor: ||v_cfg||_2 = 148.6 (overshoot severo! limiar saudável < 12.0)
[2026-03-14 16:04:13] WARN  vae_decode: pixel saturation ratio = 41.8% (imagem frita / cores clippadas!)
[2026-03-14 16:04:14] ERROR eval: FID-5k = 68.4 (FAIL > 15.0) | CLIP Score = 0.194 (FAIL < 0.30)
[2026-03-14 16:04:14] HINT  causa: cfg_scale=28.0 extrapola além da variedade de dados e 3 passos Euler uniformes geram erro de discretização gigante.
`,
      '/etc/dit/pipeline.yaml': `architecture: dit_xl_2_rectified_flow
resolution: 1024
sampler:
  scheduler: euler_uniform
  num_inference_steps: 3
  timestep_shift: 1.0
guidance:
  cfg_scale: 28.0
  cfg_rescale: 0.0
vae:
  dtype: bf16
`,
      '/home/ml/eval_dit.py': `"""Avalia 256 amostras geradas pelo DiT medindo FID, CLIP Score e taxa de saturação."""
print("Avaliando qualidade generativa com /etc/dit/pipeline.yaml...")
`,
      '/home/ml/sample_prompts.txt': `1. Um astrônomo observando uma nebulosa turquesa em observatório alpino, foto 35mm
2. Maquete arquitetônica minimalista de museu em concreto e vidro, luz da manhã
3. Close-up editorial de relógio mecânico com engrenagens expostas em aço escovado
`,
    },
    gpus: [
      {
        index: 0,
        name: 'NVIDIA H100 80GB PCIe',
        memoryTotalMiB: 81559,
        memoryUsedMiB: 34800,
        utilizationPct: 31,
        tempC: 54,
        processes: ['python3 dit_worker.py (34800 MiB)'],
      },
    ],
    patches: {
      'fix-dit-schedule': {
        id: 'fix-dit-schedule',
        targetFile: '/etc/dit/pipeline.yaml',
        description: 'Recalibra cfg_scale para 4.5, eleva passos para 28 e ativa flow_match_euler_shifted (shift=3.0)',
        newContent: `architecture: dit_xl_2_rectified_flow
resolution: 1024
sampler:
  scheduler: flow_match_euler_shifted
  num_inference_steps: 28
  timestep_shift: 3.0
guidance:
  cfg_scale: 4.5
  cfg_rescale: 0.7
vae:
  dtype: bf16
`,
        resolvesObjectiveId: 'dit-patch-cfg',
        effectLog:
          '[PATCH fix-dit-schedule] /etc/dit/pipeline.yaml atualizado: cfg_scale=4.5, steps=28, flow_match_euler_shifted (shift=3.0 para alta resolução 1024px) e cfg_rescale=0.7.',
        updatedGpuMemUsedMiB: 36400,
        updatedGpuUtilPct: 88,
      },
    },
    scripts: {
      '/home/ml/eval_dit.py': {
        requiresPatchId: 'fix-dit-schedule',
        resolvesObjectiveId: 'dit-eval',
        beforeFix: `=== Avaliação DiT / Flow Matching (256 imagens 1024×1024) ===
Config: scheduler=euler_uniform | steps=3 | cfg_scale=28.0
[FAIL] Saturação de pixels clippados: 41.8% (meta < 2.0%)
[FAIL] FID-5k: 68.4 (meta < 12.0)
[FAIL] CLIP Score: 0.194 (meta > 0.31)
>>> REPROVADO: corrija CFG e o schedule Euler com \`patch fix-dit-schedule\`.`,
        afterFix: `=== Avaliação DiT / Flow Matching (256 imagens 1024×1024) ===
Config: scheduler=flow_match_euler_shifted (shift=3.0) | steps=28 | cfg_scale=4.5
[PASS] Norma média da velocidade ||v_cfg||_2: 4.12 (trajetória suave!)
[PASS] Saturação de pixels clippados: 0.6% (meta < 2.0%)
[PASS] FID-5k: 8.9 (meta < 12.0)
[PASS] CLIP Score: 0.334 (meta > 0.31) | Latência: 1.42 s/imagem na H100
>>> PIPELINE VISUAL DiT VALIDADO!`,
      },
    },
    inspectTriggers: [
      {
        pattern: 'diffusion.log',
        resolvesObjectiveId: 'dit-read-log',
        feedback:
          'Log analisado: cfg_scale=28.0 causou overshoot severo na velocidade (41.8% de pixels clippados) e apenas 3 passos Euler destruíram o FID.',
      },
      {
        pattern: 'pipeline.yaml',
        resolvesObjectiveId: 'dit-read-cfg',
        feedback:
          'Confirmado em /etc/dit/pipeline.yaml: cfg_scale=28.0, num_inference_steps=3 e timestep_shift=1.0 sem ajuste para 1024px.',
      },
    ],
    suggestedCommands: [
      'cat /var/log/diffusion.log',
      'cat /etc/dit/pipeline.yaml',
      'python3 /home/ml/eval_dit.py',
      'patch fix-dit-schedule',
      'python3 /home/ml/eval_dit.py',
    ],
  },

  // =========================================================================
  // VM 5 — Semana 11: Estação de Áudio Whisper + DSP (44.1kHz & Mel-40)
  // =========================================================================
  {
    id: 'vm-audio-dsp',
    hostname: 'audio-dsp-lab',
    ip: '10.42.11.48',
    os: 'Ubuntu 24.04.1 LTS (CUDA 12.4 · FFmpeg 7.0 · Whisper-v3)',
    gpuSummary: '1× NVIDIA L40S 48GB',
    role: 'Estação de transcrição e áudio com Whisper',
    weekRange: 'Semana 11',
    difficulty: 'Fronteira',
    xp: 320,
    briefing:
      'A taxa de erro de palavras (WER) do serviço de transcrição com Whisper saltou para 74,2%, produzindo frases sem sentido e repetições. O áudio chega em 44,1 kHz estéreo e está entrando direto no modelo sem conversão para 16 kHz mono, além de usar n_mels=40 em vez de 80. Analise os logs e /home/ml/audio_pipe.py, aplique a correção e derrube o WER para menos de 5%.',
    objectives: [
      {
        id: 'audio-read-log',
        description: 'Ver o WER de 74,2% e o descompasso de taxa de amostragem em /var/log/whisper_eval.log',
        hint: 'Rode cat /var/log/whisper_eval.log.',
      },
      {
        id: 'audio-read-pipe',
        description: 'Conferir os parâmetros errados de processamento de áudio em /home/ml/audio_pipe.py',
        hint: 'Rode cat /home/ml/audio_pipe.py e compare os valores com /etc/audio/codec.yaml.',
      },
      {
        id: 'audio-patch-dsp',
        description: 'Corrigir a conversão para 16 kHz mono e 80 bandas Mel usando patch fix-whisper-dsp',
        hint: 'Execute patch fix-whisper-dsp para atualizar /home/ml/audio_pipe.py.',
      },
      {
        id: 'audio-eval',
        description: 'Rodar python3 /home/ml/eval_whisper.py e confirmar WER abaixo de 5,0%',
        hint: 'Depois do patch, execute python3 /home/ml/eval_whisper.py.',
      },
    ],
    initialFiles: {
      '/home/ml/README.md': `# audio-dsp-lab · Pipeline Whisper ASR & Codec Neural

GPU: 1× NVIDIA L40S 48GB
Meta de SLA: WER < 5.0% em PT-BR/EN e Real-Time Factor (RTF) < 0.15

## Sintoma
Após migração para gravações de estúdio (WAV 44.1 kHz stereo), o WER saltou de 3.8% para 74.2%!
`,
      '/var/log/whisper_eval.log': `[2026-03-14 18:10:01] INFO  ingest: stream WAV 44100 Hz · 2 canais (stereo) · PCM16
[2026-03-14 18:10:02] WARN  dsp_frontend: áudio 44100 Hz alimentado diretamente em encoder treinado a 16000 Hz (fala distorcida em 2.75x slow-motion!)
[2026-03-14 18:10:02] WARN  mel_bank: n_mels=40 incompatível com Whisper (esperado 80); aplicando zero-padding improvisado nos 40 canais superiores!
[2026-03-14 18:10:05] INFO  sample_ref: "A arquitetura Transformer usa atenção escalada"
[2026-03-14 18:10:05] INFO  sample_hyp: "uh... a arca... música... [alucinação repetitiva]"
[2026-03-14 18:10:08] ERROR eval_summary: WER = 74.2% (FAIL; meta < 5.0%) | CER = 58.9%
`,
      '/etc/audio/codec.yaml': `whisper_frontend_spec:
  sample_rate_hz: 16000
  channels: 1 # mono
  n_fft: 400  # janela de 25 ms a 16 kHz
  hop_length: 160 # passo de 10 ms (100 frames/s)
  n_mels: 80
  fmin_hz: 0.0
  fmax_hz: 8000.0 # Nyquist = sr / 2
`,
      '/home/ml/audio_pipe.py': `"""Front-end DSP para extração de Log-Mel Spectrogram do Whisper."""

TARGET_SR = 44100      # BUG: Whisper exige 16000 Hz!
CONVERT_MONO = False   # BUG: estéreo sem downmix corrompe canais
N_FFT = 1024
HOP_LENGTH = 512
N_MELS = 40            # BUG: Whisper espera 80 bandas Mel (0..8000 Hz)

def extract_features(waveform, orig_sr):
    # Sem resample e com banco Mel reduzido
    return {"sr": orig_sr, "mono": CONVERT_MONO, "n_mels": N_MELS}
`,
      '/home/ml/eval_whisper.py': `"""Roda avaliação de WER em 200 amostras PT-BR/EN usando /home/ml/audio_pipe.py."""
from audio_pipe import TARGET_SR, CONVERT_MONO, N_MELS
print(f"Avaliando Whisper com SR={TARGET_SR} Hz, mono={CONVERT_MONO}, n_mels={N_MELS}...")
`,
    },
    gpus: [
      {
        index: 0,
        name: 'NVIDIA L40S 48GB',
        memoryTotalMiB: 46068,
        memoryUsedMiB: 14200,
        utilizationPct: 24,
        tempC: 51,
        processes: ['python3 whisper_server.py (14200 MiB)'],
      },
    ],
    patches: {
      'fix-whisper-dsp': {
        id: 'fix-whisper-dsp',
        targetFile: '/home/ml/audio_pipe.py',
        description: 'Aplica downmix mono, resample polyphase para 16 kHz, STFT 25ms/10ms (n_fft=400, hop=160) e n_mels=80',
        newContent: `"""Front-end DSP para extração de Log-Mel Spectrogram do Whisper (especificação oficial)."""

TARGET_SR = 16000      # FIX: resample com filtro anti-aliasing para 16 kHz
CONVERT_MONO = True    # FIX: média dos canais L/R -> mono
N_FFT = 400            # 25 ms a 16 kHz
HOP_LENGTH = 160       # 10 ms (100 frames/s)
N_MELS = 80            # FIX: 80 bandas Mel (0..8000 Hz Nyquist)

def extract_features(waveform, orig_sr):
    # Downmix mono + polyphase resample orig_sr -> 16000 Hz + Log-Mel 80
    return {"sr": TARGET_SR, "mono": CONVERT_MONO, "n_fft": N_FFT, "hop": HOP_LENGTH, "n_mels": N_MELS}
`,
        resolvesObjectiveId: 'audio-patch-dsp',
        effectLog:
          '[PATCH fix-whisper-dsp] /home/ml/audio_pipe.py atualizado: downmix mono + resample 44.1kHz→16kHz + Log-Mel 80 (25ms/10ms).',
        updatedGpuMemUsedMiB: 15100,
        updatedGpuUtilPct: 68,
      },
    },
    scripts: {
      '/home/ml/eval_whisper.py': {
        requiresPatchId: 'fix-whisper-dsp',
        resolvesObjectiveId: 'audio-eval',
        beforeFix: `=== Avaliação Whisper ASR (200 áudios 44.1 kHz stereo) ===
Front-end atual: TARGET_SR=44100 | mono=False | n_mels=40
[FAIL] Alinhamento espectral: mismatch 2.75x na taxa de amostragem + 40 bins zerados
[FAIL] WER = 74.2% (meta < 5.0%) | CER = 58.9%
>>> REPROVADO: corrija o DSP em /home/ml/audio_pipe.py com \`patch fix-whisper-dsp\`.`,
        afterFix: `=== Avaliação Whisper ASR (200 áudios 44.1 kHz stereo -> 16 kHz mono) ===
Front-end ativo: TARGET_SR=16000 | mono=True | n_fft=400 | hop=160 | n_mels=80
[PASS] Exemplo: "A arquitetura Transformer usa atenção escalada" -> MATCH EXATO!
[PASS] WER = 3.4% (meta < 5.0%) | CER = 1.2%
[PASS] Real-Time Factor (RTF) = 0.048 na L40S (20.8× mais rápido que tempo real!)
>>> PIPELINE DE ÁUDIO ASR VALIDADO!`,
      },
    },
    inspectTriggers: [
      {
        pattern: 'whisper_eval.log',
        resolvesObjectiveId: 'audio-read-log',
        feedback:
          'Diagnóstico confirmado: áudio 44.1 kHz sem resample desacelera o espectro em 2.75× e n_mels=40 deixa metade dos canais zerados.',
      },
      {
        pattern: 'audio_pipe.py',
        resolvesObjectiveId: 'audio-read-pipe',
        feedback:
          'Confirmado em /home/ml/audio_pipe.py: TARGET_SR=44100, CONVERT_MONO=False e N_MELS=40 violam a especificação em /etc/audio/codec.yaml.',
      },
    ],
    suggestedCommands: [
      'cat /var/log/whisper_eval.log',
      'cat /home/ml/audio_pipe.py',
      'cat /etc/audio/codec.yaml',
      'patch fix-whisper-dsp',
      'python3 /home/ml/eval_whisper.py',
    ],
  },

  // =========================================================================
  // VM 6 — Semanas 9 & 12: GRPO Reward Hacking & Agente RAG/MCP em Loop
  // =========================================================================
  {
    id: 'vm-agent-ops',
    hostname: 'agent-eval-box',
    ip: '10.42.12.90',
    os: 'Ubuntu 24.04.1 LTS (CUDA 12.6 · vLLM + MCP Eval Harness)',
    gpuSummary: '2× NVIDIA H100 80GB NVLink',
    role: 'Servidor de pós-treino e avaliação de agentes',
    weekRange: 'Semanas 9 & 12',
    difficulty: 'Fronteira',
    xp: 350,
    briefing:
      'Duas falhas travaram a entrega do modelo de raciocínio e do agente MCP. Primeiro, o treino GRPO caiu em reward hacking porque kl_beta=0.0 deixou a política se afastar demais da referência. Segundo, o agente entrou em repetição sem fim, ocupando 99% de uma das H100 por falta de max_steps, e devolveu documentos antigos por não usar busca híbrida com RRF. Corrija as duas configurações e rode pytest.',
    objectives: [
      {
        id: 'agent-read-log',
        description: 'Checar o reward hacking no GRPO e o laço sem fim do agente em /var/log/agent_grpo.log',
        hint: 'Rode cat /var/log/agent_grpo.log.',
      },
      {
        id: 'agent-fix-grpo',
        description: 'Ativar a penalidade KL (kl_beta: 0.04) em /etc/grpo/train.yaml para conter o reward hacking',
        hint: 'Abra /etc/grpo/train.yaml e aplique patch fix-grpo-kl.',
      },
      {
        id: 'agent-fix-guardrails',
        description: 'Definir max_steps=6, tool_timeout_sec=15 e hybrid_rrf_rerank=true em /home/ml/agent_config.yaml',
        hint: 'Veja /home/ml/agent_config.yaml e aplique patch fix-agent-guardrails.',
      },
      {
        id: 'agent-pytest',
        description: 'Rodar pytest para aprovar os testes de alinhamento GRPO, busca híbrida e limites do agente',
        hint: 'Depois de aplicar os dois patches, execute pytest.',
      },
    ],
    initialFiles: {
      '/home/ml/README.md': `# agent-eval-box · Pós-Treino GRPO & Agentes RAG/MCP

## Alertas ativos
1. GRPO: kl_divergence disparou para 42.8 com kl_beta=0.0 -> política colapsou em texto repetitivo que burla o verificador.
2. Agente MCP: sessão #8821 executou 94 chamadas de tool sem parar (max_steps=null) e retornou política fiscal de 2022 por falta de reranking híbrido RRF.

## Validação final
Execute \`pytest\` após aplicar \`patch fix-grpo-kl\` e \`patch fix-agent-guardrails\`.
`,
      '/var/log/agent_grpo.log': `[2026-03-14 20:41:02] WARN  grpo_trainer: step=320 | reward=0.98 | kl_div=42.84 (CRÍTICO!) | kl_beta=0.0
[2026-03-14 20:41:02] ERROR grpo_audit: REWARD HACKING detectado! Saída contém 18 repetições de "Portanto a resposta correta é" sem raciocínio válido.
[2026-03-14 20:42:10] ERROR mcp_agent: session #8821 atingiu 94 chamadas consecutivas de search_docs (max_steps=None -> LOOP INFINITO!)
[2026-03-14 20:42:11] WARN  rag_eval: doc obsoleto "politica_2022.md" ranqueado #1 (hybrid_rrf_rerank=false; busca densa isolada ignorou filtro lexical "2026")
[2026-03-14 20:42:12] CRIT  release_gate: BLOQUEADO (3 falhas na suíte pytest)
`,
      '/etc/grpo/train.yaml': `algorithm: grpo
model: axion-reasoner-8b
group_size: 8
clip_eps: 0.2
kl_beta: 0.0
max_completion_tokens: 4096
verifier: math_and_code_sandbox
`,
      '/home/ml/agent_config.yaml': `agent_name: axion-mcp-ops
max_steps: null
tool_timeout_sec: null
retrieval:
  dense_top_k: 20
  bm25_top_k: 20
  hybrid_rrf_rerank: false
  rrf_k: 60
`,
      '/home/ml/eval_grpo.py': `"""Verifica equilíbrio Reward vs KL Divergence no pós-treinamento GRPO."""
print("Checando /etc/grpo/train.yaml...")
`,
      '/home/ml/tests/test_agent_suite.py': `"""Suíte pytest de release: GRPO KL guardrail + Agent Loop Cap + Hybrid RRF RAG."""
def test_grpo_kl_regularization(): ...
def test_agent_max_steps_guardrail(): ...
def test_rag_hybrid_rrf_freshness(): ...
def test_mcp_tool_timeout_resilience(): ...
`,
    },
    gpus: [
      {
        index: 0,
        name: 'NVIDIA H100 80GB HBM3',
        memoryTotalMiB: 81559,
        memoryUsedMiB: 58900,
        utilizationPct: 99,
        tempC: 81,
        processes: ['vllm_agent_loop (RUNAWAY · 58900 MiB)'],
      },
      {
        index: 1,
        name: 'NVIDIA H100 80GB HBM3',
        memoryTotalMiB: 81559,
        memoryUsedMiB: 57400,
        utilizationPct: 99,
        tempC: 80,
        processes: ['grpo_trainer (kl_div=42.8 · 57400 MiB)'],
      },
    ],
    patches: {
      'fix-grpo-kl': {
        id: 'fix-grpo-kl',
        targetFile: '/etc/grpo/train.yaml',
        description: 'Ativa regularização KL (kl_beta: 0.04) para ancorar a política à referência e eliminar Reward Hacking',
        newContent: `algorithm: grpo
model: axion-reasoner-8b
group_size: 8
clip_eps: 0.2
kl_beta: 0.04
max_completion_tokens: 4096
verifier: math_and_code_sandbox
`,
        resolvesObjectiveId: 'agent-fix-grpo',
        effectLog:
          '[PATCH fix-grpo-kl] /etc/grpo/train.yaml atualizado: kl_beta=0.04 ativado. Divergência KL caiu de 42.84 para 0.19 e raciocínio voltou a ser coerente!',
        updatedGpuMemUsedMiB: 54100,
        updatedGpuUtilPct: 74,
      },
      'fix-agent-guardrails': {
        id: 'fix-agent-guardrails',
        targetFile: '/home/ml/agent_config.yaml',
        description: 'Define max_steps=6, tool_timeout_sec=15 e ativa hybrid_rrf_rerank=true no pipeline RAG/MCP',
        newContent: `agent_name: axion-mcp-ops
max_steps: 6
tool_timeout_sec: 15
retrieval:
  dense_top_k: 20
  bm25_top_k: 20
  hybrid_rrf_rerank: true
  rrf_k: 60
`,
        resolvesObjectiveId: 'agent-fix-guardrails',
        effectLog:
          '[PATCH fix-agent-guardrails] /home/ml/agent_config.yaml atualizado: loop infinito encerrado (max_steps=6, timeout=15s) e busca híbrida RRF (k=60) ativada!',
        updatedGpuMemUsedMiB: 42800,
        updatedGpuUtilPct: 48,
      },
    },
    scripts: {
      '/home/ml/eval_grpo.py': {
        requiresPatchId: 'fix-grpo-kl',
        beforeFix: `[GRPO Eval] kl_beta=0.0 | kl_div=42.84 | reward_hacking=TRUE | FAIL!`,
        afterFix: `[GRPO Eval] kl_beta=0.04 | kl_div=0.19 | verifier_pass@1=78.4% | reward_hacking=FALSE | PASS!`,
      },
      pytest: {
        requiresPatchId: 'fix-agent-guardrails',
        resolvesObjectiveId: 'agent-pytest',
        beforeFix: `============================= test session starts ==============================
collected 4 items

tests/test_agent_suite.py::test_grpo_kl_regularization FAILED   [ 25%]
  AssertionError: kl_beta=0.0 permite divergência KL=42.84 (Reward Hacking!)
tests/test_agent_suite.py::test_agent_max_steps_guardrail FAILED [ 50%]
  AssertionError: max_steps é None — agente rodou 94 passos sem interrupção!
tests/test_agent_suite.py::test_rag_hybrid_rrf_freshness FAILED  [ 75%]
  AssertionError: hybrid_rrf_rerank=False retornou 'politica_2022.md' em #1
tests/test_agent_suite.py::test_mcp_tool_timeout_resilience FAILED [100%]
  AssertionError: tool_timeout_sec não configurado

=========================== 4 failed in 1.18s ==================================`,
        afterFix: `============================= test session starts ==============================
collected 4 items

tests/test_agent_suite.py::test_grpo_kl_regularization PASSED    [ 25%]
  (kl_beta=0.04 · KL=0.19 · zero reward hacking)
tests/test_agent_suite.py::test_agent_max_steps_guardrail PASSED [ 50%]
  (max_steps=6 interrompeu loop adversário com status='max_steps_exceeded')
tests/test_agent_suite.py::test_rag_hybrid_rrf_freshness PASSED  [ 75%]
  (RRF k=60 promoveu 'politica_2026_v3.md' para #1 · Recall@3 = 96.5%)
tests/test_agent_suite.py::test_mcp_tool_timeout_resilience PASSED [100%]
  (timeout=15s isolado sem derrubar o loop do agente)

=========================== 4 passed in 0.84s ==================================
>>> RELEASE GATE APROVADO: GRPO + AGENTE MCP PRONTOS PARA DEPLOY!`,
      },
    },
    inspectTriggers: [
      {
        pattern: 'agent_grpo.log',
        resolvesObjectiveId: 'agent-read-log',
        feedback:
          'Diagnóstico completo: kl_beta=0.0 causou Reward Hacking no GRPO, max_steps=None gerou loop infinito e hybrid_rrf_rerank=false degradou o RAG.',
      },
    ],
    suggestedCommands: [
      'cat /var/log/agent_grpo.log',
      'cat /etc/grpo/train.yaml',
      'cat /home/ml/agent_config.yaml',
      'patch fix-grpo-kl',
      'patch fix-agent-guardrails',
      'pytest',
    ],
  },
];
