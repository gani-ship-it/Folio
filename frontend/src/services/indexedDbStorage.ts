import type { ResumeData } from '@/types/resume';

const DB_NAME = 'folio_resume_builder_db';
const DB_VERSION = 1;
const STORE_DRAFTS = 'drafts';
const PRIMARY_DRAFT_KEY = 'local-draft-primary';

function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB is not available in this browser context.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function saveLocalDraft(resume: ResumeData): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DRAFTS, 'readwrite');
    const store = tx.objectStore(STORE_DRAFTS);
    const payload: ResumeData = {
      ...resume,
      id: PRIMARY_DRAFT_KEY,
      updatedAt: new Date().toISOString(),
    };
    const req = store.put(payload);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to save draft to IndexedDB.'));
    tx.oncomplete = () => db.close();
  });
}

export async function loadLocalDraft(): Promise<ResumeData | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, 'readonly');
      const store = tx.objectStore(STORE_DRAFTS);
      const req = store.get(PRIMARY_DRAFT_KEY);
      req.onsuccess = () => resolve((req.result as ResumeData | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to load draft from IndexedDB.'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function deleteLocalDraft(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DRAFTS, 'readwrite');
    const store = tx.objectStore(STORE_DRAFTS);
    const req = store.delete(PRIMARY_DRAFT_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to delete draft from IndexedDB.'));
    tx.oncomplete = () => db.close();
  });
}

export function exportResumeBackupJson(resume: ResumeData): void {
  const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeTitle = (resume.personal.fullName || 'resume-draft')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  anchor.href = url;
  anchor.download = `${safeTitle || 'resume-draft'}-backup.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function parseResumeBackupJson(rawText: string): ResumeData {
  const parsed = JSON.parse(rawText) as Partial<ResumeData>;
  if (!parsed || typeof parsed !== 'object' || !parsed.personal || !parsed.selectedTemplateId) {
    throw new Error('Invalid resume backup file. Expected Folio JSON structure.');
  }

  return {
    id: PRIMARY_DRAFT_KEY,
    title: parsed.title ?? 'Imported Resume Draft',
    selectedTemplateId: parsed.selectedTemplateId,
    personal: {
      fullName: parsed.personal.fullName ?? '',
      headline: parsed.personal.headline ?? '',
      email: parsed.personal.email ?? '',
      phone: parsed.personal.phone ?? '',
      location: parsed.personal.location ?? '',
      website: parsed.personal.website ?? '',
      linkedin: parsed.personal.linkedin ?? '',
      photo: parsed.personal.photo ?? null,
    },
    summary: parsed.summary ?? '',
    education: Array.isArray(parsed.education) ? parsed.education : [],
    experience: Array.isArray(parsed.experience) ? parsed.experience : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    competencyGroups: Array.isArray(parsed.competencyGroups) ? parsed.competencyGroups : [],
    certifications: Array.isArray(parsed.certifications) ? parsed.certifications : [],
    languages: Array.isArray(parsed.languages) ? parsed.languages : [],
    additionalInfo: Array.isArray(parsed.additionalInfo) ? parsed.additionalInfo : [],
    updatedAt: new Date().toISOString(),
  };
}
