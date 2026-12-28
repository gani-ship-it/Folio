import { ArrowUpRight, Camera, CheckCircle2, Columns2, FileText } from 'lucide-react';
import type { TemplateConfig } from '@/types/template';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ResumePreviewRenderer } from './ResumePreviewRenderer';

interface TemplatePreviewModalProps {
  template: TemplateConfig | null;
  onClose: () => void;
  onUseTemplate: (template: TemplateConfig) => void;
}

export function TemplatePreviewModal({
  template,
  onClose,
  onUseTemplate,
}: TemplatePreviewModalProps) {
  if (!template) return null;

  return (
    <Modal
      open={Boolean(template)}
      onClose={onClose}
      title={`${template.name} // Template Spec`}
      subtitle={template.tagline}
      maxWidthClass="max-w-5xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close preview
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onUseTemplate(template);
              onClose();
            }}
          >
            Use this template
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-6 items-start">
        <ResumePreviewRenderer templateId={template.id} scaleMode="modal" />

        <aside className="bg-surface-elevated border-2 border-line brutal-shadow-sm p-5 space-y-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand">
              [ 01 ] Specifications
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {template.atsFriendly && (
                <Badge variant="accent">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ATS-friendly
                </Badge>
              )}
              <Badge variant="neutral">
                <Camera className="h-3.5 w-3.5" />
                {template.photoLabel}
              </Badge>
              <Badge variant="neutral">
                <Columns2 className="h-3.5 w-3.5" />
                {template.layout === 'two-column' ? 'Two-column' : 'Single-column'}
              </Badge>
              <Badge variant="neutral">
                <FileText className="h-3.5 w-3.5" />
                A4 print ready
              </Badge>
            </div>
          </div>

          <div className="border-t-2 border-line pt-4">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand">
              [ 02 ] Section Order
            </p>
            <ol className="mt-2.5 space-y-1.5 text-sm font-medium text-ink">
              {template.sectionOrder.map((section, index) => (
                <li key={section} className="flex items-center gap-2.5 capitalize">
                  <span className="w-6 text-xs font-extrabold text-brand tabular-nums">
                    0{index + 1}
                  </span>
                  <span>{section}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t-2 border-line pt-4">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand">
              [ 03 ] Best Suited For
            </p>
            <ul className="mt-2 space-y-1 text-sm text-ink-muted">
              {template.recommendedFor.map((role) => (
                <li key={role} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 bg-ink shrink-0" />
                  <span>{role}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </Modal>
  );
}
