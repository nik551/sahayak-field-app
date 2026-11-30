import type { SyncState } from "../SyncBadge/SyncBadge";

export interface OutboxItem {
  id: string;
  /** Drives the dot colour: waiting, sending, sent or failed. */
  status: SyncState;
  /** What the report is, e.g. "Report 18:53". */
  title: string;
  /** Plain-words status for screen readers ("Saved on phone"), because the dot's colour alone says nothing to them. */
  statusLabel: string;
  /** Size and length, shown in mono at the right, e.g. "0:11 · 42 KB". */
  meta: string;
}

export interface OutboxProps {
  items: readonly OutboxItem[];
  /** Accessible name for the list, in the UI language. */
  "aria-label": string;
}

// Dot colours are tokens (bg-faint, bg-saffron, bg-resolved, bg-critical), never hex values.
const DOT_CLASS: Record<SyncState, string> = {
  queued: "bg-faint",
  sending: "bg-saffron",
  sent: "bg-resolved",
  failed: "bg-critical",
};

/** Everything waiting on the phone, newest first, so a worker can see that nothing was lost. */
export function Outbox({ items, "aria-label": ariaLabel }: OutboxProps) {
  return (
    <ul className="sh-outbox m-0 list-none p-0" aria-label={ariaLabel}>
      {items.map((item) => (
        <li key={item.id} className="sh-outbox-row">
          <span className={`sh-sw ${DOT_CLASS[item.status]}`} aria-hidden="true" />
          <span className="ttl">
            {item.title}
            <span className="sr-only"> · {item.statusLabel}</span>
          </span>
          <span className="meta">{item.meta}</span>
        </li>
      ))}
    </ul>
  );
}
