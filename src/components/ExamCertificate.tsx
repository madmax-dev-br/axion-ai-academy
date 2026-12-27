import React, { useState } from 'react';
import { Award, CheckCircle2, XCircle, Printer, RotateCcw, GraduationCap } from 'lucide-react';
import type { ExamQuestion, UserProgress } from '../types/course';
import { InlineMathText } from './MathText';
import { getRankForXp } from '../hooks/useCourseProgress';

interface ExamCertificateProps {
  questions: ExamQuestion[];
  progress: UserProgress;
  totalLessons: number;
  totalPythonLabs: number;
  totalClusterVms: number;
  onRecordExamResult: (scorePct: number) => void;
  onSetLearnerName: (name: string) => void;
}

export const ExamCertificate: React.FC<ExamCertificateProps> = ({
  questions,
  progress,
  totalLessons,
  totalPythonLabs,
  totalClusterVms,
  onRecordExamResult,
  onSetLearnerName,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showCert, setShowCert] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
  const rank = getRankForXp(progress.xp);

  const handleSubmit = () => {
    setSubmitted(true);
    onRecordExamResult(scorePct);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
            Avaliação Final & Certificação
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary">
            Exame Completo AXION IA ({questions.length} Questões)
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Cobre todas as 12 semanas: Matemática, ML, Deep Learning, Transformers, Inferência, RLHF/GRPO, Difusão, Áudio IA e Agentes. Nota mínima: <strong>75%</strong>.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowCert(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold border transition ${
              !showCert
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-surface border-subtle text-secondary'
            }`}
          >
            Exame ({questions.length} Qs)
          </button>
          <button
            onClick={() => setShowCert(true)}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold border transition ${
              showCert
                ? 'bg-emerald-600 text-white border-emerald-500'
                : 'bg-surface border-subtle text-secondary'
            }`}
          >
            <Award className="h-4 w-4" /> Certificado
          </button>
        </div>
      </div>

      {showCert ? (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 border border-subtle">
            <div className="flex items-center gap-3 flex-1 min-w-[240px]">
              <label className="text-xs font-semibold text-secondary shrink-0">
                Nome no Certificado:
              </label>
              <input
                type="text"
                value={progress.learnerName}
                onChange={(e) => onSetLearnerName(e.target.value)}
                placeholder="Digite seu nome completo..."
                className="flex-1 rounded-xl bg-elevated border border-subtle px-3 py-2 text-sm text-primary focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button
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
                AXION IA · Certificado de Conclusão & Domínio Técnico
              </div>

              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                  Certificamos que
                </p>
                <h3 className="font-editorial text-4xl sm:text-5xl italic text-white">
                  {progress.learnerName.trim() || 'Estudante AXION IA'}
                </h3>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                completou a trilha intensiva de <strong>12 Semanas em Inteligência Artificial (Da Fundação Matemática aos Modelos de Fronteira)</strong>, abrangendo Álgebra Linear, Cálculo & Probabilidade, Deep Learning, Arquitetura Transformer, Inferência em Escala, Alinhamento (DPO/GRPO), Difusão & Flow Matching, Áudio IA (DSP/Whisper/Codecs) e Agentes Multimodais.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <div className="text-slate-400">Exame Final</div>
                  <div className="font-mono text-lg font-bold text-emerald-400">
                    {progress.examBestScore !== null ? `${progress.examBestScore}%` : 'Em curso'}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <div className="text-slate-400">Aulas</div>
                  <div className="font-mono text-lg font-bold text-indigo-300">
                    {progress.completedLessons.length}/{totalLessons}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <div className="text-slate-400">VMs Validadas</div>
                  <div className="font-mono text-lg font-bold text-cyan-300">
                    {progress.passedPythonLabs.length + progress.validatedClusterVms.length}/
                    {totalPythonLabs + totalClusterVms}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <div className="text-slate-400">Patente</div>
                  <div className="font-bold text-amber-300 text-xs mt-1">{rank.title}</div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400 font-mono">
                <span>Emitido em: {new Date().toLocaleDateString('pt-BR')}</span>
                <span>ID: AXION-{progress.xp}-{progress.completedLessons.length}L</span>
                <span>Status: {progress.examPassed ? 'APROVADO COM DISTINÇÃO' : 'PRÉVIA EM PROGRESSO'}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {submitted && (
            <div
              className={`rounded-3xl p-6 border flex flex-wrap items-center justify-between gap-4 ${
                scorePct >= 75
                  ? 'bg-emerald-500/15 border-emerald-500/40'
                  : 'bg-amber-500/15 border-amber-500/40'
              }`}
            >
              <div>
                <div className="text-lg font-extrabold text-primary">
                  {scorePct >= 75
                    ? `Parabéns! Você foi aprovado com ${scorePct}% (${correctCount}/${questions.length})!`
                    : `Você fez ${scorePct}% (${correctCount}/${questions.length}). Revise as explicações abaixo e tente novamente!`}
                </div>
                <p className="text-xs text-secondary mt-1">
                  {scorePct >= 75
                    ? 'Seu certificado oficial AXION IA já está desbloqueado com +500 XP!'
                    : 'Você precisa de pelo menos 75% (18 acertos) para certificação oficial.'}
                </p>
              </div>
              <div className="flex gap-2">
                {scorePct >= 75 && (
                  <button
                    onClick={() => setShowCert(true)}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold"
                  >
                    Ver Certificado
                  </button>
                )}
                <button
                  onClick={handleRestart}
                  className="flex items-center gap-1.5 rounded-xl bg-surface hover:bg-elevated px-4 py-2.5 text-xs font-bold text-primary border border-subtle"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Refazer Exame
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {questions.map((q, idx) => {
              const chosen = answers[q.id];
              return (
                <div key={q.id} className="rounded-2xl bg-surface border border-subtle p-5 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-indigo-400">
                      Questão {idx + 1} · Semana {q.weekId} · {q.topic}
                    </span>
                    <span className="text-muted">{q.difficulty}</span>
                  </div>
                  <div className="text-sm font-semibold text-primary leading-relaxed">
                    <InlineMathText text={q.question} />
                  </div>
                  <div className="grid gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = chosen === optIdx;
                      const isCorrect = optIdx === q.correctIndex;
                      let cls = 'bg-elevated border-subtle text-secondary hover:text-primary';
                      if (submitted) {
                        if (isCorrect)
                          cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-semibold';
                        else if (isChosen && !isCorrect)
                          cls = 'bg-rose-500/15 border-rose-500 text-rose-300';
                      } else if (isChosen) {
                        cls = 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-semibold';
                      }
                      return (
                        <button
                          key={optIdx}
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`text-left rounded-xl px-4 py-2.5 text-xs border transition flex items-center justify-between gap-2 ${cls}`}
                        >
                          <span>
                            <InlineMathText text={opt} />
                          </span>
                          {submitted && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                          {submitted && isChosen && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div className="rounded-xl bg-elevated p-3.5 border border-subtle text-xs text-secondary">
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
                Respondidas: <strong className="text-primary font-mono">{answeredCount}/{questions.length}</strong>
              </div>
              <button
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
