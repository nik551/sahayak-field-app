from geoalchemy2 import Geometry, WKBElement
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class HazardZone(Base):
    __tablename__ = "hazard_zones"

    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str]  # e.g. "flood_prone"
    name: Mapped[str]
    # Source flood points may be Points or polygons; GEOMETRY accepts any type.
    geom: Mapped[WKBElement] = mapped_column(Geometry("GEOMETRY", srid=4326))
