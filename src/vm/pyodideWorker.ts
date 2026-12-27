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
  bootFailed?: boolean;
  stdout?: string;
  stderr?: string;
  durationMs?: number;
  tests?: TestCaseResult[];
  allPassed?: boolean;
}

interface LockfilePackageInfo {
  name?: string;
  depends?: string[];
  imports?: string[];
}

interface PyodideInternalApi {
  _import_name_to_package_name?: Map<string, string> | Record<string, string>;
  lockfile_packages?: Record<string, LockfilePackageInfo>;
  repodata_packages?: Record<string, LockfilePackageInfo>;
}

interface LoadPackageOptions {
  messageCallback?: (message: string) => void;
  errorCallback?: (message: string) => void;
  checkIntegrity?: boolean;
}

interface PyodideInstance {
  loadPackage: (
    pkg: string | string[],
    options?: LoadPackageOptions
  ) => Promise<unknown>;
  loadPackagesFromImports: (
    code: string,
    options?: LoadPackageOptions
  ) => Promise<unknown>;
  runPythonAsync: (code: string) => Promise<unknown>;
  loadedPackages?: Record<string, string>;
  _api?: PyodideInternalApi;
  globals: {
    set: (key: string, val: unknown) => void;
    get: (key: string) => unknown;
  };
}

interface PyodideModule {
  loadPyodide: (config: { indexURL: string }) => Promise<PyodideInstance>;
}

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
const PYODIDE_MJS_URL = `${PYODIDE_INDEX_URL}pyodide.mjs`;

const FALLBACK_IMPORT_TO_PACKAGE: Record<string, string> = {
  numpy: 'numpy',
  pandas: 'pandas',
  sklearn: 'scikit-learn',
  matplotlib: 'matplotlib',
  scipy: 'scipy',
  PIL: 'pillow',
  sympy: 'sympy',
  networkx: 'networkx',
  statsmodels: 'statsmodels',
  joblib: 'joblib',
  dateutil: 'python-dateutil',
  pytz: 'pytz',
};

class PackageDownloadError extends Error {
  readonly bootFailed: boolean;

  constructor(message: string, bootFailed = false) {
    super(message);
    this.name = 'PackageDownloadError';
    this.bootFailed = bootFailed;
  }
}

let pyodide: PyodideInstance | null = null;
let initPromise: Promise<PyodideInstance> | null = null;
let harnessInstalled = false;
let pyodideModule: PyodideModule | null = null;
let mjsImportRetryCount = 0;

function resetBootState() {
  pyodide = null;
  initPromise = null;
  harnessInstalled = false;
}

function normalizePkgName(name: string): string {
  return name.trim().toLowerCase().replace(/[-_.]+/g, '-');
}

function isPackageLoaded(instance: PyodideInstance, pkgName: string): boolean {
  const loaded = instance.loadedPackages;
  if (!loaded || typeof loaded !== 'object') return false;
  if (
    Object.prototype.hasOwnProperty.call(loaded, pkgName) &&
    Boolean(loaded[pkgName])
  ) {
    return true;
  }
  const target = normalizePkgName(pkgName);
  for (const [key, val] of Object.entries(loaded)) {
    if (Boolean(val) && normalizePkgName(key) === target) {
      return true;
    }
  }
  return false;
}

function getLockfilePackages(
  instance: PyodideInstance
): Record<string, LockfilePackageInfo> | null {
  const raw = instance._api?.lockfile_packages ?? instance._api?.repodata_packages;
  if (raw && typeof raw === 'object') {
    return raw;
  }
  return null;
}

