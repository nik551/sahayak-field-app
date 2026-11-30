from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.concurrency import run_in_threadpool
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select

from app.api.deps import CurrentUser, SessionDep
from app.models import User
from app.schemas.auth import Token, UserOut
from app.schemas.user import UserRole
from app.security import DUMMY_HASH, create_access_token, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login")
async def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], session: SessionDep) -> Token:
    """OAuth2 password flow: form fields `username` (the phone number) and `password`."""
    user = await session.scalar(select(User).where(User.phone == form.username))
    # Always run one hash check, so response time doesn't reveal whether the phone exists.
    password_ok = await run_in_threadpool(
        verify_password, form.password, user.password_hash if user else DUMMY_HASH
    )
    if user is None or not password_ok:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect phone or password")
    return Token(access_token=create_access_token(user.id, UserRole(user.role)))


@router.get("/me")
async def me(user: CurrentUser) -> UserOut:
    return UserOut.model_validate(user)
