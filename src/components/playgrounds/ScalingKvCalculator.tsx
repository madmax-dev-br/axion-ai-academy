import React, { useState } from 'react';
import { Cpu, CheckCircle2, AlertCircle, Gauge } from 'lucide-react';
import { MathFormula } from '../MathText';

interface ModelPreset {
  name: string;
  paramsB: number;
  layers: number;
  hiddenDim: number;
  kvHeads: number;
  qHeads: number;
}

const MODEL_PRESETS: ModelPreset[] = [
  { name: 'Llama-3 8B (GQA)', paramsB: 8, layers: 32, hiddenDim: 4096, kvHeads: 8, qHeads: 32 },
  { name: 'Qwen-2.5 32B (GQA)', paramsB: 32, layers: 64, hiddenDim: 5120, kvHeads: 8, qHeads: 40 },
  { name: 'Llama-3 70B (GQA)', paramsB: 70, layers: 80, hiddenDim: 8192, kvHeads: 8, qHeads: 64 },
  { name: 'Modelo 7B Clássico (MHA)', paramsB: 7, layers: 32, hiddenDim: 4096, kvHeads: 32, qHeads: 32 },
];

const GPU_PRESETS = [
  { name: 'RTX 4090 (24 GB)', vramGb: 24, bwGBs: 1008 },
  { name: 'A100 SXM (80 GB)', vramGb: 80, bwGBs: 2039 },
  { name: 'H100 SXM (80 GB)', vramGb: 80, bwGBs: 3350 },
  { name: 'B200 (192 GB)', vramGb: 192, bwGBs: 8000 },
];

