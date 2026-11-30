# SyncBadge

Tells the field worker, truthfully and always, where their reports are. It is the single most important trust signal in the app.

- Four states, each a colour **and** a plain sentence: Saved on phone (`ink-faint`), Sending (saffron), Sent with time (`resolved`), Couldn't send (`sev-critical`, tappable to retry).
- Never say "Sent" until the server has acknowledged the report's UUID.
- The **Outbox** lists what is waiting with duration and size, like an offline-maps list, so a worker knows nothing was lost.
- Copy is in the worker's selected language (English by default); the badge takes its sentence as a prop and never hard-codes text. Avoid technical words such as "sync", "queue" or "upload" in any language.
- Times ("18:53") use the mono font with tabular figures. The pill is 36px; a failed badge is always a retry button whose tap area grows to 48px without changing the pill's size.
- One live region (`role="status"`) wraps the badge in every state, so a change to "Couldn't send" is announced to screen readers.
