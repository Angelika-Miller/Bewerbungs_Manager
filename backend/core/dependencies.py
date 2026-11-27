from typing import Annotated

from fastapi import Depends, HTTPException, UploadFile

from core.app_state import get_repository
from repositories.base import JobRepository

Repository = Annotated[JobRepository, Depends(get_repository)]

MAX_UPLOAD_BYTES = 10 * 1024 * 1024


def read_upload(file: UploadFile) -> bytes:
    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Die Datei ist größer als 10 MB.")
    return data
