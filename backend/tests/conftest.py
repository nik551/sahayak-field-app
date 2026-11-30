"""Test setup: a throwaway Postgres database, real migrations, seeded users and wards.

Needs the Docker Compose `db` service (or a PostGIS service in CI). Tests never touch the dev database.
"""

import asyncio
import os
import uuid
from collections.abc import AsyncIterator
from datetime import UTC, datetime
from pathlib import Path

import pytest
from alembic.config import Config
from geoalchemy2 import WKTElement
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from alembic import command

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL", "postgresql+asyncpg://sahayak:sahayak@localhost:5432/sahayak_test"
)
# Must happen before any `app` import: Settings is cached on first use and the engine is built at import.
os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ.setdefault("JWT_SECRET", "test-secret-not-for-production-use-0123456789")

from app.db import get_session  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Report, User, Ward  # noqa: E402
from app.schemas.report import ReportCategory, ReportSource, ReportStatus  # noqa: E402
from app.schemas.user import UserRole  # noqa: E402
from app.security import hash_password  # noqa: E402

BACKEND_DIR = Path(__file__).resolve().parents[1]
PASSWORD = "test-password"
PHONES = {UserRole.worker: "9100000001", UserRole.supervisor: "9100000002", UserRole.admin: "9100000003"}
# Two small squares: "North" holds the Hebbal point (lat 13.0358, lon 77.5946), "South" is elsewhere.
HEBBAL = {"lat": 13.0358, "lon": 77.5946}
NORTH_SQUARE = "MULTIPOLYGON(((77.58 13.02, 77.61 13.02, 77.61 13.05, 77.58 13.05, 77.58 13.02)))"
SOUTH_SQUARE = "MULTIPOLYGON(((77.58 12.90, 77.61 12.90, 77.61 12.93, 77.58 12.93, 77.58 12.90)))"


@pytest.fixture(scope="session")
def anyio_backend() -> str:
    return "asyncio"


async def _create_database_if_missing() -> None:
    url = make_url(TEST_DATABASE_URL)
    admin = create_async_engine(url.set(database="postgres"), isolation_level="AUTOCOMMIT", poolclass=NullPool)
    async with admin.connect() as conn:
        exists = await conn.scalar(text("SELECT 1 FROM pg_database WHERE datname = :n"), {"n": url.database})
        if not exists:
            await conn.execute(text(f'CREATE DATABASE "{url.database}"'))
    await admin.dispose()


@pytest.fixture(scope="session")
def migrated_database() -> None:
    """Create the test database and run the real Alembic migrations (so migrations are tested too)."""
    asyncio.run(_create_database_if_missing())
    command.upgrade(Config(str(BACKEND_DIR / "alembic.ini")), "head")


@pytest.fixture(scope="session")
def password_hash() -> str:
    return hash_password(PASSWORD)  # argon2 is slow on purpose; hash once per run


@pytest.fixture
async def engine(migrated_database: None) -> AsyncIterator[AsyncEngine]:
    test_engine = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool)
    yield test_engine
    await test_engine.dispose()


async def _reset_and_seed(engine: AsyncEngine, password_hash: str) -> None:
    async with engine.begin() as conn:
        await conn.execute(
            text("TRUNCATE users, teams, wards, reports, report_events, hazard_zones RESTART IDENTITY CASCADE")
        )
    async with async_sessionmaker(engine, expire_on_commit=False)() as session:
        session.add_all(
            [
                User(id=uuid.uuid4(), name=f"Test {role.value}", phone=phone, role=role.value,
                     password_hash=password_hash)
                for role, phone in PHONES.items()
            ]
        )
        session.add_all(
            [
                Ward(id=1, ward_no=1, name="Test North", zone=None, geom=WKTElement(NORTH_SQUARE, srid=4326)),
                Ward(id=2, ward_no=2, name="Test South", zone=None, geom=WKTElement(SOUTH_SQUARE, srid=4326)),
            ]
        )
        await session.flush()
        session.add(
            Report(
                id=uuid.uuid4(), source=ReportSource.field.value, category=ReportCategory.flooding.value,
                severity=4, status=ReportStatus.open.value,
                location=WKTElement("POINT(77.5946 13.0358)", srid=4326), ward_id=1, lang="kn-IN",
                created_at=datetime(2026, 8, 1, tzinfo=UTC), received_at=datetime(2026, 8, 1, tzinfo=UTC),
            )
        )
        await session.commit()


@pytest.fixture
async def client(engine: AsyncEngine, password_hash: str) -> AsyncIterator[AsyncClient]:
    await _reset_and_seed(engine, password_hash)
    sessions = async_sessionmaker(engine, expire_on_commit=False)

    async def override_session() -> AsyncIterator[AsyncSession]:
        async with sessions() as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as http_client:
        yield http_client
    app.dependency_overrides.clear()


async def login(client: AsyncClient, role: UserRole, password: str = PASSWORD) -> str:
    response = await client.post("/auth/login", data={"username": PHONES[role], "password": password})
    assert response.status_code == 200, response.text
    return str(response.json()["access_token"])


async def auth_headers(client: AsyncClient, role: UserRole) -> dict[str, str]:
    return {"Authorization": f"Bearer {await login(client, role)}"}
