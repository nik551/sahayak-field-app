"""Load BBMP citizen grievances as `grievance_replay` reports.

The source has no coordinates, only a ward name. Each report gets a random point inside its ward
(approx_location = true). Severity is synthetic (the source has none). Re-running is safe: report ids
are deterministic UUIDv5s of the complaint id and conflicts are skipped.

Run from backend/:  uv run python -m scripts.ingest.grievances [--limit 20000]
"""

import argparse
import asyncio
import difflib
import uuid

import geopandas as gpd
import numpy as np
import pandas as pd
from geoalchemy2 import WKTElement
from shapely import contains_xy, make_valid
from sqlalchemy.dialects.postgresql import insert

from app.db import SessionLocal, engine
from app.models import Report
from app.schemas.report import ReportCategory, ReportSource, ReportStatus
from scripts.ingest.common import GRIEVANCES_CSV, WARDS_GEOJSON, normalize_name

SEED = 42
CHUNK_SIZE = 2000
FUZZY_CUTOFF = 0.88
VALID_FROM, VALID_TO = pd.Timestamp("2020-01-01"), pd.Timestamp("2026-12-31")  # source has 1900 and 2048 typos
NAMESPACE = uuid.uuid5(uuid.NAMESPACE_URL, "sahayak/bbmp-grievances")

# Keyword in the sub-category wins over the department-level category.
SUBCATEGORY_RULES: list[tuple[str, ReportCategory]] = [
    ("flood", ReportCategory.flooding),
    ("water logging", ReportCategory.waterlogging),
    ("waterlogging", ReportCategory.waterlogging),
    ("water stagnation", ReportCategory.waterlogging),
    ("road side drains", ReportCategory.drain_blockage),
    ("pothole", ReportCategory.road_damage),
    ("road cutting", ReportCategory.road_damage),
]
CATEGORY_RULES: dict[str, ReportCategory] = {
    "storm water drain(swd)": ReportCategory.drain_blockage,
    "forest": ReportCategory.tree_fall,
    "road infrastructure": ReportCategory.road_damage,
    "solid waste (garbage) related": ReportCategory.garbage,
    "others": ReportCategory.other,
}
STATUS_RULES: dict[str, ReportStatus] = {
    "closed": ReportStatus.resolved,
    "resolved": ReportStatus.resolved,
    "rejected": ReportStatus.rejected,
    "non relevant": ReportStatus.rejected,
    "registered": ReportStatus.open,
    "reopen": ReportStatus.open,
    "in progress": ReportStatus.in_progress,
    "long term solution": ReportStatus.in_progress,
}
BASE_SEVERITY: dict[ReportCategory, int] = {
    ReportCategory.flooding: 4,
    ReportCategory.waterlogging: 3,
    ReportCategory.drain_blockage: 3,
    ReportCategory.tree_fall: 3,
    ReportCategory.road_damage: 2,
    ReportCategory.garbage: 2,
    ReportCategory.other: 1,
}


def squash(text: str) -> str:
    return " ".join(str(text).split())


def map_category(category: str, sub_category: str) -> ReportCategory | None:
    sub = squash(sub_category).lower()
    for keyword, mapped in SUBCATEGORY_RULES:
        if keyword in sub:
            return mapped
    if "snake" in sub or "birds" in sub:  # Forest dept wildlife calls are not tree falls
        return None
    return CATEGORY_RULES.get(squash(category).lower())


def read_wards() -> gpd.GeoDataFrame:
    wards = gpd.read_file(WARDS_GEOJSON)
    wards["geometry"] = wards.geometry.map(make_valid)
    wards["key"] = wards["name_en"].map(normalize_name)
    return wards


def match_wards(names: pd.Series, wards: gpd.GeoDataFrame) -> pd.Series:
    """Map each grievance ward name to a ward id: exact on the normalised name, else the closest spelling."""
    keys = dict(zip(wards["key"], wards["id"], strict=True))
    resolved: dict[str, int | None] = {}
    for raw in names.unique():
        key = normalize_name(str(raw))
        if key in keys:
            resolved[raw] = int(keys[key])
            continue
        close = difflib.get_close_matches(key, list(keys), n=1, cutoff=FUZZY_CUTOFF)
        resolved[raw] = int(keys[close[0]]) if close else None
    return names.map(resolved)


