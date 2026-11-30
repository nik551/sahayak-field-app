import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FakeMediaRecorder, FakeStream, installBrowserFakes, type BrowserFakes } from "../../test/browserFakes";
import type { Recording } from "./recording";
import { useRecorder } from "./useRecorder";

describe("useRecorder", () => {
  let fakes: BrowserFakes;

  beforeEach(() => {
    vi.useFakeTimers();
    fakes = installBrowserFakes();
  });

  afterEach(() => {
    vi.useRealTimers();
    fakes.uninstall();
  });

  it("records, then returns the clip with its type, size and length", async () => {
    const { result } = renderHook(() => useRecorder());

    await act(async () => {
      await result.current.start();
    });
    expect(result.current.status).toBe("recording");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.elapsedMs).toBe(2000);

    let recording: Recording | null = null;
    await act(async () => {
      recording = await result.current.stop();
    });
    expect(recording).toMatchObject({ mimeType: "audio/webm;codecs=opus", durationMs: 2000 });
    expect((recording as Recording | null)?.blob.size).toBeGreaterThan(0);
    expect(result.current.status).toBe("idle");
    expect(result.current.elapsedMs).toBe(0);
  });

  it("records Opus at about 16 kbps", async () => {
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    expect(FakeMediaRecorder.instances[0]?.options).toEqual({
      mimeType: "audio/webm;codecs=opus",
      audioBitsPerSecond: 16_000,
    });
  });

  it("releases the microphone after stopping", async () => {
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    await act(async () => {
      await result.current.stop();
    });
    expect(fakes.streams[0]?.released).toBe(true); // the browser's "mic in use" light goes off
  });

  it("throws away a tap that is too short to be a report, and says why", async () => {
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(100);
    });
    let recording: Recording | null = null;
    await act(async () => {
      recording = await result.current.stop();
    });
    expect(recording).toBeNull();
    expect(result.current.error).toBe("too-short");
    expect(fakes.streams[0]?.released).toBe(true);
  });

  it("cancel keeps nothing, frees the microphone, and is not an error", async () => {
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(3000);
      result.current.cancel();
    });
    expect(result.current.status).toBe("idle");
    expect(result.current.error).toBeNull();
    expect(fakes.streams[0]?.released).toBe(true);
  });

  it("reports a blocked microphone", async () => {
    fakes.getUserMedia.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.error).toBe("permission-denied");
    expect(result.current.status).toBe("idle");
  });

  it("reports a missing microphone", async () => {
    fakes.getUserMedia.mockRejectedValueOnce(new DOMException("none", "NotFoundError"));
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.error).toBe("no-microphone");
  });

  it("reports any other failure as a generic one", async () => {
    fakes.getUserMedia.mockRejectedValueOnce(new Error("boom"));
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.error).toBe("failed");
  });

  it("reports an unsupported browser instead of crashing", async () => {
    FakeMediaRecorder.supportedTypes = [];
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.error).toBe("unsupported");
    expect(fakes.getUserMedia).not.toHaveBeenCalled();
  });

  it("clears an old error when a new recording starts", async () => {
    fakes.getUserMedia.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.error).not.toBeNull();
    await act(async () => {
      await result.current.start();
    });
    expect(result.current.error).toBeNull();
  });

  it("ignores a second start while one is already running", async () => {
    const { result } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
      await result.current.start();
    });
    expect(fakes.getUserMedia).toHaveBeenCalledTimes(1);
  });

  it("releasing before the permission prompt is answered records nothing and frees the microphone", async () => {
    let allow: (stream: FakeStream) => void = () => undefined;
    fakes.getUserMedia.mockImplementationOnce(
      () =>
        new Promise<FakeStream>((resolve) => {
          allow = resolve;
        }),
    );
    const { result } = renderHook(() => useRecorder());

    let started: Promise<void> = Promise.resolve();
    act(() => {
      started = result.current.start();
    });
    expect(result.current.status).toBe("requesting");

    let recording: Recording | null = null;
    await act(async () => {
      recording = await result.current.stop(); // finger lifted while the prompt is still open
    });
    expect(recording).toBeNull();

    const lateStream = new FakeStream();
    await act(async () => {
      allow(lateStream); // the user finally clicks "Allow"
      await started;
    });
    expect(lateStream.released).toBe(true); // we do not keep a microphone nobody is using
    expect(result.current.status).toBe("idle");
    expect(FakeMediaRecorder.instances).toHaveLength(0);
  });

  it("frees the microphone if the screen goes away mid-recording", async () => {
    const { result, unmount } = renderHook(() => useRecorder());
    await act(async () => {
      await result.current.start();
    });
    unmount();
    expect(fakes.streams[0]?.released).toBe(true);
  });
});
