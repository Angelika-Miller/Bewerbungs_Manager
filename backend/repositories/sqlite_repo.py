import json
import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from core.models import Job, JobCreate, Status
from repositories.base import JobRepository


class SqliteRepository(JobRepository):
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._create_table()

    @contextmanager
    def _connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            with conn:
                yield conn
        finally:
            conn.close()

    def _create_table(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS jobs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    company TEXT NOT NULL,
                    contact_person TEXT,
                    website TEXT,
                    status TEXT NOT NULL,
                    job_field TEXT,
                    keywords TEXT NOT NULL,
                    working_hours TEXT,
                    location TEXT,
                    description TEXT
                )               
                """
            )

    @staticmethod
    def _to_job(row: sqlite3.Row) -> Job:
        data = dict(row)
        data["keywords"] = json.loads(data["keywords"])
        return Job(**data)

    def add_job(self, job: JobCreate) -> Job:
        data = job.model_dump()
        data["keywords"] = json.dumps(job.keywords)
        with self._connect() as conn:
            cursor = conn.execute(
                """
                INSERT INTO jobs (company, contact_person, website, status, job_field,
                                  keywords, working_hours, location, description)
                VALUES (:company, :contact_person, :website, :status, :job_field,
                        :keywords, :working_hours, :location, :description)
                """,
                data,
            )
            new_id = cursor.lastrowid
        return Job(id=new_id, **job.model_dump())

    def get_jobs(self) -> list[Job]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM jobs ORDER BY id").fetchall()
        return [self._to_job(row) for row in rows]

    def get_job(self, job_id: int) -> Job | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)).fetchone()
            if row is None:
                return None
            return self._to_job(row)

    def update_job(self, job_id: int, job: JobCreate) -> Job | None:
        data = job.model_dump()
        data["keywords"] = json.dumps(job.keywords)
        data["id"] = job_id
        with self._connect() as conn:
            cursor = conn.execute(
                """
                UPDATE jobs SET company = :company, contact_person = :contact_person,
                    website = :website, status = :status, job_field = :job_field,
                    keywords = :keywords, working_hours = :working_hours,
                    location = :location, description = :description
                WHERE id = :id
                """,
                data,
            )
            updated = cursor.rowcount > 0
        return Job(id=job_id, **job.model_dump()) if updated else None

    def update_status(self, job_id: int, status: Status) -> Job | None:
        with self._connect() as conn:
            cursor = conn.execute(
                "UPDATE jobs SET status = ? WHERE id = ?", (status, job_id)
            )
            updated = cursor.rowcount > 0
        if not updated:
            return None
        return self.get_job(job_id)

    def delete_job(self, job_id: int) -> bool:
        with self._connect() as conn:
            cursor = conn.execute("DELETE FROM jobs WHERE id = ?", (job_id,))
            deleted = cursor.rowcount > 0
        return deleted
