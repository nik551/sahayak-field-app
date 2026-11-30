"""Load BBMP flood-vulnerable points (OpenCity KML) into `hazard_zones`. Re-running replaces them.

Run from backend/:  uv run python -m scripts.ingest.hazards
"""

import asyncio
import xml.etree.ElementTree as ET

from geoalchemy2 import WKTElement
from sqlalchemy import delete, insert

from app.db import SessionLocal, engine
from app.models import HazardZone
from scripts.ingest.common import FLOOD_KML

KML_NS = {"kml": "http://www.opengis.net/kml/2.2"}
KIND = "flood_prone"


def read_flood_points() -> list[dict[str, object]]:
    """Parse the KML with the standard library: Placemark -> name + lon/lat Point."""
    rows: list[dict[str, object]] = []
    for placemark in ET.parse(FLOOD_KML).getroot().iterfind(".//kml:Placemark", KML_NS):
        fields = {d.get("name"): (d.text or "").strip() for d in placemark.iterfind(".//kml:SimpleData", KML_NS)}
        coordinates = placemark.findtext(".//kml:Point/kml:coordinates", default="", namespaces=KML_NS)
        lon, lat = (float(part) for part in coordinates.strip().split(",")[:2])
        name = fields.get("LocationName") or fields.get("WARD_NAME") or "Unnamed flood point"
        rows.append({"kind": KIND, "name": name, "geom": WKTElement(f"POINT({lon} {lat})", srid=4326)})
    return rows


async def load_hazards() -> int:
    rows = read_flood_points()
    async with SessionLocal() as session:
        await session.execute(delete(HazardZone).where(HazardZone.kind == KIND))
        await session.execute(insert(HazardZone), rows)
        await session.commit()
    return len(rows)


async def main() -> None:
    count = await load_hazards()
    print(f"loaded {count} flood-prone points")  # noqa: T201  (CLI script output)
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
