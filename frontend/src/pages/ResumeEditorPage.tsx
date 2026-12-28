import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Database,
  Eye,
  FileDown,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { EditorStepKey } from '@/types/resume';
import type { TemplateId } from '@/types/template';
import {
  resumeDataToPreviewModel,
  TEMPLATE_BY_ID,
  TEMPLATE_CONFIGS,
} from '@/data/templates';
import { useResumeStore, validateStep, type ValidationErrors } from '@/store/useResumeStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ResumePreviewRenderer } from '@/components/templates/ResumePreviewRenderer';
import { EditorStepPanels } from '@/components/editor/EditorStepPanels';
import { PdfPreviewModal } from '@/components/editor/PdfPreviewModal';
import { downloadResumePdf } from '@/services/pdfService';

const STEP_META: Record<
  EditorStepKey,
  { title: string; subtitle: string; optional: boolean }
> = {
  personal: {
    title: 'Personal Information',
    subtitle: 'Core identity and contact details shown in your resume header.',
    optional: false,
  },
  summary: {
    title: 'Professional Summary',
    subtitle: 'A concise overview of your background and target role.',
    optional: true,
  },
  education: {
    title: 'Education',
    subtitle: 'Degrees, institutions, attendance dates, and academic honors.',
    optional: true,
  },
  experience: {
    title: 'Work Experience',
    subtitle: 'Roles, employers, dates, and measurable impact bullets.',
    optional: true,
  },
  projects: {
    title: 'Projects',
    subtitle: 'Technical, academic, or operational initiatives you built or led.',
    optional: true,
  },
  skills: {
    title: 'Skills',
    subtitle: 'Core tools, technologies, and domain capabilities.',
    optional: true,
  },
  certifications: {
    title: 'Certifications',
    subtitle: 'Verified credentials, licenses, and relevant courses.',
    optional: true,
  },
  languages: {
    title: 'Languages',
    subtitle: 'Spoken languages and proficiency levels.',
    optional: true,
  },
  additional: {
    title: 'Additional Information',
    subtitle: 'Achievements, publications, awards, or availability.',
    optional: true,
  },
  review: {
    title: 'Final Review',
    subtitle: 'Check required fields, compare templates, and back up your draft.',
    optional: false,
  },
};

function isTemplateId(value: string | null): value is TemplateId {
  return (
    value === 'classic' ||
    value === 'modern' ||
    value === 'minimal' ||
    value === 'professional' ||
    value === 'technical'
  );
}

