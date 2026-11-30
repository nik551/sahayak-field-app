from geoalchemy2 import Geometry, WKBElement
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Ward(Base):
    __tablename__ = "wards"

    id: Mapped[int] = mapped_column(primary_key=True)
    ward_no: Mapped[int] = mapped_column(unique=True)
    name: Mapped[str]
    zone: Mapped[str | None]
    # SRID 4326 = lon/lat on the WGS84 ellipsoid (what GPS and GeoJSON use). GiST index added automatically.
    geom: Mapped[WKBElement] = mapped_column(Geometry("MULTIPOLYGON", srid=4326))
