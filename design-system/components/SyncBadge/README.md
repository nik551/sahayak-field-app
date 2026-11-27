# SyncBadge

Tells the field worker, truthfully and always, where their reports are. It is the single most important trust signal in the app.

- Four states, each a colour **and** a plain sentence: Saved on phone (`ink-faint`), Sending (saffron), Sent with time (`resolved`), Couldn't send (`sev-critical`, tappable to retry).
- Never say "Sent" until the server has acknowledged the report's UUID.
- The **Outbox** lists what is waiting with duration and size, like an offline-maps list, so a worker knows nothing was lost.
- Copy is the worker's language first. Avoid technical words such as "sync", "queue" or "upload" in the field app.
