from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from core.app_state import state, storage_location
from core.config import AppConfig, ConfigStatus, StorageType, load_config, save_config
from services.recommendations import resolve_recommendations_dir

router = APIRouter(tags=["Einstellungen"])


class RecommendationsDir(BaseModel):
    path: str


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/config")
def get_config() -> ConfigStatus:
    if state.config is None:
        return ConfigStatus(configured=False)
    return ConfigStatus(
        configured=True,
        storage=state.config.storage,
        location=storage_location(state.config),
        recommendations_dir=state.config.recommendations_dir,
    )


@router.put("/config")
def update_config(config: AppConfig) -> ConfigStatus:
    previous = load_config()
    if config.recommendations_dir is None and previous is not None:
        config.recommendations_dir = previous.recommendations_dir
    try:
        location = storage_location(config)
        is_new_file = (
            config.storage != StorageType.SQLSERVER and not Path(location).exists()
        )
        state.activate(config)
    except Exception as error:
        raise HTTPException(
            status_code=400, detail=f"Verbindung fehlgeschlagen: {error}"
        ) from error
    save_config(config)
    message = (
        f"Neue Datei angelegt: {location}"
        if is_new_file
        else f"Verbunden mit {location}"
    )
    return ConfigStatus(
        configured=True,
        storage=config.storage,
        location=location,
        message=message,
        recommendations_dir=config.recommendations_dir,
    )


@router.put("/config/recommendations-dir")
def update_recommendations_dir(body: RecommendationsDir) -> ConfigStatus:
    if state.config is None:
        raise HTTPException(
            status_code=409, detail="Speicherung ist nicht eingerichtet"
        )
    try:
        folder = resolve_recommendations_dir(body.path)
    except (ValueError, OSError) as error:
        raise HTTPException(
            status_code=400, detail=f"Ordner nicht nutzbar: {error}"
        ) from error
    state.config.recommendations_dir = str(folder)
    save_config(state.config)
    return get_config()
