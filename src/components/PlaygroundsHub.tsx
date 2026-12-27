import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  TrendingDown,
  Network,
  Eye,
  AudioWaveform,
  Wand2,
  Cpu,
  Loader2,
} from 'lucide-react';
import type { PlaygroundId } from '../types/course';

const MathGradientPlayground = lazy(() =>
  import('./playgrounds/MathGradientPlayground').then((m) => ({
    default: m.MathGradientPlayground,
  }))
);
const NeuralNetPlayground = lazy(() =>
  import('./playgrounds/NeuralNetPlayground').then((m) => ({
    default: m.NeuralNetPlayground,
  }))
);
const TransformerXRayPlayground = lazy(() =>
  import('./playgrounds/TransformerXRayPlayground').then((m) => ({
    default: m.TransformerXRayPlayground,
  }))
);
const AudioAiStudio = lazy(() =>
  import('./playgrounds/AudioAiStudio').then((m) => ({ default: m.AudioAiStudio }))
);
const DiffusionFlowPlayground = lazy(() =>
  import('./playgrounds/DiffusionFlowPlayground').then((m) => ({
    default: m.DiffusionFlowPlayground,
  }))
);
const ScalingKvCalculator = lazy(() =>
  import('./playgrounds/ScalingKvCalculator').then((m) => ({
    default: m.ScalingKvCalculator,
  }))
);

interface PlaygroundsHubProps {
  initialPlayground?: PlaygroundId;
  onSelectPlayground?: (id: PlaygroundId) => void;
  onVisitPlayground: (id: PlaygroundId) => void;
}

const PLAYGROUND_LIST: {
  id: PlaygroundId;
  title: string;
  weeks: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}[] = [
  { id: 'math-gradient', title: 'Matrizes & Gradientes', weeks: 'Sem 1–3', icon: TrendingDown, accent: 'text-indigo-400' },
  { id: 'neural-net', title: 'MLP Treinando ao Vivo', weeks: 'Sem 4–5', icon: Network, accent: 'text-violet-400' },
  { id: 'transformer-xray', title: 'Transformer & BPE', weeks: 'Sem 6–7', icon: Eye, accent: 'text-cyan-400' },
  { id: 'scaling-kv', title: 'GPU, KV Cache & Scaling', weeks: 'Sem 8–9', icon: Cpu, accent: 'text-emerald-400' },
  { id: 'diffusion-flow', title: 'Difusão & Flow Matching', weeks: 'Sem 10', icon: Wand2, accent: 'text-rose-400' },
  { id: 'audio-studio', title: 'Estúdio de Áudio IA', weeks: 'Sem 11', icon: AudioWaveform, accent: 'text-amber-400' },
];

export const PlaygroundsHub: React.FC<PlaygroundsHubProps> = ({
  initialPlayground = 'math-gradient',
  onSelectPlayground,
  onVisitPlayground,
}) => {
  const [active, setActive] = useState<PlaygroundId>(initialPlayground);

  useEffect(() => {
    setActive(initialPlayground);
  }, [initialPlayground]);

  useEffect(() => {
    onVisitPlayground(active);
  }, [active, onVisitPlayground]);

  const handleSelect = (id: PlaygroundId) => {
    setActive(id);
    onSelectPlayground?.(id);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-indigo-400">
          Experimentação Visual com Matemática Real
        </span>
        <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary">
          Playgrounds Interativos de IA ({PLAYGROUND_LIST.length})
        </h2>
        <p className="mt-1 text-sm text-secondary max-w-2xl">
          Todos os simuladores abaixo rodam cálculos em tempo real no navegador — incluindo treinamento ao vivo de redes neurais e síntese de áudio audível via Web Audio API.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {PLAYGROUND_LIST.map((pg) => {
          const Icon = pg.icon;
          const isSelected = active === pg.id;
          return (
            <button
              type="button"
              key={pg.id}
              aria-pressed={isSelected}
              onClick={() => handleSelect(pg.id)}
              className={`rounded-2xl p-3 text-left border transition ${
                isSelected
                  ? 'bg-indigo-600/15 border-indigo-500 ring-1 ring-indigo-500/40'
                  : 'bg-surface border-subtle hover:border-strong'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`h-4 w-4 ${pg.accent}`} />
                <span className="text-[10px] font-mono text-muted">{pg.weeks}</span>
              </div>
              <div className="mt-2 text-xs font-bold text-primary leading-snug">{pg.title}</div>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl bg-elevated/40 p-4 sm:p-6 border border-subtle">
        <Suspense
          fallback={
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
              <span>Carregando playground interativo...</span>
            </div>
          }
        >
          {active === 'math-gradient' && <MathGradientPlayground />}
          {active === 'neural-net' && <NeuralNetPlayground />}
          {active === 'transformer-xray' && <TransformerXRayPlayground />}
          {active === 'scaling-kv' && <ScalingKvCalculator />}
          {active === 'diffusion-flow' && <DiffusionFlowPlayground />}
          {active === 'audio-studio' && <AudioAiStudio />}
        </Suspense>
      </div>
    </div>
  );
};
