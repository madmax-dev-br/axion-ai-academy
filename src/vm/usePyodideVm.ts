import { useState, useRef, useCallback, useEffect } from 'react';
import type { TestCaseResult, WorkerRequest, WorkerResponse } from './pyodideWorker';

export type VmStatus = 'idle' | 'booting' | 'ready' | 'running' | 'error';

export interface RunResult {
  stdout: string;
  stderr: string;
  durationMs: number;
  tests?: TestCaseResult[];
  allPassed?: boolean;
}

export function usePyodideVm() {
  const [status, setStatus] = useState<VmStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('VM em espera (clique para ligar ou executar)');
  const workerRef = useRef<Worker | null>(null);
  const pendingRef = useRef<
    Map<
      string,
      {
        resolve: (res: RunResult) => void;
        reject: (err: Error) => void;
        timer: number;
      }
    >
  >(new Map());

  const createWorker = useCallback(() => {
    const worker = new Worker(new URL('./pyodideWorker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'status') {
        setStatus('booting');
        setStatusMessage(msg.message || 'Inicializando VM...');
        return;
      }
      if (msg.type === 'ready') {
        setStatus('ready');
        setStatusMessage(msg.message || 'VM Python 3.12 + NumPy online');
        const pending = pendingRef.current.get(msg.id);
        if (pending) {
          window.clearTimeout(pending.timer);
          pendingRef.current.delete(msg.id);
          pending.resolve({ stdout: '', stderr: '', durationMs: 0 });
        }
        return;
      }
      if (msg.type === 'result') {
        setStatus('ready');
        setStatusMessage('VM Python 3.12 + NumPy online');
        const pending = pendingRef.current.get(msg.id);
        if (pending) {
          window.clearTimeout(pending.timer);
          pendingRef.current.delete(msg.id);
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
        setStatus('error');
        setStatusMessage(msg.message || 'Falha ao inicializar VM Pyodide.');
        const pending = pendingRef.current.get(msg.id);
        if (pending) {
          window.clearTimeout(pending.timer);
          pendingRef.current.delete(msg.id);
          pending.reject(new Error(msg.message || 'Erro na VM Python'));
        }
      }
    };

    worker.onerror = (err) => {
      setStatus('error');
      setStatusMessage(err.message || 'Erro inesperado no Web Worker da VM.');
    };

    workerRef.current = worker;
    return worker;
  }, []);

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    return createWorker();
  }, [createWorker]);

  const sendRequest = useCallback(
    (payload: Omit<WorkerRequest, 'id'>, timeoutMs = 45000): Promise<RunResult> => {
      const worker = ensureWorker();
      const id = `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (payload.type === 'init') {
        setStatus('booting');
      } else {
        setStatus((prev) => (prev === 'ready' ? 'running' : 'booting'));
      }

      return new Promise<RunResult>((resolve, reject) => {
        const timer = window.setTimeout(() => {
          pendingRef.current.delete(id);
          // Kill runaway worker (e.g., infinite loop) and let user restart cleanly
          worker.terminate();
          workerRef.current = null;
          setStatus('error');
          setStatusMessage('Tempo limite excedido (possível loop infinito). VM reiniciada.');
          reject(new Error('Tempo limite excedido na VM (timeout). Verifique loops infinitos no seu código.'));
        }, timeoutMs);

        pendingRef.current.set(id, { resolve, reject, timer });
        worker.postMessage({ ...payload, id } satisfies WorkerRequest);
      });
    },
    [ensureWorker]
  );

  const boot = useCallback(async () => {
    if (status === 'ready') return;
    await sendRequest({ type: 'init' }, 60000);
  }, [sendRequest, status]);

  const runCode = useCallback(
    async (code: string) => {
      return sendRequest({ type: 'run', code }, 30000);
    },
    [sendRequest]
  );

  const validateLab = useCallback(
    async (code: string, testCode: string) => {
      return sendRequest({ type: 'validate', code, testCode }, 35000);
    },
    [sendRequest]
  );

  const restartVm = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    pendingRef.current.forEach(({ timer, reject }) => {
      window.clearTimeout(timer);
      reject(new Error('VM reiniciada pelo usuário.'));
    });
    pendingRef.current.clear();
    setStatus('idle');
    setStatusMessage('VM reiniciada. Pronta para boot.');
  }, []);

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      pendingRef.current.forEach(({ timer }) => window.clearTimeout(timer));
      pendingRef.current.clear();
    };
  }, []);

  return {
    status,
    statusMessage,
    boot,
    runCode,
    validateLab,
    restartVm,
  };
}
