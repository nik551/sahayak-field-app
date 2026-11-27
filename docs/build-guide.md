# Build guide: learn as you build

Every step teaches one tool, then uses it. Do them in order; each one ends with a check that proves it works before you move on. In Claude Code, start a step with `/step <number>`, verify with `/check`, and log it with `/note`.

## How to use this guide

Each step follows the same loop. Don't skip the Learn part: the point is that you can explain every line in an interview.

1. **Learn (30–60 min):** read the linked official tutorial and type out its small example in `scratch/`, not in Sahayak.
2. **Build:** do the step in the real project. Ask Claude Code to explain code you don't understand, but write the first version yourself.
3. **Check:** run the check listed. If it fails, fix it before moving on.
4. **Note:** add 3–5 lines to `LEARNING.md`: what the tool does, one gotcha you hit, one thing you'd do differently.

**Rules that keep you from getting stuck**
- One new tool at a time. If a step introduces two, learn them in two sittings.
- Commit after every passing check, with a clear message.
- Stuck for more than 45 minutes? Write down exactly what you tried, then ask Claude or search the error.
- Ship ugly first. Use the design tokens from day one, but polish waits until Week 6.

| Already know (from Node work) | New to learn here |
| --- | --- |
| REST APIs, JSON, auth, Postgres basics | Python, FastAPI, Pydantic, SQLAlchemy, Alembic, Celery |
| TypeScript | React, Vite, Tailwind, Zustand, TanStack Query |
| Git, basic Docker | PostGIS, MapLibre, Deck.gl, service workers, IndexedDB |
| Calling HTTP APIs | Sarvam speech-to-text, TTS, LLM with tools; SSE; MCP |

## UI direction

The design is fixed in `design-system/` (open `design-system/index.html` with a local server) and summarised in `docs/rules/design.md`. References are in `references/`. In short: Linear-style dark chrome, Felt-style map details (monospaced status strip, floating counters, comments pinned to places), a Raycast-style command bar, Flightradar24-style replay bar and detail sheet, Sarvam Cowork's questions/progress/artifacts layout for the agent panel, and one saffron accent. Field app: light, high contrast, one giant record button.

## Step 0: setup and crash course (3–4 days)

Goal: every tool installed, and one small working example of each core idea, before touching Sahayak.

