import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Sparkles } from 'lucide-react';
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
  if (fn === 'relu') return z > 0 ? z : 0.01 * z; // LeakyReLU avoids dead neurons for live demo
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

    for (let py = 0; py < H; py += step) {
      const x2 = 1.15 - (py / H) * 2.3;
      for (let px = 0; px < W; px += step) {
        const x1 = (px / W) * 2.3 - 1.15;
        const { yHat } = forwardOne(w, x1, x2, activation);
        // Blend between Amber (class 0) and Cyan/Indigo (class 1)
        const r = Math.round(245 * (1 - yHat) + 34 * yHat);
        const g = Math.round(158 * (1 - yHat) + 211 * yHat);
        const b = Math.round(11 * (1 - yHat) + 238 * yHat);
        ctx.fillStyle = `rgba(${r},${g},${b},0.48)`;
        ctx.fillRect(px, py, step, step);
      }
    }

    // Draw decision boundary contour faint crosshair
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();

    // Draw samples
    for (const pt of dataRef.current) {
      const px = ((pt.x1 + 1.15) / 2.3) * W;
      const py = ((1.15 - pt.x2) / 2.3) * H;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pt.y === 1 ? '#22d3ee' : '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 1.5;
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

          // Backprop: dL/dz2 = yHat - y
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-primary">Rede Neural (MLP) Treinando ao Vivo no Navegador</h3>
          <p className="text-sm text-secondary">
            Forward pass + Backpropagation analítico rodando em tempo real. Veja a fronteira não-linear dobrar o espaço!
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="rounded-lg bg-elevated px-2.5 py-1 border border-subtle text-cyan-400">
            Época: {epoch}
          </span>
          <span className="rounded-lg bg-elevated px-2.5 py-1 border border-subtle text-emerald-400">
            Acurácia: {accuracy}%
          </span>
          <span className="rounded-lg bg-elevated px-2.5 py-1 border border-subtle text-amber-400">
            BCE Loss: {currentLoss.toFixed(3)}
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-subtle bg-slate-950 flex items-center justify-center p-3">
            <canvas ref={canvasRef} width={360} height={360} className="w-full max-w-[360px] aspect-square rounded-xl" />
          </div>
          {/* Mini loss sparkline */}
          <div className="rounded-xl bg-surface p-3 border border-subtle">
            <div className="flex justify-between text-[11px] text-muted mb-1.5">
              <span>Curva de Erro (Binary Cross-Entropy)</span>
              <span>{lossHistory.length > 0 ? `${lossHistory[0].toFixed(2)} → ${currentLoss.toFixed(3)}` : 'Pronta para treinar'}</span>
            </div>
            <svg viewBox="0 0 300 54" className="w-full h-14">
              {lossHistory.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth={2.2}
                  points={lossHistory
                    .map((v, i) => {
                      const x = (i / Math.max(1, lossHistory.length - 1)) * 296 + 2;
                      const y = 50 - Math.min(1, v / 0.85) * 46;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4 rounded-2xl bg-surface p-5 border border-subtle">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">Dataset</label>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  ['xor', 'XOR Clássico'],
                  ['circle', 'Círculos'],
                  ['spiral', 'Espiral'],
                  ['linear', 'Linear'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    setDatasetType(id);
                    resetNet(id, hiddenSize);
                  }}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold border transition ${
                    datasetType === id
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                      : 'bg-elevated border-subtle text-secondary hover:text-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">Função de Ativação</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['tanh', 'relu', 'sigmoid'] as const).map((fn) => (
                <button
                  key={fn}
                  onClick={() => setActivation(fn)}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold uppercase border transition ${
                    activation === fn
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-elevated border-subtle text-secondary hover:text-primary'
                  }`}
                >
                  {fn}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-primary font-semibold">Neurônios Ocultos</span>
                <span className="font-mono text-indigo-400">{hiddenSize}</span>
              </div>
              <input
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
                className="mt-2 w-full accent-indigo-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-primary font-semibold">Learning Rate</span>
                <span className="font-mono text-cyan-400">{lr.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1.5}
                step={0.05}
                value={lr}
                onChange={(e) => setLr(parseFloat(e.target.value))}
                className="mt-2 w-full accent-cyan-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-sm font-semibold transition"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playing ? 'Pausar Treino' : 'Treinar Rede'}
            </button>
            <button
              onClick={() => trainEpochs(15)}
              className="flex items-center gap-1.5 rounded-xl bg-elevated hover:bg-subtle px-3.5 py-2.5 text-sm font-semibold text-primary border border-subtle"
            >
              <Sparkles className="h-4 w-4 text-amber-400" /> +15 Épocas
            </button>
            <button
              onClick={() => resetNet()}
              className="flex items-center gap-1.5 rounded-xl bg-elevated hover:bg-subtle px-3.5 py-2.5 text-sm font-semibold text-secondary border border-subtle"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl bg-elevated p-3.5 border border-subtle space-y-2 text-xs">
            <div className="font-semibold text-primary">Equação desta MLP (2 → {hiddenSize} → 1)</div>
            <MathFormula
              latex={String.raw`\hat{y} = \sigma\!\left(W_2 \cdot \phi(W_1 x + b_1) + b_2\right)`}
              display
            />
            <p className="text-secondary leading-relaxed">
              Teste o dataset <strong>Espiral</strong> com apenas <strong>2 neurônios</strong> (subajuste / underfitting) e depois suba para <strong>10–12 neurônios</strong> com Tanh — observe a capacidade de representação crescer diante dos seus olhos!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
