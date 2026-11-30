# Design rules (the UI must match design-system/)

- The visual spec is `design-system/`: open `design-system/index.html` (served locally) and each component's `README.md` before building UI.
- Use tokens only. Colours, spacing, radii, shadows and fonts come from `packages/ui` (Tailwind classes like `bg-surface`, `text-muted`, `border-line`, `text-saffron`, or CSS vars like `var(--ink)`). Never write a hex value, `rgb()` or a Tailwind palette colour (`bg-gray-800`, `text-orange-500`) in app code.
- Saffron means live, selected or the main action. At most one saffron (primary) button per view.
- Status always pairs colour with a glyph or word: `!` open, `→` assigned, `✓` resolved. Never colour alone.
- Numbers, times, IDs and coordinates use the mono font with tabular figures (`font-mono tabular-nums` or `sh-mono`).
- UI copy follows the user's selected language (English default, Kannada, Hindi, Malayalam). Every string comes from the message catalogue (`apps/*/src/i18n`), never inline, and every language has every key. Language names are always written in their own script.
- Transcripts keep the speaker's native text first and full size, with the English translation underneath in `text-muted`. Never show only the translation of a transcript.
- Console = Control room (dark, default). Field app = `<html data-theme="light">`.
- Console is dense and keyboard-first: every list is navigable with `j`/`k`, `/` opens the command bar, Esc closes.
- Field app: touch targets ≥ 48px, body text ≥ 17px, one main action per screen.
- Structure with 1px `line` borders, not shadows. Only floating things (command bar, counters, replay bar, sheets) get `shadow-float` / `shadow-rise`.
- Motion: 120 ms hover/press, 200 ms panels, ease-out, no bounce, no loops; respect `prefers-reduced-motion`.
- Avoid: gradients, glassmorphism, purple, emoji as icons, default shadcn card grids, coloured left-border cards.
- Icons: Lucide (`lucide-react`), 1.75 stroke, 16px in the console, 24px+ in the field app.
- Every interactive element has a visible `focus-visible` ring (2px `--focus`, 2px offset) and an accessible name.
- Every panel has empty, loading and error states.
