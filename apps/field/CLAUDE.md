# apps/field — field worker PWA (Atom 1)

React + Vite + TypeScript PWA for low-end Android phones on patchy 3G. Hold-to-record voice reports that save offline and send themselves later.

## Stack
React 18, Vite, Tailwind v4 (`@import "@sahayak/ui/styles/theme.css"`), Dexie (IndexedDB) + `useLiveQuery`, vite-plugin-pwa (Workbox), TanStack Query for the few online reads, `lucide-react` icons.

## Rules
- Theme: `<html data-theme="light">` (Field theme). Body text ≥ 17px, touch targets ≥ 48px, one main action per screen.
- Offline is normal. A report is written to IndexedDB with `crypto.randomUUID()` **before** anything else, in under 200 ms, and the UI says "Saved on phone".
- Never say "Sent" until the server's `/reports/sync` response acknowledges that UUID.
- Sync runs on `online` events, on app start and on Workbox background sync; exponential backoff (1s, 2s, 4s … max 5 min).
- Record audio with `MediaRecorder` as Opus/WebM (~16 kbps). Uploads go straight to storage with a presigned URL; the API never receives audio bytes.
- Copy comes from the message catalogue in `src/i18n` in the selected language: English by default, with Kannada, Hindi and Malayalam from the language switch (saved on the device, sets `<html lang>`). Add every new string to all four languages (the types enforce it). To add another language: add its code to `LANGUAGES`, its name in its own script to `LANGUAGE_NAMES`, a full catalogue, and its font below. No technical words ("sync", "queue", "upload") in any language. Translations need a native speaker's review before real workers use them.
- Self-host fonts with `@fontsource/geist`, `@fontsource/noto-sans-kannada`, `@fontsource/noto-sans-devanagari`, `@fontsource/noto-sans-malayalam` so the app works with no network.
- Performance budget: initial JS < 120 KB gzipped, TTI < 5 s on Slow 3G + 4× CPU. Check with `pnpm build && pnpm size` before every commit that adds a dependency.
- Components from the spec: `design-system/components/RecordButton`, `SyncBadge`, `Button`.

## Testing
- Vitest for the queue and sync logic (mock `fetch`, use `fake-indexeddb`).
- Playwright: `context.setOffline(true)` → record → go online → expect "Sent".
