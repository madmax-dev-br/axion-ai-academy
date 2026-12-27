import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause } from 'lucide-react';
import { MathFormula } from '../MathText';

type DatasetType = 'xor' | 'circle' | 'spiral' | 'linear';
type ActivationType = 'tanh' | 'relu' | 'sigmoid';

interface Sample {
  x1: number;
  x2: number;
  y: number;
}

interface MlpWeights {
  W1: number[][]; // [H][2]
  b1: number[]; // [H]
  W2: number[]; // [H]
  b2: number;
}

function generateDataset(type: DatasetType): Sample[] {
  const pts: Sample[] = [];
  const rand = (s: number) => {
    const x = Math.sin(s * 91.3458) * 47453.5453;
    return x - Math.floor(x);
  };
  let seed = 1;
  const nextRand = () => rand(seed++);

  if (type === 'xor') {
    for (let i = 0; i < 120; i++) {
      const q = i % 4;
      const sx = q === 0 || q === 2 ? 1 : -1;
      const sy = q === 0 || q === 1 ? 1 : -1;
      const x1 = sx * (0.25 + nextRand() * 0.65);
      const x2 = sy * (0.25 + nextRand() * 0.65);
      const y = (x1 > 0) !== (x2 > 0) ? 1 : 0;
      pts.push({ x1, x2, y });
    }
  } else if (type === 'circle') {
    for (let i = 0; i < 130; i++) {
      const inner = i < 65;
      const r = inner ? nextRand() * 0.48 : 0.65 + nextRand() * 0.32;
      const theta = nextRand() * Math.PI * 2;
      pts.push({ x1: r * Math.cos(theta), x2: r * Math.sin(theta), y: inner ? 1 : 0 });
    }
  } else if (type === 'spiral') {
    for (let cls = 0; cls < 2; cls++) {
      for (let i = 0; i < 65; i++) {
        const r = (i / 65) * 0.92 + 0.06;
        const t = (i / 65) * 3.8 + cls * Math.PI + (nextRand() - 0.5) * 0.28;
        pts.push({ x1: r * Math.sin(t), x2: r * Math.cos(t), y: cls });
      }
    }
  } else {
    for (let i = 0; i < 120; i++) {
      const x1 = (nextRand() - 0.5) * 1.85;
      const x2 = (nextRand() - 0.5) * 1.85;
      const y = x1 * 0.8 + x2 > 0.05 ? 1 : 0;
      pts.push({ x1, x2, y });
    }
  }
  return pts;
}

function initWeights(hidden: number): MlpWeights {
  const scale = Math.sqrt(2 / (2 + hidden));
  const W1 = Array.from({ length: hidden }, () => [
    (Math.random() * 2 - 1) * scale * 2,
    (Math.random() * 2 - 1) * scale * 2,
  ]);
  const b1 = Array.from({ length: hidden }, () => (Math.random() - 0.5) * 0.2);
  const W2 = Array.from({ length: hidden }, () => (Math.random() * 2 - 1) * scale * 2);
  const b2 = 0;
  return { W1, b1, W2, b2 };
}

function act(z: number, fn: ActivationType): number {
  if (fn === 'relu') return z > 0 ? z : 0.01 * z;
  if (fn === 'sigmoid') return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
  return Math.tanh(z);
}

function actDeriv(z: number, a: number, fn: ActivationType): number {
  if (fn === 'relu') return z > 0 ? 1 : 0.01;
  if (fn === 'sigmoid') return a * (1 - a);
  return 1 - a * a;
}

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, z))));
}

function forwardOne(w: MlpWeights, x1: number, x2: number, fn: ActivationType) {
  const z1: number[] = [];
  const a1: number[] = [];
  let z2 = w.b2;
  for (let h = 0; h < w.W1.length; h++) {
    const z = w.W1[h][0] * x1 + w.W1[h][1] * x2 + w.b1[h];
    const a = act(z, fn);
    z1.push(z);
    a1.push(a);
    z2 += w.W2[h] * a;
  }
  const yHat = sigmoid(z2);
  return { z1, a1, z2, yHat };
}

