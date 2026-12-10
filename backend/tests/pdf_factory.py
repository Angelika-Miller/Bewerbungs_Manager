from collections.abc import Sequence

TextLine = tuple[float, float, str]


def make_pdf(pages: Sequence[Sequence[TextLine]]) -> bytes:
    objects: list[bytes] = []
    page_ids = []
    font_id = 3 + 2 * len(pages)
    for index, lines in enumerate(pages):
        page_id = 3 + 2 * index
        content_id = page_id + 1
        page_ids.append(page_id)
        stream = "".join(
            f"BT /F1 11 Tf {x} {y} Td ({text}) Tj ET\n" for x, y, text in lines
        ).encode("latin-1")
        objects.append(
            f"{page_id} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
            f"/Resources << /Font << /F1 {font_id} 0 R >> >> "
            f"/Contents {content_id} 0 R >> endobj\n".encode()
        )
        objects.append(
            f"{content_id} 0 obj << /Length {len(stream)} >> stream\n".encode()
            + stream
            + b"endstream endobj\n"
        )
    kids = " ".join(f"{page_id} 0 R" for page_id in page_ids)
    header = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        (
            f"2 0 obj << /Type /Pages /Kids [{kids}] /Count {len(pages)} >> endobj\n"
        ).encode(),
    ]
    font = (
        f"{font_id} 0 obj << /Type /Font /Subtype /Type1 "
        f"/BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj\n"
    ).encode()
    body = header + objects + [font]

    output = b"%PDF-1.4\n"
    offsets = []
    for obj in body:
        offsets.append(len(output))
        output += obj
    xref = len(output)
    output += f"xref\n0 {len(body) + 1}\n0000000000 65535 f \n".encode()
    for offset in offsets:
        output += f"{offset:010d} 00000 n \n".encode()
    output += (
        f"trailer << /Size {len(body) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF"
    ).encode()
    return output
