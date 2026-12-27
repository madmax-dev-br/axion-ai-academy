import React, { useState, useEffect, useRef } from 'react';
import {
  Server,
  Terminal,
  CheckCircle2,
  Circle,
  RotateCcw,
  Cpu,
  HelpCircle,
  ChevronRight,
  Award,
  Info,
} from 'lucide-react';
import type { ClusterVm } from '../types/course';
import {
  createInitialVmState,
  executeVmCommand,
  type ClusterVmRuntimeState,
} from '../vm/clusterEngine';

interface ClusterVmLabProps {
  vms: ClusterVm[];
  initialVmId?: string;
  completedObjectives: Record<string, string[]>;
  validatedVms: string[];
  onSelectVm?: (vmId: string) => void;
  onObjectiveResolved: (
    vmId: string,
    objectiveId: string,
    totalObjectives: number,
    xp: number
  ) => void;
}

interface TermLine {
  kind: 'cmd' | 'out' | 'sys';
  prompt?: string;
  text: string;
}

export const ClusterVmLab: React.FC<ClusterVmLabProps> = ({
  vms,
  initialVmId,
  completedObjectives,
  validatedVms,
  onSelectVm,
  onObjectiveResolved,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialVmId ?? vms[0]?.id ?? '');
  const currentVm = vms.find((v) => v.id === selectedId) ?? vms[0];

  const [statesByVm, setStatesByVm] = useState<Record<string, ClusterVmRuntimeState>>(() => {
    const init: Record<string, ClusterVmRuntimeState> = {};
    vms.forEach((vm) => {
      init[vm.id] = createInitialVmState(vm);
    });
    return init;
  });

  const [historyByVm, setHistoryByVm] = useState<Record<string, TermLine[]>>({});
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histCursor, setHistCursor] = useState<number>(-1);
  const [showHints, setShowHints] = useState(false);

  const termEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialVmId && vms.some((v) => v.id === initialVmId)) {
      setSelectedId(initialVmId);
    } else if (!selectedId && vms[0]) {
      setSelectedId(vms[0].id);
    }
  }, [initialVmId, vms, selectedId]);

  const vmState =
    (currentVm ? statesByVm[currentVm.id] : null) ||
    (currentVm ? createInitialVmState(currentVm) : null);

  const lines = (currentVm ? historyByVm[currentVm.id] : undefined) || [
    {
      kind: 'sys' as const,
      text: `Simulador guiado (saídas pré-gravadas) · Cenário ${currentVm?.hostname} (${currentVm?.gpuSummary})\nDigite 'help' para listar os comandos simulados ou clique em um comando sugerido ao lado.`,
    },
  ];

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines.length, selectedId]);

  if (!currentVm || !vmState) return null;

  const doneObjIds = completedObjectives[currentVm.id] || [];
  const isVmValidated = validatedVms.includes(currentVm.id);

  const handleSelectVm = (id: string) => {
    setSelectedId(id);
    onSelectVm?.(id);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const promptStr = `ml-engineer@${currentVm.hostname}:${vmState.cwd}$`;
    const res = executeVmCommand(trimmed, currentVm, vmState);

    setStatesByVm((prev) => ({ ...prev, [currentVm.id]: res.nextState }));
    setHistoryByVm((prev) => {
      const existing = prev[currentVm.id] || lines;
      if (res.clearScreen) {
        return { ...prev, [currentVm.id]: [] };
      }
      const next: TermLine[] = [
        ...existing,
        { kind: 'cmd', prompt: promptStr, text: trimmed },
        ...(res.output ? [{ kind: 'out' as const, text: res.output }] : []),
      ];
      return { ...prev, [currentVm.id]: next };
    });

    if (res.resolvedObjectives.length > 0) {
      res.resolvedObjectives.forEach((objId) => {
        onObjectiveResolved(currentVm.id, objId, currentVm.objectives.length, currentVm.xp);
      });
    }

    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 39)]);
    setHistCursor(-1);
    setCmdInput('');
  };

  const handleResetVm = () => {
    setStatesByVm((prev) => ({ ...prev, [currentVm.id]: createInitialVmState(currentVm) }));
    setHistoryByVm((prev) => ({
      ...prev,
      [currentVm.id]: [
        {
          kind: 'sys',
          text: `Cenário simulado ${currentVm.hostname} restaurado para o estado inicial.`,
        },
      ],
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      runCommand(cmdInput);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        const nextIdx = Math.min(cmdHistory.length - 1, histCursor + 1);
        setHistCursor(nextIdx);
        setCmdInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histCursor <= 0) {
        setHistCursor(-1);
        setCmdInput('');
      } else {
        const nextIdx = histCursor - 1;
        setHistCursor(nextIdx);
        setCmdInput(cmdHistory[nextIdx]);
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Transparency Banner (A9) */}
      <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 text-xs text-amber-100 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Simulador guiado de cluster (saídas pré-gravadas):</strong> este terminal simula um sistema de arquivos e saídas de <code className="font-mono text-amber-300">nvidia-smi</code>, logs e patches para treinar diagnóstico de incidentes. Ele não executa uma VM Linux real; para execução real, use os <strong>Labs Python (Pyodide)</strong> ou o <strong>Container Docker local</strong>.
        </p>
      </div>

      {/* Scenario Selector Cards */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {vms.map((vm) => {
          const active = vm.id === currentVm.id;
          const doneCount = (completedObjectives[vm.id] || []).length;
          const validated = validatedVms.includes(vm.id);
          return (
            <button
              type="button"
              key={vm.id}
              aria-pressed={active}
              onClick={() => handleSelectVm(vm.id)}
              className={`text-left rounded-2xl p-3.5 border transition ${
                active
                  ? 'bg-indigo-600/15 border-indigo-500 ring-1 ring-indigo-500/40'
                  : validated
                  ? 'bg-emerald-500/5 border-emerald-500/35 hover:bg-emerald-500/10'
                  : 'bg-surface border-subtle hover:border-strong'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-primary">
                  <Server
                    className={`h-4 w-4 ${validated ? 'text-emerald-400' : 'text-cyan-400'}`}
                  />
                  {vm.hostname}
                </div>
                <span className="text-[10px] font-mono text-muted">{vm.weekRange}</span>
              </div>
              <div className="mt-1 text-xs font-semibold text-primary line-clamp-1">{vm.role}</div>
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <span className="text-muted flex items-center gap-1">
                  <Cpu className="h-3 w-3" /> {vm.gpuSummary}
                </span>
                <span
                  className={
                    validated ? 'text-emerald-400 font-bold' : 'text-indigo-400 font-mono'
                  }
                >
                  {doneCount}/{vm.objectives.length}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Mission & Simulated Linux Terminal */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Mission Objectives */}
        <div className="lg:col-span-4 space-y-4 rounded-2xl bg-surface p-5 border border-subtle">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono text-cyan-400">
                Cenário simulado · {currentVm.os}
              </div>
              <h3 className="text-base font-bold text-primary mt-0.5">{currentVm.role}</h3>
            </div>
            {isVmValidated && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-[10px] font-bold text-emerald-400">
                <Award className="h-3 w-3" /> Concluído
              </span>
            )}
          </div>

          <p className="text-xs text-secondary leading-relaxed">{currentVm.briefing}</p>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Etapas do Diagnóstico (+{currentVm.xp} XP)
              </span>
              <button
                type="button"
                aria-expanded={showHints}
                onClick={() => setShowHints((h) => !h)}
                className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:text-amber-300"
              >
                <HelpCircle className="h-3.5 w-3.5" /> {showHints ? 'Ocultar Dicas' : 'Ver Dicas'}
              </button>
            </div>
            <div className="space-y-2">
              {currentVm.objectives.map((obj) => {
                const done = doneObjIds.includes(obj.id);
                return (
                  <div
                    key={obj.id}
                    className={`rounded-xl p-3 border text-xs ${
                      done
                        ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                        : 'bg-elevated border-subtle text-secondary'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-muted mt-0.5" />
                      )}
                      <div>
                        <div className={done ? 'font-semibold text-emerald-300' : 'text-primary'}>
                          {obj.description}
                        </div>
                        {showHints && !done && (
                          <div className="mt-1 font-mono text-[11px] text-amber-300">
                            Dica: {obj.hint}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-subtle">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2">
              Comandos Sugeridos (clique para rodar)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentVm.suggestedCommands.map((cmd, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => runCommand(cmd)}
                  className="rounded-lg bg-elevated hover:bg-subtle px-2.5 py-1 font-mono text-[11px] text-cyan-400 border border-subtle transition text-left"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stateful Simulated Terminal */}
        <div className="lg:col-span-8 flex flex-col rounded-2xl bg-[#070a11] border border-subtle overflow-hidden">
          <div className="flex items-center justify-between bg-[#101624] px-4 py-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <div className="flex gap-1.5 mr-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
              </div>
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
              <span>simulador://{currentVm.hostname} (pré-gravado)</span>
            </div>
            <button
              type="button"
              onClick={handleResetVm}
              className="flex items-center gap-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-mono text-slate-300"
            >
              <RotateCcw className="h-3 w-3" /> Resetar cenário
            </button>
          </div>

          <div
            className="flex-1 h-[430px] overflow-y-auto p-4 space-y-2.5 font-mono text-[12.5px] leading-relaxed"
            aria-live="polite"
          >
            {lines.map((line, idx) => (
              <div key={idx}>
                {line.kind === 'sys' && (
                  <pre className="text-indigo-300/90 whitespace-pre-wrap">{line.text}</pre>
                )}
                {line.kind === 'cmd' && (
                  <div className="flex items-baseline gap-2">
                    <span className="text-emerald-400 shrink-0">{line.prompt}</span>
                    <span className="text-white font-semibold">{line.text}</span>
                  </div>
                )}
                {line.kind === 'out' && (
                  <pre className="text-slate-300 whitespace-pre-wrap overflow-x-auto pl-1">
                    {line.text}
                  </pre>
                )}
              </div>
            ))}
            <div ref={termEndRef} />
          </div>

          <div className="flex items-center gap-2 bg-[#0d121e] px-4 py-3 border-t border-slate-800 font-mono text-xs">
            <span className="text-emerald-400 shrink-0 flex items-center">
              ml-engineer@{currentVm.hostname}:{vmState.cwd}$ <ChevronRight className="h-3.5 w-3.5" />
            </span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Comando no simulador guiado de cluster"
              placeholder="Digite um comando (ex: ls, nvidia-smi, cat ..., patches, pytest)"
              className="flex-1 bg-transparent text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => runCommand(cmdInput)}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1 text-xs font-sans font-semibold text-white"
            >
              Executar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
