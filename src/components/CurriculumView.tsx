import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  Lightbulb,
  Sigma,
  Code2,
  AlertTriangle,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Terminal,
  Cpu,
  Server,
  Copy,
  Check,
  HelpCircle,
  Play,
  RotateCcw,
  ExternalLink,
  BookMarked,
  ClipboardCheck,
  Laptop,
  Award,
  Loader2,
} from 'lucide-react';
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

const CALLOUT_STYLES = {
  tip: {
    wrap: 'bg-emerald-500/10 border-emerald-500/30',
    title: 'text-emerald-400',
    label: 'Dica Prática',
  },
  math: {
    wrap: 'bg-indigo-500/10 border-indigo-500/30',
    title: 'text-indigo-300',
    label: 'Nota Matemática',
  },
  warning: {
    wrap: 'bg-amber-500/10 border-amber-500/30',
    title: 'text-amber-300',
    label: 'Atenção',
  },
  fun: {
    wrap: 'bg-cyan-500/10 border-cyan-500/30',
    title: 'text-cyan-300',
    label: 'Curiosidade & Intuição',
  },
};

const REF_KIND_LABELS: Record<LessonReference['kind'], { label: string; cls: string }> = {
  paper: { label: 'Artigo', cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  docs: { label: 'Documentação', cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
  livro: { label: 'Livro', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  curso: { label: 'Curso', cls: 'bg-violet-500/15 text-violet-300 border-violet-500/30' },
  artigo: { label: 'Guia', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
};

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

  // Quiz state with per-attempt shuffled option orders (A1)
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizAttempt, setQuizAttempt] = useState(0);

  // Inline editable lesson code runner state (A6)
  const [editableCode, setEditableCode] = useState(currentLesson?.codeExample.code ?? '');
  const [codeResult, setCodeResult] = useState<RunResult | null>(null);
  const [codeExecError, setCodeExecError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Exercises reveal state (A16)
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});

  const vm = usePyodideVm();

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizAttempt((a) => a + 1);
    setCopiedCode(false);
    setEditableCode(currentLesson?.codeExample.code ?? '');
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

  // Build shuffled option orders per lesson and per attempt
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
      <div className="rounded-2xl bg-surface border border-subtle p-8 text-center text-sm text-secondary">
        Nenhuma aula disponível no momento.
      </div>
    );
  }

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
    navigator.clipboard?.writeText(isLocalRuntime ? currentLesson.codeExample.code : editableCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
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

  const renderWeekList = (isMobile: boolean) =>
    weeks.map((w) => {
      const isSelectedWeek = isMobile ? w.id === expandedMobileWeekId : w.id === currentWeek.id;
      const doneCount = w.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
      const allDone = w.lessons.length > 0 && doneCount === w.lessons.length;

      return (
        <div
          key={w.id}
          className={`rounded-2xl border transition overflow-hidden ${
            w.id === currentWeek.id
              ? 'bg-surface border-indigo-500/50'
              : 'bg-surface/60 border-subtle hover:border-strong'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              if (isMobile) {
                setExpandedMobileWeekId((prev) => (prev === w.id ? -1 : w.id));
              } else if (w.lessons[0]) {
                onSelectWeekLesson(w.id, w.lessons[0].id);
              }
            }}
            className="w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-[10px] font-mono text-indigo-400">
                SEMANA {String(w.id).padStart(2, '0')} · {w.phase}
              </div>
              <div className="text-xs font-bold text-primary truncate">
                <InlineMathText text={w.title} />
              </div>
            </div>
            <span
              className={`shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded ${
                allDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-elevated text-muted'
              }`}
            >
              {doneCount}/{w.lessons.length}
            </span>
          </button>

          {isSelectedWeek && (
            <div className="px-2 pb-2 space-y-1 border-t border-subtle pt-1.5">
              {w.lessons.map((lesson) => {
                const active = lesson.id === currentLesson.id;
                const done = progress.completedLessons.includes(lesson.id);
                return (
                  <button
                    type="button"
                    key={lesson.id}
                    onClick={() =>
                      isMobile
                        ? handleMobilePickLesson(w.id, lesson.id)
                        : onSelectWeekLesson(w.id, lesson.id)
                    }
                    className={`w-full text-left flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs transition ${
                      active
                        ? 'bg-indigo-600/20 text-indigo-300 font-semibold'
                        : 'text-secondary hover:bg-elevated hover:text-primary'
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        done ? 'text-emerald-400' : 'text-slate-600'
                      }`}
                    />
                    <span className="truncate">
                      <span className="font-mono text-[10px] opacity-90 mr-1">{lesson.number}</span>
                      <InlineMathText text={lesson.title} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    });

  return (
    <div className="space-y-4 lg:space-y-0 lg:grid lg:gap-6 lg:grid-cols-12 items-start">
      {/* Mobile Collapsible Week/Lesson Selector (A12) */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-expanded={mobileMenuOpen}
          className="w-full flex items-center justify-between gap-3 rounded-2xl bg-surface border border-indigo-500/40 px-4 py-3 text-left shadow-sm"
        >
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
              Semana {String(currentWeek.id).padStart(2, '0')} · Aula {currentLesson.number} ·{' '}
              {weeks.length} Semanas ({totalLessons} Aulas)
            </div>
            <div className="text-sm font-bold text-primary truncate mt-0.5">
              <InlineMathText text={currentLesson.title} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 rounded-xl bg-elevated px-2.5 py-1.5 text-xs font-semibold text-secondary border border-subtle">
            <span>Trocar</span>
            {mobileMenuOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </div>
        </button>

        {mobileMenuOpen && (
          <div className="mt-2 rounded-2xl bg-elevated/70 border border-subtle p-2.5 space-y-2 max-h-[65vh] overflow-y-auto">
            {renderWeekList(true)}
          </div>
        )}
      </div>

      {/* Desktop Week Navigation Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 space-y-2 lg:sticky lg:top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
        <div className="text-[11px] font-mono uppercase tracking-widest text-muted px-2 pb-1">
          {weeks.length} Semanas · {totalLessons} Aulas
        </div>
        {renderWeekList(false)}
      </aside>

      {/* Main Lesson Reader */}
      <article className="lg:col-span-9 space-y-6 min-w-0">
        {/* Week Banner & Direct Lab Launchers */}
        <div className="rounded-3xl bg-surface border border-subtle p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-500/15 border border-indigo-500/35 px-3 py-0.5 font-mono font-bold text-indigo-300">
                Semana {currentWeek.id} · Aula {currentLesson.number}
              </span>
              <span className="rounded-full bg-elevated px-2.5 py-0.5 text-secondary border border-subtle">
                {currentWeek.difficulty}
              </span>
              <span className="flex items-center gap-1 text-muted">
                <Clock className="h-3.5 w-3.5" /> ~{currentLesson.durationMin} min
              </span>
            </div>
            <span className="text-[11px] text-muted">
              Pré-requisito:{' '}
              <strong className="text-secondary">
                <InlineMathText text={currentWeek.mathPrereq} />
              </strong>
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary leading-tight">
              <InlineMathText text={currentLesson.title} />
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-secondary">
              <InlineMathText text={currentLesson.tagline} />
            </p>
          </div>

          {/* Interactive Practice Launchers for this Week */}
          <div className="flex flex-wrap gap-2 pt-1">
            {currentWeek.pythonLabId && (
              <button
                type="button"
                onClick={() => onLaunchPythonLab(currentWeek.pythonLabId)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/35 px-3.5 py-2 text-xs font-bold text-emerald-300 transition"
              >
                <Terminal className="h-3.5 w-3.5" />
                Lab Python da Semana {currentWeek.id} (Pyodide)
              </button>
            )}
            {currentWeek.recommendedPlaygroundId && (
              <button
                type="button"
                onClick={() => onLaunchPlayground(currentWeek.recommendedPlaygroundId!)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600/15 hover:bg-cyan-600/25 border border-cyan-500/35 px-3.5 py-2 text-xs font-bold text-cyan-300 transition"
              >
                <Cpu className="h-3.5 w-3.5" />
                Abrir Playground Interativo
              </button>
            )}
            {currentWeek.clusterVmId && (
              <button
                type="button"
                onClick={() => onLaunchClusterVm(currentWeek.clusterVmId!)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/35 px-3.5 py-2 text-xs font-bold text-indigo-300 transition"
              >
                <Server className="h-3.5 w-3.5" />
                Simulador Guiado de Cluster
              </button>
            )}
          </div>
        </div>

        {/* 1. Zero-Jargon Intuition Card */}
        <section className="rounded-3xl bg-gradient-to-br from-indigo-500/10 via-surface to-cyan-500/5 border border-indigo-500/30 p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
            <Lightbulb className="h-4 w-4 text-amber-400" />
            1. Intuição Primeiro (Explicado para Quem Nunca Viu Isso)
          </div>
          <p className="text-sm sm:text-base font-medium text-primary leading-relaxed">
            <InlineMathText text={currentLesson.intuition.hook} />
          </p>
          <div className="rounded-2xl bg-surface/90 border border-subtle p-4 space-y-1.5">
            <div className="text-xs font-bold text-cyan-400">
              Analogia: <InlineMathText text={currentLesson.intuition.analogyTitle} />
            </div>
            <p className="text-sm text-secondary leading-relaxed">
              <InlineMathText text={currentLesson.intuition.analogyBody} />
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {currentLesson.intuition.keyTakeaways.map((tk, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-xl bg-surface/70 border border-subtle p-3 text-xs text-primary"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  <InlineMathText text={tk} />
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Deep Technical Sections */}
        <div className="space-y-5">
          {currentLesson.sections.map((sec, idx) => (
            <section
              key={idx}
              className="rounded-3xl bg-surface border border-subtle p-6 space-y-4"
            >
              <h2 className="text-lg sm:text-xl font-bold text-primary flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 font-mono text-xs text-indigo-400 border border-indigo-500/30">
                  {idx + 1}
                </span>
                <InlineMathText text={stripLeadingNumber(sec.title)} />
              </h2>
              <RichMathText text={sec.body} className="text-sm sm:text-[15px]" />

              {sec.callout && (
                <div
                  className={`rounded-2xl border p-4 text-xs sm:text-sm space-y-1 ${
                    CALLOUT_STYLES[sec.callout.type].wrap
                  }`}
                >
                  <div className={`font-bold ${CALLOUT_STYLES[sec.callout.type].title}`}>
                    {CALLOUT_STYLES[sec.callout.type].label}:{' '}
                    <InlineMathText text={sec.callout.title} />
                  </div>
                  <div className="text-secondary leading-relaxed">
                    <RichMathText text={sec.callout.content} />
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* 3. Mathematical Deep Dive + Symbol Decoder + Hand Worked Example */}
        <section className="rounded-3xl bg-surface border border-indigo-500/35 p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
            <Sigma className="h-4 w-4 shrink-0" />
            <span>
              Matemática Sem Mistério — <InlineMathText text={currentLesson.mathDeepDive.title} />
            </span>
          </div>

          <div className="rounded-2xl bg-elevated border border-subtle p-5 overflow-x-auto">
            <MathFormula latex={currentLesson.mathDeepDive.formulaLatex} display />
          </div>

          <p className="text-sm text-secondary leading-relaxed">
            <InlineMathText text={currentLesson.mathDeepDive.explanation} />
          </p>

          {/* Symbol Decoder Table */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-muted">
              Decodificador de Cada Símbolo da Equação
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {currentLesson.mathDeepDive.symbolGlossary.map((sym, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-elevated p-3 border border-subtle"
                >
                  <div className="flex min-w-[52px] items-center justify-center rounded-lg bg-surface px-2 py-1.5 border border-subtle text-indigo-300">
                    <MathFormula latex={sym.symbol} />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-primary">
                      <InlineMathText text={sym.meaning} />
                    </div>
                    <div className="text-secondary mt-0.5">
                      <InlineMathText text={sym.intuition} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Worked Numerical Example */}
          <div className="rounded-2xl bg-cyan-500/5 border border-cyan-500/25 p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Exemplo Numérico Feito na Mão:{' '}
              <InlineMathText text={currentLesson.mathDeepDive.workedExample.title} />
            </div>
            <ol className="space-y-2 text-sm text-secondary">
              {currentLesson.mathDeepDive.workedExample.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 font-mono text-[11px] font-bold text-cyan-300 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">
                    <InlineMathText text={step} />
                  </span>
                </li>
              ))}
            </ol>
            <div className="rounded-xl bg-surface/90 border border-subtle p-3 text-xs sm:text-sm font-semibold text-emerald-400">
              Conclusão:{' '}
              <InlineMathText text={currentLesson.mathDeepDive.workedExample.conclusion} />
            </div>
          </div>
        </section>

        {/* 4. Interactive Python Code Example (A6) */}
        <section className="rounded-3xl bg-surface border border-subtle overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-elevated px-5 py-3.5 border-b border-subtle">
            <div className="flex items-center gap-2 min-w-0">
              <Code2 className="h-4 w-4 text-cyan-400 shrink-0" />
              <span className="text-sm font-bold text-primary">
                <InlineMathText text={currentLesson.codeExample.title} />
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center gap-1 rounded-lg bg-surface hover:bg-subtle px-2.5 py-1.5 text-xs text-secondary border border-subtle"
              >
                {copiedCode ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedCode ? 'Copiado' : 'Copiar'}
              </button>

              {!isLocalRuntime && isCodeModified && (
                <button
                  type="button"
                  onClick={() => {
                    setEditableCode(currentLesson.codeExample.code);
                    setCodeResult(null);
                    setCodeExecError(null);
                  }}
                  className="flex items-center gap-1 rounded-lg bg-surface hover:bg-subtle px-2.5 py-1.5 text-xs text-secondary border border-subtle"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restaurar
                </button>
              )}

              {isLocalRuntime ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-1.5 text-xs font-semibold text-amber-300">
                  <Laptop className="h-3.5 w-3.5" /> Rode no Colab / local
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleRunLessonCode}
                  disabled={isPyodideBusy}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-3.5 py-1.5 text-xs font-semibold text-white shadow transition"
                >
                  {isPyodideBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-current" />
                  )}
                  {isPyodideBusy ? 'Executando...' : 'Executar código'}
                </button>
              )}
            </div>
          </div>

          <div className="p-5 space-y-3.5">
            <p className="text-xs text-secondary leading-relaxed">
              <InlineMathText text={currentLesson.codeExample.description} />
            </p>

            {isLocalRuntime ? (
              <>
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2">
                  <Laptop className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    Este exemplo depende de pacotes ou recursos fora do navegador (como PyTorch, rede ou shell local). Copie o código para executá-lo no <strong>Google Colab</strong> ou na sua máquina — a saída abaixo é ilustrativa.
                  </span>
                </div>
                <pre className="rounded-2xl bg-[#090d16] p-4 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed border border-slate-800">
                  {currentLesson.codeExample.code}
                </pre>
                <div className="rounded-xl bg-[#070a11] p-3.5 border border-slate-800">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mb-1">
                    Saída Esperada (Ilustrativa)
                  </div>
                  <pre className="font-mono text-xs text-emerald-300/90 whitespace-pre-wrap overflow-x-auto">
                    {currentLesson.codeExample.expectedOutput}
                  </pre>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted">
                    <span>Editor interativo (edite e rode direto no navegador via Pyodide)</span>
                    <span className={vm.status === 'error' ? 'text-rose-400' : 'text-cyan-400'}>
                      {vm.statusMessage}
                    </span>
                  </div>
                  <textarea
                    value={editableCode}
                    onChange={(e) => setEditableCode(e.target.value)}
                    onKeyDown={handleCodeKeyDown}
                    spellCheck={false}
                    aria-label="Código Python editável da aula"
                    rows={Math.min(22, Math.max(8, editableCode.split('\n').length + 1))}
                    className="w-full rounded-2xl bg-[#090d16] p-4 font-mono text-xs text-slate-100 leading-relaxed border border-slate-800 focus:outline-none focus:border-indigo-500 resize-y"
                  />
                </div>

                {/* Side-by-side Actual vs Expected Output */}
                <div className="grid gap-3 md:grid-cols-2" aria-live="polite">
                  <div className="rounded-xl bg-[#070a11] p-3.5 border border-slate-800 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                        Sua Saída Real (Pyodide)
                      </span>
                      <div className="flex items-center gap-2">
                        {outputMatchesExpected && (
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            ✓ Igual à esperada
                          </span>
                        )}
                        {codeResult && (
                          <span className="text-[10px] font-mono text-slate-400">
                            {codeResult.durationMs} ms
                          </span>
                        )}
                      </div>
                    </div>

                    {codeExecError && (
                      <div
                        role="alert"
                        className="rounded-lg bg-rose-500/15 border border-rose-500/40 p-2.5 text-xs text-rose-200 whitespace-pre-wrap"
                      >
                        {codeExecError}
                      </div>
                    )}

                    {!codeResult && !codeExecError && (
                      <div className="text-xs font-mono text-slate-500 py-2">
                        Clique em <span className="text-emerald-400">Executar código</span> para rodar este script Python no navegador e comparar a saída.
                      </div>
                    )}

                    {codeResult?.stdout && (
                      <pre className="font-mono text-xs text-slate-200 whitespace-pre-wrap overflow-x-auto">
                        {codeResult.stdout}
                      </pre>
                    )}

                    {codeResult && !codeResult.stdout && !codeResult.stderr && (
                      <div className="text-xs font-mono text-slate-400">(sem saída em stdout)</div>
                    )}

                    {codeResult?.stderr && (
                      <pre className="mt-2 rounded-lg bg-rose-950/60 border border-rose-500/30 p-2.5 font-mono text-xs text-rose-300 whitespace-pre-wrap overflow-x-auto">
                        {codeResult.stderr}
                      </pre>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#070a11] p-3.5 border border-slate-800">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 mb-1.5">
                      Saída Esperada (stdout)
                    </div>
                    <pre className="font-mono text-xs text-emerald-300/90 whitespace-pre-wrap overflow-x-auto">
                      {currentLesson.codeExample.expectedOutput}
                    </pre>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* 5. Common Pitfalls / Myths vs Reality */}
        <section className="rounded-3xl bg-surface border border-subtle p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            Armadilhas Comuns & Mitos vs Realidade
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {currentLesson.commonPitfalls.map((pit, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-elevated p-4 border border-subtle space-y-2 text-xs"
              >
                <div className="text-rose-400 font-semibold">
                  ✕ Mito:{' '}
                  <span className="font-normal text-secondary">
                    <InlineMathText text={pit.myth} />
                  </span>
                </div>
                <div className="text-emerald-400 font-semibold">
                  ✓ Realidade:{' '}
                  <span className="font-normal text-primary">
                    <InlineMathText text={pit.reality} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Exercises with Hints & Complete Solutions (A16) */}
        {currentLesson.exercises && currentLesson.exercises.length > 0 && (
          <section className="rounded-3xl bg-surface border border-cyan-500/30 p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <ClipboardCheck className="h-4 w-4" />
              Exercícios Práticos com Solução ({currentLesson.exercises.length})
            </div>

            <div className="space-y-4">
              {currentLesson.exercises.map((ex, idx) => {
                const hintOpen = !!openHints[idx];
                const solOpen = !!openSolutions[idx];
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-elevated p-4 sm:p-5 border border-subtle space-y-3"
                  >
                    <div className="flex items-start gap-2.5 text-sm text-primary">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-500/30 font-mono text-xs font-bold text-cyan-300 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <RichMathText text={ex.prompt} className="text-sm text-primary" />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {ex.hint && (
                        <button
                          type="button"
                          aria-expanded={hintOpen}
                          onClick={() =>
                            setOpenHints((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-3 py-1.5 text-xs font-semibold text-amber-300 transition"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          {hintOpen ? 'Ocultar Dica' : 'Ver Dica'}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-expanded={solOpen}
                        onClick={() =>
                          setOpenSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {solOpen ? 'Ocultar Solução' : 'Ver Solução Completa'}
                      </button>
                    </div>

                    {ex.hint && hintOpen && (
                      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3.5 text-xs">
                        <div className="font-bold text-amber-300 mb-1">Dica</div>
                        <RichMathText text={ex.hint} className="text-xs" />
                      </div>
                    )}

                    {solOpen && (
                      <div className="rounded-xl bg-surface border border-emerald-500/30 p-4 text-xs">
                        <div className="font-bold text-emerald-400 mb-2">Solução Completa</div>
                        <RichMathText text={ex.solution} className="text-xs sm:text-sm" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 7. Interactive Mini-Quiz (A1 + A15) */}
        <section className="rounded-3xl bg-surface border border-subtle p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <HelpCircle className="h-4 w-4" />
              Checagem Rápida de Entendimento (+40 XP)
            </div>
            {progress.passedQuizzes[currentLesson.id] !== undefined && (
              <span className="text-xs font-mono text-emerald-400">
                Melhor nota: {progress.passedQuizzes[currentLesson.id]}/{currentLesson.miniQuiz.length}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {currentLesson.miniQuiz.map((q, qIdx) => {
              const selectedOrigIdx = quizAnswers[qIdx];
              const order =
                quizOptionOrders[`${currentLesson.id}-${qIdx}`] ??
                q.options.map((_, i) => i);

              return (
                <div
                  key={`${currentLesson.id}-${qIdx}`}
                  className="rounded-2xl bg-elevated p-4 border border-subtle space-y-3"
                >
                  <div className="text-sm font-semibold text-primary">
                    {qIdx + 1}. <InlineMathText text={q.question} />
                  </div>
                  <div className="grid gap-2" role="group" aria-label={`Opções da questão ${qIdx + 1}`}>
                    {order.map((origIdx) => {
                      const opt = q.options[origIdx];
                      const isChosen = selectedOrigIdx === origIdx;
                      const isCorrect = origIdx === q.correctIndex;
                      let btnStyle = 'bg-surface border-subtle text-secondary hover:text-primary';
                      if (quizSubmitted) {
                        if (isCorrect)
                          btnStyle =
                            'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold';
                        else if (isChosen && !isCorrect)
                          btnStyle = 'bg-rose-500/15 border-rose-500 text-rose-300';
                      } else if (isChosen) {
                        btnStyle =
                          'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-semibold';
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
                          className={`text-left rounded-xl px-3.5 py-2.5 text-xs border transition ${btnStyle}`}
                        >
                          <InlineMathText text={opt} />
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div
                      className="rounded-xl bg-surface p-3 border border-subtle text-xs text-secondary"
                      aria-live="polite"
                    >
                      <strong className="text-cyan-400">Explicação:</strong>{' '}
                      <InlineMathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {quizSubmitted && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl px-4 py-3 text-xs font-semibold border ${
                quizCorrectCount === currentLesson.miniQuiz.length
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-200'
              }`}
            >
              Resultado do quiz: {quizCorrectCount} de {currentLesson.miniQuiz.length} acertos.
              {quizCorrectCount === currentLesson.miniQuiz.length
                ? ' Excelente!'
                : ' Revise as explicações acima ou refaça o quiz (as alternativas são reembaralhadas).'}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {!quizSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={Object.keys(quizAnswers).length < currentLesson.miniQuiz.length}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white px-5 py-2.5 text-xs font-bold transition"
              >
                Verificar Respostas
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="rounded-xl bg-elevated hover:bg-subtle px-4 py-2 text-xs font-semibold text-primary border border-subtle"
              >
                Refazer Quiz (Nova Ordem)
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleLessonComplete(currentLesson.id)}
              aria-pressed={isCompleted}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold border transition ${
                isCompleted
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                  : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-600/20'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Aula Concluída ✓' : 'Marcar Aula como Concluída (+60 XP)'}
            </button>
          </div>
        </section>

        {/* 8. Capstone Self-Assessment Rubric on Week 14 (A8) */}
        {currentWeek.id === 14 && capstoneRubric.length > 0 && (
          <section className="rounded-3xl bg-surface border border-emerald-500/40 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Award className="h-4 w-4" />
                  Autoavaliação do Projeto Capstone (Requisito do Certificado)
                </div>
                <p className="mt-1 text-xs sm:text-sm text-secondary">
                  Avalie seu projeto final em cada critério abaixo. Para cumprir o requisito do certificado, preencha todos os critérios e atinja pelo menos <strong>70 pontos</strong> (de {capstoneMaxPoints}).
                </p>
              </div>
              <div className="rounded-2xl bg-elevated border border-subtle px-4 py-2.5 text-right shrink-0">
                <div className="text-[10px] font-mono uppercase text-muted">Nota da Autoavaliação</div>
                <div
                  className={`font-mono text-xl font-extrabold ${
                    capstonePassed ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {capstoneTotalPoints}
                  <span className="text-xs font-normal text-muted">/{capstoneMaxPoints}</span>
                </div>
                <div className="text-[10px] text-secondary">
                  {capstoneEvaluatedCount}/{capstoneRubric.length} critérios avaliados
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {capstoneRubric.map((criterion) => {
                const chosenPoints = capstoneScores[criterion.id];
                return (
                  <div
                    key={criterion.id}
                    className="rounded-2xl bg-elevated p-4 border border-subtle space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-primary">
                          <InlineMathText text={criterion.title} />
                        </h3>
                        <p className="text-xs text-secondary mt-0.5">
                          <InlineMathText text={criterion.description} />
                        </p>
                      </div>
                      <span className="font-mono text-xs text-cyan-400 shrink-0">
                        {chosenPoints !== undefined ? `${chosenPoints}` : '—'}/{criterion.maxPoints} pts
                      </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {criterion.levels.map((lvl) => {
                        const selected = chosenPoints === lvl.points;
                        return (
                          <button
                            type="button"
                            key={lvl.points}
                            aria-pressed={selected}
                            onClick={() => onSetCapstoneScore(criterion.id, lvl.points)}
                            className={`text-left rounded-xl p-3 text-xs border transition ${
                              selected
                                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-200 font-semibold'
                                : 'bg-surface border-subtle text-secondary hover:text-primary hover:border-strong'
                            }`}
                          >
                            <div className="font-mono text-[11px] font-bold text-indigo-300 mb-0.5">
                              {lvl.points} pts
                            </div>
                            <InlineMathText text={lvl.description} />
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
              className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 text-xs ${
                capstonePassed
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-200'
              }`}
            >
              <span>
                {capstonePassed
                  ? 'Requisito do Capstone concluído! Todos os critérios foram avaliados com soma ≥ 70 pontos.'
                  : capstoneEvaluatedCount < capstoneRubric.length
                  ? `Falta avaliar ${capstoneRubric.length - capstoneEvaluatedCount} critério(s) da rubrica.`
                  : `Soma atual: ${capstoneTotalPoints} pontos. Revise e melhore seu projeto até atingir pelo menos 70 pontos.`}
              </span>
              {capstonePassed && onOpenCertificate && (
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-bold transition"
                >
                  Ir para o Certificado
                </button>
              )}
            </div>
          </section>
        )}

        {/* 9. References & Further Reading (A16) */}
        {currentLesson.references && currentLesson.references.length > 0 && (
          <section className="rounded-3xl bg-surface border border-subtle p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
              <BookMarked className="h-4 w-4" />
              Referências e Leitura Complementar
            </div>
            <ul className="space-y-2">
              {currentLesson.references.map((ref, idx) => {
                const badge = REF_KIND_LABELS[ref.kind] ?? REF_KIND_LABELS.artigo;
                return (
                  <li key={idx}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl bg-elevated hover:bg-subtle px-4 py-2.5 border border-subtle transition group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-mono font-bold border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-xs sm:text-sm font-medium text-primary group-hover:text-cyan-300 truncate">
                          <InlineMathText text={ref.title} />
                        </span>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-cyan-400" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Bottom Prev/Next Navigation */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {prevItem ? (
            <button
              type="button"
              onClick={() => onSelectWeekLesson(prevItem.weekId, prevItem.lesson.id)}
              className="flex items-center gap-2 rounded-2xl bg-surface hover:bg-elevated px-4 py-3 text-xs font-semibold text-secondary hover:text-primary border border-subtle transition max-w-[48%]"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <div className="text-left min-w-0">
                <div className="text-[10px] text-muted">Anterior</div>
                <div className="text-primary truncate">
                  {prevItem.lesson.number} <InlineMathText text={prevItem.lesson.title} />
                </div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextItem && (
            <button
              type="button"
              onClick={() => onSelectWeekLesson(nextItem.weekId, nextItem.lesson.id)}
              className="flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-4 py-3 text-xs font-semibold text-white transition max-w-[48%]"
            >
              <div className="text-right min-w-0">
                <div className="text-[10px] text-indigo-200">Próxima Aula</div>
                <div className="truncate">
                  {nextItem.lesson.number} <InlineMathText text={nextItem.lesson.title} />
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
