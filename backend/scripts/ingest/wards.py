"""Load the 225 BBMP wards (2023) into the `wards` table. Safe to re-run (upserts on ward_no).

Run from backend/:  uv run python -m scripts.ingest.wards
"""

import asyncio

import geopandas as gpd
from geoalchemy2 import WKTElement
from shapely import make_valid
from shapely.geometry import MultiPolygon, Polygon
from shapely.geometry.base import BaseGeometry
from sqlalchemy.dialects.postgresql import insert

from app.db import SessionLocal, engine
from app.models import Ward
from scripts.ingest.common import WARDS_GEOJSON

EXPECTED_WARDS = 225


def as_multipolygon(geometry: BaseGeometry) -> MultiPolygon:
    """Repair self-intersections (37 source polygons have them), keep only polygon parts, return a MultiPolygon."""
    repaired = make_valid(geometry)
    parts = getattr(repaired, "geoms", [repaired])  # make_valid may return a collection
    polygons: list[Polygon] = []
    for part in parts:
        if isinstance(part, Polygon):
            polygons.append(part)
        elif isinstance(part, MultiPolygon):
            polygons.extend(part.geoms)
    if not polygons:
        raise ValueError("geometry has no polygon area after repair")
    return MultiPolygon(polygons)


def read_wards() -> gpd.GeoDataFrame:
    wards = gpd.read_file(WARDS_GEOJSON)
    if len(wards) != EXPECTED_WARDS or wards["id"].nunique() != EXPECTED_WARDS:
        raise ValueError(f"expected {EXPECTED_WARDS} unique wards, got {len(wards)}")
    return wards


async def load_wards() -> int:
    wards = read_wards()
    rows = [
        {
            "id": int(row["id"]),
            "ward_no": int(row["id"]),
            "name": str(row["name_en"]).strip(),
            "zone": None,  # the source file has no BBMP zone column
            "geom": WKTElement(as_multipolygon(row.geometry).wkt, srid=4326),
        }
        for _, row in wards.iterrows()
    ]
    stmt = insert(Ward)
    stmt = stmt.on_conflict_do_update(
        index_elements=["ward_no"],
        set_={"name": stmt.excluded.name, "geom": stmt.excluded.geom},  # re-runs also fix geometry
    )
    async with SessionLocal() as session:
        await session.execute(stmt, rows)
        await session.commit()
    return len(rows)


async def main() -> None:
    count = await load_wards()
    print(f"loaded {count} wards")  # noqa: T201  (CLI script output)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
