from sqlalchemy import ARRAY, Integer
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class Team(Base):
    __tablename__ = "teams"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    ward_ids: Mapped[list[int]] = mapped_column(ARRAY(Integer), default=list)  # wards this team covers
