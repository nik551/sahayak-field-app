# Security rules

- Secrets live only in `.env` (git-ignored). `.env.example` lists the names with fake values. Never print, log or commit a key.
- The Sarvam API key is used only by the backend. The browser never calls Sarvam directly.
- All input is validated by Pydantic on the backend. The frontend uses the generated types in `packages/api-types` and never trusts data it did not validate.
- The LLM never writes SQL. It returns JSON matching a Pydantic model, which the backend turns into a parameterised SQLAlchemy query.
- Agent `run_python` code runs only in a throwaway Docker container: `--network none`, 512 MB, 60 s, non-root, no host mounts except a temp output dir.
- Auth: JWT with role claims; every route declares the role it needs (`require_role`). Default deny.
- Rate-limit `/nl/query`, `/tts` and agent turns per user so a public demo can't drain Sarvam credits.
- Presigned upload URLs expire in 5 minutes and are scoped to one object key and content type.
- Electron: `contextIsolation: true`, `nodeIntegration: false`, a strict Content-Security-Policy, no remote code.
