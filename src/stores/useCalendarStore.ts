import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CalendarEvent } from '@/types/event';
import { generateId } from '@/lib/utils';

interface CalendarState {
  events: CalendarEvent[];
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
}

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      events: [],
      addEvent: (event) => set((s) => ({
        events: [...s.events, { ...event, id: generateId() }],
      })),
      updateEvent: (id, updates) => set((s) => ({
        events: s.events.map(e => e.id === id ? { ...e, ...updates } : e),
      })),
      deleteEvent: (id) => set((s) => ({ events: s.events.filter(e => e.id !== id) })),
    }),
    { name: 'life-os-calendar' }
  )
);
