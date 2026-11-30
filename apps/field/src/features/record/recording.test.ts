import { describe, expect, it } from "vitest";

import { formatDuration, pickRecordingMimeType } from "./recording";

describe("pickRecordingMimeType", () => {
  it("prefers Opus in WebM", () => {
    expect(pickRecordingMimeType(() => true)).toBe("audio/webm;codecs=opus");
  });

  it("falls back to plain WebM, then MP4", () => {
    expect(pickRecordingMimeType((type) => type !== "audio/webm;codecs=opus")).toBe("audio/webm");
    expect(pickRecordingMimeType((type) => type === "audio/mp4")).toBe("audio/mp4");
  });

  it("returns null when the browser cannot record any of them", () => {
    expect(pickRecordingMimeType(() => false)).toBeNull();
  });
});

describe("formatDuration", () => {
  it.each([
    [0, "0:00"],
    [999, "0:00"],
    [7000, "0:07"],
    [59_999, "0:59"],
    [65_000, "1:05"],
    [600_000, "10:00"],
  ])("%i ms -> %s", (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });

  it("never shows a negative time", () => {
    expect(formatDuration(-500)).toBe("0:00");
  });
});
