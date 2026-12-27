import React, { useState, useEffect } from 'react';
import type { PythonLab } from '../types/course';
import { usePyodideVm, type RunResult } from '../vm/usePyodideVm';
import { MathFormula, InlineMathText } from './MathText';

interface PythonVmLabProps {
  labs: PythonLab[];
  initialLabId?: string;
  passedLabs: string[];
  savedCodeDrafts?: Record<string, string>;
  onSelectLab?: (labId: string) => void;
  onSaveCodeDraft: (labId: string, code: string) => void;
  onClearCodeDraft: (labId: string) => void;
  onLabPassed: (labId: string, xp: number) => void;
}

export const PythonVmLab: React.FC<PythonVmLabProps> = ({
  labs,
  initialLabId,
  passedLabs,
  savedCodeDrafts,
  onSelectLab,
  onSaveCodeDraft,
  onClearCodeDraft,
  onLabPassed,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialLabId ?? labs[0]?.id ?? '');
  const currentLab = labs.find((l) => l.id === selectedId) ?? labs[0];

  const [hintLevel, setHintLevel] = useState<number>(0);
  const [result, setResult] = useState<RunResult | null>(null);
  const [execError, setExecError] = useState<string | null>(null);

  const vm = usePyodideVm();

  useEffect(() => {
    if (initialLabId && labs.some((l) => l.id === initialLabId)) {
      setSelectedId(initialLabId);
    } else if (!selectedId && labs[0]) {
      setSelectedId(labs[0].id);
    }
  }, [initialLabId, labs, selectedId]);

  useEffect(() => {
    setHintLevel(0);
    setResult(null);
    setExecError(null);
  }, [selectedId]);

  if (!currentLab) {
    return (
      <div className="py-8 text-[17px] text-[var(--grafite)]">
        Nenhum exercício em Python disponível.
      </div>
    );
  }

  const code = savedCodeDrafts?.[currentLab.id] ?? currentLab.starterCode;
  const setCode = (val: string) => {
    onSaveCodeDraft(currentLab.id, val);
  };

  const handleSelectLab = (id: string) => {
    setSelectedId(id);
    onSelectLab?.(id);
  };

  const handleBoot = async () => {
    setExecError(null);
    try {
      await vm.boot();
    } catch (err) {
      setExecError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleRun = async () => {
    setExecError(null);
    try {
      const res = await vm.runCode(code);
      setResult(res);
    } catch (err) {
      setResult(null);
      setExecError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleValidate = async () => {
    setExecError(null);
    try {
      const res = await vm.validateLab(code, currentLab.testCode);
      setResult(res);
      if (res.allPassed) {
        onLabPassed(currentLab.id, currentLab.xp);
      }
    } catch (err) {
      setResult(null);
      setExecError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.substring(0, start) + '    ' + code.substring(end);
      setCode(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const isBusy = vm.status === 'booting' || vm.status === 'running';
  const isPassed = passedLabs.includes(currentLab.id);
  const hasDraft =
    savedCodeDrafts?.[currentLab.id] !== undefined &&
    savedCodeDrafts[currentLab.id] !== currentLab.starterCode;

  const displayedError = execError || (vm.status === 'error' ? vm.statusMessage : null);

  return (
    <div className="pilha-pagina">
      {/* Estado do Python no navegador */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--linha)] py-4">
        <p
          className={`text-[15px] leading-[1.5] ${
            vm.status === 'error'
              ? 'font-semibold text-[var(--corretor)]'
              : 'text-[var(--grafite)]'
          }`}
        >
          <strong className="font-bold text-[var(--tinta)]">Python 3.12:</strong>{' '}
          {vm.statusMessage}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {(vm.status === 'idle' || (vm.status === 'error' && !vm.isBooted)) && (
            <button
              type="button"
              onClick={handleBoot}
              className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-1.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
            >
              {vm.status === 'error' ? 'Tentar novamente' : 'Carregar Python agora'}
            </button>
          )}
          <button
            type="button"
            onClick={vm.restartVm}
            className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-1.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)]"
          >
            Reiniciar ambiente
          </button>
        </div>
      </div>

      {/* Seletor de exercício por semana (select nativo no celular, botões no desktop) */}
      <div className="seletor-celular">
        <label htmlFor="select-lab-semana">Escolher exercício por semana</label>
        <select
          id="select-lab-semana"
          value={currentLab.id}
          onChange={(e) => handleSelectLab(e.target.value)}
          className="select-nativo"
        >
          {labs.map((lab) => {
            const done = passedLabs.includes(lab.id);
            return (
              <option key={lab.id} value={lab.id}>
                Semana {lab.weekId}. {lab.title}
                {done ? ' ✓' : ''}
              </option>
            );
          })}
        </select>
      </div>

      <div
        className="seletor-desktop flex flex-wrap gap-2"
        role="group"
        aria-label="Escolher exercício por semana"
      >
        {labs.map((lab) => {
          const done = passedLabs.includes(lab.id);
          const active = lab.id === currentLab.id;
          return (
            <button
              type="button"
              key={lab.id}
              aria-pressed={active}
              onClick={() => handleSelectLab(lab.id)}
              className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-[15px] tabular-nums ${
                active
                  ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                  : done
                  ? 'border border-[var(--acerto-borda)] bg-[var(--acerto-bg)] font-semibold text-[var(--tinta)]'
                  : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
              }`}
            >
              Semana {lab.weekId}
              {done ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Enunciado à esquerda, editor e saída à direita */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="pilha-bloco lg:col-span-5 min-w-0">
          <div>
            <p className="text-[15px] text-[var(--grafite)]">
              Semana {currentLab.weekId}, {currentLab.difficulty.toLowerCase()}
              {isPassed && (
                <span className="font-semibold text-[var(--ok-text)]"> (validado ✓)</span>
              )}
            </p>
            <h2 className="mt-1.5 text-[24px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[var(--tinta)]">
              <InlineMathText text={currentLab.title} />
            </h2>
            <p className="mt-3 text-[16px] leading-[1.55] text-[var(--grafite)]">
              <InlineMathText text={currentLab.subtitle} />
            </p>
          </div>

          <p className="text-[17px] leading-[1.6] text-[var(--tinta)]">
            <InlineMathText text={currentLab.scenario} />
          </p>

          <div className="faixa-divisoria">
            <div className="faixa-rotulo text-[15px] font-bold text-[var(--grafite)]">
              Fórmula de referência
            </div>
            <MathFormula latex={currentLab.mathReminderLatex} display />
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-[17px] font-bold text-[var(--tinta)]">
              O que o código precisa fazer
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-[16px] leading-[1.55] text-[var(--tinta)]">
              {currentLab.requirements.map((req, idx) => (
                <li key={idx}>
                  <InlineMathText text={req} />
                </li>
              ))}
            </ul>
          </div>

          {/* Dicas progressivas e solução */}
          <div className="flex flex-col gap-3.5 border-t border-[var(--linha)] pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setHintLevel((h) => Math.min(currentLab.hints.length, h + 1))}
                disabled={hintLevel >= currentLab.hints.length}
                className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-3.5 py-1.5 text-[15px] font-semibold text-[var(--tinta)] hover:border-[var(--caneta)] disabled:cursor-default disabled:opacity-50"
              >
                {hintLevel === 0
                  ? 'Ver uma dica'
                  : hintLevel < currentLab.hints.length
                  ? `Próxima dica (${hintLevel + 1} de ${currentLab.hints.length})`
                  : 'Todas as dicas abertas'}
              </button>

              <button
                type="button"
                onClick={() => setCode(currentLab.solutionCode)}
                className="cursor-pointer border-0 bg-transparent p-0 text-[15px] font-semibold text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
              >
                Carregar solução de referência
              </button>
            </div>

            {hintLevel > 0 && (
              <div className="flex flex-col gap-3">
                {currentLab.hints.slice(0, hintLevel).map((hint, idx) => (
                  <p
                    key={idx}
                    className="border-l-[3px] border-[var(--linha-forte)] pl-4 text-[16px] leading-[1.55] text-[var(--tinta)]"
                  >
                    <strong className="font-bold">Dica {idx + 1}:</strong>{' '}
                    <InlineMathText text={hint} />
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Editor e saída em uma única caixa escura */}
        <div className="lg:col-span-7 min-w-0">
          <div className="codigo-caixa overflow-hidden rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--codigo-bg)] text-[var(--codigo-texto)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--codigo-borda)] bg-[var(--codigo-cabecalho)] px-4 py-2.5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[15px]">
                <span className="font-mono font-semibold text-[var(--codigo-texto)]">
                  {currentLab.id}.py
                </span>
                <span className="text-[var(--codigo-suave)]">
                  {hasDraft ? 'Rascunho salvo' : 'Salvo automaticamente'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onClearCodeDraft(currentLab.id)}
                  className="cursor-pointer rounded-[4px] border border-[#5d8d7f] bg-transparent px-3 py-1.5 text-[15px] font-semibold text-[#f1f6f2] hover:bg-[#1f4f42]"
                >
                  Restaurar início
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  disabled={isBusy}
                  className="cursor-pointer rounded-[4px] border border-[#f5d765] bg-transparent px-3.5 py-1.5 text-[15px] font-semibold text-[#f5d765] hover:bg-[#1f4f42] disabled:opacity-50"
                >
                  Rodar o código
                </button>
                <button
                  type="button"
                  onClick={handleValidate}
                  disabled={isBusy}
                  className="cursor-pointer rounded-[4px] border-0 bg-[var(--amarelo)] px-4 py-1.5 text-[15px] font-extrabold text-[#1a2420] hover:bg-[#f9e083] disabled:opacity-50"
                >
                  {isBusy ? 'Rodando...' : 'Validar minha solução'}
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label={`Editor de código do exercício ${currentLab.id}`}
              spellCheck={false}
              rows={17}
              className="block w-full resize-y border-0 bg-transparent p-4 font-mono text-[15px] leading-[1.55] text-[var(--codigo-texto)] focus:outline-none"
            />

            <div
              className="flex flex-col gap-3 border-t border-[var(--codigo-borda)] bg-[#0b1d18] p-4"
              aria-live="polite"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[15px] text-[var(--codigo-suave)]">
                <span className="font-semibold text-[#f1f6f2]">Saída do Python</span>
                {result && <span className="tabular-nums">{result.durationMs} ms</span>}
              </div>

              {displayedError && (
                <div
                  role="alert"
                  className="rounded-[4px] border-2 border-[#ffb3ac] bg-[#3b2220] p-3 text-[15px] leading-[1.5] text-[#f1f6f2] whitespace-pre-wrap"
                >
                  {displayedError}
                </div>
              )}

              {!result && !displayedError && (
                <p className="m-0 text-[15px] leading-[1.55] text-[var(--codigo-suave)]">
                  Use &quot;Rodar o código&quot; para testar ou &quot;Validar minha solução&quot;
                  para rodar os testes automáticos em Python (NumPy, pandas, scikit-learn e
                  matplotlib estão disponíveis).
                </p>
              )}

              {result?.stdout && (
                <pre className="m-0 max-h-52 overflow-x-auto font-mono text-[15px] leading-[1.55] text-[#f1f6f2] whitespace-pre-wrap">
                  {result.stdout}
                </pre>
              )}

              {result && !result.stdout && !result.stderr && (!result.tests || result.tests.length === 0) && (
                <p className="m-0 font-mono text-[15px] text-[var(--codigo-suave)]">
                  (sem saída)
                </p>
              )}

              {result?.stderr && (
                <pre
                  role="alert"
                  className="m-0 max-h-56 overflow-x-auto rounded-[4px] border border-[#ffb3ac] bg-[#3b2220] p-3 font-mono text-[15px] leading-[1.55] text-[#ffd0cb] whitespace-pre-wrap"
                >
                  {result.stderr}
                </pre>
              )}

              {result?.tests && result.tests.length > 0 && (
                <div className="space-y-3 border-t border-[var(--codigo-borda)] pt-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-[16px]">
                    <span className="font-bold text-[#f1f6f2] tabular-nums">
                      Testes: {result.tests.filter((t) => t.passed).length} de{' '}
                      {result.tests.length} passaram
                    </span>
                    {result.allPassed && (
                      <span className="font-bold text-[#9ce0be]">Solução aprovada</span>
                    )}
                  </div>

                  <ul className="m-0 list-none divide-y divide-[var(--codigo-borda)] border-t border-[var(--codigo-borda)] p-0">
                    {result.tests.map((t, idx) => (
                      <li key={idx} className="grid grid-cols-[20px_1fr] gap-x-2 py-2.5 text-[15px]">
                        <span
                          className={`font-bold ${t.passed ? 'text-[#9ce0be]' : 'text-[#ffb3ac]'}`}
                          aria-label={t.passed ? 'Passou' : 'Falhou'}
                        >
                          {t.passed ? '✓' : '✗'}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#f1f6f2]">{t.name}</div>
                          {t.detail && (
                            <div className="mt-0.5 text-[var(--codigo-suave)] break-words">
                              {t.detail}
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
