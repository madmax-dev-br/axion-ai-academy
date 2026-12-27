import React, { useState, useEffect, useRef } from 'react';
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

  const termScrollRef = useRef<HTMLDivElement | null>(null);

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

  const currentHistory = currentVm ? historyByVm[currentVm.id] : undefined;
  const lines = currentHistory || [
    {
      kind: 'sys' as const,
      text: `Simulador guiado com saídas gravadas. Cenário ${currentVm?.hostname} (${currentVm?.gpuSummary}).\nDigite "help" para listar os comandos simulados ou clique em um comando sugerido ao lado.`,
    },
  ];

  // Rola somente a área interna do terminal após comandos, sem mover a página nem roubar foco
  useEffect(() => {
    const el = termScrollRef.current;
    if (!el) return;
    if (!currentHistory) {
      el.scrollTop = 0;
      return;
    }
    el.scrollTop = el.scrollHeight;
  }, [currentHistory, selectedId]);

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
    <div className="pilha-pagina">
      <p className="max-w-[68ch] border-l-[3px] border-[var(--caneta)] pl-4 text-[16px] leading-[1.55] text-[var(--tinta)]">
        <strong className="font-bold">Aviso sobre este simulador:</strong> este terminal mostra
        saídas gravadas de{' '}
        <code className="rounded-[4px] border border-[var(--linha)] bg-[var(--inline-code-bg)] px-1.5 py-0.5 font-mono text-[0.9em]">
          nvidia-smi
        </code>
        , logs e arquivos de correção para treinar diagnóstico de incidentes. Ele não roda um
        servidor Linux real. Para rodar código real, use os exercícios em Python ou o Docker local.
      </p>

      {/* Seletor de cenários */}
      <div
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        role="group"
        aria-label="Escolher cenário de cluster"
      >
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
              className={`cursor-pointer rounded-[4px] p-3.5 text-left ${
                active
                  ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)]'
                  : validated
                  ? 'border border-[var(--acerto-borda)] bg-[var(--acerto-bg)]'
                  : 'border border-[var(--linha-forte)] bg-transparent hover:border-[var(--caneta)]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[15px] font-bold text-[var(--tinta)] break-all">
                  {vm.hostname}
                </span>
                <span className="shrink-0 text-[15px] text-[var(--grafite)]">{vm.weekRange}</span>
              </div>
              <div className="mt-1 text-[16px] font-semibold leading-[1.35] text-[var(--tinta)]">
                {vm.role}
              </div>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-[15px] text-[var(--grafite)]">
                <span>{vm.gpuSummary}</span>
                <span
                  className={`tabular-nums ${
                    validated ? 'font-bold text-[var(--ok-text)]' : 'text-[var(--grafite)]'
                  }`}
                >
                  {doneCount} de {vm.objectives.length}
                  {validated ? ' ✓' : ''}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Etapas do diagnóstico e terminal simulado */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="pilha-bloco lg:col-span-4 min-w-0">
          <div className="flex flex-col gap-1.5">
            <p className="text-[15px] text-[var(--grafite)]">
              Cenário simulado, {currentVm.os}
              {isVmValidated && (
                <span className="font-semibold text-[var(--ok-text)]"> (concluído ✓)</span>
              )}
            </p>
            <h2 className="text-[22px] font-extrabold leading-[1.25] text-[var(--tinta)]">
              {currentVm.role}
            </h2>
          </div>

          <p className="text-[16px] leading-[1.6] text-[var(--tinta)]">{currentVm.briefing}</p>

          <div className="flex flex-col gap-3 border-t border-[var(--linha)] pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[17px] font-bold text-[var(--tinta)]">
                Etapas do diagnóstico
              </h3>
              <button
                type="button"
                aria-expanded={showHints}
                onClick={() => setShowHints((h) => !h)}
                className="cursor-pointer border-0 bg-transparent p-0 text-[15px] font-semibold text-[var(--caneta)] underline underline-offset-[3px] hover:opacity-80"
              >
                {showHints ? 'Esconder dicas' : 'Ver dicas'}
              </button>
            </div>

            <ol className="list-none divide-y divide-[var(--linha)] border-y border-[var(--linha)] p-0">
              {currentVm.objectives.map((obj, idx) => {
                const done = doneObjIds.includes(obj.id);
                return (
                  <li key={obj.id} className="grid grid-cols-[24px_1fr] gap-x-2 py-3 text-[15px]">
                    <span
                      className={`tabular-nums font-bold ${
                        done ? 'text-[var(--ok-text)]' : 'text-[var(--grafite)]'
                      }`}
                      aria-label={done ? 'Etapa concluída' : `Etapa ${idx + 1}`}
                    >
                      {done ? '✓' : `${idx + 1}.`}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={
                          done
                            ? 'font-semibold text-[var(--ok-text)]'
                            : 'text-[var(--tinta)]'
                        }
                      >
                        {obj.description}
                      </div>
                      {showHints && !done && (
                        <div className="mt-1 font-mono text-[15px] text-[var(--grafite)] break-words">
                          Dica: {obj.hint}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="flex flex-col gap-3">
            <div className="text-[15px] font-bold text-[var(--tinta)]">
              Comandos sugeridos (clique para rodar)
            </div>
            <div className="flex flex-wrap gap-2">
              {currentVm.suggestedCommands.map((cmd, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => runCommand(cmd)}
                  className="cursor-pointer rounded-[4px] border border-[var(--linha-forte)] bg-transparent px-2.5 py-1.5 text-left font-mono text-[15px] text-[var(--tinta)] hover:border-[var(--caneta)] break-all"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Terminal simulado */}
        <div className="lg:col-span-8 min-w-0">
          <div className="codigo-caixa flex flex-col overflow-hidden rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--codigo-bg)] text-[var(--codigo-texto)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--codigo-borda)] bg-[var(--codigo-cabecalho)] px-4 py-2.5">
              <span className="font-mono text-[15px] text-[var(--codigo-suave)]">
                Terminal simulado: {currentVm.hostname} (saídas gravadas)
              </span>
              <button
                type="button"
                onClick={handleResetVm}
                className="cursor-pointer rounded-[4px] border border-[#5d8d7f] bg-transparent px-3 py-1 text-[15px] font-semibold text-[#f1f6f2] hover:bg-[#1f4f42]"
              >
                Reiniciar cenário
              </button>
            </div>

            <div
              ref={termScrollRef}
              className="h-[420px] flex-1 space-y-2.5 overflow-y-auto bg-[#0b1d18] p-4 font-mono text-[15px] leading-[1.55]"
              aria-live="polite"
            >
              {lines.map((line, idx) => (
                <div key={idx}>
                  {line.kind === 'sys' && (
                    <pre className="whitespace-pre-wrap text-[#f5d765]">{line.text}</pre>
                  )}
                  {line.kind === 'cmd' && (
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="shrink-0 text-[#9ce0be]">{line.prompt}</span>
                      <span className="font-semibold text-[#f1f6f2] break-all">{line.text}</span>
                    </div>
                  )}
                  {line.kind === 'out' && (
                    <pre className="overflow-x-auto whitespace-pre-wrap text-[#e2ece6]">
                      {line.text}
                    </pre>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--codigo-borda)] bg-[var(--codigo-cabecalho)] px-4 py-3 sm:flex-nowrap">
              <span className="shrink-0 font-mono text-[15px] text-[#9ce0be] break-all sm:break-normal">
                ml-engineer@{currentVm.hostname}:{vmState.cwd}$
              </span>
              <input
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                onKeyDown={handleKeyDown}
                aria-label="Comando no simulador guiado de cluster"
                placeholder="Digite um comando (ls, nvidia-smi, cat, patches, pytest)"
                className="min-w-[140px] flex-1 border-0 bg-transparent font-mono text-[15px] text-[#f1f6f2] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => runCommand(cmdInput)}
                className="cursor-pointer rounded-[4px] border-0 bg-[var(--amarelo)] px-4 py-1.5 text-[15px] font-extrabold text-[#1a2420] hover:bg-[#f9e083]"
              >
                Rodar comando
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
