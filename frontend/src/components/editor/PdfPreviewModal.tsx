import { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, FileDown, Loader2, RefreshCw } from 'lucide-react';
import type { ResumeData } from '@/types/resume';
import {
  buildPdfFilename,
  downloadResumePdf,
  fetchPdfPreviewBlob,
} from '@/services/pdfService';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface PdfPreviewModalProps {
  open: boolean;
  resume: ResumeData;
  onClose: () => void;
}

export function PdfPreviewModal({ open, resume, onClose }: PdfPreviewModalProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;

    setLoading(true);
    setError(null);

    fetchPdfPreviewBlob(resume)
      .then((blob) => {
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setPdfUrl(createdUrl);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setPdfUrl(null);
        setError(err instanceof Error ? err.message : 'Failed to render PDF preview.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [open, resume, reloadTick]);

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    try {
      await downloadResumePdf(resume);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download PDF.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Final A4 PDF Preview"
      subtitle={`Rendered via Chromium (${buildPdfFilename(resume)}) — selectable text & clickable links`}
      maxWidthClass="max-w-5xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {pdfUrl && (
            <Button
              variant="secondary"
              onClick={() => window.open(pdfUrl, '_blank', 'noopener,noreferrer')}
            >
              <ExternalLink className="h-4 w-4" />
              Open in new tab
            </Button>
          )}
          <Button
            variant="primary"
            disabled={loading || downloading}
            onClick={() => void handleDownload()}
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}
            {downloading ? 'Preparing PDF…' : 'Download Free PDF'}
          </Button>
        </>
      }
    >
      {loading && (
        <div className="h-[65vh] flex flex-col items-center justify-center gap-3 border-2 border-line bg-surface-elevated p-8 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-brand" />
          <p className="font-display text-sm font-extrabold uppercase tracking-wider text-ink">
            Generating A4 PDF…
          </p>
          <p className="text-xs text-ink-muted max-w-md">
            Rendering your {resume.selectedTemplateId} template into an A4 PDF with embedded fonts
            and clickable links.
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="border-2 border-line bg-surface-elevated p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-[#C62828] dark:text-[#FF8A80] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-display text-sm font-extrabold uppercase text-ink">
                PDF Preview Error
              </p>
              <p className="text-sm text-ink-muted">{error}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setReloadTick((n) => n + 1)}>
            <RefreshCw className="h-4 w-4" />
            Retry PDF preview
          </Button>
        </div>
      )}

      {!loading && !error && pdfUrl && (
        <div className="border-2 border-line bg-white brutal-shadow-md overflow-hidden">
          <iframe
            src={pdfUrl}
            title="Final A4 PDF Preview"
            className="w-full h-[68vh] border-0"
          />
        </div>
      )}
    </Modal>
  );
}
