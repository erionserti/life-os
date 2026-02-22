'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useTaskStore } from '@/stores/useTaskStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import type { Task } from '@/types/task';

type Category = 'today' | 'this-week' | 'backlog';

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'this-week', label: 'This Week' },
  { id: 'backlog', label: 'Backlog' },
];

export default function TaskWidget() {
  const { tasks, addTask, updateTask, deleteTask, toggleTask, reorderTasks } = useTaskStore();
  const [activeCategory, setActiveCategory] = useState<Category>('today');
  const [showDone, setShowDone] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' as Task['priority'] });
  const dragItemRef = useRef<string | null>(null);
  const dragOverRef = useRef<string | null>(null);

  // Listen for keyboard shortcut
  useEffect(() => {
    const handler = () => openAdd();
    document.addEventListener('new-task', handler);
    return () => document.removeEventListener('new-task', handler);
  }, [activeCategory]);

  const activeTasks = tasks
    .filter((t) => t.category === activeCategory && !t.completed)
    .sort((a, b) => a.order - b.order);

  const completedTasks = tasks.filter((t) => t.category === activeCategory && t.completed);

  const openAdd = () => {
    setEditing(null);
    setForm({ title: '', description: '', priority: 'medium' });
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setForm({ title: task.title, description: task.description || '', priority: task.priority });
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) return;
    if (editing) {
      updateTask(editing.id, form);
    } else {
      addTask({ ...form, category: activeCategory, completed: false });
    }
    setFormOpen(false);
  };

  const handleDragStart = (id: string) => { dragItemRef.current = id; };
  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    dragOverRef.current = id;
  };
  const handleDrop = useCallback(() => {
    if (!dragItemRef.current || !dragOverRef.current || dragItemRef.current === dragOverRef.current) return;
    const currentOrder = activeTasks.map((t) => t.id);
    const fromIdx = currentOrder.indexOf(dragItemRef.current);
    const toIdx = currentOrder.indexOf(dragOverRef.current);
    if (fromIdx < 0 || toIdx < 0) return;
    currentOrder.splice(fromIdx, 1);
    currentOrder.splice(toIdx, 0, dragItemRef.current);
    reorderTasks(activeCategory, currentOrder);
    dragItemRef.current = null;
    dragOverRef.current = null;
  }, [activeTasks, activeCategory, reorderTasks]);

  const priorityColor = (p: Task['priority']) => {
    if (p === 'high') return 'bg-danger/20 text-danger';
    if (p === 'medium') return 'bg-warning/20 text-warning';
    return 'bg-surface-hover text-text-muted';
  };

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Category tabs */}
      <div className="flex items-center gap-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={`rounded-md px-2 py-1 text-xs transition-colors ${
              activeCategory === c.id ? 'bg-accent/20 text-accent' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {c.label}
          </button>
        ))}
        <button onClick={openAdd} className="ml-auto rounded-md px-2 py-1 text-xs text-accent hover:bg-accent/10">
          + Add
        </button>
      </div>

      {/* Active tasks */}
      <div className="flex-1 space-y-1 overflow-auto">
        {activeTasks.length === 0 && (
          <p className="py-4 text-center text-xs text-text-muted">No tasks. Press N to add one.</p>
        )}
        {activeTasks.map((task) => (
          <div
            key={task.id}
            draggable
            onDragStart={() => handleDragStart(task.id)}
            onDragOver={(e) => handleDragOver(e, task.id)}
            onDrop={handleDrop}
            className="group flex cursor-grab items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-border-subtle hover:bg-surface-hover active:cursor-grabbing"
          >
            <button
              onClick={() => toggleTask(task.id)}
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border text-transparent hover:border-accent hover:text-accent"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 5l2.5 2.5L8 3" /></svg>
            </button>
            <span
              className="flex-1 cursor-pointer truncate text-sm text-text-primary"
              onClick={() => openEdit(task)}
            >
              {task.title}
            </span>
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${priorityColor(task.priority)}`}>
              {task.priority}
            </span>
            <button
              onClick={() => deleteTask(task.id)}
              className="hidden rounded p-0.5 text-text-muted hover:text-danger group-hover:block"
              aria-label="Delete task"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3l6 6M9 3l-6 6" /></svg>
            </button>
          </div>
        ))}
      </div>

      {/* Completed section */}
      {completedTasks.length > 0 && (
        <div>
          <button
            onClick={() => setShowDone(!showDone)}
            className="flex w-full items-center gap-1 py-1 text-xs text-text-muted hover:text-text-secondary"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"
              className={`transition-transform ${showDone ? 'rotate-90' : ''}`}
            ><path d="M4 2l4 4-4 4" /></svg>
            Done ({completedTasks.length})
          </button>
          {showDone && (
            <div className="space-y-1 pl-2">
              {completedTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-2 py-0.5">
                  <button onClick={() => toggleTask(task.id)} className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 5l2.5 2.5L8 3" /></svg>
                  </button>
                  <span className="truncate text-sm text-text-muted line-through">{task.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Task' : 'New Task'}>
        <div className="space-y-3">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title" autoFocus />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional description" />
          <div className="flex gap-2">
            {(['low', 'medium', 'high'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setForm({ ...form, priority: p })}
                className={`rounded-md px-3 py-1 text-xs capitalize ${
                  form.priority === p ? priorityColor(p) : 'text-text-muted hover:bg-surface-hover'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="flex-1">Save</Button>
            {editing && (
              <Button variant="danger" onClick={() => { deleteTask(editing.id); setFormOpen(false); }}>Delete</Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
