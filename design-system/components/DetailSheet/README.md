# DetailSheet

Everything about one report, opened from a pin or a queue row. Docks to the right on desktop and rises as a bottom sheet on small screens (the grab bar shows it can be swiped down).

- Header: report ID, who reported it and when (mono, `ink-faint`), then the English title and the status tag.
- **Facts grid**: four cells of uppercase mono label over value. Add a row of four rather than a long form.
- **Transcript**: the native text first at full size, the English translation under it in `ink-muted`, with its source named. Never show only the translation.
- **Audio**: the original recording with a waveform that fills saffron as it plays.
- **Synced** shows the gap between `created_at` on the phone and `received_at` on the server, which makes offline delay visible.
- Footer: one primary action. Escape closes.
