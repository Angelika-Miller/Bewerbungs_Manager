import json
import re
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

from core.models import Job, JobCreate, Status
from repositories.base import JobRepository

DRIVER = "ODBC Driver 18 for SQL Server"
CONNECT_TIMEOUT_SECONDS = 5
SAFE_NAME = re.compile(r"^[\w\\.\-, ]+$")
SAFE_DATABASE = re.compile(r"^\w+$")

COLUMNS = (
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

CREATE_TABLE = """
IF OBJECT_ID(N'dbo.jobs', N'U') IS NULL
CREATE TABLE dbo.jobs (
    id INT IDENTITY(1, 1) PRIMARY KEY,
    company NVARCHAR(MAX) NOT NULL,
    contact_person NVARCHAR(MAX) NULL,
    website NVARCHAR(MAX) NULL,
    status NVARCHAR(20) NOT NULL,
    job_field NVARCHAR(MAX) NULL,
    keywords NVARCHAR(MAX) NOT NULL,
    working_hours NVARCHAR(MAX) NULL,
    location NVARCHAR(MAX) NULL,
    description NVARCHAR(MAX) NULL
)
"""


def _load_pyodbc() -> Any:
    try:
        import pyodbc
    except ImportError as error:
        raise RuntimeError(
            "Für SQL Server fehlt das Paket pyodbc (pip install pyodbc)."
        ) from error
    if DRIVER not in pyodbc.drivers():
        raise RuntimeError(f"Der Treiber „{DRIVER}“ ist nicht installiert.")
    return pyodbc


def connection_string(server: str, database: str) -> str:
    if not SAFE_NAME.match(server):
        raise ValueError("Der Servername enthält ungültige Zeichen.")
    if not SAFE_DATABASE.match(database):
        raise ValueError("Der Datenbankname darf nur Buchstaben, Ziffern und _ haben.")
    return (
        f"DRIVER={{{DRIVER}}};SERVER={server};DATABASE={database};"
        "Trusted_Connection=yes;TrustServerCertificate=yes;"
    )


class SqlServerRepository(JobRepository):
    def __init__(self, server: str, database: str) -> None:
        self._pyodbc = _load_pyodbc()
        self.server = server
        self.database = database
        self.connection_string = connection_string(server, database)
        self._create_database()
        with self._connect() as conn:
            conn.execute(CREATE_TABLE)

    def _create_database(self) -> None:
        master = connection_string(self.server, "master")
        conn = self._pyodbc.connect(
            master, autocommit=True, timeout=CONNECT_TIMEOUT_SECONDS
        )
        try:
            conn.execute(
                f"IF DB_ID(N'{self.database}') IS NULL "
                f"CREATE DATABASE [{self.database}]"
            )
        finally:
            conn.close()

    @contextmanager
    def _connect(self) -> Iterator[Any]:
        conn = self._pyodbc.connect(
            self.connection_string, timeout=CONNECT_TIMEOUT_SECONDS
        )
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    @staticmethod
    def _to_job(cursor: Any, row: Any) -> Job:
        names = [column[0] for column in cursor.description]
        data = dict(zip(names, row, strict=True))
        data["keywords"] = json.loads(data["keywords"])
        return Job(**data)

    def add_job(self, job: JobCreate) -> Job:
        data = job.model_dump()
        data["keywords"] = json.dumps(job.keywords, ensure_ascii=False)
        placeholders = ", ".join("?" for _ in COLUMNS)
        with self._connect() as conn:
            cursor = conn.execute(
                f"INSERT INTO dbo.jobs ({', '.join(COLUMNS)}) "
                f"OUTPUT INSERTED.id VALUES ({placeholders})",
                [data[column] for column in COLUMNS],
            )
            new_id = int(cursor.fetchone()[0])
        return Job(id=new_id, **job.model_dump())

    def get_jobs(self) -> list[Job]:
        with self._connect() as conn:
            cursor = conn.execute("SELECT * FROM dbo.jobs ORDER BY id")
            return [self._to_job(cursor, row) for row in cursor.fetchall()]

    def get_job(self, job_id: int) -> Job | None:
        with self._connect() as conn:
            cursor = conn.execute("SELECT * FROM dbo.jobs WHERE id = ?", job_id)
            row = cursor.fetchone()
            return None if row is None else self._to_job(cursor, row)

    def update_job(self, job_id: int, job: JobCreate) -> Job | None:
        data = job.model_dump()
        data["keywords"] = json.dumps(job.keywords, ensure_ascii=False)
        assignments = ", ".join(f"{column} = ?" for column in COLUMNS)
        with self._connect() as conn:
            cursor = conn.execute(
                f"UPDATE dbo.jobs SET {assignments} WHERE id = ?",
                [data[column] for column in COLUMNS] + [job_id],
            )
            updated = cursor.rowcount > 0
        return Job(id=job_id, **job.model_dump()) if updated else None

    def update_status(self, job_id: int, status: Status) -> Job | None:
        with self._connect() as conn:
            cursor = conn.execute(
                "UPDATE dbo.jobs SET status = ? WHERE id = ?", status.value, job_id
            )
            updated = cursor.rowcount > 0
        return self.get_job(job_id) if updated else None

    def delete_job(self, job_id: int) -> bool:
        with self._connect() as conn:
            cursor = conn.execute("DELETE FROM dbo.jobs WHERE id = ?", job_id)
            return cursor.rowcount > 0
