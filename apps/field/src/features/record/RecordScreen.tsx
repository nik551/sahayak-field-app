import { RecordButton, Waveform } from "@sahayak/ui";
import { useEffect, useRef, useState } from "react";

import { attachLocation, saveReport } from "../../db/reports";
import type { StoredReport } from "../../db/types";
import type { StorageStatus } from "../../db/useStorageStatus";
import { useI18n } from "../../i18n/I18nProvider";
import { SPEECH_LANGUAGE_CODES, type MessageKey } from "../../i18n/messages";
import { LatestReport } from "./LatestReport";
import { locate, type GeoFix } from "./location";
import { PhotoPicker } from "./PhotoPicker";
import { formatDuration } from "./recording";
import { ReportList } from "./ReportList";
import { useRecorder, type RecorderError } from "./useRecorder";

const ERROR_MESSAGE: Record<RecorderError, MessageKey> = {
  "permission-denied": "micDenied",
  "no-microphone": "noMicrophone",
  unsupported: "recordUnsupported",
  failed: "recordFailed",
  "too-short": "tooShort",
};

interface RecordScreenProps {
  /** Reports saved on the phone, newest first; undefined while the first read is loading. */
  reports: readonly StoredReport[] | undefined;
  storage: StorageStatus;
}

/** The field app's one screen for now: hold to record, add a photo, see what is saved on the phone. */
export function RecordScreen({ reports, storage }: RecordScreenProps) {
  const { t, language } = useI18n();
  const recorder = useRecorder();
  const [cancelling, setCancelling] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const pendingFix = useRef<Promise<GeoFix | null> | null>(null);

  const isRecording = recorder.status === "recording";
  const storageUnavailable = storage === "unavailable";

  // Ask for GPS only once recording has actually started, so the first press does not throw two permission
  // prompts (microphone and location) at the worker at the same time.
  useEffect(() => {
    if (isRecording) {
      pendingFix.current = locate();
    }
  }, [isRecording]);

  async function handlePressEnd(cancelled: boolean) {
    if (cancelled) {
      recorder.cancel();
      return;
    }
    const recording = await recorder.stop();
    if (!recording) {
      return;
    }
    try {
      // Saved to the phone first, before GPS or anything else is waited for.
      const saved = await saveReport({ recording, photo, lang: SPEECH_LANGUAGE_CODES[language] });
      setSaveFailed(false);
      setPhoto(null); // the photo belongs to the report it was saved with
      // The report is already safe; its location is added when GPS answers (or recorded as unavailable).
      const fix = pendingFix.current ?? Promise.resolve(null);
      void fix.then((location) => attachLocation(saved.id, location));
    } catch {
      setSaveFailed(true); // e.g. the phone is out of space: say so, never pretend it was kept
    }
  }

  const hint = cancelling ? "cancelHint" : isRecording ? "recordingHint" : "idleHint";
  const message = storageUnavailable
    ? t("storageUnavailable")
    : saveFailed
      ? t("saveFailed")
      : recorder.error
        ? t(ERROR_MESSAGE[recorder.error])
        : null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-center gap-3">
        {/* Fixed height so the button never moves under the worker's finger when the timer appears. */}
        <div className="flex h-20 flex-col items-center justify-center gap-1" aria-hidden={!isRecording}>
          {isRecording ? (
            <>
              <div className="sh-timer">{formatDuration(recorder.elapsedMs)}</div>
              <Waveform levels={recorder.levels} />
            </>
          ) : null}
        </div>

        <RecordButton
          recording={isRecording}
          idleLabel={t("holdToRecordLabel")}
          recordingLabel={t("recordingLabel")}
          disabled={storageUnavailable}
          onPressStart={() => void recorder.start()}
          onPressEnd={(cancelled) => void handlePressEnd(cancelled)}
          onCancelIntentChange={setCancelling}
        />
        <div className="sh-rec-title">{isRecording ? t("recordingTitle") : t("holdToRecord")}</div>
        <div className="sh-rec-hint">{t(hint)}</div>

        {message ? (
          <p role="alert" className="text-center text-critical">
            {message}
          </p>
        ) : null}
      </div>

      <PhotoPicker
        photo={photo}
        onChange={setPhoto}
        addLabel={t("addPhoto")}
        removeLabel={t("removePhoto")}
        altText={t("photoAlt")}
      />

      {reports?.[0] ? <LatestReport report={reports[0]} /> : null}
      <ReportList reports={reports} />
    </div>
  );
}
