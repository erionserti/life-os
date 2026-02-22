import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WIDGET_IDS } from '@/lib/constants';

interface SettingsState {
  theme: 'dark' | 'light';
  accentColor: string;
  visibleWidgets: string[];
  weatherUnit: 'metric' | 'imperial';
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  settingsOpen: boolean;
  toggleTheme: () => void;
  setAccentColor: (color: string) => void;
  toggleWidgetVisibility: (id: string) => void;
  reorderWidgets: (ids: string[]) => void;
  setWeatherUnit: (unit: 'metric' | 'imperial') => void;
  setPomodoroMinutes: (min: number) => void;
  setShortBreakMinutes: (min: number) => void;
  setLongBreakMinutes: (min: number) => void;
  setSettingsOpen: (open: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      accentColor: '#6366f1',
      visibleWidgets: [...WIDGET_IDS],
      weatherUnit: 'metric',
      pomodoroMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      settingsOpen: false,
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setAccentColor: (color) => set({ accentColor: color }),
      toggleWidgetVisibility: (id) => set((s) => ({
        visibleWidgets: s.visibleWidgets.includes(id)
          ? s.visibleWidgets.filter(w => w !== id)
          : [...s.visibleWidgets, id],
      })),
      reorderWidgets: (ids) => set({ visibleWidgets: ids }),
      setWeatherUnit: (unit) => set({ weatherUnit: unit }),
      setPomodoroMinutes: (min) => set({ pomodoroMinutes: min }),
      setShortBreakMinutes: (min) => set({ shortBreakMinutes: min }),
      setLongBreakMinutes: (min) => set({ longBreakMinutes: min }),
      setSettingsOpen: (open) => set({ settingsOpen: open }),
    }),
    {
      name: 'life-os-settings',
      partialize: (state) => ({
        theme: state.theme,
        accentColor: state.accentColor,
        visibleWidgets: state.visibleWidgets,
        weatherUnit: state.weatherUnit,
        pomodoroMinutes: state.pomodoroMinutes,
        shortBreakMinutes: state.shortBreakMinutes,
        longBreakMinutes: state.longBreakMinutes,
      }),
    }
  )
);
