import { useState, useCallback, useEffect } from 'react';
import type { TestCaseResult, WorkerRequest, WorkerResponse } from './pyodideWorker';

export type VmStatus = 'idle' | 'booting' | 'ready' | 'running' | 'error';

export interface RunResult {
  stdout: string;
  stderr: string;
  durationMs: number;
  tests?: TestCaseResult[];
  allPassed?: boolean;
}

interface PendingRequest {
  resolve: (res: RunResult) => void;
  reject: (err: Error) => void;
  timer: number;
}

interface VmSnapshot {
  status: VmStatus;
  statusMessage: string;
  isBooted: boolean;
}

// Shared singleton Pyodide worker so aulas and Python labs reuse the warm runtime
let sharedWorker: Worker | null = null;
const pendingMap = new Map<string, PendingRequest>();
let snapshot: VmSnapshot = {
  status: 'idle',
  statusMessage: 'O Python carrega quando você rodar o código.',
  isBooted: false,
};
const listeners = new Set<(snap: VmSnapshot) => void>();

function notify(next: VmSnapshot) {
  snapshot = next;
  listeners.forEach((fn) => fn(snapshot));
}

function rejectAllPending(message: string) {
  const err = new Error(message);
  pendingMap.forEach(({ timer, reject }) => {
    window.clearTimeout(timer);
    reject(err);
  });
  pendingMap.clear();
}

function createSharedWorker(): Worker {
  const worker = new Worker(new URL('./pyodideWorker.ts', import.meta.url), {
    type: 'module',
  });

  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    if (sharedWorker !== worker) return;
    const msg = event.data;
    if (msg.type === 'status') {
      const nextStatus: VmStatus = snapshot.isBooted ? 'running' : 'booting';
      notify({
        status: nextStatus,
        statusMessage: msg.message || 'Preparando ambiente Python...',
        isBooted: snapshot.isBooted,
      });
      return;
    }
    if (msg.type === 'ready') {
      notify({
        status: 'ready',
        statusMessage: msg.message || 'Python 3.12 pronto no navegador.',
        isBooted: true,
      });
      const pending = pendingMap.get(msg.id);
      if (pending) {
        window.clearTimeout(pending.timer);
        pendingMap.delete(msg.id);
        pending.resolve({ stdout: '', stderr: '', durationMs: 0 });
      }
      return;
    }
    if (msg.type === 'result') {
      notify({
        status: 'ready',
        statusMessage: 'Python 3.12 pronto no navegador.',
        isBooted: true,
      });
      const pending = pendingMap.get(msg.id);
      if (pending) {
        window.clearTimeout(pending.timer);
        pendingMap.delete(msg.id);
        pending.resolve({
          stdout: msg.stdout || '',
          stderr: msg.stderr || '',
          durationMs: msg.durationMs || 0,
          tests: msg.tests,
          allPassed: msg.allPassed,
        });
      }
      return;
    }
    if (msg.type === 'error') {
      const errMsg = msg.message || 'Não foi possível rodar o código em Python.';
      const bootFailed = Boolean(msg.bootFailed);
      if (bootFailed) {
        worker.terminate();
        sharedWorker = null;
      }
      notify({
        status: 'error',
        statusMessage: errMsg,
        isBooted: bootFailed ? false : snapshot.isBooted,
      });
      const pending = pendingMap.get(msg.id);
      if (pending) {
        window.clearTimeout(pending.timer);
        pendingMap.delete(msg.id);
        pending.reject(new Error(errMsg));
      }
      if (bootFailed && pendingMap.size > 0) {
        rejectAllPending(errMsg);
      }
    }
  };

  worker.onerror = (err) => {
    if (sharedWorker !== worker) return;
    const errMsg =
      err.message ||
      'Erro ao carregar o Python no navegador. Verifique a conexão e tente de novo.';
    worker.terminate();
    sharedWorker = null;
    notify({
      status: 'error',
      statusMessage: errMsg,
      isBooted: false,
    });
    rejectAllPending(errMsg);
  };

  worker.onmessageerror = () => {
    if (sharedWorker !== worker) return;
    const errMsg = 'Não foi possível ler a saída do Python. Tente rodar o código de novo.';
    worker.terminate();
    sharedWorker = null;
    notify({
      status: 'error',
      statusMessage: errMsg,
      isBooted: false,
    });
    rejectAllPending(errMsg);
  };

  sharedWorker = worker;
  return worker;
}

function ensureWorker(): Worker {
  if (sharedWorker) return sharedWorker;
  return createSharedWorker();
}

function sendSharedRequest(
  payload: Omit<WorkerRequest, 'id'>,
  timeoutMs = 90000
): Promise<RunResult> {
  let worker: Worker;
  try {
    worker = ensureWorker();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    notify({ status: 'error', statusMessage: msg, isBooted: false });
    return Promise.reject(new Error(msg));
  }

  const id = `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const nextStatus: VmStatus =
    payload.type === 'init'
      ? 'booting'
      : snapshot.isBooted
      ? 'running'
      : 'booting';
  notify({
    status: nextStatus,
    statusMessage:
      nextStatus === 'running'
        ? 'Rodando código Python...'
        : 'Carregando o Python no navegador...',
    isBooted: snapshot.isBooted,
  });

  return new Promise<RunResult>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      pendingMap.delete(id);
      if (sharedWorker === worker) {
        worker.terminate();
        sharedWorker = null;
      }
      const timeoutMsg =
        'O código demorou tempo demais (pode ser um laço infinito ou lentidão na rede). O ambiente foi reiniciado.';
      notify({ status: 'error', statusMessage: timeoutMsg, isBooted: false });
      rejectAllPending(timeoutMsg);
      reject(new Error(timeoutMsg));
    }, timeoutMs);

    pendingMap.set(id, { resolve, reject, timer });
    try {
      worker.postMessage({ ...payload, id } satisfies WorkerRequest);
    } catch (err) {
      window.clearTimeout(timer);
      pendingMap.delete(id);
      const msg = err instanceof Error ? err.message : String(err);
      notify({ status: 'error', statusMessage: msg, isBooted: snapshot.isBooted });
      reject(new Error(msg));
    }
  });
}

function restartSharedVm() {
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
  rejectAllPending('Ambiente Python reiniciado.');
  notify({
    status: 'idle',
    statusMessage: 'Ambiente reiniciado. O Python carrega quando você rodar o código.',
    isBooted: false,
  });
}

export function usePyodideVm() {
  const [snap, setSnap] = useState<VmSnapshot>(snapshot);

  useEffect(() => {
    listeners.add(setSnap);
    setSnap(snapshot);
    return () => {
      listeners.delete(setSnap);
    };
  }, []);

  const boot = useCallback(async () => {
    if (snapshot.status === 'ready' && snapshot.isBooted) return;
    await sendSharedRequest({ type: 'init' }, 90000);
  }, []);

  const runCode = useCallback(async (code: string) => {
    return sendSharedRequest({ type: 'run', code }, 90000);
  }, []);

  const validateLab = useCallback(async (code: string, testCode: string) => {
    return sendSharedRequest({ type: 'validate', code, testCode }, 90000);
  }, []);

  const restartVm = useCallback(() => {
    restartSharedVm();
  }, []);

  return {
    status: snap.status,
    statusMessage: snap.statusMessage,
    isBooted: snap.isBooted,
    boot,
    runCode,
    validateLab,
    restartVm,
  };
}
