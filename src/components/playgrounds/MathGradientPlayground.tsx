import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, Pause, RotateCcw, StepForward, Compass, TrendingDown } from 'lucide-react';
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
    // Anisotropic elongated valley — classic test showing why Momentum & Adam crush vanilla SGD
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
  // Gently bounded saddle-like bowl with flat ridge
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

  // Draw contour canvas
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
        const contour = Math.abs((loss * 2.5) % 1 - 0.5) < 0.035 ? 24 : 0;
        const r = Math.min(255, Math.round(14 + norm * 120 + contour));
        const g = Math.min(255, Math.round(22 + (1 - Math.abs(norm - 0.45)) * 75 + contour));
        const b = Math.min(255, Math.round(48 + (1 - norm) * 145 + contour));
        const idx = (py * W + px) * 4;
        img.data[idx] = r;
        img.data[idx + 1] = g;
        img.data[idx + 2] = b;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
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
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    drawTrail(sgd, '#f43f5e');
    drawTrail(mom, '#f59e0b');
    drawTrail(adam, '#22d3ee');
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
      // transformed vertical line (x = i, y from -3 to 3)
      lines.push({
        x1: mat.a * i + mat.b * -3,
        y1: mat.c * i + mat.d * -3,
        x2: mat.a * i + mat.b * 3,
        y2: mat.c * i + mat.d * 3,
        axis: i === 0,
      });
      // transformed horizontal line (y = i, x from -3 to 3)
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-primary">Laboratório de Matemática & Otimização</h3>
          <p className="text-sm text-secondary">
            Veja derivadas, otimizadores e transformações matriciais funcionando de verdade — sem mistério.
          </p>
        </div>
        <div className="flex rounded-xl bg-elevated p-1 border border-subtle">
          <button
            onClick={() => setSubTab('gradient')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === 'gradient'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <TrendingDown className="h-3.5 w-3.5" /> Corrida de Otimizadores
          </button>
          <button
            onClick={() => setSubTab('matrix')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === 'matrix'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Compass className="h-3.5 w-3.5" /> Matrizes & Produto Escalar
          </button>
        </div>
      </div>

      {subTab === 'gradient' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-subtle bg-surface">
              <canvas
                ref={canvasRef}
                width={420}
                height={340}
                onClick={handleCanvasClick}
                className="w-full h-[340px] cursor-crosshair block"
              />
              <div className="absolute bottom-3 left-3 rounded-lg bg-slate-950/85 px-3 py-1.5 text-[11px] text-slate-200 backdrop-blur border border-white/10">
                Clique em qualquer ponto da paisagem para escolher os pesos iniciais (w₁, w₂)
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-elevated p-3 border border-rose-500/30">
                <div className="flex items-center gap-1.5 font-semibold text-rose-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> SGD Puro
                </div>
                <div className="mt-1 font-mono text-primary">
                  Loss: {sgd.path[sgd.path.length - 1].loss.toFixed(4)}
                </div>
                <div className="text-[11px] text-muted">Passos: {sgd.t}</div>
              </div>
              <div className="rounded-xl bg-elevated p-3 border border-amber-500/30">
                <div className="flex items-center gap-1.5 font-semibold text-amber-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> SGD + Momentum
                </div>
                <div className="mt-1 font-mono text-primary">
                  Loss: {mom.path[mom.path.length - 1].loss.toFixed(4)}
                </div>
                <div className="text-[11px] text-muted">Passos: {mom.t}</div>
              </div>
              <div className="rounded-xl bg-elevated p-3 border border-cyan-500/30">
                <div className="flex items-center gap-1.5 font-semibold text-cyan-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Adam
                </div>
                <div className="mt-1 font-mono text-primary">
                  Loss: {adam.path[adam.path.length - 1].loss.toFixed(4)}
                </div>
                <div className="text-[11px] text-muted">Passos: {adam.t}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4 rounded-2xl bg-surface p-5 border border-subtle">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Paisagem de Erro (Loss Surface)
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    ['valley', 'Vale Estreito'],
                    ['multimodal', 'Mínimos Locais'],
                    ['saddle', 'Ponto de Sela'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      setSurface(id);
                      resetOptimizers(id, startPt);
                    }}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold border transition ${
                      surface === id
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
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-primary">Taxa de Aprendizado (η)</span>
                <span className="font-mono text-cyan-400">{lr.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.02}
                max={0.45}
                step={0.01}
                value={lr}
                onChange={(e) => setLr(parseFloat(e.target.value))}
                className="mt-2 w-full accent-indigo-500"
              />
              <p className="mt-1 text-[11px] text-muted">
                Experimente aumentar η acima de 0.35 no Vale Estreito para ver o SGD ziguezaguear e divergir enquanto Adam permanece estável!
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setPlaying((p) => !p)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-sm font-semibold transition"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? 'Pausar' : 'Correr!'}
              </button>
              <button
                onClick={stepAll}
                className="flex items-center gap-1.5 rounded-xl bg-elevated hover:bg-subtle px-3.5 py-2.5 text-sm font-semibold text-primary border border-subtle"
              >
                <StepForward className="h-4 w-4" /> +1 Passo
              </button>
              <button
                onClick={() => resetOptimizers()}
                className="flex items-center gap-1.5 rounded-xl bg-elevated hover:bg-subtle px-3.5 py-2.5 text-sm font-semibold text-secondary border border-subtle"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-elevated p-3.5 border border-subtle space-y-2 text-xs">
              <div className="font-semibold text-primary">Regra de Atualização (Adam)</div>
              <MathFormula
                latex={String.raw`\theta_{t+1} = \theta_t - \eta \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}`}
                display
              />
              <p className="text-secondary leading-relaxed">
                SGD dá passos proporcionais apenas ao gradiente atual. <strong>Momentum</strong> acumula velocidade como uma bola pesada. <strong>Adam</strong> adapta o passo individualmente para cada coordenada dividindo pela raiz da variância dos gradientes!
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl bg-surface p-4 border border-subtle flex items-center justify-center">
            <svg viewBox="0 0 360 360" className="w-full max-w-[360px] h-auto rounded-xl bg-slate-950/70 border border-subtle">
              {/* Original faint grid */}
              {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
                <g key={`orig-${i}`} stroke="rgba(148,163,184,0.12)" strokeWidth={1}>
                  <line x1={svgMap(i, -3).sx} y1={svgMap(i, -3).sy} x2={svgMap(i, 3).sx} y2={svgMap(i, 3).sy} />
                  <line x1={svgMap(-3, i).sx} y1={svgMap(-3, i).sy} x2={svgMap(3, i).sx} y2={svgMap(3, i).sy} />
                </g>
              ))}
              {/* Transformed grid */}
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
                    stroke={l.axis ? 'rgba(99,102,241,0.55)' : 'rgba(99,102,241,0.22)'}
                    strokeWidth={l.axis ? 1.8 : 1}
                  />
                );
              })}
              {/* Unit square transformed parallelogram */}
              <polygon
                points={[
                  svgMap(0, 0),
                  svgMap(mat.a, mat.c),
                  svgMap(mat.a + mat.b, mat.c + mat.d),
                  svgMap(mat.b, mat.d),
                ]
                  .map((p) => `${p.sx},${p.sy}`)
                  .join(' ')}
                fill="rgba(34,211,238,0.18)"
                stroke="#22d3ee"
                strokeWidth={1.5}
              />
              {/* Vector u (original) */}
              <line
                x1={180}
                y1={180}
                x2={svgMap(vecU.x, vecU.y).sx}
                y2={svgMap(vecU.x, vecU.y).sy}
                stroke="#10b981"
                strokeWidth={3}
              />
              <circle cx={svgMap(vecU.x, vecU.y).sx} cy={svgMap(vecU.x, vecU.y).sy} r={4.5} fill="#10b981" />
              {/* Vector v (original) */}
              <line
                x1={180}
                y1={180}
                x2={svgMap(vecV.x, vecV.y).sx}
                y2={svgMap(vecV.x, vecV.y).sy}
                stroke="#f59e0b"
                strokeWidth={3}
              />
              <circle cx={svgMap(vecV.x, vecV.y).sx} cy={svgMap(vecV.x, vecV.y).sy} r={4.5} fill="#f59e0b" />
              {/* Transformed A*u */}
              <line
                x1={180}
                y1={180}
                x2={svgMap(transformedU.x, transformedU.y).sx}
                y2={svgMap(transformedU.x, transformedU.y).sy}
                stroke="#f43f5e"
                strokeWidth={3}
                strokeDasharray="5,4"
              />
              <circle
                cx={svgMap(transformedU.x, transformedU.y).sx}
                cy={svgMap(transformedU.x, transformedU.y).sy}
                r={5}
                fill="#f43f5e"
              />
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-4 rounded-2xl bg-surface p-5 border border-subtle">
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Identidade', m: { a: 1, b: 0, c: 0, d: 1 } },
                { label: 'Rotação 45°', m: { a: 0.71, b: -0.71, c: 0.71, d: 0.71 } },
                { label: 'Cisalhamento', m: { a: 1, b: 0.8, c: 0, d: 1 } },
                { label: 'Colapso (det=0)', m: { a: 1, b: 1, c: 0.5, d: 0.5 } },
              ].map((p) => (
                <button
                  key={p.label}
                  onClick={() => setMat(p.m)}
                  className="rounded-lg bg-elevated hover:bg-subtle px-2.5 py-1.5 text-xs font-medium text-primary border border-subtle"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {(['a', 'b', 'c', 'd'] as const).map((k) => (
                <div key={k} className="rounded-xl bg-elevated p-3 border border-subtle">
                  <div className="flex justify-between">
                    <span className="font-mono text-muted">A[{k}]</span>
                    <span className="font-mono text-indigo-400">{mat[k].toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-1.8}
                    max={1.8}
                    step={0.05}
                    value={mat[k]}
                    onChange={(e) => setMat((prev) => ({ ...prev, [k]: parseFloat(e.target.value) }))}
                    className="mt-1.5 w-full accent-indigo-500"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-elevated p-3 border border-emerald-500/30 space-y-1.5">
                <div className="font-semibold text-emerald-400">Vetor u = ({vecU.x}, {vecU.y})</div>
                <input
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecU.x}
                  onChange={(e) => setVecU((p) => ({ ...p, x: parseFloat(e.target.value) }))}
                  className="w-full accent-emerald-500"
                />
                <input
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecU.y}
                  onChange={(e) => setVecU((p) => ({ ...p, y: parseFloat(e.target.value) }))}
                  className="w-full accent-emerald-500"
                />
              </div>
              <div className="rounded-xl bg-elevated p-3 border border-amber-500/30 space-y-1.5">
                <div className="font-semibold text-amber-400">Vetor v = ({vecV.x}, {vecV.y})</div>
                <input
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecV.x}
                  onChange={(e) => setVecV((p) => ({ ...p, x: parseFloat(e.target.value) }))}
                  className="w-full accent-amber-500"
                />
                <input
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.25}
                  value={vecV.y}
                  onChange={(e) => setVecV((p) => ({ ...p, y: parseFloat(e.target.value) }))}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
                <div className="text-muted">det(A) (Área)</div>
                <div className={`font-mono text-sm font-bold ${Math.abs(det) < 0.05 ? 'text-rose-400' : 'text-cyan-400'}`}>
                  {det.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
                <div className="text-muted">u · v</div>
                <div className="font-mono text-sm font-bold text-primary">{dotUV.toFixed(2)}</div>
              </div>
              <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
                <div className="text-muted">Cosseno ({angleDeg.toFixed(0)}°)</div>
                <div className="font-mono text-sm font-bold text-emerald-400">{cosSim.toFixed(3)}</div>
              </div>
            </div>

            <div className="text-xs text-secondary">
              Linha tracejada vermelha: <span className="font-mono text-rose-400">A·u = ({transformedU.x.toFixed(2)}, {transformedU.y.toFixed(2)})</span>. Toda camada linear de rede neural (Wx + b) deforma o espaço exatamente assim!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
