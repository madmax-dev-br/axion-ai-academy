import React, { useState, useEffect, useMemo } from 'react';
import { Printer } from 'lucide-react';
import type { CapstoneCriterion, ExamQuestion, UserProgress, Week } from '../types/course';
import { InlineMathText } from './MathText';
import { formatTopicInline } from './labelFormat';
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
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleRestart = () => {
    setAnswers({});
    setSubmitted(false);
    setAttempt((a) => a + 1);
  };

  const totalWeeks = weeks.length;
  const remainingLessons = Math.max(0, totalLessons - completedValidLessons);

  return (
    <div className="pilha-pagina">
      <header className="no-print cabecalho-pagina">
        <h1 className="text-[32px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.015em] text-[var(--tinta)]">
          Prova final
        </h1>
        <p className="max-w-[68ch] text-[17px] leading-[1.6] text-[var(--grafite)]">
          São {questions.length} questões sobre as {totalWeeks} semanas do curso. Para passar,
          acerte pelo menos 75% ({minCorrect} questões). Quem faz 90% ou mais recebe aprovação com
          distinção.
        </p>

        <div className="abas-secao" role="group" aria-label="Modo da prova final">
          <button
            type="button"
            aria-pressed={!showCert}
            onClick={() => handleToggleMode(false)}
            className={`aba-btn cursor-pointer border-0 border-b-2 bg-transparent text-[16px] tabular-nums ${
              !showCert
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Prova final ({questions.length} questões)
          </button>
          <button
            type="button"
            aria-pressed={showCert}
            onClick={() => handleToggleMode(true)}
            className={`aba-btn cursor-pointer border-0 border-b-2 bg-transparent text-[16px] ${
              showCert
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Certificado
          </button>
        </div>
      </header>

      {showCert ? (
        canIssueCertificate ? (
          <div className="pilha-bloco">
            <p className="no-print max-w-[68ch] border-l-[3px] border-[var(--caneta)] pl-4 text-[16px] leading-[1.55] text-[var(--tinta)]">
              <strong className="font-bold">Certificado autodeclarado:</strong> este documento é
              gerado no seu navegador a partir do progresso salvo neste aparelho. Ele não tem
              verificação externa nem credenciamento institucional.
            </p>

            <div className="no-print flex flex-wrap items-end justify-between gap-4 border-y border-[var(--linha)] py-5">
              <div className="min-w-[240px] flex-1 max-w-md">
                <label
                  htmlFor="certificate-learner-name"
                  className="block text-[15px] font-semibold text-[var(--tinta)]"
                >
                  Nome no certificado
                </label>
                <input
                  id="certificate-learner-name"
                  type="text"
                  value={progress.learnerName}
                  onChange={(e) => onSetLearnerName(e.target.value)}
                  placeholder="Digite seu nome completo"
                  className="mt-1.5 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-3.5 py-2 text-[16px] text-[var(--tinta)] focus:border-[var(--caneta)]"
                />
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-5 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir ou salvar em PDF
              </button>
            </div>

            {/* Folha de certificado sóbria para leitura e impressão em uma página */}
            <article className="certificado-folha mx-auto max-w-[860px] rounded-[4px] border-2 border-[#17463a] bg-[#ffffff] p-7 text-left text-[#1a2420] sm:p-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-[4px] border-[#b98a55] pb-4">
                <span className="text-[22px] font-extrabold tracking-[-0.01em] text-[#17463a]">
                  Axion IA
                </span>
                <span className="text-[15px] font-semibold text-[#55635c]">
                  Certificado autodeclarado de conclusão
                </span>
              </div>

              <div className="mt-7 flex flex-col gap-4">
                <p className="text-[16px] text-[#55635c]">
                  Registro local de conclusão do curso aberto de Inteligência Artificial
                </p>

                <h2 className="text-[32px] sm:text-[42px] font-extrabold leading-[1.12] tracking-[-0.015em] text-[#1a2420] break-words">
                  {progress.learnerName.trim() || 'Estudante Axion IA'}
                </h2>

                <p className="max-w-[62ch] text-[17px] leading-[1.6] text-[#1a2420]">
                  Concluiu as {totalWeeks} semanas ({totalLessons} aulas) do curso Axion IA, cobrindo
                  Python e matemática básica, aprendizado de máquina, redes neurais, Transformers,
                  inferência, alinhamento e aprendizado por reforço, modelos de difusão, áudio,
                  aplicações com LLMs e produção.
                </p>
              </div>

              <dl className="m-0 mt-7 grid grid-cols-2 gap-4 border-y border-[#d5ded9] py-4 sm:grid-cols-4">
                <div>
                  <dt className="text-[15px] text-[#55635c]">Prova final</dt>
                  <dd className="m-0 mt-0.5 text-[22px] font-extrabold tabular-nums text-[#17463a]">
                    {progress.examBestScore}%
                  </dd>
                </div>
                <div>
                  <dt className="text-[15px] text-[#55635c]">Aulas</dt>
                  <dd className="m-0 mt-0.5 text-[22px] font-extrabold tabular-nums text-[#1a2420]">
                    {completedValidLessons} de {totalLessons}
                  </dd>
                </div>
                <div>
                  <dt className="text-[15px] text-[#55635c]">Exercícios Python</dt>
                  <dd className="m-0 mt-0.5 text-[22px] font-extrabold tabular-nums text-[#1a2420]">
                    {progress.passedPythonLabs.length} de {totalPythonLabs}
                  </dd>
                </div>
                <div>
                  <dt className="text-[15px] text-[#55635c]">
                    {hasCapstoneRubric ? 'Projeto final' : 'Simuladores'}
                  </dt>
                  <dd className="m-0 mt-0.5 text-[22px] font-extrabold tabular-nums text-[#1a2420]">
                    {hasCapstoneRubric
                      ? `${capstoneTotalPoints} de 100`
                      : `${progress.validatedClusterVms.length} de ${totalClusterVms}`}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4 text-[16px] text-[#1a2420]">
                <span className="tabular-nums">Emitido em {issuedDateFormatted}</span>
                <span className="font-bold text-[#17463a]">
                  Resultado: {isDistinction ? 'Aprovado com distinção' : 'Aprovado'}
                </span>
              </div>

              <p className="m-0 mt-6 border-t border-[#d5ded9] pt-4 text-[15px] leading-[1.5] text-[#55635c]">
                Documento autodeclarado gerado localmente no navegador do estudante com base no
                progresso salvo no dispositivo, sem validação ou verificação por entidade externa.
              </p>
            </article>
          </div>
        ) : (
          <div className="pilha-bloco max-w-[68ch]">
            <div className="pilha-compacta">
              <h2 className="text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
                O que falta para liberar o certificado
              </h2>
              <p className="text-[17px] leading-[1.6] text-[var(--grafite)]">
                O certificado autodeclarado fica disponível depois que você concluir todas as aulas,
                passar na prova final com pelo menos 75%
                {hasCapstoneRubric
                  ? ' e autoavaliar o projeto final com 70 pontos ou mais'
                  : ''}
                .
              </p>
            </div>

            <ol className="list-none divide-y divide-[var(--linha)] border-y border-[var(--linha)] p-0">
              <li className="flex flex-wrap items-baseline justify-between gap-4 py-5">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="text-[18px] font-bold text-[var(--tinta)] tabular-nums">
                    1. Concluir todas as aulas ({completedValidLessons} de {totalLessons})
                  </div>
                  <p className="text-[16px] text-[var(--grafite)]">
                    {lessonsOk ? (
                      <span className="font-semibold text-[var(--ok-text)]">
                        Todas as aulas concluídas ✓
                      </span>
                    ) : remainingLessons === 1 ? (
                      'Falta 1 aula.'
                    ) : (
                      `Faltam ${remainingLessons} aulas.`
                    )}
                  </p>
                </div>
                {!lessonsOk && nextPendingLesson && (
                  <button
                    type="button"
                    onClick={() => onOpenWeek(nextPendingLesson.weekId, nextPendingLesson.lessonId)}
                    className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                  >
                    Ir para a aula {nextPendingLesson.number}
                  </button>
                )}
              </li>

              <li className="flex flex-wrap items-baseline justify-between gap-4 py-5">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="text-[18px] font-bold text-[var(--tinta)]">
                    2. Passar na prova final (mínimo de 75%)
                  </div>
                  <p className="text-[16px] text-[var(--grafite)]">
                    {examOk ? (
                      <span className="font-semibold text-[var(--ok-text)]">
                        Melhor nota: {progress.examBestScore}% (
                        {isDistinction ? 'com distinção' : 'aprovado'}) ✓
                      </span>
                    ) : progress.examBestScore !== null ? (
                      `Melhor nota atual: ${progress.examBestScore}%. Você precisa de pelo menos 75% (${minCorrect} acertos).`
                    ) : (
                      `Ainda não realizada. Você precisa acertar pelo menos ${minCorrect} de ${questions.length} questões.`
                    )}
                  </p>
                </div>
                {!examOk && (
                  <button
                    type="button"
                    onClick={() => handleToggleMode(false)}
                    className="cursor-pointer rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-4 py-2 text-[15px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                  >
                    Fazer a prova final
                  </button>
                )}
              </li>

              {hasCapstoneRubric && (
                <li className="flex flex-wrap items-baseline justify-between gap-4 py-5">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="text-[18px] font-bold text-[var(--tinta)]">
                      3. Autoavaliar o projeto final na semana 14
                    </div>
                    <p className="text-[16px] text-[var(--grafite)] tabular-nums">
                      {capstoneOk ? (
                        <span className="font-semibold text-[var(--ok-text)]">
                          Autoavaliação concluída com {capstoneTotalPoints} de 100 pontos ✓
                        </span>
                      ) : (
                        `Critérios avaliados: ${capstoneEvaluatedCount} de ${capstoneRubric.length}. Soma atual: ${capstoneTotalPoints} pontos (mínimo 70).`
                      )}
                    </p>
                  </div>
                  {!capstoneOk && (
                    <button
                      type="button"
                      onClick={() => onOpenWeek(14)}
                      className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                    >
                      Abrir semana 14
                    </button>
                  )}
                </li>
              )}
            </ol>

            <p className="border-l-[3px] border-[var(--linha-forte)] pl-4 text-[15px] leading-[1.55] text-[var(--grafite)]">
              Aviso: quando liberado, o certificado do Axion IA é autodeclarado e gerado localmente
              no seu navegador, sem verificação externa.
            </p>
          </div>
        )
      ) : (
        <div className="pilha-bloco max-w-[68ch]">
          {submitted && (
            <div
              role="status"
              aria-live="polite"
              className={`flex flex-col gap-3 border-l-[3px] pl-4 py-1 ${
                scorePct >= 75 ? 'border-[var(--acerto-borda)]' : 'border-[var(--corretor)]'
              }`}
            >
              <div className="text-[20px] font-extrabold leading-[1.3] text-[var(--tinta)] tabular-nums">
                {scorePct >= 90
                  ? `Aprovado com distinção: ${scorePct}% (${correctCount} de ${questions.length} acertos).`
                  : scorePct >= 75
                  ? `Aprovado na prova final: ${scorePct}% (${correctCount} de ${questions.length} acertos).`
                  : `Você acertou ${correctCount} de ${questions.length} (${scorePct}%).`}
              </div>
              <p className="text-[16px] leading-[1.55] text-[var(--grafite)]">
                {scorePct >= 75
                  ? canIssueCertificate
                    ? 'Todos os requisitos foram cumpridos. Seu certificado autodeclarado já pode ser emitido.'
                    : 'Você atingiu a nota da prova final. Abra a aba Certificado para ver os demais requisitos.'
                  : `Você precisa de pelo menos 75% (${minCorrect} de ${questions.length} acertos). Revise as explicações abaixo e tente de novo.`}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                {scorePct >= 75 && (
                  <button
                    type="button"
                    onClick={() => handleToggleMode(true)}
                    className="cursor-pointer rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-5 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                  >
                    Ver certificado
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestart}
                  className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-4 py-2.5 text-[16px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
                >
                  Refazer prova com outra ordem
                </button>
              </div>
            </div>
          )}

          <div className="divide-y divide-[var(--linha)] border-t border-[var(--linha)]">
            {questions.map((q, idx) => {
              const chosenOrigIdx = answers[q.id];
              const order = optionOrders[q.id] ?? q.options.map((_, i) => i);
              return (
                <section key={q.id} className="py-7">
                  <p className="text-[15px] text-[var(--grafite)] tabular-nums">
                    Questão {idx + 1}, semana {q.weekId},{' '}
                    <InlineMathText text={formatTopicInline(q.topic)} /> (
                    {q.difficulty.toLowerCase()})
                  </p>
                  <p className="mt-2.5 text-[18px] font-semibold leading-[1.55] text-[var(--tinta)]">
                    <InlineMathText text={q.question} />
                  </p>

                  <div
                    className="questao-opcoes"
                    role="group"
                    aria-label={`Alternativas da questão ${idx + 1}`}
                  >
                    {order.map((origIdx) => {
                      const opt = q.options[origIdx];
                      const isChosen = chosenOrigIdx === origIdx;
                      const isCorrect = origIdx === q.correctIndex;

                      let cls =
                        'border border-[var(--linha-forte)] bg-transparent text-[var(--tinta)] hover:border-[var(--caneta)]';
                      if (submitted) {
                        if (isCorrect) {
                          cls =
                            'border-2 border-[var(--acerto-borda)] bg-[var(--acerto-bg)] font-semibold text-[var(--tinta)]';
                        } else if (isChosen && !isCorrect) {
                          cls =
                            'border-2 border-[var(--corretor)] bg-[var(--erro-bg)] text-[var(--tinta)]';
                        } else {
                          cls =
                            'border border-[var(--linha)] bg-transparent text-[var(--grafite)]';
                        }
                      } else if (isChosen) {
                        cls =
                          'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-semibold text-[var(--tinta)]';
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
                          className={`flex w-full cursor-pointer items-baseline justify-between gap-3 rounded-[4px] px-4 py-3 text-left text-[17px] leading-[1.5] disabled:cursor-default ${cls}`}
                        >
                          <span>
                            <InlineMathText text={opt} />
                          </span>
                          {submitted && isCorrect && (
                            <span
                              className="shrink-0 font-bold text-[var(--ok-text)]"
                              aria-label="Alternativa correta"
                            >
                              ✓
                            </span>
                          )}
                          {submitted && isChosen && !isCorrect && (
                            <span
                              className="shrink-0 font-bold text-[var(--corretor)]"
                              aria-label="Alternativa incorreta"
                            >
                              ✗
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <p
                      className="mt-4 border-l-[3px] border-[var(--linha-forte)] pl-4 text-[16px] leading-[1.55] text-[var(--grafite)]"
                      aria-live="polite"
                    >
                      <strong className="font-bold text-[var(--tinta)]">Explicação:</strong>{' '}
                      <InlineMathText text={q.explanation} />
                    </p>
                  )}
                </section>
              );
            })}
          </div>

          {!submitted && (
            <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 border-t-2 border-[var(--linha-forte)] bg-[var(--papel)] py-4">
              <div className="text-[16px] text-[var(--tinta)] tabular-nums">
                Respondidas: <strong>{answeredCount}</strong> de {questions.length}
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={answeredCount < questions.length}
                className="cursor-pointer rounded-[4px] border-0 bg-[var(--btn-primary-bg)] px-6 py-2.5 text-[16px] font-extrabold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Finalizar prova
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
