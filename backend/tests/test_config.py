from pathlib import Path

from fastapi.testclient import TestClient


def test_not_configured_at_first_start(client: TestClient) -> None:
    assert client.get("/config").json()["configured"] is False
    assert client.get("/jobs").status_code == 503


def test_json_storage_reports_new_file(client: TestClient, tmp_path: Path) -> None:
    response = client.put("/config", json={"storage": "json"})
    body = response.json()
    assert body["message"].startswith("Neue Datei angelegt")
    assert (tmp_path / "BewerbungsManager" / "jobs.json").exists()
    assert (tmp_path / "BewerbungsManager" / "config.json").exists()


def test_config_is_loaded_on_next_start(client: TestClient) -> None:
    client.put("/config", json={"storage": "sqlite"})
    client.post("/jobs", json={"company": "Firma"})
    from main import app

    with TestClient(app) as restarted:
        assert restarted.get("/config").json()["storage"] == "sqlite"
        assert len(restarted.get("/jobs").json()) == 1


def test_broken_storage_shows_setup_again(client: TestClient, tmp_path: Path) -> None:
    client.put("/config", json={"storage": "json"})
    (tmp_path / "BewerbungsManager" / "jobs.json").write_text(
        "kaputt", encoding="utf-8"
    )
    from main import app

    with TestClient(app) as restarted:
        assert restarted.get("/config").json()["configured"] is False


def test_sqlserver_without_settings_is_rejected(client: TestClient) -> None:
    response = client.put("/config", json={"storage": "sqlserver"})
    assert response.status_code == 400
    assert client.get("/config").json()["configured"] is False