export const ScalingKvCalculator: React.FC = () => {
  const [modelIdx, setModelIdx] = useState(0);
  const [gpuIdx, setGpuIdx] = useState(2);
  const [weightBytes, setWeightBytes] = useState<number>(2); // 2=FP16, 1=FP8/INT8, 0.5=INT4
  const [kvBytes, setKvBytes] = useState<number>(2);
  const [contextLen, setContextLen] = useState<number>(16384);
  const [batchSize, setBatchSize] = useState<number>(8);

  const model = MODEL_PRESETS[modelIdx];
  const gpu = GPU_PRESETS[gpuIdx];

  const headDim = model.hiddenDim / model.qHeads;
  const weightsGb = model.paramsB * weightBytes;
  // KV cache = 2 (K and V) * layers * kvHeads * headDim * contextLen * batchSize * kvBytes
  const kvCacheBytesTotal = 2 * model.layers * model.kvHeads * headDim * contextLen * batchSize * kvBytes;
  const kvCacheGb = kvCacheBytesTotal / 1e9;
  const overheadGb = 1.8 + weightsGb * 0.05;
  const totalVramGb = weightsGb + kvCacheGb + overheadGb;
  const fits = totalVramGb <= gpu.vramGb;
  const utilPct = Math.min(100, (totalVramGb / gpu.vramGb) * 100);

  // Memory-bandwidth bound decode roofline (1 token reads all active weights + KV cache)
  const bytesReadPerDecodeStepGb = weightsGb + kvCacheGb;
  const estTokensPerSecPerReq = Math.max(1, (gpu.bwGBs * 0.72) / Math.max(0.5, bytesReadPerDecodeStepGb));
  const totalThroughputTokS = estTokensPerSecPerReq * batchSize;

  // Chinchilla compute-optimal pretraining tokens (D ≈ 20 * N) and FLOPs (C ≈ 6 * N * D)
  const chinchillaTokensB = model.paramsB * 20;
  const chinchillaFlops = 6 * (model.paramsB * 1e9) * (chinchillaTokensB * 1e9);

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-bold text-primary">Calculadora de GPU, KV Cache, Quantização & Scaling Laws</h3>
        <p className="text-sm text-secondary">
          Dimensione inferência real em GPUs modernas e entenda por que GQA + Quantização FP8/INT4 salvam milhões em infraestrutura.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl bg-surface p-5 border border-subtle space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Modelo Base</label>
              <select
                value={modelIdx}
                onChange={(e) => setModelIdx(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl bg-elevated border border-subtle p-2.5 text-xs font-semibold text-primary"
              >
                {MODEL_PRESETS.map((m, idx) => (
                  <option key={m.name} value={idx}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">GPU Alvo</label>
              <select
                value={gpuIdx}
                onChange={(e) => setGpuIdx(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl bg-elevated border border-subtle p-2.5 text-xs font-semibold text-primary"
              >
                {GPU_PRESETS.map((g, idx) => (
                  <option key={g.name} value={idx}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Precisão dos Pesos</label>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {[
                  { label: 'FP16', b: 2 },
                  { label: 'FP8', b: 1 },
                  { label: 'INT4', b: 0.5 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setWeightBytes(opt.b)}
                    className={`rounded-lg py-1.5 text-xs font-mono border ${
                      weightBytes === opt.b
                        ? 'bg-indigo-600/25 border-indigo-500 text-indigo-300'
                        : 'bg-elevated border-subtle text-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Precisão KV Cache</label>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {[
                  { label: 'FP16', b: 2 },
                  { label: 'FP8', b: 1 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setKvBytes(opt.b)}
                    className={`rounded-lg py-1.5 text-xs font-mono border ${
                      kvBytes === opt.b
                        ? 'bg-cyan-600/25 border-cyan-500 text-cyan-300'
                        : 'bg-elevated border-subtle text-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-primary">Comprimento de Contexto (S)</span>
              <span className="font-mono text-cyan-400">{(contextLen / 1024).toFixed(0)}k tokens</span>
            </div>
            <input
              type="range"
              min={2048}
              max={131072}
              step={2048}
              value={contextLen}
              onChange={(e) => setContextLen(Number(e.target.value))}
              className="mt-1.5 w-full accent-cyan-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-primary">Usuários Simultâneos (Batch Size B)</span>
              <span className="font-mono text-amber-400">{batchSize} requisições</span>
            </div>
            <input
              type="range"
              min={1}
              max={64}
              step={1}
              value={batchSize}
              onChange={(e) => setBatchSize(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber-500"
            />
          </div>

          <div className="rounded-xl bg-elevated p-3 border border-subtle text-xs text-secondary">
            <strong>GQA Ratio:</strong> {model.qHeads} cabeças Query ÷ {model.kvHeads} cabeças KV ={' '}
            <span className="text-emerald-400 font-semibold">
              {model.qHeads / model.kvHeads}× menos KV Cache
            </span>{' '}
            do que Multi-Head Attention clássica!
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div
            className={`rounded-2xl p-5 border ${
              fits
                ? 'bg-emerald-500/10 border-emerald-500/35'
                : 'bg-rose-500/10 border-rose-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-primary">
                {fits ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-rose-400" />
                )}
                {fits ? `Cabe na ${gpu.name}!` : `CUDA OOM — Excede ${gpu.vramGb} GB!`}
              </div>
              <span className="font-mono text-sm font-bold text-primary">
                {totalVramGb.toFixed(1)} / {gpu.vramGb} GB
              </span>
            </div>

            {/* Stacked VRAM bar */}
            <div className="mt-3 h-4 w-full rounded-full bg-slate-900 overflow-hidden flex">
              <div
                className="bg-indigo-500 h-full transition-all"
                style={{ width: `${Math.min(100, (weightsGb / gpu.vramGb) * 100)}%` }}
                title={`Pesos: ${weightsGb.toFixed(1)} GB`}
              />
              <div
                className="bg-cyan-400 h-full transition-all"
                style={{ width: `${Math.min(100, (kvCacheGb / gpu.vramGb) * 100)}%` }}
                title={`KV Cache: ${kvCacheGb.toFixed(1)} GB`}
              />
              <div
                className="bg-amber-500 h-full transition-all"
                style={{ width: `${Math.min(100, (overheadGb / gpu.vramGb) * 100)}%` }}
                title={`Overhead: ${overheadGb.toFixed(1)} GB`}
              />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="rounded-lg bg-surface/70 p-2 border border-subtle">
                <span className="text-indigo-400">● Pesos:</span> {weightsGb.toFixed(1)} GB
              </div>
              <div className="rounded-lg bg-surface/70 p-2 border border-subtle">
                <span className="text-cyan-400">● KV Cache:</span> {kvCacheGb.toFixed(1)} GB
              </div>
              <div className="rounded-lg bg-surface/70 p-2 border border-subtle">
                <span className="text-amber-400">● Uso:</span> {utilPct.toFixed(0)}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-surface p-4 border border-subtle">
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <Gauge className="h-3.5 w-3.5 text-cyan-400" /> Velocidade Estimada (Roofline HBM)
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-cyan-400">
                {estTokensPerSecPerReq.toFixed(0)} <span className="text-xs font-normal text-secondary">tok/s / req</span>
              </div>
              <div className="text-[11px] text-muted mt-1">
                Throughput total (batch {batchSize}): <strong className="text-primary">{totalThroughputTokS.toFixed(0)} tok/s</strong>
              </div>
            </div>

            <div className="rounded-2xl bg-surface p-4 border border-subtle">
              <div className="flex items-center gap-1.5 text-xs text-muted">
                <Cpu className="h-3.5 w-3.5 text-violet-400" /> Lei de Chinchilla (Pré-Treino)
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-violet-400">
                {chinchillaTokensB.toFixed(0)}B <span className="text-xs font-normal text-secondary">tokens</span>
              </div>
              <div className="text-[11px] text-muted mt-1">
                Compute ótimo: <strong className="text-primary">{chinchillaFlops.toExponential(1)} FLOPs</strong>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-4 border border-subtle text-xs">
            <MathFormula
              latex={String.raw`\text{VRAM}_{\text{KV}} = 2 \cdot L \cdot n_{\text{kv}} \cdot d_h \cdot S \cdot B \cdot b_{\text{kv}} \qquad\Big|\qquad C \approx 6 N D`}
              display
            />
          </div>
        </div>
      </div>
    </div>
  );
};
