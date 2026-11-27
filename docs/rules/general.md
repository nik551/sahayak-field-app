# General rules

- TypeScript strict mode everywhere on the frontend; Python type hints everywhere on the backend (mypy strict on `app/`).
- Small, focused files. A component file over ~200 lines or a Python module over ~300 lines is a sign to split.
- Names say what things are: `useReportsQuery`, `transcribe_report`, `ReportFilter`. No `utils2`, `helpers`, `data`.
- No dead code, no commented-out code, no `console.log` / `print` left in commits (use the logger).
- Every external call (Sarvam, S3, Redis) goes through one wrapper module so it can be mocked in tests and swapped later.
- Errors are handled where they can be handled; otherwise they propagate with context. Never swallow an exception.
- Prefer boring, well-documented libraries already in the stack over new ones. Ask before adding any dependency.
- Write the test that proves a step's Check before or with the code, not after.
- Times are stored in UTC and shown in IST (Asia/Kolkata), 24-hour.
- IDs created offline are UUIDv4 from the client (`crypto.randomUUID()`); the server upserts on them.
