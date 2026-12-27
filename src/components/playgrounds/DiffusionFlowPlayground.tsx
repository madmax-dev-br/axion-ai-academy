import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause } from 'lucide-react';
import { MathFormula } from '../MathText';

function seededGaussian(idx: number): number {
  const u1 = Math.max(1e-6, (Math.sin(idx * 12.9898 + 1.1) * 43758.5453) % 1);
  const u2 = (Math.sin(idx * 78.233 + 2.7) * 43758.5453) % 1;
  const a = Math.abs(u1);
  const b = Math.abs(u2);
  return Math.sqrt(-2 * Math.log(Math.max(1e-5, a))) * Math.cos(2 * Math.PI * b);
}

function getTargetPixel(x: number, y: number, size: number): [number, number, number] {
  const nx = (x / (size - 1)) * 2 - 1;
  const ny = (y / (size - 1)) * 2 - 1;
  const r = Math.hypot(nx, ny);
  const ring = Math.abs(ny * 1.9 + nx * 0.55) < 0.14 && r > 0.45 && r < 0.92;
  if (ring) return [34, 211, 238];
  if (r < 0.46) {
    const shade = Math.max(0.25, 1 - Math.hypot(nx + 0.16, ny + 0.16) * 1.15);
    return [
      Math.round(99 + 145 * shade),
      Math.round(60 + 130 * shade),
      Math.round(245 * shade + 10),
    ];
  }
  const star = (x * 37 + y * 17) % 41 === 0 ? 190 : 0;
  return [12 + star, 16 + star, 34 + star];
}

