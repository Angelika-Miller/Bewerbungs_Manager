import logging
from pathlib import Path

from core.config_file import data_dir
from models.config import AppConfig, SqlServerSettings, StorageType
from repositories.base import JobRepository
from repositories.json_repo import JsonRepository
from repositories.sqlite_repo import SqliteRepository

logger = logging.getLogger(__name__)

STORAGE_FILES = {
    StorageType.SQLITE: "jobs.db",
    StorageType.JSON: "jobs.json",
}


def _sqlserver_settings(config: AppConfig) -> SqlServerSettings:
    if config.sqlserver is None:
        raise ValueError("SQL Server benötigt Server und Datenbank")
    return config.sqlserver


def storage_file(config: AppConfig) -> Path | None:
    file_name = STORAGE_FILES.get(config.storage)
    return data_dir() / file_name if file_name else None


def storage_location(config: AppConfig) -> str:
    file = storage_file(config)
    if file is not None:
        return str(file)
    settings = _sqlserver_settings(config)
    return f"{settings.server} / {settings.database}"


def create_repository(config: AppConfig) -> JobRepository:
    match config.storage:
        case StorageType.SQLITE:
            return SqliteRepository(data_dir() / STORAGE_FILES[StorageType.SQLITE])
        case StorageType.JSON:
            return JsonRepository(data_dir() / STORAGE_FILES[StorageType.JSON])
        case StorageType.SQLSERVER:
            from repositories.sqlserver_repo import SqlServerRepository

            settings = _sqlserver_settings(config)
            return SqlServerRepository(settings.server, settings.database)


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
            logger.exception("Gespeicherte Konfiguration konnte nicht geladen werden")


state = AppState()
