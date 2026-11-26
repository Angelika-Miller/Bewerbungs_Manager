from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware

from app_state import get_repository, state, storage_location
from config import AppConfig, ConfigStatus, StorageType, load_config, save_config
from export import jobs_to_xlsx
from models import Job, JobCreate, StatusUpdate
from repositories.base import JobRepository

Repository = Annotated[JobRepository, Depends(get_repository)]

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
    )


@app.put("/config")
def update_config(config: AppConfig) -> ConfigStatus:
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
