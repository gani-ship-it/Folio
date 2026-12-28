import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TEMPLATE_CONFIGS } from '@/data/templates';
import type { TemplateConfig } from '@/types/template';
import { useTemplateSelectionStore } from '@/store/useTemplateSelectionStore';
import { TemplateCard } from '@/components/templates/TemplateCard';
import { TemplatePreviewModal } from '@/components/templates/TemplatePreviewModal';
import { Badge } from '@/components/ui/Badge';

type FilterKey = 'all' | 'ats' | 'photo' | 'single-column' | 'two-column';

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: `All (${TEMPLATE_CONFIGS.length})` },
  { key: 'ats', label: 'ATS-friendly' },
  { key: 'photo', label: 'Supports photo' },
  { key: 'single-column', label: 'Single-column' },
  { key: 'two-column', label: 'Two-column' },
];

export function TemplatesPage() {
  const navigate = useNavigate();
  const { setSelectedTemplateId } = useTemplateSelectionStore();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateConfig | null>(null);

  const filteredTemplates = useMemo(() => {
    switch (activeFilter) {
      case 'ats':
        return TEMPLATE_CONFIGS.filter((t) => t.atsFriendly);
      case 'photo':
        return TEMPLATE_CONFIGS.filter((t) => t.photoSupport !== 'none');
      case 'single-column':
        return TEMPLATE_CONFIGS.filter((t) => t.layout === 'single-column');
      case 'two-column':
        return TEMPLATE_CONFIGS.filter((t) => t.layout === 'two-column');
      default:
        return TEMPLATE_CONFIGS;
    }
  }, [activeFilter]);

  const handleUseTemplate = (template: TemplateConfig) => {
    setSelectedTemplateId(template.id);
    navigate(`/create?template=${template.id}`);
  };

  return (
    <div className="brutal-grid-surface bg-canvas">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="border-[3px] border-line bg-surface-elevated p-6 sm:p-8 brutal-shadow-md flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Badge variant="accent">TEMPLATE ARCHIVE // 05</Badge>
            <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-[-0.03em] text-ink leading-[1.02]">
              Choose your resume template
            </h1>
            <p className="mt-3 text-sm sm:text-base font-medium text-ink-muted leading-relaxed">
              Inspect every layout with real sample content. Entered data is never lost when
              switching templates in the editor.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter templates">
            {FILTERS.map((filter) => {
              const active = activeFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key)}
                  className={`px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.06em] border-2 border-line transition-colors cursor-pointer ${
                    active
                      ? 'bg-brand text-white brutal-shadow-sm'
                      : 'bg-surface text-ink hover:bg-brand-soft hover:text-brand-soft-text'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onPreview={setPreviewTemplate}
              onUseTemplate={handleUseTemplate}
            />
          ))}
        </div>
      </div>

      <TemplatePreviewModal
        template={previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={handleUseTemplate}
      />
    </div>
  );
}
