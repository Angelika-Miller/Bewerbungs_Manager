import os
import sys
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app_state import get_repository, state, storage_location
from ats_check import AtsResult, InvalidPdfError, check_resume
from config import AppConfig, ConfigStatus, StorageType, load_config, save_config
from excel_import import ImportResult, InvalidExcelError, import_jobs
from export import jobs_to_xlsx
from jobs_api import (
    JobOfferDetails,
    JobSearchError,
    JobSearchResult,
    job_details,
    search_jobs,
)
from models import Job, JobCreate, Status, StatusUpdate
from recommendations import (
    Decision,
    RecommendationFileError,
    RecommendationItem,
    RecommendationList,
    find_item,
    load_recommendations,
    resolve_recommendations_dir,
    set_decision,
    to_job,
)
from repositories.base import JobRepository

Repository = Annotated[JobRepository, Depends(get_repository)]

MAX_UPLOAD_BYTES = 10 * 1024 * 1024

XLSX_MEDIA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    state.try_activate(load_config())
    yield


app = FastAPI(title="Bewerbungs-Manager", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/config")
def get_config() -> ConfigStatus:
    if state.config is None:
        return ConfigStatus(configured=False)
    return ConfigStatus(
        configured=True,
        storage=state.config.storage,
        location=storage_location(state.config),
        recommendations_dir=state.config.recommendations_dir,
    )


@app.put("/config")
def update_config(config: AppConfig) -> ConfigStatus:
    previous = load_config()
    if config.recommendations_dir is None and previous is not None:
        config.recommendations_dir = previous.recommendations_dir
    try:
        location = storage_location(config)
        is_new_file = (
            config.storage != StorageType.SQLSERVER and not Path(location).exists()
        )
        state.activate(config)
    except Exception as error:
        raise HTTPException(
            status_code=400, detail=f"Verbindung fehlgeschlagen: {error}"
        ) from error
    save_config(config)
    message = (
        f"Neue Datei angelegt: {location}"
        if is_new_file
        else f"Verbunden mit {location}"
    )
    return ConfigStatus(
        configured=True, storage=config.storage, location=location, message=message
    )


@app.get("/export/jobs.xlsx")
def export_jobs(repository: Repository) -> Response:
    return Response(
        content=jobs_to_xlsx(repository.get_jobs()),
        media_type=XLSX_MEDIA_TYPE,
        headers={"Content-Disposition": 'attachment; filename="bewerbungen.xlsx"'},
    )


@app.post("/import/jobs.xlsx")
def import_excel(
    file: UploadFile, repository: Repository, default_status: Status = Status.APPLIED
) -> ImportResult:
    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Die Datei ist größer als 10 MB.")
    try:
        return import_jobs(data, repository, default_status)
    except InvalidExcelError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


class RecommendationsDir(BaseModel):
    path: str


@app.put("/config/recommendations-dir")
def update_recommendations_dir(body: RecommendationsDir) -> ConfigStatus:
    if state.config is None:
        raise HTTPException(
            status_code=409, detail="Speicherung ist nicht eingerichtet"
        )
    try:
        folder = resolve_recommendations_dir(body.path)
    except (ValueError, OSError) as error:
        raise HTTPException(
            status_code=400, detail=f"Ordner nicht nutzbar: {error}"
        ) from error
    state.config.recommendations_dir = str(folder)
    save_config(state.config)
    return get_config()


@app.get("/recommendations")
def get_recommendations() -> RecommendationList:
    try:
        return load_recommendations(state.config)
    except RecommendationFileError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


def _item(key: str) -> RecommendationItem:
    item = find_item(state.config, key)
    if item is None:
        raise HTTPException(status_code=404, detail="Empfehlung nicht gefunden")
    return item


@app.post("/recommendations/accept", status_code=201)
def accept_recommendation(key: str, repository: Repository) -> Job:
    job = repository.add_job(to_job(_item(key)))
    set_decision(state.config, key, Decision.ACCEPTED)
    return job


@app.post("/recommendations/dismiss", status_code=204)
def dismiss_recommendation(key: str) -> None:
    _item(key)
    set_decision(state.config, key, Decision.DISMISSED)


@app.post("/recommendations/restore", status_code=204)
def restore_recommendation(key: str) -> None:
    _item(key)
    set_decision(state.config, key, None)


def _document(key: str, name: str) -> Path:
    for document in _item(key).documents:
        if document.name == name:
            return Path(document.path)
    raise HTTPException(status_code=404, detail="Dokument nicht gefunden")


@app.get("/recommendations/document")
def recommendation_document(key: str, name: str) -> FileResponse:
    path = _document(key, name)
    media_type = "application/pdf" if path.suffix.lower() == ".pdf" else None
    return FileResponse(path, media_type=media_type, filename=path.name)


@app.post("/recommendations/ats-check")
def recommendation_ats_check(key: str, name: str) -> AtsResult:
    path = _document(key, name)
    if path.suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400, detail="Die ATS-Prüfung braucht den Lebenslauf als PDF."
        )
    try:
        return check_resume(path.read_bytes())
    except InvalidPdfError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.get("/jobs")
def get_jobs(repository: Repository) -> list[Job]:
    return repository.get_jobs()


@app.get("/jobs/{job_id}")
def get_job(job_id: int, repository: Repository) -> Job:
    job = repository.get_job(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.post("/jobs", status_code=201)
def add_job(job: JobCreate, repository: Repository) -> Job:
    return repository.add_job(job)


@app.put("/jobs/{job_id}")
def update_job(job_id: int, job: JobCreate, repository: Repository) -> Job:
    updated = repository.update_job(job_id, job)
    if updated is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return updated


@app.patch("/jobs/{job_id}/status")
def update_status(job_id: int, update: StatusUpdate, repository: Repository) -> Job:
    job = repository.update_status(job_id, update.status)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.delete("/jobs/{job_id}", status_code=204)
def delete_job(job_id: int, repository: Repository) -> None:
    if not repository.delete_job(job_id):
        raise HTTPException(status_code=404, detail="Job not found")


@app.post("/ats/check")
def ats_check(file: UploadFile) -> AtsResult:
    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Die Datei ist größer als 10 MB.")
    try:
        return check_resume(data)
    except InvalidPdfError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@app.get("/jobsearch")
def jobsearch(
    was: str = "", wo: str = "", umkreis: int = 25, page: int = 1
) -> JobSearchResult:
    try:
        return search_jobs(was.strip(), wo.strip(), umkreis, page)
    except JobSearchError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@app.get("/jobsearch/{refnr}")
def jobsearch_details(refnr: str) -> JobOfferDetails:
    try:
        return job_details(refnr)
    except JobSearchError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


def frontend_dir() -> Path | None:
    configured = os.environ.get("BM_FRONTEND_DIR")
    if configured:
        candidate = Path(configured)
    else:
        bundle = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
        candidate = bundle / "frontend_dist"
    return candidate if (candidate / "index.html").is_file() else None


FRONTEND_DIR = frontend_dir()
if FRONTEND_DIR is not None:
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
