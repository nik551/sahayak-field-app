"""Password hashing and JWT helpers. No database or FastAPI imports: easy to unit test."""

import uuid
from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash

from app.config import get_settings
from app.schemas.user import UserRole

ALGORITHM = "HS256"
_hasher = PasswordHash.recommended()  # argon2id
# A real hash of a random string: verifying against it makes "unknown phone" cost the same as "wrong password".
DUMMY_HASH = _hasher.hash(uuid.uuid4().hex)


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return _hasher.verify(password, password_hash)


def create_access_token(user_id: uuid.UUID, role: UserRole) -> str:
    settings = get_settings()
    expires = datetime.now(UTC) + timedelta(minutes=settings.jwt_expires_minutes)
    claims = {"sub": str(user_id), "role": role.value, "exp": expires}
    return jwt.encode(claims, settings.jwt_secret, algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict[str, str]:
    """Raises jwt.InvalidTokenError (bad signature, expired, malformed)."""
    claims: dict[str, str] = jwt.decode(token, get_settings().jwt_secret, algorithms=[ALGORITHM])
    return claims
