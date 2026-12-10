from enum import StrEnum

from pydantic import BaseModel


class Status(StrEnum):
    OPEN = "open"
    APPLIED = "applied"
    REJECTED = "rejected"
    INTERVIEW = "interview"
    NO_RESPONSE = "no_response"
    CLOSED = "closed"


class JobBase(BaseModel):
    company: str
    contact_person: str | None = None
    website: str | None = None
    status: Status = Status.OPEN
    job_field: str | None = None
    keywords: list[str] = []
    working_hours: str | None = None
    location: str | None = None
    description: str | None = None


class JobCreate(JobBase):
    pass


class Job(JobBase):
    id: int


class StatusUpdate(BaseModel):
    status: Status


STATUS_LABELS = {
    Status.OPEN: "Offen",
    Status.APPLIED: "Beworben",
    Status.INTERVIEW: "Vorstellungsgespräch",
    Status.NO_RESPONSE: "Keine Antwort",
    Status.REJECTED: "Abgelehnt",
    Status.CLOSED: "Stelle geschlossen",
}


class ImportResult(BaseModel):
    imported: int
    duplicates: int
    empty_rows: int
