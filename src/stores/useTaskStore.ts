import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task } from '@/types/task';
import { generateId } from '@/lib/utils';

interface TaskState {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  reorderTasks: (category: string, orderedIds: string[]) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (task) => set((s) => ({
        tasks: [...s.tasks, {
          ...task,
          id: generateId(),
          createdAt: new Date().toISOString(),
          order: s.tasks.filter(t => t.category === task.category).length,
        }],
      })),
      updateTask: (id, updates) => set((s) => ({
        tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t),
      })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter(t => t.id !== id) })),
      toggleTask: (id) => set((s) => ({
        tasks: s.tasks.map(t =>
          t.id === id
            ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : undefined }
            : t
        ),
      })),
      reorderTasks: (category, orderedIds) => set((s) => ({
        tasks: s.tasks.map(t => {
          if (t.category !== category) return t;
          const idx = orderedIds.indexOf(t.id);
          return idx >= 0 ? { ...t, order: idx } : t;
        }),
      })),
    }),
    { name: 'life-os-tasks' }
  )
);
