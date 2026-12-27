import React, { useState, useEffect } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Lightbulb,
  Terminal,
  Cpu,
  RefreshCw,
  Code2,
  Sparkles,
  Award,
} from 'lucide-react';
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
      <div className="rounded-2xl bg-surface p-8 text-center text-sm text-secondary border border-subtle">
        Nenhum laboratório Python disponível.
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
  const hasDraft = savedCodeDrafts?.[currentLab.id] !== undefined && savedCodeDrafts[currentLab.id] !== currentLab.starterCode;

  return (
    <div className="space-y-5">
      {/* VM Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 border border-subtle">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              vm.status === 'ready'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : vm.status === 'error'
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400'
            }`}
          >
            <Cpu className={`h-5 w-5 ${isBusy ? 'animate-spin' : ''}`} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-primary">
                Python 3.12 Real no Navegador (Pyodide WebAssembly)
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                  vm.status === 'ready'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : vm.status === 'booting' || vm.status === 'running'
                    ? 'bg-amber-500/20 text-amber-300'
                    : vm.status === 'error'
                    ? 'bg-rose-500/20 text-rose-400'
                    : 'bg-slate-500/20 text-secondary'
                }`}
              >
                {vm.status === 'ready'
                  ? 'ONLINE'
                  : vm.status === 'booting'
                  ? 'BOOTING'
                  : vm.status === 'running'
                  ? 'EXECUTANDO'
                  : vm.status === 'error'
                  ? 'ERRO'
                  : 'STANDBY'}
              </span>
            </div>
            <p className={`text-xs ${vm.status === 'error' ? 'text-rose-300 font-medium' : 'text-secondary'}`}>
              {vm.statusMessage}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(vm.status === 'idle' || (vm.status === 'error' && !vm.isBooted)) && (
            <button
              type="button"
              onClick={handleBoot}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2 text-xs font-semibold transition"
            >
              {vm.status === 'error' ? 'Tentar novamente' : 'Pré-carregar Python'}
            </button>
          )}
          <button
            type="button"
            onClick={vm.restartVm}
            className="flex items-center gap-1.5 rounded-xl bg-elevated hover:bg-subtle px-3 py-2 text-xs font-semibold text-secondary border border-subtle transition"
            title="Reiniciar ambiente Python"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reiniciar
          </button>
        </div>
      </div>

      {/* Week Lab Selector Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {labs.map((lab) => {
          const done = passedLabs.includes(lab.id);
          const active = lab.id === currentLab.id;
          return (
            <button
              type="button"
              key={lab.id}
              aria-pressed={active}
              onClick={() => handleSelectLab(lab.id)}
              className={`shrink-0 flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold border transition ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                  : done
                  ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/15'
                  : 'bg-surface border-subtle text-secondary hover:text-primary'
              }`}
            >
              <span>Sem {lab.weekId}</span>
              {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
            </button>
          );
        })}
      </div>

      {/* Main Split: Instructions Left, IDE + Output Right */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Briefing Panel */}
        <div className="lg:col-span-5 space-y-4 rounded-2xl bg-surface p-5 border border-subtle">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-indigo-400">
                <span>Semana {currentLab.weekId}</span>
                <span>·</span>
                <span>{currentLab.difficulty}</span>
                <span>·</span>
                <span className="text-amber-400">+{currentLab.xp} XP</span>
              </div>
              <h3 className="mt-1 text-lg font-bold text-primary">
                <InlineMathText text={currentLab.title} />
              </h3>
              <p className="text-xs text-secondary mt-0.5">
                <InlineMathText text={currentLab.subtitle} />
              </p>
            </div>
            {isPassed && (
              <span className="shrink-0 flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                <Award className="h-3.5 w-3.5" /> Validado
              </span>
            )}
          </div>

          <p className="text-sm text-secondary leading-relaxed">
            <InlineMathText text={currentLab.scenario} />
          </p>

          <div className="rounded-xl bg-elevated p-3.5 border border-subtle">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
              Equação de Referência
            </div>
            <MathFormula latex={currentLab.mathReminderLatex} display />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">
              Requisitos do Lab
            </div>
            <ul className="space-y-1.5 text-xs text-secondary">
              {currentLab.requirements.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <InlineMathText text={req} />
                </li>
              ))}
            </ul>
          </div>

          {/* Progressive Hints */}
          <div className="space-y-2 pt-2 border-t border-subtle">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setHintLevel((h) => Math.min(currentLab.hints.length, h + 1))}
                disabled={hintLevel >= currentLab.hints.length}
                className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 disabled:opacity-40"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {hintLevel === 0
                  ? `Pedir Dica (1/${currentLab.hints.length})`
                  : hintLevel < currentLab.hints.length
                  ? `Próxima Dica (${hintLevel + 1}/${currentLab.hints.length})`
                  : 'Todas as dicas reveladas'}
              </button>
              <button
                type="button"
                onClick={() => setCode(currentLab.solutionCode)}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                <Sparkles className="h-3.5 w-3.5" /> Carregar Solução de Referência
              </button>
            </div>
            {hintLevel > 0 && (
              <div className="space-y-2">
                {currentLab.hints.slice(0, hintLevel).map((hint, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-200"
                  >
                    <strong>Dica {idx + 1}:</strong> <InlineMathText text={hint} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Code Editor & Output Console */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="rounded-2xl bg-surface border border-subtle overflow-hidden flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-elevated px-4 py-2.5 border-b border-subtle">
              <div className="flex items-center gap-2 text-xs font-mono text-secondary">
                <Code2 className="h-4 w-4 text-cyan-400" />
                <span>{currentLab.id}.py</span>
                <span className="text-muted">· salvo automaticamente</span>
                {hasDraft && (
                  <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] text-indigo-300">
                    rascunho
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onClearCodeDraft(currentLab.id)}
                  className="flex items-center gap-1 rounded-lg bg-surface hover:bg-subtle px-2.5 py-1.5 text-xs text-secondary border border-subtle"
                  title="Restaurar código inicial"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Resetar
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  disabled={isBusy}
                  className="flex items-center gap-1.5 rounded-lg bg-elevated hover:bg-subtle px-3 py-1.5 text-xs font-semibold text-primary border border-strong disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5 text-cyan-400" /> Executar
                </button>
                <button
                  type="button"
                  onClick={handleValidate}
                  disabled={isBusy}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Validar Lab (Testes)
                </button>
              </div>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label={`Editor de código do laboratório ${currentLab.id}`}
              spellCheck={false}
              rows={17}
              className="w-full bg-[#0a0e17] text-slate-100 font-mono text-[13px] leading-relaxed p-4 focus:outline-none resize-y"
            />
          </div>

          {/* Output + Automated Test Results */}
          <div
            className="rounded-2xl bg-[#0a0e17] border border-subtle p-4 space-y-3 font-mono text-xs"
            aria-live="polite"
          >
            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" /> Saída Python (Pyodide)
              </span>
              {result && <span className="text-[11px] text-slate-400">{result.durationMs} ms</span>}
            </div>

            {execError && (
              <div
                role="alert"
                className="rounded-xl bg-rose-500/15 border border-rose-500/40 p-3 text-rose-200 whitespace-pre-wrap"
              >
                {execError}
              </div>
            )}

            {!result && !execError && (
              <div className="text-slate-500 py-3">
                Clique em <span className="text-cyan-400">Executar</span> para rodar seu script ou em{' '}
                <span className="text-emerald-400">Validar Lab</span> para executar a suíte real de testes em Python (suporta NumPy, pandas, scikit-learn e matplotlib).
              </div>
            )}

            {result?.stdout && (
              <pre className="text-slate-200 whitespace-pre-wrap overflow-x-auto max-h-48">
                {result.stdout}
              </pre>
            )}

            {result?.stderr && (
              <pre className="rounded-xl bg-rose-950/60 border border-rose-500/30 p-3 text-rose-300 whitespace-pre-wrap overflow-x-auto max-h-56">
                {result.stderr}
              </pre>
            )}

            {result?.tests && result.tests.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-sans font-bold text-sm text-slate-100">
                    Relatório de Validação ({result.tests.filter((t) => t.passed).length}/
                    {result.tests.length} testes)
                  </span>
                  {result.allPassed && (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400 font-sans">
                      TODOS OS TESTES PASSARAM! +{currentLab.xp} XP
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  {result.tests.map((t, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2 rounded-lg p-2.5 border ${
                        t.passed
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      {t.passed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold font-sans">{t.name}</div>
                        <div className="text-[11px] opacity-85 mt-0.5">{t.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
