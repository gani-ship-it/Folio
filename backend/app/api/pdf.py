import re
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app.pdf.service import pdf_service
from app.schemas.resume import ResumePayloadSchema
from app.templates.renderer import render_resume_html

router = APIRouter(prefix="/api/pdf", tags=["pdf"])


def _safe_filename(full_name: str, template_id: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", full_name.strip()).strip("-").lower()
    base = slug or "resume"
    return f"{base}-{template_id}.pdf"


async def _generate_pdf_response(
    payload: ResumePayloadSchema, disposition: str
) -> Response:
    try:
        html_doc = render_resume_html(payload)
        pdf_bytes = await pdf_service.render_a4_pdf(html_doc)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate PDF: {exc}",
        ) from exc

    filename = _safe_filename(payload.personal.fullName, payload.selectedTemplateId)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'{disposition}; filename="{filename}"',
            "Cache-Control": "no-store",
        },
    )


@router.post("/preview")
async def preview_pdf(payload: ResumePayloadSchema) -> Response:
    """Render an A4 PDF inline for in-browser final preview before download."""
    return await _generate_pdf_response(payload, disposition="inline")


@router.post("/download")
async def download_pdf(payload: ResumePayloadSchema) -> Response:
    """Render and return an A4 PDF attachment for free download without registration."""
    return await _generate_pdf_response(payload, disposition="attachment")
