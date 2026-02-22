'use client';

import { useState, useEffect, useRef } from 'react';
import { useTaskStore } from '@/stores/useTaskStore';
import { useNotesStore } from '@/stores/useNotesStore';
import { useBookmarkStore } from '@/stores/useBookmarkStore';
import { useCalendarStore } from '@/stores/useCalendarStore';
import { searchAll, type SearchResult } from '@/lib/search';

const TYPE_ICONS: Record<string, string> = {
  task: '✅',
  note: '📝',
  bookmark: '🔗',
  event: '📅',
};

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const tasks = useTaskStore((s) => s.tasks);
  const notes = useNotesStore((s) => s.notes);
  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const events = useCalendarStore((s) => s.events);

  // Listen for toggle events
  useEffect(() => {
    const toggle = () => setOpen((o) => !o);
    const close = () => setOpen(false);
    document.addEventListener('toggle-search', toggle);
    document.addEventListener('close-modals', close);
    return () => {
      document.removeEventListener('toggle-search', toggle);
      document.removeEventListener('close-modals', close);
    };
  }, []);

  // Focus input when opening
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [open]);

  // Search on query change
  useEffect(() => {
    const r = searchAll(query, {
      tasks: tasks.map((t) => ({ id: t.id, title: t.title, description: t.description })),
      notes: notes.map((n) => ({ id: n.id, title: n.title, content: n.content })),
      bookmarks: bookmarks.map((b) => ({ id: b.id, name: b.name, url: b.url })),
      events: events.map((e) => ({ id: e.id, title: e.title, date: e.date })),
    });
    setResults(r);
    setSelectedIndex(0);
  }, [query, tasks, notes, bookmarks, events]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const handleSelect = (result: SearchResult) => {
    setOpen(false);
    // Scroll widget into view or open it
    if (result.type === 'bookmark') {
      const bookmark = bookmarks.find((b) => b.id === result.id);
      if (bookmark) window.open(bookmark.url, '_blank');
    }
    // For other types, the widget will be visible in the grid
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-black/50 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-card w-full max-w-lg rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-text-muted">
            <circle cx="7" cy="7" r="5" /><path d="M11 11l3.5 3.5" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
            placeholder="Search tasks, notes, bookmarks, events..."
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-text-muted">Esc</kbd>
        </div>

        {/* Results */}
        {query && (
          <div className="max-h-72 overflow-auto p-2">
            {results.length === 0 ? (
              <p className="py-4 text-center text-sm text-text-muted">No results</p>
            ) : (
              results.map((result, i) => (
                <button
                  key={`${result.type}-${result.id}`}
                  onClick={() => handleSelect(result)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${
                    i === selectedIndex ? 'bg-accent/10' : 'hover:bg-surface-hover'
                  }`}
                >
                  <span>{TYPE_ICONS[result.type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm text-text-primary">{result.title}</p>
                    {result.subtitle && (
                      <p className="truncate text-xs text-text-muted">{result.subtitle}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded bg-surface-hover px-1.5 py-0.5 text-[10px] text-text-muted capitalize">
                    {result.type}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
