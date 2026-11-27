# RecordButton

The field app's one main action: hold to record a voice report, release to save it. It works exactly like a WhatsApp voice note because every field worker already knows that gesture.

- 136px saffron disc with two soft rings, centred on screen, reachable with a thumb.
- **Idle**: the title is in the worker's chosen language ("ಹಿಡಿದು ಮಾತನಾಡಿ"), with an English hint underneath.
- **Recording**: the disc turns `sev-critical`, a mono timer and live waveform appear, and the hint explains release and slide-to-cancel.
- Releasing saves the report to the phone immediately (under 200 ms), whether or not there is signal. Sending happens later; see SyncBadge.
- Uses the **Field** theme (`data-theme="light"`) for sunlight. Touch targets are at least 48px (`size-touch`).
- The language switch is a segmented control with each language written in its own script.
