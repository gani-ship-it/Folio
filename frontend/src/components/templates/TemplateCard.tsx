import { ArrowUpRight, Camera, CheckCircle2, Eye } from 'lucide-react';
import type { TemplateConfig } from '@/types/template';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ResumePreviewRenderer } from './ResumePreviewRenderer';

interface TemplateCardProps {
  template: TemplateConfig;
  onPreview: (template: TemplateConfig) => void;
  onUseTemplate: (template: TemplateConfig) => void;
}

export function TemplateCard({ template, onPreview, onUseTemplate }: TemplateCardProps) {
  return (
    <article className="group flex flex-col bg-surface-elevated border-2 border-line rounded-none brutal-shadow-md transition-[transform,box-shadow] duration-150 hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[7px_7px_0px_var(--color-shadow)]">
      <div className="flex items-center justify-between gap-2 px-5 py-3 border-b-2 border-line bg-canvas">
        <span className="font-display text-sm font-extrabold uppercase tracking-[0.06em] text-ink group-hover:text-brand transition-colors duration-150">
          {template.name}
        </span>
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand">
          // {template.category}
        </span>
      </div>

      <div className="p-5 brutal-grid-surface bg-surface border-b-2 border-line overflow-hidden">
        <div className="transition-transform duration-200 group-hover:scale-[1.015]">
          <ResumePreviewRenderer templateId={template.id} scaleMode="card" />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {template.atsFriendly && (
            <Badge variant="accent">
              <CheckCircle2 className="h-3.5 w-3.5" />
              ATS-friendly
            </Badge>
          )}
          <Badge variant="outline">
            <Camera className="h-3.5 w-3.5" />
            {template.photoLabel}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 gap-5">
        <div>
          <p className="text-sm text-ink-muted leading-relaxed">{template.description}</p>
          <ul className="mt-4 space-y-1.5 border-t-2 border-line-muted pt-3.5">
            {template.features.map((feat) => (
              <li key={feat} className="text-xs font-medium text-ink flex items-center gap-2">
                <span className="inline-block h-2 w-2 bg-brand shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t-2 border-line">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onPreview(template)}
            aria-label={`Preview ${template.name} template`}
          >
            <Eye className="h-4 w-4" />
            Preview
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onUseTemplate(template)}
            aria-label={`Use ${template.name} template`}
          >
            Use
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
