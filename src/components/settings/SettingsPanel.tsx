'use client';

import { useRef } from 'react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { useTaskStore } from '@/stores/useTaskStore';
import { useCalendarStore } from '@/stores/useCalendarStore';
import { useFinanceStore } from '@/stores/useFinanceStore';
import { useHabitStore } from '@/stores/useHabitStore';
import { useNotesStore } from '@/stores/useNotesStore';
import { useBookmarkStore } from '@/stores/useBookmarkStore';
import { useInspirationStore } from '@/stores/useInspirationStore';
import { WIDGET_IDS, ACCENT_PRESETS } from '@/lib/constants';
import { WIDGET_REGISTRY } from '@/components/dashboard/WidgetRegistry';
import { downloadJSON, readFileAsText } from '@/lib/export';
import { Toggle } from '@/components/ui/Toggle';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function SettingsPanel() {
  const {
    settingsOpen, setSettingsOpen, theme, toggleTheme, accentColor, setAccentColor,
    visibleWidgets, toggleWidgetVisibility, weatherUnit, setWeatherUnit,
    pomodoroMinutes, setPomodoroMinutes, shortBreakMinutes, setShortBreakMinutes,
    longBreakMinutes, setLongBreakMinutes,
  } = useSettingsStore();
  const { resetLayouts } = useLayoutStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: useSettingsStore.getState(),
      layouts: useLayoutStore.getState().layouts,
      tasks: useTaskStore.getState().tasks,
      events: useCalendarStore.getState().events,
      finance: {
        transactions: useFinanceStore.getState().transactions,
        config: useFinanceStore.getState().config,
      },
      habits: useHabitStore.getState().habits,
      notes: useNotesStore.getState().notes,
      bookmarks: useBookmarkStore.getState().bookmarks,
      inspiration: { favorites: useInspirationStore.getState().favorites },
    };
    downloadJSON(data, 'life-os-backup.json');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      const data = JSON.parse(text);
      if (data.tasks) useTaskStore.setState({ tasks: data.tasks });
      if (data.events) useCalendarStore.setState({ events: data.events });
      if (data.finance) {
        useFinanceStore.setState({
          transactions: data.finance.transactions,
          config: data.finance.config,
        });
      }
      if (data.habits) useHabitStore.setState({ habits: data.habits });
      if (data.notes) useNotesStore.setState({ notes: data.notes });
      if (data.bookmarks) useBookmarkStore.setState({ bookmarks: data.bookmarks });
      if (data.inspiration?.favorites) {
        useInspirationStore.setState({ favorites: data.inspiration.favorites });
      }
      if (data.layouts) useLayoutStore.setState({ layouts: data.layouts });
    } catch {
      alert('Failed to import data. Invalid file format.');
    }
    // Reset the input
    if (fileRef.current) fileRef.current.value = '';
  };

  if (!settingsOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
        onClick={() => setSettingsOpen(false)}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 z-50 h-full w-80 overflow-y-auto border-l border-border bg-surface p-6 shadow-2xl animate-[slide-in_200ms_ease-out]">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">Settings</h2>
          <button
            onClick={() => setSettingsOpen(false)}
            className="rounded-lg p-1 text-text-muted hover:bg-surface-hover hover:text-text-primary"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Theme */}
          <section>
            <h3 className="mb-2 text-sm font-medium text-text-secondary">Appearance</h3>
            <Toggle checked={theme === 'dark'} onChange={toggleTheme} label="Dark mode" />
          </section>

          {/* Accent Color */}
          <section>
            <h3 className="mb-2 text-sm font-medium text-text-secondary">Accent Color</h3>
            <div className="flex flex-wrap gap-2">
              {ACCENT_PRESETS.map((color) => (
                <button
                  key={color}
                  onClick={() => setAccentColor(color)}
                  className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                    accentColor === color ? 'border-white scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </section>

          {/* Widget Visibility */}
          <section>
            <h3 className="mb-2 text-sm font-medium text-text-secondary">Widgets</h3>
            <div className="space-y-2">
              {WIDGET_IDS.map((id) => {
                const reg = WIDGET_REGISTRY[id];
                return (
                  <Toggle
                    key={id}
                    checked={visibleWidgets.includes(id)}
                    onChange={() => toggleWidgetVisibility(id)}
                    label={`${reg?.meta.icon || ''} ${reg?.meta.name || id}`}
                  />
                );
              })}
            </div>
          </section>

          {/* Weather */}
          <section>
            <h3 className="mb-2 text-sm font-medium text-text-secondary">Weather</h3>
            <div className="flex gap-2">
              {(['metric', 'imperial'] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setWeatherUnit(u)}
                  className={`rounded-md px-3 py-1 text-xs capitalize ${
                    weatherUnit === u ? 'bg-accent/20 text-accent' : 'text-text-muted hover:bg-surface-hover'
                  }`}
                >
                  {u === 'metric' ? '°C' : '°F'}
                </button>
              ))}
            </div>
          </section>

          {/* Timer Settings */}
          <section>
            <h3 className="mb-2 text-sm font-medium text-text-secondary">Pomodoro Timer</h3>
            <div className="space-y-2">
              <Input
                label="Focus (min)" type="number" value={pomodoroMinutes.toString()}
                onChange={(e) => setPomodoroMinutes(Math.max(1, parseInt(e.target.value) || 25))}
              />
              <Input
                label="Short Break (min)" type="number" value={shortBreakMinutes.toString()}
                onChange={(e) => setShortBreakMinutes(Math.max(1, parseInt(e.target.value) || 5))}
              />
              <Input
                label="Long Break (min)" type="number" value={longBreakMinutes.toString()}
                onChange={(e) => setLongBreakMinutes(Math.max(1, parseInt(e.target.value) || 15))}
              />
            </div>
          </section>

          {/* Layout */}
          <section>
            <h3 className="mb-2 text-sm font-medium text-text-secondary">Layout</h3>
            <Button variant="secondary" size="sm" onClick={resetLayouts}>Reset Layout</Button>
          </section>

          {/* Data */}
          <section>
            <h3 className="mb-2 text-sm font-medium text-text-secondary">Data</h3>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleExport}>Export JSON</Button>
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>Import JSON</Button>
              <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
