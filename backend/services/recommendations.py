import json
import re
import threading
from pathlib import Path

from pydantic import ValidationError

from core.files import write_text_atomic
from models.config import AppConfig
from models.job import JobCreate, Status
from models.recommendation import (
    Decision,
    Document,
    DocumentKind,
    Recommendation,
    RecommendationItem,
    RecommendationList,
)

FOLDER_NAME = "Claude_Empfehlungen"
RECOMMENDATIONS_FILE = "claude-empfehlungen.json"
DECISIONS_FILE = "claude-empfehlungen-status.json"
DOCUMENT_EXTENSIONS = {".pdf", ".docx"}
DOCUMENT_PREFIXES = {
    DocumentKind.CV: "lebenslauf",
    DocumentKind.COVER_LETTER: "anschreiben",
}
MAX_FOLDER_NAME = 80

_lock = threading.Lock()


class RecommendationFileError(ValueError):
    pass


def folder_name(company: str, title: str | None) -> str:
    raw = f"{company}_{title}" if title else company
    cleaned = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", raw)
    cleaned = re.sub(r"\s+", "_", cleaned.strip())
    cleaned = re.sub(r"_+", "_", cleaned).strip("._")
    return cleaned[:MAX_FOLDER_NAME].rstrip("._") or "Stelle"


def resolve_recommendations_dir(chosen: str) -> Path:
    path = Path(chosen.strip().strip('"')).expanduser()
    if not path.is_absolute():
        raise ValueError("Bitte einen vollständigen Pfad angeben, zum Beispiel C:\\...")
    if path.name != FOLDER_NAME:
        path = path / FOLDER_NAME
    path.mkdir(parents=True, exist_ok=True)
    return path


def _root(config: AppConfig | None) -> Path | None:
    if config is None or not config.recommendations_dir:
        return None
    return Path(config.recommendations_dir)


def _read_json(path: Path) -> object:
    with path.open(encoding="utf-8-sig") as file:
        return json.load(file)


def _decisions_path(root: Path) -> Path:
    return root / DECISIONS_FILE


def _read_decisions(root: Path) -> dict[str, str]:
    path = _decisions_path(root)
    if not path.exists():
        return {}
    data = _read_json(path)
    return data if isinstance(data, dict) else {}


def _write_decisions(root: Path, decisions: dict[str, str]) -> None:
    write_text_atomic(
        _decisions_path(root), json.dumps(decisions, ensure_ascii=False, indent=2)
    )


def _inside(root: Path, candidate: Path) -> bool:
    try:
        candidate.resolve().relative_to(root.resolve())
    except ValueError:
        return False
    return True


def _document(file: Path) -> Document | None:
    extension = file.suffix.lower()
    if not file.is_file() or extension not in DOCUMENT_EXTENSIONS:
        return None
    lowered = file.name.lower()
    for kind, prefix in DOCUMENT_PREFIXES.items():
        if lowered.startswith(prefix):
            return Document(
                kind=kind,
                name=file.name,
                path=str(file.resolve()),
                extension=extension.lstrip("."),
            )
    return None


def _application_folder(root: Path, recommendation: Recommendation) -> Path | None:
    name = recommendation.folder or folder_name(
        recommendation.company, recommendation.title
    )
    folder = root / name
    if not _inside(root, folder) or not folder.is_dir():
        return None
    return folder.resolve()


def _documents(folder: Path | None) -> list[Document]:
    if folder is None:
        return []
    found = (_document(file) for file in sorted(folder.iterdir()))
    return [document for document in found if document is not None]


def _read_file(path: Path) -> tuple[list, str | None]:
    try:
        data = _read_json(path)
    except (OSError, json.JSONDecodeError) as error:
        raise RecommendationFileError(
            f"Die Datei {path.name} ist kein gültiges JSON."
        ) from error
    if isinstance(data, list):
        return data, None
    if not isinstance(data, dict):
        return [], None
    entries = data.get("recommendations", [])
    updated = data.get("updated")
    return (
        entries if isinstance(entries, list) else [],
        str(updated) if updated else None,
    )


def _parse_entries(entries: list) -> tuple[list[Recommendation], int]:
    recommendations: list[Recommendation] = []
    seen: set[str] = set()
    invalid = 0
    for entry in entries:
        try:
            recommendation = Recommendation.model_validate(entry)
        except ValidationError:
            invalid += 1
            continue
        if recommendation.key() not in seen:
            seen.add(recommendation.key())
            recommendations.append(recommendation)
    return recommendations, invalid


def _decision(value: str | None) -> Decision | None:
    return Decision(value) if value is not None and value in Decision else None


def _item(
    root: Path, recommendation: Recommendation, decisions: dict[str, str]
) -> RecommendationItem:
    key = recommendation.key()
    folder = _application_folder(root, recommendation)
    return RecommendationItem(
        key=key,
        decision=_decision(decisions.get(key)),
        folder_path=str(folder) if folder else None,
        documents=_documents(folder),
        recommendation=recommendation,
    )


def load_recommendations(config: AppConfig | None) -> RecommendationList:
    root = _root(config)
    if root is None:
        return RecommendationList()
    path = root / RECOMMENDATIONS_FILE
    if not path.exists():
        return RecommendationList(configured=True, folder=str(root), file=str(path))

    entries, updated = _read_file(path)
    recommendations, invalid = _parse_entries(entries)
    decisions = _read_decisions(root)
    return RecommendationList(
        configured=True,
        folder=str(root),
        file=str(path),
        file_exists=True,
        updated=updated,
        invalid_entries=invalid,
        items=[_item(root, rec, decisions) for rec in recommendations],
    )


def find_item(config: AppConfig | None, key: str) -> RecommendationItem | None:
    items = load_recommendations(config).items
    return next((item for item in items if item.key == key), None)


def set_decision(config: AppConfig | None, key: str, decision: Decision | None) -> None:
    root = _root(config)
    if root is None:
        raise RecommendationFileError("Der Empfehlungsordner ist nicht eingerichtet.")
    with _lock:
        decisions = _read_decisions(root)
        if decision is None:
            decisions.pop(key, None)
        else:
            decisions[key] = decision.value
        _write_decisions(root, decisions)


def to_job(item: RecommendationItem) -> JobCreate:
    recommendation = item.recommendation
    parts = [
        recommendation.reason and f"Warum es passt: {recommendation.reason}",
        recommendation.salary and f"Gehalt: {recommendation.salary}",
        recommendation.description,
        recommendation.source and f"Gefunden über: {recommendation.source}",
        item.folder_path and f"Unterlagen: {item.folder_path}",
    ]
    description = "\n\n".join(part for part in parts if part)
    return JobCreate(
        company=recommendation.company,
        job_field=recommendation.title,
        location=recommendation.location,
        website=recommendation.url,
        working_hours=recommendation.working_hours,
        keywords=recommendation.keywords,
        description=description or None,
        status=Status.OPEN,
    )
