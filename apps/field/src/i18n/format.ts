const CLOCK = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

/**
 * Time of day for the screen: IST, 24-hour, always Latin digits ("18:53"), whatever the UI language.
 * Times are stored in UTC (epoch milliseconds) and only converted here, at the edge.
 */
export function formatClock(epochMs: number): string {
  return CLOCK.format(epochMs);
}
