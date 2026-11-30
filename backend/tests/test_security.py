import uuid

import jwt
import pytest

from app.schemas.user import UserRole
from app.security import create_access_token, decode_access_token, hash_password, verify_password


def test_password_round_trip() -> None:
    stored = hash_password("correct horse")
    assert stored != "correct horse"
    assert verify_password("correct horse", stored)
    assert not verify_password("wrong horse", stored)


def test_same_password_hashes_differently() -> None:
    assert hash_password("same") != hash_password("same")  # random salt


def test_token_carries_subject_and_role() -> None:
    user_id = uuid.uuid4()
    claims = decode_access_token(create_access_token(user_id, UserRole.supervisor))
    assert claims["sub"] == str(user_id)
    assert claims["role"] == "supervisor"


def test_tampered_token_is_rejected() -> None:
    token = create_access_token(uuid.uuid4(), UserRole.worker)
    tampered = token[:-2] + ("AA" if not token.endswith("AA") else "BB")
    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token(tampered)
