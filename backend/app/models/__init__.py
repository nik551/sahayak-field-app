"""Importing every model here registers its table on Base.metadata (Alembic autogenerate relies on it)."""

from app.models.base import Base
from app.models.hazard_zone import HazardZone
from app.models.report import Report
from app.models.report_event import ReportEvent
from app.models.team import Team
from app.models.user import User
from app.models.ward import Ward

__all__ = ["Base", "HazardZone", "Report", "ReportEvent", "Team", "User", "Ward"]