export const NeuralNetPlayground: React.FC = () => {
  const [datasetType, setDatasetType] = useState<DatasetType>('xor');
  const [activation, setActivation] = useState<ActivationType>('tanh');
  const [hiddenSize, setHiddenSize] = useState<number>(6);
  const [lr, setLr] = useState<number>(0.6);
  const [playing, setPlaying] = useState<boolean>(false);
  const [epoch, setEpoch] = useState<number>(0);
  const [lossHistory, setLossHistory] = useState<number[]>([]);
  const [accuracy, setAccuracy] = useState<number>(50);

  const dataRef = useRef<Sample[]>(generateDataset('xor'));
  const weightsRef = useRef<MlpWeights>(initWeights(6));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    const w = weightsRef.current;
    const step = 4;

    ctx.fillStyle = '#102620';
    ctx.fillRect(0, 0, W, H);

    for (let py = 0; py < H; py += step) {
      const x2 = 1.15 - (py / H) * 2.3;
      for (let px = 0; px < W; px += step) {
        const x1 = (px / W) * 2.3 - 1.15;
        const { yHat } = forwardOne(w, x1, x2, activation);
        // Blend between chalk yellow (class 0) and pen blue (class 1)
        const r = Math.round(245 * (1 - yHat) + 126 * yHat);
        const g = Math.round(215 * (1 - yHat) + 178 * yHat);
        const b = Math.round(101 * (1 - yHat) + 255 * yHat);
        ctx.fillStyle = `rgba(${r},${g},${b},0.46)`;
        ctx.fillRect(px, py, step, step);
      }
    }

    ctx.strokeStyle = 'rgba(241,246,242,0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();

    for (const pt of dataRef.current) {
      const px = ((pt.x1 + 1.15) / 2.3) * W;
      const py = ((1.15 - pt.x2) / 2.3) * H;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pt.y === 1 ? '#9ec5ff' : '#f5d765';
      ctx.fill();
      ctx.strokeStyle = '#0c241e';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }, [activation]);

  const trainEpochs = useCallback(
    (numSteps: number) => {
      const data = dataRef.current;
      const w = weightsRef.current;
      const N = data.length;
      const H = w.W1.length;
      let lastLoss = 0;
      let correct = 0;

      for (let s = 0; s < numSteps; s++) {
        const dW1 = Array.from({ length: H }, () => [0, 0]);
        const db1 = Array.from({ length: H }, () => 0);
        const dW2 = Array.from({ length: H }, () => 0);
        let db2 = 0;
        let lossSum = 0;
        correct = 0;

        for (const pt of data) {
          const { z1, a1, yHat } = forwardOne(w, pt.x1, pt.x2, activation);
          const eps = 1e-7;
          lossSum += -(pt.y * Math.log(yHat + eps) + (1 - pt.y) * Math.log(1 - yHat + eps));
          if ((yHat >= 0.5 ? 1 : 0) === pt.y) correct++;

          const dz2 = yHat - pt.y;
          db2 += dz2;
          for (let h = 0; h < H; h++) {
            dW2[h] += dz2 * a1[h];
            const da1 = dz2 * w.W2[h];
            const dz1 = da1 * actDeriv(z1[h], a1[h], activation);
            dW1[h][0] += dz1 * pt.x1;
            dW1[h][1] += dz1 * pt.x2;
            db1[h] += dz1;
          }
        }

        const scale = lr / N;
        w.b2 -= scale * db2;
        for (let h = 0; h < H; h++) {
          w.W2[h] -= scale * dW2[h];
          w.W1[h][0] -= scale * dW1[h][0];
          w.W1[h][1] -= scale * dW1[h][1];
          w.b1[h] -= scale * db1[h];
        }
        lastLoss = lossSum / N;
      }

      setEpoch((e) => e + numSteps);
      setAccuracy(Math.round((correct / N) * 100));
      setLossHistory((prev) => [...prev.slice(-79), lastLoss]);
      renderCanvas();
    },
    [activation, lr, renderCanvas]
  );

  const resetNet = useCallback(
    (nextData: DatasetType = datasetType, nextHidden: number = hiddenSize) => {
      setPlaying(false);
      dataRef.current = generateDataset(nextData);
      weightsRef.current = initWeights(nextHidden);
      setEpoch(0);
      setLossHistory([]);
      setAccuracy(50);
      setTimeout(renderCanvas, 0);
    },
    [datasetType, hiddenSize, renderCanvas]
  );

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => trainEpochs(4), 60);
    return () => window.clearInterval(id);
  }, [playing, trainEpochs]);

  const currentLoss = lossHistory.length > 0 ? lossHistory[lossHistory.length - 1] : 0.693;

  return (
    <div className="pilha-bloco">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div className="pilha-compacta">
          <h2 className="text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
            Rede neural (MLP) treinando ao vivo
          </h2>
          <p className="max-w-[64ch] text-[16px] leading-[1.6] text-[var(--grafite)]">
            Forward pass e backpropagation rodando a cada época para separar duas classes no plano.
          </p>
        </div>

        <dl className="flex flex-wrap gap-x-6 gap-y-2 text-[16px] tabular-nums">
          <div>
            <dt className="inline text-[var(--grafite)]">Época: </dt>
            <dd className="m-0 inline font-bold text-[var(--tinta)]">{epoch}</dd>
          </div>
          <div>
            <dt className="inline text-[var(--grafite)]">Acurácia: </dt>
            <dd className="m-0 inline font-bold text-[var(--ok-text)]">{accuracy}%</dd>
          </div>
          <div>
            <dt className="inline text-[var(--grafite)]">Erro BCE: </dt>
            <dd className="m-0 inline font-bold text-[var(--tinta)]">{currentLoss.toFixed(3)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="pilha-bloco lg:col-span-6 min-w-0">
          <div className="flex flex-col items-center rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--chart-bg)] p-3">
            <canvas
              ref={canvasRef}
              width={360}
              height={360}
              aria-label="Fronteira de decisão aprendida pela rede neural"
              className="aspect-square w-full max-w-[360px]"
            />
            <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-[var(--codigo-suave)]">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-[2px] bg-[#f5d765]" aria-hidden="true" />
                Classe 0
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-[2px] bg-[#9ec5ff]" aria-hidden="true" />
                Classe 1
              </span>
            </div>
          </div>

          <div className="border-y border-[var(--linha)] py-4">
            <div className="mb-1.5 flex flex-wrap justify-between gap-2 text-[15px] text-[var(--grafite)]">
              <span className="font-semibold text-[var(--tinta)]">
                Curva de erro (Binary Cross-Entropy)
              </span>
              <span className="tabular-nums">
                {lossHistory.length > 0
                  ? `${lossHistory[0].toFixed(2)} → ${currentLoss.toFixed(3)}`
                  : 'Pronta para treinar'}
              </span>
            </div>
            <svg viewBox="0 0 300 58" className="h-14 w-full" aria-hidden="true">
              <line x1={0} y1={54} x2={300} y2={54} stroke="var(--linha)" strokeWidth={1} />
              {lossHistory.length > 1 && (
                <polyline
                  fill="none"
                  stroke="var(--caneta)"
                  strokeWidth={2.5}
                  points={lossHistory
                    .map((v, i) => {
                      const x = (i / Math.max(1, lossHistory.length - 1)) * 296 + 2;
                      const y = 52 - Math.min(1, v / 0.85) * 48;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}
            </svg>
          </div>
        </div>

        <div className="pilha-bloco lg:col-span-6 min-w-0">
          <div className="space-y-2">
            <div className="text-[15px] font-bold text-[var(--tinta)]">Conjunto de dados</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Escolher dataset">
              {(
                [
                  ['xor', 'XOR'],
                  ['circle', 'Círculos'],
                  ['spiral', 'Espiral'],
                  ['linear', 'Linear'],
                ] as const
              ).map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={datasetType === id}
                  onClick={() => {
                    setDatasetType(id);
                    resetNet(id, hiddenSize);
                  }}
                  className={`cursor-pointer rounded-[4px] px-2.5 py-2 text-[15px] ${
                    datasetType === id
                      ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                      : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[15px] font-bold text-[var(--tinta)]">Função de ativação</div>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Escolher função de ativação">
              {(
                [
                  ['tanh', 'tanh'],
                  ['relu', 'ReLU'],
                  ['sigmoid', 'sigmoid'],
                ] as const
              ).map(([fn, label]) => (
                <button
                  type="button"
                  key={fn}
                  aria-pressed={activation === fn}
                  onClick={() => setActivation(fn)}
                  className={`cursor-pointer rounded-[4px] px-2.5 py-2 text-[15px] ${
                    activation === fn
                      ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                      : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="mlp-hidden"
                className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Neurônios ocultos</span>
                <span className="tabular-nums text-[var(--caneta)]">{hiddenSize}</span>
              </label>
              <input
                id="mlp-hidden"
                type="range"
                min={2}
                max={14}
                step={1}
                value={hiddenSize}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setHiddenSize(val);
                  resetNet(datasetType, val);
                }}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
            </div>

            <div>
              <label
                htmlFor="mlp-lr"
                className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Taxa de aprendizado</span>
                <span className="tabular-nums text-[var(--caneta)]">{lr.toFixed(2)}</span>
              </label>
              <input
                id="mlp-lr"
                type="range"
                min={0.05}
                max={1.5}
                step={0.05}
                value={lr}
                onChange={(e) => setLr(parseFloat(e.target.value))}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-4 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              {playing ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              {playing ? 'Pausar treino' : 'Treinar rede'}
            </button>
            <button
              type="button"
              onClick={() => trainEpochs(15)}
              className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-2.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
            >
              +15 épocas
            </button>
            <button
              type="button"
              onClick={() => resetNet()}
              className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-2.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
            >
              Reiniciar
            </button>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-[var(--linha)] pt-5">
            <div className="text-[15px] font-bold text-[var(--tinta)]">
              Equação desta rede (2 → {hiddenSize} → 1)
            </div>
            <div className="overflow-x-auto py-1">
              <MathFormula
                latex={String.raw`\hat{y} = \sigma\!\left(W_2 \cdot \phi(W_1 x + b_1) + b_2\right)`}
                display
              />
            </div>
            <p className="text-[15px] leading-[1.55] text-[var(--grafite)]">
              Teste o conjunto Espiral com 2 neurônios para ver subajuste e depois suba para 10–12
              neurônios com tanh para ver a fronteira dobrar ao redor dos pontos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
