from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from main import app


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setenv("APPDATA", str(tmp_path))
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(params=["sqlite", "json"])
def configured_client(client: TestClient, request: pytest.FixtureRequest) -> TestClient:
    response = client.put("/config", json={"storage": request.param})
    assert response.status_code == 200
    return client
