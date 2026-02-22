'use client';

import { useState, useCallback } from 'react';
import { useNotesStore } from '@/stores/useNotesStore';
import { useDebounce } from '@/hooks/useDebounce';
import { Button } from '@/components/ui/Button';

export default function NotesWidget() {
  const { notes, activeNoteId, addNote, updateNote, deleteNote, setActiveNote } = useNotesStore();
  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];
  const [localContent, setLocalContent] = useState(activeNote?.content ?? '');
  const [isPreview, setIsPreview] = useState(false);

  // Sync localContent when switching notes
  const handleSetActive = useCallback((id: string) => {
    setActiveNote(id);
    const note = notes.find((n) => n.id === id);
    if (note) setLocalContent(note.content);
  }, [notes, setActiveNote]);

  // Auto-save debounced
  useDebounce(() => {
    if (activeNote && localContent !== activeNote.content) {
      updateNote(activeNote.id, { content: localContent });
    }
  }, 500, [localContent]);

  const insertFormatting = (prefix: string, suffix: string = prefix) => {
    const textarea = document.querySelector('#notes-textarea') as HTMLTextAreaElement;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = localContent;
    const selected = text.slice(start, end);
    const newText = text.slice(0, start) + prefix + selected + suffix + text.slice(end);
    setLocalContent(newText);
  };

  if (notes.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-text-muted">No notes yet</p>
        <Button size="sm" onClick={addNote}>Create Note</Button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-2">
      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto">
        {notes.map((note) => (
          <button
            key={note.id}
            onClick={() => handleSetActive(note.id)}
            className={`shrink-0 rounded-md px-2 py-1 text-xs transition-colors ${
              activeNote?.id === note.id
                ? 'bg-accent/20 text-accent'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {note.title || 'Untitled'}
          </button>
        ))}
        <button onClick={addNote} className="shrink-0 rounded-md px-2 py-1 text-xs text-text-muted hover:text-text-primary">
          +
        </button>
      </div>

      {activeNote && (
        <>
          {/* Title */}
          <input
            value={activeNote.title}
            onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
            className="border-none bg-transparent text-sm font-medium text-text-primary outline-none placeholder:text-text-muted"
            placeholder="Note title"
          />

          {/* Toolbar */}
          <div className="flex items-center gap-1 border-b border-border-subtle pb-1">
            <button onClick={() => insertFormatting('**')} className="rounded px-1.5 py-0.5 text-xs text-text-muted hover:bg-surface-hover" title="Bold"><strong>B</strong></button>
            <button onClick={() => insertFormatting('*')} className="rounded px-1.5 py-0.5 text-xs text-text-muted hover:bg-surface-hover" title="Italic"><em>I</em></button>
            <button onClick={() => insertFormatting('## ', '')} className="rounded px-1.5 py-0.5 text-xs text-text-muted hover:bg-surface-hover" title="Heading">H</button>
            <button onClick={() => insertFormatting('- ', '')} className="rounded px-1.5 py-0.5 text-xs text-text-muted hover:bg-surface-hover" title="List">•</button>
            <button onClick={() => insertFormatting('`')} className="rounded px-1.5 py-0.5 text-xs font-mono text-text-muted hover:bg-surface-hover" title="Code">&lt;/&gt;</button>
            <div className="flex-1" />
            <button
              onClick={() => setIsPreview(!isPreview)}
              className={`rounded px-2 py-0.5 text-xs ${isPreview ? 'bg-accent/20 text-accent' : 'text-text-muted hover:bg-surface-hover'}`}
            >
              {isPreview ? 'Edit' : 'Preview'}
            </button>
            <button
              onClick={() => { if (confirm('Delete this note?')) deleteNote(activeNote.id); }}
              className="rounded px-1.5 py-0.5 text-xs text-danger/70 hover:bg-danger/10 hover:text-danger"
            >
              Delete
            </button>
          </div>

          {/* Content */}
          {isPreview ? (
            <div className="prose prose-sm prose-invert flex-1 overflow-auto text-text-secondary">
              <pre className="whitespace-pre-wrap text-sm">{localContent || 'Nothing to preview'}</pre>
            </div>
          ) : (
            <textarea
              id="notes-textarea"
              value={localContent}
              onChange={(e) => setLocalContent(e.target.value)}
              className="flex-1 resize-none bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
              placeholder="Start writing..."
            />
          )}
        </>
      )}
    </div>
  );
}
