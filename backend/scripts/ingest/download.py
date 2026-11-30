"""Download the raw datasets into data/ (git-ignored). Skips files that already exist.

Run from backend/:  uv run python -m scripts.ingest.download
"""

import gzip
import shutil
from pathlib import Path

import httpx

from scripts.ingest.common import DATA_DIR, FLOOD_KML, GRIEVANCES_CSV, WARDS_GEOJSON

WARDS_URL = (
    "https://gist.githubusercontent.com/Vonter/1a31ff6c48e1418736c81651981c99e1/raw/BBMP_Wards_2023.geojson"
)
GRIEVANCES_URL = (
    "https://raw.githubusercontent.com/Vonter/bbmp-citizen-grievances/main/data/citizen-grievances.csv.gz"
)
FLOOD_PAGE = "https://data.opencity.in/dataset/flooding-locations-in-bengaluru-urban"


def fetch(url: str, destination: Path) -> None:
    with httpx.stream("GET", url, follow_redirects=True, timeout=120) as response:
        response.raise_for_status()
        with destination.open("wb") as out:
            for block in response.iter_bytes():
                out.write(block)


def main() -> None:
    DATA_DIR.mkdir(exist_ok=True)

    if not WARDS_GEOJSON.exists():
        fetch(WARDS_URL, WARDS_GEOJSON)
        print(f"downloaded {WARDS_GEOJSON.name}")  # noqa: T201  (CLI script output)

    if not GRIEVANCES_CSV.exists():
        archive = DATA_DIR / "citizen-grievances.csv.gz"
        fetch(GRIEVANCES_URL, archive)
        with gzip.open(archive, "rb") as source, GRIEVANCES_CSV.open("wb") as target:
            shutil.copyfileobj(source, target)
        print(f"downloaded {GRIEVANCES_CSV.name}")  # noqa: T201

    if not FLOOD_KML.exists():
        # OpenCity sits behind a Cloudflare challenge that blocks scripts, so this one is manual.
        print(  # noqa: T201
            f"MANUAL STEP: open {FLOOD_PAGE} in a browser, download the first KML "
            f"('Map of Locations Vulnerable to Flooding') and save it as {FLOOD_KML}"
        )


if __name__ == "__main__":
    main()
