from fastapi.testclient import TestClient


def test_job_lifecycle(configured_client: TestClient) -> None:
    client = configured_client
    created = client.post(
        "/jobs", json={"company": "Beispiel AG", "keywords": ["Python", "C#"]}
    )
    assert created.status_code == 201
    job_id = created.json()["id"]

    assert client.get(f"/jobs/{job_id}").json()["keywords"] == ["Python", "C#"]

    updated = client.patch(f"/jobs/{job_id}/status", json={"status": "interview"})
    assert updated.json()["status"] == "interview"

    assert (
        client.patch(f"/jobs/{job_id}/status", json={"status": "x"}).status_code == 422
    )
    missing = client.get("/jobs/999")
    assert missing.status_code == 404
    assert missing.json()["detail"] == "Bewerbung nicht gefunden"

    assert client.delete(f"/jobs/{job_id}").status_code == 204
    assert client.delete(f"/jobs/{job_id}").status_code == 404
    assert client.get("/jobs").json() == []


def test_ids_are_not_reused(configured_client: TestClient) -> None:
    client = configured_client
    first = client.post("/jobs", json={"company": "A"}).json()["id"]
    second = client.post("/jobs", json={"company": "B"}).json()["id"]
    client.delete(f"/jobs/{second}")
    third = client.post("/jobs", json={"company": "C"}).json()["id"]
    assert third > second > first


def test_update_all_fields(configured_client: TestClient) -> None:
    client = configured_client
    job_id = client.post("/jobs", json={"company": "Exel"}).json()["id"]
    changes = {
        "company": "Excel GmbH",
        "contact_person": "Frau Schmidt",
        "website": "https://example.com",
        "status": "applied",
        "job_field": "Softwareentwicklung",
        "keywords": ["C#", "SQL"],
        "working_hours": "Vollzeit",
        "location": "Ludwigsburg",
        "description": "Zeile eins\nZeile zwei",
    }
    response = client.put(f"/jobs/{job_id}", json=changes)
    assert response.status_code == 200
    stored = client.get(f"/jobs/{job_id}").json()
    assert stored == {"id": job_id, **changes}
    assert client.put("/jobs/999", json=changes).status_code == 404


def test_new_statuses(configured_client: TestClient) -> None:
    job_id = configured_client.post("/jobs", json={"company": "Gamma"}).json()["id"]
    for status in ("no_response", "closed"):
        response = configured_client.patch(
            f"/jobs/{job_id}/status", json={"status": status}
        )
        assert response.json()["status"] == status
