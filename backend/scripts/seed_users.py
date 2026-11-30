"""Create one demo user per role. Safe to re-run (skips phones that exist).

Passwords come from SEED_PASSWORD (default is for local demos only; set your own anywhere public).

Run from backend/:  uv run python -m scripts.seed_users
"""

import asyncio
import os

from sqlalchemy import select

from app.db import SessionLocal, engine
from app.models import User
from app.schemas.user import UserRole
from app.security import hash_password

DEMO_USERS: list[tuple[str, str, UserRole, str]] = [
    ("Asha (field worker)", "9000000001", UserRole.worker, "kn-IN"),
    ("Ravi (supervisor)", "9000000002", UserRole.supervisor, "en-IN"),
    ("Meera (admin)", "9000000003", UserRole.admin, "en-IN"),
]


async def seed_users() -> int:
    password = os.environ.get("SEED_PASSWORD", "sahayak-demo")
    created = 0
    async with SessionLocal() as session:
        for name, phone, role, lang in DEMO_USERS:
            if await session.scalar(select(User).where(User.phone == phone)):
                continue
            session.add(
                User(
                    name=name, phone=phone, role=role.value, preferred_lang=lang,
                    password_hash=hash_password(password),
                )
            )
            created += 1
        await session.commit()
    return created


async def main() -> None:
    created = await seed_users()
    print(f"created {created} user(s); phones 9000000001 (worker), 9000000002 (supervisor), 9000000003 (admin)")  # noqa: T201
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
