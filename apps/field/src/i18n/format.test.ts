import { describe, expect, it } from "vitest";

import { formatClock } from "./format";

describe("formatClock", () => {
  it("shows IST (UTC+5:30) in 24-hour time", () => {
    expect(formatClock(Date.UTC(2026, 10, 30, 13, 23))).toBe("18:53");
  });

  it("uses 24-hour time after noon and at midnight", () => {
    expect(formatClock(Date.UTC(2026, 10, 30, 18, 30))).toBe("00:00"); // 18:30 UTC = midnight IST
    expect(formatClock(Date.UTC(2026, 10, 30, 8, 0))).toBe("13:30");
  });

  it("does not depend on the phone's own timezone", () => {
    // The same instant always gives the same text: Bengaluru wall-clock time.
    expect(formatClock(0)).toBe("05:30"); // 1970-01-01T00:00Z
  });
});
