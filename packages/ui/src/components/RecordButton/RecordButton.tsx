import { Mic } from "lucide-react";
import { useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

/** How far (px) a finger must slide left, from where it pressed, to mean "cancel". */
export const CANCEL_DISTANCE_PX = 80;

export interface RecordButtonProps {
  /** True while a recording is in progress (turns the disc from saffron to critical). */
  recording: boolean;
  /** Accessible name while idle, in the UI language (e.g. "Hold to record"). */
  idleLabel: string;
  /** Accessible name while recording (e.g. "Recording, release to stop"). */
  recordingLabel: string;
  disabled?: boolean;
  /** Finger down (or Space/Enter pressed while idle): start recording. */
  onPressStart: () => void;
  /** Finger up, or Space/Enter pressed again: stop. `cancelled` is true if the finger slid left, or on Escape. */
  onPressEnd: (cancelled: boolean) => void;
  /** Fires when the finger crosses the cancel line, so the screen can change its hint ("Release to cancel"). */
  onCancelIntentChange?: (cancelling: boolean) => void;
}

/**
 * The field app's one main action: hold to record, release to save (the WhatsApp voice-note gesture).
 * Pointer Events cover touch and mouse. Keyboard users cannot "hold", so Space or Enter toggles instead.
 */
export function RecordButton({
  recording,
  idleLabel,
  recordingLabel,
  disabled = false,
  onPressStart,
  onPressEnd,
  onCancelIntentChange,
}: RecordButtonProps) {
  const pressStartX = useRef<number | null>(null);
  const cancelling = useRef(false);

  function setCancelling(next: boolean) {
    if (cancelling.current !== next) {
      cancelling.current = next;
      onCancelIntentChange?.(next);
    }
  }

  function finishPress(cancelled: boolean) {
    pressStartX.current = null;
    setCancelling(false);
    onPressEnd(cancelled);
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (disabled || pressStartX.current !== null) {
      return;
    }
    // Capture keeps pointermove/up coming to this button even after the finger slides off it.
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pressStartX.current = event.clientX;
    setCancelling(false);
    onPressStart();
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (pressStartX.current !== null) {
      setCancelling(event.clientX - pressStartX.current < -CANCEL_DISTANCE_PX);
    }
  }

  function handlePointerUp() {
    if (pressStartX.current !== null) {
      finishPress(cancelling.current);
    }
  }

  function handlePointerCancel() {
    // The system took the touch (incoming call, gesture): drop the recording rather than keep a fragment.
    if (pressStartX.current !== null) {
      finishPress(true);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) {
      return;
    }
    if (event.key === "Escape" && recording) {
      event.preventDefault();
      onPressEnd(true);
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault(); // also stops the browser firing a click
      if (!event.repeat) {
        if (recording) {
          onPressEnd(false);
        } else {
          onPressStart();
        }
      }
    }
  }

  function blockContextMenu(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault(); // a long press must not open the phone's context menu
  }

  return (
    <button
      type="button"
      className={`sh-rec touch-none select-none ${recording ? "is-recording" : ""}`}
      aria-label={recording ? recordingLabel : idleLabel}
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      onContextMenu={blockContextMenu}
    >
      <Mic strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
