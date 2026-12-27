import type { ClusterVm, VmGpuInfo } from '../types/course';

export interface ClusterVmRuntimeState {
  cwd: string;
  files: Record<string, string>;
  appliedPatches: string[];
  gpus: VmGpuInfo[];
}

export interface CommandExecutionResult {
  output: string;
  nextState: ClusterVmRuntimeState;
  resolvedObjectives: string[];
  clearScreen?: boolean;
}

export function createInitialVmState(vm: ClusterVm): ClusterVmRuntimeState {
  return {
    cwd: '/home/ml',
    files: { ...vm.initialFiles },
    appliedPatches: [],
    gpus: vm.gpus.map((g) => ({ ...g, processes: [...g.processes] })),
  };
}

function normalizePath(cwd: string, target: string): string {
  if (!target || target === '~') return '/home/ml';
  const raw = target.startsWith('/') ? target : `${cwd === '/' ? '' : cwd}/${target}`;
  const parts = raw.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return '/' + stack.join('/');
}

function listDirectory(files: Record<string, string>, dirPath: string): string[] {
  const prefix = dirPath === '/' ? '/' : `${dirPath}/`;
  const entries = new Set<string>();
  for (const filePath of Object.keys(files)) {
    if (filePath.startsWith(prefix)) {
      const rest = filePath.slice(prefix.length);
      const firstSegment = rest.split('/')[0];
      if (rest.includes('/')) {
        entries.add(`${firstSegment}/`);
      } else {
        entries.add(firstSegment);
      }
    }
  }
  return Array.from(entries).sort();
}

function directoryExists(files: Record<string, string>, dirPath: string): boolean {
  if (dirPath === '/' || dirPath === '/home' || dirPath === '/home/ml') return true;
  const prefix = `${dirPath}/`;
  return Object.keys(files).some((f) => f.startsWith(prefix));
}

function formatNvidiaSmi(vm: ClusterVm, gpus: VmGpuInfo[]): string {
  const header = [
    '+---------------------------------------------------------------------------------------------------+',
    `| NVIDIA-SMI 565.57.01   Driver Version: 565.57.01   CUDA Version: 12.7   [${vm.hostname.padEnd(18, ' ')}] |`,
    '|---------------------------------------------+------------------------+----------------------------|',
    '| GPU  Name                      Temp  Util   |     Memory-Usage       | Active ML Processes        |',
    '|=============================================+========================+============================|',
  ];
  const rows = gpus.map((g) => {
    const namePad = g.name.padEnd(24, ' ').slice(0, 24);
    const tempPad = `${g.tempC}C`.padStart(4, ' ');
    const utilPad = `${g.utilizationPct}%`.padStart(4, ' ');
    const memStr = `${g.memoryUsedMiB}MiB / ${g.memoryTotalMiB}MiB`.padEnd(22, ' ');
    const procStr = (g.processes.join(', ') || 'idle').slice(0, 26).padEnd(26, ' ');
    return `|  ${g.index}   ${namePad} ${tempPad}  ${utilPad}   | ${memStr} | ${procStr} |`;
  });
  const footer = [
    '+---------------------------------------------+------------------------+----------------------------+',
  ];
  return [...header, ...rows, ...footer].join('\n');
}

