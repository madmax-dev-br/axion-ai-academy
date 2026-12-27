import React, { useState, useEffect } from 'react';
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
  Terminal,
  Cpu,
  Server,
  Copy,
  Check,
  HelpCircle,
} from 'lucide-react';
import type { Lesson, PlaygroundId, UserProgress, Week } from '../types/course';
import { MathFormula, RichMathText, InlineMathText } from './MathText';

interface CurriculumViewProps {
  weeks: Week[];
  selectedWeekId: number;
  selectedLessonId: string;
  progress: UserProgress;
  onSelectWeekLesson: (weekId: number, lessonId: string) => void;
  onToggleLessonComplete: (lessonId: string) => void;
  onRecordQuizScore: (lessonId: string, score: number, total: number) => void;
  onLaunchPlayground: (pgId: PlaygroundId) => void;
  onLaunchPythonLab: (labId: string) => void;
  onLaunchClusterVm: (vmId: string) => void;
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

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  weeks,
  selectedWeekId,
  selectedLessonId,
  progress,
  onSelectWeekLesson,
  onToggleLessonComplete,
  onRecordQuizScore,
  onLaunchPlayground,
  onLaunchPythonLab,
  onLaunchClusterVm,
}) => {
  const currentWeek = weeks.find((w) => w.id === selectedWeekId) || weeks[0];
  const currentLesson: Lesson | undefined =
    currentWeek?.lessons.find((l) => l.id === selectedLessonId) || currentWeek?.lessons[0];

  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setCopiedCode(false);
  }, [currentLesson?.id]);

  if (!currentWeek || !currentLesson) return null;

  // Flat list of all lessons for Prev / Next navigation
  const flatLessons = weeks.flatMap((w) => w.lessons.map((l) => ({ weekId: w.id, lesson: l })));
  const flatIndex = flatLessons.findIndex((item) => item.lesson.id === currentLesson.id);
  const prevItem = flatIndex > 0 ? flatLessons[flatIndex - 1] : null;
  const nextItem = flatIndex < flatLessons.length - 1 ? flatLessons[flatIndex + 1] : null;

  const isCompleted = progress.completedLessons.includes(currentLesson.id);

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    let score = 0;
    currentLesson.miniQuiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) score++;
    });
    onRecordQuizScore(currentLesson.id, score, currentLesson.miniQuiz.length);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(currentLesson.codeExample.code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Week Navigation Sidebar */}
      <aside className="lg:col-span-3 space-y-2 lg:sticky lg:top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
        <div className="text-[11px] font-mono uppercase tracking-widest text-muted px-2 pb-1">
          12 Semanas · 36 Aulas
        </div>
        {weeks.map((w) => {
          const isSelectedWeek = w.id === currentWeek.id;
          const doneCount = w.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
          return (
            <div
              key={w.id}
              className={`rounded-2xl border transition overflow-hidden ${
                isSelectedWeek
                  ? 'bg-surface border-indigo-500/50'
                  : 'bg-surface/60 border-subtle hover:border-strong'
              }`}
            >
              <button
                onClick={() => onSelectWeekLesson(w.id, w.lessons[0].id)}
                className="w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-mono text-indigo-400">
                    SEMANA {String(w.id).padStart(2, '0')} · {w.phase}
                  </div>
                  <div className="text-xs font-bold text-primary truncate">{w.title}</div>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    doneCount === w.lessons.length
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-elevated text-muted'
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
                        key={lesson.id}
                        onClick={() => onSelectWeekLesson(w.id, lesson.id)}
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
                          <span className="font-mono text-[10px] opacity-70 mr-1">{lesson.number}</span>
                          {lesson.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </aside>

      {/* Main Lesson Reader */}
      <article className="lg:col-span-9 space-y-6">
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
              Pré-requisito: <strong className="text-secondary">{currentWeek.mathPrereq}</strong>
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary leading-tight">
              {currentLesson.title}
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-secondary">
              <InlineMathText text={currentLesson.tagline} />
            </p>
          </div>

          {/* Interactive Practice Launchers for this Week */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => onLaunchPythonLab(currentWeek.pythonLabId)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/35 px-3.5 py-2 text-xs font-bold text-emerald-300 transition"
            >
              <Terminal className="h-3.5 w-3.5" />
              Praticar na VM Python (Semana {currentWeek.id})
            </button>
            {currentWeek.recommendedPlaygroundId && (
              <button
                onClick={() => onLaunchPlayground(currentWeek.recommendedPlaygroundId!)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600/15 hover:bg-cyan-600/25 border border-cyan-500/35 px-3.5 py-2 text-xs font-bold text-cyan-300 transition"
              >
                <Cpu className="h-3.5 w-3.5" />
                Abrir Playground Interativo
              </button>
            )}
            {currentWeek.clusterVmId && (
              <button
                onClick={() => onLaunchClusterVm(currentWeek.clusterVmId!)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/35 px-3.5 py-2 text-xs font-bold text-indigo-300 transition"
              >
                <Server className="h-3.5 w-3.5" />
                Missão no Cluster Linux/GPU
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
              Analogia: {currentLesson.intuition.analogyTitle}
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
                {sec.title}
              </h2>
              <RichMathText text={sec.body} className="text-sm sm:text-[15px]" />

              {sec.callout && (
                <div
                  className={`rounded-2xl border p-4 text-xs sm:text-sm space-y-1 ${
                    CALLOUT_STYLES[sec.callout.type].wrap
                  }`}
                >
                  <div className={`font-bold ${CALLOUT_STYLES[sec.callout.type].title}`}>
                    {CALLOUT_STYLES[sec.callout.type].label}: {sec.callout.title}
                  </div>
                  <p className="text-secondary leading-relaxed">
                    <InlineMathText text={sec.callout.content} />
                  </p>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* 3. Mathematical Deep Dive + Symbol Decoder + Hand Worked Example */}
        <section className="rounded-3xl bg-surface border border-indigo-500/35 p-6 space-y-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
            <Sigma className="h-4 w-4" />
            Matemática Sem Mistério — {currentLesson.mathDeepDive.title}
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
              Exemplo Numérico Feito na Mão: <InlineMathText text={currentLesson.mathDeepDive.workedExample.title} />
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
              Conclusão: <InlineMathText text={currentLesson.mathDeepDive.workedExample.conclusion} />
            </div>
          </div>
        </section>

        {/* 4. Real Python Code Example */}
        <section className="rounded-3xl bg-surface border border-subtle overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-elevated px-5 py-3.5 border-b border-subtle">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-cyan-400" />
              <span className="text-sm font-bold text-primary">{currentLesson.codeExample.title}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 rounded-lg bg-surface hover:bg-subtle px-2.5 py-1 text-xs text-secondary border border-subtle"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCode ? 'Copiado' : 'Copiar'}
              </button>
              <button
                onClick={() => onLaunchPythonLab(currentWeek.pythonLabId)}
                className="flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1 text-xs font-semibold text-white"
              >
                <Terminal className="h-3.5 w-3.5" /> Testar na VM
              </button>
            </div>
          </div>
          <div className="p-5 space-y-3">
            <p className="text-xs text-secondary">
              <InlineMathText text={currentLesson.codeExample.description} />
            </p>
            <pre className="rounded-2xl bg-[#090d16] p-4 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed border border-slate-800">
              {currentLesson.codeExample.code}
            </pre>
            <div className="rounded-xl bg-[#070a11] p-3.5 border border-slate-800">
              <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 mb-1">
                Saída Esperada (stdout)
              </div>
              <pre className="font-mono text-xs text-emerald-300/90 whitespace-pre-wrap overflow-x-auto">
                {currentLesson.codeExample.expectedOutput}
              </pre>
            </div>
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
              <div key={idx} className="rounded-2xl bg-elevated p-4 border border-subtle space-y-2 text-xs">
                <div className="text-rose-400 font-semibold">
                  ✕ Mito: <span className="font-normal text-secondary"><InlineMathText text={pit.myth} /></span>
                </div>
                <div className="text-emerald-400 font-semibold">
                  ✓ Realidade: <span className="font-normal text-primary"><InlineMathText text={pit.reality} /></span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Interactive Mini-Quiz */}
        <section className="rounded-3xl bg-surface border border-subtle p-6 space-y-4">
          <div className="flex items-center justify-between">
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
              const selected = quizAnswers[qIdx];
              return (
                <div key={qIdx} className="rounded-2xl bg-elevated p-4 border border-subtle space-y-3">
                  <div className="text-sm font-semibold text-primary">
                    {qIdx + 1}. <InlineMathText text={q.question} />
                  </div>
                  <div className="grid gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selected === optIdx;
                      const isCorrect = optIdx === q.correctIndex;
                      let btnStyle = 'bg-surface border-subtle text-secondary hover:text-primary';
                      if (quizSubmitted) {
                        if (isCorrect) btnStyle = 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold';
                        else if (isChosen && !isCorrect) btnStyle = 'bg-rose-500/15 border-rose-500 text-rose-300';
                      } else if (isChosen) {
                        btnStyle = 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-semibold';
                      }
                      return (
                        <button
                          key={optIdx}
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`text-left rounded-xl px-3.5 py-2.5 text-xs border transition ${btnStyle}`}
                        >
                          <InlineMathText text={opt} />
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div className="rounded-xl bg-surface p-3 border border-subtle text-xs text-secondary">
                      <strong className="text-cyan-400">Explicação:</strong>{' '}
                      <InlineMathText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {!quizSubmitted ? (
              <button
                onClick={handleSubmitQuiz}
                disabled={Object.keys(quizAnswers).length < currentLesson.miniQuiz.length}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white px-5 py-2.5 text-xs font-bold transition"
              >
                Verificar Respostas
              </button>
            ) : (
              <button
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="rounded-xl bg-elevated hover:bg-subtle px-4 py-2 text-xs font-semibold text-primary border border-subtle"
              >
                Refazer Quiz
              </button>
            )}

            <button
              onClick={() => onToggleLessonComplete(currentLesson.id)}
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

        {/* Bottom Prev/Next Navigation */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {prevItem ? (
            <button
              onClick={() => onSelectWeekLesson(prevItem.weekId, prevItem.lesson.id)}
              className="flex items-center gap-2 rounded-2xl bg-surface hover:bg-elevated px-4 py-3 text-xs font-semibold text-secondary hover:text-primary border border-subtle transition"
            >
              <ChevronLeft className="h-4 w-4" />
              <div className="text-left">
                <div className="text-[10px] text-muted">Anterior</div>
                <div className="text-primary">{prevItem.lesson.number} {prevItem.lesson.title}</div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextItem && (
            <button
              onClick={() => onSelectWeekLesson(nextItem.weekId, nextItem.lesson.id)}
              className="flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-4 py-3 text-xs font-semibold text-white transition"
            >
              <div className="text-right">
                <div className="text-[10px] text-indigo-200">Próxima Aula</div>
                <div>{nextItem.lesson.number} {nextItem.lesson.title}</div>
              </div>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
