import React, { useState, useMemo } from 'react';
import { Eye, Layers, Dices } from 'lucide-react';
import { MathFormula } from '../MathText';

const PRESET_SENTENCES = [
  {
    label: 'Pronome & Referência',
    tokens: ['O', 'gato', 'que', 'o', 'cão', 'viu', 'dormiu'],
    // Hand-crafted meaningful 4D semantic Q/K embeddings so attention patterns are realistic & educational
    vecs: [
      [0.2, 0.1, 0.9, 0.1],
      [1.4, 0.9, 0.2, 0.8],
      [0.4, 0.2, 0.8, 0.4],
      [0.2, 0.1, 0.9, 0.1],
      [1.1, -0.4, 0.2, 0.6],
      [0.7, -0.3, 0.4, 0.9],
      [1.3, 1.0, 0.1, 0.7],
    ],
  },
  {
    label: 'Desambiguação ("banco")',
    tokens: ['Ele', 'sentou', 'no', 'banco', 'da', 'praça', 'verde'],
    vecs: [
      [0.8, 0.2, 0.5, 0.3],
      [1.1, 0.9, 0.2, 0.4],
      [0.2, 0.3, 0.8, 0.1],
      [0.9, 1.2, 0.3, 0.8],
      [0.2, 0.3, 0.9, 0.2],
      [0.6, 1.3, 0.2, 1.1],
      [0.3, 0.9, 0.2, 1.2],
    ],
  },
];

const NEXT_TOKEN_CANDIDATES = [
  { token: 'transformar', logit: 4.8 },
  { token: 'automatizar', logit: 4.3 },
  { token: 'redefinir', logit: 3.7 },
  { token: 'acelerar', logit: 3.1 },
  { token: 'compor', logit: 2.2 },
  { token: 'sonhar', logit: 1.5 },
  { token: 'cozinhar', logit: 0.4 },
  { token: 'abacaxi', logit: -1.4 },
];

// Educational mini-BPE tokenizer
const BPE_VOCAB = [
  'inteligência', 'artificial', 'transform', 'atenção', 'modelo', 'neural', 'rede',
  'ação', 'mento', 'idade', 'ção', 'ing', 'er', 'ar', 'de', 'da', 'do', 'em', 'os', 'as',
  'un', 're', 'pre', 'sub', 'tok', 'en', 'ai', 'ia', 'll', 'ms',
];

function demoBpeTokenize(text: string): { piece: string; id: number }[] {
  const words = text.split(/(\s+)/).filter(Boolean);
  const out: { piece: string; id: number }[] = [];
  const hashId = (s: string) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h % 49000) + 256;
  };

  for (const w of words) {
    if (/^\s+$/.test(w)) continue;
    let rem = w;
    while (rem.length > 0) {
      const lower = rem.toLowerCase();
      let matched = '';
      for (const vocab of BPE_VOCAB) {
        if (lower.startsWith(vocab) && vocab.length > matched.length) {
          matched = rem.slice(0, vocab.length);
        }
      }
      if (matched) {
        out.push({ piece: matched, id: hashId(matched.toLowerCase()) });
        rem = rem.slice(matched.length);
      } else {
        const chunkLen = Math.min(rem.length, rem.length > 5 ? 3 : rem.length);
        const piece = rem.slice(0, chunkLen);
        out.push({ piece, id: hashId(piece.toLowerCase()) });
        rem = rem.slice(chunkLen);
      }
    }
  }
  return out;
}

