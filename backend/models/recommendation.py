from enum import StrEnum

from pydantic import BaseModel, ConfigDict


class Decision(StrEnum):
    ACCEPTED = "accepted"
    DISMISSED = "dismissed"


class DocumentKind(StrEnum):
    CV = "cv"
    COVER_LETTER = "cover_letter"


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
    folder: str | None = None
    cv_layout: str | None = None
    keywords: list[str] = []

    def key(self) -> str:
        return self.id or self.url or f"{self.company}|{self.title or ''}"


class Document(BaseModel):
    kind: DocumentKind
    name: str
    path: str
    extension: str


class RecommendationItem(BaseModel):
    key: str
    decision: Decision | None
    folder_path: str | None
    documents: list[Document]
    recommendation: Recommendation


class RecommendationList(BaseModel):
    configured: bool = False
    folder: str | None = None
    file: str | None = None
    file_exists: bool = False
    updated: str | None = None
    invalid_entries: int = 0
    items: list[RecommendationItem] = []
