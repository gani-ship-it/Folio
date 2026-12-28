import { create } from 'zustand';
import type {
  AdditionalInfoItem,
  CertificationItem,
  CompetencyGroup,
  EditorStepKey,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  PersonalInfo,
  ProjectItem,
  ResumeData,
  ResumePhoto,
  SaveStatus,
} from '@/types/resume';
import type { TemplateId } from '@/types/template';
import { createSampleResumeDocument, TEMPLATE_BY_ID } from '@/data/templates';
import {
  deleteLocalDraft,
  loadLocalDraft,
  saveLocalDraft,
} from '@/services/indexedDbStorage';

export function createEmptyResume(templateId: TemplateId = 'modern'): ResumeData {
  return {
    id: 'local-draft-primary',
    title: 'Untitled Resume',
    selectedTemplateId: templateId,
    personal: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      photo: null,
    },
    summary: '',
    education: [],
    experience: [],
    projects: [],
    skills: [],
    competencyGroups: [],
    certifications: [],
    languages: [],
    additionalInfo: [],
    updatedAt: new Date().toISOString(),
  };
}

export interface ValidationErrors {
  fullName?: string;
  headline?: string;
  email?: string;
  photo?: string;
  summary?: string;
  education?: string;
  experience?: string;
}

export function validateStep(
  step: EditorStepKey,
  resume: ResumeData,
): ValidationErrors {
  const errors: ValidationErrors = {};
  const template = TEMPLATE_BY_ID[resume.selectedTemplateId];

  if (step === 'personal' || step === 'review') {
    if (!resume.personal.fullName.trim()) {
      errors.fullName = 'Full name is required so employers can identify your resume.';
    }
    if (!resume.personal.headline.trim()) {
      errors.headline = 'Add a target role or headline (e.g., Frontend Developer).';
    }
    const email = resume.personal.email.trim();
    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Enter a valid email address (for example, name@domain.com).';
    }
    if (template.photoSupport === 'required' && !resume.personal.photo?.dataUrl) {
      errors.photo = 'The selected template requires a profile photo.';
    }
  }

  return errors;
}

let autosaveTimer: number | null = null;

interface ResumeStoreState {
  resume: ResumeData;
  isHydrated: boolean;
  hasRecoveredDraft: boolean;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  saveError: string | null;

  hydrateFromIndexedDb: (preferredTemplateId?: TemplateId) => Promise<void>;
  switchTemplate: (templateId: TemplateId) => void;
  updatePersonal: (patch: Partial<PersonalInfo>) => void;
  setPhoto: (photo: ResumePhoto | null) => void;
  updateSummary: (summary: string) => void;

  addEducation: () => void;
  updateEducation: (id: string, patch: Partial<EducationItem>) => void;
  removeEducation: (id: string) => void;

  addExperience: () => void;
  updateExperience: (id: string, patch: Partial<ExperienceItem>) => void;
  removeExperience: (id: string) => void;

  addProject: () => void;
  updateProject: (id: string, patch: Partial<ProjectItem>) => void;
  removeProject: (id: string) => void;

  setSkills: (skills: string[]) => void;
  addCompetencyGroup: () => void;
  updateCompetencyGroup: (id: string, patch: Partial<CompetencyGroup>) => void;
  removeCompetencyGroup: (id: string) => void;

  addCertification: () => void;
  updateCertification: (id: string, patch: Partial<CertificationItem>) => void;
  removeCertification: (id: string) => void;

  addLanguage: () => void;
  updateLanguage: (id: string, patch: Partial<LanguageItem>) => void;
  removeLanguage: (id: string) => void;

  addAdditionalInfo: () => void;
  updateAdditionalInfo: (id: string, patch: Partial<AdditionalInfoItem>) => void;
  removeAdditionalInfo: (id: string) => void;

