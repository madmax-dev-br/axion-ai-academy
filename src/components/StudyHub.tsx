import React, { useState, useMemo, useEffect, useCallback } from 'react';
import type { Flashcard, FormulaItem, GlossaryEntry, UserProgress } from '../types/course';
import type { StudySubTab } from '../hooks/useHashRoute';
import { InlineMathText, MathFormula } from './MathText';
import { formatCategoryInline, formatCategoryLabel } from './labelFormat';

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
        const remaining = filteredCards.length - 1;
        setCardIndex((prev) => (remaining <= 0 ? 0 : Math.min(prev, remaining - 1)));
        setLastAnnouncement(
          remaining <= 0
            ? 'Cartão avaliado. Todos os cartões pendentes foram revisados.'
            : remaining === 1
            ? 'Cartão avaliado. Resta 1 cartão para revisar.'
            : `Cartão avaliado. Restam ${remaining} cartões para revisar.`
        );
      } else {
        const nextIdx = (safeIndex + 1) % Math.max(1, filteredCards.length);
        setCardIndex(nextIdx);
        setLastAnnouncement(
          `Cartão avaliado. Indo para o cartão ${nextIdx + 1} de ${filteredCards.length}.`
        );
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
        normalizeText(f.whenUsed).includes(q) ||
        normalizeText(formatCategoryLabel(f.category)).includes(q);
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
        normalizeText(g.category).includes(q) ||
        normalizeText(formatCategoryLabel(g.category)).includes(q);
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
    <div className="pilha-pagina">
      <header className="cabecalho-pagina">
        <h1 className="text-[32px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.015em] text-[var(--tinta)]">
          Revisão
        </h1>
        <p className="max-w-[68ch] text-[17px] leading-[1.6] text-[var(--grafite)]">
          Pratique os conceitos com cartões de repetição espaçada (SM-2), consulte fórmulas do curso
          e procure termos no glossário.
        </p>

        <div className="abas-secao" role="group" aria-label="Ferramentas de revisão">
          <button
            type="button"
            onClick={() => handleSelectSubTab('flashcards')}
            aria-pressed={subTab === 'flashcards'}
            className={`aba-btn cursor-pointer border-0 border-b-2 bg-transparent text-[16px] tabular-nums ${
              subTab === 'flashcards'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Cartões ({reviewedCount} de {flashcards.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectSubTab('formulas')}
            aria-pressed={subTab === 'formulas'}
            className={`aba-btn cursor-pointer border-0 border-b-2 bg-transparent text-[16px] tabular-nums ${
              subTab === 'formulas'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Fórmulas ({formulas.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectSubTab('glossary')}
            aria-pressed={subTab === 'glossary'}
            className={`aba-btn cursor-pointer border-0 border-b-2 bg-transparent text-[16px] tabular-nums ${
              subTab === 'glossary'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Glossário ({glossary.length})
          </button>
        </div>
      </header>

      {subTab === 'flashcards' && (
        <div className="pilha-bloco max-w-[68ch]">
          {/* Filtros de cartões (select nativo no celular, botões no desktop) */}
          <div className="seletor-celular">
            <label htmlFor="select-cartoes-semana">Filtrar cartões</label>
            <div className="flex items-stretch gap-2.5">
              <select
                id="select-cartoes-semana"
                value={String(weekFilter)}
                onChange={(e) => {
                  const val = e.target.value;
                  setWeekFilter(val === 'all' || val === 'due' ? val : Number(val));
                }}
                className="select-nativo flex-1"
              >
                <option value="all">Todos ({flashcards.length})</option>
                <option value="due">Para revisar ({dueCount})</option>
                {flashcardWeekIds.map((w) => (
                  <option key={w} value={String(w)}>
                    Semana {w}
                  </option>
                ))}
              </select>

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
                className="shrink-0 cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-2 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
              >
                Embaralhar
              </button>
            </div>
          </div>

          <div className="seletor-desktop flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar cartões">
              <button
                type="button"
                aria-pressed={weekFilter === 'all'}
                onClick={() => setWeekFilter('all')}
                className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[15px] tabular-nums ${
                  weekFilter === 'all'
                    ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                    : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                }`}
              >
                Todos ({flashcards.length})
              </button>
              <button
                type="button"
                aria-pressed={weekFilter === 'due'}
                onClick={() => setWeekFilter('due')}
                className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[15px] tabular-nums ${
                  weekFilter === 'due'
                    ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                    : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                }`}
              >
                Para revisar ({dueCount})
              </button>
              {flashcardWeekIds.map((w) => (
                <button
                  type="button"
                  key={w}
                  aria-pressed={weekFilter === w}
                  onClick={() => setWeekFilter(w)}
                  className={`cursor-pointer rounded-[4px] px-2.5 py-1.5 text-[15px] tabular-nums ${
                    weekFilter === w
                      ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                      : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                  }`}
                >
                  Sem {w}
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
              className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-1.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
            >
              Embaralhar
            </button>
          </div>

          <div className="sr-only" aria-live="polite">
            {lastAnnouncement}
          </div>

          {currentCard ? (
            <div className="pilha-bloco">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[15px] text-[var(--grafite)]">
                <span className="tabular-nums">
                  Cartão {safeIndex + 1} de {filteredCards.length}, semana {currentCard.weekId} (
                  {formatCategoryInline(currentCard.category)})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepCard(-1)}
                    disabled={filteredCards.length <= 1}
                    aria-label="Cartão anterior"
                    className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3 py-1 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)] disabled:opacity-40"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepCard(1)}
                    disabled={filteredCards.length <= 1}
                    aria-label="Próximo cartão"
                    className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3 py-1 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)] disabled:opacity-40"
                  >
                    Próximo
                  </button>
                </div>
              </div>

              {/* Cartão interativo acessível por teclado */}
              <div
                role="button"
                tabIndex={0}
                aria-pressed={flipped}
                aria-label={
                  flipped
                    ? 'Cartão mostrando a resposta. Pressione Enter ou Espaço para voltar à pergunta.'
                    : 'Cartão mostrando a pergunta. Pressione Enter ou Espaço para mostrar a resposta.'
                }
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className={`flex min-h-[240px] cursor-pointer flex-col justify-between gap-6 rounded-[4px] p-6 sm:p-8 text-left select-none ${
                  flipped
                    ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)]'
                    : 'border-2 border-[var(--linha-forte)] bg-[var(--papel)] hover:border-[var(--caneta)]'
                }`}
              >
                <div className="text-[15px] font-bold text-[var(--grafite)]">
                  {flipped ? 'Resposta' : 'Pergunta'}
                </div>

                {!flipped ? (
                  <div className="text-[20px] sm:text-[22px] font-bold leading-[1.45] text-[var(--tinta)]">
                    <InlineMathText text={currentCard.front} />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-[18px] leading-[1.6] text-[var(--tinta)]">
                      <InlineMathText text={currentCard.back} />
                    </div>
                    {currentCard.formulaLatex && (
                      <div className="max-w-full overflow-x-auto border-y border-[var(--linha)] py-3">
                        <MathFormula latex={currentCard.formulaLatex} display />
                      </div>
                    )}
                  </div>
                )}

                <div className="text-[15px] font-semibold text-[var(--caneta)] underline underline-offset-[3px]">
                  {flipped ? 'Voltar para a pergunta' : 'Mostrar resposta'}
                </div>
              </div>

              {/* Avaliação SM-2 */}
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[
                    {
                      q: 1 as const,
                      key: '1',
                      label: 'Errei',
                      sub: 'Rever amanhã',
                      cls: 'border-[var(--corretor)] hover:bg-[var(--erro-bg)]',
                    },
                    {
                      q: 3 as const,
                      key: '2',
                      label: 'Difícil',
                      sub: 'Intervalo curto',
                      cls: 'border-[var(--linha-forte)] hover:border-[var(--caneta)]',
                    },
                    {
                      q: 4 as const,
                      key: '3',
                      label: 'Bom',
                      sub: 'Intervalo SM-2',
                      cls: 'border-[var(--linha-forte)] hover:border-[var(--caneta)]',
                    },
                    {
                      q: 5 as const,
                      key: '4',
                      label: 'Fácil',
                      sub: 'Intervalo longo',
                      cls: 'border-[var(--acerto-borda)] hover:bg-[var(--acerto-bg)]',
                    },
                  ].map((btn) => (
                    <button
                      type="button"
                      key={btn.label}
                      onClick={() => handleRate(btn.q)}
                      className={`cursor-pointer rounded-[4px] border bg-transparent p-3 text-left text-[var(--tinta)] ${btn.cls}`}
                    >
                      <div className="text-[16px] font-bold">
                        <span className="tabular-nums text-[var(--grafite)] mr-1">[{btn.key}]</span>
                        {btn.label}
                      </div>
                      <div className="mt-0.5 text-[15px] text-[var(--grafite)]">{btn.sub}</div>
                    </button>
                  ))}
                </div>
                <p className="text-[15px] leading-[1.5] text-[var(--grafite)]">
                  Atalhos de teclado: Espaço ou Enter vira o cartão, setas mudam de cartão e as
                  teclas 1 a 4 avaliam depois que a resposta aparece.
                </p>
              </div>
            </div>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="border-l-[3px] border-[var(--acerto-borda)] pl-4 py-1 text-[17px] leading-[1.55] text-[var(--tinta)]"
            >
              Todos os cartões deste filtro estão em dia. Selecione &quot;Todos&quot; para continuar
              praticando.
            </div>
          )}
        </div>
      )}

      {subTab === 'formulas' && (
        <div className="pilha-bloco">
          <div className="flex flex-col gap-4">
            <div className="max-w-xl">
              <label htmlFor="busca-formulas" className="block text-[15px] font-semibold text-[var(--tinta)]">
                Buscar fórmula
              </label>
              <input
                id="busca-formulas"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Buscar fórmula"
                placeholder="Ex.: Softmax, Attention, RoPE, ELBO, Mel, DPO, GRPO"
                className="mt-1.5 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-3.5 py-2.5 text-[16px] text-[var(--tinta)] focus:border-[var(--caneta)]"
              />
            </div>

            <div className="seletor-celular max-w-xl">
              <label htmlFor="select-formulas-categoria">Filtrar fórmulas por tema</label>
              <select
                id="select-formulas-categoria"
                value={formulaCategory}
                onChange={(e) => setFormulaCategory(e.target.value)}
                className="select-nativo"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'Todas' ? 'Todas' : formatCategoryLabel(cat)}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="seletor-desktop flex flex-wrap gap-2"
              role="group"
              aria-label="Filtrar fórmulas por tema"
            >
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  aria-pressed={formulaCategory === cat}
                  onClick={() => setFormulaCategory(cat)}
                  className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[15px] ${
                    formulaCategory === cat
                      ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                      : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                  }`}
                >
                  {cat === 'Todas' ? 'Todas' : formatCategoryLabel(cat)}
                </button>
              ))}
            </div>
          </div>

          {filteredFormulas.length === 0 ? (
            <p className="py-6 text-[16px] text-[var(--grafite)]">
              Nenhuma fórmula encontrada para &quot;{searchQuery}&quot;.
            </p>
          ) : (
            <div className="grid gap-x-10 md:grid-cols-2">
              {filteredFormulas.map((f) => (
                <section
                  key={f.id}
                  className="flex flex-col gap-3.5 border-t border-[var(--linha)] py-6 min-w-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-[19px] font-bold leading-[1.3] text-[var(--tinta)]">
                      <InlineMathText text={f.name} />
                    </h2>
                    <button
                      type="button"
                      onClick={() => onOpenWeek(f.weekId)}
                      className="cursor-pointer border-0 bg-transparent p-0 text-[15px] text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
                    >
                      Semana {f.weekId}, {formatCategoryInline(f.category)}
                    </button>
                  </div>

                  <div className="max-w-full overflow-x-auto border-y border-[var(--linha)] py-4">
                    <MathFormula latex={f.latex} display />
                  </div>

                  <p className="text-[16px] leading-[1.6] text-[var(--tinta)]">
                    <InlineMathText text={f.meaning} />
                  </p>

                  <p className="text-[15px] leading-[1.55] text-[var(--grafite)]">
                    <strong className="font-bold text-[var(--tinta)]">Onde aparece:</strong>{' '}
                    <InlineMathText text={f.whenUsed} />
                  </p>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'glossary' && (
        <div className="pilha-bloco">
          <div className="flex flex-col gap-4">
            <div className="max-w-xl">
              <label htmlFor="busca-glossario" className="block text-[15px] font-semibold text-[var(--tinta)]">
                Buscar termo no glossário
              </label>
              <input
                id="busca-glossario"
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                aria-label="Buscar termo no glossário"
                placeholder="Ex.: Gradiente, LoRA, RAG, Softmax, LGPD"
                className="mt-1.5 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-3.5 py-2.5 text-[16px] text-[var(--tinta)] focus:border-[var(--caneta)]"
              />
            </div>

            <div className="seletor-celular max-w-xl">
              <label htmlFor="select-glossario-semana">Filtrar glossário por semana</label>
              <select
                id="select-glossario-semana"
                value={String(glossaryWeek)}
                onChange={(e) => {
                  const val = e.target.value;
                  setGlossaryWeek(val === 'all' ? 'all' : Number(val));
                }}
                className="select-nativo"
              >
                <option value="all">Todas as semanas ({glossary.length})</option>
                {glossaryWeekIds.map((w) => (
                  <option key={w} value={String(w)}>
                    Semana {w}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="seletor-desktop flex flex-wrap gap-2"
              role="group"
              aria-label="Filtrar glossário por semana"
            >
              <button
                type="button"
                aria-pressed={glossaryWeek === 'all'}
                onClick={() => setGlossaryWeek('all')}
                className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[15px] tabular-nums ${
                  glossaryWeek === 'all'
                    ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                    : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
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
                  className={`cursor-pointer rounded-[4px] px-2.5 py-1.5 text-[15px] tabular-nums ${
                    glossaryWeek === w
                      ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                      : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                  }`}
                >
                  Sem {w}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[15px] text-[var(--grafite)] tabular-nums">
            Mostrando {filteredGlossary.length} de {glossary.length} termos.
          </p>

          {filteredGlossary.length === 0 ? (
            <p className="py-6 text-[16px] text-[var(--grafite)]">
              Nenhum termo encontrado para &quot;{glossaryQuery}&quot;.
            </p>
          ) : (
            <div className="grid gap-x-10 md:grid-cols-2">
              {filteredGlossary.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 border-t border-[var(--linha)] py-5 min-w-0"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-[19px] font-bold leading-[1.3] text-[var(--tinta)]">
                        <InlineMathText text={entry.term} />
                      </h2>
                      <span className="shrink-0 text-[15px] text-[var(--grafite)] tabular-nums">
                        Semana {entry.weekId}, {formatCategoryInline(entry.category)}
                      </span>
                    </div>
                    <p className="text-[16px] leading-[1.6] text-[var(--tinta)]">
                      <InlineMathText text={entry.definition} />
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenWeek(entry.weekId)}
                    className="self-start cursor-pointer border-0 bg-transparent p-0 text-[15px] font-semibold text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
                  >
                    Abrir semana {entry.weekId}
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
