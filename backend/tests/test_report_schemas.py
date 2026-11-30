from datetime import UTC, datetime
from typing import Any
from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.schemas.report import ReportCreate


def valid_payload(**overrides: Any) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "id": uuid4(),
        "category": "flooding",
        "severity": 3,
        "lat": 12.9716,
        "lon": 77.5946,
        "lang": "kn-IN",
        "created_at": datetime.now(UTC),
    }
    return payload | overrides


def test_valid_report_is_accepted() -> None:
    assert ReportCreate(**valid_payload()).severity == 3


@pytest.mark.parametrize("severity", [0, 6, 9])
def test_severity_out_of_range_is_rejected(severity: int) -> None:
    with pytest.raises(ValidationError):
        ReportCreate(**valid_payload(severity=severity))


@pytest.mark.parametrize("severity", [1, 5])
def test_severity_bounds_are_accepted(severity: int) -> None:
    assert ReportCreate(**valid_payload(severity=severity)).severity == severity


def test_unknown_category_is_rejected() -> None:
    with pytest.raises(ValidationError):
        ReportCreate(**valid_payload(category="alien_invasion"))


def test_naive_created_at_is_rejected() -> None:
    with pytest.raises(ValidationError):
        ReportCreate(**valid_payload(created_at=datetime(2026, 11, 30, 12, 0)))
