# Sahayak UI references

Screenshots collected 27 Nov 2026 from public product pages, for personal design reference only.
Don't copy any layout pixel for pixel: take the one idea listed for each image.

## 1-console (supervisor map console)

| File | Take this |
| --- | --- |
| 01-felt-map-with-live-reports-and-comments.png | The mono status strip across the top (LAT, LON, ZOOM): make yours show ward, live report count, replay clock and sync state. Small floating counter card ("Open 4 / Filled 3") over the map instead of a dashboard grid. Status shown as pins with a symbol, not just colour. Comments pinned to a place on the map. |
| 02-linear-dark-panels-and-agent-chat.png | Dark base with greys and hairline borders, almost no colour. Compact left sidebar. A detail view with "1 / 84" and up/down arrows for keyboard navigation through the queue. The agent chat docked in the bottom right with a "Worked for 10 sec" status line. |
| 03-raycast-command-bar.png | Your natural-language search bar: one input, grouped results, a quiet type label on the right of each row, and a footer showing the main action plus keyboard hints. |
| 04-felt-ai-question-to-map.png | The pattern for Atom 3: a plain question answers on the map. Example questions as tabs with a small mono place label under each ("HEBBAL, BENGALURU"). |
| 05-deckgl-layer-styles-heatmap-hexagons.png | Colour ramps on a dark base: yellow to red for heat, a single hue for counts. Use one ramp per meaning, never a rainbow. |
| 06-flightradar24-replay-controls-and-detail-sheet.png | (Added by you, via screensdesign.) Replay bar with play button, speed slider (8x) and a monospaced clock: copy it for the grievance replay. A bottom sheet with a label-over-value grid for the selected item. Skip the busy base map and the tooltip covering the map. |

## 2-field-app (field worker PWA)

| File | Take this |
| --- | --- |
| 01-felt-field-app-capture-form-photo.png | Dark bottom sheet over the map, one bright full-width primary button, a short form, and a camera screen with one big shutter. Your record button should feel like that shutter. |
| 02-felt-offline-map-download.png | Make offline visible: show what's saved on the phone and its size. In Sahayak, show the queue of unsent reports the same way. |

**Still to add from your own phone (2 minutes):** screenshots of a WhatsApp voice note being recorded (hold-to-record gesture), and a Google Pay or PhonePe payment success screen (the confirmation moment after a report is sent). Put them in this folder.

## 3-agent-panel (Weeks 7–8, Cowork role)

| File | Take this |
| --- | --- |
| 01-sarvam-cowork-questions-progress-artifacts.png | Sarvam's own agent UI. The agent asks a clarifying question with numbered options and Skip / Next. A right rail shows Progress (17/17) and Artifacts with file-type icons and sizes. Mirror this structure so reviewers recognise their own patterns. |
| 02-sarvam-cowork-section-layout.png | Same panel in context: light, rounded cards, lots of white space. Their style is calm, not flashy. |

## 4-mood

| File | Take this |
| --- | --- |
| 01-sarvam-homepage-colour-and-type.png | Sarvam's warm saffron-orange glow against periwinkle blue, a light serif-style headline, and an Indian ornamental motif. Borrow the saffron as your one accent colour. |

## Direction these add up to

- **Console:** Linear-style dark chrome + Felt-style map storytelling (status strip, floating counters, pinned comments) + Raycast-style command bar.
- **Accent:** one saffron-orange accent (a nod to Sarvam), used only for the live and selected states. Severity keeps amber to red; resolved stays teal.
- **Field app:** light by default for sunlight, with dark bottom sheets over the map like Felt, and one giant record button.
- **Agent panel:** follow Sarvam Cowork's structure (questions, progress, artifacts) in your own console styling.
- **Type:** a clean sans for UI, a monospaced font for numbers, coordinates and the status strip, plus Noto Sans Kannada and Devanagari.

## Sources

- https://felt.com and https://felt.com/platform/field-app
- https://linear.app
- https://www.raycast.com
- https://deck.gl/examples
- https://www.sarvam.ai
