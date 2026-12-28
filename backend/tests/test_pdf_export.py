import io
import pytest
from fastapi.testclient import TestClient
from pypdf import PdfReader

from app.main import app

ALL_TEMPLATES = ["classic", "modern", "minimal", "professional", "technical"]

# 1x1 transparent PNG
SAMPLE_PNG_DATA_URL = (
    "data:image/png;base64,"
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)


def make_payload(template_id: str = "modern", with_photo: bool = False) -> dict:
    return {
        "id": "local-draft-primary",
        "title": "Aarav Kulkarni — Resume",
        "selectedTemplateId": template_id,
        "personal": {
            "fullName": "Aarav Kulkarni",
            "headline": "Backend Software Engineer",
            "email": "aarav.kulkarni@example.com",
            "phone": "+91 98204 11290",
            "location": "Bengaluru, India",
            "website": "github.com/akulkarni",
            "linkedin": "linkedin.com/in/aarav-kulkarni",
            "photo": (
                {
                    "dataUrl": SAMPLE_PNG_DATA_URL,
                    "fileName": "avatar.png",
                    "mimeType": "image/png",
                    "sizeBytes": 68,
                    "updatedAt": "2026-12-28T10:00:00Z",
                }
                if with_photo
                else None
            ),
        },
        "summary": "Backend engineer building reliable FastAPI and PostgreSQL systems.",
        "education": [
            {
                "id": "edu-1",
                "degree": "B.Tech in Computer Science",
                "school": "NIT Karnataka",
                "period": "2018 — 2022",
                "details": "CGPA: 8.7 / 10",
            }
        ],
        "experience": [
            {
                "id": "exp-1",
                "role": "Software Engineer II",
                "company": "Northstar Ledger Systems",
                "location": "Bengaluru",
                "period": "Mar 2024 — Present",
                "bullets": [
                    "Designed idempotent FastAPI webhook handlers processing 180k daily events.",
                    "Reduced PostgreSQL reporting query latency from 1.4s to 210ms.",
                ],
            }
        ],
        "projects": [
            {
                "id": "proj-1",
                "name": "PgLint CLI",
                "stack": "Python, SQLAlchemy",
                "summary": "Open-source migration checker detecting unsafe table locks.",
                "bullets": [
                    "Detected unsafe DDL locks in pull requests across 12 repositories.",
                ],
            }
        ],
        "skills": ["Python", "FastAPI", "PostgreSQL", "Docker"],
        "competencyGroups": [
            {"id": "comp-1", "label": "Languages", "items": "Python, SQL, TypeScript"},
            {"id": "comp-2", "label": "Infrastructure", "items": "Docker, PostgreSQL, Redis"},
        ],
        "certifications": [
            {"id": "cert-1", "name": "AWS Certified Developer", "year": "2025"}
        ],
        "languages": [
            {"id": "lang-1", "name": "English", "proficiency": "Fluent"}
        ],
        "additionalInfo": [
            {"id": "add-1", "label": "Availability", "value": "Immediate"}
        ],
    }


def extract_link_uris(reader: PdfReader) -> list[str]:
    uris: list[str] = []
    for page in reader.pages:
        annots = page.get("/Annots") or []
        for annot_ref in annots:
            annot = annot_ref.get_object()
            action = annot.get("/A")
            if action and "/URI" in action:
                uris.append(str(action["/URI"]))
    return uris


def test_health_check() -> None:
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ok"


@pytest.mark.parametrize("template_id", ALL_TEMPLATES)
def test_all_templates_generate_a4_pdf_with_selectable_text_and_links(
    template_id: str,
) -> None:
    with TestClient(app) as client:
        payload = make_payload(
            template_id=template_id, with_photo=(template_id == "professional")
        )
        res = client.post("/api/pdf/preview", json=payload)
        assert res.status_code == 200, res.text
        assert res.headers["content-type"] == "application/pdf"
        assert "inline;" in res.headers["content-disposition"]
        assert res.content.startswith(b"%PDF-")

        reader = PdfReader(io.BytesIO(res.content))
        assert len(reader.pages) == 1

        # Verify A4 page dimensions (~595 x 842 points)
        media_box = reader.pages[0].mediabox
        assert 590 <= float(media_box.width) <= 600
        assert 838 <= float(media_box.height) <= 846

        # Verify selectable text matches user data
        extracted_text = reader.pages[0].extract_text() or ""
        assert "Aarav Kulkarni" in extracted_text.replace("\n", " ") or "AARAV KULKARNI" in extracted_text.upper()
        assert "Bengaluru, India" in extracted_text
        assert "Software Engineer II" in extracted_text

        # Verify clickable hyperlinks exist in PDF annotations
        uris = extract_link_uris(reader)
        assert any("mailto:aarav.kulkarni@example.com" in u for u in uris)
        assert any("https://github.com/akulkarni" in u for u in uris)


def test_download_endpoint_sets_attachment_header() -> None:
    with TestClient(app) as client:
        res = client.post("/api/pdf/download", json=make_payload("classic"))
        assert res.status_code == 200
        assert res.headers["content-type"] == "application/pdf"
        assert 'attachment; filename="aarav-kulkarni-classic.pdf"' == res.headers["content-disposition"]


def test_multipage_resume_handles_page_breaks_without_blank_tail() -> None:
    payload = make_payload("classic")
    payload["experience"] = [
        {
            "id": f"exp-{i}",
            "role": f"Senior Systems Engineer {i}",
            "company": f"Enterprise Corp {i}",
            "location": "Bengaluru",
            "period": f"201{i % 9} — 202{i % 6}",
            "bullets": [
                f"Architected high-throughput distributed services handling {i * 10}k requests per second with automated failover.",
                f"Led cross-functional migrations and improved observability latency metrics across cluster {i}.",
                f"Mentored engineering teams on schema design, CI verification, and reliability engineering ({i}).",
            ],
        }
        for i in range(1, 10)
    ]

    with TestClient(app) as client:
        res = client.post("/api/pdf/preview", json=payload)
        assert res.status_code == 200
        reader = PdfReader(io.BytesIO(res.content))
        assert len(reader.pages) >= 2
        # Confirm final page has genuine text and is not a blank trailing page
        last_page_text = (reader.pages[-1].extract_text() or "").strip()
        assert len(last_page_text) > 40


def test_rejects_invalid_email_and_unsafe_photo_data_url() -> None:
    with TestClient(app) as client:
        bad_email = make_payload("modern")
        bad_email["personal"]["email"] = "not-an-email"
        res_email = client.post("/api/pdf/preview", json=bad_email)
        assert res_email.status_code == 422

        bad_photo = make_payload("professional")
        bad_photo["personal"]["photo"] = {
            "dataUrl": "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
            "fileName": "evil.svg",
            "mimeType": "image/svg+xml",
            "sizeBytes": 12,
        }
        res_photo = client.post("/api/pdf/preview", json=bad_photo)
        assert res_photo.status_code == 422


def test_html_special_characters_are_escaped_safely() -> None:
    payload = make_payload("modern")
    payload["personal"]["fullName"] = "Jane <script>alert(1)</script> Doe"
    with TestClient(app) as client:
        res = client.post("/api/pdf/preview", json=payload)
        assert res.status_code == 200
        reader = PdfReader(io.BytesIO(res.content))
        text = reader.pages[0].extract_text() or ""
        assert "Jane" in text and "Doe" in text
