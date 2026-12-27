import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, Pause } from 'lucide-react';
import { MathFormula } from '../MathText';

interface OptState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  mx: number;
  my: number;
  sx: number;
  sy: number;
  t: number;
  path: { x: number; y: number; loss: number }[];
}

type SurfaceId = 'valley' | 'multimodal' | 'saddle';

function evalSurface(surface: SurfaceId, x: number, y: number): { loss: number; dx: number; dy: number } {
  if (surface === 'valley') {
    const loss = 0.25 * x * x + 2.8 * y * y;
    const dx = 0.5 * x;
    const dy = 5.6 * y;
    return { loss, dx, dy };
  }
  if (surface === 'multimodal') {
    const loss = 0.22 * (x * x + y * y) + 0.75 * Math.sin(1.9 * x) * Math.cos(1.9 * y) + 0.9;
    const dx = 0.44 * x + 0.75 * 1.9 * Math.cos(1.9 * x) * Math.cos(1.9 * y);
    const dy = 0.44 * y - 0.75 * 1.9 * Math.sin(1.9 * x) * Math.sin(1.9 * y);
    return { loss, dx, dy };
  }
  const loss = 0.35 * (x * x - y * y) + 0.08 * (x ** 4 + y ** 4) + 1.5;
  const dx = 0.7 * x + 0.32 * x ** 3;
  const dy = -0.7 * y + 0.32 * y ** 3;
  return { loss, dx, dy };
}

function makeInit(surface: SurfaceId, x0: number, y0: number): OptState {
  const { loss } = evalSurface(surface, x0, y0);
  return { x: x0, y: y0, vx: 0, vy: 0, mx: 0, my: 0, sx: 0, sy: 0, t: 0, path: [{ x: x0, y: y0, loss }] };
}

