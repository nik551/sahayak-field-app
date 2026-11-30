# Learning log

**Current step:** 2.5

One entry per step (use `/note` in Claude Code). Keep each under 8 lines. This becomes interview prep and blog material.

## Template
### YYYY-MM-DD · Step X.Y — what I built
- **What it does:** …
- **Gotcha:** …
- **Interview line:** …

## Sarvam latencies (Step 0.4 baseline)
| Call | Latency | Notes |
| --- | --- | --- |
| Saaras transcribe (Hindi, ~8 s, TTS round trip) | 1.13 s | saaras:v3, mode transcribe; Kannada not tested yet |
| Bulbul TTS (Hindi sentence) | 1.60 s | bulbul:v4-flash, kavya_hi_conversational; speakers are model-specific |
| sarvam-105b question | 3.07 s | max_tokens 4096, finish_reason stop |
| sarvam-105b with one tool | 1.05 s | returned tool_calls get_weather({"city":"Bengaluru"}) |

## Entries
### 2026-11-30 · Step 2.4 — IndexedDB queue with Dexie
- **What it does:** releasing the record button writes a report to IndexedDB first (UUIDv4 from `crypto.randomUUID()`, audio Blob, optional photo Blob, language, status `queued`), before waiting for GPS or any network. GPS is added afterwards with its own `locationStatus` (pending / found / unavailable). The list uses `useLiveQuery`, so the screen updates by itself when the database changes. "Saved on phone · N" is only shown for rows that are really stored.
- **Gotcha:** jsdom swaps in its own `Blob`, which fake-indexeddb cannot clone (reads back as `{}`, `size` undefined); the test setup uses Node's `Blob`/`File`. Fake timers also hang IndexedDB (it needs the real `setTimeout`/`setImmediate`), so tests fake only `setInterval` and `Date`. A bare `null` location cannot mean both "still looking" and "failed", so it needs its own status. Dexie plus its React hooks cost about 34 KB gzipped.
- **Also handled:** `navigator.storage.persist()` so the browser does not evict unsent reports; a visible message (and a disabled button) when IndexedDB is blocked; a message when the write fails (for example no space) so the app never claims it kept a report it did not.
- **Check, honestly:** "record, reload, still there" is proved by a test that unmounts and remounts the app. A true airplane-mode reload of the page itself needs a service worker (step 2.5); until then, recording offline works, but reloading the page needs the dev server.
- **Interview line:** Offline-first means the local database is the source of truth: the UI reads from it, the network only ever copies from it.

### 2026-11-30 · Step 2.3 — recording audio, GPS and photos
- **What it does:** hold the disc to record Opus/WebM at ~16 kbps with a live timer and waveform; slide left or press Escape to cancel; Space/Enter toggles for keyboard users. GPS is requested only after recording starts, never blocks saving, and may be null. "Add photo" is `<input type=file capture=environment>`. The clip plays back from a Blob URL.
- **Gotcha:** the finger can lift before the permission prompt is answered; `start()` is still awaiting `getUserMedia` while `stop()` runs, so the hook keeps an `aborted` flag and releases a stream that arrives late (otherwise the mic stays on with nobody recording). Also: `.stop()` on every track is what turns the browser's mic light off, jsdom has no MediaRecorder/GPS so tests use fakes, and fakes cannot prove a real microphone works.
- **Malayalam added** after the laptop test: one code in `LANGUAGES`, its name in its own script, one full catalogue; TypeScript and the catalogue tests enforce the rest. Sarvam's Saaras supports `ml-IN`, so the same language can later be the recording language. Needs `@fontsource/noto-sans-malayalam` in step 2.5 and a native-speaker review of the first-pass strings.
- **Laptop check passed:** 3 s clip, 8 KB, audio/webm;codecs=opus, plays back, GPS fix with ±111 m (Wi-Fi location).
- **Pending:** real-phone check (Android Chrome codec, long-press behaviour, camera capture, GPS accuracy) is deferred to step 2.5, when the phone setup is needed for the PWA install anyway. The microphone works on `http://localhost` on the laptop because localhost counts as a secure context.
- **Interview line:** Recording is a small state machine (idle, requesting, recording) with a release path for every exit: tap too short, cancel, denied permission, release mid-prompt, unmount.