**0.1 Install the toolchain**
- Learn: `uv` manages Python versions and packages (like `nvm` + `npm` in one). Docker runs Postgres and Redis without installing them. `pnpm` is a faster `npm`.
- Build: install Python 3.12 via [uv](https://docs.astral.sh/uv/), Docker Desktop, Node 22, pnpm, VS Code with the Python, Ruff and Tailwind extensions, and Claude Code.
- Check: `uv --version`, `docker run hello-world`, `pnpm --version` all work.

**0.2 Python for a Node developer (1 day)**
- Learn: the [official Python tutorial](https://docs.python.org/3/tutorial/), chapters 3–9. Focus on type hints, `async`/`await`, list comprehensions, `dataclass`, virtual environments.
- Build: a script that reads a CSV with `csv.DictReader` and prints counts per category.
- Check: you can explain how `async def` in Python differs from an `async function` in Node (Python needs an event loop started with `asyncio.run`).

**0.3 React + TypeScript refresher (1 day)**
- Learn: [react.dev/learn](https://react.dev/learn), especially "Thinking in React", state, effects, and "You might not need an effect".
- Build: a tiny Vite app with a list, a filter input and a detail panel.
- Check: you can explain when a component re-renders.

**0.4 Meet Sarvam (half a day)**
- Learn: skim the [Sarvam docs](https://docs.sarvam.ai): [speech-to-text](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview), [text-to-speech](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/overview), [chat completions](https://docs.sarvam.ai/api/token-factory/chat-completions). Notes in `.claude/skills/sarvam-api/SKILL.md`.
- Build: create an account and API key, put it in `.env`. Write `scratch/sarvam_playground.py` with three functions: transcribe a 10-second Kannada clip you record, speak a Hindi sentence to a WAV file, and ask `sarvam-105b` a question (also try one tool definition).
- Check: all three work from the terminal. Note each latency in `LEARNING.md`.

**0.5 Git hygiene**
- Build: create the GitHub repo from this kit, check `.gitignore` covers `.env`, fill in `LEARNING.md`'s header.
- Check: `git status` never shows `.env`.

## Week 1: backend foundation and data

Goal: a FastAPI service with Postgres + PostGIS holding Bengaluru's 225 wards and the grievance data.

**1.1 Monorepo + Docker Compose**
- Learn: [Docker Compose quickstart](https://docs.docker.com/compose/gettingstarted/).
- Build: folders from the repo layout in `docs/plan.md`; `pnpm-workspace.yaml`; a `compose.yaml` with `postgis/postgis`, `redis` and `minio`.
- Check: `docker compose up -d`, then `psql` in and run `SELECT postgis_version();`.

**1.2 First FastAPI app**
- Learn: the [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/) up to "Request Body" and "Dependencies". Routes are decorated functions; request bodies are Pydantic models validated for you.
- Build: `backend/` with `uv init`, add `fastapi[standard]`, a `GET /health` route.
- Check: `uv run fastapi dev`, open `/docs`.

**1.3 Pydantic models**
- Learn: [Pydantic models](https://docs.pydantic.dev/latest/concepts/models/). Pydantic is to Python what Zod is to TypeScript.
- Build: `schemas/report.py` with `ReportCreate`, `ReportOut`, enums for category, severity, status.
- Check: a pytest test that severity 9 raises a validation error.

**1.4 SQLAlchemy + Alembic**
- Learn: [SQLAlchemy 2.0 ORM quickstart](https://docs.sqlalchemy.org/en/20/orm/quickstart.html), then the [Alembic tutorial](https://alembic.sqlalchemy.org/en/latest/tutorial.html).
- Build: models for `users`, `teams`, `wards`, `reports`, `report_events`, `hazard_zones`; GeoAlchemy2 `Geometry` for `geom` and `location`; first migration.
- Check: `alembic upgrade head` creates the tables; `alembic downgrade -1` removes them cleanly.

**1.5 PostGIS basics**
- Learn: the [PostGIS intro workshop](https://postgis.net/workshops/postgis-intro/): geometries, spatial relationships, spatial indexes. `ST_Contains`, `ST_DWithin`, `ST_MakeEnvelope`.
- Build: practise queries in `psql`.
- Check: you can explain why a GiST index makes "which ward is this point in" fast.

**1.6 Ingest the data**
- Learn: [GeoPandas intro](https://geopandas.org/en/stable/getting_started/introduction.html).
- Build: `scripts/ingest/wards.py`, `hazards.py`, `grievances.py` (clean columns; place points inside wards with Shapely when there are no coordinates; set `approx_location`). Raw files go in `data/` (git-ignored) with a download script.
- Check: `SELECT count(*) FROM wards` returns 225; a point near Hebbal resolves to the right ward.

**1.7 Auth with roles**
- Learn: [FastAPI security tutorial](https://fastapi.tiangolo.com/tutorial/security/) (OAuth2 password flow + JWT).
- Build: `POST /auth/login`, `current_user` dependency, `require_role("supervisor")`; seed one user per role.
- Check: a worker token gets 403 on a supervisor route.

**1.8 Tests + CI**
- Learn: [pytest getting started](https://docs.pytest.org/en/stable/getting-started.html), FastAPI [testing](https://fastapi.tiangolo.com/tutorial/testing/).
- Build: tests for login, roles and ward lookup; a GitHub Actions workflow running Ruff, mypy and pytest.
- Check: a green CI run.

## Week 2: field app (Atom 1)

Goal: record a report with the phone offline, reconnect, and see it transcribed in the database.

**2.1 Vite + React + Tailwind + design tokens**
- Learn: [Vite guide](https://vite.dev/guide/), [Tailwind docs](https://tailwindcss.com/docs) (v4: CSS-first config, `@theme`).
- Build: `apps/field` importing `@sahayak/ui/styles/theme.css`; `<html data-theme="light">`; build `Button` and `SyncBadge` in `packages/ui` matching `design-system/components/`.
- Check: changing a value in `tokens.json` (and regenerating `tokens.css`) changes the button.

**2.2 Generated API types**
- Learn: [openapi-typescript](https://openapi-ts.dev/).
- Build: `pnpm gen:api` writing `packages/api-types`.
- Check: rename a Pydantic field, regenerate, see TypeScript flag the old name.

**2.3 Recording audio, GPS and photos**
- Learn: MDN [MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder), [Geolocation](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API), file inputs with `capture`.
- Build: the record screen (`RecordButton` spec): hold-to-record, timer, language picker, photo. Opus/WebM.
- Check: playback works on your Android phone (HTTPS via LAN IP or a tunnel; the mic needs HTTPS).

**2.4 IndexedDB queue with Dexie**
- Learn: [Dexie tutorial](https://dexie.org/docs/Tutorial/Getting-started) and `useLiveQuery`.
- Build: a `reports` store with audio blob, metadata, `crypto.randomUUID()`; an outbox list with sync state.
- Check: record in airplane mode, reload, the report is still there.

**2.5 Service worker + PWA**
- Learn: [web.dev PWA course](https://web.dev/learn/pwa/), service worker lifecycle, [vite-plugin-pwa](https://vite-pwa-org.netlify.app/).
- Build: installable app, cached shell, self-hosted fonts.
- Check: install on your phone, airplane mode, open from the home screen.

**2.6 Upload + sync endpoint**
- Learn: S3 [presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html); idempotency.
- Build: `POST /uploads/presign` (boto3 + MinIO), `POST /reports/sync` upserting on the client UUID; client sync on `online` with exponential backoff.
- Check: sync the same batch twice; no duplicates.

**2.7 Celery + Sarvam speech-to-text**
- Learn: [Celery first steps](https://docs.celeryq.dev/en/stable/getting-started/first-steps-with-celery.html); `autoretry_for`, `retry_backoff`.
- Build: `transcribe_report` task: download audio, Saaras `transcribe` + `translate`, save both, find ward, set `open`.
- Check: record offline, reconnect; within a minute the row has both transcripts and a ward.

**2.8 First Playwright test**
- Learn: [Playwright intro](https://playwright.dev/docs/intro), `context.setOffline(true)`.
- Build: offline record → online → expect "Sent".
- Check: passes in CI.

## Week 3: map console and live feed (Atom 2)

Goal: a full-screen Bengaluru map where replayed grievances and new field reports appear live.

**3.1 Console shell + server state**
- Learn: [TanStack Query overview](https://tanstack.com/query/latest/docs/framework/react/overview).
- Build: `apps/console` with login, map route, reports route; `useReports(filters)`; `StatusStrip` on top.
- Check: changing a filter makes one request, switching back is a cache hit.

**3.2 Client state with Zustand**
- Learn: [Zustand intro](https://zustand.docs.pmnd.rs/getting-started/introduction). Server data in TanStack Query, UI state in Zustand.
- Build: `useConsoleStore` (selection, filters, layer toggles, replay clock).
- Check: selecting a queue row highlights the map pin, no prop drilling.

**3.3 MapLibre + offline tiles**
- Learn: [MapLibre examples](https://maplibre.org/maplibre-gl-js/docs/examples/), [Protomaps](https://docs.protomaps.com/).
- Build: Bengaluru PMTiles, dark muted style using `map-ground` and `line-strong`.
- Check: network off (app loaded), map still pans and zooms.

**3.4 Deck.gl layers**
- Learn: [Deck.gl getting started](https://deck.gl/docs/get-started/getting-started), [with MapLibre](https://deck.gl/docs/developer-guide/base-maps/using-with-maplibre).
- Build: wards `GeoJsonLayer`, `HeatmapLayer`, report pins per `MapMarkers` spec, hazard layer; `/stats/wards`, `/wards` with ETag.
- Check: hovering a ward shows name and counts; layers toggle.

**3.5 WebSockets end to end**
- Learn: [FastAPI WebSockets](https://fastapi.tiangolo.com/advanced/websockets/), [Redis pub/sub](https://redis.io/docs/latest/develop/interact/pubsub/).
- Build: `/ws` with auth, subscribe filters, heartbeat, `seq`; Celery publishes `report.created`; `useLiveFeed` with reconnect + `lastSeq`.
- Check: restart the API mid-stream; the console reconnects and fills the gap.

**3.6 Grievance replay**
- Build: Celery beat task publishing grievances in time order at a chosen speed + `replay.clock`; `ReplayBar`.
- Check: at 60× a day of grievances plays in 24 minutes.

**3.7 Queue + detail sheet**
- Learn: [TanStack Virtual](https://tanstack.com/virtual/latest).
- Build: `IncidentQueue` (virtualised, `j`/`k`), `DetailSheet` (facts grid, transcripts, audio, timeline, actions), `PATCH /reports/{id}` with optimistic update.
- Check: 5,000 rows scroll smoothly; a status change rolls back if the API fails.

## Week 4: natural-language queries and spoken alerts (Atom 3)

Goal: type or say a question and the map filters itself; severe reports are read aloud.

**4.1 How LLM structured output works**
- Learn: Sarvam chat completions `response_format` + `max_tokens`; Pydantic `model_json_schema()`.
- Build: scratch script parsing "flooding near Hebbal last 6 hours" into `ReportFilter`.
- Check: output validates with `ReportFilter.model_validate_json`.

**4.2 The `/nl/query` endpoint**
- Build: system prompt with categories, statuses, ward names; ward fuzzy match; one retry; log to `nl_queries`.
- Check: 15 example questions, at least 13 parse correctly (pytest).

**4.3 Command bar + filter chips**
- Learn: [Radix primitives](https://www.radix-ui.com/primitives/docs/overview/introduction).
- Build: `CommandBar` (`/` or ⌘K), chips editable before Enter, updates Zustand filters.
- Check: a wrong guess is fixed in two clicks without retyping.

**4.4 Voice search**
- Build: mic → Saaras `translate` → `/nl/query`.
- Check: asking in Kannada filters the map correctly.

**4.5 Spoken alerts with Bulbul**
- Learn: TTS streaming options; [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API).
- Build: severity-5 report → Celery writes alert → Bulbul stream → `alert.audio` chunks → console plays in order, mute toggle.
- Check: first audio within ~1 s; record the real number.

## Week 5: performance and ingestion dashboard (Atom 4)

**5.1 Measure first** — [web.dev Learn Performance](https://web.dev/learn/performance/), DevTools throttling. Record a baseline for every metric in `PERF.md`.

**5.2 Bundle size** — `React.lazy`, dynamic `import()`, [rollup-plugin-visualizer](https://github.com/btd/rollup-plugin-visualizer); lazy-load MapLibre/Deck.gl; size-limit in CI. Check: both apps under budget.

**5.3 Rendering** — React Profiler, `memo`, Deck.gl `updateTriggers`; batch socket events per animation frame; clustering in a Web Worker. Check: 10k points ≥ 50 fps at 4× CPU.

**5.4 API** — `EXPLAIN ANALYZE`, [Locust](https://docs.locust.io/en/stable/quickstart.html); indexes on `reports(status, created_at)` + GiST on `location`; cursor pagination. Check: p95 < 150 ms.

**5.5 Ingestion dashboard** — [Recharts](https://recharts.org/en-US/guide) styled with tokens; replay controls, queue depth, STT success/latency, sync failures. Check: pausing the worker grows the queue; restart drains it.

## Week 6: design pass, Electron, deploy

**6.1 Design pass** — empty/loading/error states everywhere, motion, shortcuts, Kannada/Hindi checks. Run `/ui-review` on every screen; compare side by side with `references/`.

**6.2 Storybook** — [Storybook for React + Vite](https://storybook.js.org/docs/get-started/frameworks/react-vite); stories for every `packages/ui` component and state. Publish the link.

**6.3 Electron** — [Electron tutorial](https://www.electronjs.org/docs/latest/tutorial/tutorial-prerequisites); `contextIsolation`, no `nodeIntegration`; ship PMTiles inside; Electron Forge for Windows/macOS. Check: opens and shows the map with Wi-Fi off.

**6.4 Deploy** — Railway/Fly.io (API, worker, beat, Postgres, Redis), Vercel (frontends), R2; Sentry; rate limits; demo logins; "Start replay". Check: a friend on mobile data sees the live map.

**6.5 README + video** — architecture diagram, performance table, data licences, setup; record the 90-second demo. Check: someone new can run it from the README alone.

## Weeks 7–8: the agent layer (Atom 5, for Cowork)

**7.1 How an agent loop works** — tool calling on sarvam-105b via `/v2/chat/completions`; 60-line scratch script with one fake tool, `parallel_tool_calls: false`, high `max_tokens`. Check: it calls the tool, uses the result, answers. Write the loop from memory.

**7.2 Data model + turn API** — migration for `conversations`, `turns`, `turn_events`, `tool_calls`, `artifacts`; `POST /conversations/{id}/turns` with `Idempotency-Key`. Check: same key twice returns the same turn.

**7.3 Agent loop in Celery** — `run_turn` with step limit, cancel flag, token totals, events with `seq` to Postgres then Redis. Check: events read back in order.

**7.4 Tools + sandbox** — Docker limits and `--network none`; `query_reports`, `ward_stats`, `save_artifact`, `run_python` (no network, 512 MB, 60 s); skip calls whose `callId` has a result. Check: `while True: pass` is killed at 60 s and reported.

**7.5 SSE with resume** — [MDN SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), `id:` + `Last-Event-ID`; replay from Postgres then Redis, 15 s heartbeats; `AgentPanel` in the console. Check: drop the network 10 s mid-turn, no missing or doubled events.

**8.1 MCP server** — [Model Context Protocol](https://modelcontextprotocol.io/) Python SDK; expose `query_reports`, `ward_stats`. Check: ask Claude Desktop about Hebbal flooding through it.

**8.2 Failure tests** — kill the worker mid-turn, retry the POST, drop the stream; assert no duplicate tool runs or events.

**8.3 Evals + cost** — 15–20 tasks with expected outputs; success rate, time to first token, tokens per task; one optimisation, measured before/after in `PERF.md`.

**8.4 Design doc** — `docs/agent-design.md`: event model, idempotency and retry rules, trade-offs. Check: you can walk someone through it in 5 minutes.
