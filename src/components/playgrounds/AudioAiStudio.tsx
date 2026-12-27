import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { MathFormula } from '../MathText';

type SignalPreset = 'sine' | 'chord' | 'vowel' | 'noisy';

function hzToMel(f: number): number {
  return 2595 * Math.log10(1 + f / 700);
}

export const AudioAiStudio: React.FC = () => {
  const [preset, setPreset] = useState<SignalPreset>('chord');
  const [baseFreq, setBaseFreq] = useState<number>(440);
  const [sampleRate, setSampleRate] = useState<number>(16000);
  const [harmonics, setHarmonics] = useState<number>(0.45);
  const [noiseLevel, setNoiseLevel] = useState<number>(0.08);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [codecFrameRate, setCodecFrameRate] = useState<number>(50);
  const [numCodebooks, setNumCodebooks] = useState<number>(8);
  const [codebookSize, setCodebookSize] = useState<number>(1024);

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const nyquist = sampleRate / 2;
  const maxActiveFreq =
    preset === 'chord' ? baseFreq * 2.5 : preset === 'vowel' ? baseFreq * 5 : baseFreq * 2;
  const isAliasing = maxActiveFreq > nyquist;

  const { samples, spectrum, melEnergies } = useMemo(() => {
    const N = 256;
    const pcm: number[] = [];
    for (let n = 0; n < N; n++) {
      const t = n / sampleRate;
      let val = 0;
      if (preset === 'sine') {
        val = Math.sin(2 * Math.PI * baseFreq * t);
      } else if (preset === 'chord') {
        val =
          0.55 * Math.sin(2 * Math.PI * baseFreq * t) +
          harmonics * 0.45 * Math.sin(2 * Math.PI * baseFreq * 1.25 * t) +
          harmonics * 0.4 * Math.sin(2 * Math.PI * baseFreq * 1.5 * t) +
          harmonics * 0.25 * Math.sin(2 * Math.PI * baseFreq * 2.5 * t);
      } else if (preset === 'vowel') {
        val =
          0.5 * Math.sin(2 * Math.PI * baseFreq * t) +
          harmonics * 0.6 * Math.sin(2 * Math.PI * (baseFreq * 2.4) * t) +
          harmonics * 0.45 * Math.sin(2 * Math.PI * (baseFreq * 4.8) * t);
      } else {
        const pseudoNoise = Math.sin(n * 12.9898) * 43758.5453;
        const rand = (pseudoNoise - Math.floor(pseudoNoise)) * 2 - 1;
        val = 0.65 * Math.sin(2 * Math.PI * baseFreq * t) + (noiseLevel + 0.3) * rand;
      }
      if (preset !== 'noisy' && noiseLevel > 0) {
        const p = Math.sin(n * 78.233) * 43758.5453;
        val += noiseLevel * ((p - Math.floor(p)) * 2 - 1);
      }
      pcm.push(val);
    }

    const half = N / 2;
    const mags: { freq: number; mag: number }[] = [];
    for (let k = 0; k < half; k++) {
      let re = 0;
      let im = 0;
      for (let n = 0; n < N; n++) {
        const hann = 0.5 * (1 - Math.cos((2 * Math.PI * n) / (N - 1)));
        const angle = (2 * Math.PI * k * n) / N;
        re += pcm[n] * hann * Math.cos(angle);
        im -= pcm[n] * hann * Math.sin(angle);
      }
      const mag = Math.sqrt(re * re + im * im) / (N / 4);
      mags.push({ freq: (k * sampleRate) / N, mag });
    }

    const numMels = 16;
    const melMin = hzToMel(0);
    const melMax = hzToMel(sampleRate / 2);
    const mels: number[] = Array(numMels).fill(0);
    for (let m = 0; m < numMels; m++) {
      const mLow = melMin + ((melMax - melMin) * m) / numMels;
      const mHigh = melMin + ((melMax - melMin) * (m + 1)) / numMels;
      let energy = 0;
      for (const bin of mags) {
        const bm = hzToMel(bin.freq);
        if (bm >= mLow && bm <= mHigh) energy += bin.mag * bin.mag;
      }
      mels[m] = Math.log1p(energy * 12);
    }

    return { samples: pcm, spectrum: mags, melEnergies: mels };
  }, [preset, baseFreq, sampleRate, harmonics, noiseLevel]);

  // Draw waveform and FFT using school chalkboard palette
  useEffect(() => {
    const wc = waveCanvasRef.current;
    if (wc) {
      const ctx = wc.getContext('2d');
      if (ctx) {
        const W = wc.width;
        const H = wc.height;
        ctx.fillStyle = '#102620';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(241,246,242,0.22)';
        ctx.beginPath();
        ctx.moveTo(0, H / 2);
        ctx.lineTo(W, H / 2);
        ctx.stroke();

        ctx.strokeStyle = '#9ce0be';
        ctx.lineWidth = 2;
        ctx.beginPath();
        samples.forEach((v, i) => {
          const x = (i / (samples.length - 1)) * W;
          const y = H / 2 - (v / 1.8) * (H * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.fillStyle = '#f5d765';
        for (let i = 0; i < samples.length; i += 6) {
          const x = (i / (samples.length - 1)) * W;
          const y = H / 2 - (samples[i] / 1.8) * (H * 0.42);
          ctx.beginPath();
          ctx.arc(x, y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const fc = fftCanvasRef.current;
    if (fc) {
      const ctx = fc.getContext('2d');
      if (ctx) {
        const W = fc.width;
        const H = fc.height;
        ctx.fillStyle = '#102620';
        ctx.fillRect(0, 0, W, H);
        const maxMag = Math.max(0.5, ...spectrum.map((s) => s.mag));
        const barW = W / spectrum.length;
        ctx.fillStyle = '#f5d765';
        spectrum.forEach((s, idx) => {
          const h = (s.mag / maxMag) * (H - 16);
          ctx.fillRect(idx * barW, H - h, Math.max(1.5, barW - 0.8), h);
        });
      }
    }
  }, [samples, spectrum]);

  const togglePlaySound = () => {
    if (isPlaying) {
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
      setIsPlaying(false);
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const durationSec = 1.6;
      const bufLen = Math.floor(ctx.sampleRate * durationSec);
      const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = buffer.getChannelData(0);

      for (let i = 0; i < bufLen; i++) {
        const quantizedIdx = Math.floor((i / ctx.sampleRate) * sampleRate);
        const t = quantizedIdx / sampleRate;
        const env = Math.min(1, i / 1200) * Math.min(1, (bufLen - i) / 3000);
        let v = 0;
        if (preset === 'sine') v = Math.sin(2 * Math.PI * baseFreq * t);
        else if (preset === 'chord') {
          v =
            0.5 * Math.sin(2 * Math.PI * baseFreq * t) +
            harmonics * 0.4 * Math.sin(2 * Math.PI * baseFreq * 1.25 * t) +
            harmonics * 0.35 * Math.sin(2 * Math.PI * baseFreq * 1.5 * t);
        } else if (preset === 'vowel') {
          v =
            0.45 * Math.sin(2 * Math.PI * baseFreq * t) +
            harmonics * 0.5 * Math.sin(2 * Math.PI * (baseFreq * 2.4) * t) +
            harmonics * 0.35 * Math.sin(2 * Math.PI * (baseFreq * 4.8) * t);
        } else {
          v =
            0.55 * Math.sin(2 * Math.PI * baseFreq * t) +
            (noiseLevel + 0.2) * (Math.random() * 2 - 1);
        }
        ch[i] = Math.max(-0.9, Math.min(0.9, v * 0.28 * env));
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.onended = () => {
        setIsPlaying(false);
        ctx.close();
        audioCtxRef.current = null;
      };
      src.start();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  const bitsPerCode = Math.log2(codebookSize);
  const rvqBitrateKbps = (codecFrameRate * numCodebooks * bitsPerCode) / 1000;
  const pcmBitrateKbps = (sampleRate * 16) / 1000;
  const compressionRatio = pcmBitrateKbps / rvqBitrateKbps;

  return (
    <div className="pilha-bloco">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="pilha-compacta">
          <h2 className="text-[24px] font-extrabold leading-[1.2] text-[var(--tinta)]">
            Áudio digital, espectro e codecs neurais
          </h2>
          <p className="max-w-[64ch] text-[16px] leading-[1.6] text-[var(--grafite)]">
            Gere som real pela Web Audio API, compare a onda PCM, o espectro FFT e as bandas Mel e
            calcule a taxa de bits de codecs RVQ.
          </p>
        </div>

        <button
          type="button"
          onClick={togglePlaySound}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-[4px] border-0 px-5 py-2.5 text-[16px] font-extrabold ${
            isPlaying
              ? 'bg-[#b92d26] text-white hover:bg-[#96231d]'
              : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]'
          }`}
        >
          {isPlaying ? (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
          {isPlaying ? 'Parar som' : 'Ouvir som (1,6 s)'}
        </button>
      </div>

      {isAliasing && (
        <div
          role="alert"
          className="max-w-[68ch] border-l-[3px] border-[var(--corretor)] bg-[var(--erro-bg)] px-4 py-3 text-[16px] leading-[1.55] text-[var(--tinta)]"
        >
          <strong className="font-bold text-[var(--corretor)]">
            Aviso de aliasing (Nyquist-Shannon):
          </strong>{' '}
          o sinal tem harmônicos até{' '}
          <code className="font-mono">{Math.round(maxActiveFreq)} Hz</code>, acima do limite de
          Nyquist (<code className="font-mono">{nyquist} Hz</code> para{' '}
          <code className="font-mono">{sampleRate} Hz</code>). As frequências altas se dobram e
          aparecem como frequências falsas mais graves.
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="pilha-bloco lg:col-span-7 min-w-0">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-[15px]">
              <span className="font-bold text-[var(--tinta)]">
                Forma de onda PCM (tempo)
              </span>
              <span className="tabular-nums text-[var(--grafite)]">
                fₛ = {(sampleRate / 1000).toFixed(1)} kHz, Nyquist = {(nyquist / 1000).toFixed(1)}{' '}
                kHz
              </span>
            </div>
            <canvas
              ref={waveCanvasRef}
              width={520}
              height={120}
              aria-label="Gráfico da forma de onda PCM no tempo"
              className="block h-[120px] w-full rounded-[4px] border border-[var(--codigo-borda)]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-[15px]">
              <span className="font-bold text-[var(--tinta)]">
                Espectro FFT (0 até {nyquist} Hz)
              </span>
              <span className="text-[var(--grafite)]">Janela de Hann, DFT de 256 pontos</span>
            </div>
            <canvas
              ref={fftCanvasRef}
              width={520}
              height={120}
              aria-label="Gráfico do espectro de frequências FFT"
              className="block h-[120px] w-full rounded-[4px] border border-[var(--codigo-borda)]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-[15px]">
              <span className="font-bold text-[var(--tinta)]">
                Log-Mel Filterbank (16 bandas, entrada do Whisper)
              </span>
              <span className="text-[var(--grafite)]">Escala perceptiva</span>
            </div>
            <div
              className="grid h-20 grid-cols-[repeat(16,minmax(0,1fr))] items-end gap-1 rounded-[4px] border border-[var(--codigo-borda)] bg-[var(--chart-bg)] p-2"
              role="img"
              aria-label="Energia nas 16 bandas do banco de filtros Mel"
            >
              {melEnergies.map((e, idx) => {
                const pct = Math.min(100, (e / 4.2) * 100);
                return (
                  <div
                    key={idx}
                    title={`Banda Mel ${idx + 1}: ${e.toFixed(2)}`}
                    className="rounded-t-[2px] bg-[#9ce0be]"
                    style={{ height: `${Math.max(8, pct)}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="pilha-bloco lg:col-span-5 min-w-0">
          <div className="flex flex-col gap-4">
            <div className="text-[17px] font-bold text-[var(--tinta)]">Controles do sinal</div>

            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Tipo de sinal">
              {(
                [
                  ['sine', 'Senoide pura'],
                  ['chord', 'Acorde maior'],
                  ['vowel', 'Formante vogal'],
                  ['noisy', 'Sinal com ruído'],
                ] as const
              ).map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={preset === id}
                  onClick={() => setPreset(id)}
                  className={`cursor-pointer rounded-[4px] px-2.5 py-2 text-[15px] ${
                    preset === id
                      ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                      : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              <label
                htmlFor="audio-f0"
                className="flex justify-between text-[15px] font-bold text-[var(--tinta)]"
              >
                <span>Frequência fundamental (f₀)</span>
                <span className="tabular-nums text-[var(--caneta)]">{baseFreq} Hz</span>
              </label>
              <input
                id="audio-f0"
                type="range"
                min={140}
                max={2600}
                step={20}
                value={baseFreq}
                onChange={(e) => setBaseFreq(parseInt(e.target.value, 10))}
                className="mt-1.5 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[15px] font-bold text-[var(--tinta)]">
                <span>Taxa de amostragem (fₛ)</span>
                <span className="tabular-nums text-[var(--caneta)]">{sampleRate} Hz</span>
              </div>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Taxa de amostragem">
                {[8000, 16000, 44100].map((sr) => (
                  <button
                    type="button"
                    key={sr}
                    aria-pressed={sampleRate === sr}
                    onClick={() => setSampleRate(sr)}
                    className={`cursor-pointer rounded-[4px] py-1.5 font-mono text-[15px] ${
                      sampleRate === sr
                        ? 'border-2 border-[var(--caneta)] bg-[var(--papel-suave)] font-bold text-[var(--tinta)]'
                        : 'border border-[var(--linha-forte)] bg-transparent text-[var(--grafite)] hover:border-[var(--caneta)] hover:text-[var(--tinta)]'
                    }`}
                  >
                    {sr / 1000} kHz
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="audio-harm"
                  className="flex justify-between text-[15px] text-[var(--tinta)]"
                >
                  <span>Harmônicos</span>
                  <span className="tabular-nums font-semibold">{Math.round(harmonics * 100)}%</span>
                </label>
                <input
                  id="audio-harm"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={harmonics}
                  onChange={(e) => setHarmonics(parseFloat(e.target.value))}
                  className="mt-1 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
                />
              </div>
              <div>
                <label
                  htmlFor="audio-noise"
                  className="flex justify-between text-[15px] text-[var(--tinta)]"
                >
                  <span>Ruído</span>
                  <span className="tabular-nums font-semibold">
                    {Math.round(noiseLevel * 100)}%
                  </span>
                </label>
                <input
                  id="audio-noise"
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.02}
                  value={noiseLevel}
                  onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
                  className="mt-1 block h-8 w-full cursor-pointer accent-[var(--caneta)]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-[var(--linha)] pt-5">
            <div className="text-[17px] font-bold text-[var(--tinta)]">
              Calculadora de codec neural (RVQ)
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="rvq-fps" className="block text-[15px] text-[var(--grafite)]">
                  Frames/s
                </label>
                <select
                  id="rvq-fps"
                  value={codecFrameRate}
                  onChange={(e) => setCodecFrameRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-2 py-1.5 font-mono text-[15px] text-[var(--tinta)]"
                >
                  <option value={12.5}>12,5 Hz</option>
                  <option value={50}>50 Hz</option>
                  <option value={75}>75 Hz</option>
                </select>
              </div>
              <div>
                <label htmlFor="rvq-books" className="block text-[15px] text-[var(--grafite)]">
                  Codebooks
                </label>
                <select
                  id="rvq-books"
                  value={numCodebooks}
                  onChange={(e) => setNumCodebooks(Number(e.target.value))}
                  className="mt-1 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-2 py-1.5 font-mono text-[15px] text-[var(--tinta)]"
                >
                  <option value={2}>2 RVQ</option>
                  <option value={4}>4 RVQ</option>
                  <option value={8}>8 RVQ</option>
                </select>
              </div>
              <div>
                <label htmlFor="rvq-vocab" className="block text-[15px] text-[var(--grafite)]">
                  Vocab V
                </label>
                <select
                  id="rvq-vocab"
                  value={codebookSize}
                  onChange={(e) => setCodebookSize(Number(e.target.value))}
                  className="mt-1 w-full rounded-[4px] border border-[var(--linha-forte)] bg-[var(--papel)] px-2 py-1.5 font-mono text-[15px] text-[var(--tinta)]"
                >
                  <option value={512}>512</option>
                  <option value={1024}>1024</option>
                  <option value={2048}>2048</option>
                </select>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-y border-[var(--linha)] py-4 tabular-nums">
              <div>
                <dt className="text-[15px] text-[var(--grafite)]">Bitrate neural</dt>
                <dd className="m-0 mt-0.5 text-[20px] font-extrabold text-[var(--ok-text)]">
                  {rvqBitrateKbps.toFixed(2)} kbps
                </dd>
              </div>
              <div>
                <dt className="text-[15px] text-[var(--grafite)]">Compressão sobre PCM</dt>
                <dd className="m-0 mt-0.5 text-[20px] font-extrabold text-[var(--tinta)]">
                  {compressionRatio.toFixed(0)}× menor
                </dd>
              </div>
            </dl>

            <div className="overflow-x-auto">
              <MathFormula
                latex={String.raw`m(f) = 2595 \log_{10}\!\left(1 + \frac{f}{700}\right)`}
                display
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
