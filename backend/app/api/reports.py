from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select

from app.api.deps import SessionDep, require_role
from app.models import Report
from app.schemas.report import ReportOut
from app.schemas.user import UserRole

router = APIRouter(
    prefix="/reports",
    tags=["reports"],
    dependencies=[Depends(require_role(UserRole.supervisor))],
)


@router.get("")
async def list_reports(session: SessionDep, limit: Annotated[int, Query(ge=1, le=200)] = 50) -> list[ReportOut]:
    """Most recent reports first. Minimal for now; filters and cursor paging arrive with the console (Week 3)."""
    rows = await session.execute(
        select(Report, func.ST_Y(Report.location).label("lat"), func.ST_X(Report.location).label("lon"))
        .order_by(Report.created_at.desc())
        .limit(limit)
    )
    return [
        ReportOut.model_validate({**report.__dict__, "lat": lat, "lon": lon}) for report, lat, lon in rows.all()
    ]
