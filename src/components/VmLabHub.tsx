import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Code2, Server, Container, Copy, Check, Loader2 } from 'lucide-react';
import type { ClusterVm, PythonLab } from '../types/course';
import type { VmSubTab } from '../hooks/useHashRoute';

const PythonVmLab = lazy(() =>
  import('./PythonVmLab').then((m) => ({ default: m.PythonVmLab }))
);
const ClusterVmLab = lazy(() =>
  import('./ClusterVmLab').then((m) => ({ default: m.ClusterVmLab }))
);

interface VmLabHubProps {
  pythonLabs: PythonLab[] | null;
  clusterVms: ClusterVm[] | null;
  loadingPythonLabs?: boolean;
  loadingClusterVms?: boolean;
  totalPythonLabsHint: number;
  totalClusterVmsHint: number;
  initialSubTab?: VmSubTab;
  initialPythonLabId?: string;
  initialClusterVmId?: string;
  passedPythonLabs: string[];
  savedCodeDrafts?: Record<string, string>;
  completedVmObjectives: Record<string, string[]>;
  validatedClusterVms: string[];
  onSubTabChange?: (tab: VmSubTab) => void;
  onSelectPythonLab?: (labId: string) => void;
  onSelectClusterVm?: (vmId: string) => void;
  onSaveLabCodeDraft: (labId: string, code: string) => void;
  onClearLabCodeDraft: (labId: string) => void;
  onPythonLabPassed: (labId: string, xp: number) => void;
  onVmObjectiveResolved: (vmId: string, objectiveId: string, total: number, xp: number) => void;
}

const TabLoader = ({ label }: { label: string }) => (
  <div className="rounded-2xl bg-surface border border-subtle p-10 flex items-center justify-center gap-2.5 text-sm text-secondary">
    <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
    <span>{label}</span>
  </div>
);

