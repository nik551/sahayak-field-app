"""Write FastAPI's OpenAPI description to packages/api-types/openapi.json.

`pnpm gen:api` runs this, then openapi-typescript turns the JSON into TypeScript types.
Needs no database and no real secrets (see the placeholders below).

Run from backend/:  uv run python -m scripts.export_openapi [output.json]
"""

import json
import os
import sys
from pathlib import Path

# The app builds its database engine and reads settings when it is imported. Describing the API needs
# neither a live database nor real secrets, so use harmless placeholders unless the environment sets them.
os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://openapi:openapi@localhost/openapi")
os.environ.setdefault("JWT_SECRET", "openapi-export-placeholder-not-a-secret")

from app.config import REPO_ROOT  # noqa: E402
from app.main import app  # noqa: E402

DEFAULT_OUTPUT = REPO_ROOT / "packages" / "api-types" / "openapi.json"


def export_openapi(output: Path) -> None:
    # sort_keys + a trailing newline make the file stable, so `git diff` shows only real API changes.
    text = json.dumps(app.openapi(), indent=2, sort_keys=True, ensure_ascii=False) + "\n"
    # Explicit UTF-8 and LF: Windows would otherwise pick cp1252 and CRLF.
    output.write_text(text, encoding="utf-8", newline="\n")


def main() -> None:
    output = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUTPUT
    export_openapi(output)
    print(f"wrote {output}")  # noqa: T201  (CLI script output)


if __name__ == "__main__":
    main()
