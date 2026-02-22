'use client';

import { useState, useMemo } from 'react';
import { subDays, startOfWeek, addDays, format } from 'date-fns';
import { useHabitStore } from '@/stores/useHabitStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { COLOR_TAGS } from '@/lib/constants';
import { formatDate, calculateStreak, calculateLongestStreak } from '@/lib/utils';

export default function HabitWidget() {
  const { habits, addHabit, deleteHabit, toggleCompletion } = useHabitStore();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ name: '', color: COLOR_TAGS[3] as string });
  const today = new Date();
  const todayStr = formatDate(today);

  const handleAdd = () => {
    if (!form.name.trim()) return;
    addHabit(form.name, form.color);
    setFormOpen(false);
    setForm({ name: '', color: COLOR_TAGS[3] });
  };

  // Heatmap: last 12 weeks
  const heatmapWeeks = useMemo(() => {
    const weeks: Date[][] = [];
    const endDate = today;
    const startDate = subDays(startOfWeek(endDate, { weekStartsOn: 1 }), 11 * 7);
    let current = startDate;
    let week: Date[] = [];
    while (current <= endDate) {
      week.push(new Date(current));
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
      current = addDays(current, 1);
    }
    if (week.length > 0) weeks.push(week);
    return weeks;
  }, []);

  // Count how many habits completed per day
  const completionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const habit of habits) {
      for (const [date, done] of Object.entries(habit.completions)) {
        if (done) counts[date] = (counts[date] || 0) + 1;
      }
    }
    return counts;
  }, [habits]);

  const getHeatColor = (dateStr: string) => {
    if (new Date(dateStr) > today) return 'bg-surface-hover/30';
    const count = completionCounts[dateStr] || 0;
    if (count === 0) return 'bg-surface-hover';
    const ratio = habits.length > 0 ? count / habits.length : 0;
    if (ratio >= 0.75) return 'bg-success';
    if (ratio >= 0.5) return 'bg-success/60';
    if (ratio > 0) return 'bg-success/30';
    return 'bg-surface-hover';
  };

  if (habits.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <p className="text-sm text-text-muted">No habits tracked yet</p>
        <Button size="sm" onClick={() => setFormOpen(true)}>Add Habit</Button>
        <Modal open={formOpen} onClose={() => setFormOpen(false)} title="New Habit">
          <div className="space-y-3">
            <Input label="Habit Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Exercise" autoFocus />
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">Color</label>
              <div className="flex gap-2">
                {COLOR_TAGS.map((c) => (
                  <button key={c} onClick={() => setForm({ ...form, color: c })} className={`h-5 w-5 rounded-full border-2 ${form.color === c ? 'border-white' : 'border-transparent'}`} style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
            <Button onClick={handleAdd} className="w-full">Add</Button>
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Today's habits */}
      <div className="space-y-1.5">
        {habits.map((habit) => {
          const done = !!habit.completions[todayStr];
          const streak = calculateStreak(habit.completions);
          return (
            <div key={habit.id} className="flex items-center gap-2">
              <button
                onClick={() => toggleCompletion(habit.id, today)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  done ? 'border-transparent' : 'border-border hover:border-accent'
                }`}
                style={done ? { backgroundColor: habit.color } : {}}
              >
                {done && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2"><path d="M2.5 6l2.5 2.5L9.5 4" /></svg>
                )}
              </button>
              <span className={`flex-1 text-sm ${done ? 'text-text-muted' : 'text-text-primary'}`}>{habit.name}</span>
              {streak > 0 && (
                <span className="text-xs text-text-muted">{streak}d</span>
              )}
              <button onClick={() => deleteHabit(habit.id)} className="rounded p-0.5 text-text-muted opacity-0 hover:text-danger group-hover:opacity-100">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 2l6 6M8 2l-6 6" /></svg>
              </button>
            </div>
          );
        })}
      </div>

      {/* Heatmap */}
      <div className="mt-auto">
        <div className="flex gap-[3px]">
          {heatmapWeeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day) => {
                const ds = formatDate(day);
                return (
                  <div
                    key={ds}
                    className={`h-2.5 w-2.5 rounded-sm ${getHeatColor(ds)}`}
                    title={`${format(day, 'MMM d')}: ${completionCounts[ds] || 0}/${habits.length}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Add button */}
      <button onClick={() => setFormOpen(true)} className="text-xs text-accent hover:text-accent-hover">+ Add Habit</button>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="New Habit">
        <div className="space-y-3">
          <Input label="Habit Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Exercise" autoFocus />
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Color</label>
            <div className="flex gap-2">
              {COLOR_TAGS.map((c) => (
                <button key={c} onClick={() => setForm({ ...form, color: c })} className={`h-5 w-5 rounded-full border-2 ${form.color === c ? 'border-white' : 'border-transparent'}`} style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <Button onClick={handleAdd} className="w-full">Add</Button>
        </div>
      </Modal>
    </div>
  );
}
