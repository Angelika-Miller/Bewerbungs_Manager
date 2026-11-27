import re
from io import BytesIO
from zipfile import BadZipFile

from openpyxl import load_workbook
from pydantic import BaseModel

from core.models import STATUS_LABELS, JobCreate, Status
from repositories.base import JobRepository

HEADER_ALIASES = {
    "company": {"firma", "unternehmen", "arbeitgeber"},
    "contact_person": {"ansprechpartner", "ansprechpartnerin", "kontakt"},
    "job_field": {"jobrichtung", "position", "stelle", "titel", "beruf"},
    "status": {"status"},
    "location": {"standort", "ort"},
    "website": {"webseite", "link", "url"},
    "keywords": {"keywords", "schlagworte"},
    "working_hours": {"arbeitszeit"},
    "description": {"beschreibung", "notiz", "notizen"},
}
EMPTY_VALUES = {"", "-", "–", "—", "keine angabe"}
STATUS_BY_LABEL = {label.lower(): status for status, label in STATUS_LABELS.items()}


class ImportResult(BaseModel):
    imported: int
    duplicates: int
    empty_rows: int


class InvalidExcelError(ValueError):
    pass


def _normalize_header(value: object) -> str:
    text = str(value or "").lower()
    text = text.replace("/in", "in").replace("/-in", "in")
    return re.sub(r"[^a-zäöüß]", "", text)


def _clean(value: object) -> str | None:
    if value is None:
        return None
    text = " ".join(str(value).split())
    return None if text.lower() in EMPTY_VALUES else text


def _columns(header_row: tuple) -> dict[str, int]:
    columns: dict[str, int] = {}
    for index, header in enumerate(header_row):
        name = _normalize_header(header)
        for field, aliases in HEADER_ALIASES.items():
            if name in aliases and field not in columns:
                columns[field] = index
    return columns


def _status(value: str | None, default: Status) -> Status:
    if value is None:
        return default
    lowered = value.lower()
    if lowered in STATUS_BY_LABEL:
        return STATUS_BY_LABEL[lowered]
    try:
        return Status(lowered)
    except ValueError:
        return default


def _duplicate_key(job: JobCreate) -> tuple[str, str]:
    return job.company.lower(), (job.job_field or "").lower()


def _split_keywords(value: str | None) -> list[str]:
    if not value:
        return []
    return [keyword.strip() for keyword in value.split(",") if keyword.strip()]


def _row_values(row: tuple, columns: dict[str, int]) -> dict[str, str | None]:
    return {
        field: _clean(row[index]) if index < len(row) else None
        for field, index in columns.items()
    }


def _to_job(values: dict[str, str | None], default_status: Status) -> JobCreate:
    return JobCreate(
        company=values["company"],
        contact_person=values.get("contact_person"),
        job_field=values.get("job_field"),
        status=_status(values.get("status"), default_status),
        location=values.get("location"),
        website=values.get("website"),
        keywords=_split_keywords(values.get("keywords")),
        working_hours=values.get("working_hours"),
        description=values.get("description"),
    )


def read_jobs(data: bytes, default_status: Status) -> tuple[list[JobCreate], int]:
    try:
        workbook = load_workbook(BytesIO(data), read_only=True, data_only=True)
    except (BadZipFile, KeyError, ValueError) as error:
        raise InvalidExcelError("Die Datei ist keine gültige Excel-Datei.") from error

    rows = list(workbook.worksheets[0].iter_rows(values_only=True))
    if not rows:
        raise InvalidExcelError("Die Tabelle ist leer.")
    columns = _columns(rows[0])
    if "company" not in columns:
        raise InvalidExcelError("Es fehlt eine Spalte „Firma“.")

    jobs: list[JobCreate] = []
    empty_rows = 0
    for row in rows[1:]:
        values = _row_values(row, columns)
        if values["company"] is None:
            empty_rows += 1
            continue
        jobs.append(_to_job(values, default_status))
    return jobs, empty_rows


def import_jobs(
    data: bytes, repository: JobRepository, default_status: Status
) -> ImportResult:
    jobs, empty_rows = read_jobs(data, default_status)
    existing = {_duplicate_key(job) for job in repository.get_jobs()}
    imported = 0
    duplicates = 0
    for job in jobs:
        key = _duplicate_key(job)
        if key in existing:
            duplicates += 1
            continue
        repository.add_job(job)
        existing.add(key)
        imported += 1
    return ImportResult(imported=imported, duplicates=duplicates, empty_rows=empty_rows)
