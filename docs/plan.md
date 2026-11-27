# Sahayak Field Console — Full-Stack Build Plan

Portfolio project for Sarvam AI (Frontend Engineer and Cowork full-stack roles). Living version: the "Sahayak Field Console — Full-Stack Build Plan" doc in Claude. This file is the copy for the repo.

## Pitch

Sahayak is a full-stack, voice-first field operations platform for Bengaluru civic and flood response. Field workers file voice reports in Kannada, Hindi or code-mixed speech, even with no signal. Supervisors watch them land live on a map and query it in plain language. It runs on Sarvam's own speech, TTS and LLM APIs.

**Who uses it**
- **Field worker** (low-end Android, patchy 3G): records a voice report and a photo; offline queueing and auto-sync.
- **Supervisor** (command-centre laptop or Electron desktop app): live map, incident queue, natural-language filters, spoken alerts, agent tasks.
- **Admin**: wards, teams, categories, sync and ingestion health.

**Why it fits the Sarvam frontend JD**

| JD line | Where Sahayak proves it |
| --- | --- |
| Geospatial overlays, data viz | MapLibre + Deck.gl heatmap, clusters, ward polygons, time slider |
| Natural language access layers | LLM turns questions into validated filters on the map |
| Data ingestion dashboards | Grievance replay pipeline + ingestion health page |
| Offline-first, low-bandwidth | PWA with IndexedDB queue, background sync, offline PMTiles map |
| REST + WebSocket | REST for CRUD, WebSocket for the live feed and streamed TTS |
| State management, async data | Zustand for UI state, TanStack Query for server state |
| Performance engineering | Written budget, lazy-loaded map, measured on Slow 3G + 4× CPU throttle |
| Component libraries, design system | Shared `packages/ui` + `design-system/` used by all apps |
| Bonus: Electron, PWA, command-and-control UI | Supervisor console packaged as an Electron app |

The frontend is the star of the demo; the backend shows you can debug across the boundary. Atom 5 (agent layer) targets the Cowork role.

## Architecture

Three React apps talk to one Python FastAPI service. Postgres holds the truth, Redis fans events out to sockets and queues jobs, and a Celery worker calls Sarvam so no request waits on an AI call.

```
 Field app (PWA)        Supervisor console (web + Electron)      Admin dashboard
   │ batch sync              │ REST + WebSocket/SSE                    │ REST
   └──────────────┬──────────┴──────────────────┬──────────────────────┘
                  ▼                              ▼
             FastAPI (Python) — REST, WebSocket, SSE; Pydantic-typed
        ┌─────────┼──────────────┬───────────────────────┐
        ▼         ▼              ▼                       ▼
 PostgreSQL+PostGIS   Redis (pub/sub + Celery queues)   Object storage (R2/MinIO)
        ▲                        │ jobs
        └──── results ── Celery worker (STT, replay, TTS, agent) ──► Sarvam APIs
```

A report goes: phone queue → batch sync → Postgres → speech-to-text job → Redis pub/sub → every subscribed console. Natural-language queries are the one place the API calls the Sarvam LLM directly, because the supervisor is waiting.

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Field app | React + Vite PWA, Workbox (vite-plugin-pwa), Dexie (IndexedDB) | Offline queue, background sync, small bundle |
| Supervisor console | React + Vite, MapLibre GL, PMTiles, Deck.gl, Recharts | Geospatial layers + charts at scale |
| Desktop | Electron wrapping the console | Hardened client (bonus) |
| UI state / server state | Zustand / TanStack Query | JD's state and async patterns |
| Styling + components | Tailwind v4, Radix primitives, `packages/ui`, `lucide-react` | Design system across apps |
| API | Python 3.12, FastAPI (async), Pydantic v2, native WebSockets + SSE | Python like Sarvam's team; typed contracts + OpenAPI |
| Shared types | `openapi-typescript` (REST) + `json-schema-to-typescript` (socket/SSE messages) | Frontend types generated from Pydantic |
| Background jobs | Celery + Redis | STT, replay, TTS, agent loop, with retries |
| Live fan-out | Redis pub/sub (`redis.asyncio`) | Events reach sockets on every API instance |
| Database | PostgreSQL + PostGIS; SQLAlchemy 2 (async) + GeoAlchemy2; Alembic | Spatial queries |
| Geo + data scripts | GeoPandas, Shapely, pandas | Ingest wards, hazards, grievances |
| Files | S3-compatible (Cloudflare R2, MinIO locally), boto3 | Audio, photos, agent artifacts |
| AI | Sarvam Saaras (STT), Bulbul (TTS), sarvam-105b (LLM, tools + streaming) | The company's own stack |
| Auth | JWT with role claims (worker, supervisor, admin) | Enough for a demo |
| Testing | pytest + httpx, Vitest, Playwright (offline + throttled), Locust | Proves the performance claims |
| Tooling | uv, Ruff, mypy; pnpm + Turborepo | Fast installs, strict typing |
| Infra | Docker Compose locally; Vercel (frontends) + Railway or Fly.io (API, worker, Postgres, Redis) | Cheap, quick |
| Observability | Sentry (frontend + API), structlog | Production habits |

