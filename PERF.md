# Performance log

Targets come from `docs/plan.md`. Record real measurements only, with the date and how they were measured. Keep misses visible.

| Metric | Target | Baseline (date) | Now (date) | How measured |
| --- | --- | --- | --- | --- |
| Field app initial JS | < 120 KB gz | 86 KB (2026-11-30, step 2.4: + Dexie and dexie-react-hooks, about +34 KB; CSS 6 KB gz). Was 47 KB at 2.1 and 52 KB at 2.3. 34 KB of headroom left for the service worker, TanStack Query and sync: watch it, and lazy-load or drop Dexie's React hooks if it gets tight. | | `gzip -c` on `vite build` output; switch to size-limit before 2.5 |
| Console initial JS (before map) | < 200 KB gz | | | size-limit |
| Field app TTI (Slow 3G, 4× CPU) | < 5 s | | | Lighthouse |
| Report saved offline | < 200 ms | | | Playwright |
| 10k points panning (4× CPU) | ≥ 50 fps | | | DevTools Performance |
| Socket event → pixel p95 | < 300 ms | | | timestamps |
| NL query → map p95 | < 2.5 s | | | nl_queries.latency_ms |
| `/reports` bbox p95 | < 150 ms | | | Locust |
| Agent time to first token p95 | — | | | turn metrics |
| Agent tokens per task | — | | | evals |
