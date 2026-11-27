from fastapi import APIRouter, HTTPException, UploadFile

from core.dependencies import read_upload
from services.ats_check import AtsResult, InvalidPdfError, check_resume
from services.job_search import (
    JobOfferDetails,
    JobSearchError,
    JobSearchResult,
    job_details,
    search_jobs,
)

router = APIRouter(tags=["Werkzeuge"])


def check_resume_or_400(data: bytes) -> AtsResult:
    try:
        return check_resume(data)
    except InvalidPdfError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/ats/check")
def ats_check(file: UploadFile) -> AtsResult:
    return check_resume_or_400(read_upload(file))


@router.get("/jobsearch")
def jobsearch(
    query: str = "", location: str = "", radius: int = 25, page: int = 1
) -> JobSearchResult:
    try:
        return search_jobs(query.strip(), location.strip(), radius, page)
    except JobSearchError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@router.get("/jobsearch/{refnr}")
def jobsearch_details(refnr: str) -> JobOfferDetails:
    try:
        return job_details(refnr)
    except JobSearchError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