function expandRequiredPackages(
  instance: PyodideInstance,
  rootPackages: string[]
): string[] {
  const lockfile = getLockfilePackages(instance);
  if (!lockfile) {
    return Array.from(new Set(rootPackages));
  }

  const byNorm = new Map<string, { key: string; info: LockfilePackageInfo }>();
  for (const [key, info] of Object.entries(lockfile)) {
    byNorm.set(normalizePkgName(key), { key, info });
    if (info?.name) {
      byNorm.set(normalizePkgName(info.name), { key, info });
    }
  }

  const visited = new Set<string>();
  const result: string[] = [];
  const queue = [...rootPackages];

  while (queue.length > 0) {
    const pkg = queue.shift()!;
    const norm = normalizePkgName(pkg);
    if (visited.has(norm)) continue;
    visited.add(norm);

    const entry = byNorm.get(norm);
    result.push(entry?.key ?? pkg);

    const deps = entry?.info?.depends;
    if (Array.isArray(deps)) {
      for (const dep of deps) {
        if (typeof dep !== 'string') continue;
        const depNorm = normalizePkgName(dep);
        if (!visited.has(depNorm) && byNorm.has(depNorm)) {
          queue.push(dep);
        }
      }
    }
  }

  return result;
}

function resolveImportToPackage(
  instance: PyodideInstance,
  importName: string,
  lockfile: Record<string, LockfilePackageInfo> | null
): string | null {
  const importMap = instance._api?._import_name_to_package_name;
  if (importMap) {
    if (typeof (importMap as Map<string, string>).get === 'function') {
      const hit = (importMap as Map<string, string>).get(importName);
      return typeof hit === 'string' ? hit : null;
    }
    if (typeof importMap === 'object') {
      const hit = (importMap as Record<string, unknown>)[importName];
      return typeof hit === 'string' ? hit : null;
    }
  }

  if (lockfile) {
    for (const [pkgKey, info] of Object.entries(lockfile)) {
      if (Array.isArray(info?.imports) && info.imports.includes(importName)) {
        return info.name || pkgKey;
      }
    }
    return null;
  }

  return FALLBACK_IMPORT_TO_PACKAGE[importName] ?? null;
}

function formatPackageDownloadError(
  failedPackages: string[],
  parentPackages?: string[]
): string {
  const uniqueFailed = Array.from(new Set(failedPackages)).filter(Boolean);
  if (uniqueFailed.length === 0) {
    return 'Não foi possível baixar os pacotes Python necessários. Verifique a conexão e tente de novo.';
  }
  const list = uniqueFailed.join(', ');
  if (parentPackages && parentPackages.length > 0) {
    const uniqueParents = Array.from(new Set(parentPackages)).filter(Boolean);
    const depWord = uniqueFailed.length === 1 ? 'a dependência' : 'as dependências';
    const reqWord = uniqueFailed.length === 1 ? 'necessária' : 'necessárias';
    return `Não foi possível baixar ${depWord} Python ${list} (${reqWord} para ${uniqueParents.join(', ')}). Verifique a conexão e tente de novo.`;
  }
  if (uniqueFailed.length === 1) {
    return `Não foi possível baixar o pacote Python ${list}. Verifique a conexão e tente de novo.`;
  }
  return `Não foi possível baixar os pacotes Python ${list}. Verifique a conexão e tente de novo.`;
}

async function importPyodideModule(): Promise<PyodideModule> {
  if (pyodideModule) return pyodideModule;
  const url =
    mjsImportRetryCount === 0
      ? PYODIDE_MJS_URL
      : `${PYODIDE_MJS_URL}?retry=${mjsImportRetryCount}`;
  try {
    const mod = (await import(/* @vite-ignore */ url)) as PyodideModule;
    pyodideModule = mod;
    return mod;
  } catch {
    mjsImportRetryCount += 1;
    throw new PackageDownloadError(
      'Não foi possível baixar o ambiente Python (Pyodide). Verifique a conexão e tente de novo.',
      true
    );
  }
}

