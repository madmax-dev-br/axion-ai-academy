/// <reference lib="webworker" />

export interface WorkerRequest {
  id: string;
  type: 'init' | 'run' | 'validate';
  code?: string;
  testCode?: string;
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  detail: string;
}

export interface WorkerResponse {
  id: string;
  type: 'status' | 'ready' | 'result' | 'error';
  message?: string;
  stdout?: string;
  stderr?: string;
  durationMs?: number;
  tests?: TestCaseResult[];
  allPassed?: boolean;
}

interface PyodideInstance {
  loadPackage: (pkg: string | string[]) => Promise<void>;
  loadPackagesFromImports: (code: string) => Promise<void>;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, val: unknown) => void;
    get: (key: string) => unknown;
  };
}

let pyodide: PyodideInstance | null = null;
let initPromise: Promise<PyodideInstance> | null = null;

async function bootPyodide(reqId: string): Promise<PyodideInstance> {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    self.postMessage({
      id: reqId,
      type: 'status',
      message: 'Baixando kernel Python 3.12 WebAssembly (Pyodide)...',
    } satisfies WorkerResponse);

    const pyodideUrl = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.mjs';
    const mod = await import(/* @vite-ignore */ pyodideUrl);

    self.postMessage({
      id: reqId,
      type: 'status',
      message: 'Inicializando ambiente Python e carregando NumPy...',
    } satisfies WorkerResponse);

    const instance: PyodideInstance = await mod.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/',
    });

    await instance.loadPackage(['numpy']);
    pyodide = instance;
    return instance;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

const HARNESS_RUN = `
import io, os, sys, json, traceback

os.environ.setdefault("MPLBACKEND", "Agg")

def _axion_exec(user_code, test_code=None):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = stdout_buf, stderr_buf
    ns = {"__name__": "__main__"}
    tests_out = []
    all_passed = False
    try:
        exec(compile(user_code, "<codigo_aluno.py>", "exec"), ns)
        if test_code:
            exec(compile(test_code, "<axion_tests.py>", "exec"), ns)
            validation_tests = ns.get("VALIDATION_TESTS", [])
            if not validation_tests:
                tests_out.append({
                    "name": "Carregamento da suíte",
                    "passed": False,
                    "detail": "Nenhum teste encontrado em VALIDATION_TESTS."
                })
            else:
                for test_name, test_fn in validation_tests:
                    try:
                        test_fn()
                        tests_out.append({
                            "name": str(test_name),
                            "passed": True,
                            "detail": "OK — validado matematicamente na VM."
                        })
                    except AssertionError as ae:
                        tests_out.append({
                            "name": str(test_name),
                            "passed": False,
                            "detail": str(ae) or "Asserção falhou."
                        })
                    except Exception as ex:
                        tests_out.append({
                            "name": str(test_name),
                            "passed": False,
                            "detail": f"{type(ex).__name__}: {ex}"
                        })
                all_passed = len(tests_out) > 0 and all(t["passed"] for t in tests_out)
    except Exception:
        traceback.print_exc(file=stderr_buf)
        if test_code:
            tests_out.append({
                "name": "Execução do código do aluno",
                "passed": False,
                "detail": "Erro de sintaxe ou runtime antes dos testes. Veja o stderr."
            })
            all_passed = False
    finally:
        sys.stdout, sys.stderr = old_out, old_err

    return json.dumps({
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "tests": tests_out,
        "allPassed": all_passed
    })
`;

let harnessInstalled = false;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, type, code, testCode } = event.data;

  try {
    const py = await bootPyodide(id);
    if (!harnessInstalled) {
      await py.runPythonAsync(HARNESS_RUN);
      harnessInstalled = true;
    }

    if (type === 'init') {
      self.postMessage({
        id,
        type: 'ready',
        message: 'Python 3.12 (Pyodide) pronto!',
      } satisfies WorkerResponse);
      return;
    }

    const combinedCode = type === 'validate' ? `${code ?? ''}\n${testCode ?? ''}` : (code ?? '');
    if (combinedCode.trim()) {
      self.postMessage({
        id,
        type: 'status',
        message: 'Verificando e carregando pacotes Python necessários (NumPy, pandas, scikit-learn, matplotlib)...',
      } satisfies WorkerResponse);
      try {
        await py.loadPackagesFromImports(combinedCode);
      } catch {
        // Deixa o interpretador Python reportar ModuleNotFoundError caso o módulo não exista no Pyodide
      }
    }

    self.postMessage({
      id,
      type: 'status',
      message: 'Executando código Python...',
    } satisfies WorkerResponse);

    const t0 = performance.now();
    py.globals.set('_axion_user_code', code ?? '');
    py.globals.set('_axion_test_code', type === 'validate' ? (testCode ?? '') : null);
    const rawJson = (await py.runPythonAsync(
      '_axion_exec(_axion_user_code, _axion_test_code)'
    )) as string;
    const durationMs = Math.round(performance.now() - t0);
    const parsed = JSON.parse(rawJson) as {
      stdout: string;
      stderr: string;
      tests: TestCaseResult[];
      allPassed: boolean;
    };

    self.postMessage({
      id,
      type: 'result',
      stdout: parsed.stdout,
      stderr: parsed.stderr,
      tests: parsed.tests,
      allPassed: parsed.allPassed,
      durationMs,
    } satisfies WorkerResponse);
  } catch (err) {
    self.postMessage({
      id,
      type: 'error',
      message: err instanceof Error ? err.message : String(err),
    } satisfies WorkerResponse);
  }
};
