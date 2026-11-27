import json
from pathlib import Path

from fastapi.testclient import TestClient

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
            "source": "Stepstone",
            "found_at": "2026-11-27",
            "extra_field": "wird ignoriert",
        },
        {"company": "Zweite AG", "title": "Junior Developer"},
        {"title": "ohne Firma, ungültig"},
    ],
}


def write(tmp_path: Path, data: object) -> Path:
    path = tmp_path / "BewerbungsManager" / "claude-empfehlungen.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    return path


def test_missing_file_is_not_an_error(configured_client: TestClient) -> None:
    body = configured_client.get("/recommendations").json()
    assert body["file_exists"] is False
    assert body["items"] == []


def test_list_accept_and_dismiss(configured_client: TestClient, tmp_path: Path) -> None:
    client = configured_client
    write(tmp_path, EXAMPLE)

    body = client.get("/recommendations").json()
    assert body["invalid_entries"] == 1
    assert [item["key"] for item in body["items"]] == [
        "ba-10001-1004045844-S",
        "Zweite AG|Junior Developer",
    ]

    job = client.post(
        "/recommendations/accept", params={"key": "ba-10001-1004045844-S"}
    ).json()
    assert job["status"] == "open"
    assert job["company"] == "Muster Software GmbH"
    assert job["job_field"] == "Junior Softwareentwicklerin C#/.NET (m/w/d)"
    assert "C#/.NET und Azure" in job["description"]
    assert client.get("/jobs").json()[0]["website"] == "https://muster.de/karriere/123"

    assert (
        client.post(
            "/recommendations/dismiss", params={"key": "Zweite AG|Junior Developer"}
        ).status_code
        == 204
    )
    decisions = {
        item["key"]: item["decision"]
        for item in client.get("/recommendations").json()["items"]
    }
    assert decisions == {
        "ba-10001-1004045844-S": "accepted",
        "Zweite AG|Junior Developer": "dismissed",
    }

    write(tmp_path, EXAMPLE)
    assert client.get("/recommendations").json()["items"][0]["decision"] == "accepted"

    client.post(
        "/recommendations/restore", params={"key": "Zweite AG|Junior Developer"}
    )
    assert client.get("/recommendations").json()["items"][1]["decision"] is None


def test_plain_list_and_broken_file(
    configured_client: TestClient, tmp_path: Path
) -> None:
    write(tmp_path, [{"company": "Nur Liste GmbH"}])
    assert len(configured_client.get("/recommendations").json()["items"]) == 1

    path = write(tmp_path, {})
    path.write_text("{ kaputt", encoding="utf-8")
    response = configured_client.get("/recommendations")
    assert response.status_code == 422
    assert "kein gültiges JSON" in response.json()["detail"]


def test_unknown_key(configured_client: TestClient, tmp_path: Path) -> None:
    write(tmp_path, EXAMPLE)
    response = configured_client.post("/recommendations/accept", params={"key": "x"})
    assert response.status_code == 404


def test_custom_file_survives_storage_change(
    configured_client: TestClient, tmp_path: Path
) -> None:
    config_path = tmp_path / "BewerbungsManager" / "config.json"
    config = json.loads(config_path.read_text(encoding="utf-8"))
    custom = tmp_path / "Claude" / "empfehlungen.json"
    config["recommendations_file"] = str(custom)
    config_path.write_text(json.dumps(config), encoding="utf-8")

    configured_client.put("/config", json={"storage": "json"})
    assert configured_client.get("/recommendations").json()["file"] == str(custom)
