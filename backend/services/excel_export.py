from collections.abc import Callable
from io import BytesIO

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

from core.models import Job, Status

STATUS_LABELS = {
    Status.OPEN: "Offen",
    Status.APPLIED: "Beworben",
    Status.INTERVIEW: "Vorstellungsgespräch",
    Status.REJECTED: "Abgelehnt",
}

COLUMNS: list[tuple[str, Callable[[Job], str]]] = [
    ("Firma", lambda job: job.company),
    ("Status", lambda job: STATUS_LABELS[job.status]),
    ("Standort", lambda job: job.location or ""),
    ("Arbeitszeit", lambda job: job.working_hours or ""),
    ("Jobrichtung", lambda job: job.job_field or ""),
    ("Keywords", lambda job: ", ".join(job.keywords)),
    ("Ansprechpartner", lambda job: job.contact_person or ""),
    ("Webseite", lambda job: job.website or ""),
    ("Beschreibung", lambda job: job.description or ""),
]

HEADER_FILL = PatternFill(fill_type="solid", start_color="BFFFED", end_color="BFFFED")
MAX_COLUMN_WIDTH = 60


def jobs_to_xlsx(jobs: list[Job]) -> bytes:
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Bewerbungen"

    sheet.append([title for title, _ in COLUMNS])
    for cell in sheet[1]:
        cell.font = Font(bold=True)
        cell.fill = HEADER_FILL

    website_column = [title for title, _ in COLUMNS].index("Webseite") + 1
    for job in jobs:
        sheet.append([value(job) for _, value in COLUMNS])
        if job.website:
            cell = sheet.cell(row=sheet.max_row, column=website_column)
            cell.hyperlink = job.website
            cell.style = "Hyperlink"

    for index, column in enumerate(sheet.iter_cols(), start=1):
        longest = max(len(str(cell.value or "")) for cell in column)
        width = min(longest + 2, MAX_COLUMN_WIDTH)
        sheet.column_dimensions[get_column_letter(index)].width = width

    sheet.freeze_panes = "A2"
    sheet.auto_filter.ref = sheet.dimensions

    buffer = BytesIO()
    workbook.save(buffer)
    return buffer.getvalue()
