# Learning log

**Current step:** 1.2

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
