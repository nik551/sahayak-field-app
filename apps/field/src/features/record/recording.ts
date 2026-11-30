/** A finished voice recording, still in memory. Step 2.4 saves it to IndexedDB. */
export interface Recording {
  blob: Blob;
  mimeType: string;
  durationMs: number;
}

/** A tap shorter than this is an accident, not a report. */
export const MIN_RECORDING_MS = 400;

/** Number of bars in the live waveform. */
export const LEVEL_BARS = 14;

// Opus in WebM at ~16 kbps is the target (small on slow 3G). MP4 is the fallback for browsers without WebM.
const MIME_TYPE_PREFERENCE = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

function browserSupports(mimeType: string): boolean {
  return typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimeType);
}

/** The best audio format this browser can record, or null if it cannot record audio at all. */
export function pickRecordingMimeType(isSupported: (mimeType: string) => boolean = browserSupports): string | null {
  return MIME_TYPE_PREFERENCE.find(isSupported) ?? null;
}

/** 7000 -> "0:07", 65000 -> "1:05". */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const seconds = totalSeconds % 60;
  return `${Math.floor(totalSeconds / 60)}:${String(seconds).padStart(2, "0")}`;
}
