from datetime import datetime
from enum import StrEnum
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field


class ReportCategory(StrEnum):
    flooding = "flooding"
    waterlogging = "waterlogging"
    drain_blockage = "drain_blockage"
    tree_fall = "tree_fall"
    road_damage = "road_damage"
    garbage = "garbage"
    other = "other"


class ReportStatus(StrEnum):
    # `queued_on_device` is client-only and deliberately not here.
    received = "received"
    transcribing = "transcribing"
    open = "open"
    assigned = "assigned"
    in_progress = "in_progress"
    resolved = "resolved"
    rejected = "rejected"


class ReportSource(StrEnum):
    field = "field"
    grievance_replay = "grievance_replay"


class ReportEventType(StrEnum):
    created = "created"
    assigned = "assigned"
    status_changed = "status_changed"
    note = "note"


class ReportCreate(BaseModel):
    """What a field worker's device sends. `id` is a client-generated UUID so retries are safe."""

    id: UUID
    category: ReportCategory
    severity: int = Field(ge=1, le=5)
    lat: float = Field(ge=-90, le=90)
    lon: float = Field(ge=-180, le=180)
    lang: str = Field(min_length=2, max_length=10)  # e.g. "kn-IN", "hi-IN", "en-IN"
    created_at: AwareDatetime  # device time; timezone required so it can be stored as UTC
    audio_url: str | None = None
    photo_url: str | None = None


class ReportOut(BaseModel):
    """What the API returns. Built from a database row via `from_attributes`."""

    # The server always sends every field (null when empty). Without this, the generated TypeScript marks
    # defaulted fields as optional (`transcript_en?: ...`), which would force pointless undefined checks.
    model_config = ConfigDict(from_attributes=True, json_schema_serialization_defaults_required=True)

    id: UUID
    source: ReportSource
    category: ReportCategory
    severity: int = Field(ge=1, le=5)
    status: ReportStatus
    lat: float
    lon: float
    ward_id: int | None = None
    lang: str
    transcript_native: str | None = None
    transcript_en: str | None = None
    audio_url: str | None = None
    photo_url: str | None = None
    approx_location: bool = False
    created_at: datetime  # device time
    received_at: datetime  # server time; the gap shows offline delay
    assigned_to: UUID | None = None
