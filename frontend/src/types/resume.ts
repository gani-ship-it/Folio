import type { TemplateId } from './template';

export interface ResumePhoto {
  /** Cropped 1:1 square Data URL (WebP/JPEG) persisted locally in IndexedDB */
  dataUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  updatedAt: string;
}

export interface PersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  photo: ResumePhoto | null;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  stack: string;
  summary: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  period: string;
  details: string;
}

export interface CompetencyGroup {
  id: string;
  label: string;
  items: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  year: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export interface AdditionalInfoItem {
  id: string;
  label: string;
  value: string;
}

/**
 * Template-independent resume data model.
 * Switching templates never mutates or deletes hidden fields/sections.
 */
export interface ResumeData {
  id: string;
  title: string;
  selectedTemplateId: TemplateId;
  personal: PersonalInfo;
  summary: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: string[];
  competencyGroups: CompetencyGroup[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  additionalInfo: AdditionalInfoItem[];
  updatedAt: string;
}

export type SaveStatus = 'idle' | 'saving' | 'saved_local' | 'error';

export type EditorStepKey =
  | 'personal'
  | 'summary'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'languages'
  | 'additional'
  | 'review';
