import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../App";
import { db } from "../../db/db";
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

// Found by its class, not its name: the name changes with the language and with recording state.
const recordButton = () => document.querySelector("button.sh-rec") as HTMLButtonElement;
const latestHeading = () => screen.findByRole("heading", { name: new RegExp(en.latestReport) });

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

/** Hold for `ms`, then let go. */
async function recordClip(ms = 1500) {
  await press();
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
  await release();
}

describe("record screen", () => {
  let fakes: BrowserFakes;

  beforeEach(async () => {
    // Only fake what the recorder uses. IndexedDB needs the real setTimeout/setImmediate, or it would hang.
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
    fakes = installBrowserFakes();
    localStorage.clear();
    await db.open();
    await db.reports.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    fakes.uninstall();
  });

  it("starts idle with an empty list: a prompt, a hint, and 'no reports yet'", async () => {
    renderApp();
    expect(screen.getByText(en.holdToRecord)).toBeTruthy();
    expect(screen.getByText(en.idleHint)).toBeTruthy();
    expect(await screen.findByText(en.noReportsYet)).toBeTruthy();
    expect(screen.queryByRole("heading", { name: new RegExp(en.latestReport) })).toBeNull();
    expect(fakes.getUserMedia).not.toHaveBeenCalled();
    expect(fakes.getCurrentPosition).not.toHaveBeenCalled(); // no permission prompts until the worker acts
  });

  it("records while held: timer counts up and the button turns critical", async () => {
    renderApp();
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
    expect(fakes.streams[0]?.released).toBe(true);
  });

  it("saves the report on the phone the moment the button is released, and plays it back from storage", async () => {
    const { container } = renderApp();
    await recordClip(2000);

    expect(await latestHeading()).toBeTruthy();
    expect(container.querySelector("audio[controls]")).not.toBeNull();

    const stored = await db.reports.toArray();
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ status: "queued", durationMs: 2000, lang: "en-IN", audioMimeType: "audio/webm;codecs=opus" });
    expect(stored[0]?.audio.size).toBeGreaterThan(0);
  });

  it("THE CHECK: reload the app and the report is still there", async () => {
    const first = renderApp();
    await recordClip(2000);
    await latestHeading();
    first.unmount(); // closing the page: everything in memory is gone

    renderApp(); // opening it again: only what is in IndexedDB can come back
    expect(await latestHeading()).toBeTruthy();
    expect(await screen.findByText(/0:02 · \d+ KB/)).toBeTruthy(); // its row in the list
    expect(screen.getByRole("list", { name: en.onThisPhone }).children).toHaveLength(1);
    expect(await db.reports.count()).toBe(1);
  });

  it("lists every saved report, newest first, and counts them in the badge", async () => {
    renderApp();
    await recordClip(1000);
    expect(await screen.findByText(`Saved on phone · 1`)).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(60_000); // a minute later
    });
    await recordClip(3000);
    expect(await screen.findByText(`Saved on phone · 2`)).toBeTruthy();

    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]?.textContent).toContain("0:03"); // newest first
    expect(rows[1]?.textContent).toContain("0:01");
    expect(screen.getAllByRole("heading", { name: new RegExp(en.latestReport) })).toHaveLength(1);
  });

  it("adds the location to the saved report when GPS answers, without delaying the save", async () => {
    renderApp();
    expect(fakes.getCurrentPosition).not.toHaveBeenCalled();
    await recordClip(1000);
    expect(fakes.getCurrentPosition).toHaveBeenCalledTimes(1);

    expect(await screen.findByText(/12\.97160, 77\.59460 \(±15 m\)/)).toBeTruthy();
    expect((await db.reports.toArray())[0]).toMatchObject({
      locationStatus: "found",
      location: { lat: 12.9716, lon: 77.5946, accuracyM: 15 },
    });
  });

  it("still saves the report when location is unavailable, and says so", async () => {
    fakes.failLocation();
    renderApp();
    await recordClip(1000);
    expect(await screen.findByText(en.locationUnavailable)).toBeTruthy();
    expect((await db.reports.toArray())[0]).toMatchObject({ locationStatus: "unavailable", location: null });
  });

  it("stores which language was spoken", async () => {
    renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "മലയാളം" }));
    await recordClip(1000);
    await waitFor(async () => expect(await db.reports.count()).toBe(1)); // the heading is in Malayalam now
    expect((await db.reports.toArray())[0]?.lang).toBe("ml-IN");
  });

  it("saves a photo with the report it was taken for, then clears the picker", async () => {
    const { container } = renderApp();
    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["jpeg-bytes"], "drain.jpg", { type: "image/jpeg" })] } });
    expect(screen.getByRole("img", { name: en.photoAlt })).toBeTruthy();

    await recordClip(1000);
    await latestHeading();

    expect((await db.reports.toArray())[0]?.photo?.size).toBe("jpeg-bytes".length);
    expect(screen.getByRole("button", { name: en.addPhoto })).toBeTruthy(); // the next report starts without it
  });

  it("slide left to cancel: nothing is saved and the microphone is freed", async () => {
    renderApp();
    await press(200);
    await act(async () => {
      vi.advanceTimersByTime(1500);
      fireEvent.pointerMove(recordButton(), { pointerId: 1, clientX: 60 });
    });
    expect(screen.getByText(en.cancelHint)).toBeTruthy();

    await release(60);
    expect(await db.reports.count()).toBe(0);
    expect(screen.queryByRole("alert")).toBeNull(); // cancelling is a choice, not an error
    expect(fakes.streams[0]?.released).toBe(true);
    expect(screen.getByText(en.holdToRecord)).toBeTruthy();
  });

  it("a quick tap explains itself and saves nothing", async () => {
    renderApp();
    await press();
    await act(async () => {
      vi.advanceTimersByTime(100);
    });
    await release();
    expect(screen.getByRole("alert").textContent).toBe(en.tooShort);
    expect(await db.reports.count()).toBe(0);
  });

  it("explains a blocked microphone", async () => {
    fakes.getUserMedia.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
    renderApp();
    await press();
    expect(screen.getByRole("alert").textContent).toBe(en.micDenied);
    expect(FakeMediaRecorder.instances).toHaveLength(0);
  });

  it("says so, and keeps nothing, when the phone cannot store the report (for example out of space)", async () => {
    vi.spyOn(db.reports, "add").mockRejectedValueOnce(new DOMException("full", "QuotaExceededError"));
    renderApp();
    await recordClip(1000);
    expect((await screen.findByRole("alert")).textContent).toBe(en.saveFailed);
    expect(await db.reports.count()).toBe(0);
    expect(screen.queryByText(/Saved on phone · /)).toBeNull(); // never claims it kept what it did not
  });

  it("tells the worker, and turns the button off, when the browser blocks on-phone storage", async () => {
    vi.spyOn(db, "open").mockRejectedValueOnce(new Error("IndexedDB blocked"));
    renderApp();
    expect((await screen.findByRole("alert")).textContent).toBe(en.storageUnavailable);
    expect((recordButton() as HTMLButtonElement).disabled).toBe(true);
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
    expect(await latestHeading()).toBeTruthy();
  });

  it("settles a location that was still pending when the app was last closed", async () => {
    await db.reports.add({
      id: "stale",
      createdAt: Date.now() - 60_000,
      lang: "en-IN",
      durationMs: 3000,
      audio: new Blob(["x"], { type: "audio/webm" }),
      audioMimeType: "audio/webm",
      photo: null,
      location: null,
      locationStatus: "pending",
      status: "queued",
      attempts: 0,
      lastError: null,
    });
    renderApp();
    await waitFor(() => expect(screen.getByText(en.locationUnavailable)).toBeTruthy());
    expect(screen.queryByText(en.locating)).toBeNull();
  });

  it("keeps every touch target at least 48px tall", async () => {
    const { container } = renderApp();
    expect(container.querySelector(".sh-rec")).not.toBeNull(); // 136px disc
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio.classList.contains("min-h-12")).toBe(true);
    }
    expect(screen.getByRole("button", { name: en.addPhoto }).classList.contains("sh-btn-lg")).toBe(true);
    await screen.findByText(en.noReportsYet);
  });
});
