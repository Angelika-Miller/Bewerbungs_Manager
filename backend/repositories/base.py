from abc import ABC, abstractmethod

from core.models import Job, JobCreate, Status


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
