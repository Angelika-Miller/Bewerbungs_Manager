import re
from enum import StrEnum
from io import BytesIO

from pydantic import BaseModel
from pypdf import PageObject, PdfReader
from pypdf.errors import PdfReadError

MIN_TEXT_PER_PAGE = 30
LONG_WORD_LENGTH = 40
COLUMN_GAP = 150
COLUMN_BIN = 20
COLUMN_SHARE = 0.15
MAX_PAGES = 3

UNREADABLE = re.compile(r"\(cid:\d+\)|�|[-]")
SPACED_LETTERS = re.compile(r"(?:\b\w ){5,}\w\b")
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
PHONE = re.compile(r"(?:\+|\b0)[\d\s/()-]{7,}\d")

SECTIONS = {
    "Berufserfahrung": re.compile(r"berufserfahrung|erfahrung|werdegang", re.I),
    "Ausbildung": re.compile(r"ausbildung|bildung|studium|umschulung", re.I),
    "Kenntnisse": re.compile(r"kenntnisse|fähigkeiten|skills|kompetenzen", re.I),
}


class Severity(StrEnum):
    ERROR = "error"
    WARNING = "warning"
    INFO = "info"


SEVERITY_ORDER = {Severity.ERROR: 0, Severity.WARNING: 1, Severity.INFO: 2}
MAX_FINDINGS_PER_CHECK = 3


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


class InvalidPdfError(ValueError):
    pass


def _snippet(text: str, start: int, end: int) -> str:
    left = max(start - 30, 0)
    right = min(end + 30, len(text))
    return " ".join(text[left:right].split())


def _column_starts(page: PageObject) -> list[tuple[float, float]]:
    starts: list[tuple[float, float]] = []

    def visitor(text, cm, tm, font_dict, font_size):
        if text.strip():
            x = cm[0] * tm[4] + cm[2] * tm[5] + cm[4]
            y = cm[1] * tm[4] + cm[3] * tm[5] + cm[5]
            starts.append((x, y))

    page.extract_text(visitor_text=visitor)
    return starts


def _has_columns(starts: list[tuple[float, float]]) -> bool:
    if len(starts) < 10:
        return False
    bins: dict[int, list[float]] = {}
    for x, y in starts:
        bins.setdefault(int(x // COLUMN_BIN), []).append(y)
    strong = sorted(
        (key for key, ys in bins.items() if len(ys) / len(starts) >= COLUMN_SHARE)
    )
    for left in strong:
        for right in strong:
            if (right - left) * COLUMN_BIN < COLUMN_GAP:
                continue
            left_ys, right_ys = bins[left], bins[right]
            overlap = min(max(left_ys), max(right_ys)) - max(
                min(left_ys), min(right_ys)
            )
            if overlap > 0:
                return True
    return False


def _page_issues(number: int, text: str, page: PageObject) -> list[AtsIssue]:
    issues: list[AtsIssue] = []
    if len(text.strip()) < MIN_TEXT_PER_PAGE:
        issues.append(
            AtsIssue(
                severity=Severity.ERROR,
                page=number,
                message=(
                    "Auf dieser Seite ist kaum Text lesbar. Vermutlich ist sie "
                    "ein Bild oder ein Scan. Ein ATS sieht hier nichts."
                ),
            )
        )
        return issues

    for match in list(UNREADABLE.finditer(text))[:MAX_FINDINGS_PER_CHECK]:
        issues.append(
            AtsIssue(
                severity=Severity.ERROR,
                page=number,
                message="Hier stehen Zeichen, die nicht gelesen werden können.",
                snippet=_snippet(text, match.start(), match.end()),
            )
        )

    for word in [w for w in text.split() if len(w) >= LONG_WORD_LENGTH][
        :MAX_FINDINGS_PER_CHECK
    ]:
        issues.append(
            AtsIssue(
                severity=Severity.WARNING,
                page=number,
                message="Hier kleben Wörter ohne Leerzeichen zusammen.",
                snippet=word[:80],
            )
        )

    for match in list(SPACED_LETTERS.finditer(text))[:MAX_FINDINGS_PER_CHECK]:
        issues.append(
            AtsIssue(
                severity=Severity.WARNING,
                page=number,
                message=(
                    "Hier sind Buchstaben einzeln gesetzt. Ein ATS erkennt das "
                    "Wort dann nicht."
                ),
                snippet=_snippet(text, match.start(), match.end()),
            )
        )

    if _has_columns(_column_starts(page)):
        issues.append(
            AtsIssue(
                severity=Severity.WARNING,
                page=number,
                message=(
                    "Mehrspaltiges Layout erkannt. Prüfe unten in der "
                    "Lesereihenfolge, ob die Spalten vermischt werden."
                ),
            )
        )
    return issues


def _document_issues(full_text: str, page_count: int) -> list[AtsIssue]:
    issues: list[AtsIssue] = []
    if not EMAIL.search(full_text):
        issues.append(
            AtsIssue(
                severity=Severity.WARNING,
                message="Keine E-Mail-Adresse gefunden.",
            )
        )
    if not PHONE.search(full_text):
        issues.append(
            AtsIssue(
                severity=Severity.INFO,
                message="Keine Telefonnummer gefunden.",
            )
        )
    for name, pattern in SECTIONS.items():
        if not pattern.search(full_text):
            issues.append(
                AtsIssue(
                    severity=Severity.INFO,
                    message=(
                        f"Keine Überschrift wie „{name}“ gefunden. Viele ATS "
                        "suchen nach üblichen Abschnittsnamen."
                    ),
                )
            )
    if page_count > MAX_PAGES:
        issues.append(
            AtsIssue(
                severity=Severity.INFO,
                message=f"Der Lebenslauf hat {page_count} Seiten. Üblich sind 1 bis 2.",
            )
        )
    return issues


def check_resume(data: bytes) -> AtsResult:
    try:
        reader = PdfReader(BytesIO(data))
        if reader.is_encrypted:
            raise InvalidPdfError(
                "Die PDF ist verschlüsselt und kann nicht gelesen werden."
            )
        pages = [
            AtsPage(number=i, text=p.extract_text() or "")
            for i, p in enumerate(reader.pages, start=1)
        ]
    except PdfReadError as error:
        raise InvalidPdfError("Die Datei ist kein gültiges PDF.") from error

    issues: list[AtsIssue] = []
    for page, raw_page in zip(pages, reader.pages, strict=True):
        issues.extend(_page_issues(page.number, page.text, raw_page))

    full_text = "\n".join(page.text for page in pages)
    issues.extend(_document_issues(full_text, len(pages)))

    issues.sort(key=lambda issue: (SEVERITY_ORDER[issue.severity], issue.page or 0))

    return AtsResult(
        page_count=len(pages),
        word_count=len(full_text.split()),
        issues=issues,
        pages=pages,
    )
