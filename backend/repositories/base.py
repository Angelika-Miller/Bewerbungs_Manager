import json
from abc import ABC, abstractmethod
from collections.abc import Mapping
from typing import Any

from core.models import Job, JobCreate, Status

JOB_COLUMNS = (
    "company",
    "contact_person",
    "website",
    "status",
    "job_field",
    "keywords",
    "working_hours",
    "location",
    "description",
)


def job_to_row(job: JobCreate) -> dict[str, Any]:
    row = job.model_dump(mode="json")
    row["keywords"] = json.dumps(job.keywords, ensure_ascii=False)
    return row


def row_to_job(row: Mapping[str, Any]) -> Job:
    data = dict(row)
    data["keywords"] = json.loads(data["keywords"])
    return Job(**data)


class JobRepository(ABC):
    @abstractmethod
    def add_job(self, job: JobCreate) -> Job: ...

    @abstractmethod
    def get_jobs(self) -> list[Job]: ...

    @abstractmethod
    def get_job(self, job_id: int) -> Job | None: ...

    @abstractmethod
    def update_job(self, job_id: int, job: JobCreate) -> Job | None: ...

    @abstractmethod
    def update_status(self, job_id: int, status: Status) -> Job | None: ...

    @abstractmethod
    def delete_job(self, job_id: int) -> bool: ...
