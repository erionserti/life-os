'use client';

import { useState } from 'react';
import { useBookmarkStore } from '@/stores/useBookmarkStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import type { Bookmark } from '@/types/bookmark';

export default function BookmarksWidget() {
  const { bookmarks, addBookmark, updateBookmark, deleteBookmark } = useBookmarkStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Bookmark | null>(null);
  const [form, setForm] = useState({ name: '', url: '', category: 'General' });
  const [filter, setFilter] = useState('All');

  const categories = ['All', ...new Set(bookmarks.map((b) => b.category))];
  const filtered = filter === 'All' ? bookmarks : bookmarks.filter((b) => b.category === filter);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', url: '', category: 'General' });
    setFormOpen(true);
  };

  const openEdit = (b: Bookmark) => {
    setEditing(b);
    setForm({ name: b.name, url: b.url, category: b.category });
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.url) return;
    const url = form.url.startsWith('http') ? form.url : `https://${form.url}`;
    if (editing) {
      updateBookmark(editing.id, { ...form, url });
    } else {
      addBookmark({ ...form, url });
    }
    setFormOpen(false);
  };

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Category filter + add button */}
      <div className="flex items-center gap-2 overflow-x-auto">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`shrink-0 rounded-md px-2 py-0.5 text-xs transition-colors ${
              filter === c ? 'bg-accent/20 text-accent' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {c}
          </button>
        ))}
        <button onClick={openAdd} className="ml-auto shrink-0 rounded-md px-2 py-0.5 text-xs text-accent hover:bg-accent/10">
          + Add
        </button>
      </div>

      {/* Bookmark grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-sm text-text-muted">No bookmarks yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {filtered.map((b) => (
            <a
              key={b.id}
              href={b.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2 rounded-lg border border-border-subtle p-2 transition-colors hover:bg-surface-hover"
              onContextMenu={(e) => { e.preventDefault(); openEdit(b); }}
            >
              {b.faviconUrl && (
                <img src={b.faviconUrl} alt="" width={16} height={16} className="shrink-0 rounded" />
              )}
              <span className="truncate text-xs text-text-secondary group-hover:text-text-primary">{b.name}</span>
            </a>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Bookmark' : 'Add Bookmark'}>
        <div className="space-y-3">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="GitHub" />
          <Input label="URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://github.com" />
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="General" />
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} className="flex-1">Save</Button>
            {editing && (
              <Button variant="danger" onClick={() => { deleteBookmark(editing.id); setFormOpen(false); }}>
                Delete
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