export const VmLabHub: React.FC<VmLabHubProps> = ({
  pythonLabs,
  clusterVms,
  loadingPythonLabs,
  loadingClusterVms,
  totalPythonLabsHint,
  totalClusterVmsHint,
  initialSubTab = 'python',
  initialPythonLabId,
  initialClusterVmId,
  passedPythonLabs,
  savedCodeDrafts,
  completedVmObjectives,
  validatedClusterVms,
  onSubTabChange,
  onSelectPythonLab,
  onSelectClusterVm,
  onSaveLabCodeDraft,
  onClearLabCodeDraft,
  onPythonLabPassed,
  onVmObjectiveResolved,
}) => {
  const [subTab, setSubTab] = useState<VmSubTab>(initialSubTab);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab, initialPythonLabId, initialClusterVmId]);

  const handleSelectSubTab = (tab: VmSubTab) => {
    setSubTab(tab);
    onSubTabChange?.(tab);
  };

  const dockerCmd = 'cd docker-lab && docker compose up --build';

  const copyDockerCmd = () => {
    navigator.clipboard?.writeText(dockerCmd).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const pythonTotal = pythonLabs ? pythonLabs.length : totalPythonLabsHint;
  const clusterTotal = clusterVms ? clusterVms.length : totalClusterVmsHint;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Prática & Validação
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary">
            Laboratórios Python, Simuladores & Docker
          </h2>
          <p className="mt-1 text-sm text-secondary max-w-2xl">
            Execute Python 3.12 real no navegador via <strong>Pyodide WebAssembly</strong> ({pythonTotal} labs com testes automáticos), pratique diagnóstico nos <strong>{clusterTotal} simuladores guiados de cluster (saídas pré-gravadas)</strong> ou rode o <strong>container Docker Linux real</strong> localmente.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-surface p-1.5 border border-subtle">
          <button
            type="button"
            aria-pressed={subTab === 'python'}
            onClick={() => handleSelectSubTab('python')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'python'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Code2 className="h-4 w-4" />
            Labs Python ({passedPythonLabs.length}/{pythonTotal})
          </button>
          <button
            type="button"
            aria-pressed={subTab === 'cluster'}
            onClick={() => handleSelectSubTab('cluster')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'cluster'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Server className="h-4 w-4" />
            Simulador de Cluster ({validatedClusterVms.length}/{clusterTotal})
          </button>
          <button
            type="button"
            aria-pressed={subTab === 'docker'}
            onClick={() => handleSelectSubTab('docker')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'docker'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Container className="h-4 w-4" />
            Docker Local (Real)
          </button>
        </div>
      </div>

      {subTab === 'python' && (
        <Suspense fallback={<TabLoader label="Carregando laboratórios Python..." />}>
          {loadingPythonLabs || !pythonLabs ? (
            <TabLoader label="Carregando laboratórios Python..." />
          ) : (
            <PythonVmLab
              labs={pythonLabs}
              initialLabId={initialPythonLabId}
              passedLabs={passedPythonLabs}
              savedCodeDrafts={savedCodeDrafts}
              onSelectLab={onSelectPythonLab}
              onSaveCodeDraft={onSaveLabCodeDraft}
              onClearCodeDraft={onClearLabCodeDraft}
              onLabPassed={onPythonLabPassed}
            />
          )}
        </Suspense>
      )}

      {subTab === 'cluster' && (
        <Suspense fallback={<TabLoader label="Carregando simulador guiado de cluster..." />}>
          {loadingClusterVms || !clusterVms ? (
            <TabLoader label="Carregando simulador guiado de cluster..." />
          ) : (
            <ClusterVmLab
              vms={clusterVms}
              initialVmId={initialClusterVmId}
              completedObjectives={completedVmObjectives}
              validatedVms={validatedClusterVms}
              onSelectVm={onSelectClusterVm}
              onObjectiveResolved={onVmObjectiveResolved}
            />
          )}
        </Suspense>
      )}

      {subTab === 'docker' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl bg-surface p-6 border border-subtle space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-400">
                <Container className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-primary">
                  Ambiente Linux Real em Container (docker-lab/)
                </h3>
                <p className="text-xs text-secondary">
                  Rode Python, NumPy, SciPy e Pytest em um container Linux Debian real na sua máquina.
                </p>
              </div>
            </div>

            <p className="text-sm text-secondary leading-relaxed">
              O diretório <code className="text-cyan-400 font-mono">docker-lab/</code> deste projeto inclui um <strong>Dockerfile</strong> real com Python 3.12, NumPy, SciPy e Pytest, além da suíte de testes automatizados (<code className="text-cyan-400 font-mono">labs/test_course_labs.py</code>).
            </p>

            <div className="rounded-xl bg-[#090d16] p-4 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono">Terminal Local (macOS / Linux / WSL2)</span>
                <button
                  type="button"
                  onClick={copyDockerCmd}
                  className="flex items-center gap-1 rounded-md bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[11px] text-slate-200"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? 'Copiado!' : 'Copiar'}
                </button>
              </div>
              <pre className="font-mono text-xs text-emerald-400 overflow-x-auto">
{`# 1. Subir o container Linux real e rodar toda a suíte pytest:
cd docker-lab
docker compose up --build

# 2. Ou abrir um shell interativo dentro do container:
docker compose run --rm axion-ml-vm bash`}
              </pre>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-surface p-6 border border-subtle space-y-3">
            <h4 className="text-sm font-bold text-primary">
              Exemplos cobertos pela suíte Docker local
            </h4>
            <ul className="space-y-2 text-xs text-secondary">
              {[
                'Produto escalar, norma L2 e busca por cosseno',
                'Estabilidade numérica de Softmax com logits extremos',
                'Convergência de Gradiente Descendente + Regularização Ridge',
                'Treinamento de MLP resolvendo a porta lógica XOR',
                'Convolução 2D, LayerNorm e RMSNorm',
                'Tokenização Byte-Pair Encoding (BPE) com merges iterativos',
                'Scaled Dot-Product Attention causal + rotação RoPE 2D',
                'Quantização simétrica INT8 + amostragem Top-k / Top-p',
                'Projeção LoRA, loss DPO e vantagens normalizadas GRPO',
                'DDPM Forward, CFG e integrador Euler de Flow Matching',
                'Espectro DFT/FFT e banco de filtros Mel para áudio',
                'Reciprocal Rank Fusion (RRF) para busca híbrida RAG',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-[10px] text-cyan-400 mt-0.5">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
