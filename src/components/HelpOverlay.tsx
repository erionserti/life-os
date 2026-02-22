'use client';

import { useState, useEffect } from 'react';

const SHORTCUTS = [
  { key: 'N', description: 'New task' },
  { key: 'T', description: 'Start/pause timer' },
  { key: 'S', description: 'Open settings' },
  { key: '⌘K', description: 'Search' },
  { key: '?', description: 'This help overlay' },
  { key: 'Esc', description: 'Close modals' },
];

export default function HelpOverlay() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    const close = () => setOpen(false);
    document.addEventListener('toggle-help', show);
    document.addEventListener('close-modals', close);
    return () => {
      document.removeEventListener('toggle-help', show);
      document.removeEventListener('close-modals', close);
    };
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-card w-full max-w-sm rounded-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold text-text-primary">Keyboard Shortcuts</h2>
        <div className="space-y-3">
          {SHORTCUTS.map((s) => (
            <div key={s.key} className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">{s.description}</span>
              <kbd className="rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-mono text-text-muted">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
        <button
          onClick={() => setOpen(false)}
          className="mt-4 w-full rounded-lg bg-surface-hover py-1.5 text-sm text-text-secondary hover:text-text-primary"
        >
          Close
        </button>
      </div>
    </div>
  );
}
