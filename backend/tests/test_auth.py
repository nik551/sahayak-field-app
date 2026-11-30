import uuid
from datetime import UTC, datetime, timedelta

import jwt
import pytest
from httpx import AsyncClient

from app.config import get_settings
from app.schemas.user import UserRole
from app.security import ALGORITHM
from tests.conftest import PASSWORD, PHONES, auth_headers

pytestmark = pytest.mark.anyio


async def test_login_returns_bearer_token(client: AsyncClient) -> None:
    response = await client.post("/auth/login", data={"username": PHONES[UserRole.worker], "password": PASSWORD})
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    claims = jwt.decode(body["access_token"], get_settings().jwt_secret, algorithms=[ALGORITHM])
    assert claims["role"] == "worker"


async def test_wrong_password_is_401(client: AsyncClient) -> None:
    response = await client.post("/auth/login", data={"username": PHONES[UserRole.worker], "password": "nope"})
    assert response.status_code == 401


async def test_unknown_phone_is_401_with_same_message(client: AsyncClient) -> None:
    unknown = await client.post("/auth/login", data={"username": "0000000000", "password": PASSWORD})
    wrong = await client.post("/auth/login", data={"username": PHONES[UserRole.worker], "password": "nope"})
    assert unknown.status_code == 401
    assert unknown.json() == wrong.json()  # does not reveal which phones exist


async def test_me_returns_user_without_password_hash(client: AsyncClient) -> None:
    response = await client.get("/auth/me", headers=await auth_headers(client, UserRole.supervisor))
    assert response.status_code == 200
    assert response.json()["role"] == "supervisor"
    assert "password_hash" not in response.json()


async def test_missing_token_is_401(client: AsyncClient) -> None:
    assert (await client.get("/auth/me")).status_code == 401


async def test_garbage_token_is_401(client: AsyncClient) -> None:
    response = await client.get("/auth/me", headers={"Authorization": "Bearer not-a-jwt"})
    assert response.status_code == 401


async def test_expired_token_is_401(client: AsyncClient) -> None:
    expired = jwt.encode(
        {"sub": str(uuid.uuid4()), "role": "admin", "exp": datetime.now(UTC) - timedelta(minutes=1)},
        get_settings().jwt_secret,
        algorithm=ALGORITHM,
    )
    assert (await client.get("/auth/me", headers={"Authorization": f"Bearer {expired}"})).status_code == 401


async def test_token_signed_with_other_secret_is_401(client: AsyncClient) -> None:
    other_secret = "a-different-secret-that-is-long-enough-for-hs256"
    forged = jwt.encode({"sub": str(uuid.uuid4()), "role": "admin"}, other_secret, algorithm=ALGORITHM)
    assert (await client.get("/auth/me", headers={"Authorization": f"Bearer {forged}"})).status_code == 401


async def test_valid_token_for_deleted_user_is_401(client: AsyncClient) -> None:
    ghost = jwt.encode(
        {"sub": str(uuid.uuid4()), "role": "admin", "exp": datetime.now(UTC) + timedelta(minutes=5)},
        get_settings().jwt_secret,
        algorithm=ALGORITHM,
    )
    assert (await client.get("/auth/me", headers={"Authorization": f"Bearer {ghost}"})).status_code == 401
