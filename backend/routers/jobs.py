from fastapi import APIRouter, HTTPException, Response, UploadFile

from core.dependencies import Repository, read_upload
from core.models import Job, JobCreate, Status, StatusUpdate
from services.excel_export import jobs_to_xlsx
from services.excel_import import ImportResult, InvalidExcelError, import_jobs

router = APIRouter(tags=["Bewerbungen"])

XLSX_MEDIA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


@router.get("/jobs")
def get_jobs(repository: Repository) -> list[Job]:
    return repository.get_jobs()


@router.get("/jobs/{job_id}")
def get_job(job_id: int, repository: Repository) -> Job:
    job = repository.get_job(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("/jobs", status_code=201)
def add_job(job: JobCreate, repository: Repository) -> Job:
    return repository.add_job(job)


@router.put("/jobs/{job_id}")
def update_job(job_id: int, job: JobCreate, repository: Repository) -> Job:
    updated = repository.update_job(job_id, job)
    if updated is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return updated


@router.patch("/jobs/{job_id}/status")
def update_status(job_id: int, update: StatusUpdate, repository: Repository) -> Job:
    job = repository.update_status(job_id, update.status)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.delete("/jobs/{job_id}", status_code=204)
def delete_job(job_id: int, repository: Repository) -> None:
    if not repository.delete_job(job_id):
        raise HTTPException(status_code=404, detail="Job not found")


@router.get("/export/jobs.xlsx")
def export_jobs(repository: Repository) -> Response:
    return Response(
        content=jobs_to_xlsx(repository.get_jobs()),
        media_type=XLSX_MEDIA_TYPE,
        headers={"Content-Disposition": 'attachment; filename="bewerbungen.xlsx"'},
    )


@router.post("/import/jobs.xlsx")
def import_excel(
    file: UploadFile, repository: Repository, default_status: Status = Status.APPLIED
) -> ImportResult:
    try:
        return import_jobs(read_upload(file), repository, default_status)
    except InvalidExcelError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
