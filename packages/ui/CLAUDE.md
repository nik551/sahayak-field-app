# packages/ui — design tokens, Tailwind theme, shared components

- `tokens.json` is the source of truth. `src/styles/tokens.css` is generated from it (CSS variables per theme + `.text-<style>` classes). Edit `tokens.json`, then run `python3 packages/ui/scripts/gen_tokens.py`; never hand-edit `tokens.css`.
- `src/styles/theme.css` maps tokens to Tailwind v4 utilities (`bg-surface`, `text-muted`, `border-line`, `text-saffron`, `shadow-float`…). Apps import only this file.
- `src/styles/components.css` holds the `sh-` classes used by the HTML previews in `design-system/`. When building React components, match those previews exactly; you may reuse the `sh-` classes or rewrite with Tailwind utilities, but the result must look the same.
- React components live in `src/components/<Name>/<Name>.tsx` with a `<Name>.stories.tsx` (Storybook) showing every state from the component's `design-system/components/<Name>/README.md`.
- Components are presentational: props in, events out. No data fetching, no Zustand, no Sarvam calls in this package.
- Accessibility is part of the component: roles, `aria-*`, focus ring, keyboard handling.
- Build order: Button → StatusBadge/Tag → SyncBadge → RecordButton (field) → StatusStrip → IncidentQueue row → DetailSheet → CommandBar → ReplayBar → MapMarkers (Deck.gl layer styles) → AgentPanel.
