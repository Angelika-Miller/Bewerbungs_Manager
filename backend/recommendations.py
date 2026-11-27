import json
import os
import threading
from enum import StrEnum
from pathlib import Path

from pydantic import BaseModel, ConfigDict, ValidationError

from config import data_dir, load_config
from models import JobCreate, Status

RECOMMENDATIONS_FILE = "claude-empfehlungen.json"
DECISIONS_FILE = "claude-empfehlungen-status.json"

_lock = threading.Lock()


class Decision(StrEnum):
    ACCEPTED = "accepted"
    DISMISSED = "dismissed"


class Recommendation(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str | None = None
    company: str
    title: str | None = None
    location: str | None = None
    url: str | None = None
    working_hours: str | None = None
    salary: str | None = None
    reason: str | None = None
    description: str | None = None
    source: str | None = None
    found_at: str | None = None

    def key(self) -> str:
        return self.id or self.url or f"{self.company}|{self.title or ''}"


class RecommendationItem(BaseModel):
    key: str
    decision: Decision | None
    recommendation: Recommendation


class RecommendationList(BaseModel):
    file: str
    file_exists: bool
    updated: str | None
    invalid_entries: int
    items: list[RecommendationItem]


class RecommendationFileError(ValueError):
    pass


def recommendations_path() -> Path:
    config = load_config()
    if config is not None and config.recommendations_file:
        return Path(config.recommendations_file)
    return data_dir() / RECOMMENDATIONS_FILE


def decisions_path() -> Path:
    return data_dir() / DECISIONS_FILE


def _read_json(path: Path) -> object:
    with path.open(encoding="utf-8-sig") as file:
        return json.load(file)


def _read_decisions() -> dict[str, str]:
    path = decisions_path()
    if not path.exists():
        return {}
    data = _read_json(path)
    return data if isinstance(data, dict) else {}


def _write_decisions(decisions: dict[str, str]) -> None:
    path = decisions_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    temp_path = path.with_suffix(".tmp")
    temp_path.write_text(
        json.dumps(decisions, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    os.replace(temp_path, path)


def load_recommendations() -> RecommendationList:
    path = recommendations_path()
    if not path.exists():
        return RecommendationList(
            file=str(path),
            file_exists=False,
            updated=None,
            invalid_entries=0,
            items=[],
        )
    try:
        data = _read_json(path)
    except (OSError, json.JSONDecodeError) as error:
        raise RecommendationFileError(
            f"Die Datei {path.name} ist kein gültiges JSON."
        ) from error

    entries = data.get("recommendations", []) if isinstance(data, dict) else data
    if not isinstance(entries, list):
        entries = []
    updated = data.get("updated") if isinstance(data, dict) else None

    decisions = _read_decisions()
    items: list[RecommendationItem] = []
    seen: set[str] = set()
    invalid = 0
    for entry in entries:
        try:
            recommendation = Recommendation.model_validate(entry)
        except ValidationError:
            invalid += 1
            continue
        key = recommendation.key()
        if key in seen:
            continue
        seen.add(key)
        decision = decisions.get(key)
        items.append(
            RecommendationItem(
                key=key,
                decision=Decision(decision) if decision in Decision else None,
                recommendation=recommendation,
            )
        )
    return RecommendationList(
        file=str(path),
        file_exists=True,
        updated=str(updated) if updated else None,
        invalid_entries=invalid,
        items=items,
    )


def find_recommendation(key: str) -> Recommendation | None:
    for item in load_recommendations().items:
        if item.key == key:
            return item.recommendation
    return None


def set_decision(key: str, decision: Decision | None) -> None:
    with _lock:
        decisions = _read_decisions()
        if decision is None:
            decisions.pop(key, None)
        else:
            decisions[key] = decision.value
        _write_decisions(decisions)


def to_job(recommendation: Recommendation) -> JobCreate:
    parts = [
        recommendation.reason and f"Warum es passt: {recommendation.reason}",
        recommendation.salary and f"Gehalt: {recommendation.salary}",
        recommendation.description,
        recommendation.source and f"Gefunden über: {recommendation.source}",
    ]
    description = "\n\n".join(part for part in parts if part)
    return JobCreate(
        company=recommendation.company,
        job_field=recommendation.title,
        location=recommendation.location,
        website=recommendation.url,
        working_hours=recommendation.working_hours,
        description=description or None,
        status=Status.OPEN,
    )