function runSingleCommand(
  cmdStr: string,
  stdin: string | null,
  vm: ClusterVm,
  state: ClusterVmRuntimeState
): { output: string; nextState: ClusterVmRuntimeState; resolved: string[]; clearScreen?: boolean } {
  const tokens = cmdStr.trim().match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
  if (tokens.length === 0) {
    return { output: '', nextState: state, resolved: [] };
  }

  const cmd = tokens[0];
  const args = tokens.slice(1).map((t) => t.replace(/^["']|["']$/g, ''));
  const resolved: string[] = [];
  let nextState = state;

  switch (cmd) {
    case 'clear':
      return { output: '', nextState: state, resolved: [], clearScreen: true };

    case 'help':
      return {
        output: [
          `=== Terminal Linux/GPU — ${vm.hostname} (${vm.os}) ===`,
          'Comandos disponíveis:',
          '  ls [dir]              Lista arquivos e pastas (tente ls, ls /var/log, ls /etc)',
          '  cd <dir>              Muda o diretório atual',
          '  pwd                   Mostra diretório atual',
          '  cat <arquivo>         Lê conteúdo completo de um arquivo',
          '  head [-n N] [arq]     Mostra as primeiras N linhas (aceita pipe |)',
          '  tail [-n N] [arq]     Mostra as últimas N linhas (aceita pipe |)',
          '  grep <padrão> [arq]   Filtra linhas por texto (aceita pipe |)',
          '  wc [-l] [arq]         Conta linhas e palavras (aceita pipe |)',
          '  nvidia-smi            Inspeciona GPUs, VRAM e processos ativos',
          '  python3 <script>      Executa scripts de diagnóstico ou validação na VM',
          '  pytest                Roda a suíte de validação automatizada da VM',
          '  patches               Lista patches/correções disponíveis nesta máquina',
          '  patch <id>            Aplica uma correção de engenharia no arquivo-alvo',
          '  status                Mostra progresso dos objetivos desta VM',
          '  clear                 Limpa o terminal',
          'Dica: você pode encadear comandos com pipes! Ex: cat /var/log/... | grep ERROR',
        ].join('\n'),
        nextState: state,
        resolved,
      };

    case 'pwd':
      return { output: state.cwd, nextState: state, resolved };

    case 'whoami':
      return { output: `ml-engineer@${vm.hostname}`, nextState: state, resolved };

    case 'hostname':
      return { output: vm.hostname, nextState: state, resolved };

    case 'uname':
      return { output: `Linux ${vm.hostname} 6.8.0-49-generic x86_64 GNU/Linux (${vm.os})`, nextState: state, resolved };

    case 'ls': {
      const target = args[0] && !args[0].startsWith('-') ? args[0] : state.cwd;
      const dir = normalizePath(state.cwd, target);
      if (state.files[dir]) {
        return { output: dir, nextState: state, resolved };
      }
      const entries = listDirectory(state.files, dir);
      if (entries.length === 0 && !directoryExists(state.files, dir)) {
        return { output: `ls: não foi possível acessar '${target}': Arquivo ou diretório inexistente`, nextState: state, resolved };
      }
      return { output: entries.join('   ') || '(vazio)', nextState: state, resolved };
    }

    case 'cd': {
      const target = args[0] || '/home/ml';
      const dir = normalizePath(state.cwd, target);
      if (!directoryExists(state.files, dir)) {
        return { output: `bash: cd: ${target}: Diretório inexistente`, nextState: state, resolved };
      }
      return { output: '', nextState: { ...state, cwd: dir }, resolved };
    }

    case 'cat': {
      if (!args[0]) {
        return { output: stdin ?? 'uso: cat <arquivo>', nextState: state, resolved };
      }
      const fullPath = normalizePath(state.cwd, args[0]);
      const content = state.files[fullPath];
      if (content === undefined) {
        return { output: `cat: ${args[0]}: Arquivo inexistente`, nextState: state, resolved };
      }
      return { output: content, nextState: state, resolved };
    }

    case 'head': {
      let n = 10;
      let fileArg: string | undefined;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          n = parseInt(args[i + 1], 10) || 10;
          i++;
        } else if (args[i].startsWith('-n')) {
          n = parseInt(args[i].slice(2), 10) || 10;
        } else {
          fileArg = args[i];
        }
      }
      const source = fileArg
        ? state.files[normalizePath(state.cwd, fileArg)]
        : stdin;
      if (source === undefined || source === null) {
        return { output: `head: ${fileArg || ''}: Arquivo inexistente`, nextState: state, resolved };
      }
      return { output: source.split('\n').slice(0, n).join('\n'), nextState: state, resolved };
    }

    case 'tail': {
      let n = 10;
      let fileArg: string | undefined;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          n = parseInt(args[i + 1], 10) || 10;
          i++;
        } else if (args[i].startsWith('-n')) {
          n = parseInt(args[i].slice(2), 10) || 10;
        } else {
          fileArg = args[i];
        }
      }
      const source = fileArg
        ? state.files[normalizePath(state.cwd, fileArg)]
        : stdin;
      if (source === undefined || source === null) {
        return { output: `tail: ${fileArg || ''}: Arquivo inexistente`, nextState: state, resolved };
      }
      return { output: source.split('\n').slice(-n).join('\n'), nextState: state, resolved };
    }

    case 'grep': {
      const cleanArgs = args.filter((a) => !a.startsWith('-'));
      const pattern = cleanArgs[0];
      const fileArg = cleanArgs[1];
      if (!pattern) return { output: 'uso: grep <padrão> [arquivo]', nextState: state, resolved };
      const source = fileArg
        ? state.files[normalizePath(state.cwd, fileArg)]
        : stdin;
      if (source === undefined || source === null) {
        return { output: `grep: ${fileArg || ''}: Arquivo inexistente`, nextState: state, resolved };
      }
      const lower = pattern.toLowerCase();
      const matched = source
        .split('\n')
        .filter((line) => line.toLowerCase().includes(lower));
      return {
        output: matched.length > 0 ? matched.join('\n') : `(nenhuma linha contém "${pattern}")`,
        nextState: state,
        resolved,
      };
    }

    case 'wc': {
      const fileArg = args.find((a) => !a.startsWith('-'));
      const source = fileArg
        ? state.files[normalizePath(state.cwd, fileArg)]
        : stdin;
      if (source === undefined || source === null) {
        return { output: `wc: ${fileArg || ''}: Arquivo inexistente`, nextState: state, resolved };
      }
      const lines = source.split('\n').length;
      const words = source.trim() ? source.trim().split(/\s+/).length : 0;
      const chars = source.length;
      if (args.includes('-l')) return { output: `${lines}`, nextState: state, resolved };
      return { output: `${lines} linhas  ${words} palavras  ${chars} bytes`, nextState: state, resolved };
    }

    case 'nvidia-smi':
      return { output: formatNvidiaSmi(vm, state.gpus), nextState: state, resolved };

    case 'patches':
    case 'list-patches': {
      const list = Object.values(vm.patches).map((p) => {
        const applied = state.appliedPatches.includes(p.id);
        return `  [${applied ? 'APLICADO' : 'PENDENTE'}] ${p.id}\n     Alvo: ${p.targetFile}\n     Ação: ${p.description}`;
      });
      return {
        output: [
          'Patches de engenharia disponíveis nesta VM (aplique com `patch <id>`):',
          ...list,
        ].join('\n'),
        nextState: state,
        resolved,
      };
    }

    case 'patch':
    case 'fix-config': {
      const patchId = args[0];
      if (!patchId) {
        return {
          output: `uso: patch <id>\nPatches disponíveis: ${Object.keys(vm.patches).join(', ')}`,
          nextState: state,
          resolved,
        };
      }
      const patchDef = vm.patches[patchId];
      if (!patchDef) {
        return {
          output: `Erro: patch '${patchId}' não encontrado. Use 'patches' para listar os IDs válidos.`,
          nextState: state,
          resolved,
        };
      }
      const nextFiles = { ...state.files, [patchDef.targetFile]: patchDef.newContent };
      const nextPatches = state.appliedPatches.includes(patchId)
        ? state.appliedPatches
        : [...state.appliedPatches, patchId];
      const nextGpus = state.gpus.map((g, idx) =>
        idx === 0 && patchDef.updatedGpuMemUsedMiB !== undefined
          ? {
              ...g,
              memoryUsedMiB: patchDef.updatedGpuMemUsedMiB,
              utilizationPct: patchDef.updatedGpuUtilPct ?? g.utilizationPct,
            }
          : g
      );
      nextState = {
        ...state,
        files: nextFiles,
        appliedPatches: nextPatches,
        gpus: nextGpus,
      };
      resolved.push(patchDef.resolvesObjectiveId);
      return {
        output: `✓ Patch '${patchId}' aplicado em ${patchDef.targetFile}\n${patchDef.effectLog}`,
        nextState,
        resolved,
      };
    }

    case 'python3':
    case 'python':
    case 'pytest':
    case 'validate': {
      const scriptKey =
        cmd === 'pytest' || cmd === 'validate'
          ? 'pytest'
          : normalizePath(state.cwd, args[0] || '');
      const matchedEntry =
        vm.scripts[scriptKey] ||
        vm.scripts[args[0] || ''] ||
        (cmd === 'pytest' || cmd === 'validate' ? Object.values(vm.scripts)[0] : undefined);

      if (!matchedEntry) {
        return {
          output: `Erro: script '${args[0] || cmd}' não encontrado. Tente: ${Object.keys(vm.scripts).join(', ')}`,
          nextState: state,
          resolved,
        };
      }

      const requiredPatches = matchedEntry.requiresPatchId
        ? [matchedEntry.requiresPatchId]
        : Object.keys(vm.patches);
      const allRequiredApplied = requiredPatches.every((pid) => state.appliedPatches.includes(pid));

      if (allRequiredApplied) {
        if (matchedEntry.resolvesObjectiveId) {
          resolved.push(matchedEntry.resolvesObjectiveId);
        }
        return { output: matchedEntry.afterFix, nextState: state, resolved };
      }

      return { output: matchedEntry.beforeFix, nextState: state, resolved };
    }

    case 'status': {
      const patchSummary = Object.keys(vm.patches)
        .map((id) => `  - ${id}: ${state.appliedPatches.includes(id) ? 'APLICADO' : 'pendente'}`)
        .join('\n');
      return {
        output: [
          `Host: ${vm.hostname} (${vm.ip}) — ${vm.role}`,
          `Patches:`,
          patchSummary,
        ].join('\n'),
        nextState: state,
        resolved,
      };
    }

    default:
      return {
        output: `bash: ${cmd}: comando não encontrado. Digite 'help' para ver os comandos da VM.`,
        nextState: state,
        resolved,
      };
  }
}

