import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Note } from '@/types/note';
import { generateId } from '@/lib/utils';

interface NotesState {
  notes: Note[];
  activeNoteId: string | null;
  addNote: () => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  setActiveNote: (id: string) => void;
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set) => ({
      notes: [],
      activeNoteId: null,
      addNote: () => set((s) => {
        const note: Note = {
          id: generateId(),
          title: 'Untitled',
          content: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return { notes: [...s.notes, note], activeNoteId: note.id };
      }),
      updateNote: (id, updates) => set((s) => ({
        notes: s.notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n),
      })),
      deleteNote: (id) => set((s) => ({
        notes: s.notes.filter(n => n.id !== id),
        activeNoteId: s.activeNoteId === id ? (s.notes[0]?.id ?? null) : s.activeNoteId,
      })),
      setActiveNote: (id) => set({ activeNoteId: id }),
    }),
    {
      name: 'life-os-notes',
      partialize: (state) => ({ notes: state.notes, activeNoteId: state.activeNoteId }),
    }
  )
);
