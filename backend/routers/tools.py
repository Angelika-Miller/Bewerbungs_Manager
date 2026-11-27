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


@router.post("/ats/check")
def ats_check(file: UploadFile) -> AtsResult:
    try:
        return check_resume(read_upload(file))
    except InvalidPdfError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.get("/jobsearch")
def jobsearch(
    was: str = "", wo: str = "", umkreis: int = 25, page: int = 1
) -> JobSearchResult:
    try:
        return search_jobs(was.strip(), wo.strip(), umkreis, page)
    except JobSearchError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@router.get("/jobsearch/{refnr}")
def jobsearch_details(refnr: str) -> JobOfferDetails:
    try:
        return job_details(refnr)
    except JobSearchError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
