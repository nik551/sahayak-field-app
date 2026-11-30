import { describe, expect, it, vi } from "vitest";

import { locate } from "./location";

describe("locate", () => {
  it("returns the position with its accuracy", async () => {
    const geolocation = {
      getCurrentPosition: vi.fn((onSuccess: (position: unknown) => void) =>
        onSuccess({ coords: { latitude: 13.0358, longitude: 77.5946, accuracy: 22 } }),
      ),
    } as unknown as Geolocation;
    await expect(locate(geolocation)).resolves.toEqual({ lat: 13.0358, lon: 77.5946, accuracyM: 22 });
  });

  it("asks for GPS-quality accuracy with a timeout, so a report never waits forever", async () => {
    const getCurrentPosition = vi.fn((onSuccess: (position: unknown) => void, _onError?: unknown, _options?: PositionOptions) =>
      onSuccess({ coords: { latitude: 1, longitude: 2, accuracy: 3 } }),
    );
    await locate({ getCurrentPosition } as unknown as Geolocation);
    expect(getCurrentPosition.mock.calls[0]?.[2]).toMatchObject({ enableHighAccuracy: true, timeout: 8000 });
  });

  it("resolves null, never rejects, when the position is denied or times out", async () => {
    const geolocation = {
      getCurrentPosition: vi.fn((_ok: unknown, onError: () => void) => onError()),
    } as unknown as Geolocation;
    await expect(locate(geolocation)).resolves.toBeNull();
  });

  it("resolves null when the browser has no geolocation", async () => {
    await expect(locate(undefined)).resolves.toBeNull();
  });
});
