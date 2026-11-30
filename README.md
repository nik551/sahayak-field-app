# Sahayak

A voice-first, offline-first field operations platform for Bengaluru civic and flood response, built on [Sarvam AI](https://docs.sarvam.ai).

- **Field workers** record a voice report (Kannada, Hindi or English) in a PWA that keeps working without a network.
- **Supervisors** watch reports arrive live on a map, ask questions in plain language, and hand tasks to an agent.
- **The backend** turns audio into text with Sarvam's speech models, places each report in one of Bengaluru's 225 wards with PostGIS, and serves it to both apps.

Status: early. The backend foundation is built and tested; the two frontends and the agent are next. See the roadmap below.

## What works today

- FastAPI service with JWT login and role checks (`worker`, `supervisor`, `admin`; default-deny, 401 vs 403)
- PostgreSQL + PostGIS schema managed with Alembic: users, teams, wards, reports, report events, hazard zones
- Real Bengaluru data loaded by repeatable scripts: 225 wards, 200 flood-prone points, and grievances replayed as reports
- Ward lookup from GPS coordinates through a GiST-indexed spatial query (`GET /wards/lookup`)
- 33 tests against a real PostGIS database; Ruff and strict mypy on the app
- One typed contract: `pnpm gen:api` turns the Pydantic models into TypeScript types, and a contract test fails the frontend build if the backend renames a field it uses
- Design system (`design-system/`) and shared tokens/Tailwind theme (`packages/ui`) specified for the apps

## Roadmap

| Area | State |
| --- | --- |
| Backend foundation: schema, ingest, auth, tests | Done |
| Field app: voice capture, IndexedDB queue, background sync, PWA | Next (`apps/field`) |
| Report sync, upload and Sarvam transcription pipeline (Celery) | Planned |
| Supervisor console: live map, command bar, replay | Planned (`apps/console`) |
| Natural-language queries and the agent layer | Planned |

Architecture and milestones: [docs/plan.md](docs/plan.md). Step-by-step build guide: [docs/build-guide.md](docs/build-guide.md).

## Quick start

You need Docker Desktop, [uv](https://docs.astral.sh/uv/) and Node 22+ with pnpm.

```bash
cp .env.example .env            # then set JWT_SECRET to a random 32+ character value
docker compose up -d            # PostGIS, Redis, S3-compatible storage

cd backend
uv sync
uv run alembic upgrade head     # create the schema
uv run python -m scripts.ingest.download   # raw datasets into data/ (see the manual KML step below)
uv run python -m scripts.ingest.wards
uv run python -m scripts.ingest.hazards
uv run python -m scripts.ingest.grievances # most recent 20,000 by default; --limit N to change
uv run python -m scripts.seed_users        # demo users, one per role
uv run fastapi dev              # API on :8000, interactive docs at /docs
```

Demo logins (phone as username): `9000000001` worker, `9000000002` supervisor, `9000000003` admin. The default password is `sahayak-demo`, or whatever `SEED_PASSWORD` was set to when seeding. Use your own anywhere public.

Generate a secret with `python -c "import secrets; print(secrets.token_urlsafe(48))"`. Never commit `.env`.

Run the checks from `backend/`:

```bash
uv run ruff check .
uv run mypy
uv run pytest        # needs the Docker `db` service; uses its own sahayak_test database
```

The Sarvam API key (`SARVAM_API_KEY`) is only needed once the transcription pipeline lands. It is used by the backend only, never the browser.

## Repo layout

```
apps/field/        React + Vite PWA for field workers (not built yet)
apps/console/      React + Vite supervisor console (not built yet)
backend/           Python 3.12, FastAPI, SQLAlchemy 2 (async), GeoAlchemy2, Alembic
  app/             api, models, schemas, services, config, security
  alembic/         migrations
  scripts/         ingest (wards, hazards, grievances), seed_users, SQL practice queries
  tests/           pytest, real PostGIS
packages/ui/       design tokens, Tailwind theme, shared components
packages/api-types/ TypeScript types generated from the backend's OpenAPI schema (pnpm gen:api)
design-system/     brand book and an HTML preview of every component
docs/              plan, build guide, rules, workflow
```

Stack: React, Vite, Tailwind v4, Deck.gl, Dexie and Workbox on the front end; FastAPI, PostgreSQL + PostGIS, Redis, Celery and S3-compatible storage on the back end; Sarvam's Saaras (speech-to-text), Bulbul (text-to-speech) and `sarvam-105b` (LLM with tool calling). Local object storage is [RustFS](https://github.com/rustfs/rustfs), swappable for any S3-compatible service through `S3_ENDPOINT_URL`.

## Data sources and licences

The repo contains no datasets. `data/` is git-ignored; `uv run python -m scripts.ingest.download` fetches the raw files, then the `wards`, `hazards` and `grievances` scripts load them into PostGIS (all safe to re-run).

| Data | Source | Licence / terms | Used for |
| --- | --- | --- | --- |
| BBMP ward boundaries, 2023 delimitation (225 wards) | [Vonter's gist](https://gist.github.com/Vonter/1a31ff6c48e1418736c81651981c99e1), `BBMP_Wards_2023.geojson` | The gist states no licence. Check the upstream BBMP source before redistributing. | `wards` table, map overlay, point-in-ward lookup |
| Citizen grievances (Sahaaya 2.0), 2020 to Aug 2026 | [Vonter/bbmp-citizen-grievances](https://github.com/Vonter/bbmp-citizen-grievances), scraped from the [Bengaluru Smart City portal](https://smartoneblr.com/NicApplicationStatus.htm) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The repo notes that some individual contents are BBMP copyright. | `reports` with `source = grievance_replay`, replayed as the live feed |
| Flood-vulnerable locations (200 points) | [OpenCity: Flooding Locations in Bengaluru Urban](https://data.opencity.in/dataset/flooding-locations-in-bengaluru-urban), "Map of Locations Vulnerable to Flooding" KML. Original source: KSRSAC. | The dataset page lists no licence. Check the page for terms before redistributing. | `hazard_zones` overlay |

**What is real and what is generated**

- Real: ward shapes and names, flood-point coordinates and names, and each grievance's category, sub-category, date, ward name and status.
- Generated by Sahayak: the grievance source has no coordinates, so each report is placed at a random point inside its ward (`approx_location = true`, seeded for repeatability); severity is synthetic (a per-category base value plus or minus 1); source categories and statuses are mapped onto Sahayak's own (for example `Closed` becomes `resolved`); demo users and any assignments.
- Cleaning: 37 ward polygons had self-intersections and are repaired with Shapely `make_valid`; grievance rows with impossible dates (1900, 2048), unmapped categories, or ward names that match no 2023 ward (about 15% of category-relevant rows) are dropped; only the most recent 20,000 are loaded by default (`--limit`).
- The flood KML is a manual download (OpenCity blocks scripted requests): open the dataset page in a browser, download "Map of Locations Vulnerable to Flooding" and save it as `data/flood_points.kml` before running the `hazards` script. `download.py` prints the same instructions.

If you publish a database built from the ODbL grievance data, the licence asks for attribution and share-alike on the derived database. This section is a summary, not legal advice.

## Working on this project

The project is built step by step with Claude Code. See [docs/workflow.md](docs/workflow.md) for the slash commands, the rules files and how the design system is used.
