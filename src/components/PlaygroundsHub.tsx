import React, { useState, useEffect, Suspense, lazy } from 'react';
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
}[] = [
  { id: 'math-gradient', title: 'Matrizes e gradientes', weeks: 'Semanas 1–3' },
  { id: 'neural-net', title: 'Rede neural ao vivo', weeks: 'Semanas 4–5' },
  { id: 'transformer-xray', title: 'Atenção e tokens', weeks: 'Semanas 6–7' },
  { id: 'scaling-kv', title: 'Memória de GPU e escala', weeks: 'Semanas 8–9' },
  { id: 'diffusion-flow', title: 'Difusão e Flow Matching', weeks: 'Semana 10' },
  { id: 'audio-studio', title: 'Áudio e espectro', weeks: 'Semana 11' },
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
    <div className="pilha-pagina">
      <header className="cabecalho-pagina">
        <h1 className="text-[32px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.015em] text-[var(--tinta)]">
          Simuladores
        </h1>
        <p className="max-w-[68ch] text-[17px] leading-[1.6] text-[var(--grafite)]">
          Experimente as contas do curso no navegador, com treino de rede neural ao vivo, mapa de
          atenção e som gerado pela Web Audio API.
        </p>
      </header>

      <div className="seletor-celular">
        <label htmlFor="select-simulador">Escolher simulador</label>
        <select
          id="select-simulador"
          value={active}
          onChange={(e) => handleSelect(e.target.value as PlaygroundId)}
          className="select-nativo"
        >
          {PLAYGROUND_LIST.map((pg) => (
            <option key={pg.id} value={pg.id}>
              {pg.title} ({pg.weeks})
            </option>
          ))}
        </select>
      </div>

      <div
        className="seletor-desktop grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
        role="group"
        aria-label="Escolher simulador"
      >
        {PLAYGROUND_LIST.map((pg) => {
          const isSelected = active === pg.id;
          return (
            <button
              type="button"
              key={pg.id}
              aria-pressed={isSelected}
              onClick={() => handleSelect(pg.id)}
              className={`cursor-pointer rounded-[4px] px-4 py-3 text-left ${
                isSelected
                  ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] text-[var(--tinta)]'
                  : 'border border-[var(--linha-forte)] bg-transparent text-[var(--tinta)] hover:border-[var(--caneta)]'
              }`}
            >
              <div className="text-[16px] font-bold leading-[1.3]">{pg.title}</div>
              <div className="mt-0.5 text-[15px] text-[var(--grafite)]">{pg.weeks}</div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-[var(--linha)] pt-8">
        <Suspense
          fallback={
            <div className="py-12 text-[17px] text-[var(--grafite)]" role="status" aria-live="polite">
              Carregando simulador...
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
