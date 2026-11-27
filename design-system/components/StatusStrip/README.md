# StatusStrip

A 28px monospaced bar pinned to the top of the console that tells the supervisor, at a glance, what they are looking at and whether it is live.

- Uppercase `caps` labels in `ink-faint`, values in `ink` with tabular figures.
- Left: live count (the only saffron item), open count, current ward or filter, replay clock. Right: connection health and the cursor's coordinates.
- Times are always IST and always include the date when replaying.
- The socket dot turns `sev-critical` and the label reads "Reconnecting" when the connection drops; it never disappears silently.
- Consumer provides the values; the strip never wraps. Drop the coordinates first on narrow screens.
