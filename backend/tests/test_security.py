from fastapi.testclient import TestClient

from core.security import CONTENT_SECURITY_POLICY


def test_responses_carry_security_headers(client: TestClient) -> None:
    response = client.get("/health")
    assert response.headers["Content-Security-Policy"] == CONTENT_SECURITY_POLICY
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["Referrer-Policy"] == "no-referrer"


def test_policy_blocks_foreign_scripts() -> None:
    assert "script-src 'self'" in CONTENT_SECURITY_POLICY
    assert "object-src 'none'" in CONTENT_SECURITY_POLICY
