from pathlib import Path

from fastapi import HTTPException

from core.config import AppConfig, StorageType, data_dir
from repositories.base import JobRepository
from repositories.json_repo import JsonRepository
from repositories.sqlite_repo import SqliteRepository


def storage_location(config: AppConfig) -> str:
    if config.storage == StorageType.SQLITE:
        return str(data_dir() / "jobs.db")
    if config.storage == StorageType.JSON:
        return str(data_dir() / "jobs.json")
    if config.sqlserver is None:
        raise ValueError("SQL Server benötigt Server und Datenbank")
    return f"{config.sqlserver.server} / {config.sqlserver.database}"


def create_repository(config: AppConfig) -> JobRepository:
    if config.storage == StorageType.SQLITE:
        return SqliteRepository(Path(storage_location(config)))
    if config.storage == StorageType.JSON:
        return JsonRepository(Path(storage_location(config)))
    if config.sqlserver is None:
        raise ValueError("SQL Server benötigt Server und Datenbank")
    from repositories.sqlserver_repo import SqlServerRepository

    return SqlServerRepository(config.sqlserver.server, config.sqlserver.database)


class AppState:
    def __init__(self) -> None:
        self.config: AppConfig | None = None
        self.repository: JobRepository | None = None

    def activate(self, config: AppConfig) -> None:
        repository = create_repository(config)
        repository.get_jobs()
        self.config = config
        self.repository = repository

    def try_activate(self, config: AppConfig | None) -> None:
        self.config = None
        self.repository = None
        if config is None:
            return
        try:
            self.activate(config)
        except Exception:
            self.config = None
            self.repository = None


state = AppState()


def get_repository() -> JobRepository:
    if state.repository is None:
        raise HTTPException(
            status_code=503, detail="Speicherung ist nicht eingerichtet"
        )
    return state.repository
