---
name: sahayak-design-system
description: Apply the Sahayak design system when building or styling any UI in apps/field, apps/console or packages/ui — tokens, Tailwind classes, component specs, themes and visual rules.
---

# Sahayak design system

Read before writing UI. The visual spec is in `design-system/` (open `design-system/index.html` via a local server); the brand book is `design-system/README.md`.

## Themes
- **Control room** (dark) — default, used by the console. `:root` / `[data-theme="dark"]`.
- **Field** (light, warm paper) — the field app. `<html data-theme="light">`.

## Tailwind classes (from packages/ui/src/styles/theme.css)
| Use | Class | Token |
| --- | --- | --- |
| Page ground | `bg-canvas` | `--bg-canvas` |
| Panels, sheets, cards | `bg-surface` | `--bg-surface` |
| Hover / selected row, chips | `bg-raised` | `--bg-raised` |
| Wells, tracks, inputs | `bg-sunken` | `--bg-sunken` |
| Hairlines | `border-line` | `--line` |
| Control borders | `border-line-strong` | `--line-strong` |
| Text | `text-ink` / `text-muted` / `text-faint` | `--ink` / `--ink-muted` / `--ink-faint` |
| Accent (live, selected, primary) | `bg-saffron text-on-saffron`, `text-saffron` | `--saffron` |
| Status | `text-critical` `text-medium` `text-assigned` `text-resolved` + `bg-*-soft` | status tokens |
| Floating shadow | `shadow-float` (command bar, counters), `shadow-rise` (bottom sheets) | `--shadow-pop`, `--shadow-sheet` |
| Fonts | `font-sans`, `font-mono tabular-nums`, `font-display` | Geist, Geist Mono, Instrument Serif |
| Radii | `rounded-xs/sm/md/lg/full` | 4 / 6 / 10 / 16 / pill |
| Spacing | 4px grid: `p-4` = 16px, `gap-3` = 12px | `--space-*` |

Type styles as classes: `text-title`, `text-body`, `text-body-s`, `text-label`, `text-field-body`, `text-field-kn`, `text-data`, `text-data-l`, `text-caps`, `text-display-xl`.

## Component specs
Each folder in `design-system/components/` has `preview.html` (exact look, using `sh-` classes from `packages/ui/src/styles/components.css`) and `README.md` (behaviour and rules): Button, StatusStrip, CommandBar, IncidentQueue, DetailSheet, MapMarkers, ReplayBar, RecordButton, SyncBadge, AgentPanel, Cover.

When building a React version: open the preview, list every state shown, reproduce it with Tailwind utilities or the `sh-` classes, then add the states the README mentions but the preview doesn't show (loading, error, empty).

## Non-negotiables
- No hex/rgb or Tailwind palette colours in app code. Tokens only.
- One saffron action per view; saffron = live, selected, primary.
- Colour + glyph for status (`!` `→` `✓`). Mono tabular figures for numbers, times, IDs, coordinates.
- UI copy comes from the i18n catalogue in the selected language (English default; Kannada, Hindi, Malayalam); transcripts show native text first, English translation below in `text-muted`.
- Lines, not shadows, for structure. Short ease-out motion; respect reduced motion.
- Focus ring on everything interactive; every panel has empty/loading/error states.
