import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Wand2 } from 'lucide-react';
import { MathFormula } from '../MathText';

// Deterministic seeded pseudo-random Gaussian via Box-Muller
function seededGaussian(idx: number): number {
  const u1 = Math.max(1e-6, (Math.sin(idx * 12.9898 + 1.1) * 43758.5453) % 1);
  const u2 = (Math.sin(idx * 78.233 + 2.7) * 43758.5453) % 1;
  const a = Math.abs(u1);
  const b = Math.abs(u2);
  return Math.sqrt(-2 * Math.log(Math.max(1e-5, a))) * Math.cos(2 * Math.PI * b);
}

// Target clean 24x24 latent icon (glowing star/planet/wave motif)
function getTargetPixel(x: number, y: number, size: number): [number, number, number] {
  const nx = (x / (size - 1)) * 2 - 1;
  const ny = (y / (size - 1)) * 2 - 1;
  const r = Math.hypot(nx, ny);
  // Bright ringed planet + starfield
  const ring = Math.abs(ny * 1.9 + nx * 0.55) < 0.14 && r > 0.45 && r < 0.92;
  if (ring) return [34, 211, 238];
  if (r < 0.46) {
    const shade = Math.max(0.25, 1 - Math.hypot(nx + 0.16, ny + 0.16) * 1.15);
    return [Math.round(99 + 145 * shade), Math.round(60 + 130 * shade), Math.round(245 * shade + 10)];
  }
  const star = ((x * 37 + y * 17) % 41 === 0) ? 190 : 0;
  return [12 + star, 16 + star, 34 + star];
}