async function bootPyodide(reqId: string): Promise<PyodideInstance> {
  if (pyodide && harnessInstalled) return pyodide;
  if (initPromise) return initPromise;

  const currentBoot = (async () => {
    self.postMessage({
      id: reqId,
      type: 'status',
      message: 'Baixando kernel Python 3.12 WebAssembly (Pyodide)...',
    } satisfies WorkerResponse);

    const mod = await importPyodideModule();

    self.postMessage({
      id: reqId,
      type: 'status',
      message: 'Inicializando ambiente Python e carregando NumPy...',
    } satisfies WorkerResponse);

    let instance: PyodideInstance;
    try {
      instance = await mod.loadPyodide({
        indexURL: PYODIDE_INDEX_URL,
      });
    } catch {
      throw new PackageDownloadError(
        'Não foi possível baixar o ambiente Python (Pyodide). Verifique a conexão e tente de novo.',
        true
      );
    }

    // Pyodide 0.27.5 logs download failures via errorCallback without rejecting loadPackage.
    const loadErrors: string[] = [];
    let thrownErr: unknown = null;
    try {
      await instance.loadPackage(['numpy'], {
        errorCallback: (msg) => {
          loadErrors.push(String(msg));
        },
      });
    } catch (err) {
      thrownErr = err;
    }

    const requiredBootPkgs = expandRequiredPackages(instance, ['numpy']);
    const missingBootPkgs = requiredBootPkgs.filter(
      (pkg) => !isPackageLoaded(instance, pkg)
    );
    if (thrownErr || loadErrors.length > 0 || missingBootPkgs.length > 0) {
      const failedNames =
        missingBootPkgs.length > 0 ? missingBootPkgs : ['numpy'];
      throw new PackageDownloadError(
        formatPackageDownloadError(failedNames),
        true
      );
    }

    try {
      await instance.runPythonAsync(HARNESS_RUN);
    } catch {
      throw new PackageDownloadError(
        'Não foi possível inicializar o ambiente Python (Pyodide). Verifique a conexão e tente de novo.',
        true
      );
    }

    harnessInstalled = true;
    pyodide = instance;
    return instance;
  })();

  initPromise = currentBoot;

  try {
    return await currentBoot;
  } catch (err) {
    if (initPromise === currentBoot) {
      resetBootState();
    }
    if (err instanceof PackageDownloadError) {
      throw err;
    }
    throw new PackageDownloadError(
      'Não foi possível baixar ou inicializar o ambiente Python (Pyodide). Verifique a conexão e tente de novo.',
      true
    );
  }
}

