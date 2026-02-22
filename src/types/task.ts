export interface Task {
  id: string;
  title: string;
  description?: string;
  category: 'today' | 'this-week' | 'backlog';
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  order: number;
  createdAt: string;
  completedAt?: string;
}
