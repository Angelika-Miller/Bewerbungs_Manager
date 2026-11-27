import base64

import requests
from pydantic import BaseModel

BASE_URL = "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service"
JOB_PAGE_URL = "https://www.arbeitsagentur.de/jobsuche/jobdetail/{refnr}"
HEADERS = {
    "X-API-Key": "jobboerse-jobsuche",
    "Accept": "application/json",
    "User-Agent": "Bewerbungs-Manager",
}
TIMEOUT_SECONDS = 15
PAGE_SIZE = 25
DETAIL_API_VERSIONS = ("v4", "v3")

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
        return requests.get(
            f"{BASE_URL}{path}",
            params=params,
            headers=HEADERS,
            timeout=TIMEOUT_SECONDS,
        )
    except requests.RequestException as error:
        raise JobSearchError(
            "Die Jobsuche der Bundesagentur ist nicht erreichbar."
        ) from error


def _json(response: requests.Response) -> dict:
    if response.status_code in (401, 403):
        raise JobSearchError(
            "Die Jobsuche der Bundesagentur hat die Anfrage abgelehnt "
            f"(Status {response.status_code}). Vermutlich wurde die "
            "Schnittstelle geändert."
        )
    if response.status_code != 200:
        raise JobSearchError(
            f"Die Jobsuche hat mit Status {response.status_code} geantwortet."
        )
    try:
        data = response.json()
    except ValueError as error:
        raise JobSearchError(
            "Die Jobsuche hat keine gültigen Daten geliefert."
        ) from error
    return data if isinstance(data, dict) else {}


def _location(place: dict | None) -> str | None:
    if not place:
        return None
    parts = [place.get("plz"), place.get("ort")]
    text = " ".join(part for part in parts if part)
    return text or place.get("region")


def _first_address(item: dict) -> dict | None:
    locations = item.get("stellenlokationen") or []
    if locations and isinstance(locations[0], dict):
        return locations[0].get("adresse")
    return item.get("arbeitsort")


def _published(item: dict) -> str | None:
    period = item.get("veroeffentlichungszeitraum")
    if isinstance(period, dict) and period.get("von"):
        return period["von"]
    return item.get("aktuelleVeroeffentlichungsdatum")


def _offer(item: dict) -> JobOffer | None:
    refnr = item.get("referenznummer") or item.get("refnr")
    job_field = item.get("hauptberuf") or item.get("beruf")
    title = item.get("stellenangebotsTitel") or item.get("titel") or job_field
    if not refnr or not title:
        return None
    url = item.get("externeURL") or item.get("externeUrl")
    return JobOffer(
        refnr=refnr,
        title=title,
        employer=item.get("firma") or item.get("arbeitgeber"),
        location=_location(_first_address(item)),
        job_field=job_field,
        published=_published(item),
        url=url or JOB_PAGE_URL.format(refnr=refnr),
    )


def _items(data: dict) -> list[dict]:
    return data.get("ergebnisliste") or data.get("stellenangebote") or []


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

    data = _json(_get("/pc/v6/jobs", params))
    offers = [
        offer for offer in (_offer(item) for item in _items(data)) if offer is not None
    ]
    return JobSearchResult(
        total=int(data.get("maxErgebnisse", len(offers))),
        page=page,
        offers=offers,
    )


def _details(refnr: str, data: dict) -> JobOfferDetails:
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


def job_details(refnr: str) -> JobOfferDetails:
    code = base64.b64encode(refnr.encode()).decode()
    for version in DETAIL_API_VERSIONS:
        try:
            return _details(refnr, _json(_get(f"/pc/{version}/jobdetails/{code}")))
        except JobSearchError:
            continue
    return JobOfferDetails(refnr=refnr)
