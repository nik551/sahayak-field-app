import { RecordButton, Waveform } from "@sahayak/ui";
import { useEffect, useRef, useState } from "react";

import { useI18n } from "../../i18n/I18nProvider";
import type { MessageKey } from "../../i18n/messages";
import { locate, type GeoFix } from "./location";
import { PhotoPicker } from "./PhotoPicker";
import { formatDuration } from "./recording";
import { RecordingPreview, type Capture } from "./RecordingPreview";
import { useRecorder, type RecorderError } from "./useRecorder";

const ERROR_MESSAGE: Record<RecorderError, MessageKey> = {
  "permission-denied": "micDenied",
  "no-microphone": "noMicrophone",
  unsupported: "recordUnsupported",
  failed: "recordFailed",
  "too-short": "tooShort",
};

/** The field app's one screen for now: hold to record, add a photo, hear it back. */
export function RecordScreen() {
  const { t } = useI18n();
  const recorder = useRecorder();
  const [cancelling, setCancelling] = useState(false);
  const [capture, setCapture] = useState<Capture | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const pendingFix = useRef<Promise<GeoFix | null> | null>(null);
  const nextId = useRef(1);

  const isRecording = recorder.status === "recording";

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
    const id = nextId.current++;
    setCapture({ id, recording, fix: "pending" });
    // The recording appears at once; the location fills in when GPS answers (or fails).
    void pendingFix.current?.then((fix) => setCapture((current) => (current?.id === id ? { ...current, fix } : current)));
  }

  const hint = cancelling ? "cancelHint" : isRecording ? "recordingHint" : "idleHint";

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
          onPressStart={() => void recorder.start()}
          onPressEnd={(cancelled) => void handlePressEnd(cancelled)}
          onCancelIntentChange={setCancelling}
        />
        <div className="sh-rec-title">{isRecording ? t("recordingTitle") : t("holdToRecord")}</div>
        <div className="sh-rec-hint">{t(hint)}</div>

        {recorder.error ? (
          <p role="alert" className="text-center text-critical">
            {t(ERROR_MESSAGE[recorder.error])}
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

      {capture ? <RecordingPreview capture={capture} /> : null}
    </div>
  );
}
