from enum import StrEnum

from pydantic import BaseModel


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
