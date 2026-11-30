export interface LevelMeter {
  /** Current loudness, 0 (silence) to 1 (loud). */
  read: () => number;
  close: () => void;
}

/**
 * Measures how loud the microphone is right now, for the live waveform.
 * Returns null where Web Audio is unavailable: the waveform is nice to have, recording must not depend on it.
 */
export function createLevelMeter(stream: MediaStream): LevelMeter | null {
  const AudioContextClass =
    window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) {
    return null;
  }
  try {
    const context = new AudioContextClass();
    const analyser = context.createAnalyser();
    analyser.fftSize = 256;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    return {
      read() {
        analyser.getByteTimeDomainData(samples); // waveform samples, 128 = silence
        let sumOfSquares = 0;
        for (const sample of samples) {
          const centred = (sample - 128) / 128;
          sumOfSquares += centred * centred;
        }
        // Root-mean-square is the loudness; speech is quiet next to full scale, so boost it to fill the bars.
        return Math.min(1, Math.sqrt(sumOfSquares / samples.length) * 4);
      },
      close() {
        void context.close();
      },
    };
  } catch {
    return null;
  }
}
