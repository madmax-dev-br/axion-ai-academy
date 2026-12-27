import React, { useState, useMemo, useEffect } from 'react';
import { Brain, Sigma, RotateCw, Search, Shuffle } from 'lucide-react';
import type { Flashcard, FormulaItem, UserProgress } from '../types/course';
import { InlineMathText, MathFormula } from './MathText';

interface StudyHubProps {
  flashcards: Flashcard[];
  formulas: FormulaItem[];
  progress: UserProgress;
  onReviewCard: (cardId: string, quality: 1 | 3 | 4 | 5) => void;
}

export const StudyHub: React.FC<StudyHubProps> = ({
  flashcards,
  formulas,
  progress,
  onReviewCard,
}) => {
  const [subTab, setSubTab] = useState<'flashcards' | 'formulas'>('flashcards');

  // Flashcards state
  const [weekFilter, setWeekFilter] = useState<number | 'all' | 'due'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  // Formula sheet state
  const [formulaCategory, setFormulaCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCards = useMemo(() => {
    const now = Date.now();
    let list = flashcards.filter((c) => {
      if (weekFilter === 'all') return true;
      if (weekFilter === 'due') {
        const sm2 = progress.flashcardSm2[c.id];
        return !sm2 || sm2.nextReview <= now;
      }
      return c.weekId === weekFilter;
    });
    if (shuffledOrder) {
      const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      list = [...list].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
    }
    return list;
  }, [flashcards, weekFilter, progress.flashcardSm2, shuffledOrder]);

  const currentCard = filteredCards[cardIndex % Math.max(1, filteredCards.length)];

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [weekFilter]);

  const handleRate = (q: 1 | 3 | 4 | 5) => {
    if (!currentCard) return;
    onReviewCard(currentCard.id, q);
    setFlipped(false);
    setCardIndex((i) => (i + 1) % Math.max(1, filteredCards.length));
  };

  useEffect(() => {
    if (subTab !== 'flashcards') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate(1);
        if (e.key === '2') handleRate(3);
        if (e.key === '3') handleRate(4);
        if (e.key === '4') handleRate(5);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const categories = ['Todas', ...Array.from(new Set(formulas.map((f) => f.category)))];
  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return formulas.filter((f) => {
      const catOk = formulaCategory === 'Todas' || f.category === formulaCategory;
      const qOk =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.meaning.toLowerCase().includes(q) ||
        f.whenUsed.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [formulas, formulaCategory, searchQuery]);

  const reviewedCount = Object.keys(progress.flashcardSm2).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
            Memorização Ativa & Referência Rápida
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary">
            Flashcards SM-2 & Folha de Fórmulas
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Retenha matemática, arquiteturas e intuições para sempre com algoritmo SM-2 e consulte todas as equações do curso em um só lugar.
          </p>
        </div>

        <div className="flex rounded-2xl bg-surface p-1.5 border border-subtle">
          <button
            onClick={() => setSubTab('flashcards')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === 'flashcards'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Brain className="h-4 w-4" /> Flashcards ({reviewedCount}/{flashcards.length})
          </button>
          <button
            onClick={() => setSubTab('formulas')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === 'formulas'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Sigma className="h-4 w-4" /> Folha de Fórmulas ({formulas.length})
          </button>
        </div>
      </div>

      {subTab === 'flashcards' ? (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setWeekFilter('all')}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                  weekFilter === 'all'
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-surface border-subtle text-secondary'
                }`}
              >
                Todos ({flashcards.length})
              </button>
              <button
                onClick={() => setWeekFilter('due')}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                  weekFilter === 'due'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-surface border-subtle text-secondary'
                }`}
              >
                Para Revisar
              </button>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
                <button
                  key={w}
                  onClick={() => setWeekFilter(w)}
                  className={`rounded-lg px-2 py-1 text-xs font-mono border ${
                    weekFilter === w
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-surface border-subtle text-muted hover:text-primary'
                  }`}
                >
                  S{w}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                const ids = [...flashcards.map((c) => c.id)].sort(() => Math.random() - 0.5);
                setShuffledOrder(ids);
                setCardIndex(0);
                setFlipped(false);
              }}
              className="flex items-center gap-1 rounded-lg bg-surface hover:bg-elevated px-2.5 py-1.5 text-xs text-secondary border border-subtle"
            >
              <Shuffle className="h-3.5 w-3.5" /> Embaralhar
            </button>
          </div>

          {currentCard ? (
            <>
              <div className="text-center text-xs font-mono text-muted">
                Cartão {(cardIndex % filteredCards.length) + 1} de {filteredCards.length} · Semana {currentCard.weekId} · {currentCard.category}
              </div>

              {/* 3D Flip Card */}
              <div
                onClick={() => setFlipped((f) => !f)}
                className="perspective-1000 cursor-pointer select-none"
              >
                <div
                  className={`relative min-h-[290px] w-full transition-transform duration-500 preserve-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl bg-surface border border-indigo-500/35 p-8 flex flex-col items-center justify-center text-center shadow-xl">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-indigo-400 mb-4">
                      Pergunta · Clique ou pressione Espaço
                    </span>
                    <div className="text-lg sm:text-xl font-bold text-primary leading-relaxed max-w-xl">
                      <InlineMathText text={currentCard.front} />
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs text-muted">
                      <RotateCw className="h-3.5 w-3.5" /> Virar cartão
                    </div>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-elevated border border-cyan-500/40 p-8 flex flex-col items-center justify-center text-center shadow-xl">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 mb-3">
                      Resposta & Intuição
                    </span>
                    <div className="text-sm sm:text-base text-primary leading-relaxed max-w-xl">
                      <InlineMathText text={currentCard.back} />
                    </div>
                    {currentCard.formulaLatex && (
                      <div className="mt-4 rounded-xl bg-surface px-4 py-2 border border-subtle max-w-full overflow-x-auto">
                        <MathFormula latex={currentCard.formulaLatex} display />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SM-2 Rating Controls */}
              <div className="grid grid-cols-4 gap-2.5">
                {[
                  { q: 1 as const, key: '1', label: 'Errei', sub: 'Rever logo', cls: 'bg-rose-500/15 border-rose-500/40 text-rose-300 hover:bg-rose-500/25' },
                  { q: 3 as const, key: '2', label: 'Difícil', sub: 'Em 1 dia', cls: 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25' },
                  { q: 4 as const, key: '3', label: 'Bom', sub: 'Intervalo SM-2', cls: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25' },
                  { q: 5 as const, key: '4', label: 'Fácil!', sub: 'Dominado', cls: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25' },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    onClick={() => handleRate(btn.q)}
                    className={`rounded-2xl p-3 border text-center transition ${btn.cls}`}
                  >
                    <div className="text-xs font-bold">
                      <span className="font-mono opacity-60 mr-1">[{btn.key}]</span>
                      {btn.label}
                    </div>
                    <div className="text-[10px] opacity-80 mt-0.5">{btn.sub}</div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-2xl bg-surface p-8 text-center text-sm text-secondary border border-subtle">
              Todos os cartões deste filtro estão em dia! Volte para "Todos" para continuar praticando.
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar fórmula (ex: Softmax, Attention, RoPE, ELBO, Mel, DPO, GRPO...)"
                className="w-full rounded-xl bg-surface border border-subtle pl-10 pr-4 py-2.5 text-sm text-primary focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFormulaCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
                    formulaCategory === cat
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                      : 'bg-surface border-subtle text-secondary hover:text-primary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredFormulas.map((f) => (
              <div key={f.id} className="rounded-2xl bg-surface border border-subtle p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary">{f.name}</span>
                  <span className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[10px] text-cyan-400 border border-subtle">
                    Sem {f.weekId} · {f.category}
                  </span>
                </div>
                <div className="rounded-xl bg-elevated p-3 border border-subtle overflow-x-auto">
                  <MathFormula latex={f.latex} display />
                </div>
                <p className="text-xs text-primary leading-relaxed">
                  <InlineMathText text={f.meaning} />
                </p>
                <p className="text-[11px] text-muted">
                  <strong className="text-secondary">Onde aparece:</strong> <InlineMathText text={f.whenUsed} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