### 2026-11-30 · Step 2.2 — generated API types
- **What it does:** `pnpm gen:api` = a Python script writes FastAPI's OpenAPI JSON (placeholder env vars, so no database or secrets needed), then `openapi-typescript` turns it into `packages/api-types/src/schema.d.ts`. A type-level contract test in `apps/field` fails `pnpm typecheck` if a field the app reads is renamed or retyped.
- **Gotcha:** `openapi-typescript` crashed (`ts.factory` is undefined) under TypeScript 7, because the new native compiler has no JS compiler API; the types package is pinned to TypeScript 5 while the apps stay on 7. Also, Pydantic output fields with defaults came out optional (`transcript_en?:`) until `json_schema_serialization_defaults_required=True` on `ReportOut`.
- **Interview line:** Pydantic is the single source of truth for the API shape; renaming a field breaks the frontend build, not a worker's phone.

### 2026-11-30 · Step 2.1 — Vite + React + Tailwind v4 + design tokens
- **What it does:** `apps/field` (React 18, Vite) imports one CSS file from `@sahayak/ui`; `Button` and `SyncBadge` live in the shared package as plain TypeScript source (no build step); tokens flow `tokens.json` → `gen_tokens.py` → `tokens.css` → Tailwind utilities, and `<html data-theme="light">` picks the Field theme.
- **Gotcha:** `gen_tokens.py` crashed on Windows (it read `tokens.json` with the cp1252 default encoding), and I first hid the crash by discarding output, which made it look "in sync". Always read the exit code. Also, `--saffron-soft`/`-line` tints are separate literals, so changing `--saffron` alone leaves them orange.
- **Gotcha 2 (found in review):** Tailwind v4 only scans the app's own folder, so utility classes used inside `packages/ui` (`min-h-12`, `cursor-pointer`) were silently missing from the built CSS until I added `@source "../../../packages/ui/src"`. Also import `components.css` with `layer(components)` or its unlayered rules beat every Tailwind utility passed in via `className`.
- **Gotcha 3:** a `role="status"` live region must not be unmounted when the state changes; swapping it for a `<button>` on "failed" meant the most important message was never announced.
- **Localisation (decision change):** the UI is English by default with a Kannada/Hindi switch (saved in localStorage, sets `<html lang>`). A tiny typed catalogue (`apps/field/src/i18n`) with English as the source of truth means TypeScript refuses to compile if a language misses a key; a test also checks `{placeholders}` match. No i18n library for three languages. Translations are first-pass and need a native-speaker review.
- **Interview line:** The shared UI package ships source, so there is no build step to keep in sync; every colour is a token, so a retheme is one JSON edit plus one generator run; and a missing translation is a compile error, not a blank label in production.

### 2026-11-30 · Step 1.8 — tests + CI
- **What it does:** 33 pytest tests (login, roles, ward lookup, token security) against a real throwaway Postgres whose schema comes from the real Alembic migrations; Ruff and mypy (strict on app/) run alongside. CI was written then removed for now, so the checks run locally.
- **Gotcha:** async test fixtures can't share the app's engine across event loops, so tests override `get_session` with a per-test NullPool engine. My "swapped lat/lon gives 422" assumption was wrong: 77.59 is a legal latitude, so it's a 404.
- **Interview line:** Tests build their schema with `alembic upgrade head`, so a broken migration fails CI, not production.

### 2026-11-30 · Step 1.7 — auth with roles
- **What it does:** `POST /auth/login` (OAuth2 password form, phone as username) returns a JWT with `sub` and `role`; `current_user` and `require_role(...)` dependencies give 401 vs 403; admins pass every role check.
- **Gotcha:** unknown phone and wrong password return the identical 401 and both run one argon2 verify (against a dummy hash), so neither message nor timing reveals which phones exist.
- **Interview line:** 401 means "who are you?", 403 means "I know you, you can't do that"; default-deny comes from every router declaring its dependency.

