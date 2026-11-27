# apps/console — supervisor console (Atoms 2, 3, 4 and the agent panel)

React + Vite + TypeScript. Full-screen live map of reports, incident queue, natural-language command bar, replay, ingestion dashboard, agent panel. Also packaged as an Electron app (`apps/console/electron/`).

## Stack
React 18, Vite, Tailwind v4 theme from `@sahayak/ui`, Zustand (UI state), TanStack Query (server state), TanStack Virtual (long lists), MapLibre GL + PMTiles + Deck.gl, Radix primitives, Recharts, `lucide-react`.

## Rules
- Theme: Control room (dark, default). Dense, keyboard-first: `/` or ⌘K command bar, `j`/`k` queue, Enter opens, Esc closes, Space plays replay.
- State split: server data only in TanStack Query; selection, filters, open panels, layer toggles, replay clock in one Zustand store (`useConsoleStore`). Never copy query data into Zustand.
- WebSocket: one connection via a `useLiveFeed` hook. Track `lastSeq`; on reconnect send it so the server replays missed events. Batch incoming events and apply them once per `requestAnimationFrame`.
- Deck.gl: layer props must be stable (memoised data, `updateTriggers` for accessor changes). Heavy work (clustering) runs in a Web Worker.
- MapLibre and Deck.gl are lazy-loaded (`React.lazy`) so the first paint doesn't wait for them. Budget: initial JS < 200 KB gzipped; 10k points ≥ 50 fps at 4× CPU throttle.
- The LLM's parsed filter is shown as editable chips before it's applied (`design-system/components/CommandBar`).
- Agent panel streams SSE from `/turns/{id}/events` with `Last-Event-ID` resume; shows steps, artifacts, and the metrics footer (`design-system/components/AgentPanel`).
- Electron: `contextIsolation: true`, `nodeIntegration: false`, ship the Bengaluru PMTiles file inside the app.
- Every panel has empty, loading and error states.

## Testing
- Vitest + Testing Library for hooks and components (`useLiveFeed` reconnect logic, filter chips).
- Playwright: two browser contexts — field app records offline, console shows the report after reconnect.
