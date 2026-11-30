export type SyncState = "queued" | "sending" | "sent" | "failed";

interface SyncBadgeBase {
  /** The sentence shown, in the worker's language first (the badge never hard-codes copy). */
  label: string;
  /** A time like "18:53", shown in the mono font with tabular figures after the label. */
  time?: string;
}

export type SyncBadgeProps = SyncBadgeBase &
  (
    | {
        /** Only use "sent" once the server has acknowledged the report's UUID. */
        state: "queued" | "sending" | "sent";
        onRetry?: never;
      }
    | {
        state: "failed";
        /** A failed badge is always tappable: the worker can retry. Say "retry" in the label. */
        onRetry: () => void;
      }
  );

// Class names come from packages/ui/src/styles/components.css (the design-system previews).
const STATE_CLASS: Record<SyncState, string> = {
  queued: "sh-sync-queued",
  sending: "sh-sync-sending",
  sent: "sh-sync-synced",
  failed: "sh-sync-failed",
};

export function SyncBadge({ state, label, time, onRetry }: SyncBadgeProps) {
  const classes = `sh-sync ${STATE_CLASS[state]}`;
  // Colour is never the only signal: the dot is decoration, the sentence says the same thing.
  const content = (
    <>
      <i aria-hidden="true" />
      <span>
        {label}
        {time ? (
          <>
            {" · "}
            <span className="font-mono tabular-nums">{time}</span>
          </>
        ) : null}
      </span>
    </>
  );

  // One stable live region for every state. If the live region itself were swapped for a <button> when the
  // send fails, screen readers would hear nothing, and "couldn't send" is the signal that matters most.
  return (
    <span role="status" className="inline-flex">
      {state === "failed" ? (
        // The pill stays 36px; the invisible ::before grows the tap area to 48px with no layout shift.
        <button
          type="button"
          className={`${classes} relative cursor-pointer before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']`}
          onClick={onRetry}
        >
          {content}
        </button>
      ) : (
        <span className={classes}>{content}</span>
      )}
    </span>
  );
}
