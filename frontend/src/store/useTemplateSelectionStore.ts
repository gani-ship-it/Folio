import { create } from 'zustand';
import type { TemplateId } from '@/types/template';

interface TemplateSelectionState {
  selectedTemplateId: TemplateId;
  setSelectedTemplateId: (id: TemplateId) => void;
}

export const useTemplateSelectionStore = create<TemplateSelectionState>((set) => ({
  selectedTemplateId: 'modern',
  setSelectedTemplateId: (selectedTemplateId) => set({ selectedTemplateId }),
}));