def random_points_in_ward(ward_geometry: object, count: int, rng: np.random.Generator) -> np.ndarray:
    """Rejection sampling: draw points in the bounding box, keep those inside the polygon."""
    min_x, min_y, max_x, max_y = ward_geometry.bounds  # type: ignore[attr-defined]
    accepted = np.empty((0, 2))
    while len(accepted) < count:
        candidates = np.column_stack(
            [rng.uniform(min_x, max_x, count * 3), rng.uniform(min_y, max_y, count * 3)]
        )
        inside = contains_xy(ward_geometry, candidates[:, 0], candidates[:, 1])
        accepted = np.vstack([accepted, candidates[inside]])
    return accepted[:count]


def prepare(limit: int) -> tuple[pd.DataFrame, dict[str, int]]:
    """Read, clean and place the most recent `limit` usable grievances. Returns rows plus quality stats."""
    raw = pd.read_csv(GRIEVANCES_CSV, dtype=str)
    stats = {"rows_in_file": len(raw)}

    raw["created_local"] = pd.to_datetime(raw["Grievance Date"], errors="coerce")
    raw = raw[raw["created_local"].between(VALID_FROM, VALID_TO)]
    stats["after_date_filter"] = len(raw)

    raw["category"] = [map_category(c, s) for c, s in zip(raw["Category"], raw["Sub Category"], strict=True)]
    raw = raw[raw["category"].notna()]
    stats["after_category_filter"] = len(raw)

    wards = read_wards()
    raw["ward_id"] = match_wards(raw["Ward Name"].fillna(""), wards)
    raw = raw[raw["ward_id"].notna()]
    stats["after_ward_match"] = len(raw)

    status = raw["Grievance Status"].fillna("").str.lower().str.strip().map(STATUS_RULES)
    raw = raw.assign(status=status)[status.notna()]
    stats["after_status_map"] = len(raw)

    recent = raw.sort_values("created_local", ascending=False).head(limit).copy()
    rng = np.random.default_rng(SEED)
    recent["lon"] = np.nan
    recent["lat"] = np.nan
    by_id = wards.set_index("id").geometry
    for ward_id, group in recent.groupby("ward_id"):
        points = random_points_in_ward(by_id[int(ward_id)], len(group), rng)
        recent.loc[group.index, "lon"] = points[:, 0]
        recent.loc[group.index, "lat"] = points[:, 1]
    noise = rng.integers(-1, 2, size=len(recent))  # synthetic severity: category base +/- 1
    recent["severity"] = np.clip([BASE_SEVERITY[c] for c in recent["category"]] + noise, 1, 5)
    return recent, stats


def to_rows(frame: pd.DataFrame) -> list[dict[str, object]]:
    created = frame["created_local"].dt.tz_localize("Asia/Kolkata").dt.tz_convert("UTC")  # source is IST
    return [
        {
            "id": uuid.uuid5(NAMESPACE, str(row["Complaint ID"])),
            "source": ReportSource.grievance_replay.value,
            "category": row["category"].value,
            "severity": int(row["severity"]),
            "status": row["status"].value,
            "location": WKTElement(f"POINT({row['lon']} {row['lat']})", srid=4326),
            "ward_id": int(row["ward_id"]),
            "lang": "en-IN",
            "transcript_en": squash(row["Sub Category"]),
            "approx_location": True,
            "created_at": created_at.to_pydatetime(),
            "received_at": created_at.to_pydatetime(),
        }
        for (_, row), created_at in zip(frame.iterrows(), created, strict=True)
    ]


async def load_grievances(limit: int) -> tuple[int, dict[str, int]]:
    frame, stats = prepare(limit)
    rows = to_rows(frame)
    async with SessionLocal() as session:
        for start in range(0, len(rows), CHUNK_SIZE):
            chunk = rows[start : start + CHUNK_SIZE]
            await session.execute(insert(Report).on_conflict_do_nothing(index_elements=["id"]), chunk)
        await session.commit()
    return len(rows), stats


async def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, default=20000, help="most recent N usable grievances")
    args = parser.parse_args()
    count, stats = await load_grievances(args.limit)
    for step, value in stats.items():
        print(f"{step:>24}: {value:,}")  # noqa: T201  (CLI script output)
    print(f"{'loaded':>24}: {count:,}")  # noqa: T201
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
