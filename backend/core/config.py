import os
from enum import StrEnum
from pathlib import Path

from pydantic import BaseModel, ValidationError

from core.files import write_text_atomic


class StorageType(StrEnum):
    SQLITE = "sqlite"
    JSON = "json"
    SQLSERVER = "sqlserver"


class SqlServerSettings(BaseModel):
    server: str
    database: str


class AppConfig(BaseModel):
    storage: StorageType
    sqlserver: SqlServerSettings | None = None
    recommendations_dir: str | None = None


class ConfigStatus(BaseModel):
    configured: bool
    storage: StorageType | None = None
    location: str | None = None
    message: str | None = None
    recommendations_dir: str | None = None


def data_dir() -> Path:
    return Path(os.environ.get("APPDATA", Path.home())) / "BewerbungsManager"


def config_path() -> Path:
    return data_dir() / "config.json"


def load_config() -> AppConfig | None:
    path = config_path()
    if not path.exists():
        return None
    try:
        return AppConfig.model_validate_json(path.read_text(encoding="utf-8"))
    except ValidationError:
        return None


def save_config(config: AppConfig) -> None:
    write_text_atomic(config_path(), config.model_dump_json(indent=2))
