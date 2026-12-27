import React, { useState, useMemo } from 'react';
import { MathFormula } from '../MathText';

const PRESET_SENTENCES = [
  {
    label: 'Pronome e referência',
    tokens: ['O', 'gato', 'que', 'o', 'cão', 'viu', 'dormiu'],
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

function getAttentionCellVars(masked: boolean, weight: number): { backgroundColor: string; color: string } {
  if (masked) {
    return { backgroundColor: 'var(--attn-mask-bg)', color: 'var(--attn-mask-fg)' };
  }
  const w = Math.max(0, Math.min(1, weight));
  if (w >= 0.68) return { backgroundColor: 'var(--attn-4-bg)', color: 'var(--attn-4-fg)' };
  if (w >= 0.45) return { backgroundColor: 'var(--attn-3-bg)', color: 'var(--attn-3-fg)' };
  if (w >= 0.28) return { backgroundColor: 'var(--attn-2-bg)', color: 'var(--attn-2-fg)' };
  if (w >= 0.12) return { backgroundColor: 'var(--attn-1-bg)', color: 'var(--attn-1-fg)' };
  return { backgroundColor: 'var(--attn-0-bg)', color: 'var(--attn-0-fg)' };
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
    'A inteligência artificial usa atenção multi-cabeça para transformar tokens em significado.'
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

  const tokenStyles = [
    'bg-[var(--papel-suave)] border-[var(--linha-forte)]',
    'bg-[var(--acerto-bg)] border-[var(--acerto-borda)]',
    'bg-[var(--papel)] border-[var(--linha-forte)]',
    'bg-[var(--papel-escuro)] border-[var(--linha-forte)]',
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="m-0 text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
          Atenção, amostragem e tokens
        </h2>
        <p className="m-0 max-w-[66ch] text-[16px] leading-[1.6] text-[var(--grafite)]">
          Veja os pesos da matriz de Self-Attention, teste temperatura com Top-k e Top-p e observe
          como uma frase é dividida em subpalavras no BPE.
        </p>

        <div
          className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--linha)] pt-1"
          role="group"
          aria-label="Modo do simulador Transformer"
        >
          <button
            type="button"
            aria-pressed={tab === 'attention'}
            onClick={() => setTab('attention')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2 text-[16px] ${
              tab === 'attention'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Self-Attention
          </button>
          <button
            type="button"
            aria-pressed={tab === 'sampling'}
            onClick={() => setTab('sampling')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2 text-[16px] ${
              tab === 'sampling'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Amostragem
          </button>
          <button
            type="button"
            aria-pressed={tab === 'bpe'}
            onClick={() => setTab('bpe')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2 text-[16px] ${
              tab === 'bpe'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Tokenizador BPE
          </button>
        </div>
      </div>

      {tab === 'attention' && (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-7 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[15px] font-bold text-[var(--tinta)]">
                Matriz softmax(QKᵀ / √dₖ). Clique em uma linha para ver os pesos.
              </div>
              <div className="flex flex-wrap gap-2">
                {PRESET_SENTENCES.map((s, idx) => (
                  <button
                    type="button"
                    key={s.label}
                    aria-pressed={sentIdx === idx}
                    onClick={() => {
                      setSentIdx(idx);
                      setSelectedRow(s.tokens.length - 1);
                    }}
                    className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[15px] ${
                      sentIdx === idx
                        ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                        : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-w-full overflow-x-auto pb-1">
              <table className="w-full border-separate border-spacing-1 text-[15px]">
                <thead>
                  <tr>
                    <th className="p-1.5 text-left font-mono text-[15px] text-[var(--grafite)]">
                      Q \ K
                    </th>
                    {sentence.tokens.map((tok, j) => (
                      <th
                        key={j}
                        className="p-1.5 text-center font-mono text-[15px] font-bold text-[var(--tinta)]"
                      >
                        {tok}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sentence.tokens.map((tok, i) => {
                    const isRowSelected = selectedRow === i;
                    return (
                      <tr
                        key={i}
                        onClick={() => setSelectedRow(i)}
                        className="cursor-pointer"
                      >
                        <th
                          scope="row"
                          className={`border-l-[3px] py-1.5 pl-2 pr-2 text-left font-mono text-[15px] ${
                            isRowSelected
                              ? 'border-[var(--caneta)] font-extrabold text-[var(--caneta)]'
                              : 'border-transparent font-semibold text-[var(--tinta)]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedRow(i)}
                            className="cursor-pointer border-0 bg-transparent p-0 font-mono text-left text-inherit"
                          >
                            {tok}
                          </button>
                        </th>
                        {attnMatrix[i].map((w, j) => {
                          const masked = causalMask && j > i;
                          const cellColors = getAttentionCellVars(masked, w);
                          return (
                            <td
                              key={j}
                              style={cellColors}
                              className={`rounded-[4px] border p-2 text-center font-mono text-[15px] tabular-nums ${
                                isRowSelected
                                  ? 'border-[var(--caneta)] font-bold'
                                  : 'border-[var(--linha)] font-semibold'
                              }`}
                            >
                              {masked ? '−∞' : `${(w * 100).toFixed(0)}%`}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--linha)] pb-4">
              <div className="min-w-0 flex-1">
                <div className="text-[16px] font-bold text-[var(--tinta)]">
                  Máscara causal (modo decoder)
                </div>
                <p className="m-0 mt-0.5 text-[15px] leading-[1.45] text-[var(--grafite)]">
                  Impede o token i de olhar tokens futuros (j &gt; i).
                </p>
              </div>
              <button
                type="button"
                aria-pressed={causalMask}
                onClick={() => setCausalMask((c) => !c)}
                className={`cursor-pointer rounded-[4px] px-3.5 py-1.5 text-[15px] font-bold ${
                  causalMask
                    ? 'border-2 border-[var(--acerto-borda)] bg-[var(--acerto-bg)] text-[var(--tinta)]'
                    : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)]'
                }`}
              >
                {causalMask ? 'Ativada' : 'Desativada'}
              </button>
            </div>

            <div>
              <label
                htmlFor="attn-temp"
                className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Temperatura da atenção</span>
                <span className="tabular-nums text-[var(--caneta)]">{scaleTemp.toFixed(2)}×</span>
              </label>
              <input
                id="attn-temp"
                type="range"
                min={0.25}
                max={2.5}
                step={0.05}
                value={scaleTemp}
                onChange={(e) => setScaleTemp(parseFloat(e.target.value))}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
            </div>

            <div className="space-y-2.5 border-t border-[var(--linha)] pt-4">
              <div className="text-[16px] font-bold text-[var(--tinta)]">
                Distribuição do token Query:{' '}
                <span className="font-mono text-[var(--caneta)]">
                  &quot;{sentence.tokens[selectedRow]}&quot;
                </span>
              </div>
              <div className="space-y-2">
                {sentence.tokens.map((tok, j) => {
                  const weight = attnMatrix[selectedRow]?.[j] ?? 0;
                  return (
                    <div key={j} className="flex items-center gap-2.5 text-[15px]">
                      <span className="w-20 shrink-0 truncate font-mono text-[var(--tinta)]">
                        {tok}
                      </span>
                      <div className="h-3 flex-1 overflow-hidden rounded-[4px] border border-[var(--linha)] bg-[var(--papel-suave)]">
                        <div
                          className="h-full bg-[var(--btn-primary-bg)]"
                          style={{ width: `${weight * 100}%` }}
                        />
                      </div>
                      <span className="w-12 shrink-0 text-right tabular-nums font-semibold text-[var(--tinta)]">
                        {(weight * 100).toFixed(0)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto border-t border-[var(--linha)] pt-4">
              <MathFormula
                latex={String.raw`\text{Attention}(Q,K,V) = \text{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}} + M\right)V`}
                display
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'sampling' && (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-7 min-w-0">
            <div className="border-l-[3px] border-[var(--caneta)] pl-4 py-1 text-[17px] leading-[1.55] text-[var(--tinta)]">
              <span className="text-[var(--grafite)]">Frase: </span>
              &quot;A inteligência artificial vai{' '}
              <strong className="rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel-suave)] px-2 py-0.5 font-mono">
                {sampledHistory[0] || '___'}
              </strong>
              &quot;
            </div>

            <div className="space-y-3">
              {samplingData.map((item) => (
                <div key={item.token} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-[15px]">
                    <span className="font-mono text-[var(--tinta)]">
                      <strong className={item.kept ? 'font-bold' : 'font-normal text-[var(--grafite)] line-through'}>
                        {item.token}
                      </strong>{' '}
                      <span className="text-[var(--grafite)]">(logit {item.logit.toFixed(1)})</span>
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        item.kept ? 'text-[var(--tinta)]' : 'text-[var(--grafite)] line-through'
                      }`}
                    >
                      {(item.finalProb * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-[4px] border border-[var(--linha)] bg-[var(--papel-suave)]">
                    <div
                      className={`h-full ${
                        item.kept ? 'bg-[var(--btn-primary-bg)]' : 'bg-[var(--linha-forte)]'
                      }`}
                      style={{
                        width: `${Math.max(
                          item.kept ? item.finalProb * 100 : item.rawProb * 100,
                          1
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5 min-w-0">
            <div>
              <label
                htmlFor="samp-temp"
                className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Temperatura (T)</span>
                <span className="tabular-nums text-[var(--caneta)]">{temperature.toFixed(2)}</span>
              </label>
              <input
                id="samp-temp"
                type="range"
                min={0.1}
                max={2.2}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
              <p className="m-0 mt-1 text-[15px] leading-[1.5] text-[var(--grafite)]">
                Perto de 0 a escolha fica quase determinística. Acima de 1,2 as probabilidades se
                achatam e palavras raras ganham chance.
              </p>
            </div>

            <div>
              <label
                htmlFor="samp-topk"
                className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Top-k</span>
                <span className="tabular-nums text-[var(--caneta)]">{topK} tokens</span>
              </label>
              <input
                id="samp-topk"
                type="range"
                min={1}
                max={8}
                step={1}
                value={topK}
                onChange={(e) => setTopK(parseInt(e.target.value, 10))}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
            </div>

            <div>
              <label
                htmlFor="samp-topp"
                className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Top-p (nucleus sampling)</span>
                <span className="tabular-nums text-[var(--caneta)]">{topP.toFixed(2)}</span>
              </label>
              <input
                id="samp-topp"
                type="range"
                min={0.2}
                max={1.0}
                step={0.05}
                value={topP}
                onChange={(e) => setTopP(parseFloat(e.target.value))}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
            </div>

            <button
              type="button"
              onClick={drawSample}
              className="w-full cursor-pointer rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-5 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              Sortear próximo token
            </button>

            {sampledHistory.length > 0 && (
              <div className="space-y-2 border-t border-[var(--linha)] pt-4">
                <div className="text-[15px] font-bold text-[var(--tinta)]">
                  Últimos tokens sorteados
                </div>
                <div className="flex flex-wrap gap-2">
                  {sampledHistory.map((tok, idx) => (
                    <span
                      key={idx}
                      className="rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel-suave)] px-2.5 py-1 font-mono text-[15px] text-[var(--tinta)]"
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
        <div className="max-w-[68ch] space-y-5">
          <div>
            <label htmlFor="bpe-input" className="block text-[15px] font-bold text-[var(--tinta)]">
              Frase para dividir em tokens (simulador BPE)
            </label>
            <textarea
              id="bpe-input"
              value={bpeText}
              onChange={(e) => setBpeText(e.target.value)}
              rows={3}
              className="mt-2 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] p-3.5 text-[16px] leading-[1.55] text-[var(--tinta)] focus:border-[var(--caneta)]"
            />
          </div>

          <dl className="m-0 flex flex-wrap gap-x-8 gap-y-2 border-y border-[var(--linha)] py-3 text-[16px] tabular-nums">
            <div>
              <dt className="inline text-[var(--grafite)]">Caracteres: </dt>
              <dd className="m-0 inline font-bold text-[var(--tinta)]">{bpeText.length}</dd>
            </div>
            <div>
              <dt className="inline text-[var(--grafite)]">Tokens: </dt>
              <dd className="m-0 inline font-bold text-[var(--tinta)]">{bpeTokens.length}</dd>
            </div>
            <div>
              <dt className="inline text-[var(--grafite)]">Média: </dt>
              <dd className="m-0 inline font-bold text-[var(--tinta)]">
                {bpeTokens.length > 0 ? (bpeText.length / bpeTokens.length).toFixed(2) : '0'}{' '}
                caracteres por token
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-2">
            {bpeTokens.map((t, idx) => (
              <div
                key={idx}
                className={`rounded-[4px] border px-2.5 py-1.5 font-mono text-[15px] text-[var(--tinta)] ${
                  tokenStyles[idx % tokenStyles.length]
                }`}
              >
                <span className="font-semibold">{t.piece}</span>{' '}
                <span className="text-[var(--grafite)]">#{t.id}</span>
              </div>
            ))}
          </div>

          <p className="m-0 text-[16px] leading-[1.6] text-[var(--grafite)]">
            LLMs erram com frequência quantas letras &quot;r&quot; existem em &quot;strawberry&quot;
            porque não recebem letras soltas: recebem códigos numéricos de subpalavras, como{' '}
            <code className="rounded-[4px] border border-[var(--linha)] bg-[var(--inline-code-bg)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--tinta)]">
              [#4218, #1904]
            </code>
            .
          </p>
        </div>
      )}
    </div>
  );
};