export function executeVmCommand(
  rawLine: string,
  vm: ClusterVm,
  state: ClusterVmRuntimeState
): CommandExecutionResult {
  const trimmed = rawLine.trim();
  if (!trimmed) {
    return { output: '', nextState: state, resolvedObjectives: [] };
  }

  const segments = trimmed.split('|').map((s) => s.trim()).filter(Boolean);
  let currentState = state;
  let currentOutput: string | null = null;
  const resolvedSet = new Set<string>();
  let clearScreen = false;

  for (const seg of segments) {
    const res = runSingleCommand(seg, currentOutput, vm, currentState);
    currentState = res.nextState;
    currentOutput = res.output;
    if (res.clearScreen) clearScreen = true;
    res.resolved.forEach((id) => resolvedSet.add(id));
  }

  // Check diagnostic inspectTriggers across full command line
  const lowerCmd = trimmed.toLowerCase();
  const triggerFeedbacks: string[] = [];
  for (const trigger of vm.inspectTriggers) {
    if (lowerCmd.includes(trigger.pattern.toLowerCase())) {
      resolvedSet.add(trigger.resolvesObjectiveId);
      triggerFeedbacks.push(`[DIAGNÓSTICO REGISTRADO] ${trigger.feedback}`);
    }
  }

  const finalOutput =
    triggerFeedbacks.length > 0
      ? `${currentOutput || ''}\n\n${triggerFeedbacks.join('\n')}`.trim()
      : currentOutput || '';

  return {
    output: finalOutput,
    nextState: currentState,
    resolvedObjectives: Array.from(resolvedSet),
    clearScreen,
  };
}
