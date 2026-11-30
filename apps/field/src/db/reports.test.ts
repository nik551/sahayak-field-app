import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createDb, type SahayakDb } from "./db";
import { attachLocation, saveReport, settleStaleLocations, type NewReport } from "./reports";

let counter = 0;
let database: SahayakDb;

beforeEach(() => {
  database = createDb(`test-${counter++}`); // a fresh, empty database per test
});

afterEach(async () => {
  database.close();
  await database.delete();
});

const newReport = (overrides: Partial<NewReport> = {}): NewReport => ({
  recording: { blob: new Blob(["voice-bytes"], { type: "audio/webm" }), mimeType: "audio/webm;codecs=opus", durationMs: 4000 },
  photo: null,
  lang: "kn-IN",
  ...overrides,
});

describe("saveReport", () => {
  it("stores the report with a UUID made on the phone, queued, with no location yet", async () => {
    const saved = await saveReport(newReport(), database);

    expect(saved.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/); // UUIDv4
    expect(saved).toMatchObject({
      lang: "kn-IN",
      durationMs: 4000,
      audioMimeType: "audio/webm;codecs=opus",
      status: "queued",
      attempts: 0,
      lastError: null,
      location: null,
      locationStatus: "pending",
      photo: null,
    });
    expect(await database.reports.count()).toBe(1);
  });

  it("really keeps the audio: what comes back out of the database is the same bytes", async () => {
    const saved = await saveReport(newReport(), database);
    const stored = await database.reports.get(saved.id);
    expect(stored?.audio.size).toBe("voice-bytes".length);
    expect(stored?.audio.type).toBe("audio/webm");
  });

  it("stores a photo next to the audio", async () => {
    const photo = new File(["jpeg-bytes"], "drain.jpg", { type: "image/jpeg" });
    const saved = await saveReport(newReport({ photo }), database);
    const stored = await database.reports.get(saved.id);
    expect(stored?.photo?.size).toBe("jpeg-bytes".length);
  });

  it("dates the report from when the worker started speaking, in UTC milliseconds", async () => {
    const before = Date.now();
    const saved = await saveReport(newReport(), database);
    const after = Date.now();
    expect(saved.createdAt).toBeGreaterThanOrEqual(before - 4000);
    expect(saved.createdAt).toBeLessThanOrEqual(after - 4000);
  });

  it("gives every report its own id", async () => {
    const [a, b] = await Promise.all([saveReport(newReport(), database), saveReport(newReport(), database)]);
    expect(a.id).not.toBe(b.id);
    expect(await database.reports.count()).toBe(2);
  });

  it("never overwrites: saving an existing id fails loudly", async () => {
    const saved = await saveReport(newReport(), database);
    await expect(database.reports.add(saved)).rejects.toThrow();
  });
});

describe("attachLocation", () => {
  it("records a fix", async () => {
    const saved = await saveReport(newReport(), database);
    await attachLocation(saved.id, { lat: 13.0358, lon: 77.5946, accuracyM: 20 }, database);
    expect(await database.reports.get(saved.id)).toMatchObject({
      location: { lat: 13.0358, lon: 77.5946, accuracyM: 20 },
      locationStatus: "found",
    });
  });

  it("records that GPS failed, so the screen stops saying 'finding'", async () => {
    const saved = await saveReport(newReport(), database);
    await attachLocation(saved.id, null, database);
    expect(await database.reports.get(saved.id)).toMatchObject({ location: null, locationStatus: "unavailable" });
  });

  it("leaves the audio and everything else alone", async () => {
    const saved = await saveReport(newReport(), database);
    await attachLocation(saved.id, { lat: 1, lon: 2, accuracyM: 3 }, database);
    expect((await database.reports.get(saved.id))?.audio.size).toBe("voice-bytes".length);
  });
});

describe("settleStaleLocations", () => {
  it("turns forever-pending locations (app closed before GPS answered) into unavailable", async () => {
    const stale = await saveReport(newReport(), database);
    const found = await saveReport(newReport(), database);
    await attachLocation(found.id, { lat: 1, lon: 2, accuracyM: 3 }, database);

    await settleStaleLocations(database);

    expect((await database.reports.get(stale.id))?.locationStatus).toBe("unavailable");
    expect((await database.reports.get(found.id))?.locationStatus).toBe("found");
  });
});
