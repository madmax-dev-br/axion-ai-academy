import React, { useMemo, useState } from 'react';
import type { AppTab, PlaygroundId, UserProgress, Week } from '../types/course';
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

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  weeks,
  progress,
  totalLessons,
  onOpenWeek,
  onNavigate,
  onOpenProgressManager,
}) => {
  const [clouds, setClouds] = useState(7);
  const [wind, setWind] = useState(4);

  const score = (clouds * 6 + wind * 2 - 40) / 10;
  const formattedScore = score
    .toLocaleString('pt-BR', { maximumFractionDigits: 1 })
    .replace('-', '−');

  const completedSet = useMemo(
    () => new Set(progress.completedLessons),
    [progress.completedLessons]
  );

  const validLessonIds = useMemo(
    () => new Set(weeks.flatMap((w) => w.lessons.map((l) => l.id))),
    [weeks]
  );

  const completedValidCount = useMemo(
    () => progress.completedLessons.filter((id) => validLessonIds.has(id)).length,
    [progress.completedLessons, validLessonIds]
  );

  const resumeInfo = useMemo(() => {
    if (progress.lastLessonId) {
      for (const w of weeks) {
        const found = w.lessons.find((l) => l.id === progress.lastLessonId);
        if (found) return { week: w, lesson: found, hasLastOpened: true };
      }
    }
    for (const w of weeks) {
      for (const l of w.lessons) {
        if (!completedSet.has(l.id)) {
          return { week: w, lesson: l, hasLastOpened: false };
        }
      }
    }
    return weeks[0]?.lessons[0]
      ? { week: weeks[0], lesson: weeks[0].lessons[0], hasLastOpened: false }
      : null;
  }, [weeks, progress.lastLessonId, completedSet]);

  const hasStarted = completedValidCount > 0 || Boolean(resumeInfo?.hasLastOpened);

  return (
    <div>
      <section className="lousa" aria-labelledby="capa-titulo">
        <div className="larg py-10 sm:py-14">
          <h1
            id="capa-titulo"
            className="m-0 mb-4 max-w-[18ch] text-[32px] sm:text-[48px] lg:text-[54px] font-extrabold leading-[1.08] tracking-[-0.015em]"
          >
            Inteligência artificial começa com uma conta de vezes e mais
          </h1>

          <p className="m-0 mb-6 max-w-[58ch] text-[18px] leading-[1.6]">
            Este é um neurônio artificial decidindo se você leva guarda-chuva. Mexa nos valores. Um
            ChatGPT faz essa mesma conta bilhões de vezes, e o curso mostra como.
          </p>

          <div className="mt-8 mb-3 text-[21px] sm:text-[32px] leading-[1.45] tabular-nums">
            <output htmlFor="neuronio-nuvens" className="font-extrabold text-[var(--amarelo)]">
              {clouds}
            </output>{' '}
            × 0,6 +{' '}
            <output htmlFor="neuronio-vento" className="font-extrabold text-[var(--amarelo)]">
              {wind}
            </output>{' '}
            × 0,2 − 4 ={' '}
            <output
              htmlFor="neuronio-nuvens neuronio-vento"
              className="font-extrabold text-[var(--amarelo)]"
            >
              {formattedScore}
            </output>
          </div>

          <div className="grid max-w-[640px] grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="neuronio-nuvens"
                className="flex items-baseline justify-between gap-2 text-[17px]"
              >
                <span>Nuvens no céu, de 0 a 10</span>
                <span className="tabular-nums font-bold text-[var(--amarelo)]" aria-hidden="true">
                  {clouds}
                </span>
              </label>
              <input
                id="neuronio-nuvens"
                type="range"
                min={0}
                max={10}
                step={1}
                value={clouds}
                onChange={(e) => setClouds(Number(e.target.value))}
                aria-valuetext={`${clouds} de 10`}
                className="mt-1.5 block h-9 w-full cursor-pointer accent-[#f5d765]"
              />
            </div>

            <div>
              <label
                htmlFor="neuronio-vento"
                className="flex items-baseline justify-between gap-2 text-[17px]"
              >
                <span>Vento, de 0 a 10</span>
                <span className="tabular-nums font-bold text-[var(--amarelo)]" aria-hidden="true">
                  {wind}
                </span>
              </label>
              <input
                id="neuronio-vento"
                type="range"
                min={0}
                max={10}
                step={1}
                value={wind}
                onChange={(e) => setWind(Number(e.target.value))}
                aria-valuetext={`${wind} de 10`}
                className="mt-1.5 block h-9 w-full cursor-pointer accent-[#f5d765]"
              />
            </div>
          </div>

          <p className="mt-5 mb-6 min-h-[2.8em] text-[18px] font-semibold" aria-live="polite">
            {score > 0
              ? 'Deu mais que zero: leve o guarda-chuva.'
              : 'Não passou de zero: pode deixar em casa.'}
          </p>

          {resumeInfo && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={() =>
                  completedValidCount >= totalLessons
                    ? onNavigate('exam')
                    : onOpenWeek(resumeInfo.week.id, resumeInfo.lesson.id)
                }
                className="inline-block cursor-pointer rounded-[4px] border-0 bg-[var(--amarelo)] px-[22px] py-3 text-[18px] font-extrabold text-[#1a2420] hover:bg-[#f9e083]"
              >
                {completedValidCount >= totalLessons
                  ? 'Ir para a prova final'
                  : hasStarted
                  ? `Continuar na aula ${resumeInfo.lesson.number}`
                  : 'Começar pela primeira aula'}
              </button>

              {hasStarted && (
                <span className="text-[16px] text-[#f1f6f2] tabular-nums">
                  {completedValidCount} de {totalLessons} aulas
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="larg py-12 sm:py-16" aria-labelledby="indice-titulo">
        <h2
          id="indice-titulo"
          className="m-0 mb-3 text-[28px] sm:text-[30px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]"
        >
          O que você vai estudar
        </h2>

        <p className="m-0 max-w-[62ch] text-[18px] leading-[1.6] text-[var(--tinta)]">
          São {totalLessons} aulas em {weeks.length} semanas, grátis e em português. Você precisa
          saber somar e multiplicar; o resto o curso ensina, inclusive Python. O código roda aqui
          mesmo na página.
        </p>

        <p className="mt-3 mb-9 text-[15px] text-[var(--grafite)]">
          Seu progresso fica salvo neste navegador.{' '}
          <button
            type="button"
            onClick={onOpenProgressManager}
            className="cursor-pointer border-0 bg-transparent p-0 text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
          >
            Exportar ou importar progresso
          </button>
          .
        </p>

        <div>
          {weeks.map((week) => (
            <div
              key={week.id}
              className="grid grid-cols-1 gap-x-12 gap-y-3 border-t border-[var(--linha)] py-7 md:grid-cols-[minmax(220px,320px)_1fr]"
            >
              <div>
                <h3 className="m-0 text-[21px] font-bold leading-[1.3] text-[var(--tinta)]">
                  Semana {week.id}. <InlineMathText text={week.title} />
                </h3>
                <p className="mt-1.5 mb-0 text-[16px] leading-[1.55] text-[var(--grafite)]">
                  <InlineMathText text={week.subtitle} />
                </p>
              </div>

              <ol className="m-0 list-none space-y-2 p-0">
                {week.lessons.map((lesson) => {
                  const done = completedSet.has(lesson.id);
                  return (
                    <li
                      key={lesson.id}
                      className="grid grid-cols-[44px_1fr_auto] items-baseline gap-x-2 py-0.5 text-[18px] leading-[1.5]"
                    >
                      <span className="tabular-nums text-[16px] text-[var(--grafite)]">
                        {lesson.number}
                      </span>
                      <a
                        href={`#/aula/${encodeURIComponent(lesson.id)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenWeek(week.id, lesson.id);
                        }}
                        className="min-w-0 text-[var(--tinta)] no-underline hover:text-[var(--caneta)] hover:underline underline-offset-[3px]"
                      >
                        <InlineMathText text={lesson.title} />
                      </a>
                      {done && (
                        <span
                          className="pl-2 text-[15px] font-semibold text-[var(--ok-text)] whitespace-nowrap"
                          aria-label="Aula concluída"
                        >
                          ✓ feita
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
