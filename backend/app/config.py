from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[2]  # backend/app/config.py -> repo root


class Settings(BaseSettings):
    """Typed view of the environment. Values come from real env vars first, then the repo-root .env."""

    model_config = SettingsConfigDict(env_file=REPO_ROOT / ".env", extra="ignore")

    database_url: str
    jwt_secret: str = Field(min_length=32)  # HS256 wants at least 32 bytes (RFC 7518)
    jwt_expires_minutes: int = 720


@lru_cache
def get_settings() -> Settings:
    return Settings()  # type: ignore[call-arg]  # database_url is filled from the environment
