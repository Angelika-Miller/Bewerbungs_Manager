from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from core.app_state import state, storage_file, storage_location
from core.config_file import load_config, save_config
from models.config import AppConfig, ConfigStatus
from services.recommendations import resolve_recommendations_dir

router = APIRouter(tags=["Einstellungen"])


class RecommendationsDir(BaseModel):
    path: str


def _status(config: AppConfig, message: str | None = None) -> ConfigStatus:
    return ConfigStatus(
        configured=True,
        storage=config.storage,
        location=storage_location(config),
        message=message,
        recommendations_dir=config.recommendations_dir,
    )


def _keep_recommendations_dir(config: AppConfig) -> AppConfig:
    previous = load_config()
    if config.recommendations_dir is not None or previous is None:
        return config
    return config.model_copy(
        update={"recommendations_dir": previous.recommendations_dir}
    )


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/config")
def get_config() -> ConfigStatus:
    if state.config is None:
        return ConfigStatus(configured=False)
    return _status(state.config)


@router.put("/config")
def update_config(config: AppConfig) -> ConfigStatus:
    config = _keep_recommendations_dir(config)
    try:
        file = storage_file(config)
        is_new_file = file is not None and not file.exists()
        state.activate(config)
    except Exception as error:
        raise HTTPException(
            status_code=400, detail=f"Verbindung fehlgeschlagen: {error}"
        ) from error
    save_config(config)
    location = storage_location(config)
    message = (
        f"Neue Datei angelegt: {location}"
        if is_new_file
        else f"Verbunden mit {location}"
    )
    return _status(config, message)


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
    return _status(state.config)
