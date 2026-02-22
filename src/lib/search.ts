export interface SearchResult {
  type: 'task' | 'note' | 'bookmark' | 'event';
  id: string;
  title: string;
  subtitle?: string;
}

export function searchAll(query: string, sources: {
  tasks: Array<{ id: string; title: string; description?: string }>;
  notes: Array<{ id: string; title: string; content: string }>;
  bookmarks: Array<{ id: string; name: string; url: string }>;
  events: Array<{ id: string; title: string; date: string }>;
}): SearchResult[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  const results: SearchResult[] = [];

  for (const task of sources.tasks) {
    if (task.title.toLowerCase().includes(q) || task.description?.toLowerCase().includes(q)) {
      results.push({ type: 'task', id: task.id, title: task.title, subtitle: task.description });
    }
  }
  for (const note of sources.notes) {
    if (note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q)) {
      results.push({ type: 'note', id: note.id, title: note.title, subtitle: note.content.slice(0, 80) });
    }
  }
  for (const bookmark of sources.bookmarks) {
    if (bookmark.name.toLowerCase().includes(q) || bookmark.url.toLowerCase().includes(q)) {
      results.push({ type: 'bookmark', id: bookmark.id, title: bookmark.name, subtitle: bookmark.url });
    }
  }
  for (const event of sources.events) {
    if (event.title.toLowerCase().includes(q)) {
      results.push({ type: 'event', id: event.id, title: event.title, subtitle: event.date });
    }
  }

  return results.slice(0, 20);
}
