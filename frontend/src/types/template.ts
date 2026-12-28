import type { EditorStepKey } from './resume';

export type TemplateId = 'classic' | 'modern' | 'minimal' | 'professional' | 'technical';

export type PhotoSupport = 'none' | 'optional' | 'required';

export type ResumeSectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'languages'
  | 'additional';

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  category: 'Traditional' | 'Contemporary' | 'Typography' | 'Executive' | 'Technical';
  tagline: string;
  description: string;
  layout: 'single-column' | 'two-column';
  photoSupport: PhotoSupport;
  photoLabel: string;
  atsFriendly: boolean;
  features: string[];
  recommendedFor: string[];
  sectionOrder: ResumeSectionKey[];
  supportedSections: ResumeSectionKey[];
  editorSteps: EditorStepKey[];
  supportsCompetencyGroups: boolean;
  supportsProjectBullets: boolean;
  supportsCertificationYear: boolean;
  supportsAdditionalInfo: boolean;
  accentColor: string;
}

export interface SampleResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  hasPhoto: boolean;
  photoDataUrl?: string;
  initials: string;
  summary: string;
  competencyGroups?: Array<{
    label: string;
    items: string;
  }>;
  experience: Array<{
    role: string;
    company: string;
    location: string;
    period: string;
    bullets: string[];
  }>;
  projects: Array<{
    name: string;
    stack: string;
    summary: string;
    bullets?: string[];
  }>;
  education: Array<{
    degree: string;
    school: string;
    period: string;
    details?: string;
  }>;
  skills: string[];
  certifications: string[];
  certificationsDetailed?: Array<{
    name: string;
    year: string;
  }>;
  languages: string[];
  additionalInfo?: Array<{
    label: string;
    value: string;
  }>;
}
