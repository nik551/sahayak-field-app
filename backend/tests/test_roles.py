import pytest
from httpx import AsyncClient

from app.schemas.user import UserRole
from tests.conftest import auth_headers

pytestmark = pytest.mark.anyio


async def test_health_is_public(client: AsyncClient) -> None:
    assert (await client.get("/health")).status_code == 200


async def test_reports_without_token_is_401(client: AsyncClient) -> None:
    assert (await client.get("/reports")).status_code == 401


async def test_worker_gets_403_on_supervisor_route(client: AsyncClient) -> None:
    response = await client.get("/reports", headers=await auth_headers(client, UserRole.worker))
    assert response.status_code == 403


@pytest.mark.parametrize("role", [UserRole.supervisor, UserRole.admin])
async def test_supervisor_and_admin_can_list_reports(client: AsyncClient, role: UserRole) -> None:
    response = await client.get("/reports", headers=await auth_headers(client, role))
    assert response.status_code == 200
    reports = response.json()
    assert len(reports) == 1
    assert reports[0]["category"] == "flooding"
    assert reports[0]["lat"] == pytest.approx(13.0358)
    assert reports[0]["lon"] == pytest.approx(77.5946)


async def test_limit_is_validated(client: AsyncClient) -> None:
    response = await client.get("/reports?limit=0", headers=await auth_headers(client, UserRole.supervisor))
    assert response.status_code == 422