export const DiffusionFlowPlayground: React.FC = () => {
  const [mode, setMode] = useState<'flow' | 'ddpm'>('flow');
  const [t, setT] = useState<number>(0.85); // t=1 pure noise, t=0 clean image
  const [cfgScale, setCfgScale] = useState<number>(7.5);
  const [animating, setAnimating] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!animating) return;
    const id = window.setInterval(() => {
      setT((prev) => {
        const next = prev - 0.025;
        if (next <= 0) {
          setAnimating(false);
          return 0;
        }
        return next;
      });
    }, 55);
    return () => window.clearInterval(id);
  }, [animating]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grid = 28;
    const cell = canvas.width / grid;
    // Cosine schedule for DDPM vs linear interpolation for Flow Matching
    const alphaBar = Math.cos(((t + 0.008) / 1.008) * (Math.PI / 2)) ** 2;
    const sigScale = mode === 'ddpm' ? Math.sqrt(alphaBar) : 1 - t;
    const noiseScale = mode === 'ddpm' ? Math.sqrt(Math.max(0, 1 - alphaBar)) : t;

    // CFG visual effect: low CFG (<2) is washed out, high CFG (>14) oversaturates/clips!
    const cfgContrast =
      cfgScale < 2 ? 0.55 + cfgScale * 0.22 : cfgScale <= 11 ? 1 + (cfgScale - 2) * 0.03 : 1.27 + (cfgScale - 11) * 0.14;

    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        const [tr, tg, tb] = getTargetPixel(x, y, grid);
        const idx = y * grid + x;
        const epsR = seededGaussian(idx * 3 + 1) * 115;
        const epsG = seededGaussian(idx * 3 + 2) * 115;
        const epsB = seededGaussian(idx * 3 + 3) * 115;

        const applyCfg = (v: number) => 128 + (v - 128) * cfgContrast;
        const r = Math.max(0, Math.min(255, Math.round(sigScale * applyCfg(tr) + noiseScale * (128 + epsR))));
        const g = Math.max(0, Math.min(255, Math.round(sigScale * applyCfg(tg) + noiseScale * (128 + epsG))));
        const b = Math.max(0, Math.min(255, Math.round(sigScale * applyCfg(tb) + noiseScale * (128 + epsB))));

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x * cell, y * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }, [mode, t, cfgScale]);

  const alphaBarDisplay = Math.cos(((t + 0.008) / 1.008) * (Math.PI / 2)) ** 2;
  const signalPct = Math.round((mode === 'ddpm' ? Math.sqrt(alphaBarDisplay) : 1 - t) * 100);
  const noisePct = Math.round((mode === 'ddpm' ? Math.sqrt(Math.max(0, 1 - alphaBarDisplay)) : t) * 100);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-primary">Simulador de Difusão (DDPM) & Flow Matching</h3>
          <p className="text-sm text-secondary">
            Arraste o tempo t ∈ [0, 1] ou clique em Denoise para ver ruído gaussiano virar estrutura guiada por CFG.
          </p>
        </div>
        <div className="flex rounded-xl bg-elevated p-1 border border-subtle">
          <button
            onClick={() => setMode('flow')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'flow' ? 'bg-indigo-600 text-white' : 'text-secondary hover:text-primary'
            }`}
          >
            Flow Matching (Flux / SD3)
          </button>
          <button
            onClick={() => setMode('ddpm')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'ddpm' ? 'bg-indigo-600 text-white' : 'text-secondary hover:text-primary'
            }`}
          >
            DDPM (Cosine Schedule)
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl bg-surface p-4 border border-subtle flex flex-col items-center">
            <canvas ref={canvasRef} width={308} height={308} className="w-full max-w-[308px] aspect-square rounded-xl border border-subtle" />
            <div className="mt-3 flex items-center gap-4 text-xs font-mono">
              <span className="text-cyan-400">Sinal: {signalPct}%</span>
              <span className="text-rose-400">Ruído ε: {noisePct}%</span>
              <span className="text-amber-400">t = {t.toFixed(2)}</span>
            </div>
          </div>

          {/* Trajectory comparison SVG */}
          <div className="rounded-2xl bg-surface p-4 border border-subtle">
            <div className="text-xs font-semibold text-primary mb-2">
              Trajetória no Espaço Latente: DDPM (Curva) vs Flow Matching (Linha Reta)
            </div>
            <svg viewBox="0 0 340 90" className="w-full h-24 rounded-xl bg-slate-950/70">
              {/* DDPM curved SDE path */}
              <path
                d="M 30 70 Q 140 5 210 68 T 310 25"
                fill="none"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="4,4"
              />
              {/* Flow matching straight ODE path */}
              <line x1={30} y1={70} x2={310} y2={25} stroke="#22d3ee" strokeWidth={2.5} />
              {/* Current point on active curve */}
              <circle
                cx={310 - t * 280}
                cy={mode === 'flow' ? 25 + t * 45 : 25 + t * 45 + Math.sin(t * Math.PI * 2) * 18}
                r={6}
                fill={mode === 'flow' ? '#22d3ee' : '#f59e0b'}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <text x={14} y={84} fill="#94a3b8" fontSize={10} fontFamily="monospace">
                Ruído x₁ (t=1)
              </text>
              <text x={252} y={16} fill="#94a3b8" fontSize={10} fontFamily="monospace">
                Dado x₀ (t=0)
              </text>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4 rounded-2xl bg-surface p-5 border border-subtle">
          <div>
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-primary">Passo de Tempo t (1.0 = Ruído → 0.0 = Imagem)</span>
              <span className="font-mono text-indigo-400">{t.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={t}
              onChange={(e) => {
                setAnimating(false);
                setT(parseFloat(e.target.value));
              }}
              className="mt-2 w-full accent-indigo-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-primary">Classifier-Free Guidance (CFG Scale w)</span>
              <span className={`font-mono ${cfgScale > 13 ? 'text-rose-400' : 'text-cyan-400'}`}>
                {cfgScale.toFixed(1)} {cfgScale > 13 ? '(Saturado!)' : cfgScale < 2 ? '(Fraco)' : '(Ideal)'}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={cfgScale}
              onChange={(e) => setCfgScale(parseFloat(e.target.value))}
              className="mt-2 w-full accent-cyan-500"
            />
            <p className="mt-1 text-[11px] text-muted">
              Aumente CFG acima de 14 para ver o famoso efeito de cores "fritas" por extrapolação excessiva do prompt!
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                if (t <= 0.02) setT(1);
                setAnimating((a) => !a);
              }}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-sm font-semibold transition"
            >
              {animating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {animating ? 'Pausar' : 'Animar Denoising (t: 1 → 0)'}
            </button>
            <button
              onClick={() => {
                setAnimating(false);
                setT(1);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-elevated hover:bg-subtle px-3.5 py-2.5 text-sm text-secondary border border-subtle"
              title="Voltar ao ruído puro"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl bg-elevated p-4 border border-subtle space-y-2.5 text-xs">
            <div className="font-semibold text-primary flex items-center gap-1.5">
              <Wand2 className="h-3.5 w-3.5 text-violet-400" />
              {mode === 'flow' ? 'Equação do Flow Matching (Rectified Flow)' : 'Equação do DDPM Forward & CFG'}
            </div>
            <MathFormula
              latex={
                mode === 'flow'
                  ? String.raw`x_t = (1-t)x_0 + t\epsilon, \qquad v_\theta(x_t, t) \approx \epsilon - x_0`
                  : String.raw`x_t = \sqrt{\bar{\alpha}_t}\, x_0 + \sqrt{1 - \bar{\alpha}_t}\, \epsilon`
              }
              display
            />
            <MathFormula
              latex={String.raw`\tilde{\epsilon}_\theta = \epsilon_\theta(x_t, \varnothing) + w \cdot \bigl(\epsilon_\theta(x_t, c) - \epsilon_\theta(x_t, \varnothing)\bigr)`}
              display
            />
            <p className="text-secondary leading-relaxed">
              <strong>Por que Flow Matching dominou 2025–2026 (Flux, SD3, vídeo)?</strong> Como a interpolação é em linha reta, o campo de velocidade <MathFormula latex={String.raw`v_\theta`} /> quase não muda de direção — permitindo gerar imagens nítidas em apenas 8–20 passos em vez de 1000!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
