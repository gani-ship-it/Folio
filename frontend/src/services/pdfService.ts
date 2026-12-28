import type { ResumeData } from '@/types/resume';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

async function requestPdfBlob(endpoint: string, resume: ResumeData): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resume),
    });
  } catch {
    throw new Error(
      'Unable to reach the PDF export server. Ensure the FastAPI backend is running on port 8000.',
    );
  }

  if (!response.ok) {
    let detail = `PDF generation failed (HTTP ${response.status}).`;
    try {
      const json = (await response.json()) as { detail?: string | Array<{ msg?: string }> };
      if (typeof json.detail === 'string') {
        detail = json.detail;
      } else if (Array.isArray(json.detail) && json.detail[0]?.msg) {
        detail = json.detail[0].msg;
      }
    } catch {
      // keep generic detail
    }
    throw new Error(detail);
  }

  return await response.blob();
}

export function buildPdfFilename(resume: ResumeData): string {
  const slug = (resume.personal.fullName || 'resume')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${slug || 'resume'}-${resume.selectedTemplateId}.pdf`;
}

export async function fetchPdfPreviewBlob(resume: ResumeData): Promise<Blob> {
  return requestPdfBlob('/api/pdf/preview', resume);
}

export async function downloadResumePdf(resume: ResumeData): Promise<void> {
  const blob = await requestPdfBlob('/api/pdf/download', resume);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = buildPdfFilename(resume);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
