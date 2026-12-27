import React, { useState } from 'react';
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
  { name: 'Modelo 7B clássico (MHA)', paramsB: 7, layers: 32, hiddenDim: 4096, kvHeads: 32, qHeads: 32 },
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
  const [weightBytes, setWeightBytes] = useState<number>(2);
  const [kvBytes, setKvBytes] = useState<number>(2);
  const [contextLen, setContextLen] = useState<number>(16384);
  const [batchSize, setBatchSize] = useState<number>(8);

  const model = MODEL_PRESETS[modelIdx];
  const gpu = GPU_PRESETS[gpuIdx];

  const headDim = model.hiddenDim / model.qHeads;
  const weightsGb = model.paramsB * weightBytes;
  const kvCacheBytesTotal =
    2 * model.layers * model.kvHeads * headDim * contextLen * batchSize * kvBytes;
  const kvCacheGb = kvCacheBytesTotal / 1e9;
  const overheadGb = 1.8 + weightsGb * 0.05;
  const totalVramGb = weightsGb + kvCacheGb + overheadGb;
  const fits = totalVramGb <= gpu.vramGb;
  const utilPct = Math.min(100, (totalVramGb / gpu.vramGb) * 100);

  const bytesReadPerDecodeStepGb = weightsGb + kvCacheGb;
  const estTokensPerSecPerReq = Math.max(
    1,
    (gpu.bwGBs * 0.72) / Math.max(0.5, bytesReadPerDecodeStepGb)
  );
  const totalThroughputTokS = estTokensPerSecPerReq * batchSize;

  const chinchillaTokensB = model.paramsB * 20;
  const chinchillaFlops = 6 * (model.paramsB * 1e9) * (chinchillaTokensB * 1e9);

  return (
    <div className="pilha-bloco">
      <div className="pilha-compacta">
        <h2 className="text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
          Memória de GPU, KV Cache e escala
        </h2>
        <p className="max-w-[66ch] text-[16px] leading-[1.6] text-[var(--grafite)]">
          Estime quanta VRAM um LLM consome na inferência e veja o efeito de GQA, quantização em
          FP8 ou INT4, tamanho de contexto e número de requisições simultâneas.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="pilha-bloco lg:col-span-6 min-w-0">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="kv-model-select"
                className="block text-[15px] font-bold text-[var(--tinta)]"
              >
                Modelo
              </label>
              <select
                id="kv-model-select"
                value={modelIdx}
                onChange={(e) => setModelIdx(Number(e.target.value))}
                className="mt-1.5 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-3 py-2 text-[15px] text-[var(--tinta)]"
              >
                {MODEL_PRESETS.map((m, idx) => (
                  <option key={m.name} value={idx}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="kv-gpu-select"
                className="block text-[15px] font-bold text-[var(--tinta)]"
              >
                GPU
              </label>
              <select
                id="kv-gpu-select"
                value={gpuIdx}
                onChange={(e) => setGpuIdx(Number(e.target.value))}
                className="mt-1.5 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-3 py-2 text-[15px] text-[var(--tinta)]"
              >
                {GPU_PRESETS.map((g, idx) => (
                  <option key={g.name} value={idx}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="text-[15px] font-bold text-[var(--tinta)]">Precisão dos pesos</div>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Precisão dos pesos">
                {[
                  { label: 'FP16', b: 2 },
                  { label: 'FP8', b: 1 },
                  { label: 'INT4', b: 0.5 },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.label}
                    aria-pressed={weightBytes === opt.b}
                    onClick={() => setWeightBytes(opt.b)}
                    className={`cursor-pointer rounded-[4px] py-2 font-mono text-[15px] ${
                      weightBytes === opt.b
                        ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                        : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[15px] font-bold text-[var(--tinta)]">Precisão do KV Cache</div>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Precisão do KV Cache">
                {[
                  { label: 'FP16', b: 2 },
                  { label: 'FP8', b: 1 },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.label}
                    aria-pressed={kvBytes === opt.b}
                    onClick={() => setKvBytes(opt.b)}
                    className={`cursor-pointer rounded-[4px] py-2 font-mono text-[15px] ${
                      kvBytes === opt.b
                        ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                        : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="kv-context"
              className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
            >
              <span>Tamanho do contexto (S)</span>
              <span className="tabular-nums text-[var(--caneta)]">
                {(contextLen / 1024).toFixed(0)}k tokens
              </span>
            </label>
            <input
              id="kv-context"
              type="range"
              min={2048}
              max={131072}
              step={2048}
              value={contextLen}
              onChange={(e) => setContextLen(Number(e.target.value))}
              className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
            />
          </div>

          <div>
            <label
              htmlFor="kv-batch"
              className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
            >
              <span>Requisições simultâneas (batch B)</span>
              <span className="tabular-nums text-[var(--caneta)]">{batchSize}</span>
            </label>
            <input
              id="kv-batch"
              type="range"
              min={1}
              max={64}
              step={1}
              value={batchSize}
              onChange={(e) => setBatchSize(Number(e.target.value))}
              className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
            />
          </div>

          <p className="border-l-[3px] border-[var(--linha-forte)] pl-4 text-[15px] leading-[1.55] text-[var(--grafite)]">
            Proporção GQA: {model.qHeads} cabeças de Query para {model.kvHeads} cabeças de KV. Isso
            reduz o KV Cache em{' '}
            <strong className="font-bold text-[var(--tinta)]">
              {model.qHeads / model.kvHeads}×
            </strong>{' '}
            em relação à Multi-Head Attention clássica.
          </p>
        </div>

        <div className="pilha-bloco lg:col-span-6 min-w-0">
          <div
            className={`flex flex-col gap-4 border-l-[3px] pl-4 py-1 ${
              fits ? 'border-[var(--acerto-borda)]' : 'border-[var(--corretor)]'
            }`}
            aria-live="polite"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div
                className={`text-[19px] font-extrabold ${
                  fits ? 'text-[var(--ok-text)]' : 'text-[var(--corretor)]'
                }`}
              >
                {fits
                  ? `Cabe na ${gpu.name}`
                  : `CUDA OOM: excede os ${gpu.vramGb} GB da GPU`}
              </div>
              <span className="text-[17px] font-bold tabular-nums text-[var(--tinta)]">
                {totalVramGb.toFixed(1)} / {gpu.vramGb} GB
              </span>
            </div>

            {/* Barra empilhada de VRAM */}
            <div
              className="flex h-4 w-full overflow-hidden rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel-suave)]"
              role="img"
              aria-label={`Uso de VRAM: ${totalVramGb.toFixed(1)} de ${gpu.vramGb} GB`}
            >
              <div
                className="h-full bg-[var(--chart-1)]"
                style={{ width: `${Math.min(100, (weightsGb / gpu.vramGb) * 100)}%` }}
                title={`Pesos: ${weightsGb.toFixed(1)} GB`}
              />
              <div
                className="h-full bg-[var(--chart-2)]"
                style={{ width: `${Math.min(100, (kvCacheGb / gpu.vramGb) * 100)}%` }}
                title={`KV Cache: ${kvCacheGb.toFixed(1)} GB`}
              />
              <div
                className="h-full bg-[var(--chart-3)]"
                style={{ width: `${Math.min(100, (overheadGb / gpu.vramGb) * 100)}%` }}
                title={`Overhead: ${overheadGb.toFixed(1)} GB`}
              />
            </div>

            <dl className="m-0 grid grid-cols-1 gap-3 text-[15px] tabular-nums sm:grid-cols-3">
              <div>
                <dt className="flex items-center gap-2 text-[var(--grafite)]">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[var(--chart-1)]"
                    aria-hidden="true"
                  />
                  Pesos
                </dt>
                <dd className="m-0 mt-0.5 font-bold text-[var(--tinta)]">
                  {weightsGb.toFixed(1)} GB
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-[var(--grafite)]">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[var(--chart-2)]"
                    aria-hidden="true"
                  />
                  KV Cache
                </dt>
                <dd className="m-0 mt-0.5 font-bold text-[var(--tinta)]">
                  {kvCacheGb.toFixed(1)} GB
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-[var(--grafite)]">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[var(--chart-3)]"
                    aria-hidden="true"
                  />
                  Uso total
                </dt>
                <dd className="m-0 mt-0.5 font-bold text-[var(--tinta)]">
                  {utilPct.toFixed(0)}% (overhead {overheadGb.toFixed(1)} GB)
                </dd>
              </div>
            </dl>
          </div>

          <dl className="grid grid-cols-1 gap-5 border-y border-[var(--linha)] py-5 sm:grid-cols-2">
            <div>
              <dt className="text-[15px] font-semibold text-[var(--grafite)]">
                Velocidade estimada (limite de banda HBM)
              </dt>
              <dd className="m-0 mt-1 text-[26px] font-extrabold tabular-nums text-[var(--tinta)]">
                {estTokensPerSecPerReq.toFixed(0)}{' '}
                <span className="text-[15px] font-normal text-[var(--grafite)]">
                  tokens/s por requisição
                </span>
              </dd>
              <dd className="m-0 mt-1 text-[15px] text-[var(--grafite)] tabular-nums">
                Vazão total (batch {batchSize}):{' '}
                <strong className="text-[var(--tinta)]">{totalThroughputTokS.toFixed(0)} tok/s</strong>
              </dd>
            </div>

            <div>
              <dt className="text-[15px] font-semibold text-[var(--grafite)]">
                Lei de Chinchilla (pré-treino)
              </dt>
              <dd className="m-0 mt-1 text-[26px] font-extrabold tabular-nums text-[var(--tinta)]">
                {chinchillaTokensB.toFixed(0)}B{' '}
                <span className="text-[15px] font-normal text-[var(--grafite)]">tokens</span>
              </dd>
              <dd className="m-0 mt-1 text-[15px] text-[var(--grafite)] tabular-nums">
                Custo ótimo:{' '}
                <strong className="text-[var(--tinta)]">
                  {chinchillaFlops.toExponential(1)} FLOPs
                </strong>
              </dd>
            </div>
          </dl>

          <div className="overflow-x-auto py-1">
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
