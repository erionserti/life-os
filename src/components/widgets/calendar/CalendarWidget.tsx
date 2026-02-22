'use client';

import { useState, useMemo } from 'react';
import { format, addDays, isToday, isBefore } from 'date-fns';
import { useCalendarStore } from '@/stores/useCalendarStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { COLOR_TAGS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import type { CalendarEvent } from '@/types/event';

export default function CalendarWidget() {
  const { events, addEvent, updateEvent, deleteEvent } = useCalendarStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [form, setForm] = useState({
    title: '', date: formatDate(new Date()), startTime: '09:00', endTime: '10:00',
    colorTag: COLOR_TAGS[4] as string, description: '',
  });

  const days = useMemo(() => {
    const today = new Date();
    return [0, 1, 2].map((offset) => {
      const date = addDays(today, offset);
      const dateStr = formatDate(date);
      const dayEvents = events
        .filter((e) => e.date === dateStr)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
      return { date, dateStr, events: dayEvents };
    });
  }, [events]);

  const openAdd = (dateStr?: string) => {
    setEditing(null);
    setForm({
      title: '', date: dateStr || formatDate(new Date()),
      startTime: '09:00', endTime: '10:00', colorTag: COLOR_TAGS[4], description: '',
    });
    setFormOpen(true);
  };

  const openEdit = (event: CalendarEvent) => {
    setEditing(event);
    setForm({
      title: event.title, date: event.date, startTime: event.startTime,
      endTime: event.endTime, colorTag: event.colorTag, description: event.description || '',
    });
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) return;
    if (editing) {
      updateEvent(editing.id, form);
    } else {
      addEvent(form);
    }
    setFormOpen(false);
  };

  const isCurrentEvent = (event: CalendarEvent) => {
    if (!isToday(new Date(event.date))) return false;
    const now = format(new Date(), 'HH:mm');
    return now >= event.startTime && now <= event.endTime;
  };

  const isNextEvent = (event: CalendarEvent, dayEvents: CalendarEvent[]) => {
    if (!isToday(new Date(event.date))) return false;
    const now = format(new Date(), 'HH:mm');
    const upcoming = dayEvents.filter((e) => e.startTime > now);
    return upcoming.length > 0 && upcoming[0].id === event.id;
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">Next 3 days</span>
        <button onClick={() => openAdd()} className="rounded-md px-2 py-0.5 text-xs text-accent hover:bg-accent/10">
          + Event
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-auto">
        {days.map((day) => (
          <div key={day.dateStr}>
            <div className="mb-1 flex items-center gap-2">
              <span className={`text-xs font-medium ${isToday(day.date) ? 'text-accent' : 'text-text-secondary'}`}>
                {isToday(day.date) ? 'Today' : format(day.date, 'EEE, MMM d')}
              </span>
            </div>
            {day.events.length === 0 ? (
              <p className="py-1 pl-2 text-xs text-text-muted">No events</p>
            ) : (
              <div className="space-y-1">
                {day.events.map((event) => (
                  <button
                    key={event.id}
                    onClick={() => openEdit(event)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-hover ${
                      isCurrentEvent(event) ? 'bg-accent/10 ring-1 ring-accent/30' :
                      isNextEvent(event, day.events) ? 'bg-surface-hover' : ''
                    }`}
                  >
                    <div className="h-full w-0.5 self-stretch rounded-full" style={{ backgroundColor: event.colorTag }} />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm text-text-primary">{event.title}</p>
                      <p className="text-xs text-text-muted">{event.startTime} - {event.endTime}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Event Form Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Event' : 'New Event'}>
        <div className="space-y-3">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Meeting" autoFocus />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <div className="flex gap-2">
            <Input label="Start" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            <Input label="End" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Color</label>
            <div className="flex gap-2">
              {COLOR_TAGS.map((color) => (
                <button
                  key={color}
                  onClick={() => setForm({ ...form, colorTag: color })}
                  className={`h-6 w-6 rounded-full border-2 ${form.colorTag === color ? 'border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional" />
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="flex-1">Save</Button>
            {editing && (
              <Button variant="danger" onClick={() => { deleteEvent(editing.id); setFormOpen(false); }}>Delete</Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
