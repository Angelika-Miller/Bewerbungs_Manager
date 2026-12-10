import base64

import pytest
import requests
from fastapi.testclient import TestClient

import services.job_search as job_search


class FakeResponse:
    def __init__(self, status_code: int, data: dict) -> None:
        self.status_code = status_code
        self._data = data

    def json(self) -> dict:
        return self._data


SEARCH_V6 = {
    "maxErgebnisse": 1,
    "ergebnisliste": [
        {
            "referenznummer": "10001-1004045844-S",
            "stellenangebotsTitel": "Junior Entwickler C# (m/w/d)",
            "hauptberuf": "Softwareentwickler/in",
            "firma": "Muster GmbH",
            "stellenlokationen": [{"adresse": {"plz": "70173", "ort": "Stuttgart"}}],
            "veroeffentlichungszeitraum": {"von": "2026-11-20"},
            "externeURL": "https://muster.de/jobs/1",
        }
    ],
}

SEARCH = {
    "maxErgebnisse": "1",
    "stellenangebote": [
        {
            "refnr": "10001-1002716922-S",
            "titel": "Softwareentwickler C# (m/w/d)",
            "beruf": "Softwareentwickler/in",
            "arbeitgeber": "Beispiel GmbH",
            "arbeitsort": {"plz": "10115", "ort": "Berlin"},
            "aktuelleVeroeffentlichungsdatum": "2026-11-20",
        },
        {"titel": "ohne Referenznummer"},
    ],
}


def test_search_maps_fields(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    calls = []

    def fake_get(url, params=None, headers=None, timeout=None):
        calls.append((url, params, headers))
        return FakeResponse(200, SEARCH)

    monkeypatch.setattr(job_search.requests, "get", fake_get)
    result = client.get(
        "/jobsearch", params={"query": "C#", "location": "Berlin"}
    ).json()

    assert calls[0][1]["was"] == "C#"
    assert calls[0][2]["X-API-Key"] == "jobboerse-jobsuche"
    assert result["total"] == 1
    offer = result["offers"][0]
    assert offer["employer"] == "Beispiel GmbH"
    assert offer["location"] == "10115 Berlin"
    assert offer["url"].endswith("/jobdetail/10001-1002716922-S")


def test_search_reads_v6_response(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    urls = []

    def fake_get(url, params=None, headers=None, timeout=None):
        urls.append(url)
        return FakeResponse(200, SEARCH_V6)

    monkeypatch.setattr(job_search.requests, "get", fake_get)
    offer = client.get("/jobsearch", params={"query": "Junior"}).json()["offers"][0]

    assert urls[0].endswith("/pc/v6/jobs")
    assert offer["title"] == "Junior Entwickler C# (m/w/d)"
    assert offer["employer"] == "Muster GmbH"
    assert offer["location"] == "70173 Stuttgart"
    assert offer["job_field"] == "Softwareentwickler/in"
    assert offer["published"] == "2026-11-20"
    assert offer["url"] == "https://muster.de/jobs/1"


def test_forbidden_gives_clear_message(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(
        job_search.requests, "get", lambda *args, **kwargs: FakeResponse(403, {})
    )
    response = client.get("/jobsearch", params={"query": "x"})
    assert response.status_code == 502
    assert "abgelehnt" in response.json()["detail"]


def test_details_fall_back_to_v3(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    code = base64.b64encode(b"10001-1002716922-S").decode()

    def fake_get(url, params=None, headers=None, timeout=None):
        if "/v4/" in url:
            return FakeResponse(404, {})
        assert url.endswith(code)
        return FakeResponse(
            200,
            {
                "stellenangebotsBeschreibung": "Wir suchen dich.",
                "arbeitszeitmodelle": ["VOLLZEIT", "HEIMARBEIT_TELEARBEIT"],
            },
        )

    monkeypatch.setattr(job_search.requests, "get", fake_get)
    details = client.get("/jobsearch/10001-1002716922-S").json()
    assert details["description"] == "Wir suchen dich."
    assert details["working_hours"] == "Vollzeit, Homeoffice"


def test_unreachable_api_returns_502(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fake_get(*args, **kwargs):
        raise requests.ConnectionError("offline")

    monkeypatch.setattr(job_search.requests, "get", fake_get)
    response = client.get("/jobsearch", params={"query": "x"})
    assert response.status_code == 502
    assert "nicht erreichbar" in response.json()["detail"]


class BrokenJsonResponse:
    status_code = 200

    def json(self) -> dict:
        raise ValueError("kein JSON")


def test_invalid_json_returns_502(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(
        job_search.requests, "get", lambda *args, **kwargs: BrokenJsonResponse()
    )
    response = client.get("/jobsearch", params={"query": "x"})
    assert response.status_code == 502
    assert "keine gültigen Daten" in response.json()["detail"]