### 2026-11-30 · Step 1.6 — ingest the data
- **What it does:** 225 wards, 200 flood-prone points, and 20,000 recent BBMP grievances placed at random points inside their ward (`approx_location = true`); every script is idempotent.
- **Gotcha:** 37 of the 225 ward polygons were invalid (self-intersections), fixed with Shapely `make_valid`. Grievance dates include 1900 and 2048 typos, and only ~85% of ward names match the 2023 ward names. OpenCity is behind Cloudflare, so the flood KML is a manual download.
- **Interview line:** I validated geometry and measured match rates before trusting the data: 0 points fall outside their assigned ward.

### 2026-11-30 · Step 1.5 — PostGIS basics
- **What it does:** practice queries in `backend/scripts/sql/postgis_practice.sql`: ST_Contains, ST_DWithin (::geography for metres), `&&` with ST_MakeEnvelope, KNN with `<->`.
- **Gotcha:** PostGIS points are (lon, lat) = (x, y), the reverse of how people say coordinates.
- **Interview line:** A GiST index is an R-tree over bounding boxes: it cheaply discards wards whose box can't contain the point, so the exact (expensive) ST_Contains only runs on one or two candidates (`EXPLAIN` shows Index Scan on idx_wards_geom).

### 2026-11-30 · Step 1.2 to 1.4 — FastAPI, Pydantic, SQLAlchemy + Alembic
- **What it does:** health route; Pydantic report schemas with severity 1-5 and timezone-aware datetimes; six async SQLAlchemy models with PostGIS columns and a migration whose downgrade round-trips.
- **Gotcha:** the PostGIS image's tiger/topology tables made Alembic autogenerate emit DROP TABLE, so `include_object` ignores tables we don't own; GeoAlchemy2 also builds the GiST index itself, so the migration needs `spatial_index=False`.
- **Interview line:** I read every autogenerated migration before running it: autogenerate is a draft.

### 2026-11-30 · Step 1.1 — monorepo + Docker Compose
- **What it does:** pnpm workspace (apps/*, packages/*) plus Compose running PostGIS, Redis and an S3-compatible store with healthchecks.
- **Gotcha:** minio/minio vanished from Docker Hub and Quay (archived Feb 2026); swapped to RustFS. Also: SELECT postgis_version() right after `up` fails until the DB finishes init, so wait for "healthy".
- **Interview line:** I kept object storage behind S3_ENDPOINT_URL, so replacing MinIO took one service block and no app code changes.

### 2026-11-30 · Step 0.5 — git hygiene
- **What it does:** repo on GitHub via an SSH host alias (`github-personal`); .gitignore keeps .env, audio and scratch/ out.
- **Gotcha:** "Repository not found" with a working SSH key means the repo doesn't exist at that owner/name, not an auth problem. Check with `ssh -T git@<alias>` first.
- **Interview line:** I verify nothing sensitive is tracked with `git ls-files` before every first push.

### 2026-11-30 · Step 0.4 — first calls to Sarvam
- **What it does:** raw `httpx` calls to Saaras (multipart upload, `transcript` field), Bulbul (JSON in, base64 WAV out) and `sarvam-105b` (OpenAI-style chat, with one tool returning `tool_calls`).
- **Gotcha:** TTS speakers are model-specific (`priya` gave 400 on `bulbul:v4-flash`; the error body lists valid ones). Reasoning tokens count toward `max_tokens`, so set it high.
- **Interview line:** I measured each Sarvam call's latency before designing around it (STT ~1 s, TTS ~1.6 s, LLM 1–3 s) and round-tripped Hindi TTS → STT to verify quality.

### 2026-11-30 · Step 0.1 — toolchain installed
- **What it does:** uv (Python versions, venvs and packages, like nvm + npm in one), Docker Desktop (infra as containers), pnpm (workspaces).
- **Gotcha:** `docker run` failed with "npipe dockerDesktopLinuxEngine not found" because the Docker CLI was installed but Docker Desktop (the daemon) wasn't running. Start the app and wait for "Engine running".
- **Interview line:** I use uv for reproducible Python envs and Docker Compose to run Postgres/Redis locally, so setup is one command.
