from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Ward


async def find_ward(session: AsyncSession, lat: float, lon: float) -> Ward | None:
    """Which ward contains this GPS point? Uses the GiST index on wards.geom (see postgis_practice.sql).

    ST_MakePoint takes (x, y) = (longitude, latitude): the opposite order of how people say coordinates.
    """
    point = func.ST_SetSRID(func.ST_MakePoint(lon, lat), 4326)
    result = await session.scalars(select(Ward).where(func.ST_Contains(Ward.geom, point)).limit(1))
    return result.first()
