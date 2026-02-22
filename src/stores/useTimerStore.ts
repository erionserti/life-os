import { create } from 'zustand';

type TimerMode = 'work' | 'short-break' | 'long-break';

interface TimerState {
  mode: TimerMode;
  isRunning: boolean;
  timeRemaining: number; // seconds
  sessionCount: number;
  selectedSound: string | null;
  startedAt: number | null;
  totalDuration: number; // seconds
  setMode: (mode: TimerMode) => void;
  start: (duration: number) => void;
  pause: () => void;
  reset: (duration: number) => void;
  tick: () => void;
  incrementSession: () => void;
  setSelectedSound: (sound: string | null) => void;
}

export const useTimerStore = create<TimerState>((set) => ({
  mode: 'work',
  isRunning: false,
  timeRemaining: 25 * 60,
  sessionCount: 0,
  selectedSound: null,
  startedAt: null,
  totalDuration: 25 * 60,
  setMode: (mode) => set({ mode }),
  start: (duration) => set({ isRunning: true, startedAt: Date.now(), totalDuration: duration, timeRemaining: duration }),
  pause: () => set({ isRunning: false, startedAt: null }),
  reset: (duration) => set({ isRunning: false, timeRemaining: duration, startedAt: null, totalDuration: duration }),
  tick: () => set((s) => {
    if (!s.startedAt) return s;
    const elapsed = Math.floor((Date.now() - s.startedAt) / 1000);
    const remaining = Math.max(0, s.totalDuration - elapsed);
    return { timeRemaining: remaining };
  }),
  incrementSession: () => set((s) => ({ sessionCount: s.sessionCount + 1 })),
  setSelectedSound: (sound) => set({ selectedSound: sound }),
}));
