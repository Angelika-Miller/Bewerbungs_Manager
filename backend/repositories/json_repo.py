import json
import os
import threading
from pathlib import Path

from core.models import Job, JobCreate, Status
from repositories.base import JobRepository


class JsonRepository(JobRepository):
    def __init__(self, file_path: Path) -> None:
        self.file_path = file_path
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        if not self.file_path.exists():
            self._write({"next_id": 1, "jobs": []})

    def _read(self) -> dict:
        with self.file_path.open(encoding="utf-8") as file:
            return json.load(file)

    def _write(self, data: dict) -> None:
        temp_path = self.file_path.with_suffix(".tmp")
        with temp_path.open("w", encoding="utf-8") as file:
            json.dump(data, file, ensure_ascii=False, indent=2)
        os.replace(temp_path, self.file_path)

    def add_job(self, job: JobCreate) -> Job:
        with self._lock:
            data = self._read()
            new_job = Job(id=data["next_id"], **job.model_dump())
            data["jobs"].append(new_job.model_dump(mode="json"))
            data["next_id"] += 1
            self._write(data)
        return new_job

    def get_jobs(self) -> list[Job]:
        with self._lock:
            data = self._read()
        return [Job(**item) for item in data["jobs"]]

    def get_job(self, job_id: int) -> Job | None:
        for job in self.get_jobs():
            if job.id == job_id:
                return job
        return None

    def update_job(self, job_id: int, job: JobCreate) -> Job | None:
        updated = Job(id=job_id, **job.model_dump())
        with self._lock:
            data = self._read()
            for index, item in enumerate(data["jobs"]):
                if item["id"] == job_id:
                    data["jobs"][index] = updated.model_dump(mode="json")
                    self._write(data)
                    return updated
        return None

    def update_status(self, job_id: int, status: Status) -> Job | None:
        with self._lock:
            data = self._read()
            for item in data["jobs"]:
                if item["id"] == job_id:
                    item["status"] = status.value
                    self._write(data)
                    return Job(**item)
        return None

    def delete_job(self, job_id: int) -> bool:
        with self._lock:
            data = self._read()
            remaining = [item for item in data["jobs"] if item["id"] != job_id]
            if len(remaining) == len(data["jobs"]):
                return False
            data["jobs"] = remaining
            self._write(data)
        return True
