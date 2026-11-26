from fastapi.testclient import TestClient

from tests.pdf_factory import make_pdf

GOOD_RESUME = [
    [
        (72, 780, "Angelika Muster"),
        (72, 765, "angelika@example.com  0170 1234567"),
        (72, 730, "Berufserfahrung"),
        (72, 715, "Softwareentwicklerin bei Beispiel GmbH"),
        (72, 690, "Ausbildung"),
        (72, 675, "Fachinformatikerin fuer Anwendungsentwicklung"),
        (72, 650, "Kenntnisse"),
        (72, 635, "C#, .NET, Python, React, SQL"),
    ]
]


def upload(client: TestClient, data: bytes):
    return client.post(
        "/ats/check", files={"file": ("lebenslauf.pdf", data, "application/pdf")}
    )


def test_readable_resume_has_no_errors(client: TestClient) -> None:
    result = upload(client, make_pdf(GOOD_RESUME)).json()
    assert result["page_count"] == 1
    assert "Berufserfahrung" in result["pages"][0]["text"]
    assert [i for i in result["issues"] if i["severity"] != "info"] == []


def test_empty_page_is_reported(client: TestClient) -> None:
    result = upload(client, make_pdf([*GOOD_RESUME, []])).json()
    errors = [i for i in result["issues"] if i["severity"] == "error"]
    assert errors[0]["page"] == 2


def test_two_columns_are_detected(client: TestClient) -> None:
    lines = []
    for row in range(12):
        y = 780 - row * 15
        lines.append((60, y, f"Links Zeile {row} mit Text"))
        lines.append((330, y, f"Rechts Zeile {row} mit Text"))
    result = upload(client, make_pdf([lines])).json()
    messages = [i["message"] for i in result["issues"]]
    assert any("Mehrspaltig" in message for message in messages)


def test_spaced_letters_and_missing_sections(client: TestClient) -> None:
    lines = [(72, 780, "B e r u f s e r f a h r u n g"), (72, 760, "x" * 30)]
    result = upload(client, make_pdf([lines])).json()
    messages = " ".join(i["message"] for i in result["issues"])
    assert "Buchstaben einzeln" in messages
    assert "E-Mail" in messages


def test_invalid_file_is_rejected(client: TestClient) -> None:
    response = upload(client, b"das ist kein pdf")
    assert response.status_code == 400
