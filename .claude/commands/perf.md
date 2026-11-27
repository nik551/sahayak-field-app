---
description: Measure the performance budget and update PERF.md
---
Measure the metrics in the "Performance budget" table of `docs/plan.md` that are measurable right now (bundle sizes via `pnpm build` + size-limit, API p95 via the Locust script if present, Lighthouse if available). Explain how each was measured. Add a dated row to `PERF.md` with before/after values. Never invent a number: if something can't be measured yet, say so.
