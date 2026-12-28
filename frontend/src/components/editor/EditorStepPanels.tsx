import { useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  FileUp,
  Layers,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { EditorStepKey, ResumeData } from '@/types/resume';
import type { TemplateConfig, TemplateId } from '@/types/template';
import { TEMPLATE_CONFIGS } from '@/data/templates';
import { useResumeStore, type ValidationErrors } from '@/store/useResumeStore';
import { exportResumeBackupJson, parseResumeBackupJson } from '@/services/indexedDbStorage';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TextAreaField, TextField } from './EditorFields';
import { PhotoUploadCropper } from './PhotoUploadCropper';

interface EditorStepPanelsProps {
  step: EditorStepKey;
  template: TemplateConfig;
  resume: ResumeData;
  errors: ValidationErrors;
  onJumpToStep: (step: EditorStepKey) => void;
  onOpenPdfPreview?: () => void;
  onDownloadPdf?: () => void;
  pdfBusy?: boolean;
}

export function EditorStepPanels({
  step,
  template,
  resume,
  errors,
  onJumpToStep,
  onOpenPdfPreview,
  onDownloadPdf,
  pdfBusy = false,
}: EditorStepPanelsProps) {
  const store = useResumeStore();
  const [skillInput, setSkillInput] = useState('');
  const [backupError, setBackupError] = useState<string | null>(null);
  const [backupSuccess, setBackupSuccess] = useState<string | null>(null);

  const handleAddSkill = () => {
    const items = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !resume.skills.includes(s));
    if (items.length > 0) {
      store.setSkills([...resume.skills, ...items]);
    }
    setSkillInput('');
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  if (step === 'personal') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="personal-fullName"
            label="Full Name"
            required
            placeholder="e.g., Aarav Kulkarni"
            value={resume.personal.fullName}
            onChange={(e) => store.updatePersonal({ fullName: e.target.value })}
            error={errors.fullName}
          />
          <TextField
            id="personal-headline"
            label="Target Role / Headline"
            required
            placeholder="e.g., Backend Software Engineer"
            value={resume.personal.headline}
            onChange={(e) => store.updatePersonal({ headline: e.target.value })}
            error={errors.headline}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="personal-email"
            label="Email Address"
            type="email"
            required
            placeholder="e.g., name@example.com"
            value={resume.personal.email}
            onChange={(e) => store.updatePersonal({ email: e.target.value })}
            error={errors.email}
          />
          <TextField
            id="personal-phone"
            label="Phone Number"
            type="tel"
            placeholder="e.g., +91 98204 11290"
            value={resume.personal.phone}
            onChange={(e) => store.updatePersonal({ phone: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            id="personal-location"
            label="Location"
            placeholder="e.g., Bengaluru, India"
            value={resume.personal.location}
            onChange={(e) => store.updatePersonal({ location: e.target.value })}
          />
          <TextField
            id="personal-website"
            label="Portfolio / GitHub"
            placeholder="e.g., github.com/username"
            value={resume.personal.website}
            onChange={(e) => store.updatePersonal({ website: e.target.value })}
          />
        </div>

        <TextField
          id="personal-linkedin"
          label="LinkedIn"
          placeholder="e.g., linkedin.com/in/username"
          value={resume.personal.linkedin}
          onChange={(e) => store.updatePersonal({ linkedin: e.target.value })}
        />

        {/* Template-driven photo upload: only shown when selected template supports or requires it */}
        {template.photoSupport !== 'none' && (
          <PhotoUploadCropper
            photo={resume.personal.photo}
            photoSupport={template.photoSupport}
            error={errors.photo}
            onChange={store.setPhoto}
          />
        )}
      </div>
    );
  }

  if (step === 'summary') {
    return (
      <div className="space-y-4">
        <TextAreaField
          id="resume-summary"
          label="Professional Summary"
          placeholder="Write 2–4 concise sentences summarizing your experience, core skills, and the roles you are targeting."
          rows={5}
          value={resume.summary}
          onChange={(e) => store.updateSummary(e.target.value)}
          hint={`${resume.summary.trim().length} characters · Aim for 200–450 characters for one-page clarity.`}
        />
      </div>
    );
  }

  if (step === 'education') {
    return (
      <div className="space-y-4">
        {resume.education.length === 0 && (
          <div className="border-2 border-dashed border-line p-6 bg-surface text-sm text-ink-muted">
            No education entries added yet. Add a degree or program below, or skip this step.
          </div>
        )}

        {resume.education.map((edu, idx) => (
          <div key={edu.id} className="border-2 border-line bg-surface p-4 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-line-muted pb-2">
              <span className="font-display text-xs font-extrabold uppercase tracking-wider text-brand">
                Education #{idx + 1}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => store.removeEducation(edu.id)}
                aria-label={`Remove education entry ${idx + 1}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                id={`edu-degree-${edu.id}`}
                label="Degree / Program"
                placeholder="e.g., B.Tech in Computer Science"
                value={edu.degree}
                onChange={(e) => store.updateEducation(edu.id, { degree: e.target.value })}
              />
              <TextField
                id={`edu-school-${edu.id}`}
                label="School / University"
                placeholder="e.g., IIT Kharagpur"
                value={edu.school}
                onChange={(e) => store.updateEducation(edu.id, { school: e.target.value })}
              />
              <TextField
                id={`edu-period-${edu.id}`}
                label="Period"
                placeholder="e.g., 2020 — 2024"
                value={edu.period}
                onChange={(e) => store.updateEducation(edu.id, { period: e.target.value })}
              />
              <TextField
                id={`edu-details-${edu.id}`}
                label="GPA / Honors (Optional)"
                placeholder="e.g., CGPA: 8.6 / 10"
                value={edu.details}
                onChange={(e) => store.updateEducation(edu.id, { details: e.target.value })}
              />
            </div>
          </div>
        ))}

        <Button variant="secondary" onClick={store.addEducation}>
          <Plus className="h-4 w-4" />
          Add education
        </Button>
      </div>
    );
  }

  if (step === 'experience') {
    return (
      <div className="space-y-4">
        {resume.experience.length === 0 && (
          <div className="border-2 border-dashed border-line p-6 bg-surface text-sm text-ink-muted">
            No work experience entries yet. Add internships, full-time roles, or freelance work,
            or skip if you are a student focusing on projects.
          </div>
        )}

        {resume.experience.map((job, idx) => (
          <div key={job.id} className="border-2 border-line bg-surface p-4 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-line-muted pb-2">
              <span className="font-display text-xs font-extrabold uppercase tracking-wider text-brand">
                Experience #{idx + 1}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => store.removeExperience(job.id)}
                aria-label={`Remove experience entry ${idx + 1}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                id={`exp-role-${job.id}`}
                label="Job Title"
                placeholder="e.g., Software Engineer"
                value={job.role}
                onChange={(e) => store.updateExperience(job.id, { role: e.target.value })}
              />
              <TextField
                id={`exp-company-${job.id}`}
                label="Company / Team"
                placeholder="e.g., Northstar Systems"
                value={job.company}
                onChange={(e) => store.updateExperience(job.id, { company: e.target.value })}
              />
              <TextField
                id={`exp-location-${job.id}`}
                label="Location"
                placeholder="e.g., Remote or Bengaluru"
                value={job.location}
                onChange={(e) => store.updateExperience(job.id, { location: e.target.value })}
              />
              <TextField
                id={`exp-period-${job.id}`}
                label="Dates"
                placeholder="e.g., Jan 2024 — Present"
                value={job.period}
                onChange={(e) => store.updateExperience(job.id, { period: e.target.value })}
              />
            </div>

            <div className="space-y-2 pt-2 border-t-2 border-line-muted">
              <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                Impact Bullets
              </p>
              {job.bullets.map((bullet, bIdx) => (
                <div key={`${job.id}-bullet-${bIdx}`} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={bullet}
                    placeholder="Start with an action verb and measurable outcome..."
                    onChange={(e) => {
                      const nextBullets = [...job.bullets];
                      nextBullets[bIdx] = e.target.value;
                      store.updateExperience(job.id, { bullets: nextBullets });
                    }}
                    className="flex-1 h-10 px-3 text-sm bg-canvas text-ink border-2 border-line focus:border-brand focus:outline-none"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label="Remove bullet"
                    onClick={() => {
                      const nextBullets = job.bullets.filter((_, i) => i !== bIdx);
                      store.updateExperience(job.id, { bullets: nextBullets });
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  store.updateExperience(job.id, { bullets: [...job.bullets, ''] })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add bullet
              </Button>
            </div>
          </div>
        ))}

        <Button variant="secondary" onClick={store.addExperience}>
          <Plus className="h-4 w-4" />
          Add experience
        </Button>
      </div>
    );
  }

  if (step === 'projects') {
    return (
      <div className="space-y-4">
        {resume.projects.length === 0 && (
          <div className="border-2 border-dashed border-line p-6 bg-surface text-sm text-ink-muted">
            No projects added yet. Add notable technical, academic, or operational initiatives.
          </div>
        )}

        {resume.projects.map((proj, idx) => (
          <div key={proj.id} className="border-2 border-line bg-surface p-4 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-line-muted pb-2">
              <span className="font-display text-xs font-extrabold uppercase tracking-wider text-brand">
                Project #{idx + 1}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => store.removeProject(proj.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                id={`proj-name-${proj.id}`}
                label="Project Name"
                placeholder="e.g., Real-Time Transaction Pipeline"
                value={proj.name}
                onChange={(e) => store.updateProject(proj.id, { name: e.target.value })}
              />
              <TextField
                id={`proj-stack-${proj.id}`}
                label="Tools / Stack"
                placeholder="e.g., Python, Kafka, Spark"
                value={proj.stack}
                onChange={(e) => store.updateProject(proj.id, { stack: e.target.value })}
              />
            </div>

            {template.supportsProjectBullets ? (
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                  Project Bullets (Technical format)
                </p>
                {proj.bullets.map((b, bIdx) => (
                  <div key={`${proj.id}-pb-${bIdx}`} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={b}
                      placeholder="Describe architecture, scale, or performance gain..."
                      onChange={(e) => {
                        const nextBullets = [...proj.bullets];
                        nextBullets[bIdx] = e.target.value;
                        store.updateProject(proj.id, { bullets: nextBullets });
                      }}
                      className="flex-1 h-10 px-3 text-sm bg-canvas text-ink border-2 border-line focus:border-brand focus:outline-none"
                    />
                    <Button
                      variant="secondary"
                      size="icon"
                      aria-label="Remove project bullet"
                      onClick={() =>
                        store.updateProject(proj.id, {
                          bullets: proj.bullets.filter((_, i) => i !== bIdx),
                        })
                      }
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    store.updateProject(proj.id, { bullets: [...proj.bullets, ''] })
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add bullet
                </Button>
              </div>
            ) : (
              <TextAreaField
                id={`proj-summary-${proj.id}`}
                label="Project Summary"
                placeholder="Summarize what you built and the measurable outcome."
                rows={3}
                value={proj.summary}
                onChange={(e) => store.updateProject(proj.id, { summary: e.target.value })}
              />
            )}
          </div>
        ))}

        <Button variant="secondary" onClick={store.addProject}>
          <Plus className="h-4 w-4" />
          Add project
        </Button>
      </div>
    );
  }

  if (step === 'skills') {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <TextField
                id="skills-input"
                label="Skills List"
                placeholder="Type a skill or comma-separated list and press Enter"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
              />
            </div>
            <Button variant="primary" size="md" onClick={handleAddSkill}>
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>

          {resume.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {resume.skills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-soft text-brand-soft-text border-2 border-line text-xs font-bold"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() =>
                      store.setSkills(resume.skills.filter((_, i) => i !== idx))
                    }
                    className="hover:text-ink cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {template.supportsCompetencyGroups && (
          <div className="border-t-2 border-line pt-5 space-y-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-brand">
                Categorized Competencies (Technical Template)
              </p>
              <p className="text-xs text-ink-muted mt-0.5">
                Group skills by category (e.g., Languages, Big Data Ecosystem, Tools). Your flat
                skills list above remains preserved if you switch templates.
              </p>
            </div>

            {resume.competencyGroups.map((group) => (
              <div
                key={group.id}
                className="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-2.5 items-end bg-surface border-2 border-line p-3"
              >
                <TextField
                  id={`comp-label-${group.id}`}
                  label="Category"
                  placeholder="e.g., Languages"
                  value={group.label}
                  onChange={(e) =>
                    store.updateCompetencyGroup(group.id, { label: e.target.value })
                  }
                />
                <TextField
                  id={`comp-items-${group.id}`}
                  label="Skills"
                  placeholder="e.g., Java, Scala, Python, SQL"
                  value={group.items}
                  onChange={(e) =>
                    store.updateCompetencyGroup(group.id, { items: e.target.value })
                  }
                />
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Remove competency group"
                  onClick={() => store.removeCompetencyGroup(group.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <Button variant="secondary" size="sm" onClick={store.addCompetencyGroup}>
              <Plus className="h-3.5 w-3.5" />
              Add competency category
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (step === 'certifications') {
    return (
      <div className="space-y-4">
        {resume.certifications.length === 0 && (
          <div className="border-2 border-dashed border-line p-6 bg-surface text-sm text-ink-muted">
            No certifications added yet. Add industry credentials or skip this step.
          </div>
        )}

        {resume.certifications.map((cert) => (
          <div
            key={cert.id}
            className="grid grid-cols-1 sm:grid-cols-[1fr_140px_auto] gap-3 items-end border-2 border-line bg-surface p-4"
          >
            <TextField
              id={`cert-name-${cert.id}`}
              label="Certification Name"
              placeholder="e.g., AWS Certified Developer — Associate"
              value={cert.name}
              onChange={(e) => store.updateCertification(cert.id, { name: e.target.value })}
            />
            {template.supportsCertificationYear ? (
              <TextField
                id={`cert-year-${cert.id}`}
                label="Year"
                placeholder="e.g., 2025"
                value={cert.year}
                onChange={(e) => store.updateCertification(cert.id, { year: e.target.value })}
              />
            ) : (
              <div />
            )}
            <Button
              variant="secondary"
              size="icon"
              aria-label="Remove certification"
              onClick={() => store.removeCertification(cert.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <Button variant="secondary" onClick={store.addCertification}>
          <Plus className="h-4 w-4" />
          Add certification
        </Button>
      </div>
    );
  }

  if (step === 'languages') {
    return (
      <div className="space-y-4">
        {resume.languages.length === 0 && (
          <div className="border-2 border-dashed border-line p-6 bg-surface text-sm text-ink-muted">
            No languages added yet. Add spoken languages or skip this step.
          </div>
        )}

        {resume.languages.map((lang) => (
          <div
            key={lang.id}
            className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end border-2 border-line bg-surface p-4"
          >
            <TextField
              id={`lang-name-${lang.id}`}
              label="Language"
              placeholder="e.g., English"
              value={lang.name}
              onChange={(e) => store.updateLanguage(lang.id, { name: e.target.value })}
            />
            <TextField
              id={`lang-prof-${lang.id}`}
              label="Proficiency"
              placeholder="e.g., Fluent or Native"
              value={lang.proficiency}
              onChange={(e) => store.updateLanguage(lang.id, { proficiency: e.target.value })}
            />
            <Button
              variant="secondary"
              size="icon"
              aria-label="Remove language"
              onClick={() => store.removeLanguage(lang.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <Button variant="secondary" onClick={store.addLanguage}>
          <Plus className="h-4 w-4" />
          Add language
        </Button>
      </div>
    );
  }

  if (step === 'additional') {
    return (
      <div className="space-y-4">
        {resume.additionalInfo.length === 0 && (
          <div className="border-2 border-dashed border-line p-6 bg-surface text-sm text-ink-muted">
            Add achievements, awards, or availability details for the Technical format.
          </div>
        )}

        {resume.additionalInfo.map((info) => (
          <div
            key={info.id}
            className="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-3 items-end border-2 border-line bg-surface p-4"
          >
            <TextField
              id={`add-label-${info.id}`}
              label="Label"
              placeholder="e.g., Achievements"
              value={info.label}
              onChange={(e) => store.updateAdditionalInfo(info.id, { label: e.target.value })}
            />
            <TextField
              id={`add-value-${info.id}`}
              label="Details"
              placeholder="e.g., Published paper | Hackathon Winner"
              value={info.value}
              onChange={(e) => store.updateAdditionalInfo(info.id, { value: e.target.value })}
            />
            <Button
              variant="secondary"
              size="icon"
              aria-label="Remove additional info"
              onClick={() => store.removeAdditionalInfo(info.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}

        <Button variant="secondary" onClick={store.addAdditionalInfo}>
          <Plus className="h-4 w-4" />
          Add additional item
        </Button>
      </div>
    );
  }

  // Final Review Step
  const hasValidationErrors = Object.keys(errors).length > 0;

  return (
    <div className="space-y-6">
      <div
        className={`border-2 border-line p-5 ${
          hasValidationErrors ? 'bg-surface' : 'bg-brand-soft'
        }`}
      >
        <div className="flex items-start gap-3">
          {hasValidationErrors ? (
            <AlertTriangle className="h-5 w-5 text-[#C62828] dark:text-[#FF8A80] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="h-5 w-5 text-brand shrink-0 mt-0.5" />
          )}
          <div className="space-y-2 flex-1">
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-ink">
              {hasValidationErrors
                ? 'Required fields need attention'
                : 'Required fields complete'}
            </h3>
            {hasValidationErrors ? (
              <div className="space-y-1.5 text-sm text-ink">
                {Object.entries(errors).map(([field, msg]) => (
                  <p key={field}>• {msg}</p>
                ))}
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onJumpToStep('personal')}
                  >
                    Fix in Personal Info
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink">
                Your resume draft is complete and saved locally in IndexedDB. Review the live A4
                preview on the right or switch templates below without losing any entered data.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Non-destructive template switcher */}
      <div className="border-2 border-line bg-surface p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
            Switch Template (Data Preserved)
          </p>
          <Badge variant="accent">{template.name}</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {TEMPLATE_CONFIGS.map((item) => {
            const active = item.id === resume.selectedTemplateId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => store.switchTemplate(item.id as TemplateId)}
                className={`py-2 px-2 text-xs font-extrabold uppercase tracking-[0.05em] border-2 border-line cursor-pointer transition-colors ${
                  active
                    ? 'bg-brand text-white brutal-shadow-sm'
                    : 'bg-surface-elevated text-ink hover:bg-brand-soft'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free A4 PDF Export + Local Backup */}
      <div className="border-2 border-line bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.1em] text-ink flex items-center gap-2">
            <FileDown className="h-4 w-4 text-brand" />
            Free A4 PDF Export
          </h3>
          <Badge variant="accent">NO SIGN-UP REQUIRED</Badge>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed">
          Preview the final backend-rendered A4 PDF before downloading. All exports contain
          selectable text and clickable hyperlinks with zero watermarks.
        </p>

        <div className="flex flex-wrap gap-3">
          {onOpenPdfPreview && (
            <Button
              variant="secondary"
              size="md"
              disabled={hasValidationErrors || pdfBusy}
              onClick={onOpenPdfPreview}
            >
              <Eye className="h-4 w-4" />
              Preview Final PDF
            </Button>
          )}
          {onDownloadPdf && (
            <Button
              variant="primary"
              size="md"
              disabled={hasValidationErrors || pdfBusy}
              onClick={onDownloadPdf}
            >
              {pdfBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              {pdfBusy ? 'Generating PDF…' : 'Download Free PDF'}
            </Button>
          )}
        </div>
      </div>

      {/* Local Backup */}
      <div className="border-2 border-line bg-surface p-5 space-y-4">
        <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.1em] text-ink flex items-center gap-2">
          <Layers className="h-4 w-4 text-brand" />
          Local JSON Backup
        </h3>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              exportResumeBackupJson(resume);
              setBackupSuccess('Exported JSON backup file.');
              setBackupError(null);
            }}
          >
            <Download className="h-4 w-4" />
            Export JSON backup
          </Button>

          <label className="inline-flex items-center gap-2 h-9 px-3.5 text-xs font-display font-bold uppercase tracking-[0.04em] bg-surface-elevated text-ink border-2 border-line brutal-shadow-sm hover:bg-surface cursor-pointer">
            <FileUp className="h-4 w-4" />
            <span>Import JSON backup</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const parsed = parseResumeBackupJson(String(reader.result ?? ''));
                    store.importResumeBackup(parsed);
                    setBackupSuccess('Restored resume draft from JSON backup.');
                    setBackupError(null);
                  } catch (err) {
                    setBackupError(
                      err instanceof Error ? err.message : 'Invalid backup JSON file.',
                    );
                    setBackupSuccess(null);
                  }
                };
                reader.readAsText(file);
              }}
            />
          </label>
        </div>
        {backupSuccess && (
          <p className="text-xs font-semibold text-brand">{backupSuccess}</p>
        )}
        {backupError && (
          <p className="text-xs font-semibold text-[#C62828] dark:text-[#FF8A80]">
            {backupError}
          </p>
        )}
      </div>
    </div>
  );
}
