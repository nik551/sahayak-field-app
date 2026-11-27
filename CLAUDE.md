# Sahayak

Voice-first, offline-first field operations platform for Bengaluru civic and flood response, built on Sarvam AI's APIs. Portfolio project for two Sarvam roles: Frontend Engineer (atoms 1–4) and Cowork full-stack engineer (atom 5, agent layer).

- Field workers record voice reports (Kannada, Hindi, English) in a PWA that works offline.
- Supervisors see reports live on a map, query it in plain language, and hand tasks to an agent.
- Full plan: `docs/plan.md` · Step-by-step build guide: `docs/build-guide.md` (read the relevant section when working on a step; they are not loaded automatically because they are long)
- Current step: see the top of `LEARNING.md`

## I am learning while I build — teaching mode

I'm a backend Node/TypeScript developer. Python, FastAPI, React, maps, PWAs and Sarvam are new to me. Unless I say "just do it":

1. Before writing code for a new concept, explain it in 3–6 sentences, compare it to the Node/Express equivalent if there is one, and link the official doc page.
2. Prefer that I write the first version. Give me the plan, the file names and the function signatures; review what I write.
3. When you do write code, keep it small and explain every non-obvious line in comments or after the diff.
4. After each step, suggest 2–4 lines I could add to `LEARNING.md`.
5. If I ask "why", answer the why before changing anything.
6. Never silently add a dependency. Name it, say what it does and why, then add it.

## Repo layout

```
apps/field/        React + Vite PWA for field workers           → apps/field/CLAUDE.md
apps/console/      React + Vite supervisor console (+ Electron)  → apps/console/CLAUDE.md
backend/           Python 3.12 FastAPI + Celery + PostGIS        → backend/CLAUDE.md
packages/ui/       Design tokens, Tailwind theme, components     → packages/ui/CLAUDE.md
packages/api-types/ TypeScript generated from FastAPI's OpenAPI (never edit by hand)
design-system/     Brand book + HTML previews of every component (the visual spec)
references/        UI reference screenshots + notes
docs/              Plan, build guide, rules
```

## Commands

```bash
docker compose up -d                 # Postgres+PostGIS, Redis, MinIO
cd backend && uv run fastapi dev     # API on :8000, docs at /docs
cd backend && uv run celery -A app.worker worker -l info
cd backend && uv run pytest          # backend tests
cd backend && uv run ruff check . && uv run mypy app
pnpm install                         # frontends (workspace root)
pnpm --filter field dev              # field PWA
pnpm --filter console dev            # supervisor console
pnpm gen:api                         # regenerate packages/api-types from OpenAPI
pnpm test                            # Vitest; pnpm test:e2e for Playwright
```

Update this section as the real scripts are created.

## Rules

@docs/rules/general.md
@docs/rules/design.md
@docs/rules/security.md
@docs/rules/git.md

Frontend and backend rules load from the CLAUDE.md in each app folder.

## Definition of done for any step

- The step's **Check** in the build guide passes.
- Lint, types and tests pass.
- New UI matches `design-system/` (tokens only, no hard-coded colours).
- `LEARNING.md` has a short note; `PERF.md` updated if a number changed.