export const TransformerXRayPlayground: React.FC = () => {
  const [tab, setTab] = useState<'attention' | 'sampling' | 'bpe'>('attention');

  // Attention state
  const [sentIdx, setSentIdx] = useState(0);
  const [causalMask, setCausalMask] = useState(true);
  const [scaleTemp, setScaleTemp] = useState(1.0);
  const [selectedRow, setSelectedRow] = useState(6);

  // Sampling state
  const [temperature, setTemperature] = useState(0.8);
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(0.9);
  const [sampledHistory, setSampledHistory] = useState<string[]>([]);

  // BPE state
  const [bpeText, setBpeText] = useState(
    'A inteligência artificial usa atenção multi-cabeça para transformar tokens em significado!'
  );

  const sentence = PRESET_SENTENCES[sentIdx];

  const attnMatrix = useMemo(() => {
    const N = sentence.tokens.length;
    const dk = 4;
    const denom = Math.sqrt(dk) * scaleTemp;
    return Array.from({ length: N }, (_, i) => {
      const scores = Array.from({ length: N }, (_, j) => {
        if (causalMask && j > i) return -1e9;
        let dot = 0;
        for (let d = 0; d < dk; d++) dot += sentence.vecs[i][d] * sentence.vecs[j][d];
        return dot / denom;
      });
      const maxS = Math.max(...scores);
      const exps = scores.map((s) => (s < -1e8 ? 0 : Math.exp(s - maxS)));
      const sum = exps.reduce((a, b) => a + b, 0) || 1;
      return exps.map((e) => e / sum);
    });
  }, [sentence, causalMask, scaleTemp]);

  const samplingData = useMemo(() => {
    const scaled = NEXT_TOKEN_CANDIDATES.map((c) => ({
      ...c,
      scaledLogit: c.logit / Math.max(0.05, temperature),
    }));
    const maxL = Math.max(...scaled.map((s) => s.scaledLogit));
    const exps = scaled.map((s) => Math.exp(s.scaledLogit - maxL));
    const sumExp = exps.reduce((a, b) => a + b, 0);
    const rawProbs = scaled
      .map((s, idx) => ({ ...s, rawProb: exps[idx] / sumExp }))
      .sort((a, b) => b.rawProb - a.rawProb);

    let cum = 0;
    const filtered = rawProbs.map((item, idx) => {
      const keepK = idx < topK;
      const keepP = idx === 0 || cum < topP;
      cum += item.rawProb;
      return { ...item, kept: keepK && keepP };
    });

    const keptSum = filtered.reduce((acc, item) => acc + (item.kept ? item.rawProb : 0), 0) || 1;
    return filtered.map((item) => ({
      ...item,
      finalProb: item.kept ? item.rawProb / keptSum : 0,
    }));
  }, [temperature, topK, topP]);

  const drawSample = () => {
    const r = Math.random();
    let acc = 0;
    let chosen = samplingData[0].token;
    for (const item of samplingData) {
      acc += item.finalProb;
      if (r <= acc) {
        chosen = item.token;
        break;
      }
    }
    setSampledHistory((prev) => [chosen, ...prev].slice(0, 8));
  };

  const bpeTokens = useMemo(() => demoBpeTokenize(bpeText), [bpeText]);

  const tokenPalette = [
    'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    'bg-amber-500/20 text-amber-300 border-amber-500/40',
    'bg-rose-500/20 text-rose-300 border-rose-500/40',
    'bg-violet-500/20 text-violet-300 border-violet-500/40',
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-primary">Raio-X do Transformer & LLM</h3>
          <p className="text-sm text-secondary">
            Explore Self-Attention (Q, K, V), Máscara Causal, Amostragem (Temp/Top-k/Top-p) e Tokenização BPE.
          </p>
        </div>
        <div className="flex rounded-xl bg-elevated p-1 border border-subtle">
          <button
            onClick={() => setTab('attention')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'attention' ? 'bg-indigo-600 text-white' : 'text-secondary hover:text-primary'
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Self-Attention
          </button>
          <button
            onClick={() => setTab('sampling')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'sampling' ? 'bg-indigo-600 text-white' : 'text-secondary hover:text-primary'
            }`}
          >
            <Dices className="h-3.5 w-3.5" /> Amostragem
          </button>
          <button
            onClick={() => setTab('bpe')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'bpe' ? 'bg-indigo-600 text-white' : 'text-secondary hover:text-primary'
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> Tokenizador BPE
          </button>
        </div>
      </div>

      {tab === 'attention' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl bg-surface p-5 border border-subtle overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="text-xs font-semibold text-muted uppercase tracking-wider">
                Matriz de Atenção softmax(QKᵀ / √dₖ)
              </div>
              <div className="flex gap-1.5">
                {PRESET_SENTENCES.map((s, idx) => (
                  <button
                    key={s.label}
                    onClick={() => {
                      setSentIdx(idx);
                      setSelectedRow(s.tokens.length - 1);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                      sentIdx === idx
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                        : 'bg-elevated border-subtle text-secondary'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <table className="w-full border-separate border-spacing-1 text-xs">
              <thead>
                <tr>
                  <th className="text-left text-muted font-mono p-1">Q \ K</th>
                  {sentence.tokens.map((tok, j) => (
                    <th key={j} className="font-mono text-cyan-400 p-1 text-center">
                      {tok}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sentence.tokens.map((tok, i) => (
                  <tr
                    key={i}
                    onClick={() => setSelectedRow(i)}
                    className={`cursor-pointer ${selectedRow === i ? 'ring-1 ring-indigo-400 rounded' : ''}`}
                  >
                    <td className="font-mono font-semibold text-primary pr-2 py-1">{tok}</td>
                    {attnMatrix[i].map((w, j) => {
                      const masked = causalMask && j > i;
                      const clampedW = Math.max(0, Math.min(1, w));
                      const isHighWeight = clampedW >= 0.55;
                      const bgAlpha = isHighWeight
                        ? 0.82 + ((clampedW - 0.55) / 0.45) * 0.18
                        : 0.06 + (clampedW / 0.55) * 0.54;
                      const textClass = masked
                        ? 'text-muted'
                        : isHighWeight
                        ? 'text-white font-bold'
                        : clampedW > 0.28
                        ? 'text-primary font-semibold'
                        : 'text-primary';
                      return (
                        <td
                          key={j}
                          style={
                            masked
                              ? undefined
                              : { backgroundColor: `rgba(67, 56, 202, ${bgAlpha.toFixed(3)})` }
                          }
                          className={`rounded-md p-2 text-center font-mono transition ${
                            masked ? 'bg-elevated' : ''
                          }`}
                        >
                          <span className={textClass}>
                            {masked ? '−∞' : `${(w * 100).toFixed(0)}%`}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 space-y-4 rounded-2xl bg-surface p-5 border border-subtle">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-primary">Máscara Causal (Modo GPT Decoder)</div>
                <div className="text-[11px] text-muted">Impede o token i de "colar" olhando tokens futuros j &gt; i.</div>
              </div>
              <button
                onClick={() => setCausalMask((c) => !c)}
                className={`rounded-full px-3 py-1 text-xs font-bold border transition ${
                  causalMask
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-elevated border-subtle text-secondary'
                }`}
              >
                {causalMask ? 'ATIVADA' : 'DESATIVADA'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-primary">Escala de Temperatura da Atenção</span>
                <span className="font-mono text-cyan-400">{scaleTemp.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={2.5}
                step={0.05}
                value={scaleTemp}
                onChange={(e) => setScaleTemp(parseFloat(e.target.value))}
                className="mt-2 w-full accent-indigo-500"
              />
            </div>

            <div className="rounded-xl bg-elevated p-3.5 border border-subtle space-y-2">
              <div className="text-xs font-semibold text-primary">
                Foco do token Query: <span className="text-indigo-400 font-mono">"{sentence.tokens[selectedRow]}"</span>
              </div>
              <div className="space-y-1.5">
                {sentence.tokens.map((tok, j) => {
                  const weight = attnMatrix[selectedRow]?.[j] ?? 0;
                  return (
                    <div key={j} className="flex items-center gap-2 text-xs">
                      <span className="w-16 font-mono text-secondary truncate">{tok}</span>
                      <div className="flex-1 h-2.5 rounded-full bg-canvas overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all"
                          style={{ width: `${weight * 100}%` }}
                        />
                      </div>
                      <span className="w-10 text-right font-mono text-primary">{(weight * 100).toFixed(0)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-elevated p-3 border border-subtle">
              <MathFormula
                latex={String.raw`\text{Attention}(Q,K,V) = \text{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}} + M\right)V`}
                display
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'sampling' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl bg-surface p-5 border border-subtle space-y-4">
            <div className="rounded-xl bg-elevated p-3.5 border border-subtle font-mono text-sm">
              <span className="text-muted">Prompt:</span>{' '}
              <span className="text-primary">"A inteligência artificial vai</span>{' '}
              <span className="rounded bg-indigo-500/25 px-1.5 py-0.5 text-indigo-300 border border-indigo-400/40">
                {sampledHistory[0] || '___'}
              </span>
              <span className="text-primary">"</span>
            </div>

            <div className="space-y-2.5">
              {samplingData.map((item) => (
                <div key={item.token} className={`space-y-1 transition ${item.kept ? 'opacity-100' : 'opacity-35'}`}>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-primary font-semibold">
                      {item.token}{' '}
                      <span className="text-muted font-normal">(logit {item.logit.toFixed(1)})</span>
                    </span>
                    <span className={item.kept ? 'text-cyan-400 font-bold' : 'text-rose-400 line-through'}>
                      {(item.finalProb * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-elevated overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        item.kept ? 'bg-gradient-to-r from-indigo-500 to-cyan-400' : 'bg-slate-600'
                      }`}
                      style={{ width: `${Math.max(item.kept ? item.finalProb * 100 : item.rawProb * 100, 1)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-surface p-5 border border-subtle space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-primary">Temperatura (T)</span>
                <span className="font-mono text-amber-400">{temperature.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={2.2}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="mt-1.5 w-full accent-amber-500"
              />
              <p className="text-[11px] text-muted mt-1">
                T → 0 fica determinístico (Greedy); T &gt; 1.2 achata probabilidades e aumenta criatividade/caos.
              </p>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-primary">Top-k</span>
                <span className="font-mono text-indigo-400">{topK} tokens</span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={topK}
                onChange={(e) => setTopK(parseInt(e.target.value, 10))}
                className="mt-1.5 w-full accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-primary">Top-p (Nucleus Sampling)</span>
                <span className="font-mono text-cyan-400">{topP.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1.0}
                step={0.05}
                value={topP}
                onChange={(e) => setTopP(parseFloat(e.target.value))}
                className="mt-1.5 w-full accent-cyan-500"
              />
            </div>

            <button
              onClick={drawSample}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-sm font-semibold transition"
            >
              <Dices className="h-4 w-4" /> Amostrar Próximo Token!
            </button>

            {sampledHistory.length > 0 && (
              <div className="rounded-xl bg-elevated p-3 border border-subtle">
                <div className="text-[11px] text-muted mb-1.5">Últimas amostras sorteadas:</div>
                <div className="flex flex-wrap gap-1.5">
                  {sampledHistory.map((tok, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-xs text-indigo-300 border border-indigo-500/30"
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'bpe' && (
        <div className="rounded-2xl bg-surface p-5 border border-subtle space-y-4">
          <div>
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">
              Digite qualquer frase para tokenizar (Simulador BPE Subword)
            </label>
            <textarea
              value={bpeText}
              onChange={(e) => setBpeText(e.target.value)}
              rows={3}
              className="mt-2 w-full rounded-xl bg-elevated border border-subtle p-3 text-sm text-primary focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap gap-3 text-xs font-mono">
            <span className="rounded-lg bg-elevated px-3 py-1.5 border border-subtle">
              Caracteres: <strong className="text-primary">{bpeText.length}</strong>
            </span>
            <span className="rounded-lg bg-elevated px-3 py-1.5 border border-subtle">
              Tokens: <strong className="text-cyan-400">{bpeTokens.length}</strong>
            </span>
            <span className="rounded-lg bg-elevated px-3 py-1.5 border border-subtle">
              Compressão:{' '}
              <strong className="text-emerald-400">
                {bpeTokens.length > 0 ? (bpeText.length / bpeTokens.length).toFixed(2) : '0'} chars/token
              </strong>
            </span>
          </div>

          <div className="rounded-xl bg-elevated p-4 border border-subtle flex flex-wrap gap-2">
            {bpeTokens.map((t, idx) => (
              <div
                key={idx}
                className={`rounded-lg px-2.5 py-1.5 border text-xs font-mono flex flex-col items-center ${
                  tokenPalette[idx % tokenPalette.length]
                }`}
              >
                <span className="font-semibold">{t.piece}</span>
                <span className="text-[10px] opacity-75">#{t.id}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-secondary leading-relaxed">
            <strong>Por que LLMs às vezes erram quantos "r" existem em "strawberry"?</strong> Porque o modelo nunca enxerga letras soltas diretamente — ele enxerga <em>IDs de subpalavras</em> como <code>[#4218, #1904]</code>!
          </p>
        </div>
      )}
    </div>
  );
};