const HARNESS_RUN = `
import io, os, sys, json, traceback

os.environ.setdefault("MPLBACKEND", "Agg")

def _axion_find_imports(code):
    try:
        from pyodide.code import find_imports
        return json.dumps(list(find_imports(code)))
    except Exception:
        return "[]"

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

async function findSnippetImports(
  py: PyodideInstance,
  snippet: string
): Promise<string[]> {
  if (!snippet.trim()) return [];
  py.globals.set('_axion_imports_code', snippet);
  try {
    const raw = (await py.runPythonAsync(
      '_axion_find_imports(_axion_imports_code)'
    )) as string;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is string => typeof item === 'string' && item.trim().length > 0
    );
  } catch {
    return [];
  } finally {
    py.globals.set('_axion_imports_code', '');
  }
}

async function ensureImportsLoaded(
  py: PyodideInstance,
  reqId: string,
  codeSnippets: string[]
): Promise<void> {
  const lockfile = getLockfilePackages(py);
  const knownFromLockfile = Boolean(py._api?._import_name_to_package_name || lockfile);
  const rootPackagesSet = new Set<string>();
  const snippetEntries: Array<{ snippet: string; rootPackages: string[] }> = [];
  let totalImports = 0;

  for (const snippet of codeSnippets) {
    if (!snippet.trim()) continue;
    const imports = await findSnippetImports(py, snippet);
    totalImports += imports.length;
    const snippetRoots = new Set<string>();
    for (const imp of imports) {
      const resolved = resolveImportToPackage(py, imp, lockfile);
      if (resolved) {
        rootPackagesSet.add(resolved);
        snippetRoots.add(resolved);
      }
    }
    snippetEntries.push({
      snippet,
      rootPackages: Array.from(snippetRoots),
    });
  }

  if (snippetEntries.length === 0 || totalImports === 0) return;

  const rootPackages = Array.from(rootPackagesSet);
  const allRequired = expandRequiredPackages(py, rootPackages);
  const missingRootsBefore = rootPackages.filter((pkg) => !isPackageLoaded(py, pkg));
  const missingAllBefore = allRequired.filter((pkg) => !isPackageLoaded(py, pkg));

  // Modules absent from Pyodide's lockfile (stdlib or unknown packages) proceed directly
  // to Python so unknown modules raise normal ModuleNotFoundError.
  if (knownFromLockfile && missingAllBefore.length === 0) {
    return;
  }

  const labelTargets =
    missingRootsBefore.length > 0 ? missingRootsBefore : missingAllBefore;
  self.postMessage({
    id: reqId,
    type: 'status',
    message:
      labelTargets.length > 0
        ? `Baixando pacotes Python necessários (${labelTargets.join(', ')})...`
        : 'Verificando e carregando pacotes Python necessários...',
  } satisfies WorkerResponse);

  const loadErrors: string[] = [];
  let thrownErr: unknown = null;
  const loadOptions: LoadPackageOptions = {
    errorCallback: (msg) => {
      loadErrors.push(String(msg));
    },
  };

  try {
    if (missingRootsBefore.length > 0 || !knownFromLockfile) {
      for (const entry of snippetEntries) {
        const entryNeedsLoad =
          !knownFromLockfile ||
          entry.rootPackages.some((pkg) => !isPackageLoaded(py, pkg));
        if (!entryNeedsLoad) continue;
        await py.loadPackagesFromImports(entry.snippet, loadOptions);
        if (loadErrors.length > 0) break;
      }
    }

    // Retry missing transitive dependencies if a parent package was loaded on an earlier attempt.
    if (loadErrors.length === 0) {
      const remainingMissing = allRequired.filter((pkg) => !isPackageLoaded(py, pkg));
      if (remainingMissing.length > 0) {
        await py.loadPackage(remainingMissing, loadOptions);
      }
    }
  } catch (err) {
    thrownErr = err;
  }

  const missingRootsAfter = rootPackages.filter((pkg) => !isPackageLoaded(py, pkg));
  const missingAllAfter = allRequired.filter((pkg) => !isPackageLoaded(py, pkg));

  if (thrownErr || loadErrors.length > 0 || missingAllAfter.length > 0) {
    if (missingRootsAfter.length > 0) {
      throw new PackageDownloadError(
        formatPackageDownloadError(missingRootsAfter),
        false
      );
    }
    if (missingAllAfter.length > 0) {
      throw new PackageDownloadError(
        formatPackageDownloadError(missingAllAfter, rootPackages),
        false
      );
    }
    const fallbackTargets =
      missingRootsBefore.length > 0 ? missingRootsBefore : rootPackages;
    throw new PackageDownloadError(
      formatPackageDownloadError(fallbackTargets),
      false
    );
  }
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, type, code, testCode } = event.data;

  try {
    const py = await bootPyodide(id);

    if (type === 'init') {
      self.postMessage({
        id,
        type: 'ready',
        message: 'Python 3.12 (Pyodide) pronto!',
      } satisfies WorkerResponse);
      return;
    }

    const codeSnippets =
      type === 'validate' ? [code ?? '', testCode ?? ''] : [code ?? ''];
    await ensureImportsLoaded(py, id, codeSnippets);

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
    const bootFailed = err instanceof PackageDownloadError ? err.bootFailed : false;
    self.postMessage({
      id,
      type: 'error',
      bootFailed,
      message: err instanceof Error ? err.message : String(err),
    } satisfies WorkerResponse);
  }
};
