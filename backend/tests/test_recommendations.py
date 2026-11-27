import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from services.recommendations import folder_name
from tests.pdf_factory import make_pdf

EXAMPLE = {
    "updated": "2026-11-27T06:40:00+01:00",
    "recommendations": [
        {
            "id": "ba-10001-1004045844-S",
            "company": "Muster Software GmbH",
            "title": "Junior Softwareentwicklerin C#/.NET (m/w/d)",
            "location": "Böblingen",
            "url": "https://muster.de/karriere/123",
            "working_hours": "Vollzeit, hybrid",
            "salary": "48.000 bis 52.000 €",
            "reason": "C#/.NET und Azure wie in der Ausbildung",
            "keywords": ["C#", ".NET", "Azure"],
            "cv_layout": "einspaltig",
            "found_at": "2026-11-27",
            "extra_field": "wird ignoriert",
        },
        {
            "company": "Zweite AG",
            "title": "Junior Developer",
            "folder": "../ausserhalb",
        },
        {"title": "ohne Firma, ungültig"},
    ],
}


@pytest.fixture
def folder(configured_client: TestClient, tmp_path: Path) -> Path:
    response = configured_client.put(
        "/config/recommendations-dir", json={"path": str(tmp_path / "Dokumente")}
    )
    assert response.status_code == 200
    root = Path(response.json()["recommendations_dir"])
    assert root.name == "Claude_Empfehlungen"
    return root


def write(root: Path, data: object) -> None:
    (root / "claude-empfehlungen.json").write_text(
        json.dumps(data, ensure_ascii=False), encoding="utf-8"
    )


def test_folder_name_is_windows_safe() -> None:
    name = folder_name("Muster GmbH", "Junior Entwickler (m/w/d): C#/.NET")
    assert name == "Muster_GmbH_Junior_Entwickler_(mwd)_C#.NET"
    assert folder_name("A" * 200, None) == "A" * 80


def test_not_configured(configured_client: TestClient) -> None:
    body = configured_client.get("/recommendations").json()
    assert body["configured"] is False


def test_folder_is_remembered(
    configured_client: TestClient, folder: Path, tmp_path: Path
) -> None:
    assert folder == tmp_path / "Dokumente" / "Claude_Empfehlungen"
    assert folder.is_dir()
    assert configured_client.get("/config").json()["recommendations_dir"] == str(folder)

    configured_client.put("/config", json={"storage": "json"})
    assert configured_client.get("/config").json()["recommendations_dir"] == str(folder)

    again = configured_client.put(
        "/config/recommendations-dir", json={"path": str(folder)}
    )
    assert again.json()["recommendations_dir"] == str(folder)


def test_relative_path_is_rejected(configured_client: TestClient) -> None:
    response = configured_client.put(
        "/config/recommendations-dir", json={"path": "nur/relativ"}
    )
    assert response.status_code == 400


def test_documents_accept_and_dismiss(
    configured_client: TestClient, folder: Path
) -> None:
    client = configured_client
    write(folder, EXAMPLE)
    job_folder = folder / folder_name(
        "Muster Software GmbH", "Junior Softwareentwicklerin C#/.NET (m/w/d)"
    )
    job_folder.mkdir()
    (job_folder / "Lebenslauf_Angelika_Miller.pdf").write_bytes(
        make_pdf([[(72, 780, "Lebenslauf Berufserfahrung angelika@example.com")]])
    )
    (job_folder / "Anschreiben_Angelika_Miller.docx").write_bytes(b"docx")
    (job_folder / "notizen.txt").write_text("wird ignoriert", encoding="utf-8")
    outside = folder.parent / "ausserhalb"
    outside.mkdir()
    (outside / "Lebenslauf.pdf").write_bytes(b"geheim")

    body = client.get("/recommendations").json()
    assert body["invalid_entries"] == 1
    first, second = body["items"]
    assert {d["kind"] for d in first["documents"]} == {"cv", "cover_letter"}
    assert first["folder_path"] == str(job_folder.resolve())
    assert second["documents"] == []

    download = client.get(
        "/recommendations/document",
        params={"key": first["key"], "name": "Lebenslauf_Angelika_Miller.pdf"},
    )
    assert download.status_code == 200
    assert download.headers["content-type"] == "application/pdf"

    blocked = client.get(
        "/recommendations/document",
        params={"key": first["key"], "name": "../ausserhalb/Lebenslauf.pdf"},
    )
    assert blocked.status_code == 404

    ats = client.post(
        "/recommendations/ats-check",
        params={"key": first["key"], "name": "Lebenslauf_Angelika_Miller.pdf"},
    ).json()
    assert ats["page_count"] == 1

    job = client.post("/recommendations/accept", params={"key": first["key"]}).json()
    assert job["status"] == "open"
    assert job["keywords"] == ["C#", ".NET", "Azure"]
    assert str(job_folder.resolve()) in job["description"]

    client.post("/recommendations/dismiss", params={"key": second["key"]})
    decisions = [
        item["decision"] for item in client.get("/recommendations").json()["items"]
    ]
    assert decisions == ["accepted", "dismissed"]


def test_broken_file(configured_client: TestClient, folder: Path) -> None:
    (folder / "claude-empfehlungen.json").write_text("{ kaputt", encoding="utf-8")
    response = configured_client.get("/recommendations")
    assert response.status_code == 422
