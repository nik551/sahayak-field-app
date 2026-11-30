import { useLiveQuery } from "dexie-react-hooks";

import type { GeoFix } from "../features/record/location";
import type { Recording } from "../features/record/recording";
import { db, type SahayakDb } from "./db";
import type { StoredReport } from "./types";

export interface NewReport {
  recording: Recording;
  photo: Blob | null;
  /** BCP-47 code of the language being spoken, e.g. "ml-IN". */
  lang: string;
}

/**
 * Save a report on the phone. This is the first thing that happens when the worker lets go of the button:
 * it never waits for GPS or the network. Location is added afterwards with `attachLocation`.
 */
export async function saveReport(input: NewReport, database: SahayakDb = db): Promise<StoredReport> {
  const report: StoredReport = {
    id: crypto.randomUUID(),
    createdAt: Date.now() - input.recording.durationMs, // when the worker started speaking
    lang: input.lang,
    durationMs: input.recording.durationMs,
    audio: input.recording.blob,
    audioMimeType: input.recording.mimeType,
    photo: input.photo,
    location: null,
    locationStatus: "pending",
    status: "queued",
    attempts: 0,
    lastError: null,
  };
  await database.reports.add(report); // add (not put): a UUID clash must fail loudly, never overwrite a report
  return report;
}

/** Record what GPS found: a fix, or null if it could not get one. */
export async function attachLocation(id: string, fix: GeoFix | null, database: SahayakDb = db): Promise<void> {
  await database.reports.update(id, fix ? { location: fix, locationStatus: "found" } : { locationStatus: "unavailable" });
}

/**
 * Reports still waiting for GPS when the app was last closed will never get it. Mark them unavailable so the
 * screen does not say "Finding your location…" forever. Call once at start-up, before any new recording.
 */
export async function settleStaleLocations(database: SahayakDb = db): Promise<void> {
  await database.reports.filter((report) => report.locationStatus === "pending").modify({ locationStatus: "unavailable" });
}

/** Every report on the phone, newest first. `undefined` while the first read is still loading. */
export function useReports(): StoredReport[] | undefined {
  return useLiveQuery(() => db.reports.orderBy("createdAt").reverse().toArray());
}
