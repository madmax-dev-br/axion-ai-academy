import React, { useState, useEffect } from 'react';
import { Code2, Server, Container, Copy, Check } from 'lucide-react';
import type { ClusterVm, PythonLab } from '../types/course';
import { PythonVmLab } from './PythonVmLab';
import { ClusterVmLab } from './ClusterVmLab';

interface VmLabHubProps {
  pythonLabs: PythonLab[];
  clusterVms: ClusterVm[];
  initialSubTab?: 'python' | 'cluster' | 'docker';
  initialPythonLabId?: string;
  initialClusterVmId?: string;
  passedPythonLabs: string[];
  completedVmObjectives: Record<string, string[]>;
  validatedClusterVms: string[];
  onPythonLabPassed: (labId: string, xp: number) => void;
  onVmObjectiveResolved: (vmId: string, objectiveId: string, total: number, xp: number) => void;
}

export const VmLabHub: React.FC<VmLabHubProps> = ({
  pythonLabs,
  clusterVms,
  initialSubTab = 'python',
  initialPythonLabId,
  initialClusterVmId,
  passedPythonLabs,
  completedVmObjectives,
  validatedClusterVms,
  onPythonLabPassed,
  onVmObjectiveResolved,
}) => {
  const [subTab, setSubTab] = useState<'python' | 'cluster' | 'docker'>(initialSubTab);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab, initialPythonLabId, initialClusterVmId]);

  const dockerCmd = 'cd docker-lab && docker compose up --build';

  const copyDockerCmd = () => {
    navigator.clipboard?.writeText(dockerCmd).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Validação Prática Real
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary">
            Laboratório de Máquinas Virtuais (VMs)
          </h2>
          <p className="mt-1 text-sm text-secondary max-w-2xl">
            Programe e valide algoritmos reais na <strong>VM Python 3.12 + NumPy (WebAssembly)</strong> direto no navegador, depure incidentes reais nas <strong>6 VMs Linux/GPU</strong> ou suba o <strong>container Docker local</strong> incluído no projeto.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-2xl bg-surface p-1.5 border border-subtle">
          <button
            onClick={() => setSubTab('python')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'python'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Code2 className="h-4 w-4" />
            VM Python ({passedPythonLabs.length}/{pythonLabs.length})
          </button>
          <button
            onClick={() => setSubTab('cluster')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'cluster'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Server className="h-4 w-4" />
            Cluster Linux GPU ({validatedClusterVms.length}/{clusterVms.length})
          </button>
          <button
            onClick={() => setSubTab('docker')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === 'docker'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-secondary hover:text-primary'
            }`}
          >
            <Container className="h-4 w-4" />
            VM Docker Local
          </button>
        </div>
      </div>

      {subTab === 'python' && (
        <PythonVmLab
          labs={pythonLabs}
          initialLabId={initialPythonLabId}
          passedLabs={passedPythonLabs}
          onLabPassed={onPythonLabPassed}
        />
      )}

      {subTab === 'cluster' && (
        <ClusterVmLab
          vms={clusterVms}
          initialVmId={initialClusterVmId}
          completedObjectives={completedVmObjectives}
          validatedVms={validatedClusterVms}
          onObjectiveResolved={onVmObjectiveResolved}
        />
      )}

      {subTab === 'docker' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl bg-surface p-6 border border-subtle space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-400">
                <Container className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-primary">Ambiente Linux Real em Container (docker-lab/)</h3>
                <p className="text-xs text-secondary">
                  Quer rodar Python, NumPy, Pytest e experimentos de ML dentro de um Linux Debian/Ubuntu real na sua máquina?
                </p>
              </div>
            </div>

            <p className="text-sm text-secondary leading-relaxed">
              O diretório <code className="text-cyan-400 font-mono">docker-lab/</code> deste projeto traz um <strong>Dockerfile</strong> pronto com Python 3.12, NumPy, SciPy e Pytest, além de toda a suíte de validação automatizada (<code className="text-cyan-400 font-mono">labs/test_course_labs.py</code>) cobrindo Álgebra Linear, Softmax/KL, Gradiente Descendente, MLP/XOR, Convolução 2D, BPE, Self-Attention + RoPE, Quantização INT8, LoRA/DPO/GRPO, Difusão/Flow Matching, Mel-Filterbank de Áudio e Busca Híbrida RRF.
            </p>

            <div className="rounded-xl bg-[#090d16] p-4 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono">Terminal Local (macOS / Linux / WSL2)</span>
                <button
                  onClick={copyDockerCmd}
                  className="flex items-center gap-1 rounded-md bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[11px] text-slate-200"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copiado!' : 'Copiar'}
                </button>
              </div>
              <pre className="font-mono text-xs text-emerald-400 overflow-x-auto">
{`# 1. Subir a VM Linux de laboratório e rodar toda a suíte de validação pytest:
cd docker-lab
docker compose up --build

# 2. Ou abrir um shell interativo dentro do container:
docker compose run --rm axion-ml-vm bash`}
              </pre>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-surface p-6 border border-subtle space-y-3">
            <h4 className="text-sm font-bold text-primary">O que a VM Docker valida automaticamente?</h4>
            <ul className="space-y-2 text-xs text-secondary">
              {[
                'Verificação de produto escalar, norma L2 e busca por cosseno',
                'Estabilidade numérica de Softmax com logits extremos (1000+)',
                'Convergência de Gradiente Descendente + Regularização Ridge',
                'Treinamento de rede neural MLP resolvendo porta lógica XOR',
                'Convolução 2D exata, LayerNorm e RMSNorm (estilo Llama)',
                'Tokenização Byte-Pair Encoding (BPE) com merges iterativos',
                'Scaled Dot-Product Attention causal + rotação RoPE 2D',
                'Quantização simétrica INT8 + amostragem Top-k / Top-p',
                'Projeção LoRA, loss DPO e vantagens normalizadas GRPO',
                'DDPM Forward, CFG e integrador Euler de Flow Matching',
                'Espectro DFT/FFT e banco de filtros Mel para áudio/Whisper',
                'Reciprocal Rank Fusion (RRF) para busca híbrida RAG',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-[10px] text-cyan-400 mt-0.5">W{i + 1}</span>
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
