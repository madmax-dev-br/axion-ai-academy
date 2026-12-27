import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Volume2, VolumeX, Waves, AudioWaveform, AlertTriangle } from 'lucide-react';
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

  // RVQ Codec calculator state
  const [codecFrameRate, setCodecFrameRate] = useState<number>(50);
  const [numCodebooks, setNumCodebooks] = useState<number>(8);
  const [codebookSize, setCodebookSize] = useState<number>(1024);

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const nyquist = sampleRate / 2;
  const maxActiveFreq = preset === 'chord' ? baseFreq * 2.5 : preset === 'vowel' ? baseFreq * 5 : baseFreq * 2;
  const isAliasing = maxActiveFreq > nyquist;

  // Generate 512 real PCM samples + DFT spectrum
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
        // Vowel "A" formant-like peaks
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

    // Real DFT magnitude (0..N/2) with Hann window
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

    // 16 Mel filterbank bins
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

  // Draw waveform & FFT
  useEffect(() => {
    const wc = waveCanvasRef.current;
    if (wc) {
      const ctx = wc.getContext('2d');
      if (ctx) {
        const W = wc.width;
        const H = wc.height;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(148,163,184,0.16)';
        ctx.beginPath();
        ctx.moveTo(0, H / 2);
        ctx.lineTo(W, H / 2);
        ctx.stroke();

        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        samples.forEach((v, i) => {
          const x = (i / (samples.length - 1)) * W;
          const y = H / 2 - (v / 1.8) * (H * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Highlight discrete PCM dots every 4th sample
        ctx.fillStyle = '#f59e0b';
        for (let i = 0; i < samples.length; i += 6) {
          const x = (i / (samples.length - 1)) * W;
          const y = H / 2 - (samples[i] / 1.8) * (H * 0.42);
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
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
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, W, H);
        const maxMag = Math.max(0.5, ...spectrum.map((s) => s.mag));
        const barW = W / spectrum.length;
        spectrum.forEach((s, idx) => {
          const h = (s.mag / maxMag) * (H - 16);
          const grad = ctx.createLinearGradient(0, H - h, 0, H);
          grad.addColorStop(0, '#818cf8');
          grad.addColorStop(1, '#22d3ee');
          ctx.fillStyle = grad;
          ctx.fillRect(idx * barW, H - h, Math.max(1.5, barW - 0.8), h);
        });
      }
    }
  }, [samples, spectrum]);

  // Play real sound via Web Audio API!
  const togglePlaySound = () => {
    if (isPlaying) {
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
      setIsPlaying(false);
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Build real AudioBuffer using our exact PCM math for 1.6s!
      const durationSec = 1.6;
      const bufLen = Math.floor(ctx.sampleRate * durationSec);
      const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = buffer.getChannelData(0);

      for (let i = 0; i < bufLen; i++) {
        // Simulate quantization to chosen sampleRate (sample-and-hold) so student literally HEARS aliasing/downsampling!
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
          v = 0.55 * Math.sin(2 * Math.PI * baseFreq * t) + (noiseLevel + 0.2) * (Math.random() * 2 - 1);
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-primary">Estúdio Interativo de Áudio IA & DSP</h3>
          <p className="text-sm text-secondary">
            Sintetize som real (Web Audio API), inspecione PCM, FFT, Mel-Espectrograma e calcule taxa de bits de Codecs Neurais (RVQ).
          </p>
        </div>
        <button
          onClick={togglePlaySound}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            isPlaying
              ? 'bg-rose-600 hover:bg-rose-500 text-white'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
          }`}
        >
          {isPlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          {isPlaying ? 'Parar Áudio' : 'Ouvir Sinal Real (1.6s)'}
        </button>
      </div>

      {isAliasing && (
        <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 p-3.5 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <strong>Alerta de Aliasing (Teorema de Nyquist-Shannon)!</strong> Seu sinal possui harmônicos até{' '}
            <code>{Math.round(maxActiveFreq)} Hz</code>, acima do limite de Nyquist (<code>{nyquist} Hz</code> para{' '}
            <code>{sampleRate} Hz</code>). As frequências altas se dobram como "fantasmas" graves!
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-surface p-4 border border-subtle space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-primary flex items-center gap-1.5">
                <AudioWaveform className="h-3.5 w-3.5 text-cyan-400" /> Forma de Onda PCM (Domínio do Tempo)
              </span>
              <span className="font-mono text-muted">
                fₛ = {(sampleRate / 1000).toFixed(1)} kHz · Nyquist = {(nyquist / 1000).toFixed(1)} kHz
              </span>
            </div>
            <canvas ref={waveCanvasRef} width={520} height={120} className="w-full h-[120px] rounded-xl" />
          </div>

          <div className="rounded-2xl bg-surface p-4 border border-subtle space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-primary flex items-center gap-1.5">
                <Waves className="h-3.5 w-3.5 text-indigo-400" /> Espectro FFT (Frequências em Hz: 0 → {nyquist} Hz)
              </span>
              <span className="font-mono text-indigo-400">Janela de Hann · DFT 256 pts</span>
            </div>
            <canvas ref={fftCanvasRef} width={520} height={120} className="w-full h-[120px] rounded-xl" />
          </div>

          <div className="rounded-2xl bg-surface p-4 border border-subtle space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-primary">Log-Mel Filterbank (16 Bandas — Entrada do Whisper!)</span>
              <span className="font-mono text-amber-400">Escala perceptiva humana</span>
            </div>
            <div className="grid grid-cols-16 gap-1 h-16 items-end bg-slate-950 rounded-xl p-2">
              {melEnergies.map((e, idx) => {
                const pct = Math.min(100, (e / 4.2) * 100);
                return (
                  <div
                    key={idx}
                    title={`Mel bin ${idx + 1}: ${e.toFixed(2)}`}
                    className="rounded-t bg-gradient-to-t from-amber-600 via-rose-500 to-yellow-300 transition-all"
                    style={{ height: `${Math.max(8, pct)}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-surface p-5 border border-subtle space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Controles do Sinal</div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['sine', 'Senoide Pura'],
                  ['chord', 'Acorde Maior'],
                  ['vowel', 'Formante Vogal'],
                  ['noisy', 'Voz + Ruído'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setPreset(id)}
                  className={`rounded-lg py-2 text-xs font-semibold border transition ${
                    preset === id
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                      : 'bg-elevated border-subtle text-secondary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-primary">Frequência Fundamental (f₀)</span>
                <span className="font-mono text-cyan-400">{baseFreq} Hz</span>
              </div>
              <input
                type="range"
                min={140}
                max={2600}
                step={20}
                value={baseFreq}
                onChange={(e) => setBaseFreq(parseInt(e.target.value, 10))}
                className="mt-1.5 w-full accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-primary">Taxa de Amostragem (fₛ)</span>
                <span className="font-mono text-amber-400">{sampleRate} Hz</span>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {[8000, 16000, 44100].map((sr) => (
                  <button
                    key={sr}
                    onClick={() => setSampleRate(sr)}
                    className={`rounded-lg py-1.5 text-xs font-mono border ${
                      sampleRate === sr
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-elevated border-subtle text-secondary'
                    }`}
                  >
                    {sr / 1000} kHz
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-secondary">Harmônicos</span>
                  <span className="font-mono text-primary">{Math.round(harmonics * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={harmonics}
                  onChange={(e) => setHarmonics(parseFloat(e.target.value))}
                  className="mt-1 w-full accent-indigo-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-secondary">Ruído</span>
                  <span className="font-mono text-primary">{Math.round(noiseLevel * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.02}
                  value={noiseLevel}
                  onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
                  className="mt-1 w-full accent-rose-500"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-5 border border-subtle space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">
              Calculadora de Codec Neural (EnCodec / Mimi / RVQ)
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-muted">Frames/s</span>
                <select
                  value={codecFrameRate}
                  onChange={(e) => setCodecFrameRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg bg-elevated border border-subtle p-1.5 font-mono text-primary"
                >
                  <option value={12.5}>12.5 Hz</option>
                  <option value={50}>50 Hz</option>
                  <option value={75}>75 Hz</option>
                </select>
              </div>
              <div>
                <span className="text-muted">Codebooks</span>
                <select
                  value={numCodebooks}
                  onChange={(e) => setNumCodebooks(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg bg-elevated border border-subtle p-1.5 font-mono text-primary"
                >
                  <option value={2}>2 RVQ</option>
                  <option value={4}>4 RVQ</option>
                  <option value={8}>8 RVQ</option>
                </select>
              </div>
              <div>
                <span className="text-muted">Vocab V</span>
                <select
                  value={codebookSize}
                  onChange={(e) => setCodebookSize(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg bg-elevated border border-subtle p-1.5 font-mono text-primary"
                >
                  <option value={512}>512</option>
                  <option value={1024}>1024</option>
                  <option value={2048}>2048</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
                <div className="text-muted">Bitrate Neural</div>
                <div className="font-mono text-sm font-bold text-emerald-400">{rvqBitrateKbps.toFixed(2)} kbps</div>
              </div>
              <div className="rounded-xl bg-elevated p-2.5 border border-subtle">
                <div className="text-muted">Compressão vs PCM</div>
                <div className="font-mono text-sm font-bold text-cyan-400">{compressionRatio.toFixed(0)}× menor</div>
              </div>
            </div>
            <MathFormula
              latex={String.raw`m(f) = 2595 \log_{10}\!\left(1 + \frac{f}{700}\right)`}
              display
            />
          </div>
        </div>
      </div>
    </div>
  );
};
