from pydantic import BaseModel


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
