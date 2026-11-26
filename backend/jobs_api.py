import base64

import requests
from pydantic import BaseModel

BASE_URL = "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service"
JOB_PAGE_URL = "https://www.arbeitsagentur.de/jobsuche/jobdetail/{refnr}"
HEADERS = {"X-API-Key": "jobboerse-jobsuche", "User-Agent": "Bewerbungs-Manager"}
TIMEOUT_SECONDS = 15
PAGE_SIZE = 25

WORKING_HOURS = {
    "VOLLZEIT": "Vollzeit",
    "TEILZEIT": "Teilzeit",
    "SCHICHT_NACHTARBEIT_WOCHENENDE": "Schicht, Nacht, Wochenende",
    "HEIMARBEIT_TELEARBEIT": "Homeoffice",
    "MINIJOB": "Minijob",
}


class JobOffer(BaseModel):
    refnr: str
    title: str
    employer: str | None = None
    location: str | None = None
    job_field: str | None = None
    published: str | None = None
    url: str


class JobSearchResult(BaseModel):
    total: int
    page: int
    offers: list[JobOffer]


class JobOfferDetails(BaseModel):
    refnr: str
    description: str | None = None
    working_hours: str | None = None


class JobSearchError(Exception):
    pass


def _get(path: str, params: dict | None = None) -> requests.Response:
    try:
        response = requests.get(
            f"{BASE_URL}{path}",
            params=params,
            headers=HEADERS,
            timeout=TIMEOUT_SECONDS,
        )
    except requests.RequestException as error:
        raise JobSearchError(
            "Die Jobsuche der Bundesagentur ist nicht erreichbar."
        ) from error
    return response


def _location(place: dict | None) -> str | None:
    if not place:
        return None
    parts = [place.get("plz"), place.get("ort")]
    text = " ".join(part for part in parts if part)
    return text or place.get("region")


def _offer(item: dict) -> JobOffer | None:
    refnr = item.get("refnr") or item.get("referenznummer")
    title = item.get("titel") or item.get("beruf")
    if not refnr or not title:
        return None
    return JobOffer(
        refnr=refnr,
        title=title,
        employer=item.get("arbeitgeber"),
        location=_location(item.get("arbeitsort")),
        job_field=item.get("beruf"),
        published=item.get("aktuelleVeroeffentlichungsdatum"),
        url=item.get("externeUrl") or JOB_PAGE_URL.format(refnr=refnr),
    )


def search_jobs(what: str, where: str, radius: int, page: int) -> JobSearchResult:
    params = {
        "angebotsart": 1,
        "page": page,
        "size": PAGE_SIZE,
        "umkreis": radius,
    }
    if what:
        params["was"] = what
    if where:
        params["wo"] = where

    response = _get("/pc/v4/jobs", params)
    if response.status_code != 200:
        raise JobSearchError(
            f"Die Jobsuche hat mit Status {response.status_code} geantwortet."
        )
    data = response.json()
    offers = [
        offer
        for offer in (_offer(item) for item in data.get("stellenangebote", []))
        if offer is not None
    ]
    return JobSearchResult(
        total=int(data.get("maxErgebnisse", len(offers))),
        page=page,
        offers=offers,
    )


def job_details(refnr: str) -> JobOfferDetails:
    code = base64.b64encode(refnr.encode()).decode()
    for version in ("v4", "v3"):
        response = _get(f"/pc/{version}/jobdetails/{code}")
        if response.status_code == 200:
            data = response.json()
            hours = [
                WORKING_HOURS.get(entry, entry.title())
                for entry in data.get("arbeitszeitmodelle") or []
            ]
            return JobOfferDetails(
                refnr=refnr,
                description=data.get("stellenangebotsBeschreibung")
                or data.get("stellenbeschreibung"),
                working_hours=", ".join(hours) or None,
            )
    return JobOfferDetails(refnr=refnr)