export function ResumeEditorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    resume,
    isHydrated,
    hasRecoveredDraft,
    saveStatus,
    lastSavedAt,
    saveError,
    hydrateFromIndexedDb,
    switchTemplate,
    loadSampleData,
    resetDraft,
  } = useResumeStore();

  const queryTemplate = searchParams.get('template');
  const preferredTemplate = isTemplateId(queryTemplate) ? queryTemplate : undefined;

  useEffect(() => {
    void hydrateFromIndexedDb(preferredTemplate);
  }, [hydrateFromIndexedDb, preferredTemplate]);

  const template = TEMPLATE_BY_ID[resume.selectedTemplateId];
  const steps = template.editorSteps;

  const [activeStep, setActiveStep] = useState<EditorStepKey>('personal');
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // If template switches and activeStep isn't in new template's steps (e.g. 'additional'), keep user oriented
  const currentStepIndex = Math.max(0, steps.indexOf(activeStep));
  const resolvedStep: EditorStepKey = steps[currentStepIndex] ?? 'personal';
  const stepMeta = STEP_META[resolvedStep];

  const previewModel = useMemo(() => resumeDataToPreviewModel(resume), [resume]);

  const handleTemplateChange = (nextId: TemplateId) => {
    switchTemplate(nextId);
    setSearchParams({ template: nextId }, { replace: true });
    const nextSteps = TEMPLATE_BY_ID[nextId].editorSteps;
    if (!nextSteps.includes(resolvedStep)) {
      setActiveStep('review');
    }
  };

  const handleNext = () => {
    const errs = validateStep(resolvedStep, resume);
    if (Object.keys(errs).length > 0) {
      setValidationErrors(errs);
      return;
    }
    setValidationErrors({});
    if (currentStepIndex < steps.length - 1) {
      setActiveStep(steps[currentStepIndex + 1]);
    }
  };

  const handlePrevious = () => {
    setValidationErrors({});
    if (currentStepIndex > 0) {
      setActiveStep(steps[currentStepIndex - 1]);
    }
  };

  const handleJumpToStep = (target: EditorStepKey) => {
    setValidationErrors({});
    setActiveStep(target);
  };

  const ensureValidForPdf = (): boolean => {
    const errs = validateStep('review', resume);
    if (Object.keys(errs).length > 0) {
      setValidationErrors(errs);
      setActiveStep('personal');
      return false;
    }
    setValidationErrors({});
    return true;
  };

  const handleOpenPdfPreview = () => {
    setPdfError(null);
    if (!ensureValidForPdf()) return;
    setPdfPreviewOpen(true);
  };

  const handleDownloadPdf = async () => {
    setPdfError(null);
    if (!ensureValidForPdf()) return;
    setPdfBusy(true);
    try {
      await downloadResumePdf(resume);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'PDF download failed.');
    } finally {
      setPdfBusy(false);
    }
  };

  const activeErrors: ValidationErrors = useMemo(() => {
    if (resolvedStep === 'review') {
      return validateStep('review', resume);
    }
    return validationErrors;
  }, [resolvedStep, resume, validationErrors]);

  const progressPercent = Math.round(((currentStepIndex + 1) / steps.length) * 100);

  const formattedSavedTime = useMemo(() => {
    if (!lastSavedAt) return '';
    try {
      return new Date(lastSavedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }, [lastSavedAt]);

  return (
    <div className="brutal-grid-surface bg-canvas min-h-[calc(100vh-72px)]">
      {/* Top Editor Status & Template Switcher Bar */}
      <div className="border-b-[3px] border-line bg-surface-elevated">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="accent">STAGE 2 // RESUME EDITOR</Badge>

            {saveStatus === 'saving' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-ink-muted">
                <Database className="h-3.5 w-3.5 animate-pulse text-brand" />
                Saving locally…
              </span>
            )}
            {saveStatus === 'saved_local' && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-brand"
                title="Stored locally in your browser's IndexedDB"
              >
                <Check className="h-3.5 w-3.5" />
                Saved locally{formattedSavedTime ? ` · ${formattedSavedTime}` : ''}
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="text-xs font-bold text-[#C62828] dark:text-[#FF8A80]">
                {saveError ?? 'Local save failed'}
              </span>
            )}
            {hasRecoveredDraft && isHydrated && (
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                · Draft restored
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
              <span className="hidden sm:inline">Template:</span>
              <select
                aria-label="Select resume template"
                value={resume.selectedTemplateId}
                onChange={(e) => handleTemplateChange(e.target.value as TemplateId)}
                className="h-9 px-3 bg-canvas text-ink border-2 border-line text-xs font-extrabold uppercase tracking-[0.05em] cursor-pointer focus:border-brand focus:outline-none"
              >
                {TEMPLATE_CONFIGS.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} ({tpl.layout === 'two-column' ? '2-Col' : '1-Col'})
                  </option>
                ))}
              </select>
            </label>

            <Button
              variant="secondary"
              size="sm"
              onClick={loadSampleData}
              title="Populate fields with realistic sample content"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Fill sample</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmResetOpen(true)}
              aria-label="Clear local draft"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleOpenPdfPreview}
              disabled={pdfBusy}
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PDF Preview</span>
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => void handleDownloadPdf()}
              disabled={pdfBusy}
            >
              {pdfBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileDown className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{pdfBusy ? 'Exporting…' : 'Download PDF'}</span>
            </Button>

            {/* Mobile Preview Trigger */}
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobilePreviewOpen(true)}
            >
              <Eye className="h-3.5 w-3.5" />
              Sheet
            </Button>
          </div>
        </div>
      </div>

      {pdfError && (
        <div className="border-b-2 border-line bg-[#FFEBEE] dark:bg-[#3A1717] px-4 py-2.5 text-center text-xs font-bold text-[#B71C1C] dark:text-[#FFCDD2]">
          {pdfError}
        </div>
      )}

      {/* Main Editor Workspace */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 items-start">
          {/* Left: Stepper + Active Form */}
          <div className="space-y-6">
            {/* Step Progress & Clickable Rail */}
            <div className="border-2 border-line bg-surface-elevated p-5 brutal-shadow-md space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-brand tabular-nums">
                  STEP {String(currentStepIndex + 1).padStart(2, '0')} OF{' '}
                  {String(steps.length).padStart(2, '0')}
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.06em] text-ink-muted tabular-nums">
                  {progressPercent}% COMPLETE
                </span>
              </div>

              <div className="h-2.5 w-full bg-surface border-2 border-line overflow-hidden">
                <div
                  className="h-full bg-brand transition-[width] duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <nav aria-label="Editor steps" className="flex flex-wrap gap-1.5 pt-1">
                {steps.map((stepKey, idx) => {
                  const active = stepKey === resolvedStep;
                  return (
                    <button
                      key={stepKey}
                      type="button"
                      onClick={() => handleJumpToStep(stepKey)}
                      className={`px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.05em] border-2 border-line cursor-pointer transition-colors ${
                        active
                          ? 'bg-brand text-white'
                          : 'bg-surface text-ink hover:bg-brand-soft hover:text-brand-soft-text'
                      }`}
                    >
                      {idx + 1}. {STEP_META[stepKey].title.split(' ')[0]}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Active Step Panel */}
            <section className="border-[3px] border-line bg-surface-elevated brutal-shadow-lg">
              <header className="px-6 py-5 border-b-2 border-line bg-canvas flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
                    {stepMeta.title}
                  </h1>
                  <p className="mt-1 text-sm text-ink-muted">{stepMeta.subtitle}</p>
                </div>
                {stepMeta.optional && (
                  <Badge variant="soft">Optional</Badge>
                )}
              </header>

              <div className="p-6">
                <EditorStepPanels
                  step={resolvedStep}
                  template={template}
                  resume={resume}
                  errors={activeErrors}
                  onJumpToStep={handleJumpToStep}
                  onOpenPdfPreview={handleOpenPdfPreview}
                  onDownloadPdf={() => void handleDownloadPdf()}
                  pdfBusy={pdfBusy}
                />
              </div>

              <footer className="px-6 py-4 border-t-2 border-line bg-surface flex flex-wrap items-center justify-between gap-3">
                <Button
                  variant="secondary"
                  disabled={currentStepIndex === 0}
                  onClick={handlePrevious}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>

                <div className="flex flex-wrap items-center gap-2.5">
                  {stepMeta.optional && currentStepIndex < steps.length - 1 && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setValidationErrors({});
                        setActiveStep(steps[currentStepIndex + 1]);
                      }}
                    >
                      Skip section
                    </Button>
                  )}
                  {currentStepIndex < steps.length - 1 ? (
                    <Button variant="primary" onClick={handleNext}>
                      Next step
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      onClick={() => handleJumpToStep('personal')}
                    >
                      <RotateCcw className="h-4 w-4" />
                      Edit from start
                    </Button>
                  )}
                </div>
              </footer>
            </section>

            {/* Clear Guest Local Storage Disclosure (PRD Section 4) */}
            <div className="border-2 border-line bg-surface p-4 flex items-start gap-3 text-xs text-ink-muted">
              <Info className="h-4 w-4 text-brand shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-ink">Guest Draft Notice:</strong> Your resume and any
                uploaded photo are saved locally in this browser via IndexedDB. Clearing browser
                site data or losing access to this device may erase unsynced local drafts. Use{' '}
                <strong className="text-ink">Export JSON backup</strong> in Final Review to keep an
                offline copy.
              </p>
            </div>
          </div>

          {/* Right: Desktop Live Preview */}
          <aside className="hidden lg:block lg:sticky lg:top-24">
            <div className="border-[3px] border-line bg-surface-elevated brutal-shadow-lg">
              <div className="flex items-center justify-between px-4 py-2.5 border-b-2 border-line bg-ink text-canvas">
                <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.14em]">
                  LIVE PREVIEW // {template.name.toUpperCase()}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] bg-brand text-white px-2 py-0.5">
                  A4 SHEET
                </span>
              </div>
              <div className="p-5 bg-surface">
                <ResumePreviewRenderer
                  templateId={resume.selectedTemplateId}
                  data={previewModel}
                  scaleMode="hero"
                />
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Live Preview Modal */}
      <Modal
        open={mobilePreviewOpen}
        onClose={() => setMobilePreviewOpen(false)}
        title={`Live Preview // ${template.name}`}
        subtitle="Real-time A4 layout updated from your current draft."
        maxWidthClass="max-w-3xl"
        footer={
          <Button variant="primary" onClick={() => setMobilePreviewOpen(false)}>
            Back to Editor
          </Button>
        }
      >
        <ResumePreviewRenderer
          templateId={resume.selectedTemplateId}
          data={previewModel}
          scaleMode="modal"
        />
      </Modal>

      {/* Final A4 PDF Preview Modal (Stage 3) */}
      <PdfPreviewModal
        open={pdfPreviewOpen}
        resume={resume}
        onClose={() => setPdfPreviewOpen(false)}
      />

      {/* Confirm Clear Draft Modal (PRD Section 8) */}
      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Clear Local Resume Draft?"
        subtitle="This permanently deletes your current local draft and uploaded photo from IndexedDB."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="ink"
              onClick={async () => {
                await resetDraft();
                setActiveStep('personal');
                setValidationErrors({});
                setConfirmResetOpen(false);
              }}
            >
              Delete draft
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink leading-relaxed">
          If you want a backup before clearing, close this dialog and export a JSON backup from the
          Final Review step first.
        </p>
      </Modal>
    </div>
  );
}
