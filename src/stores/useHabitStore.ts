import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Habit } from '@/types/habit';
import { generateId, formatDate } from '@/lib/utils';

interface HabitState {
  habits: Habit[];
  addHabit: (name: string, color: string) => void;
  deleteHabit: (id: string) => void;
  toggleCompletion: (id: string, date: Date) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set) => ({
      habits: [],
      addHabit: (name, color) => set((s) => ({
        habits: [...s.habits, { id: generateId(), name, color, createdAt: new Date().toISOString(), completions: {} }],
      })),
      deleteHabit: (id) => set((s) => ({ habits: s.habits.filter(h => h.id !== id) })),
      toggleCompletion: (id, date) => set((s) => ({
        habits: s.habits.map(h => {
          if (h.id !== id) return h;
          const key = formatDate(date);
          const completions = { ...h.completions };
          if (completions[key]) {
            delete completions[key];
          } else {
            completions[key] = true;
          }
          return { ...h, completions };
        }),
      })),
      updateHabit: (id, updates) => set((s) => ({
        habits: s.habits.map(h => h.id === id ? { ...h, ...updates } : h),
      })),
    }),
    { name: 'life-os-habits' }
  )
);
