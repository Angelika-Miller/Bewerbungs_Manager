from io import BytesIO

from fastapi.testclient import TestClient
from openpyxl import load_workbook


def test_excel_export(configured_client: TestClient) -> None:
    client = configured_client
    client.post(
        "/jobs",
        json={
            "company": "Beispiel AG",
            "status": "interview",
            "keywords": ["Python", "React"],
            "website": "https://example.com",
        },
    )
    response = client.get("/export/jobs.xlsx")
    assert response.status_code == 200
    assert "bewerbungen.xlsx" in response.headers["content-disposition"]

    sheet = load_workbook(BytesIO(response.content)).active
    assert sheet["A1"].value == "Firma"
    assert sheet["A2"].value == "Beispiel AG"
    assert sheet["B2"].value == "Vorstellungsgespräch"
    assert sheet["F2"].value == "Python, React"
    assert sheet["H2"].hyperlink.target == "https://example.com"
