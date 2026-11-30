import type { GeoFix } from "../features/record/location";

/** Where a report is on its way to the server. Only "queued" exists until sending is built (step 2.6). */
export type SyncStatus = "queued" | "sending" | "sent" | "failed";

/**
 * "pending": GPS is still looking. "found": `location` is set. "unavailable": it was denied, timed out, or the
 * app closed before GPS answered. A bare null `location` cannot tell these apart, so we keep the state.
 */
export type LocationStatus = "pending" | "found" | "unavailable";

/** A report as stored on the phone (IndexedDB). It is written BEFORE anything is sent anywhere. */
export interface StoredReport {
  /** UUIDv4 made on the phone. The server upserts on it, so a retried send never creates a duplicate. */
  id: string;
  /** When recording began, in epoch milliseconds (UTC, from the phone's clock). Shown in IST, 24-hour. */
  createdAt: number;
  /** BCP-47 code of the language the worker speaks, e.g. "kn-IN": tells speech-to-text what to expect. */
  lang: string;
  durationMs: number;
  audio: Blob;
  audioMimeType: string;
  photo: Blob | null;
  location: GeoFix | null;
  locationStatus: LocationStatus;
  status: SyncStatus;
  /** How many times sending has been tried (exponential backoff uses it later). */
  attempts: number;
  lastError: string | null;
}
