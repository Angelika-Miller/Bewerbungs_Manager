from io import BytesIO

from fastapi.testclient import TestClient
from openpyxl import Workbook


def workbook_bytes(rows: list[list]) -> bytes:
    workbook = Workbook()
    for row in rows:
        workbook.active.append(row)
    buffer = BytesIO()
    workbook.save(buffer)
    return buffer.getvalue()


def upload(client: TestClient, data: bytes):
    return client.post(
        "/import/jobs.xlsx",
        files={"file": ("liste.xlsx", data, "application/octet-stream")},
    )


def test_import_own_list(configured_client: TestClient) -> None:
    data = workbook_bytes(
        [
            ["Firma", "Ansprechpartner/in", "Position"],
            ["Alpha Software", " -", "Junior Softwareentwicklerin "],
            ["Beta  Consulting", None, "Junior Full Stack Developer"],
            [None, None, None],
            ["Muster GmbH", "Frau Beispiel", "Softwareentwicklerin"],
        ]
    )
    result = upload(configured_client, data).json()
    assert result == {"imported": 3, "duplicates": 0, "empty_rows": 1}

    jobs = configured_client.get("/jobs").json()
    assert jobs[0]["company"] == "Alpha Software"
    assert jobs[0]["contact_person"] is None
    assert jobs[0]["job_field"] == "Junior Softwareentwicklerin"
    assert jobs[0]["status"] == "applied"
    assert jobs[1]["company"] == "Beta Consulting"
    assert jobs[2]["contact_person"] == "Frau Beispiel"

    again = upload(configured_client, data).json()
    assert again == {"imported": 0, "duplicates": 3, "empty_rows": 1}


def test_export_can_be_imported_again(configured_client: TestClient) -> None:
    client = configured_client
    client.post(
        "/jobs",
        json={
            "company": "Beispiel AG",
            "status": "interview",
            "keywords": ["C#", "SQL"],
            "location": "Stuttgart",
        },
    )
    exported = client.get("/export/jobs.xlsx").content
    client.delete("/jobs/1")

    assert upload(client, exported).json()["imported"] == 1
    job = client.get("/jobs").json()[0]
    assert job["status"] == "interview"
    assert job["keywords"] == ["C#", "SQL"]
    assert job["location"] == "Stuttgart"


def test_invalid_files(configured_client: TestClient) -> None:
    assert upload(configured_client, b"kein excel").status_code == 400
    no_company = workbook_bytes([["Name", "Ort"], ["x", "y"]])
    response = upload(configured_client, no_company)
    assert response.status_code == 400
    assert "Firma" in response.json()["detail"]


def test_import_new_status_labels(configured_client: TestClient) -> None:
    data = workbook_bytes(
        [
            ["Firma", "Status"],
            ["Alpha", "Keine Antwort"],
            ["Beta", "Stelle geschlossen"],
        ]
    )
    assert upload(configured_client, data).json()["imported"] == 2

    statuses = [job["status"] for job in configured_client.get("/jobs").json()]
    assert statuses == ["no_response", "closed"]
