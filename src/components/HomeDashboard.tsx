import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Flame,
  GraduationCap,
  Layers,
  Play,
  Sparkles,
  Terminal,
  Trophy,
  Database,
} from 'lucide-react';
import type { AppTab, PlaygroundId, UserProgress, Week } from '../types/course';
import { getRankForXp } from '../hooks/useCourseProgress';
import { InlineMathText } from './MathText';

interface HomeDashboardProps {
  weeks: Week[];
  progress: UserProgress;
  totalLessons: number;
  totalPythonLabs: number;
  totalClusterVms: number;
  onOpenWeek: (weekId: number, lessonId?: string) => void;
  onNavigate: (tab: AppTab) => void;
  onLaunchPlayground: (pgId: PlaygroundId) => void;
  onLaunchPythonLab: (labId: string) => void;
  onOpenProgressManager: () => void;
}

const PHASE_STYLES: Record<string, { badge: string; border: string; glow: string }> = {
  Nivelamento: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    border: 'hover:border-emerald-500/60',
    glow: 'from-emerald-500/10 to-transparent',
  },
  Fundações: {
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35',
    border: 'hover:border-indigo-500/60',
    glow: 'from-indigo-500/10 to-transparent',
  },
  'Deep Learning': {
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/35',
    border: 'hover:border-violet-500/60',
    glow: 'from-violet-500/10 to-transparent',
  },
  'LLMs & Transformers': {
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    border: 'hover:border-cyan-500/60',
    glow: 'from-cyan-500/10 to-transparent',
  },
  'Multimodal, Áudio & Fronteira': {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    border: 'hover:border-amber-500/60',
    glow: 'from-amber-500/10 to-transparent',
  },
  'Aplicações & Produção': {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    border: 'hover:border-rose-500/60',
    glow: 'from-rose-500/10 to-transparent',
  },
};

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  weeks,
  progress,
  totalLessons,
  totalPythonLabs,
  totalClusterVms,
  onOpenWeek,
  onNavigate,
  onLaunchPlayground,
  onLaunchPythonLab,
  onOpenProgressManager,
}) => {
  const rank = getRankForXp(progress.xp);
  const rankPct = rank.nextXp
    ? Math.min(100, Math.round(((progress.xp - rank.minXp) / (rank.nextXp - rank.minXp)) * 100))
    : 100;

  // Prefer last opened lesson if valid; otherwise next uncompleted lesson; otherwise first lesson
  const resumeInfo = useMemo(() => {
    if (progress.lastLessonId) {
      for (const w of weeks) {
        const found = w.lessons.find((l) => l.id === progress.lastLessonId);
        if (found) return { week: w, lesson: found, isLastOpened: true };
      }
    }
    for (const w of weeks) {
      for (const l of w.lessons) {
        if (!progress.completedLessons.includes(l.id)) {
          return { week: w, lesson: l, isLastOpened: false };
        }
      }
    }
    return weeks[0]?.lessons[0]
      ? { week: weeks[0], lesson: weeks[0].lessons[0], isLastOpened: false }
      : null;
  }, [weeks, progress.lastLessonId, progress.completedLessons]);

  const validLessonIds = useMemo(
    () => new Set(weeks.flatMap((w) => w.lessons.map((l) => l.id))),
    [weeks]
  );
  const completedValidCount = progress.completedLessons.filter((id) =>
    validLessonIds.has(id)
  ).length;
  const overallLessonPct = Math.round((completedValidCount / Math.max(1, totalLessons)) * 100);

  const phases = useMemo(() => Array.from(new Set(weeks.map((w) => w.phase))), [weeks]);
  const firstWeekId = weeks[0]?.id ?? 0;
  const lastWeekId = weeks[weeks.length - 1]?.id ?? 0;

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-surface border border-subtle p-6 sm:p-10 bg-grid-pattern">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-500/35 px-3.5 py-1 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Trilha Completa · {weeks.length} Semanas ({firstWeekId} a {lastWeekId}) · {totalLessons} Aulas
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-primary leading-[1.08]">
              Aprenda Inteligência Artificial{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                da aritmética à produção.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-secondary leading-relaxed max-w-2xl">
              Um curso aberto e estruturado em português: comece no nivelamento de Python e notação matemática e avance até Machine Learning tabular, PyTorch, visão computacional, Transformers, inferência, RL/alinhamento, difusão, áudio IA, RAG, agentes MCP e MLOps — praticando em <strong>labs Python reais no navegador (Pyodide)</strong>, <strong>simuladores guiados de cluster (saídas pré-gravadas)</strong> e <strong>container Docker local</strong>.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              {resumeInfo && (
                <button
                  type="button"
                  onClick={() => onOpenWeek(resumeInfo.week.id, resumeInfo.lesson.id)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-3 text-sm font-bold shadow-lg shadow-indigo-600/25 transition"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {completedValidCount === 0 && !resumeInfo.isLastOpened
                    ? `Começar pela Semana ${resumeInfo.week.id}`
                    : `Continuar: Aula ${resumeInfo.lesson.number}`}
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('vm')}
                className="inline-flex items-center gap-2 rounded-2xl bg-elevated hover:bg-subtle text-primary px-5 py-3 text-sm font-bold border border-strong transition"
              >
                <Terminal className="h-4 w-4 text-emerald-400" />
                Labs Python & Simuladores
              </button>
              <button
                type="button"
                onClick={() => onNavigate('playgrounds')}
                className="inline-flex items-center gap-2 rounded-2xl bg-elevated hover:bg-subtle text-primary px-5 py-3 text-sm font-bold border border-subtle transition"
              >
                <Cpu className="h-4 w-4 text-cyan-400" />
                Playgrounds Visuais
              </button>
            </div>
          </div>

          {/* Learner Progress & Rank Card */}
          <div className="lg:col-span-5 rounded-2xl bg-elevated/90 backdrop-blur border border-subtle p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-muted">
                  Patente Atual
                </div>
                <div className={`text-lg font-extrabold ${rank.badgeColor}`}>{rank.title}</div>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 font-mono text-sm font-bold text-amber-400">
                <Flame className="h-4 w-4" /> {progress.xp} XP
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-secondary">Próximo nível</span>
                <span className="font-mono text-primary">
                  {rank.nextXp ? `${progress.xp} / ${rank.nextXp} XP` : 'Nível Máximo!'}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-canvas overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all"
                  style={{ width: `${rankPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="rounded-xl bg-surface p-3 border border-subtle">
                <div className="text-[11px] text-muted">Aulas Concluídas</div>
                <div className="mt-1 font-mono text-lg font-bold text-primary">
                  {completedValidCount}
                  <span className="text-xs font-normal text-muted">/{totalLessons}</span>
                </div>
                <div className="text-[10px] text-indigo-400">{overallLessonPct}% da trilha</div>
              </div>
              <div className="rounded-xl bg-surface p-3 border border-subtle">
                <div className="text-[11px] text-muted">Labs Python Reais</div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-400">
                  {progress.passedPythonLabs.length}
                  <span className="text-xs font-normal text-muted">/{totalPythonLabs}</span>
                </div>
                <div className="text-[10px] text-secondary">Pyodide WebAssembly</div>
              </div>
              <div className="rounded-xl bg-surface p-3 border border-subtle">
                <div className="text-[11px] text-muted">Simuladores Cluster</div>
                <div className="mt-1 font-mono text-lg font-bold text-cyan-400">
                  {progress.validatedClusterVms.length}
                  <span className="text-xs font-normal text-muted">/{totalClusterVms}</span>
                </div>
                <div className="text-[10px] text-secondary">Guiado (pré-gravado)</div>
              </div>
              <div className="rounded-xl bg-surface p-3 border border-subtle">
                <div className="text-[11px] text-muted">Exame Final</div>
                <div className="mt-1 font-mono text-lg font-bold text-amber-400">
                  {progress.examBestScore !== null ? `${progress.examBestScore}%` : '—'}
                </div>
                <div className="text-[10px] text-secondary">
                  {progress.examPassed ? 'Aprovado!' : 'Meta: 75%+'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenProgressManager}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-surface hover:bg-subtle px-3 py-2 text-xs font-semibold text-secondary hover:text-primary border border-subtle transition"
            >
              <Database className="h-3.5 w-3.5 text-indigo-400" />
              Exportar, importar ou zerar progresso local
            </button>
          </div>
        </div>
      </section>

      {/* Quick Feature Strip */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: BookOpen,
            title: `${totalLessons} Aulas com Matemática Clara`,
            desc: 'Analogias diretas, fórmulas em KaTeX com decodificador de símbolos, exemplos numéricos, exercícios e referências.',
            color: 'text-indigo-400',
            onClick: () => onNavigate('curriculum'),
          },
          {
            icon: Terminal,
            title: `${totalPythonLabs} Labs Python + ${totalClusterVms} Simuladores`,
            desc: 'Python real no navegador (Pyodide), container Docker local real e simuladores guiados de cluster (saídas pré-gravadas).',
            color: 'text-emerald-400',
            onClick: () => onNavigate('vm'),
          },
          {
            icon: Layers,
            title: '6 Playgrounds Interativos',
            desc: 'Treine redes neurais ao vivo, ouça síntese de áudio real com FFT/Mel e visualize difusão, atenção e KV cache.',
            color: 'text-cyan-400',
            onClick: () => onLaunchPlayground('audio-studio'),
          },
          {
            icon: Trophy,
            title: 'Flashcards, Fórmulas & Glossário',
            desc: 'Revisão espaçada SM-2, folha de fórmulas em KaTeX, glossário pesquisável e exame final completo.',
            color: 'text-amber-400',
            onClick: () => onNavigate('study'),
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              type="button"
              key={card.title}
              onClick={card.onClick}
              className="group text-left rounded-2xl bg-surface p-5 border border-subtle hover:border-strong transition"
            >
              <Icon className={`h-5 w-5 ${card.color}`} />
              <h3 className="mt-3 text-sm font-bold text-primary group-hover:text-indigo-400 transition">
                {card.title}
              </h3>
              <p className="mt-1.5 text-xs text-secondary leading-relaxed">{card.desc}</p>
            </button>
          );
        })}
      </section>

      {/* Dynamic Curriculum Roadmap grouped by Phase */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-indigo-400">
              Mapa Curricular Completo
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-primary">
              Trilha de {weeks.length} Semanas — Da Aritmética à Produção
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('exam')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300"
          >
            <GraduationCap className="h-4 w-4" /> Ir para Exame & Certificado
          </button>
        </div>

        <div className="space-y-6">
          {phases.map((phase, pIdx) => {
            const phaseWeeks = weeks.filter((w) => w.phase === phase);
            const style = PHASE_STYLES[phase] || PHASE_STYLES['Fundações'];
            return (
              <div key={phase} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold border ${style.badge}`}>
                    Fase {pIdx + 1} · {phase}
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-slate-700/60 to-transparent" />
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {phaseWeeks.map((week) => {
                    const doneInWeek = week.lessons.filter((l) =>
                      progress.completedLessons.includes(l.id)
                    ).length;
                    const labDone = progress.passedPythonLabs.includes(week.pythonLabId);
                    const allLessonsDone =
                      doneInWeek === week.lessons.length && week.lessons.length > 0;

                    return (
                      <div
                        key={week.id}
                        className={`relative overflow-hidden rounded-2xl bg-surface border border-subtle p-5 transition flex flex-col justify-between ${style.border}`}
                      >
                        <div
                          className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${style.glow}`}
                        />
                        <div className="relative space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-bold text-indigo-400">
                              SEMANA {String(week.id).padStart(2, '0')}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="rounded-md bg-elevated px-2 py-0.5 text-[10px] font-semibold text-secondary border border-subtle">
                                {week.difficulty}
                              </span>
                              <span className="text-[11px] font-mono text-muted">
                                {week.estimatedHours}
                              </span>
                            </div>
                          </div>

                          <div>
                            <h3 className="text-base font-bold text-primary leading-snug">
                              <InlineMathText text={week.title} />
                            </h3>
                            <p className="mt-1 text-xs text-secondary line-clamp-2">
                              <InlineMathText text={week.subtitle} />
                            </p>
                          </div>

                          <ul className="space-y-1 text-xs text-secondary pt-1">
                            {week.lessons.map((lesson) => {
                              const done = progress.completedLessons.includes(lesson.id);
                              return (
                                <li key={lesson.id}>
                                  <button
                                    type="button"
                                    onClick={() => onOpenWeek(week.id, lesson.id)}
                                    className="w-full text-left flex items-center gap-2 hover:text-primary transition py-0.5"
                                  >
                                    <CheckCircle2
                                      className={`h-3.5 w-3.5 shrink-0 ${
                                        done ? 'text-emerald-400' : 'text-slate-600'
                                      }`}
                                    />
                                    <span className="truncate">
                                      <span className="font-mono text-[11px] text-muted mr-1">
                                        {lesson.number}
                                      </span>
                                      <InlineMathText text={lesson.title} />
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        <div className="relative mt-4 pt-3 border-t border-subtle flex items-center justify-between gap-2">
                          {week.pythonLabId ? (
                            <button
                              type="button"
                              onClick={() => onLaunchPythonLab(week.pythonLabId)}
                              className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border transition ${
                                labDone
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                  : 'bg-elevated border-subtle text-cyan-400 hover:border-cyan-500/50'
                              }`}
                            >
                              {labDone ? '✓ Lab Python OK' : '⚡ Lab Python'}
                            </button>
                          ) : (
                            <span />
                          )}

                          <button
                            type="button"
                            onClick={() => onOpenWeek(week.id)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-indigo-400 transition"
                          >
                            {allLessonsDone ? 'Revisar' : doneInWeek > 0 ? 'Continuar' : 'Estudar'}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