## Repo layout

```
apps/
  field/            React PWA for field workers
  console/          React supervisor console (+ electron/)
backend/
  app/
    api/            FastAPI routers: auth, reports, uploads, nl, stats, ws, turns
    models/         SQLAlchemy + GeoAlchemy2 tables
    schemas/        Pydantic models (source of all types)
    services/       sarvam client, geo lookups, sync logic, storage
    worker/         Celery tasks: stt, replay, tts, agent
  alembic/          migrations
  scripts/ingest/   load wards, grievances, flood points
  tests/            pytest
  pyproject.toml    managed with uv
packages/
  ui/               tokens, Tailwind theme, shared components
  api-types/        TypeScript generated from OpenAPI
design-system/      brand book + component previews (visual spec)
references/         UI reference screenshots
docs/               plan, build guide, rules
```

## Data sources

Real public Bengaluru data drives the map and the live feed. Only users and status changes are synthetic.

| Data | Source | Use |
| --- | --- | --- |
| Ward boundaries (225 wards, 2023) | [Vonter gist, GeoJSON](https://gist.github.com/Vonter/1a31ff6c48e1418736c81651981c99e1) · alt: [DataMeet](http://projects.datameet.org/Municipal_Spatial_Data/bangalore/), [2024 ArcGIS layer](https://www.arcgis.com/home/item.html?id=e08b4e093a8b440c91212fa4dca4fca7) | `wards` table, map overlay |
| Citizen grievances (Sahaaya 2.0) | [Vonter/bbmp-citizen-grievances](https://github.com/Vonter/bbmp-citizen-grievances) · [OpenCity BBMP grievances](https://data.opencity.in/dataset/bbmp-grievances-data) | Replayed in time order as the live feed |
| Flood-vulnerable locations | [OpenCity flooding locations](https://data.opencity.in/dataset/flooding-locations-in-bengaluru-urban/resource/a7d8a01f-1fbc-41e1-85f0-f15ea16b2d27) | Static hazard layer |
| Base map | OpenStreetMap Bengaluru extract cut to PMTiles (Protomaps) | Offline map tiles |
| Indic speech samples | [IndicVoices (AI4Bharat)](https://huggingface.co/datasets/ai4bharat/IndicVoices) · [Project Vaani](https://vaani.iisc.ac.in/) (CC-BY-4.0) | Testing voice reports across accents |
| Synthetic | Seed script | Workers, teams, assignments, statuses, offline scenarios |

- Check the grievance columns first. Rows with only a ward get a random point inside that ward's polygon (Shapely) and `approx_location = true`.
- Avoid AI-generated Kaggle flood data.
- Keep a Data sources + licences section in the README.

## Data model

| Table | Key columns | Notes |
| --- | --- | --- |
| `users` | id, name, phone, role (worker/supervisor/admin), team_id, preferred_lang | Roles drive route guards |
| `teams` | id, name, ward_ids[] | Wards a team covers |
| `wards` | id, ward_no, name, zone, geom (MultiPolygon, 4326) | GiST index |
| `reports` | id (client UUID), source (field/grievance_replay), category, severity 1–5, status, location (Point), ward_id, lang, transcript_native, transcript_en, audio_url, photo_url, approx_location, created_at (device), received_at (server), assigned_to | Client id = safe retries; created vs received shows offline delay |
| `report_events` | id, report_id, type (created/assigned/status_changed/note), actor_id, payload jsonb, at | Audit trail + timeline |
| `hazard_zones` | id, kind (flood_prone), name, geom | Static overlay |
| `nl_queries` | id, user_id, text, parsed_filter jsonb, ok, latency_ms, at | NL accuracy + latency |

**Report status flow:** `queued_on_device` (client only) → `received` → `transcribing` → `open` → `assigned` → `in_progress` → `resolved` (or `rejected`).

**Sync rule:** upsert on the client UUID; last write wins on status using `report_events` timestamps; conflicts are written as an event so the UI can show them.

## API and WebSocket contract

Every request, response and socket message is a Pydantic model in `backend/app/schemas`. FastAPI publishes OpenAPI at `/docs`; `pnpm gen:api` regenerates `packages/api-types`.

| Method + path | Who | What |
| --- | --- | --- |
| `POST /auth/login` | all | JWT with role claims |
| `POST /uploads/presign` | worker | Presigned URL for audio/photo |
| `POST /reports/sync` | worker | Batch upsert (≤50); per-item status |
| `GET /reports?bbox=&ward=&status=&category=&since=&cursor=` | supervisor | Filtered, cursor-paginated |
| `GET /reports/{id}` | supervisor | Report + events |
| `PATCH /reports/{id}` | supervisor | Assign, status, note |
| `GET /wards` · `GET /hazards` | all | GeoJSON with ETag |
| `GET /stats/wards?since=` | supervisor | Counts per ward/category |
| `POST /nl/query` | supervisor | Text in, validated filter out |
| `POST /tts` | supervisor | Short alert to audio (fallback) |
| `GET /admin/ingest/status` | admin | Replay and STT queue health |

**WebSocket `/ws`** (JWT in first message; heartbeat every 25 s)

| Direction | Message | Payload |
| --- | --- | --- |
| client → server | `subscribe` | `{ bbox?, wards?, categories? }` |
| server → client | `report.created` | id, point, category, severity, ward |
| server → client | `report.updated` | `{ id, status, assigned_to, transcript_en? }` |
| server → client | `alert.audio` | `{ reportId, chunk (base64), seq, final }` |
| server → client | `replay.clock` | simulated replay time |
| client → server | `ack` | `{ lastSeq }` for missed-event replay |

## Atoms

**Atom 1: Voice Report Capture** (`apps/field`) — hold-to-record, waveform, language picker, photo, GPS; saved to IndexedDB with a client UUID; Workbox background sync + backoff; presigned upload → `/reports/sync` → Celery calls Saaras (transcribe + translate) → PostGIS finds the ward; Opus ~16 kbps.

**Atom 2: Geospatial Overlay** (`apps/console`) — MapLibre from local PMTiles; Deck.gl wards, heatmap, clustered points, flood zones; time slider and replay; WebSocket updates batched per animation frame; virtualised incident queue; detail sheet with audio, both transcripts, timeline, assign/status.

**Atom 3: Natural Language Query Layer** — command bar with mic; LLM returns JSON matching a Pydantic model (never SQL), retried once; parsed filters shown as editable chips; severe reports trigger spoken alerts via Bulbul; `/nl/query` logs to `nl_queries`.

**Atom 4: Ingestion Dashboard** (admin) — replay controls, queue depth, STT success and latency, sync failures per device (Recharts).

## Agent layer — Atom 5 (for the Cowork role)

A supervisor hands Sahayak a task; an agent plans, calls tools, runs code in a sandbox and hands back files. Example: "Make a weekly flood report for Hebbal and Yelahanka wards and draft an alert for field teams in Kannada."

**How a turn runs**
1. `POST /conversations/{id}/turns` with `Idempotency-Key`; stored as `queued`, id returned at once.
2. Celery runs the loop: LLM with tools → run the tool → feed result back → repeat until done or step limit (12).
3. Every step is written to Postgres as an event and published on Redis; the client watches `GET /turns/{id}/events` over SSE.
4. Sandbox files are uploaded to R2 and saved as artifacts.
5. Ends `completed`, `failed` or `cancelled`, with tokens and cost recorded.

| Tool | What it does | Runs where |
| --- | --- | --- |
| `query_reports` | Filter reports by ward, category, status, time | API service (read-only SQLAlchemy) |
| `ward_stats` | Counts and trends per ward | API service |
| `map_snapshot` | PNG of the map for a bbox and filter | Headless browser task |
| `run_python` | Charts, CSV or PDF; no network, 512 MB, 60 s | Docker sandbox |
| `translate_text` / `speak_text` | Translation and Bulbul TTS | Sarvam APIs |
| `save_artifact` | Store a file and link it to the turn | R2 + Postgres |

`query_reports` and `ward_stats` are also served as an MCP server (Python MCP SDK).

| Table | Key columns | Notes |
| --- | --- | --- |
| `conversations` | id, user_id, title, created_at, updated_at | Cursor-paginated |
| `turns` | id, conversation_id, idempotency_key (unique per user), status, input, model, tokens_in, tokens_out, cost, started_at, ended_at | Retry with same key returns existing turn |
| `turn_events` | turn_id, seq, type, payload jsonb, at; PK (turn_id, seq) | Append-only; source of truth for streaming |
| `tool_calls` | id, turn_id, name, args, result, status, latency_ms | Debugging and evals |
| `artifacts` | id, conversation_id, turn_id, kind, filename, url, size_bytes | Files handed back |

**SSE events:** `turn.started`, `plan`, `text.delta`, `tool.call`, `tool.result`, `artifact.ready`, `turn.completed` / `turn.failed`, `heartbeat` (15 s).

**Correctness rules:** every event has a `seq`; reconnect sends `Last-Event-ID`, server replays from Postgres then switches to Redis (no gaps, no duplicates). Tool calls carry a `callId`; a retried task skips calls that already have a result. `POST /turns/{id}/cancel` sets a flag checked between steps. Per-user limits on concurrent turns and daily tokens.

**Measure:** time to first token / first tool call (p50, p95); tokens and cost per task before and after one optimisation; success rate on 15–20 eval tasks (pytest).

**LLM:** `sarvam-105b` via `/v2/chat/completions` (OpenAI-compatible): streaming, tools, JSON-schema output, 128K context. Set a high `max_tokens` (reasoning tokens count), `parallel_tool_calls: false`, `n = 1`. Sarvam-M is deprecated. See `.claude/skills/sarvam-api/SKILL.md`.

## Milestones (8 weeks + 3–4 days of Step 0)

Weeks 1–6 for the frontend role; weeks 7–8 add the agent layer for Cowork. Each week ends with a demo. If time runs short, cut Week 6 polish, not performance work.

- **Week 1:** monorepo, Docker Compose, CI; SQLAlchemy/GeoAlchemy2 models + Alembic; Pydantic schemas + generated TS types; GeoPandas ingest; auth + roles.
- **Week 2:** field PWA shell, recorder, Dexie queue, background sync, presigned uploads, `/reports/sync`, Celery STT with Saaras, first Playwright offline test.
- **Week 3:** MapLibre + PMTiles, Deck.gl layers, WebSocket feed with replay, grievance replay worker, queue and detail sheet.
- **Week 4:** `/nl/query` with structured output, filter chips, voice search, Bulbul spoken alerts, NL accuracy/latency logging.
- **Week 5:** performance budget work, frame-batched updates, Web Worker clustering, ingestion dashboard.
- **Week 6:** design pass, Storybook, Electron, deploy, Sentry, README, demo video.
- **Week 7:** agent tables, turn API with idempotency, Celery agent loop, tools + Docker sandbox, SSE with resume, agent panel.
- **Week 8:** MCP server, failure tests, evals + token/latency numbers, `docs/agent-design.md`.

## Performance budget

Set in Week 1, measured in CI, published in `PERF.md` (real numbers, even misses).

| Metric | Target | How measured |
| --- | --- | --- |
| Field app initial JS | < 120 KB gzipped | rollup-plugin-visualizer + size-limit in CI |
| Console initial JS (before map) | < 200 KB gzipped | Same, with Deck.gl/MapLibre lazy-loaded |
| Field app time to interactive | < 5 s | Lighthouse, Slow 3G + 4× CPU |
| Report saved while offline | < 200 ms after tap | Playwright, offline |
| Live map with 10,000 points | ≥ 50 fps panning | Chrome performance panel, 4× CPU |
| Socket event to pixel | < 300 ms p95 | Server + client timestamps |
| NL query to updated map | < 2.5 s p95 | `nl_queries.latency_ms` |
| API `/reports` with bbox | < 150 ms p95 | Locust on seeded data |

**Tests:** unit (Vitest: sync queue, chips; pytest: schemas, upsert, NL parsing); end to end (offline record → reconnect → appears on console, two Playwright contexts); resilience (kill API mid-sync, drop socket, no missed events); load (Locust, 500 socket clients, replay at 50×).

## Deployment, demo and application

- Frontends on Vercel; API, worker, Postgres, Redis on Railway or Fly.io; files on R2. Sarvam key server-side only; rate-limit `/nl/query`, `/tts`, agent turns. Seeded demo login per role; "Start replay" button.
- **Demo video (90 s):** airplane mode → record three Kannada/Hindi reports (queued) → network on → they appear live on the console with English transcripts → ask "show unresolved flooding near Hebbal in the last 6 hours" (chips) → severe report read aloud in Kannada → agent produces the weekly report → end on the README performance table and Electron app.
- **Resume line:** "Built Sahayak, an offline-first, voice-first field-ops platform on Sarvam APIs: React + Deck.gl console, PWA field app, FastAPI/PostGIS backend, streaming agent; 10k-point live map at 50+ fps on throttled CPU." Use real measured numbers.
- **Be upfront:** production experience is backend Node/TypeScript; the backend is Python to match Sarvam's stack; the project shows frontend depth.
- **Links:** live demo, repo, video, design system, architecture diagram in the README.
