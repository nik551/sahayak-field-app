const MIN_HEIGHT_PX = 10;
const MAX_HEIGHT_PX = 40;

export interface WaveformProps {
  /** One bar per value, each 0 (silence) to 1 (loud). Values outside that range are clamped. */
  levels: readonly number[];
}

/** Live voice bars shown while recording. Decorative: the timer and the button already tell the story. */
export function Waveform({ levels }: WaveformProps) {
  return (
    <div className="sh-field-wave" aria-hidden="true">
      {levels.map((level, index) => {
        const clamped = Math.min(1, Math.max(0, level));
        // The index is a stable key: bars only ever change height, they are never reordered.
        return <i key={index} style={{ height: `${MIN_HEIGHT_PX + clamped * (MAX_HEIGHT_PX - MIN_HEIGHT_PX)}px` }} />;
      })}
    </div>
  );
}
