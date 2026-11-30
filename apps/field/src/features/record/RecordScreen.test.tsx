import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../App";
import { I18nProvider } from "../../i18n/I18nProvider";
import { CATALOGUES } from "../../i18n/messages";
import { FakeMediaRecorder, installBrowserFakes, type BrowserFakes } from "../../test/browserFakes";

const en = CATALOGUES.en;

function renderApp() {
  return render(
    <I18nProvider>
      <App />
    </I18nProvider>,
  );
}

const recordButton = () => screen.getByRole("button", { name: /Hold to record|Recording, release to stop/ });

async function press(x = 200) {
  await act(async () => {
    fireEvent.pointerDown(recordButton(), { pointerId: 1, clientX: x });
  });
}

async function release(x = 200) {
  await act(async () => {
    fireEvent.pointerUp(recordButton(), { pointerId: 1, clientX: x });
  });
}

describe("record screen", () => {
  let fakes: BrowserFakes;

  beforeEach(() => {
    vi.useFakeTimers();
    fakes = installBrowserFakes();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    fakes.uninstall();
  });

  it("starts idle: a prompt, a hint, no timer and no recording yet", () => {
    renderApp();
    expect(screen.getByText(en.holdToRecord)).toBeTruthy();
    expect(screen.getByText(en.idleHint)).toBeTruthy();
    expect(screen.queryByText(en.lastRecording)).toBeNull();
    expect(fakes.getUserMedia).not.toHaveBeenCalled();
    expect(fakes.getCurrentPosition).not.toHaveBeenCalled(); // no permission prompts until the worker acts
  });

  it("records while held: timer counts up, button turns critical, then the clip can be played back", async () => {
    const { container } = renderApp();

    await press();
    expect(screen.getByText(en.recordingTitle)).toBeTruthy();
    expect(screen.getByText(en.recordingHint)).toBeTruthy();
    expect(recordButton().classList.contains("is-recording")).toBe(true);
    expect(screen.getByText("0:00")).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText("0:02")).toBeTruthy();

    await release();
    expect(screen.getByRole("heading", { name: en.lastRecording })).toBeTruthy();
    expect(container.querySelector("audio[controls]")).not.toBeNull(); // playback: the step's Check
    expect(screen.getByText(/0:02 · \d+ KB · audio\/webm;codecs=opus/)).toBeTruthy();
    expect(recordButton().classList.contains("is-recording")).toBe(false);
    expect(fakes.streams[0]?.released).toBe(true);
  });

  it("asks for the location only once recording has started, and shows it with the clip", async () => {
    renderApp();
    expect(fakes.getCurrentPosition).not.toHaveBeenCalled();
    await press();
    expect(fakes.getCurrentPosition).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    await release();
    expect(screen.getByText(/12\.97160, 77\.59460 \(±15 m\)/)).toBeTruthy();
  });

  it("still saves the recording when location is unavailable, and says so", async () => {
    fakes.failLocation();
    renderApp();
    await press();
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    await release();
    expect(screen.getByRole("heading", { name: en.lastRecording })).toBeTruthy();
    expect(screen.getByText(en.locationUnavailable)).toBeTruthy();
  });

  it("slide left to cancel: the hint changes, nothing is kept, the microphone is freed", async () => {
    renderApp();
    await press(200);
    await act(async () => {
      vi.advanceTimersByTime(1500);
      fireEvent.pointerMove(recordButton(), { pointerId: 1, clientX: 60 });
    });
    expect(screen.getByText(en.cancelHint)).toBeTruthy();

    await release(60);
    expect(screen.queryByText(en.lastRecording)).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull(); // cancelling is a choice, not an error
    expect(fakes.streams[0]?.released).toBe(true);
    expect(screen.getByText(en.holdToRecord)).toBeTruthy();
  });

  it("a quick tap explains itself instead of saving junk", async () => {
    renderApp();
    await press();
    await act(async () => {
      vi.advanceTimersByTime(100);
    });
    await release();
    expect(screen.getByRole("alert").textContent).toBe(en.tooShort);
    expect(screen.queryByText(en.lastRecording)).toBeNull();
  });

  it("explains a blocked microphone", async () => {
    fakes.getUserMedia.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
    renderApp();
    await press();
    expect(screen.getByRole("alert").textContent).toBe(en.micDenied);
    expect(FakeMediaRecorder.instances).toHaveLength(0);
  });

  it("works from the keyboard: Space starts, Space stops", async () => {
    renderApp();
    await act(async () => {
      fireEvent.keyDown(recordButton(), { key: " " });
    });
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(recordButton().classList.contains("is-recording")).toBe(true);
    await act(async () => {
      fireEvent.keyDown(recordButton(), { key: " " });
    });
    expect(screen.getByRole("heading", { name: en.lastRecording })).toBeTruthy();
  });

  it("a second recording replaces the first and frees the first one's memory", async () => {
    renderApp();
    for (let take = 0; take < 2; take++) {
      await press();
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      await release();
    }
    expect(screen.getAllByRole("heading", { name: en.lastRecording })).toHaveLength(1);
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });

  it("attaches a photo next to the recording", async () => {
    const { container } = renderApp();
    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "drain.jpg", { type: "image/jpeg" })] } });
    expect(screen.getByRole("img", { name: en.photoAlt })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: en.removePhoto }));
    expect(screen.getByRole("button", { name: en.addPhoto })).toBeTruthy();
  });

  it("keeps every touch target at least 48px tall", () => {
    const { container } = renderApp();
    // Real pixel sizes need a browser; here we check each control carries the 48px rule (CSS in @sahayak/ui).
    expect(container.querySelector(".sh-rec")).not.toBeNull(); // 136px disc
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio.classList.contains("min-h-12")).toBe(true);
    }
    expect(screen.getByRole("button", { name: en.addPhoto }).classList.contains("sh-btn-lg")).toBe(true);
  });
});
