import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Brain,
  Sigma,
  RotateCw,
  Search,
  Shuffle,
  BookA,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { Flashcard, FormulaItem, GlossaryEntry, UserProgress } from '../types/course';
import type { StudySubTab } from '../hooks/useHashRoute';
import { InlineMathText, MathFormula } from './MathText';

interface StudyHubProps {
  flashcards: Flashcard[];
  formulas: FormulaItem[];
  glossary: GlossaryEntry[];
  progress: UserProgress;
  initialSubTab?: StudySubTab;
  onSubTabChange?: (tab: StudySubTab) => void;
  onReviewCard: (cardId: string, quality: 1 | 3 | 4 | 5) => void;
  onOpenWeek: (weekId: number) => void;
}

function normalizeText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const StudyHub: React.FC<StudyHubProps> = ({
  flashcards,
  formulas,
  glossary,
  progress,
  initialSubTab = 'flashcards',
  onSubTabChange,
  onReviewCard,
  onOpenWeek,
}) => {
  const [subTab, setSubTab] = useState<StudySubTab>(initialSubTab);

  // Flashcards state
  const [weekFilter, setWeekFilter] = useState<number | 'all' | 'due'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [lastAnnouncement, setLastAnnouncement] = useState('');

  // Formula sheet state
  const [formulaCategory, setFormulaCategory] = useState<string>('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  // Glossary state
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryWeek, setGlossaryWeek] = useState<number | 'all'>('all');

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleSelectSubTab = (tab: StudySubTab) => {
    setSubTab(tab);
    onSubTabChange?.(tab);
  };

  // Dynamic week IDs from flashcards (includes Week 0, 13, 14 automatically)
  const flashcardWeekIds = useMemo(
    () => Array.from(new Set(flashcards.map((c) => c.weekId))).sort((a, b) => a - b),
    [flashcards]
  );

  const glossaryWeekIds = useMemo(
    () => Array.from(new Set(glossary.map((g) => g.weekId))).sort((a, b) => a - b),
    [glossary]
  );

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
      list = [...list].sort(
        (a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999)
      );
    }
    return list;
  }, [flashcards, weekFilter, progress.flashcardSm2, shuffledOrder]);

  const safeIndex =
    filteredCards.length > 0 ? Math.min(cardIndex, filteredCards.length - 1) : 0;
  const currentCard = filteredCards[safeIndex];

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [weekFilter]);

  // Keep index valid when due cards shrink
  useEffect(() => {
    if (filteredCards.length > 0 && cardIndex >= filteredCards.length) {
      setCardIndex(0);
    }
  }, [filteredCards.length, cardIndex]);

  const handleRate = useCallback(
    (q: 1 | 3 | 4 | 5) => {
      if (!currentCard) return;
      onReviewCard(currentCard.id, q);
      setFlipped(false);

      if (weekFilter === 'due') {
        // The rated card is removed from "Para Revisar", so the next card shifts into safeIndex.
        // Do NOT increment cardIndex (fixes A10 skipped-cards bug).
        const remaining = filteredCards.length - 1;
        setCardIndex((prev) => (remaining <= 0 ? 0 : Math.min(prev, remaining - 1)));
        setLastAnnouncement(
          remaining <= 0
            ? 'Cartão avaliado. Todos os cartões pendentes foram revisados!'
            : `Cartão avaliado. Restam ${remaining} cartão(ões) para revisar.`
        );
      } else {
        const nextIdx = (safeIndex + 1) % Math.max(1, filteredCards.length);
        setCardIndex(nextIdx);
        setLastAnnouncement(`Cartão avaliado. Indo para cartão ${nextIdx + 1} de ${filteredCards.length}.`);
      }
    },
    [currentCard, filteredCards.length, onReviewCard, safeIndex, weekFilter]
  );

  const handleStepCard = useCallback(
    (delta: number) => {
      if (filteredCards.length <= 1) return;
      setFlipped(false);
      setCardIndex((prev) => (prev + delta + filteredCards.length) % filteredCards.length);
    },
    [filteredCards.length]
  );

  useEffect(() => {
    if (subTab !== 'flashcards') return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepCard(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepCard(-1);
      } else if (flipped) {
        if (e.key === '1') handleRate(1);
        if (e.key === '2') handleRate(3);
        if (e.key === '3') handleRate(4);
        if (e.key === '4') handleRate(5);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subTab, flipped, handleRate, handleStepCard]);

  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(formulas.map((f) => f.category)))],
    [formulas]
  );

  const filteredFormulas = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    return formulas.filter((f) => {
      const catOk = formulaCategory === 'Todas' || f.category === formulaCategory;
      const qOk =
        !q ||
        normalizeText(f.name).includes(q) ||
        normalizeText(f.meaning).includes(q) ||
        normalizeText(f.whenUsed).includes(q);
      return catOk && qOk;
    });
  }, [formulas, formulaCategory, searchQuery]);

  const filteredGlossary = useMemo(() => {
    const q = normalizeText(glossaryQuery.trim());
    return glossary.filter((g) => {
      const weekOk = glossaryWeek === 'all' || g.weekId === glossaryWeek;
      const qOk =
        !q ||
        normalizeText(g.term).includes(q) ||
        normalizeText(g.definition).includes(q) ||
        normalizeText(g.category).includes(q);
      return weekOk && qOk;
    });
  }, [glossary, glossaryQuery, glossaryWeek]);

  const dueCount = useMemo(() => {
    const now = Date.now();
    return flashcards.filter((c) => {
      const sm2 = progress.flashcardSm2[c.id];
      return !sm2 || sm2.nextReview <= now;
    }).length;
  }, [flashcards, progress.flashcardSm2]);

  const reviewedCount = flashcards.filter((c) => Boolean(progress.flashcardSm2[c.id])).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-amber-400">
            Memorização Ativa & Referência Rápida
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary">
            Flashcards SM-2, Fórmulas & Glossário
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Fixe conceitos com repetição espaçada (SM-2), consulte equações em KaTeX e revise o glossário completo do curso.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-2xl bg-surface p-1.5 border border-subtle">
          <button
            type="button"
            onClick={() => handleSelectSubTab('flashcards')}
            aria-pressed={subTab === 'flashcards'}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'flashcards'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Brain className="h-4 w-4" /> Flashcards ({reviewedCount}/{flashcards.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectSubTab('formulas')}
            aria-pressed={subTab === 'formulas'}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'formulas'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Sigma className="h-4 w-4" /> Fórmulas ({formulas.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectSubTab('glossary')}
            aria-pressed={subTab === 'glossary'}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'glossary'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <BookA className="h-4 w-4" /> Glossário ({glossary.length})
          </button>
        </div>
      </div>

      {subTab === 'flashcards' && (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={weekFilter === 'all'}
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
                type="button"
                aria-pressed={weekFilter === 'due'}
                onClick={() => setWeekFilter('due')}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                  weekFilter === 'due'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-surface border-subtle text-secondary'
                }`}
              >
                Para Revisar ({dueCount})
              </button>
              {flashcardWeekIds.map((w) => (
                <button
                  type="button"
                  key={w}
                  aria-pressed={weekFilter === w}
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
              type="button"
              onClick={() => {
                const ids = [...flashcards.map((c) => c.id)];
                for (let i = ids.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  [ids[i], ids[j]] = [ids[j], ids[i]];
                }
                setShuffledOrder(ids);
                setCardIndex(0);
                setFlipped(false);
              }}
              className="flex items-center gap-1 rounded-lg bg-surface hover:bg-elevated px-2.5 py-1.5 text-xs text-secondary border border-subtle"
            >
              <Shuffle className="h-3.5 w-3.5" /> Embaralhar
            </button>
          </div>

          <div className="sr-only" aria-live="polite">
            {lastAnnouncement}
          </div>

          {currentCard ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-muted">
                <button
                  type="button"
                  onClick={() => handleStepCard(-1)}
                  disabled={filteredCards.length <= 1}
                  aria-label="Cartão anterior"
                  className="rounded-lg bg-surface hover:bg-elevated disabled:opacity-40 p-1.5 border border-subtle text-secondary hover:text-primary"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="text-center">
                  Cartão {safeIndex + 1} de {filteredCards.length} · Semana {currentCard.weekId} ·{' '}
                  {currentCard.category}
                </div>
                <button
                  type="button"
                  onClick={() => handleStepCard(1)}
                  disabled={filteredCards.length <= 1}
                  aria-label="Próximo cartão"
                  className="rounded-lg bg-surface hover:bg-elevated disabled:opacity-40 p-1.5 border border-subtle text-secondary hover:text-primary"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* 3D Flip Card — fully keyboard operable (A15) */}
              <div
                role="button"
                tabIndex={0}
                aria-pressed={flipped}
                aria-label={
                  flipped
                    ? 'Cartão virado mostrando a resposta. Pressione Enter ou Espaço para voltar à pergunta.'
                    : 'Cartão mostrando a pergunta. Pressione Enter ou Espaço para virar e ver a resposta.'
                }
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className="perspective-1000 cursor-pointer select-none rounded-3xl"
              >
                <div
                  className={`relative min-h-[290px] w-full transition-transform duration-500 preserve-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl bg-surface border border-indigo-500/35 p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-xl">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-indigo-400 mb-4">
                      Pergunta · Clique, Enter ou Espaço
                    </span>
                    <div className="text-lg sm:text-xl font-bold text-primary leading-relaxed max-w-xl">
                      <InlineMathText text={currentCard.front} />
                    </div>
                    <div className="mt-6 flex items-center gap-1.5 text-xs text-muted">
                      <RotateCw className="h-3.5 w-3.5" /> Virar cartão
                    </div>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-elevated border border-cyan-500/40 p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-xl overflow-y-auto">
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
              <div className="space-y-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    {
                      q: 1 as const,
                      key: '1',
                      label: 'Errei',
                      sub: 'Rever em 1 dia',
                      cls: 'bg-rose-500/15 border-rose-500/40 text-rose-300 hover:bg-rose-500/25',
                    },
                    {
                      q: 3 as const,
                      key: '2',
                      label: 'Difícil',
                      sub: 'Intervalo curto',
                      cls: 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25',
                    },
                    {
                      q: 4 as const,
                      key: '3',
                      label: 'Bom',
                      sub: 'Intervalo SM-2',
                      cls: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25',
                    },
                    {
                      q: 5 as const,
                      key: '4',
                      label: 'Fácil!',
                      sub: 'Intervalo longo',
                      cls: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25',
                    },
                  ].map((btn) => (
                    <button
                      type="button"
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
                <p className="text-center text-[11px] text-muted">
                  Atalhos: Espaço/Enter vira · 1–4 avalia (com resposta visível) · Setas navegam · +5 XP na primeira revisão do dia por cartão.
                </p>
              </div>
            </>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl bg-surface p-8 text-center text-sm text-secondary border border-subtle"
            >
              Todos os cartões deste filtro estão em dia! Volte para &quot;Todos&quot; para continuar praticando.
            </div>
          )}
        </div>
      )}

      {subTab === 'formulas' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Buscar fórmula"
                placeholder="Buscar fórmula (ex: Softmax, Attention, RoPE, ELBO, Mel, DPO, GRPO...)"
                className="w-full rounded-xl bg-surface border border-subtle pl-10 pr-4 py-2.5 text-sm text-primary focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  aria-pressed={formulaCategory === cat}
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
                  <span className="text-xs font-bold text-primary">
                    <InlineMathText text={f.name} />
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenWeek(f.weekId)}
                    className="shrink-0 rounded-md bg-elevated hover:bg-subtle px-2 py-0.5 font-mono text-[10px] text-cyan-400 border border-subtle transition"
                  >
                    Sem {f.weekId} · {f.category}
                  </button>
                </div>
                <div className="rounded-xl bg-elevated p-3 border border-subtle overflow-x-auto">
                  <MathFormula latex={f.latex} display />
                </div>
                <p className="text-xs text-primary leading-relaxed">
                  <InlineMathText text={f.meaning} />
                </p>
                <p className="text-[11px] text-muted">
                  <strong className="text-secondary">Onde aparece:</strong>{' '}
                  <InlineMathText text={f.whenUsed} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'glossary' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                aria-label="Buscar termo no glossário"
                placeholder="Buscar termo no glossário (ex: Gradiente, LoRA, RAG, Softmax, LGPD...)"
                className="w-full rounded-xl bg-surface border border-subtle pl-10 pr-4 py-2.5 text-sm text-primary focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={glossaryWeek === 'all'}
                onClick={() => setGlossaryWeek('all')}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                  glossaryWeek === 'all'
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-surface border-subtle text-secondary'
                }`}
              >
                Todas ({glossary.length})
              </button>
              {glossaryWeekIds.map((w) => (
                <button
                  type="button"
                  key={w}
                  aria-pressed={glossaryWeek === w}
                  onClick={() => setGlossaryWeek(w)}
                  className={`rounded-lg px-2 py-1 text-xs font-mono border ${
                    glossaryWeek === w
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-surface border-subtle text-muted hover:text-primary'
                  }`}
                >
                  S{w}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-muted">
            Mostrando <strong className="text-primary">{filteredGlossary.length}</strong> de{' '}
            {glossary.length} termos.
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="rounded-2xl bg-surface p-8 text-center text-sm text-secondary border border-subtle">
              Nenhum termo encontrado para &quot;{glossaryQuery}&quot;.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredGlossary.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl bg-surface border border-subtle p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-primary leading-snug">
                        <InlineMathText text={entry.term} />
                      </h3>
                      <span className="shrink-0 rounded-md bg-elevated px-2 py-0.5 font-mono text-[10px] text-indigo-300 border border-subtle">
                        S{entry.weekId}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-muted">
                      {entry.category}
                    </div>
                    <p className="text-xs text-secondary leading-relaxed">
                      <InlineMathText text={entry.definition} />
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenWeek(entry.weekId)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 self-start"
                  >
                    Ver na Semana {entry.weekId} <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
