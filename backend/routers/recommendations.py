from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from core.app_state import state
from core.dependencies import Repository
from core.models import Job
from services.ats_check import AtsResult, InvalidPdfError, check_resume
from services.recommendations import (
    Decision,
    RecommendationFileError,
    RecommendationItem,
    RecommendationList,
    find_item,
    load_recommendations,
    set_decision,
    to_job,
)

router = APIRouter(prefix="/recommendations", tags=["Empfehlungen von Claude"])


def _item(key: str) -> RecommendationItem:
    item = find_item(state.config, key)
    if item is None:
        raise HTTPException(status_code=404, detail="Empfehlung nicht gefunden")
    return item


def _document(key: str, name: str) -> Path:
    for document in _item(key).documents:
        if document.name == name:
            return Path(document.path)
    raise HTTPException(status_code=404, detail="Dokument nicht gefunden")


@router.get("")
def get_recommendations() -> RecommendationList:
    try:
        return load_recommendations(state.config)
    except RecommendationFileError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@router.post("/accept", status_code=201)
def accept_recommendation(key: str, repository: Repository) -> Job:
    job = repository.add_job(to_job(_item(key)))
    set_decision(state.config, key, Decision.ACCEPTED)
    return job


@router.post("/dismiss", status_code=204)
def dismiss_recommendation(key: str) -> None:
    _item(key)
    set_decision(state.config, key, Decision.DISMISSED)


@router.post("/restore", status_code=204)
def restore_recommendation(key: str) -> None:
    _item(key)
    set_decision(state.config, key, None)


@router.get("/document")
def recommendation_document(key: str, name: str) -> FileResponse:
    path = _document(key, name)
    media_type = "application/pdf" if path.suffix.lower() == ".pdf" else None
    return FileResponse(path, media_type=media_type, filename=path.name)


@router.post("/ats-check")
def recommendation_ats_check(key: str, name: str) -> AtsResult:
    path = _document(key, name)
    if path.suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400, detail="Die ATS-Prüfung braucht den Lebenslauf als PDF."
        )
    try:
        return check_resume(path.read_bytes())
    except InvalidPdfError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
