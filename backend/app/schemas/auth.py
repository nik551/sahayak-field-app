import uuid

from pydantic import BaseModel, ConfigDict

from app.schemas.user import UserRole


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    phone: str
    role: UserRole
    team_id: int | None
    preferred_lang: str
