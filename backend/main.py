import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import Job, JobCreate, StatusUpdate
from repositories.base import JobRepository
from repositories.sqlite_repo import SqliteRepository

DATA_DIR = Path(os.environ.get("APPDATA", Path.home())) / "BewerbungsManager"

repository: JobRepository = SqliteRepository(DATA_DIR / "jobs.db")

app = FastAPI(title="Bewerbungs-Manager")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"status": "ok"}


@app.get("/jobs")
def get_jobs() -> list[Job]:
    return repository.get_jobs()


@app.get("/jobs/{job_id}")
def get_job(job_id: int) -> Job:
    job = repository.get_job(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.post("/jobs", status_code=201)
def add_job(job: JobCreate) -> Job:
    return repository.add_job(job)


@app.patch("/jobs/{job_id}/status")
def update_status(job_id: int, update: StatusUpdate) -> Job:
    job = repository.update_status(job_id, update.status)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.delete("/jobs/{job_id}", status_code=204)
def delete_job(job_id: int) -> None:
    if not repository.delete_job(job_id):
        raise HTTPException(status_code=404, detail="Job not found")