  loadSampleData: () => void;
  importResumeBackup: (imported: ResumeData) => void;
  resetDraft: () => Promise<void>;
  flushSave: () => Promise<void>;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const useResumeStore = create<ResumeStoreState>((set, get) => {
  const scheduleAutosave = (nextResume: ResumeData) => {
    set({ saveStatus: 'saving', saveError: null });
    if (autosaveTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(autosaveTimer);
    }
    if (typeof window !== 'undefined') {
      autosaveTimer = window.setTimeout(async () => {
        try {
          await saveLocalDraft(get().resume);
          set({
            saveStatus: 'saved_local',
            lastSavedAt: new Date().toISOString(),
            saveError: null,
          });
        } catch (err) {
          set({
            saveStatus: 'error',
            saveError: err instanceof Error ? err.message : 'Local save failed.',
          });
        }
      }, 320);
    } else {
      void nextResume;
    }
  };

  const applyUpdate = (updater: (prev: ResumeData) => ResumeData) => {
    const next = updater(get().resume);
    const stamped: ResumeData = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    set({ resume: stamped });
    scheduleAutosave(stamped);
  };

  return {
    resume: createEmptyResume('modern'),
    isHydrated: false,
    hasRecoveredDraft: false,
    saveStatus: 'idle',
    lastSavedAt: null,
    saveError: null,

    hydrateFromIndexedDb: async (preferredTemplateId) => {
      if (get().isHydrated) {
        if (preferredTemplateId && preferredTemplateId !== get().resume.selectedTemplateId) {
          get().switchTemplate(preferredTemplateId);
        }
        return;
      }

      const existing = await loadLocalDraft();
      if (existing) {
        const nextTemplate = preferredTemplateId ?? existing.selectedTemplateId;
        const merged: ResumeData = {
          ...existing,
          selectedTemplateId: nextTemplate,
        };
        set({
          resume: merged,
          isHydrated: true,
          hasRecoveredDraft: true,
          saveStatus: 'saved_local',
          lastSavedAt: existing.updatedAt,
        });
        if (preferredTemplateId && preferredTemplateId !== existing.selectedTemplateId) {
          scheduleAutosave(merged);
        }
      } else {
        const initial = createEmptyResume(preferredTemplateId ?? 'modern');
        set({
          resume: initial,
          isHydrated: true,
          hasRecoveredDraft: false,
          saveStatus: 'idle',
        });
      }
    },

    /**
     * Critical invariant (PRD Section 8):
     * Switching templates only changes selectedTemplateId.
     * Every entered field, hidden section, and uploaded photo is preserved untouched.
     */
    switchTemplate: (templateId) => {
      applyUpdate((prev) => ({
        ...prev,
        selectedTemplateId: templateId,
      }));
    },

    updatePersonal: (patch) => {
      applyUpdate((prev) => ({
        ...prev,
        personal: { ...prev.personal, ...patch },
      }));
    },

    setPhoto: (photo) => {
      applyUpdate((prev) => ({
        ...prev,
        personal: { ...prev.personal, photo },
      }));
    },

    updateSummary: (summary) => {
      applyUpdate((prev) => ({ ...prev, summary }));
    },

    addEducation: () => {
      applyUpdate((prev) => ({
        ...prev,
        education: [
          ...prev.education,
          { id: makeId('edu'), degree: '', school: '', period: '', details: '' },
        ],
      }));
    },
    updateEducation: (id, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    removeEducation: (id) => {
      applyUpdate((prev) => ({
        ...prev,
        education: prev.education.filter((item) => item.id !== id),
      }));
    },

    addExperience: () => {
      applyUpdate((prev) => ({
        ...prev,
        experience: [
          ...prev.experience,
          { id: makeId('exp'), role: '', company: '', location: '', period: '', bullets: [''] },
        ],
      }));
    },
    updateExperience: (id, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    removeExperience: (id) => {
      applyUpdate((prev) => ({
        ...prev,
        experience: prev.experience.filter((item) => item.id !== id),
      }));
    },

    addProject: () => {
      applyUpdate((prev) => ({
        ...prev,
        projects: [
          ...prev.projects,
          { id: makeId('proj'), name: '', stack: '', summary: '', bullets: [''] },
        ],
      }));
    },
    updateProject: (id, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    removeProject: (id) => {
      applyUpdate((prev) => ({
        ...prev,
        projects: prev.projects.filter((item) => item.id !== id),
      }));
    },

    setSkills: (skills) => {
      applyUpdate((prev) => ({ ...prev, skills }));
    },

    addCompetencyGroup: () => {
      applyUpdate((prev) => ({
        ...prev,
        competencyGroups: [
          ...prev.competencyGroups,
          { id: makeId('comp'), label: '', items: '' },
        ],
      }));
    },
    updateCompetencyGroup: (id, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        competencyGroups: prev.competencyGroups.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }));
    },
    removeCompetencyGroup: (id) => {
      applyUpdate((prev) => ({
        ...prev,
        competencyGroups: prev.competencyGroups.filter((item) => item.id !== id),
      }));
    },

    addCertification: () => {
      applyUpdate((prev) => ({
        ...prev,
        certifications: [...prev.certifications, { id: makeId('cert'), name: '', year: '' }],
      }));
    },
    updateCertification: (id, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        certifications: prev.certifications.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }));
    },
    removeCertification: (id) => {
      applyUpdate((prev) => ({
        ...prev,
        certifications: prev.certifications.filter((item) => item.id !== id),
      }));
    },

