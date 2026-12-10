from fastapi import HTTPException

from models.ats import AtsResult
from services.ats_check import InvalidPdfError, check_resume


def check_resume_or_400(data: bytes) -> AtsResult:
    try:
        return check_resume(data)
    except InvalidPdfError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
