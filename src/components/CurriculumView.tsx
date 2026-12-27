import React, { useState, useEffect, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type {
  CapstoneCriterion,
  Lesson,
  LessonReference,
  PlaygroundId,
  UserProgress,
  Week,
} from '../types/course';
import { MathFormula, RichMathText, InlineMathText, stripLeadingNumber } from './MathText';
import { usePyodideVm, type RunResult } from '../vm/usePyodideVm';
import { buildOptionOrders } from '../hooks/useShuffledOptions';

interface CurriculumViewProps {
  weeks: Week[];
  selectedWeekId: number;
  selectedLessonId: string;
  progress: UserProgress;
  capstoneRubric: CapstoneCriterion[];
  onSelectWeekLesson: (weekId: number, lessonId: string) => void;
  onToggleLessonComplete: (lessonId: string) => void;
  onRecordQuizScore: (lessonId: string, score: number, total: number) => void;
  onSetCapstoneScore: (criterionId: string, points: number) => void;
  onLaunchPlayground: (pgId: PlaygroundId) => void;
  onLaunchPythonLab: (labId: string) => void;
  onLaunchClusterVm: (vmId: string) => void;
  onOpenCertificate?: () => void;
}

const REF_KIND_LABELS: Record<LessonReference['kind'], string> = {
  paper: 'artigo',
  docs: 'documentação',
  livro: 'livro',
  curso: 'curso',
  artigo: 'guia',
};

function ensureTrailingStop(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return /[.!?:]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  weeks,
  selectedWeekId,
  selectedLessonId,
  progress,
  capstoneRubric,
  onSelectWeekLesson,
  onToggleLessonComplete,
  onRecordQuizScore,
  onSetCapstoneScore,
  onLaunchPlayground,
  onLaunchPythonLab,
  onLaunchClusterVm,
  onOpenCertificate,
}) => {
  const currentWeek = weeks.find((w) => w.id === selectedWeekId) ?? weeks[0];
  const currentLesson: Lesson | undefined =
    currentWeek?.lessons.find((l) => l.id === selectedLessonId) ?? currentWeek?.lessons[0];

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileWeekId, setExpandedMobileWeekId] = useState<number>(
    currentWeek?.id ?? 0
  );

  // Quiz state with per-attempt shuffled option orders
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizAttempt, setQuizAttempt] = useState(0);

  // Inline editable lesson code runner state (keeps per-lesson drafts while navigating)
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [codeResult, setCodeResult] = useState<RunResult | null>(null);
  const [codeExecError, setCodeExecError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Exercises reveal state
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});

  const vm = usePyodideVm();

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizAttempt((a) => a + 1);
    setCopiedCode(false);
    setCodeResult(null);
    setCodeExecError(null);
    setOpenHints({});
    setOpenSolutions({});
  }, [currentLesson?.id]);

  useEffect(() => {
    if (currentWeek !== undefined) {
      setExpandedMobileWeekId(currentWeek.id);
    }
  }, [currentWeek?.id]);

  const quizOptionOrders = useMemo(() => {
    if (!currentLesson) return {} as Record<string, number[]>;
    return buildOptionOrders(
      currentLesson.miniQuiz.map((q, idx) => ({
        key: `${currentLesson.id}-${idx}`,
        optionCount: q.options.length,
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLesson?.id, quizAttempt]);

  if (!currentWeek || !currentLesson) {
    return (
      <div className="py-12 text-[17px] text-[var(--grafite)]">
        Nenhuma aula disponível no momento.
      </div>
    );
  }

  const editableCode = codeDrafts[currentLesson.id] ?? currentLesson.codeExample.code;
  const setEditableCode = (next: string) => {
    setCodeDrafts((prev) => ({ ...prev, [currentLesson.id]: next }));
  };

  const totalLessons = weeks.reduce((sum, w) => sum + w.lessons.length, 0);
  const flatLessons = weeks.flatMap((w) => w.lessons.map((l) => ({ weekId: w.id, lesson: l })));
  const flatIndex = flatLessons.findIndex((item) => item.lesson.id === currentLesson.id);
  const prevItem = flatIndex > 0 ? flatLessons[flatIndex - 1] : null;
  const nextItem = flatIndex < flatLessons.length - 1 ? flatLessons[flatIndex + 1] : null;

  const isCompleted = progress.completedLessons.includes(currentLesson.id);
  const isLocalRuntime =
    currentLesson.codeExample.runtime === 'local' ||
    currentLesson.codeExample.language !== 'python';
  const isPyodideBusy = vm.status === 'booting' || vm.status === 'running';
  const isCodeModified = editableCode !== currentLesson.codeExample.code;

  const analogyTitle = currentLesson.intuition.analogyTitle.trim();
  const analogyBody = currentLesson.intuition.analogyBody.trim();
  const showAnalogy = Boolean(analogyTitle || analogyBody);

  const quizCorrectCount = currentLesson.miniQuiz.reduce(
    (acc, q, idx) => acc + (quizAnswers[idx] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    onRecordQuizScore(currentLesson.id, quizCorrectCount, currentLesson.miniQuiz.length);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizAttempt((a) => a + 1);
  };

  const handleCopyCode = () => {
    navigator.clipboard
      ?.writeText(isLocalRuntime ? currentLesson.codeExample.code : editableCode)
      .catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleRestoreCode = () => {
    setCodeDrafts((prev) => {
      const next = { ...prev };
      delete next[currentLesson.id];
      return next;
    });
    setCodeResult(null);
    setCodeExecError(null);
  };

  const handleRunLessonCode = async () => {
    setCodeExecError(null);
    try {
      const res = await vm.runCode(editableCode);
      setCodeResult(res);
    } catch (err) {
      setCodeResult(null);
      setCodeExecError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleCodeKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = editableCode.substring(0, start) + '    ' + editableCode.substring(end);
      setEditableCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const outputMatchesExpected =
    codeResult !== null &&
    !codeResult.stderr &&
    codeResult.stdout.trim() === currentLesson.codeExample.expectedOutput.trim();

  const displayedCodeError =
    codeExecError || (vm.status === 'error' ? vm.statusMessage : null);

  // Capstone self-assessment summary (Week 14)
  const capstoneScores = progress.capstoneScores ?? {};
  const capstoneEvaluatedCount = capstoneRubric.filter(
    (c) => capstoneScores[c.id] !== undefined
  ).length;
  const capstoneTotalPoints = capstoneRubric.reduce(
    (sum, c) => sum + (capstoneScores[c.id] ?? 0),
    0
  );
  const capstoneMaxPoints = capstoneRubric.reduce((sum, c) => sum + c.maxPoints, 0);
  const capstonePassed =
    capstoneRubric.length > 0 &&
    capstoneEvaluatedCount === capstoneRubric.length &&
    capstoneTotalPoints >= 70;

  const handleMobilePickLesson = (wId: number, lId: string) => {
    setMobileMenuOpen(false);
    onSelectWeekLesson(wId, lId);
  };

  const renderWeekList = (isMobile: boolean) => (
    <ul className="m-0 list-none p-0 divide-y divide-[var(--linha)] border-t border-[var(--linha)]">
      {weeks.map((w) => {
        const isExpanded = isMobile ? w.id === expandedMobileWeekId : w.id === currentWeek.id;
        const doneCount = w.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;

        return (
          <li key={w.id} className="py-2.5">
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => {
                if (isMobile) {
                  setExpandedMobileWeekId((prev) => (prev === w.id ? -1 : w.id));
                } else if (w.lessons[0]) {
                  onSelectWeekLesson(w.id, w.lessons[0].id);
                }
              }}
              className="flex w-full cursor-pointer items-baseline justify-between gap-2 border-0 bg-transparent p-0 text-left text-[15px] leading-[1.4] text-[var(--tinta)] hover:text-[var(--caneta)]"
            >
              <span className={w.id === currentWeek.id ? 'font-extrabold' : 'font-semibold'}>
                Semana {w.id}. <InlineMathText text={w.title} />
              </span>
              <span className="shrink-0 tabular-nums text-[15px] text-[var(--grafite)]">
                {doneCount}/{w.lessons.length}
              </span>
            </button>

            {isExpanded && (
              <ol className="mt-2 mb-1 list-none space-y-1 p-0">
                {w.lessons.map((lesson) => {
                  const active = lesson.id === currentLesson.id;
                  const done = progress.completedLessons.includes(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() =>
                          isMobile
                            ? handleMobilePickLesson(w.id, lesson.id)
                            : onSelectWeekLesson(w.id, lesson.id)
                        }
                        className={`flex w-full cursor-pointer items-baseline gap-2 border-0 bg-transparent py-1.5 text-left text-[15px] leading-[1.4] ${
                          active
                            ? 'border-l-2 border-[var(--caneta)] pl-2.5 font-bold text-[var(--caneta)]'
                            : 'pl-3 text-[var(--grafite)] hover:text-[var(--tinta)]'
                        }`}
                      >
                        <span className="shrink-0 tabular-nums">{lesson.number}</span>
                        <span className="min-w-0 flex-1">
                          <InlineMathText text={lesson.title} />
                        </span>
                        {done && (
                          <span
                            className="shrink-0 font-bold text-[var(--ok-text)]"
                            aria-label="Aula concluída"
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </li>
        );
      })}
    </ul>
  );

  const hasPracticeLinks = Boolean(
    currentWeek.pythonLabId || currentWeek.recommendedPlaygroundId || currentWeek.clusterVmId
  );

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-10 lg:space-y-0">
      {/* Seletor compacto de aula no celular */}
      <div className="lg:hidden border-b border-[var(--linha)] pb-4">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-expanded={mobileMenuOpen}
          aria-controls="lista-aulas-celular"
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-2.5 text-left text-[var(--tinta)] hover:border-[var(--caneta)]"
        >
          <div className="min-w-0">
            <div className="text-[15px] text-[var(--grafite)] tabular-nums">
              Semana {currentWeek.id}, aula {currentLesson.number} ({totalLessons} aulas)
            </div>
            <div className="text-[16px] font-bold leading-[1.35]">
              <InlineMathText text={currentLesson.title} />
            </div>
          </div>
          <span className="flex shrink-0 items-center gap-1 text-[15px] font-semibold text-[var(--caneta)]">
            <span>{mobileMenuOpen ? 'Fechar' : 'Aulas'}</span>
            {mobileMenuOpen ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </button>

        {mobileMenuOpen && (
          <nav
            id="lista-aulas-celular"
            aria-label="Lista de aulas"
            className="mt-3 max-h-[55vh] overflow-y-auto pr-1"
          >
            {renderWeekList(true)}
          </nav>
        )}
      </div>

      {/* Lista lateral simples no desktop, rolando sozinha */}
      <aside
        aria-label="Lista de aulas"
        className="hidden lg:block lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:border-r lg:border-[var(--linha)] lg:pr-5"
      >
        <p className="m-0 mb-3 text-[15px] font-bold text-[var(--grafite)] tabular-nums">
          {weeks.length} semanas, {totalLessons} aulas
        </p>
        {renderWeekList(false)}
      </aside>

      {/* Conteúdo principal da aula */}
      <article className="min-w-0">
        {/* Cabeçalho da aula */}
        <header className="max-w-[68ch]">
          <p className="m-0 mb-2 text-[16px] text-[var(--grafite)] tabular-nums">
            Semana {currentWeek.id}, aula {currentLesson.number}, cerca de{' '}
            {currentLesson.durationMin} minutos
          </p>

          <h1 className="m-0 text-[32px] sm:text-[42px] font-extrabold leading-[1.1] tracking-[-0.015em] text-[var(--tinta)]">
            <InlineMathText text={currentLesson.title} />
          </h1>

          <p className="mt-3 mb-0 text-[18px] leading-[1.6] text-[var(--grafite)]">
            <InlineMathText text={currentLesson.tagline} />
          </p>

          <p className="mt-2.5 mb-0 text-[15px] leading-[1.5] text-[var(--grafite)]">
            Pré-requisito: <InlineMathText text={currentWeek.mathPrereq} />
          </p>

          {hasPracticeLinks && (
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
              {currentWeek.pythonLabId && (
                <button
                  type="button"
                  onClick={() => onLaunchPythonLab(currentWeek.pythonLabId)}
                  className="cursor-pointer border-0 bg-transparent p-0 text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
                >
                  Exercício em Python da semana {currentWeek.id}
                </button>
              )}
              {currentWeek.recommendedPlaygroundId && (
                <button
                  type="button"
                  onClick={() => onLaunchPlayground(currentWeek.recommendedPlaygroundId!)}
                  className="cursor-pointer border-0 bg-transparent p-0 text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
                >
                  Abrir simulador visual
                </button>
              )}
              {currentWeek.clusterVmId && (
                <button
                  type="button"
                  onClick={() => onLaunchClusterVm(currentWeek.clusterVmId!)}
                  className="cursor-pointer border-0 bg-transparent p-0 text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
                >
                  Simulador guiado de cluster
                </button>
              )}
            </div>
          )}
        </header>

        {/* Abertura, analogia (condicional) e pontos principais */}
        <section className="mt-8 max-w-[68ch] border-t border-[var(--linha)] pt-7">
          <p className="text-[18px] leading-[1.6] text-[var(--tinta)]">
            <InlineMathText text={currentLesson.intuition.hook} />
          </p>

          {showAnalogy && (
            <div className="mt-6 flex flex-col gap-2 border-l-[3px] border-[var(--linha-forte)] pl-4">
              {analogyTitle && (
                <p className="text-[18px] font-bold leading-[1.45] text-[var(--tinta)]">
                  <InlineMathText text={analogyTitle} />
                </p>
              )}
              {analogyBody && (
                <p className="text-[18px] leading-[1.6] text-[var(--tinta)]">
                  <InlineMathText text={analogyBody} />
                </p>
              )}
            </div>
          )}

          {currentLesson.intuition.keyTakeaways.length > 0 && (
            <div className="mt-7">
              <p className="m-0 mb-2.5 text-[16px] font-bold text-[var(--tinta)]">
                Pontos principais desta aula
              </p>
              <ul className="m-0 list-disc space-y-2 pl-6 text-[17px] leading-[1.6] text-[var(--tinta)]">
                {currentLesson.intuition.keyTakeaways.map((tk, i) => (
                  <li key={i}>
                    <InlineMathText text={tk} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Seções de conteúdo com notas na margem em tela larga e no fluxo em tela estreita */}
        <div className="mt-10 space-y-12">
          {currentLesson.sections.map((sec, idx) => {
            const calloutTitle = sec.callout?.title.trim() ?? '';
            const calloutBorder =
              sec.callout?.type === 'warning'
                ? 'border-[var(--corretor)]'
                : 'border-[var(--caneta)]';

            return (
              <div
                key={idx}
                className="xl:grid xl:grid-cols-[minmax(0,68ch)_240px] xl:gap-x-10"
              >
                <section className="max-w-[68ch] min-w-0">
                  <h2 className="m-0 mb-4 text-[25px] sm:text-[27px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
                    <InlineMathText text={stripLeadingNumber(sec.title)} />
                  </h2>
                  <RichMathText text={sec.body} className="text-[18px] leading-[1.6]" />
                </section>

                {sec.callout && (
                  <aside
                    className={`mt-6 max-w-[68ch] self-start border-t-[3px] pt-2.5 text-[16px] leading-[1.5] text-[var(--grafite)] xl:mt-12 xl:max-w-none ${calloutBorder}`}
                  >
                    {calloutTitle && (
                      <p className="m-0 mb-1.5 font-bold text-[var(--tinta)]">
                        <InlineMathText text={ensureTrailingStop(calloutTitle)} />
                      </p>
                    )}
                    <RichMathText
                      text={sec.callout.content}
                      className="text-[16px] leading-[1.5]"
                    />
                  </aside>
                )}
              </div>
            );
          })}
        </div>

        {/* A conta por trás */}
        <section className="mt-14 max-w-[68ch] border-t border-[var(--linha)] pt-10 min-w-0">
          <h2 className="text-[25px] sm:text-[27px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
            A conta por trás
          </h2>
          <p className="mt-3 text-[17px] font-semibold text-[var(--grafite)]">
            <InlineMathText text={currentLesson.mathDeepDive.title} />
          </p>

          <div className="my-5 max-w-full overflow-x-auto overflow-y-hidden border-y border-[var(--linha)] py-4 px-2">
            <MathFormula latex={currentLesson.mathDeepDive.formulaLatex} display />
          </div>

          <p className="m-0 text-[18px] leading-[1.6] text-[var(--tinta)]">
            <InlineMathText text={currentLesson.mathDeepDive.explanation} />
          </p>

          <h3 className="mt-8 mb-3 text-[20px] font-bold text-[var(--tinta)]">
            O que cada símbolo quer dizer
          </h3>
          <dl className="m-0 divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
            {currentLesson.mathDeepDive.symbolGlossary.map((sym, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-x-5 gap-y-1 py-3 sm:grid-cols-[minmax(76px,auto)_1fr] sm:items-baseline"
              >
                <dt className="max-w-full overflow-x-auto text-[18px] text-[var(--tinta)]">
                  <MathFormula latex={sym.symbol} />
                </dt>
                <dd className="m-0 min-w-0 text-[16px] leading-[1.55] text-[var(--grafite)]">
                  <strong className="font-bold text-[var(--tinta)]">
                    <InlineMathText text={ensureTrailingStop(sym.meaning)} />
                  </strong>{' '}
                  <InlineMathText text={sym.intuition} />
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-8 text-[20px] font-bold leading-[1.3] text-[var(--tinta)]">
            Exemplo com números
          </h3>
          <p className="mt-2 mb-3 text-[17px] font-semibold leading-[1.45] text-[var(--grafite)]">
            <InlineMathText text={currentLesson.mathDeepDive.workedExample.title} />
          </p>
          <ol className="list-decimal space-y-2.5 pl-6 text-[17px] leading-[1.6] text-[var(--tinta)]">
            {currentLesson.mathDeepDive.workedExample.steps.map((step, i) => (
              <li key={i}>
                <InlineMathText text={step} />
              </li>
            ))}
          </ol>
          <p className="mt-4 border-l-[3px] border-[var(--acerto-borda)] pl-4 text-[17px] leading-[1.55] font-semibold text-[var(--tinta)]">
            Resultado:{' '}
            <InlineMathText text={currentLesson.mathDeepDive.workedExample.conclusion} />
          </p>
        </section>

        {/* Rode o código */}
        <section className="mt-14 max-w-[68ch] border-t border-[var(--linha)] pt-10 min-w-0">
          <h2 className="text-[25px] sm:text-[27px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
            Rode o código
          </h2>
          <p className="mt-3 text-[17px] font-semibold text-[var(--tinta)]">
            <InlineMathText text={currentLesson.codeExample.title} />
          </p>
          <p className="mt-2 text-[17px] leading-[1.6] text-[var(--grafite)]">
            <InlineMathText text={currentLesson.codeExample.description} />
          </p>

          {isLocalRuntime && (
            <p className="mt-4 border-l-[3px] border-[var(--linha-forte)] pl-4 text-[16px] leading-[1.55] text-[var(--grafite)]">
              Este exemplo depende de pacotes ou recursos fora do navegador, como PyTorch ou rede.
              Copie o código para rodar no Google Colab ou no seu computador. A saída abaixo é um
              exemplo.
            </p>
          )}

          <div className="codigo-caixa antes-codigo overflow-hidden rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--codigo-bg)] text-[var(--codigo-texto)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--codigo-borda)] bg-[var(--codigo-cabecalho)] px-4 py-2.5">
              <span className="text-[15px] text-[var(--codigo-suave)]">
                {isLocalRuntime ? 'Rode no Colab ou localmente' : vm.statusMessage}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="cursor-pointer rounded-[4px] border border-[#5d8d7f] bg-transparent px-3 py-1.5 text-[15px] font-semibold text-[#f1f6f2] hover:bg-[#1f4f42]"
                >
                  {copiedCode ? 'Copiado' : 'Copiar'}
                </button>

                {!isLocalRuntime && isCodeModified && (
                  <button
                    type="button"
                    onClick={handleRestoreCode}
                    className="cursor-pointer rounded-[4px] border border-[#5d8d7f] bg-transparent px-3 py-1.5 text-[15px] font-semibold text-[#f1f6f2] hover:bg-[#1f4f42]"
                  >
                    Restaurar
                  </button>
                )}

                {!isLocalRuntime && (
                  <button
                    type="button"
                    onClick={handleRunLessonCode}
                    disabled={isPyodideBusy}
                    className="cursor-pointer rounded-[4px] border-0 bg-[var(--amarelo)] px-4 py-1.5 text-[15px] font-extrabold text-[#1a2420] hover:bg-[#f9e083] disabled:opacity-50"
                  >
                    {isPyodideBusy ? 'Rodando...' : 'Rodar o código'}
                  </button>
                )}
              </div>
            </div>

            {isLocalRuntime ? (
              <pre className="m-0 overflow-x-auto p-4 font-mono text-[15px] leading-[1.55] text-[var(--codigo-texto)]">
                <code>{currentLesson.codeExample.code}</code>
              </pre>
            ) : (
              <textarea
                value={editableCode}
                onChange={(e) => setEditableCode(e.target.value)}
                onKeyDown={handleCodeKeyDown}
                spellCheck={false}
                aria-label="Código Python editável da aula"
                rows={Math.min(22, Math.max(8, editableCode.split('\n').length + 1))}
                className="block w-full resize-y border-0 bg-transparent p-4 font-mono text-[15px] leading-[1.55] text-[var(--codigo-texto)] focus:outline-none"
              />
            )}

            {/* Saída dentro da mesma caixa de código (sem cartão dentro de cartão) */}
            <div
              className="flex flex-col gap-4 border-t border-[var(--codigo-borda)] bg-[#0b1d18] p-4"
              aria-live="polite"
            >
              {!isLocalRuntime && (
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[15px] text-[var(--codigo-suave)]">
                    <span className="font-semibold text-[#f1f6f2]">Sua saída</span>
                    <div className="flex items-center gap-3 tabular-nums">
                      {outputMatchesExpected && (
                        <span className="font-semibold text-[#9ce0be]">
                          Igual à saída esperada
                        </span>
                      )}
                      {codeResult && <span>{codeResult.durationMs} ms</span>}
                    </div>
                  </div>

                  {displayedCodeError && (
                    <div
                      role="alert"
                      className="rounded-[4px] border-2 border-[#ffb3ac] bg-[#3b2220] p-3 text-[15px] text-[#f1f6f2] whitespace-pre-wrap"
                    >
                      {displayedCodeError}
                    </div>
                  )}

                  {!codeResult && !displayedCodeError && (
                    <p className="m-0 text-[15px] text-[var(--codigo-suave)]">
                      Clique em Rodar o código para ver a saída aqui.
                    </p>
                  )}

                  {codeResult?.stdout && (
                    <pre className="m-0 max-w-full overflow-x-auto font-mono text-[15px] leading-[1.55] text-[#f1f6f2] whitespace-pre-wrap">
                      {codeResult.stdout}
                    </pre>
                  )}

                  {codeResult && !codeResult.stdout && !codeResult.stderr && (
                    <p className="m-0 font-mono text-[15px] text-[var(--codigo-suave)]">
                      (sem saída)
                    </p>
                  )}

                  {codeResult?.stderr && (
                    <pre
                      role="alert"
                      className="mt-2 mb-0 max-w-full overflow-x-auto rounded-[4px] border border-[#ffb3ac] bg-[#3b2220] p-3 font-mono text-[15px] leading-[1.55] text-[#ffd0cb] whitespace-pre-wrap"
                    >
                      {codeResult.stderr}
                    </pre>
                  )}
                </div>
              )}

              <div
                className={
                  !isLocalRuntime ? 'border-t border-[var(--codigo-borda)] pt-3.5' : ''
                }
              >
                <div className="mb-1.5 text-[15px] font-semibold text-[var(--codigo-suave)]">
                  {isLocalRuntime ? 'Saída esperada (exemplo)' : 'Saída esperada'}
                </div>
                <pre className="m-0 max-w-full overflow-x-auto font-mono text-[15px] leading-[1.55] text-[#9ce0be] whitespace-pre-wrap">
                  {currentLesson.codeExample.expectedOutput}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Erros comuns */}
        <section className="mt-14 max-w-[68ch] border-t border-[var(--linha)] pt-10 min-w-0">
          <h2 className="m-0 mb-5 text-[25px] sm:text-[27px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
            Erros comuns
          </h2>

          <ul className="list-none divide-y divide-[var(--linha)] border-y border-[var(--linha)] p-0">
            {currentLesson.commonPitfalls.map((pit, idx) => (
              <li key={idx} className="flex flex-col gap-2.5 py-5 text-[17px] leading-[1.6]">
                <p className="text-[var(--grafite)]">
                  <strong className="font-bold text-[var(--corretor)]">Erro comum:</strong>{' '}
                  <InlineMathText text={pit.myth} />
                </p>
                <p className="text-[var(--tinta)]">
                  <strong className="font-bold text-[var(--ok-text)]">Na prática:</strong>{' '}
                  <InlineMathText text={pit.reality} />
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Exercícios */}
        {currentLesson.exercises && currentLesson.exercises.length > 0 && (
          <section className="mt-14 max-w-[68ch] border-t border-[var(--linha)] pt-10 min-w-0">
            <h2 className="mb-5 text-[25px] sm:text-[27px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
              Exercícios
            </h2>

            <ol className="list-none divide-y divide-[var(--linha)] border-y border-[var(--linha)] p-0">
              {currentLesson.exercises.map((ex, idx) => {
                const hintOpen = Boolean(openHints[idx]);
                const solOpen = Boolean(openSolutions[idx]);
                return (
                  <li key={idx} className="flex flex-col gap-3.5 py-6">
                    <div className="grid grid-cols-[auto_1fr] gap-x-2.5 text-[18px] leading-[1.6] text-[var(--tinta)]">
                      <span className="tabular-nums font-bold text-[var(--grafite)]">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <RichMathText text={ex.prompt} className="text-[18px] leading-[1.6]" />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 sm:pl-6">
                      {ex.hint && (
                        <button
                          type="button"
                          aria-expanded={hintOpen}
                          onClick={() =>
                            setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-1.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                        >
                          {hintOpen ? 'Esconder dica' : 'Ver dica'}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-expanded={solOpen}
                        onClick={() =>
                          setOpenSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-1.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                      >
                        {solOpen ? 'Esconder solução' : 'Ver solução'}
                      </button>
                    </div>

                    {ex.hint && hintOpen && (
                      <div className="border-l-[3px] border-[var(--linha-forte)] pl-4 text-[16px] leading-[1.55] text-[var(--grafite)] sm:ml-6">
                        <p className="m-0 mb-1 font-bold text-[var(--tinta)]">Dica</p>
                        <RichMathText text={ex.hint} className="text-[16px] leading-[1.55]" />
                      </div>
                    )}

                    {solOpen && (
                      <div className="border-l-[3px] border-[var(--acerto-borda)] pl-4 text-[16px] leading-[1.55] text-[var(--tinta)] sm:ml-6">
                        <p className="m-0 mb-1 font-bold text-[var(--ok-text)]">Solução</p>
                        <RichMathText text={ex.solution} className="text-[16px] leading-[1.55]" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* Confira se entendeu (Mini-quiz) */}
        <section className="mt-14 max-w-[68ch] border-t border-[var(--linha)] pt-10 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-[25px] sm:text-[27px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
              Confira se entendeu
            </h2>
            {progress.passedQuizzes[currentLesson.id] !== undefined && (
              <span className="text-[15px] text-[var(--grafite)] tabular-nums">
                Melhor resultado: {progress.passedQuizzes[currentLesson.id]} de{' '}
                {currentLesson.miniQuiz.length}
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-8">
            {currentLesson.miniQuiz.map((q, qIdx) => {
              const selectedOrigIdx = quizAnswers[qIdx];
              const order =
                quizOptionOrders[`${currentLesson.id}-${qIdx}`] ??
                q.options.map((_, i) => i);

              return (
                <div key={`${currentLesson.id}-${qIdx}`}>
                  <p className="text-[18px] font-semibold leading-[1.55] text-[var(--tinta)]">
                    {qIdx + 1}. <InlineMathText text={q.question} />
                  </p>

                  <div
                    className="questao-opcoes"
                    role="group"
                    aria-label={`Opções da questão ${qIdx + 1}`}
                  >
                    {order.map((origIdx) => {
                      const opt = q.options[origIdx];
                      const isChosen = selectedOrigIdx === origIdx;
                      const isCorrect = origIdx === q.correctIndex;

                      let btnStyle =
                        'border border-[var(--linha-forte)] bg-transparent text-[var(--tinta)] hover:border-[var(--caneta)]';
                      if (quizSubmitted) {
                        if (isCorrect) {
                          btnStyle =
                            'border-2 border-[var(--acerto-borda)] bg-[var(--acerto-bg)] font-semibold text-[var(--tinta)]';
                        } else if (isChosen && !isCorrect) {
                          btnStyle =
                            'border-2 border-[var(--corretor)] bg-[var(--erro-bg)] text-[var(--tinta)]';
                        } else {
                          btnStyle =
                            'border border-[var(--linha)] bg-transparent text-[var(--grafite)]';
                        }
                      } else if (isChosen) {
                        btnStyle =
                          'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-semibold text-[var(--tinta)]';
                      }

                      return (
                        <button
                          type="button"
                          key={origIdx}
                          disabled={quizSubmitted}
                          aria-pressed={isChosen}
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [qIdx]: origIdx }))
                          }
                          className={`block w-full cursor-pointer rounded-[4px] px-4 py-3 text-left text-[17px] leading-[1.5] disabled:cursor-default ${btnStyle}`}
                        >
                          <InlineMathText text={opt} />
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && (
                    <p
                      className="mt-4 border-l-[3px] border-[var(--linha-forte)] pl-4 text-[16px] leading-[1.55] text-[var(--grafite)]"
                      aria-live="polite"
                    >
                      <strong className="font-bold text-[var(--tinta)]">Explicação:</strong>{' '}
                      <InlineMathText text={q.explanation} />
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {quizSubmitted && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-6 border-l-[3px] pl-4 text-[17px] leading-[1.55] font-semibold text-[var(--tinta)] ${
                quizCorrectCount === currentLesson.miniQuiz.length
                  ? 'border-[var(--acerto-borda)]'
                  : 'border-[var(--caneta)]'
              }`}
            >
              Você acertou {quizCorrectCount} de {currentLesson.miniQuiz.length}.{' '}
              {quizCorrectCount === currentLesson.miniQuiz.length
                ? 'Todas as respostas estão corretas.'
                : 'Leia as explicações acima ou tente de novo com as opções embaralhadas.'}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {!quizSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={Object.keys(quizAnswers).length < currentLesson.miniQuiz.length}
                className="cursor-pointer rounded-[4px] border-2 border-[var(--tinta)] bg-transparent px-5 py-2.5 text-[16px] font-bold text-[var(--tinta)] hover:bg-[var(--papel-suave)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Conferir respostas
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2.5 text-[16px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
              >
                Refazer com outra ordem
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleLessonComplete(currentLesson.id)}
              aria-pressed={isCompleted}
              className={`cursor-pointer rounded-[4px] px-4 py-2.5 text-[16px] font-semibold ${
                isCompleted
                  ? 'border-2 border-[var(--acerto-borda)] bg-[var(--acerto-bg)] text-[var(--tinta)]'
                  : 'border border-[var(--linha-forte)] bg-transparent text-[var(--tinta)] hover:border-[var(--caneta)]'
              }`}
            >
              {isCompleted ? 'Aula concluída ✓' : 'Marcar aula como concluída'}
            </button>
          </div>
        </section>

        {/* Autoavaliação do projeto final (Semana 14) */}
        {currentWeek.id === 14 && capstoneRubric.length > 0 && (
          <section className="mt-14 max-w-[68ch] border-t border-[var(--linha)] pt-10 min-w-0">
            <h2 className="text-[25px] sm:text-[27px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
              Autoavaliação do projeto final
            </h2>
            <p className="mt-3 text-[17px] leading-[1.6] text-[var(--grafite)]">
              Avalie seu projeto em cada critério abaixo. Para emitir o certificado, preencha todos
              os critérios e some pelo menos 70 de {capstoneMaxPoints} pontos.
            </p>
            <p className="mt-3 mb-6 text-[16px] font-semibold text-[var(--tinta)] tabular-nums">
              Pontuação atual: {capstoneTotalPoints} de {capstoneMaxPoints} pontos (
              {capstoneEvaluatedCount} de {capstoneRubric.length} critérios avaliados)
            </p>

            <div className="divide-y divide-[var(--linha)] border-y border-[var(--linha)]">
              {capstoneRubric.map((criterion) => {
                const chosenPoints = capstoneScores[criterion.id];
                return (
                  <div key={criterion.id} className="flex flex-col gap-3.5 py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[19px] font-bold text-[var(--tinta)]">
                        <InlineMathText text={criterion.title} />
                      </h3>
                      <span className="tabular-nums text-[15px] text-[var(--grafite)]">
                        {chosenPoints !== undefined ? chosenPoints : '0'} / {criterion.maxPoints}{' '}
                        pontos
                      </span>
                    </div>
                    <p className="text-[16px] leading-[1.55] text-[var(--grafite)]">
                      <InlineMathText text={criterion.description} />
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {criterion.levels.map((lvl) => {
                        const selected = chosenPoints === lvl.points;
                        return (
                          <button
                            type="button"
                            key={lvl.points}
                            aria-pressed={selected}
                            onClick={() => onSetCapstoneScore(criterion.id, lvl.points)}
                            className={`cursor-pointer rounded-[4px] p-3 text-left text-[15px] leading-[1.45] ${
                              selected
                                ? 'border-2 border-[var(--acerto-borda)] bg-[var(--acerto-bg)] font-semibold text-[var(--tinta)]'
                                : 'border border-[var(--linha-forte)] bg-transparent text-[var(--tinta)] hover:border-[var(--caneta)]'
                            }`}
                          >
                            <span className="block tabular-nums font-bold">
                              {lvl.points} pontos
                            </span>
                            <span className="mt-0.5 block font-normal text-[var(--grafite)]">
                              <InlineMathText text={lvl.description} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              role="status"
              aria-live="polite"
              className={`mt-5 border-l-[3px] pl-4 text-[16px] leading-[1.55] text-[var(--tinta)] ${
                capstonePassed ? 'border-[var(--acerto-borda)]' : 'border-[var(--linha-forte)]'
              }`}
            >
              <p>
                {capstonePassed
                  ? 'Requisito do projeto final cumprido: todos os critérios avaliados com soma de 70 pontos ou mais.'
                  : capstoneEvaluatedCount < capstoneRubric.length
                  ? capstoneRubric.length - capstoneEvaluatedCount === 1
                    ? 'Falta avaliar 1 critério.'
                    : `Faltam avaliar ${capstoneRubric.length - capstoneEvaluatedCount} critérios.`
                  : `Soma atual: ${capstoneTotalPoints} pontos. Revise seu projeto até atingir pelo menos 70 pontos.`}
              </p>
              {capstonePassed && onOpenCertificate && (
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="mt-3 cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                >
                  Ir para o certificado
                </button>
              )}
            </div>
          </section>
        )}

        {/* Referências */}
        {currentLesson.references && currentLesson.references.length > 0 && (
          <section className="mt-14 max-w-[68ch] border-t border-[var(--linha)] pt-10 min-w-0">
            <h2 className="m-0 mb-4 text-[22px] font-bold leading-[1.25] text-[var(--tinta)]">
              Para ler mais
            </h2>
            <ul className="m-0 list-disc space-y-2.5 pl-6 text-[16px] leading-[1.55]">
              {currentLesson.references.map((ref, idx) => {
                const kindLabel = REF_KIND_LABELS[ref.kind] ?? 'guia';
                return (
                  <li key={idx}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
                    >
                      <InlineMathText text={ref.title} />
                    </a>{' '}
                    <span className="text-[var(--grafite)]">({kindLabel})</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Navegação entre aulas (botão principal da tela: Próxima aula) */}
        <nav
          aria-label="Navegação entre aulas"
          className="mt-14 flex max-w-[68ch] flex-col gap-4 border-t border-[var(--linha)] pt-8 sm:flex-row sm:items-center sm:justify-between"
        >
          {prevItem ? (
            <button
              type="button"
              onClick={() => onSelectWeekLesson(prevItem.weekId, prevItem.lesson.id)}
              className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-3 text-left text-[15px] leading-[1.4] text-[var(--tinta)] hover:border-[var(--caneta)] sm:max-w-[46%]"
            >
              <span className="block text-[15px] text-[var(--grafite)]">Aula anterior</span>
              <span className="mt-0.5 block font-semibold">
                {prevItem.lesson.number} <InlineMathText text={prevItem.lesson.title} />
              </span>
            </button>
          ) : (
            <div />
          )}

          {nextItem && (
            <button
              type="button"
              onClick={() => onSelectWeekLesson(nextItem.weekId, nextItem.lesson.id)}
              className="cursor-pointer rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-5 py-3 text-left text-[16px] leading-[1.4] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] sm:max-w-[50%] sm:text-right"
            >
              <span className="block text-[15px] font-normal opacity-90">Próxima aula</span>
              <span className="mt-0.5 block font-extrabold">
                {nextItem.lesson.number} <InlineMathText text={nextItem.lesson.title} />
              </span>
            </button>
          )}
        </nav>
      </article>
    </div>
  );
};
