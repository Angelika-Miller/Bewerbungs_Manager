import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from models.job import Job, JobCreate, Status
from repositories.base import JOB_COLUMNS, JobRepository, job_to_row, row_to_job

CREATE_TABLE = """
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

INSERT_JOB = (
    f"INSERT INTO jobs ({', '.join(JOB_COLUMNS)}) "
    f"VALUES ({', '.join(f':{column}' for column in JOB_COLUMNS)})"
)

UPDATE_JOB = (
    f"UPDATE jobs SET {', '.join(f'{column} = :{column}' for column in JOB_COLUMNS)} "
    "WHERE id = :id"
)


class SqliteRepository(JobRepository):
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        with self._connect() as conn:
            conn.execute(CREATE_TABLE)

    @contextmanager
    def _connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            with conn:
                yield conn
        finally:
            conn.close()

    def add_job(self, job: JobCreate) -> Job:
        with self._connect() as conn:
            cursor = conn.execute(INSERT_JOB, job_to_row(job))
            new_id = cursor.lastrowid
        if new_id is None:
            raise sqlite3.DatabaseError("Keine ID für die neue Bewerbung erhalten")
        return Job(id=new_id, **job.model_dump())

    def get_jobs(self) -> list[Job]:
        with self._connect() as conn:
            rows = conn.execute("SELECT * FROM jobs ORDER BY id").fetchall()
        return [row_to_job(row) for row in rows]

    def get_job(self, job_id: int) -> Job | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)).fetchone()
        return None if row is None else row_to_job(row)

    def update_job(self, job_id: int, job: JobCreate) -> Job | None:
        with self._connect() as conn:
            cursor = conn.execute(UPDATE_JOB, {**job_to_row(job), "id": job_id})
            updated = cursor.rowcount > 0
        return Job(id=job_id, **job.model_dump()) if updated else None

    def update_status(self, job_id: int, status: Status) -> Job | None:
        with self._connect() as conn:
            cursor = conn.execute(
                "UPDATE jobs SET status = ? WHERE id = ?", (status.value, job_id)
            )
            updated = cursor.rowcount > 0
        return self.get_job(job_id) if updated else None

    def delete_job(self, job_id: int) -> bool:
        with self._connect() as conn:
            cursor = conn.execute("DELETE FROM jobs WHERE id = ?", (job_id,))
            return cursor.rowcount > 0
