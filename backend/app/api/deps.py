import uuid
from collections.abc import Callable, Coroutine
from typing import Annotated, Any

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_session
from app.models import User
from app.schemas.user import UserRole
from app.security import decode_access_token

# tokenUrl only tells the /docs "Authorize" button where to log in.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

SessionDep = Annotated[AsyncSession, Depends(get_session)]


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )


async def current_user(token: Annotated[str, Depends(oauth2_scheme)], session: SessionDep) -> User:
    """Resolve the bearer token to a User row. 401 if the token is bad or the user no longer exists."""
    try:
        claims = decode_access_token(token)
        user_id = uuid.UUID(claims["sub"])
    except (jwt.InvalidTokenError, KeyError, ValueError):
        raise _unauthorized() from None
    user = await session.get(User, user_id)
    if user is None:
        raise _unauthorized()
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_role(*allowed: UserRole) -> Callable[[User], Coroutine[Any, Any, User]]:
    """Dependency factory: `Depends(require_role(UserRole.supervisor))`. Admins may do everything.

    Authenticated but not allowed -> 403 (401 means "who are you?", 403 means "you can't do that").
    """
    permitted = {role.value for role in allowed} | {UserRole.admin.value}

    async def check(user: CurrentUser) -> User:
        if user.role not in permitted:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient role")
        return user

    return check
