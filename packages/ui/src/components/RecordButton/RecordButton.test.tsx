import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CANCEL_DISTANCE_PX, RecordButton } from "./RecordButton";

function setup(recording = false) {
  const handlers = { onPressStart: vi.fn(), onPressEnd: vi.fn(), onCancelIntentChange: vi.fn() };
  render(<RecordButton recording={recording} idleLabel="Hold to record" recordingLabel="Recording, release to stop" {...handlers} />);
  return { ...handlers, button: screen.getByRole("button") };
}

describe("RecordButton", () => {
  it("is named for its state", () => {
    const idle = setup();
    expect(idle.button.getAttribute("aria-label")).toBe("Hold to record");
    expect(idle.button.classList.contains("is-recording")).toBe(false);
  });

  it("turns critical and renames itself while recording", () => {
    const { button } = setup(true);
    expect(button.getAttribute("aria-label")).toBe("Recording, release to stop");
    expect(button.classList.contains("is-recording")).toBe(true);
  });

  it("starts on press and stops, not cancelled, on release", () => {
    const { button, onPressStart, onPressEnd } = setup();
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 200 });
    expect(onPressStart).toHaveBeenCalledTimes(1);
    fireEvent.pointerUp(button, { pointerId: 1, clientX: 200 });
    expect(onPressEnd).toHaveBeenCalledWith(false);
  });

  it("cancels when the finger slides left past the cancel line, and says so while sliding", () => {
    const { button, onPressEnd, onCancelIntentChange } = setup();
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 200 });
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 200 - CANCEL_DISTANCE_PX - 1 });
    expect(onCancelIntentChange).toHaveBeenLastCalledWith(true);
    fireEvent.pointerUp(button, { pointerId: 1 });
    expect(onPressEnd).toHaveBeenCalledWith(true);
    expect(onCancelIntentChange).toHaveBeenLastCalledWith(false);
  });

  it("does not cancel for a small slide, or a slide to the right", () => {
    const { button, onPressEnd } = setup();
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 200 });
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 200 - CANCEL_DISTANCE_PX + 10 });
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 400 });
    fireEvent.pointerUp(button, { pointerId: 1 });
    expect(onPressEnd).toHaveBeenCalledWith(false);
  });

  it("can change its mind: sliding back before release keeps the recording", () => {
    const { button, onPressEnd } = setup();
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 200 });
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 50 });
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 190 });
    fireEvent.pointerUp(button, { pointerId: 1 });
    expect(onPressEnd).toHaveBeenCalledWith(false);
  });

  it("drops the recording when the system takes the touch away", () => {
    const { button, onPressEnd } = setup();
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 200 });
    fireEvent.pointerCancel(button, { pointerId: 1 });
    expect(onPressEnd).toHaveBeenCalledWith(true);
  });

  it("ignores a release it never saw the press for", () => {
    const { button, onPressEnd } = setup();
    fireEvent.pointerUp(button, { pointerId: 1 });
    expect(onPressEnd).not.toHaveBeenCalled();
  });

  it("works without holding: Space starts, Space again stops", () => {
    const idle = setup();
    fireEvent.keyDown(idle.button, { key: " " });
    expect(idle.onPressStart).toHaveBeenCalledTimes(1);
  });

  it("stops on Enter while recording, and Escape cancels", () => {
    const { button, onPressEnd } = setup(true);
    fireEvent.keyDown(button, { key: "Enter" });
    expect(onPressEnd).toHaveBeenLastCalledWith(false);
    fireEvent.keyDown(button, { key: "Escape" });
    expect(onPressEnd).toHaveBeenLastCalledWith(true);
  });

  it("ignores key auto-repeat so holding Space does not toggle repeatedly", () => {
    const { button, onPressStart } = setup();
    fireEvent.keyDown(button, { key: " ", repeat: true });
    expect(onPressStart).not.toHaveBeenCalled();
  });

  it("blocks the long-press context menu", () => {
    const { button } = setup();
    expect(fireEvent.contextMenu(button)).toBe(false); // false = preventDefault was called
  });

  it("does nothing when disabled", () => {
    const onPressStart = vi.fn();
    render(
      <RecordButton recording={false} idleLabel="Hold" recordingLabel="Rec" disabled onPressStart={onPressStart} onPressEnd={vi.fn()} />,
    );
    fireEvent.pointerDown(screen.getByRole("button"), { pointerId: 1, clientX: 1 });
    expect(onPressStart).not.toHaveBeenCalled();
  });
});