export const MathGradientPlayground: React.FC = () => {
  const [subTab, setSubTab] = useState<'gradient' | 'matrix'>('gradient');

  // --- Matrix Transform state ---
  const [mat, setMat] = useState({ a: 1.2, b: 0.4, c: -0.2, d: 1.1 });
  const [vecU, setVecU] = useState({ x: 2, y: 1 });
  const [vecV, setVecV] = useState({ x: 1, y: 2 });

  const det = mat.a * mat.d - mat.b * mat.c;
  const dotUV = vecU.x * vecV.x + vecU.y * vecV.y;
  const normU = Math.hypot(vecU.x, vecU.y);
  const normV = Math.hypot(vecV.x, vecV.y);
  const cosSim = normU > 0 && normV > 0 ? dotUV / (normU * normV) : 0;
  const angleDeg = (Math.acos(Math.max(-1, Math.min(1, cosSim))) * 180) / Math.PI;

  const transformedU = {
    x: mat.a * vecU.x + mat.b * vecU.y,
    y: mat.c * vecU.x + mat.d * vecU.y,
  };

  // --- Gradient Descent state ---
  const [surface, setSurface] = useState<SurfaceId>('valley');
  const [lr, setLr] = useState(0.18);
  const [playing, setPlaying] = useState(false);
  const [startPt, setStartPt] = useState({ x: -2.4, y: 1.25 });
  const [sgd, setSgd] = useState<OptState>(() => makeInit('valley', -2.4, 1.25));
  const [mom, setMom] = useState<OptState>(() => makeInit('valley', -2.4, 1.25));
  const [adam, setAdam] = useState<OptState>(() => makeInit('valley', -2.4, 1.25));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const resetOptimizers = (surf: SurfaceId = surface, pt = startPt) => {
    setPlaying(false);
    setSgd(makeInit(surf, pt.x, pt.y));
    setMom(makeInit(surf, pt.x, pt.y));
    setAdam(makeInit(surf, pt.x, pt.y));
  };

  const stepAll = () => {
    const clamp = (v: number) => Math.max(-3.2, Math.min(3.2, v));
    setSgd((prev) => {
      const { dx, dy } = evalSurface(surface, prev.x, prev.y);
      const nx = clamp(prev.x - lr * dx);
      const ny = clamp(prev.y - lr * dy);
      const { loss } = evalSurface(surface, nx, ny);
      return { ...prev, x: nx, y: ny, t: prev.t + 1, path: [...prev.path.slice(-120), { x: nx, y: ny, loss }] };
    });

    setMom((prev) => {
      const { dx, dy } = evalSurface(surface, prev.x, prev.y);
      const beta = 0.85;
      const vx = beta * prev.vx - lr * dx;
      const vy = beta * prev.vy - lr * dy;
      const nx = clamp(prev.x + vx);
      const ny = clamp(prev.y + vy);
      const { loss } = evalSurface(surface, nx, ny);
      return { ...prev, x: nx, y: ny, vx, vy, t: prev.t + 1, path: [...prev.path.slice(-120), { x: nx, y: ny, loss }] };
    });

    setAdam((prev) => {
      const { dx, dy } = evalSurface(surface, prev.x, prev.y);
      const t = prev.t + 1;
      const b1 = 0.9;
      const b2 = 0.999;
      const eps = 1e-8;
      const mx = b1 * prev.mx + (1 - b1) * dx;
      const my = b1 * prev.my + (1 - b1) * dy;
      const sx = b2 * prev.sx + (1 - b2) * dx * dx;
      const sy = b2 * prev.sy + (1 - b2) * dy * dy;
      const mHatX = mx / (1 - b1 ** t);
      const mHatY = my / (1 - b1 ** t);
      const sHatX = sx / (1 - b2 ** t);
      const sHatY = sy / (1 - b2 ** t);
      const nx = clamp(prev.x - lr * (mHatX / (Math.sqrt(sHatX) + eps)));
      const ny = clamp(prev.y - lr * (mHatY / (Math.sqrt(sHatY) + eps)));
      const { loss } = evalSurface(surface, nx, ny);
      return { ...prev, x: nx, y: ny, mx, my, sx, sy, t, path: [...prev.path.slice(-120), { x: nx, y: ny, loss }] };
    });
  };

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(stepAll, 90);
    return () => window.clearInterval(id);
  });

  // Draw contour canvas using chalkboard green topographic palette
  useEffect(() => {
    if (subTab !== 'gradient') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const img = ctx.createImageData(W, H);
    const toWorldX = (px: number) => (px / W) * 6 - 3;
    const toWorldY = (py: number) => 3 - (py / H) * 6;
    const toPxX = (wx: number) => ((wx + 3) / 6) * W;
    const toPxY = (wy: number) => ((3 - wy) / 6) * H;

    for (let py = 0; py < H; py++) {
      const wy = toWorldY(py);
      for (let px = 0; px < W; px++) {
        const wx = toWorldX(px);
        const { loss } = evalSurface(surface, wx, wy);
        const norm = Math.min(1, Math.log1p(Math.max(0, loss)) / 2.6);
        const contour = Math.abs(((loss * 2.5) % 1) - 0.5) < 0.035 ? 26 : 0;
        const r = Math.min(255, Math.round(12 + norm * 62 + contour));
        const g = Math.min(255, Math.round(38 + norm * 64 + contour));
        const b = Math.min(255, Math.round(31 + norm * 32 + contour));
        const idx = (py * W + px) * 4;
        img.data[idx] = r;
        img.data[idx + 1] = g;
        img.data[idx + 2] = b;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Axes
    ctx.strokeStyle = 'rgba(241,246,242,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();

    const drawTrail = (st: OptState, color: string) => {
      if (st.path.length > 1) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        st.path.forEach((p, idx) => {
          const px = toPxX(p.x);
          const py = toPxY(p.y);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
      const cx = toPxX(st.x);
      const cy = toPxY(st.y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0c241e';
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    drawTrail(sgd, '#ffb3ac');
    drawTrail(mom, '#f5d765');
    drawTrail(adam, '#9ec5ff');
  }, [subTab, surface, sgd, mom, adam]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * 6 - 3;
    const wy = 3 - ((e.clientY - rect.top) / rect.height) * 6;
    const pt = { x: Number(wx.toFixed(2)), y: Number(wy.toFixed(2)) };
    setStartPt(pt);
    resetOptimizers(surface, pt);
  };

  // Matrix SVG grid lines
  const gridLines = useMemo(() => {
    const lines: { x1: number; y1: number; x2: number; y2: number; axis?: boolean }[] = [];
    for (let i = -3; i <= 3; i++) {
      lines.push({
        x1: mat.a * i + mat.b * -3,
        y1: mat.c * i + mat.d * -3,
        x2: mat.a * i + mat.b * 3,
        y2: mat.c * i + mat.d * 3,
        axis: i === 0,
      });
      lines.push({
        x1: mat.a * -3 + mat.b * i,
        y1: mat.c * -3 + mat.d * i,
        x2: mat.a * 3 + mat.b * i,
        y2: mat.c * 3 + mat.d * i,
        axis: i === 0,
      });
    }
    return lines;
  }, [mat]);

  const svgMap = (x: number, y: number) => ({ sx: 180 + x * 42, sy: 180 - y * 42 });

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="m-0 text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
          Matrizes e gradiente descendente
        </h2>
        <p className="m-0 max-w-[66ch] text-[16px] leading-[1.6] text-[var(--grafite)]">
          Compare otimizadores descendo uma superfície de erro ou observe como uma matriz 2×2
          deforma vetores no plano.
        </p>

        <div
          className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--linha)] pt-1"
          role="group"
          aria-label="Modo do simulador matemático"
        >
          <button
            type="button"
            aria-pressed={subTab === 'gradient'}
            onClick={() => setSubTab('gradient')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2 text-[16px] ${
              subTab === 'gradient'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Corrida de otimizadores
          </button>
          <button
            type="button"
            aria-pressed={subTab === 'matrix'}
            onClick={() => setSubTab('matrix')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2 text-[16px] ${
              subTab === 'matrix'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Matrizes e produto escalar
          </button>
        </div>
      </div>

      {subTab === 'gradient' ? (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-7 min-w-0">
            <div className="overflow-hidden rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--chart-bg)]">
              <canvas
                ref={canvasRef}
                width={420}
                height={340}
                onClick={handleCanvasClick}
                aria-label="Superfície de erro interativa. Clique para escolher o ponto inicial."
                className="block h-[300px] sm:h-[340px] w-full cursor-crosshair"
              />
              <p className="m-0 border-t border-[var(--codigo-borda)] bg-[var(--codigo-cabecalho)] px-3.5 py-2 text-[15px] text-[var(--codigo-suave)]">
                Clique em qualquer ponto do mapa para escolher os pesos iniciais (w₁, w₂).
              </p>
            </div>

            <dl className="m-0 grid grid-cols-1 gap-4 border-y border-[var(--linha)] py-3.5 sm:grid-cols-3">
              <div>
                <dt className="flex items-center gap-2 text-[15px] font-bold text-[var(--chart-4)]">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[var(--chart-4)]"
                    aria-hidden="true"
                  />
                  SGD puro
                </dt>
                <dd className="m-0 mt-1 text-[16px] tabular-nums text-[var(--tinta)]">
                  Erro: <strong>{sgd.path[sgd.path.length - 1].loss.toFixed(4)}</strong>
                </dd>
                <dd className="m-0 text-[15px] tabular-nums text-[var(--grafite)]">
                  Passos: {sgd.t}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-[15px] font-bold text-[var(--chart-3)]">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[var(--chart-3)]"
                    aria-hidden="true"
                  />
                  SGD com Momentum
                </dt>
                <dd className="m-0 mt-1 text-[16px] tabular-nums text-[var(--tinta)]">
                  Erro: <strong>{mom.path[mom.path.length - 1].loss.toFixed(4)}</strong>
                </dd>
                <dd className="m-0 text-[15px] tabular-nums text-[var(--grafite)]">
                  Passos: {mom.t}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-[15px] font-bold text-[var(--chart-2)]">
                  <span
                    className="inline-block h-3 w-3 shrink-0 rounded-[2px] bg-[var(--chart-2)]"
                    aria-hidden="true"
                  />
                  Adam
                </dt>
                <dd className="m-0 mt-1 text-[16px] tabular-nums text-[var(--tinta)]">
                  Erro: <strong>{adam.path[adam.path.length - 1].loss.toFixed(4)}</strong>
                </dd>
                <dd className="m-0 text-[15px] tabular-nums text-[var(--grafite)]">
                  Passos: {adam.t}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-5 lg:col-span-5 min-w-0">
            <div className="space-y-2">
              <div className="text-[15px] font-bold text-[var(--tinta)]">Superfície de erro</div>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Escolher superfície">
                {(
                  [
                    ['valley', 'Vale estreito'],
                    ['multimodal', 'Vários mínimos'],
                    ['saddle', 'Ponto de sela'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={surface === id}
                    onClick={() => {
                      setSurface(id);
                      resetOptimizers(id, startPt);
                    }}
                    className={`cursor-pointer rounded-[4px] px-2.5 py-2 text-[15px] ${
                      surface === id
                        ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                        : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="grad-lr"
                className="flex items-baseline justify-between gap-2 text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Taxa de aprendizado (η)</span>
                <span className="tabular-nums text-[var(--caneta)]">{lr.toFixed(2)}</span>
              </label>
              <input
                id="grad-lr"
                type="range"
                min={0.02}
                max={0.45}
                step={0.01}
                value={lr}
                onChange={(e) => setLr(parseFloat(e.target.value))}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
              <p className="m-0 mt-1 text-[15px] leading-[1.5] text-[var(--grafite)]">
                Aumente η acima de 0,35 no vale estreito para ver o SGD oscilar enquanto o Adam
                permanece estável.
              </p>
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
                {playing ? 'Pausar' : 'Iniciar corrida'}
              </button>
              <button
                type="button"
                onClick={stepAll}
                className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-2.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
              >
                +1 passo
              </button>
              <button
                type="button"
                onClick={() => resetOptimizers()}
                className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-2.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
              >
                Reiniciar
              </button>
            </div>

            <div className="space-y-2 border-t border-[var(--linha)] pt-4">
              <div className="text-[15px] font-bold text-[var(--tinta)]">
                Regra de atualização do Adam
              </div>
              <div className="overflow-x-auto py-1">
                <MathFormula
                  latex={String.raw`\theta_{t+1} = \theta_t - \eta \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}`}
                  display
                />
              </div>
              <p className="m-0 text-[15px] leading-[1.55] text-[var(--grafite)]">
                O SGD anda proporcionalmente ao gradiente atual. O Momentum acumula velocidade ao
                longo dos passos. O Adam ajusta o tamanho do passo em cada coordenada pela média
                móvel dos gradientes e dos seus quadrados.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 flex justify-center min-w-0">
            <svg
              viewBox="0 0 360 360"
              role="img"
              aria-label="Transformação linear 2 por 2 aplicada à grade e aos vetores u e v"
              className="w-full max-w-[380px] h-auto rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--chart-bg)]"
            >
              {/* Grade original */}
              {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
                <g key={`orig-${i}`} stroke="rgba(241,246,242,0.14)" strokeWidth={1}>
                  <line
                    x1={svgMap(i, -3).sx}
                    y1={svgMap(i, -3).sy}
                    x2={svgMap(i, 3).sx}
                    y2={svgMap(i, 3).sy}
                  />
                  <line
                    x1={svgMap(-3, i).sx}
                    y1={svgMap(-3, i).sy}
                    x2={svgMap(3, i).sx}
                    y2={svgMap(3, i).sy}
                  />
                </g>
              ))}
              {/* Grade transformada */}
              {gridLines.map((l, idx) => {
                const p1 = svgMap(l.x1, l.y1);
                const p2 = svgMap(l.x2, l.y2);
                return (
                  <line
                    key={idx}
                    x1={p1.sx}
                    y1={p1.sy}
                    x2={p2.sx}
                    y2={p2.sy}
                    stroke={l.axis ? 'rgba(245,215,101,0.58)' : 'rgba(245,215,101,0.22)'}
                    strokeWidth={l.axis ? 1.8 : 1}
                  />
                );
              })}
              {/* Quadrado unitário transformado */}
              <polygon
                points={[
                  svgMap(0, 0),
                  svgMap(mat.a, mat.c),
                  svgMap(mat.a + mat.b, mat.c + mat.d),
                  svgMap(mat.b, mat.d),
                ]
                  .map((p) => `${p.sx},${p.sy}`)
                  .join(' ')}
                fill="rgba(156,224,190,0.20)"
                stroke="#9ce0be"
                strokeWidth={1.5}
              />
              {/* Vetor u */}
              <line
                x1={180}
                y1={180}
                x2={svgMap(vecU.x, vecU.y).sx}
                y2={svgMap(vecU.x, vecU.y).sy}
                stroke="#9ce0be"
                strokeWidth={3}
              />
              <circle
                cx={svgMap(vecU.x, vecU.y).sx}
                cy={svgMap(vecU.x, vecU.y).sy}
                r={4.5}
                fill="#9ce0be"
              />
              {/* Vetor v */}
              <line
                x1={180}
                y1={180}
                x2={svgMap(vecV.x, vecV.y).sx}
                y2={svgMap(vecV.x, vecV.y).sy}
                stroke="#f5d765"
                strokeWidth={3}
              />
              <circle
                cx={svgMap(vecV.x, vecV.y).sx}
                cy={svgMap(vecV.x, vecV.y).sy}
                r={4.5}
                fill="#f5d765"
              />
              {/* Vetor transformado A*u */}
              <line
                x1={180}
                y1={180}
                x2={svgMap(transformedU.x, transformedU.y).sx}
                y2={svgMap(transformedU.x, transformedU.y).sy}
                stroke="#ffb3ac"
                strokeWidth={3}
                strokeDasharray="5,4"
              />
              <circle
                cx={svgMap(transformedU.x, transformedU.y).sx}
                cy={svgMap(transformedU.x, transformedU.y).sy}
                r={5}
                fill="#ffb3ac"
              />
            </svg>
          </div>

          <div className="space-y-5 lg:col-span-6 min-w-0">
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Identidade', m: { a: 1, b: 0, c: 0, d: 1 } },
                { label: 'Rotação 45°', m: { a: 0.71, b: -0.71, c: 0.71, d: 0.71 } },
                { label: 'Cisalhamento', m: { a: 1, b: 0.8, c: 0, d: 1 } },
                { label: 'Colapso (det = 0)', m: { a: 1, b: 1, c: 0.5, d: 0.5 } },
              ].map((p) => (
                <button
                  type="button"
                  key={p.label}
                  onClick={() => setMat(p.m)}
                  className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3 py-1.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-[var(--linha)] pt-4">
              {(['a', 'b', 'c', 'd'] as const).map((k) => (
                <div key={k}>
                  <label
                    htmlFor={`mat-${k}`}
                    className="flex justify-between text-[15px] text-[var(--tinta)]"
                  >
                    <span className="font-mono font-semibold">A[{k}]</span>
                    <span className="tabular-nums font-bold text-[var(--caneta)]">
                      {mat[k].toFixed(2)}
                    </span>
                  </label>
                  <input
                    id={`mat-${k}`}
                    type="range"
                    min={-1.8}
                    max={1.8}
                    step={0.05}
                    value={mat[k]}
                    onChange={(e) =>
                      setMat((prev) => ({ ...prev, [k]: parseFloat(e.target.value) }))
                    }
                    className="mt-1 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--linha)] pt-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="text-[15px] font-bold text-[var(--chart-1)] tabular-nums">
                  Vetor u = ({vecU.x}, {vecU.y})
                </div>
                <input
                  type="range"
                  aria-label="Coordenada x do vetor u"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecU.x}
                  onChange={(e) => setVecU((p) => ({ ...p, x: parseFloat(e.target.value) }))}
                  className="block h-8 w-full cursor-pointer accent-[var(--caneta)]"
                />
                <input
                  type="range"
                  aria-label="Coordenada y do vetor u"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecU.y}
                  onChange={(e) => setVecU((p) => ({ ...p, y: parseFloat(e.target.value) }))}
                  className="block h-8 w-full cursor-pointer accent-[var(--caneta)]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="text-[15px] font-bold text-[var(--chart-3)] tabular-nums">
                  Vetor v = ({vecV.x}, {vecV.y})
                </div>
                <input
                  type="range"
                  aria-label="Coordenada x do vetor v"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecV.x}
                  onChange={(e) => setVecV((p) => ({ ...p, x: parseFloat(e.target.value) }))}
                  className="block h-8 w-full cursor-pointer accent-[var(--caneta)]"
                />
                <input
                  type="range"
                  aria-label="Coordenada y do vetor v"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecV.y}
                  onChange={(e) => setVecV((p) => ({ ...p, y: parseFloat(e.target.value) }))}
                  className="block h-8 w-full cursor-pointer accent-[var(--caneta)]"
                />
              </div>
            </div>

            <dl className="m-0 grid grid-cols-3 gap-3 border-y border-[var(--linha)] py-3.5">
              <div>
                <dt className="text-[15px] text-[var(--grafite)]">det(A) (área)</dt>
                <dd
                  className={`m-0 mt-0.5 text-[20px] font-extrabold tabular-nums ${
                    Math.abs(det) < 0.05 ? 'text-[var(--corretor)]' : 'text-[var(--chart-2)]'
                  }`}
                >
                  {det.toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-[15px] text-[var(--grafite)]">Produto u · v</dt>
                <dd className="m-0 mt-0.5 text-[20px] font-extrabold tabular-nums text-[var(--tinta)]">
                  {dotUV.toFixed(2)}
                </dd>
              </div>
              <div>
                <dt className="text-[15px] text-[var(--grafite)]">
                  Cosseno ({angleDeg.toFixed(0)}°)
                </dt>
                <dd className="m-0 mt-0.5 text-[20px] font-extrabold tabular-nums text-[var(--chart-1)]">
                  {cosSim.toFixed(3)}
                </dd>
              </div>
            </dl>

            <p className="m-0 text-[15px] leading-[1.55] text-[var(--grafite)]">
              Linha tracejada:{' '}
              <span className="font-mono font-semibold text-[var(--chart-4)]">
                A·u = ({transformedU.x.toFixed(2)}, {transformedU.y.toFixed(2)})
              </span>
              . Uma camada linear de rede neural (Wx + b) deforma o espaço dessa forma.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
