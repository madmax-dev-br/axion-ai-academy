import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  Printer,
  RotateCcw,
  GraduationCap,
  Lock,
  Info,
  ArrowRight,
} from 'lucide-react';
import type { CapstoneCriterion, ExamQuestion, UserProgress, Week } from '../types/course';
import { InlineMathText } from './MathText';
import { getRankForXp } from '../hooks/useCourseProgress';
import { buildOptionOrders } from '../hooks/useShuffledOptions';

interface ExamCertificateProps {
  questions: ExamQuestion[];
  weeks: Week[];
  capstoneRubric: CapstoneCriterion[];
  progress: UserProgress;
  totalLessons: number;
  totalPythonLabs: number;
  totalClusterVms: number;
  initialShowCert?: boolean;
  onModeChange?: (mode: 'exam' | 'certificate') => void;
  onRecordExamResult: (scorePct: number) => void;
  onSetLearnerName: (name: string) => void;
  onEnsureCertificateIssued: () => void;
  onOpenWeek: (weekId: number, lessonId?: string) => void;
}

export const ExamCertificate: React.FC<ExamCertificateProps> = ({
  questions,
  weeks,
  capstoneRubric,
  progress,
  totalLessons,
  totalPythonLabs,
  totalClusterVms,
  initialShowCert = false,
  onModeChange,
  onRecordExamResult,
  onSetLearnerName,
  onEnsureCertificateIssued,
  onOpenWeek,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [showCert, setShowCert] = useState(initialShowCert);

  useEffect(() => {
    setShowCert(initialShowCert);
  }, [initialShowCert]);

  const handleToggleMode = (cert: boolean) => {
    setShowCert(cert);
    onModeChange?.(cert ? 'certificate' : 'exam');
  };

  // Shuffle option order per question on every attempt (A1)
  const optionOrders = useMemo(
    () =>
      buildOptionOrders(
        questions.map((q) => ({ key: q.id, optionCount: q.options.length }))
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, attempt]
  );

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
  const minCorrect = Math.ceil(questions.length * 0.75);
  const rank = getRankForXp(progress.xp);

  // Requirement checks for certificate issuance (A8)
  const validLessonIds = useMemo(
    () => new Set(weeks.flatMap((w) => w.lessons.map((l) => l.id))),
    [weeks]
  );
  const completedValidLessons = useMemo(
    () => progress.completedLessons.filter((id) => validLessonIds.has(id)).length,
    [progress.completedLessons, validLessonIds]
  );

  const examOk = progress.examBestScore !== null && progress.examBestScore >= 75;
  const lessonsOk = totalLessons > 0 && completedValidLessons >= totalLessons;

  const capstoneScores = progress.capstoneScores ?? {};
  const hasCapstoneRubric = capstoneRubric.length > 0;
  const capstoneEvaluatedCount = capstoneRubric.filter(
    (c) => capstoneScores[c.id] !== undefined
  ).length;
  const capstoneTotalPoints = capstoneRubric.reduce(
    (sum, c) => sum + (capstoneScores[c.id] ?? 0),
    0
  );
  const capstoneOk =
    !hasCapstoneRubric ||
    (capstoneEvaluatedCount === capstoneRubric.length && capstoneTotalPoints >= 70);

  const canIssueCertificate = examOk && lessonsOk && capstoneOk;
  const isDistinction = (progress.examBestScore ?? 0) >= 90;

  useEffect(() => {
    if (canIssueCertificate && !progress.certificateIssuedAt) {
      onEnsureCertificateIssued();
    }
  }, [canIssueCertificate, progress.certificateIssuedAt, onEnsureCertificateIssued]);

  const issuedDateFormatted = progress.certificateIssuedAt
    ? new Date(progress.certificateIssuedAt).toLocaleDateString('pt-BR')
    : new Date().toLocaleDateString('pt-BR');

  // Next uncompleted lesson helper
  const nextPendingLesson = useMemo(() => {
    for (const w of weeks) {
      for (const l of w.lessons) {
        if (!progress.completedLessons.includes(l.id)) {
          return { weekId: w.id, lessonId: l.id, number: l.number };
        }
      }
    }
    return null;
  }, [weeks, progress.completedLessons]);

  const handleSubmit = () => {
    setSubmitted(true);
    onRecordExamResult(scorePct);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setAnswers({});
    setSubmitted(false);
    setAttempt((a) => a + 1);
  };

  const totalWeeks = weeks.length;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
            Avaliação Final & Certificação Autodeclarada
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary">
            Exame Completo AXION IA ({questions.length} Questões)
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Cobre todas as {totalWeeks} semanas do curso. Nota mínima de aprovação: <strong>75%</strong> ({minCorrect} acertos). Distinção a partir de <strong>90%</strong>.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={!showCert}
            onClick={() => handleToggleMode(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold border transition ${
              !showCert
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-surface border-subtle text-secondary hover:text-primary'
            }`}
          >
            Exame ({questions.length} Qs)
          </button>
          <button
            type="button"
            aria-pressed={showCert}
            onClick={() => handleToggleMode(true)}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold border transition ${
              showCert
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-surface border-subtle text-secondary hover:text-primary'
            }`}
          >
            <Award className="h-4 w-4" /> Certificado
          </button>
        </div>
      </div>

      {showCert ? (
        canIssueCertificate ? (
          <div className="space-y-4">
            <div className="no-print rounded-2xl bg-indigo-500/10 border border-indigo-500/30 p-3.5 text-xs text-secondary flex items-start gap-2.5">
              <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>
                <strong>Certificado autodeclarado:</strong> este documento é gerado localmente no seu navegador com base no progresso salvo no dispositivo e <strong>não possui verificação externa nem credenciamento institucional</strong>.
              </span>
            </div>

            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 border border-subtle">
              <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                <label
                  htmlFor="certificate-learner-name"
                  className="text-xs font-semibold text-secondary shrink-0"
                >
                  Nome no Certificado:
                </label>
                <input
                  id="certificate-learner-name"
                  type="text"
                  value={progress.learnerName}
                  onChange={(e) => onSetLearnerName(e.target.value)}
                  placeholder="Digite seu nome completo..."
                  className="flex-1 rounded-xl bg-elevated border border-subtle px-3 py-2 text-sm text-primary focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-xs font-bold transition"
              >
                <Printer className="h-4 w-4" /> Imprimir / Salvar PDF
              </button>
            </div>

            {/* Printable Certificate */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c1020] via-[#11182c] to-[#0a131f] border-2 border-indigo-500/50 p-8 sm:p-14 text-center shadow-2xl">
              <div className="pointer-events-none absolute inset-4 rounded-2xl border border-amber-400/25" />
              <div className="relative space-y-6 max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/35 px-4 py-1 text-xs font-mono uppercase tracking-widest text-indigo-300">
                  <GraduationCap className="h-4 w-4 text-amber-400" />
                  AXION IA · Certificado Autodeclarado de Conclusão
                </div>

                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                    Registro de conclusão autodeclarada de
                  </p>
                  <h3 className="font-editorial text-4xl sm:text-5xl italic text-white">
                    {progress.learnerName.trim() || 'Estudante AXION IA'}
                  </h3>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  concluiu a trilha de <strong>{totalWeeks} Semanas ({totalLessons} Aulas) em Inteligência Artificial</strong> na plataforma AXION IA — do nivelamento em Python e matemática até Machine Learning, Deep Learning, Transformers, Inferência, Alinhamento/RL, Difusão, Áudio IA, Aplicações com LLMs e Produção.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <div className="text-slate-400">Exame Final</div>
                    <div className="font-mono text-lg font-bold text-emerald-400">
                      {progress.examBestScore}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <div className="text-slate-400">Aulas</div>
                    <div className="font-mono text-lg font-bold text-indigo-300">
                      {completedValidLessons}/{totalLessons}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <div className="text-slate-400">Labs Python</div>
                    <div className="font-mono text-lg font-bold text-cyan-300">
                      {progress.passedPythonLabs.length}/{totalPythonLabs}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <div className="text-slate-400">
                      {hasCapstoneRubric ? 'Capstone' : 'Simuladores'}
                    </div>
                    <div className="font-mono text-lg font-bold text-amber-300">
                      {hasCapstoneRubric
                        ? `${capstoneTotalPoints}/100`
                        : `${progress.validatedClusterVms.length}/${totalClusterVms}`}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400 font-mono">
                  <span>Emitido em: {issuedDateFormatted}</span>
                  <span>Patente: {rank.title}</span>
                  <span>
                    Status: {isDistinction ? 'APROVADO COM DISTINÇÃO' : 'APROVADO'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 pt-1">
                  Documento autodeclarado gerado localmente pelo navegador do estudante, sem validação ou verificação por entidade externa.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Locked state: clearly explain every remaining requirement (A8) */
          <div className="rounded-3xl bg-surface border border-amber-500/35 p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold text-primary">
                  Certificado bloqueado — conclua os requisitos abaixo
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-secondary">
                  A emissão do certificado autodeclarado (nome + impressão/PDF) só é liberada após concluir todas as aulas, passar no exame final com pelo menos 75%{hasCapstoneRubric ? ' e autoavaliar o projeto capstone com soma ≥ 70 pontos' : ''}.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Req 1: All lessons */}
              <div
                className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
                  lessonsOk
                    ? 'bg-emerald-500/10 border-emerald-500/35'
                    : 'bg-elevated border-subtle'
                }`}
              >
                <div className="flex items-start gap-3">
                  {lessonsOk ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-primary">
                      1. Concluir todas as aulas ({completedValidLessons}/{totalLessons})
                    </div>
                    <div className="text-xs text-secondary mt-0.5">
                      {lessonsOk
                        ? 'Todas as aulas do curso foram concluídas.'
                        : `Faltam ${Math.max(0, totalLessons - completedValidLessons)} aula(s) para concluir.`}
                    </div>
                  </div>
                </div>
                {!lessonsOk && nextPendingLesson && (
                  <button
                    type="button"
                    onClick={() => onOpenWeek(nextPendingLesson.weekId, nextPendingLesson.lessonId)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 text-xs font-bold transition"
                  >
                    Ir para Aula {nextPendingLesson.number} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Req 2: Exam >= 75% */}
              <div
                className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
                  examOk
                    ? 'bg-emerald-500/10 border-emerald-500/35'
                    : 'bg-elevated border-subtle'
                }`}
              >
                <div className="flex items-start gap-3">
                  {examOk ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-primary">
                      2. Aprovação no Exame Final (≥ 75%)
                    </div>
                    <div className="text-xs text-secondary mt-0.5">
                      {examOk
                        ? `Melhor nota registrada: ${progress.examBestScore}% (${isDistinction ? 'com distinção' : 'aprovado'}).`
                        : progress.examBestScore !== null
                        ? `Melhor nota atual: ${progress.examBestScore}%. Você precisa de pelo menos 75% (${minCorrect} acertos).`
                        : `Ainda não realizado. Você precisa de pelo menos 75% (${minCorrect} de ${questions.length} acertos).`}
                    </div>
                  </div>
                </div>
                {!examOk && (
                  <button
                    type="button"
                    onClick={() => handleToggleMode(false)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 text-xs font-bold transition"
                  >
                    Fazer Exame <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Req 3: Capstone rubric (only when capstoneRubric has items) */}
              {hasCapstoneRubric && (
                <div
                  className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
                    capstoneOk
                      ? 'bg-emerald-500/10 border-emerald-500/35'
                      : 'bg-elevated border-subtle'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {capstoneOk ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="text-sm font-bold text-primary">
                        3. Capstone autoavaliado na Semana 14 (todos os critérios e soma ≥ 70)
                      </div>
                      <div className="text-xs text-secondary mt-0.5">
                        {capstoneOk
                          ? `Autoavaliação concluída com ${capstoneTotalPoints}/100 pontos.`
                          : `Critérios avaliados: ${capstoneEvaluatedCount}/${capstoneRubric.length} · Soma atual: ${capstoneTotalPoints} pontos (mínimo 70).`}
                      </div>
                    </div>
                  </div>
                  {!capstoneOk && (
                    <button
                      type="button"
                      onClick={() => onOpenWeek(14)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 text-xs font-bold transition"
                    >
                      Abrir Semana 14 <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-elevated/80 border border-subtle p-3.5 text-xs text-muted flex items-start gap-2">
              <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Nota de transparência: quando desbloqueado, o certificado do AXION IA é autodeclarado e gerado localmente no seu navegador, sem verificação externa.
              </span>
            </div>
          </div>
        )
      ) : (
        <div className="space-y-5">
          {submitted && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-3xl p-6 border flex flex-wrap items-center justify-between gap-4 ${
                scorePct >= 75
                  ? 'bg-emerald-500/15 border-emerald-500/40'
                  : 'bg-amber-500/15 border-amber-500/40'
              }`}
            >
              <div>
                <div className="text-lg font-extrabold text-primary">
                  {scorePct >= 90
                    ? `Aprovado com distinção! ${scorePct}% (${correctCount}/${questions.length})`
                    : scorePct >= 75
                    ? `Aprovado no exame! ${scorePct}% (${correctCount}/${questions.length})`
                    : `Você fez ${scorePct}% (${correctCount}/${questions.length}). Revise as explicações abaixo e tente novamente.`}
                </div>
                <p className="text-xs text-secondary mt-1">
                  {scorePct >= 75
                    ? canIssueCertificate
                      ? 'Todos os requisitos foram cumpridos — seu certificado autodeclarado já está disponível!'
                      : 'Requisito do exame cumprido! Verifique na aba Certificado o que ainda falta para emitir.'
                    : `Você precisa de pelo menos 75% (${minCorrect} acertos de ${questions.length}) para aprovação no exame.`}
                </p>
              </div>
              <div className="flex gap-2">
                {scorePct >= 75 && (
                  <button
                    type="button"
                    onClick={() => handleToggleMode(true)}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold"
                  >
                    Ver Certificado
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex items-center gap-1.5 rounded-xl bg-surface hover:bg-elevated px-4 py-2.5 text-xs font-bold text-primary border border-subtle"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Refazer Exame (Nova Ordem)
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {questions.map((q, idx) => {
              const chosenOrigIdx = answers[q.id];
              const order = optionOrders[q.id] ?? q.options.map((_, i) => i);
              return (
                <div key={q.id} className="rounded-2xl bg-surface border border-subtle p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-indigo-400">
                      Questão {idx + 1} · Semana {q.weekId} · <InlineMathText text={q.topic} />
                    </span>
                    <span className="text-muted shrink-0">{q.difficulty}</span>
                  </div>
                  <div className="text-sm font-semibold text-primary leading-relaxed">
                    <InlineMathText text={q.question} />
                  </div>
                  <div className="grid gap-2" role="group" aria-label={`Alternativas da questão ${idx + 1}`}>
                    {order.map((origIdx) => {
                      const opt = q.options[origIdx];
                      const isChosen = chosenOrigIdx === origIdx;
                      const isCorrect = origIdx === q.correctIndex;
                      let cls = 'bg-elevated border-subtle text-secondary hover:text-primary';
                      if (submitted) {
                        if (isCorrect)
                          cls =
                            'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold';
                        else if (isChosen && !isCorrect)
                          cls = 'bg-rose-500/15 border-rose-500 text-rose-300';
                      } else if (isChosen) {
                        cls =
                          'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-semibold';
                      }
                      return (
                        <button
                          type="button"
                          key={origIdx}
                          disabled={submitted}
                          aria-pressed={isChosen}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: origIdx }))
                          }
                          className={`text-left rounded-xl px-4 py-2.5 text-xs border transition flex items-center justify-between gap-2 ${cls}`}
                        >
                          <span>
                            <InlineMathText text={opt} />
                          </span>
                          {submitted && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          )}
                          {submitted && isChosen && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div
                      className="rounded-xl bg-elevated p-3.5 border border-subtle text-xs text-secondary"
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

          {!submitted && (
            <div className="sticky bottom-4 flex items-center justify-between gap-4 rounded-2xl bg-surface/95 backdrop-blur border border-indigo-500/40 p-4 shadow-2xl">
              <div className="text-xs text-secondary">
                Respondidas:{' '}
                <strong className="text-primary font-mono">
                  {answeredCount}/{questions.length}
                </strong>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount < questions.length}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white px-6 py-2.5 text-sm font-bold transition"
              >
                Finalizar e Corrigir Exame
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
