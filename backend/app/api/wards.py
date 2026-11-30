from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel

from app.api.deps import SessionDep, current_user
from app.services.geo import find_ward

router = APIRouter(prefix="/wards", tags=["wards"], dependencies=[Depends(current_user)])


class WardOut(BaseModel):
    id: int
    ward_no: int
    name: str


@router.get("/lookup")
async def lookup_ward(
    session: SessionDep,
    lat: Annotated[float, Query(ge=-90, le=90)],
    lon: Annotated[float, Query(ge=-180, le=180)],
) -> WardOut:
    """Which ward is this GPS point in? Any logged-in user may ask."""
    ward = await find_ward(session, lat=lat, lon=lon)
    if ward is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Point is outside every ward")
    return WardOut(id=ward.id, ward_no=ward.ward_no, name=ward.name)
