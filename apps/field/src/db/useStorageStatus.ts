import { useEffect, useState } from "react";

import { db, requestPersistentStorage } from "./db";
import { settleStaleLocations } from "./reports";

export type StorageStatus = "checking" | "ready" | "unavailable";

/**
 * Opens the on-phone database once at start-up. If the browser refuses (some private-browsing modes block
 * IndexedDB), the app must say so instead of letting a worker record reports that cannot be kept.
 */
export function useStorageStatus(): StorageStatus {
  const [status, setStatus] = useState<StorageStatus>("checking");

  useEffect(() => {
    let cancelled = false;
    db.open()
      .then(() => settleStaleLocations())
      .then(() => {
        if (!cancelled) {
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("unavailable");
        }
      });
    void requestPersistentStorage();
    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
