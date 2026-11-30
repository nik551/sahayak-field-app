# Sahayak

Sahayak ("helper" in Kannada and Hindi) is a voice-first field operations platform for Bengaluru's civic and flood response. Field workers report what they see by speaking in Kannada, Hindi or English, even with no signal. Supervisors watch those reports land on a live map, ask it questions in plain words, and hand bigger tasks to an agent.

This system covers three surfaces that share one set of tokens:

| Surface | Theme | Feel |
| --- | --- | --- |
| Supervisor console (web + Electron) | **Control room** (dark) | An instrument panel for a city: dense, calm, keyboard-first |
| Field app (PWA on low-end Android) | **Field** (light) | A sturdy tool used one-handed in the rain and in sunlight |
| Agent panel (inside the console) | Control room | Transparent: every step, tool and number on show |

## Principles

1. **The map is the interface.** It fills the screen. Panels dock to its edges as solid sheets with hairline borders; only things that genuinely float (command bar, counters, replay bar) get a shadow.
2. **Colour means something, or it isn't there.** Chrome is grey. Saffron means live, selected or the main action. Severity and status colours always come with a glyph, so the console still works in greyscale and for colour-blind supervisors.
3. **Speak the worker's language.** The field app opens in English and a language switch (each language written in its own script) changes every label to Kannada, Hindi or Malayalam, saved on the phone. Labels are translated properly, not machine-pasted. What a worker said is different: a transcript shows their native text first and full size, with the English translation under it, never instead of it.
4. **Be honest about the network.** Every report shows where it is: saved on the phone, sending, sent, or failed. Offline is a normal state, not an error.
5. **Show the machine's work.** When AI parses a question or runs a task, the result appears as editable chips or visible steps, with the model name and timing. Nothing is applied silently.

## Content and voice

- Plain, short sentences. Verb-first buttons in sentence case: "Assign team", "Send report". No "OK", "Submit" or exclamation marks.
- Field app copy avoids technical words. Say "Saved on phone" and "Sent", not "queued" or "synced".
- Times are IST, 24-hour, in mono: `18:42`. Add the date when replaying: `14 Sep · 18:42`.
- Places use the ward number and name: "7 · Hebbal". Coordinates are shown to four decimals with N/E.
- Report IDs are `SH-` plus a number, always mono.
- Numbers use Indian grouping only above 1 lakh; below that, a comma for thousands (`1,284`).

## Colour

Two themes from one token set. Control room is first (the default for previews and the cover); Field is applied with `data-theme="light"` on the field app's root.

- **Grounds:** `bg-canvas` → `bg-surface` → `bg-raised`, one step at a time. `bg-sunken` for wells (tracks, inputs). `map-ground` stays close to the canvas so streets never compete with reports.
- **Lines, not shadows:** `line` for hairlines inside panels, `line-strong` for control borders and floating edges.
- **Text:** `ink` for content, `ink-muted` for translations and descriptions, `ink-faint` only for mono labels, IDs and times. All three pass 4.5:1 on every surface in both themes.
- **Saffron** is the single accent, a nod to Sarvam's own warm orange. One saffron action per view. Text on a saffron fill uses `on-saffron`.
- **Status:** `sev-critical` + `!` = open/severe, `sev-medium` + `!` = moderate (much lighter than critical in Control room, so the two separate by lightness), `assigned` + `→`, `resolved` + `✓`. Each has a `-soft` ground for tags; text on a soft ground is its matching full colour.
- **Avoid:** gradients, glassmorphism, purple, a colour used only for decoration.

## Type

- **Geist** for the interface, with **Noto Sans Kannada** and **Noto Sans Devanagari** as fallbacks so Indic text renders at the same weight and height.
- **Geist Mono** with tabular figures for every number, time, ID and coordinate, and for the uppercase `caps` labels that give the console its instrument feel.
- **Instrument Serif** only for the product name and empty states. It is the one warm, editorial note; it never appears in working UI.
- Console text is small and dense (`body` 14px, `body-s` 13px). Field app text is large (`field-body` 17px) because it is read outdoors. Indic scripts get a taller line height (`field-kn`).
- All fonts load from Google Fonts; bundle.css imports them.

## Layout and spacing

- A 4px base. Most padding is `space-4` (16px); controls use `space-3` horizontally.
- Console: a 28px status strip on top, the map full-bleed below, a 440px queue docked left, the detail sheet docked right, the command bar centred near the top, the replay bar floating bottom centre.
- Field app: one main action per screen, centred, with touch targets of at least `size-touch` (48px).
- Radii grow with size: `radius-xs` tags → `radius-sm` buttons → `radius-md` cards → `radius-lg` sheets and bars → `radius-pill` chips and badges.

## Iconography

Line icons in the Lucide style: 24px grid, 1.75 stroke, round caps, drawn with `currentColor`. Use 16px in the console and 24px or larger in the field app. Map pins use text glyphs (`! → ✓`) rather than icons so they stay legible at 22px. There is no logo yet: the name is set in Instrument Serif.

## Motion

Short and purposeful: 120 ms for hover and press, 200 ms for panels sliding in, ease-out. A new report ripples once on the map and stops. Nothing bounces or loops. Respect `prefers-reduced-motion`: spinners become static icons and the ripple is skipped.

## Accessibility

- Every interactive element shows the `focus` ring (2px, 2px offset).
- The console is fully keyboard-driven: `/` or `⌘K` command bar, `j`/`k` queue, Enter opens, Escape closes, Space plays the replay.
- Colour never carries meaning alone (glyphs on pins, words on tags and badges).
- Field app labels have `aria-label`s in the worker's language.

## Components

| Group | Component | What it is |
| --- | --- | --- |
| Actions | Button | Primary, secondary, ghost, danger; console and field sizes |
| Console | StatusStrip | Mono bar with live count, ward, replay clock, socket health |
| Console | CommandBar | Natural-language query with editable AI-parsed chips |
| Console | IncidentQueue | Keyboard-navigable report list with native transcripts |
| Console | DetailSheet | One report: facts grid, transcript, audio, actions |
| Map | MapMarkers | Pins with glyphs, clusters, floating counters |
| Map | ReplayBar | Play back grievance history with a volume histogram |
| Field app | RecordButton | Hold-to-record, idle and recording |
| Field app | SyncBadge | Honest sync states and the outbox |
| Agent | AgentPanel | Task, tool-call steps, answer, artifacts, metrics |

Components are documented as HTML and CSS in `components/bundle.css` (class prefix `sh-`) and built in React in the Sahayak repo.

## Using these tokens in code

In the repo, tokens live in `packages/ui`:
- `tokens.json` — source of truth; `python3 packages/ui/scripts/gen_tokens.py` regenerates `src/styles/tokens.css`.
- `src/styles/theme.css` — Tailwind v4 theme. Each app's main CSS does `@import "@sahayak/ui/styles/theme.css";` and gets classes like `bg-surface`, `text-muted`, `border-line`, `text-saffron`, `shadow-float`.
- `src/styles/components.css` — the `sh-` classes these previews use.

Switch the field app to its theme with `<html data-theme="light">`. Open `design-system/index.html` through a local server (`npx serve .` at the repo root) to browse every component.

## Design references

Built from a moodboard of Felt (map storytelling, the coordinate strip), Linear (dark panels, keyboard flow), Raycast (command bar), Flightradar24 (replay controls, detail sheet), deck.gl (colour ramps on dark maps) and Sarvam's Indus Cowork (agent progress and artifacts).
