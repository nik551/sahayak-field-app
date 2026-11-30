"""Paths and helpers shared by the ingest scripts."""

import re

from app.config import REPO_ROOT

DATA_DIR = REPO_ROOT / "data"  # git-ignored; filled by scripts/ingest/download.py
WARDS_GEOJSON = DATA_DIR / "BBMP_Wards_2023.geojson"
GRIEVANCES_CSV = DATA_DIR / "citizen-grievances.csv"
FLOOD_KML = DATA_DIR / "flood_points.kml"

_NOISE = re.compile(r"\bward\b|[^a-z0-9]+")


def normalize_name(name: str) -> str:
    """'J.P. Nagar Ward' -> 'jpnagar', so spelling and punctuation differences still match."""
    return _NOISE.sub("", name.lower())
