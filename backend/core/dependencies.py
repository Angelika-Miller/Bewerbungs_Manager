from typing import Annotated

from fastapi import Depends, HTTPException, UploadFile

from core.app_state import state
from repositories.base import JobRepository

MAX_UPLOAD_BYTES = 10 * 1024 * 1024


def get_repository() -> JobRepository:
    if state.repository is None:
        raise HTTPException(
            status_code=503, detail="Speicherung ist nicht eingerichtet"
        )
    return state.repository


Repository = Annotated[JobRepository, Depends(get_repository)]


def read_upload(file: UploadFile) -> bytes:
    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Die Datei ist größer als 10 MB.")
    return data
