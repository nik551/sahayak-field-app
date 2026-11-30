import pytest
from httpx import AsyncClient

from app.schemas.user import UserRole
from tests.conftest import HEBBAL, auth_headers

pytestmark = pytest.mark.anyio


async def test_lookup_requires_login(client: AsyncClient) -> None:
    assert (await client.get("/wards/lookup", params=HEBBAL)).status_code == 401


async def test_point_resolves_to_its_ward(client: AsyncClient) -> None:
    response = await client.get("/wards/lookup", params=HEBBAL, headers=await auth_headers(client, UserRole.worker))
    assert response.status_code == 200
    assert response.json() == {"id": 1, "ward_no": 1, "name": "Test North"}


async def test_second_ward_is_distinguished(client: AsyncClient) -> None:
    response = await client.get(
        "/wards/lookup", params={"lat": 12.915, "lon": 77.595}, headers=await auth_headers(client, UserRole.worker)
    )
    assert response.json()["name"] == "Test South"


async def test_point_outside_every_ward_is_404(client: AsyncClient) -> None:
    response = await client.get(
        "/wards/lookup", params={"lat": 0, "lon": 0}, headers=await auth_headers(client, UserRole.worker)
    )
    assert response.status_code == 404


async def test_swapped_coordinates_find_no_ward(client: AsyncClient) -> None:
    """lat/lon swapped is the classic PostGIS bug. Both values are still legal numbers (77.59 N is in the
    Arctic), so validation passes and the lookup honestly finds nothing."""
    response = await client.get(
        "/wards/lookup", params={"lat": 77.5946, "lon": 13.0358}, headers=await auth_headers(client, UserRole.worker)
    )
    assert response.status_code == 404


async def test_out_of_range_latitude_is_422(client: AsyncClient) -> None:
    response = await client.get(
        "/wards/lookup", params={"lat": 91, "lon": 77}, headers=await auth_headers(client, UserRole.worker)
    )
    assert response.status_code == 422
