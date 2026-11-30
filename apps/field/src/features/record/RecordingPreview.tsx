import { useEffect, useState } from "react";

import { useI18n } from "../../i18n/I18nProvider";
import type { GeoFix } from "./location";
import { formatDuration, type Recording } from "./recording";

export interface Capture {
  id: number;
  recording: Recording;
  /** "pending" while GPS is still looking, null if it failed. */
  fix: GeoFix | "pending" | null;
}

/**
 * The last recording with a play button, so the worker (and the developer) can hear what was captured.
 * Temporary: step 2.4 replaces this with the saved-reports list.
 */
export function RecordingPreview({ capture }: { capture: Capture }) {
  const { t } = useI18n();
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(capture.recording.blob);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url); // free the in-memory copy when replaced or unmounted
  }, [capture.recording.blob]);

  const { fix, recording } = capture;
  const kilobytes = Math.max(1, Math.round(recording.blob.size / 1024));

  return (
    <section aria-labelledby="last-recording" className="flex flex-col gap-2">
      <h2 id="last-recording" className="text-field-body font-semibold">
        {t("lastRecording")}
      </h2>
      {audioUrl ? <audio controls src={audioUrl} className="w-full" /> : null}
      <p className="sh-mono text-muted">
        {formatDuration(recording.durationMs)} · {kilobytes} KB · {recording.mimeType}
      </p>
      <p>
        <span className="text-muted">{t("locationLabel")}: </span>
        {fix === "pending" ? (
          t("locating")
        ) : fix ? (
          <span className="sh-mono">
            {fix.lat.toFixed(5)}, {fix.lon.toFixed(5)} (±{Math.round(fix.accuracyM)} m)
          </span>
        ) : (
          t("locationUnavailable")
        )}
      </p>
    </section>
  );
}
