export interface GeoFix {
  lat: number;
  lon: number;
  /** How far off the fix might be, in metres. */
  accuracyM: number;
}

// High accuracy uses GPS, which works with no mobile signal. A 30 s old fix is fine for a field report.
const OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: 8000, maximumAge: 30_000 };

/**
 * The phone's current position, or null if it is unavailable, denied, or too slow.
 * Never rejects: a report is worth saving without a location, so callers must not wait on it or fail on it.
 */
export function locate(
  geolocation: Geolocation | undefined = typeof navigator === "undefined" ? undefined : navigator.geolocation,
): Promise<GeoFix | null> {
  if (!geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude, accuracyM: coords.accuracy }),
      () => resolve(null),
      OPTIONS,
    );
  });
}
