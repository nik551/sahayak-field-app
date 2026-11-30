import { afterEach, describe, expect, it, vi } from "vitest";

import { createLevelMeter } from "./levelMeter";

function fakeAudioContext(sampleValue: (index: number) => number) {
  const close = vi.fn(() => Promise.resolve());
  class FakeAudioContext {
    createAnalyser() {
      return {
        fftSize: 0,
        getByteTimeDomainData: (samples: Uint8Array) => samples.forEach((_, i) => (samples[i] = sampleValue(i))),
      };
    }
    createMediaStreamSource() {
      return { connect: vi.fn() };
    }
    close = close;
  }
  vi.stubGlobal("AudioContext", FakeAudioContext);
  return { close };
}

describe("createLevelMeter", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("reads 0 for silence (every sample at the 128 midpoint)", () => {
    fakeAudioContext(() => 128);
    expect(createLevelMeter({} as MediaStream)?.read()).toBe(0);
  });

  it("reads close to 1 for a loud signal", () => {
    fakeAudioContext((i) => (i % 2 === 0 ? 0 : 255));
    expect(createLevelMeter({} as MediaStream)?.read()).toBe(1);
  });

  it("closes the audio context when asked", () => {
    const { close } = fakeAudioContext(() => 128);
    createLevelMeter({} as MediaStream)?.close();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("returns null where Web Audio is unavailable (recording still works without the waveform)", () => {
    vi.stubGlobal("AudioContext", undefined);
    expect(createLevelMeter({} as MediaStream)).toBeNull();
  });
});
