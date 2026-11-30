import uuid
from datetime import datetime

from geoalchemy2 import Geometry, WKBElement
from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Text, func, text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, enum_check
from app.schemas.report import ReportCategory, ReportSource, ReportStatus


class Report(Base):
    __tablename__ = "reports"
    __table_args__ = (
        enum_check("source", ReportSource),
        enum_check("category", ReportCategory),
        enum_check("status", ReportStatus),
        CheckConstraint("severity BETWEEN 1 AND 5", name="severity_range"),
    )

    # Client-generated UUID so offline retries upsert instead of duplicating.
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True)
    source: Mapped[str]
    category: Mapped[str]
    severity: Mapped[int]
    status: Mapped[str] = mapped_column(index=True)
    location: Mapped[WKBElement] = mapped_column(Geometry("POINT", srid=4326))
    ward_id: Mapped[int | None] = mapped_column(ForeignKey("wards.id"), index=True)
    lang: Mapped[str]
    transcript_native: Mapped[str | None] = mapped_column(Text)
    transcript_en: Mapped[str | None] = mapped_column(Text)
    audio_url: Mapped[str | None]
    photo_url: Mapped[str | None]
    approx_location: Mapped[bool] = mapped_column(default=False, server_default=text("false"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)  # device clock
    received_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )  # server clock; the gap shows offline delay
    assigned_to: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"))
