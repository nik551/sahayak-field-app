import { Dexie, type EntityTable } from "dexie";

import type { StoredReport } from "./types";

export type SahayakDb = Dexie & {
  reports: EntityTable<StoredReport, "id">; // "id" is the primary key (for the typings only)
};

/**
 * Open (or create) the on-phone database.
 *
 * The string after each table name lists the primary key first, then the fields we can search or sort by.
 * Only indexed fields are listed: Dexie stores every property of the object, indexed or not.
 * To change the schema later, add `database.version(2).stores({...})` and never edit version 1.
 */
export function createDb(name = "sahayak"): SahayakDb {
  const database = new Dexie(name) as SahayakDb;
  database.version(1).stores({ reports: "id, status, createdAt" });
  return database;
}

export const db = createDb();

/**
 * Ask the browser not to delete our data when the phone is low on space. Without this, a browser may evict
 * IndexedDB, and an offline-first app must not lose reports that have not been sent yet.
 * Best effort: some browsers decide on their own, so this only reports the answer.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
