from enum import StrEnum

from pydantic import BaseModel


class Severity(StrEnum):
    ERROR = "error"
    WARNING = "warning"
    INFO = "info"


class AtsIssue(BaseModel):
    severity: Severity
    message: str
    page: int | None = None
    snippet: str | None = None


class AtsPage(BaseModel):
    number: int
    text: str


class AtsResult(BaseModel):
    page_count: int
    word_count: int
    issues: list[AtsIssue]
    pages: list[AtsPage]
