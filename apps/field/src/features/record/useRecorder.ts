import { useCallback, useEffect, useRef, useState } from "react";

import { createLevelMeter, type LevelMeter } from "./levelMeter";
import { LEVEL_BARS, MIN_RECORDING_MS, pickRecordingMimeType, type Recording } from "./recording";

export type RecorderStatus = "idle" | "requesting" | "recording";
export type RecorderError = "unsupported" | "permission-denied" | "no-microphone" | "failed" | "too-short";

const TICK_MS = 100; // how often the timer and waveform refresh
const AUDIO_BITS_PER_SECOND = 16_000;
const SILENT_LEVELS = (): number[] => new Array<number>(LEVEL_BARS).fill(0);

interface Session {
  recorder: MediaRecorder;
  stream: MediaStream;
  chunks: Blob[];
  mimeType: string;
  startedAt: number;
  tick: ReturnType<typeof setInterval>;
  meter: LevelMeter | null;
  stopping: boolean;
}

function errorFromCause(cause: unknown): RecorderError {
  const name = cause instanceof DOMException ? cause.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "permission-denied";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "no-microphone";
  }
  return "failed";
}

/**
 * Records one voice clip at a time from the microphone.
 *
 * The press can end before the browser has even finished asking for permission (a quick tap, or the user
 * hesitating at the prompt). That case is handled: nothing is recorded and the microphone is released.
 */
export function useRecorder() {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [levels, setLevels] = useState<number[]>(SILENT_LEVELS);
  const [error, setError] = useState<RecorderError | null>(null);

  // Refs hold what event handlers must read without going stale between renders.
  const statusRef = useRef<RecorderStatus>("idle");
  const sessionRef = useRef<Session | null>(null);
  const abortedRef = useRef(false); // set when the press ended while the permission prompt was still open

  const changeStatus = useCallback((next: RecorderStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  /** Free the microphone, the timers and the audio context. Safe to call twice. */
  const release = useCallback(() => {
    const session = sessionRef.current;
    if (!session) {
      return;
    }
    clearInterval(session.tick);
    session.stream.getTracks().forEach((track) => track.stop()); // turns the browser's "mic in use" light off
    session.meter?.close();
    sessionRef.current = null;
    setElapsedMs(0);
    setLevels(SILENT_LEVELS());
  }, []);

  useEffect(
    () => () => {
      abortedRef.current = true;
      release();
    },
    [release],
  );

  const start = useCallback(async (): Promise<void> => {
    if (statusRef.current !== "idle") {
      return;
    }
    setError(null);
    const mimeType = pickRecordingMimeType();
    if (!navigator.mediaDevices?.getUserMedia || mimeType === null) {
      setError("unsupported");
      return;
    }

    abortedRef.current = false;
    changeStatus("requesting");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (cause) {
      changeStatus("idle");
      setError(errorFromCause(cause));
      return;
    }

    if (abortedRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      changeStatus("idle");
      return;
    }

    try {
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: AUDIO_BITS_PER_SECOND });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      const meter = createLevelMeter(stream);
      const startedAt = Date.now();
      const tick = setInterval(() => {
        setElapsedMs(Date.now() - startedAt);
        if (meter) {
          const level = meter.read();
          setLevels((previous) => [...previous.slice(1), level]); // scroll the bars left
        }
      }, TICK_MS);
      recorder.start();
      sessionRef.current = { recorder, stream, chunks, mimeType, startedAt, tick, meter, stopping: false };
      changeStatus("recording");
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      changeStatus("idle");
      setError("failed");
    }
  }, [changeStatus]);

  /** Finish and return the recording, or null if there was nothing worth keeping. */
  const stop = useCallback((): Promise<Recording | null> => {
    if (statusRef.current === "requesting") {
      abortedRef.current = true;
      return Promise.resolve(null);
    }
    const session = sessionRef.current;
    if (statusRef.current !== "recording" || !session || session.stopping) {
      return Promise.resolve(null);
    }
    session.stopping = true;
    return new Promise((resolve) => {
      session.recorder.onstop = () => {
        const durationMs = Date.now() - session.startedAt;
        release();
        changeStatus("idle");
        if (durationMs < MIN_RECORDING_MS) {
          setError("too-short");
          resolve(null);
          return;
        }
        const mimeType = session.recorder.mimeType || session.mimeType;
        resolve({ blob: new Blob(session.chunks, { type: mimeType }), mimeType, durationMs });
      };
      session.recorder.stop();
    });
  }, [changeStatus, release]);

  /** Throw the recording away (slid to cancel, Escape, or the system took the touch). */
  const cancel = useCallback((): void => {
    if (statusRef.current === "requesting") {
      abortedRef.current = true;
      return;
    }
    const session = sessionRef.current;
    if (statusRef.current !== "recording" || !session || session.stopping) {
      return;
    }
    session.stopping = true;
    session.recorder.onstop = () => {
      release();
      changeStatus("idle");
    };
    session.recorder.stop();
  }, [changeStatus, release]);

  return { status, elapsedMs, levels, error, start, stop, cancel };
}