    addLanguage: () => {
      applyUpdate((prev) => ({
        ...prev,
        languages: [...prev.languages, { id: makeId('lang'), name: '', proficiency: '' }],
      }));
    },
    updateLanguage: (id, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        languages: prev.languages.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    removeLanguage: (id) => {
      applyUpdate((prev) => ({
        ...prev,
        languages: prev.languages.filter((item) => item.id !== id),
      }));
    },

    addAdditionalInfo: () => {
      applyUpdate((prev) => ({
        ...prev,
        additionalInfo: [...prev.additionalInfo, { id: makeId('add'), label: '', value: '' }],
      }));
    },
    updateAdditionalInfo: (id, patch) => {
      applyUpdate((prev) => ({
        ...prev,
        additionalInfo: prev.additionalInfo.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }));
    },
    removeAdditionalInfo: (id) => {
      applyUpdate((prev) => ({
        ...prev,
        additionalInfo: prev.additionalInfo.filter((item) => item.id !== id),
      }));
    },

    loadSampleData: () => {
      const currentTemplate = get().resume.selectedTemplateId;
      const existingPhoto = get().resume.personal.photo;
      const sample = createSampleResumeDocument(currentTemplate);
      if (existingPhoto) {
        sample.personal.photo = existingPhoto;
      }
      set({ resume: sample });
      scheduleAutosave(sample);
    },

    importResumeBackup: (imported) => {
      set({ resume: imported, hasRecoveredDraft: true });
      scheduleAutosave(imported);
    },

    resetDraft: async () => {
      if (autosaveTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(autosaveTimer);
      }
      const currentTemplate = get().resume.selectedTemplateId;
      const cleared = createEmptyResume(currentTemplate);
      await deleteLocalDraft();
      set({
        resume: cleared,
        hasRecoveredDraft: false,
        saveStatus: 'idle',
        lastSavedAt: null,
        saveError: null,
      });
    },

    flushSave: async () => {
      if (autosaveTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(autosaveTimer);
      }
      set({ saveStatus: 'saving', saveError: null });
      try {
        await saveLocalDraft(get().resume);
        set({
          saveStatus: 'saved_local',
          lastSavedAt: new Date().toISOString(),
          saveError: null,
        });
      } catch (err) {
        set({
          saveStatus: 'error',
          saveError: err instanceof Error ? err.message : 'Local save failed.',
        });
      }
    },
  };
});
