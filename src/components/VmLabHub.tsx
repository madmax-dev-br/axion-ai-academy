import React, { useState, useEffect, Suspense, lazy } from 'react';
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
  <div className="py-10 text-[17px] text-[var(--grafite)]" role="status" aria-live="polite">
    {label}
  </div>
);

const DOCKER_SUITE_ITEMS = [
  'Produto escalar, norma L2 e busca por cosseno',
  'Estabilidade numérica de Softmax com logits extremos',
  'Convergência de gradiente descendente e regularização Ridge',
  'Treinamento de MLP resolvendo a porta lógica XOR',
  'Convolução 2D, LayerNorm e RMSNorm',
  'Tokenização Byte-Pair Encoding (BPE) com junções iterativas',
  'Scaled Dot-Product Attention causal e rotação RoPE 2D',
  'Quantização simétrica INT8 e amostragem Top-k / Top-p',
  'Projeção LoRA, perda DPO e vantagens normalizadas GRPO',
  'DDPM Forward, CFG e integrador Euler de Flow Matching',
  'Espectro DFT/FFT e banco de filtros Mel para áudio',
  'Reciprocal Rank Fusion (RRF) para busca híbrida em RAG',
];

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
    <div className="space-y-7">
      <header className="space-y-3">
        <h1 className="m-0 text-[32px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.015em] text-[var(--tinta)]">
          Exercícios
        </h1>
        <p className="m-0 max-w-[68ch] text-[17px] leading-[1.6] text-[var(--grafite)]">
          Rode Python 3.12 no navegador em {pythonTotal} exercícios com testes automáticos
          (Pyodide), treine diagnóstico em {clusterTotal} simuladores de cluster com saídas
          gravadas ou execute o ambiente Linux no Docker em sua máquina.
        </p>

        <div
          className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--linha)] pt-2"
          role="group"
          aria-label="Tipo de exercício"
        >
          <button
            type="button"
            aria-pressed={subTab === 'python'}
            onClick={() => handleSelectSubTab('python')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2.5 text-[16px] tabular-nums ${
              subTab === 'python'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Python no navegador ({passedPythonLabs.length} de {pythonTotal})
          </button>
          <button
            type="button"
            aria-pressed={subTab === 'cluster'}
            onClick={() => handleSelectSubTab('cluster')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2.5 text-[16px] tabular-nums ${
              subTab === 'cluster'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Cluster simulado ({validatedClusterVms.length} de {clusterTotal})
          </button>
          <button
            type="button"
            aria-pressed={subTab === 'docker'}
            onClick={() => handleSelectSubTab('docker')}
            className={`cursor-pointer border-0 border-b-2 bg-transparent pb-2.5 text-[16px] ${
              subTab === 'docker'
                ? 'border-[var(--caneta)] font-bold text-[var(--tinta)]'
                : 'border-transparent text-[var(--grafite)] hover:text-[var(--tinta)]'
            }`}
          >
            Docker local
          </button>
        </div>
      </header>

      {subTab === 'python' && (
        <Suspense fallback={<TabLoader label="Carregando exercícios em Python..." />}>
          {loadingPythonLabs || !pythonLabs ? (
            <TabLoader label="Carregando exercícios em Python..." />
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
        <Suspense fallback={<TabLoader label="Carregando simuladores de cluster..." />}>
          {loadingClusterVms || !clusterVms ? (
            <TabLoader label="Carregando simuladores de cluster..." />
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
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <section className="space-y-4 lg:col-span-7 min-w-0">
            <h2 className="m-0 text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
              Ambiente Linux local em Docker
            </h2>
            <p className="m-0 max-w-[64ch] text-[17px] leading-[1.6] text-[var(--tinta)]">
              A pasta{' '}
              <code className="rounded-[4px] border border-[var(--linha)] bg-[var(--inline-code-bg)] px-1.5 py-0.5 font-mono text-[0.9em]">
                docker-lab/
              </code>{' '}
              deste repositório traz um{' '}
              <code className="rounded-[4px] border border-[var(--linha)] bg-[var(--inline-code-bg)] px-1.5 py-0.5 font-mono text-[0.9em]">
                Dockerfile
              </code>{' '}
              Debian com Python 3.12, NumPy, SciPy e Pytest, junto da suíte de testes{' '}
              <code className="rounded-[4px] border border-[var(--linha)] bg-[var(--inline-code-bg)] px-1.5 py-0.5 font-mono text-[0.9em]">
                labs/test_course_labs.py
              </code>
              .
            </p>

            <div className="codigo-caixa overflow-hidden rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--codigo-bg)] text-[var(--codigo-texto)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--codigo-borda)] bg-[var(--codigo-cabecalho)] px-4 py-2.5">
                <span className="font-mono text-[15px] text-[var(--codigo-suave)]">
                  Terminal local (macOS, Linux ou WSL2)
                </span>
                <button
                  type="button"
                  onClick={copyDockerCmd}
                  className="cursor-pointer rounded-[4px] border-0 bg-[var(--amarelo)] px-3.5 py-1.5 text-[15px] font-extrabold text-[#1a2420] hover:bg-[#f9e083]"
                >
                  {copied ? 'Copiado' : 'Copiar comando'}
                </button>
              </div>
              <pre className="m-0 overflow-x-auto p-4 font-mono text-[15px] leading-[1.55] text-[var(--codigo-texto)]">
{`# 1. Subir o container Linux e rodar a suíte pytest
cd docker-lab
docker compose up --build

# 2. Abrir um terminal interativo dentro do container
docker compose run --rm axion-ml-vm bash`}
              </pre>
            </div>
          </section>

          <section className="space-y-3 border-t border-[var(--linha)] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-7 lg:pt-0 min-w-0">
            <h3 className="m-0 text-[20px] font-bold leading-[1.3] text-[var(--tinta)]">
              O que a suíte local testa
            </h3>
            <ol className="m-0 list-none space-y-2 p-0 text-[16px] leading-[1.55] text-[var(--tinta)]">
              {DOCKER_SUITE_ITEMS.map((item, i) => (
                <li key={i} className="grid grid-cols-[28px_1fr] gap-x-2">
                  <span className="tabular-nums font-semibold text-[var(--grafite)]">
                    {i + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
};