export const DiffusionFlowPlayground: React.FC = () => {
  const [mode, setMode] = useState<'flow' | 'ddpm'>('flow');
  const [t, setT] = useState<number>(0.85);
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
    const alphaBar = Math.cos(((t + 0.008) / 1.008) * (Math.PI / 2)) ** 2;
    const sigScale = mode === 'ddpm' ? Math.sqrt(alphaBar) : 1 - t;
    const noiseScale = mode === 'ddpm' ? Math.sqrt(Math.max(0, 1 - alphaBar)) : t;

    const cfgContrast =
      cfgScale < 2
        ? 0.55 + cfgScale * 0.22
        : cfgScale <= 11
        ? 1 + (cfgScale - 2) * 0.03
        : 1.27 + (cfgScale - 11) * 0.14;

    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        const [tr, tg, tb] = getTargetPixel(x, y, grid);
        const idx = y * grid + x;
        const epsR = seededGaussian(idx * 3 + 1) * 115;
        const epsG = seededGaussian(idx * 3 + 2) * 115;
        const epsB = seededGaussian(idx * 3 + 3) * 115;

        const applyCfg = (v: number) => 128 + (v - 128) * cfgContrast;
        const r = Math.max(
          0,
          Math.min(255, Math.round(sigScale * applyCfg(tr) + noiseScale * (128 + epsR)))
        );
        const g = Math.max(
          0,
          Math.min(255, Math.round(sigScale * applyCfg(tg) + noiseScale * (128 + epsG)))
        );
        const b = Math.max(
          0,
          Math.min(255, Math.round(sigScale * applyCfg(tb) + noiseScale * (128 + epsB)))
        );

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x * cell, y * cell, Math.ceil(cell), Math.ceil(cell));
      }
    }
  }, [mode, t, cfgScale]);

  const alphaBarDisplay = Math.cos(((t + 0.008) / 1.008) * (Math.PI / 2)) ** 2;
  const signalPct = Math.round((mode === 'ddpm' ? Math.sqrt(alphaBarDisplay) : 1 - t) * 100);
  const noisePct = Math.round(
    (mode === 'ddpm' ? Math.sqrt(Math.max(0, 1 - alphaBarDisplay)) : t) * 100
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="m-0 text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
          Difusão (DDPM) e Flow Matching
        </h2>
        <p className="m-0 max-w-[66ch] text-[16px] leading-[1.6] text-[var(--grafite)]">
          Mova o tempo t entre 1 e 0 para acompanhar o ruído gaussiano virar imagem e veja o efeito
          da escala de orientação (CFG).
        </p>

        <div
          className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--linha)] pt-1"
          role="group"
          aria-label="Escolher método de difusão"
        >
          <button
            type="button"
            aria-pressed={mode === 'flow'}
            onClick={() => setMode('flow')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2 text-[16px] ${
              mode === 'flow'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Flow Matching (Flux e SD3)
          </button>
          <button
            type="button"
            aria-pressed={mode === 'ddpm'}
            onClick={() => setMode('ddpm')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2 text-[16px] ${
              mode === 'ddpm'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            DDPM (agenda cosseno)
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-6 min-w-0">
          <div className="flex flex-col items-center rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--chart-bg)] p-4">
            <canvas
              ref={canvasRef}
              width={308}
              height={308}
              aria-label="Imagem em processo de remoção de ruído"
              className="aspect-square w-full max-w-[308px] rounded-[4px]"
            />
            <dl className="m-0 mt-3 flex flex-wrap justify-center gap-x-6 gap-y-1 text-[15px] tabular-nums text-[#f1f6f2]">
              <div>
                <dt className="inline text-[#b9ccc2]">Sinal: </dt>
                <dd className="m-0 inline font-bold text-[#9ce0be]">{signalPct}%</dd>
              </div>
              <div>
                <dt className="inline text-[#b9ccc2]">Ruído ε: </dt>
                <dd className="m-0 inline font-bold text-[#ffb3ac]">{noisePct}%</dd>
              </div>
              <div>
                <dt className="inline text-[#b9ccc2]">t = </dt>
                <dd className="m-0 inline font-bold text-[#f5d765]">{t.toFixed(2)}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-2">
            <div className="text-[15px] font-bold text-[var(--tinta)]">
              Trajetória no espaço latente: DDPM (tracejada) e Flow Matching (reta)
            </div>
            <svg
              viewBox="0 0 340 104"
              role="img"
              aria-label="Comparação entre a trajetória curva do DDPM e a reta do Flow Matching"
              className="h-[104px] w-full rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--chart-bg)]"
            >
              <path
                d="M 30 72 Q 140 10 210 70 T 310 28"
                fill="none"
                stroke="#f5d765"
                strokeWidth={2.2}
                strokeDasharray="5,4"
              />
              <line x1={30} y1={72} x2={310} y2={28} stroke="#9ce0be" strokeWidth={2.6} />
              <circle
                cx={310 - t * 280}
                cy={mode === 'flow' ? 28 + t * 44 : 28 + t * 44 + Math.sin(t * Math.PI * 2) * 18}
                r={6}
                fill={mode === 'flow' ? '#9ce0be' : '#f5d765'}
                stroke="#f1f6f2"
                strokeWidth={2}
              />
              <text x={12} y={96} fill="#f1f6f2" fontSize={14}>
                Ruído x₁ (t = 1)
              </text>
              <text x={222} y={18} fill="#f1f6f2" fontSize={14}>
                Dado x₀ (t = 0)
              </text>
            </svg>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-6 min-w-0">
          <div>
            <label
              htmlFor="diff-t"
              className="flex flex-wrap justify-between gap-2 text-[15px] font-bold text-[var(--tinta)]"
            >
              <span>Tempo t (1,0 é ruído, 0,0 é imagem)</span>
              <span className="tabular-nums text-[var(--caneta)]">{t.toFixed(2)}</span>
            </label>
            <input
              id="diff-t"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={t}
              onChange={(e) => {
                setAnimating(false);
                setT(parseFloat(e.target.value));
              }}
              className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
            />
          </div>

          <div>
            <label
              htmlFor="diff-cfg"
              className="flex flex-wrap justify-between gap-2 text-[15px] font-bold text-[var(--tinta)]"
            >
              <span>Escala de orientação CFG (w)</span>
              <span
                className={`tabular-nums ${
                  cfgScale > 13 ? 'text-[var(--corretor)]' : 'text-[var(--caneta)]'
                }`}
              >
                {cfgScale.toFixed(1)}{' '}
                {cfgScale > 13 ? '(saturado)' : cfgScale < 2 ? '(fraco)' : '(faixa usual)'}
              </span>
            </label>
            <input
              id="diff-cfg"
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={cfgScale}
              onChange={(e) => setCfgScale(parseFloat(e.target.value))}
              className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
            />
            <p className="m-0 mt-1 text-[15px] leading-[1.5] text-[var(--grafite)]">
              Suba a escala acima de 14 para ver as cores estourarem por excesso de extrapolação.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (t <= 0.02) setT(1);
                setAnimating((a) => !a);
              }}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-4 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              {animating ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              {animating ? 'Pausar animação' : 'Animar remoção de ruído'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAnimating(false);
                setT(1);
              }}
              className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
            >
              Voltar ao ruído
            </button>
          </div>

          <div className="space-y-3 border-t border-[var(--linha)] pt-4">
            <div className="text-[15px] font-bold text-[var(--tinta)]">
              {mode === 'flow'
                ? 'Equação do Flow Matching (Rectified Flow)'
                : 'Equação do DDPM e da orientação CFG'}
            </div>
            <div className="overflow-x-auto">
              <MathFormula
                latex={
                  mode === 'flow'
                    ? String.raw`x_t = (1-t)x_0 + t\epsilon, \qquad v_\theta(x_t, t) \approx \epsilon - x_0`
                    : String.raw`x_t = \sqrt{\bar{\alpha}_t}\, x_0 + \sqrt{1 - \bar{\alpha}_t}\, \epsilon`
                }
                display
              />
            </div>
            <div className="overflow-x-auto">
              <MathFormula
                latex={String.raw`\tilde{\epsilon}_\theta = \epsilon_\theta(x_t, \varnothing) + w \cdot \bigl(\epsilon_\theta(x_t, c) - \epsilon_\theta(x_t, \varnothing)\bigr)`}
                display
              />
            </div>
            <p className="m-0 text-[15px] leading-[1.55] text-[var(--grafite)]">
              No Flow Matching, a interpolação entre dado e ruído é uma linha reta. O campo de
              velocidade <MathFormula latex={String.raw`v_\theta`} /> varia pouco ao longo do
              caminho, o que permite gerar imagens em 8–20 passos em vez de centenas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
