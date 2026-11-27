# backend — Python FastAPI API + Celery worker

Python 3.12, managed with `uv`. FastAPI (async) + Pydantic v2, SQLAlchemy 2 (async) + GeoAlchemy2 + Alembic on PostgreSQL/PostGIS, Celery + Redis for jobs and pub/sub, boto3 for S3/MinIO/R2, httpx for Sarvam.

I come from Node/Express: when introducing a Python or FastAPI idea, compare it to the Node equivalent (decorator routes ≈ Express routes, `Depends` ≈ middleware/DI, Pydantic ≈ Zod, Alembic ≈ Prisma/Knex migrations, Celery ≈ BullMQ).

## Layout
```
app/api/        routers: auth, reports, uploads, nl, stats, ws, turns (agent)
app/models/     SQLAlchemy + GeoAlchemy2 models
app/schemas/    Pydantic models — the single source of truth for every API and socket shape
app/services/   sarvam.py (ONLY place that calls Sarvam), geo.py, sync.py, storage.py
app/worker/     Celery tasks: transcribe_report, replay, speak_alert, run_turn
alembic/        migrations
scripts/ingest/ wards.py, hazards.py, grievances.py (GeoPandas)
tests/          pytest
```

## Rules
- Every request/response/socket message is a Pydantic model in `app/schemas/`. After changing one, run `pnpm gen:api` at the repo root.
- Routes are thin: validate → call a service → return a schema. Business logic lives in `app/services/`.
- Database access is async SQLAlchemy sessions via a `get_session` dependency. Never build SQL with f-strings.
- Migrations: change models → `uv run alembic revision --autogenerate -m "..."` → read the generated file → `upgrade head`. Never edit a migration that's been committed; add a new one.
- Spatial: geometry columns are SRID 4326 with GiST indexes. Use `ST_Contains`, `ST_DWithin`, `ST_MakeEnvelope`.
- Idempotency: `/reports/sync` upserts on the client UUID; agent turns are unique on `(user_id, idempotency_key)`; tool calls skip if their `call_id` already has a result.
- Slow work (Sarvam speech-to-text, TTS, agent loop) runs in Celery, never inside a request. Tasks use `autoretry_for`, `retry_backoff`, and are safe to run twice.
- Live events: write to Postgres first, then publish to Redis with a `seq`. Socket and SSE handlers replay from Postgres after a client's last `seq`, then switch to Redis.
- Sarvam: see `.claude/skills/sarvam-api/SKILL.md`. Model `sarvam-105b` via `/v2/chat/completions`, high `max_tokens`, `parallel_tool_calls: false`.
- Logging with structlog (JSON in production). Include `report_id` / `turn_id` in every log line for that unit of work.
- Ruff + mypy clean; pytest with `httpx.AsyncClient` against the app and a real Postgres from Docker Compose.
