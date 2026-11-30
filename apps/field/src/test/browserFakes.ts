// jsdom has no microphone, MediaRecorder, GPS or object URLs. These fakes stand in for them in tests,
// so we can check OUR logic (permissions, timing, cleanup). They cannot prove a real microphone works:
// that needs a real browser (see LEARNING.md).
import { vi } from "vitest";

export class FakeTrack {
  stopped = false;
  stop() {
    this.stopped = true;
  }
}

export class FakeStream {
  readonly tracks = [new FakeTrack()];
  getTracks() {
    return this.tracks;
  }
  get released(): boolean {
    return this.tracks.every((track) => track.stopped);
  }
}

export class FakeMediaRecorder {
  static supportedTypes: string[] = [];
  static instances: FakeMediaRecorder[] = [];
  static isTypeSupported(mimeType: string): boolean {
    return FakeMediaRecorder.supportedTypes.includes(mimeType);
  }

  readonly mimeType: string;
  options: { mimeType?: string; audioBitsPerSecond?: number } | undefined;
  state: "inactive" | "recording" = "inactive";
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;

  constructor(
    readonly stream: FakeStream,
    options?: { mimeType?: string; audioBitsPerSecond?: number },
  ) {
    this.options = options;
    this.mimeType = options?.mimeType ?? "";
    FakeMediaRecorder.instances.push(this);
  }

  start() {
    this.state = "recording";
  }

  /** Like the real one: hands over the recorded data, then reports that it stopped. */
  stop() {
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob(["fake-audio-bytes"], { type: this.mimeType }) });
    this.onstop?.();
  }
}

type PositionCallback = (position: { coords: { latitude: number; longitude: number; accuracy: number } }) => void;

export interface BrowserFakes {
  getUserMedia: ReturnType<typeof vi.fn>;
  streams: FakeStream[];
  getCurrentPosition: ReturnType<typeof vi.fn>;
  /** Make the next GPS lookup fail (permission denied, timeout). */
  failLocation: () => void;
  uninstall: () => void;
}

export function installBrowserFakes(): BrowserFakes {
  const streams: FakeStream[] = [];
  const getUserMedia = vi.fn(() => {
    const stream = new FakeStream();
    streams.push(stream);
    return Promise.resolve(stream);
  });

  FakeMediaRecorder.supportedTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  FakeMediaRecorder.instances = [];
  vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia }, configurable: true });

  let locationWorks = true;
  const getCurrentPosition = vi.fn((onSuccess: PositionCallback, onError: () => void) => {
    if (locationWorks) {
      onSuccess({ coords: { latitude: 12.9716, longitude: 77.5946, accuracy: 15 } });
    } else {
      onError();
    }
  });
  Object.defineProperty(navigator, "geolocation", { value: { getCurrentPosition }, configurable: true });

  // jsdom does not implement object URLs (used to play the recording and show the photo thumbnail).
  URL.createObjectURL = vi.fn(() => "blob:fake-url");
  URL.revokeObjectURL = vi.fn();

  return {
    getUserMedia,
    streams,
    getCurrentPosition,
    failLocation: () => {
      locationWorks = false;
    },
    uninstall: () => {
      vi.unstubAllGlobals();
      Reflect.deleteProperty(navigator, "mediaDevices");
      Reflect.deleteProperty(navigator, "geolocation");
    },
  };
}
