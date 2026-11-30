# RecordButton

The field app's one main action: hold to record a voice report, release to save it. It works exactly like a WhatsApp voice note because every field worker already knows that gesture.

- 136px saffron disc with two soft rings, centred on screen, reachable with a thumb.
- **Idle**: the title and the hint under it are both in the worker's selected language (English by default; "ಹಿಡಿದು ಮಾತನಾಡಿ" in Kannada). The hint says what to do: "Say what you see and where."
- **Recording**: the disc turns `sev-critical`, a mono timer and live waveform appear, and the hint explains release and slide-to-cancel. The timer area has a fixed height, so the disc never moves under the finger.
- **Slide left** about 80px to cancel; the hint changes to "Release to cancel" while the finger is past the line, and sliding back keeps the recording. The system taking the touch (an incoming call) also cancels.
- **Keyboard and assistive tech**: holding is not possible for everyone, so Space or Enter starts and a second press stops; Escape cancels. The accessible name changes with state ("Hold to record" / "Recording, release to stop").
- A tap shorter than 0.4 s is treated as an accident and says so instead of saving.
- Releasing saves the report to the phone immediately (under 200 ms), whether or not there is signal. Sending happens later; see SyncBadge.
- Uses the **Field** theme (`data-theme="light"`) for sunlight. Touch targets are at least 48px (`size-touch`).
- The language switch is a segmented control with each language written in its own script.
