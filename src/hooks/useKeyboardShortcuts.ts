'use client';

import { useEffect } from 'react';
import { useSettingsStore } from '@/stores/useSettingsStore';

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if (isTyping) return;

      // Cmd/Ctrl+K for search is handled by GlobalSearch
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent('toggle-search'));
        return;
      }

      switch (e.key) {
        case 'n':
        case 'N':
          e.preventDefault();
          document.dispatchEvent(new CustomEvent('new-task'));
          break;
        case 't':
        case 'T':
          e.preventDefault();
          document.dispatchEvent(new CustomEvent('toggle-timer'));
          break;
        case 's':
        case 'S':
          e.preventDefault();
          useSettingsStore.getState().setSettingsOpen(true);
          break;
        case '?':
          e.preventDefault();
          document.dispatchEvent(new CustomEvent('toggle-help'));
          break;
        case 'Escape':
          useSettingsStore.getState().setSettingsOpen(false);
          document.dispatchEvent(new CustomEvent('close-modals'));
          break;
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);
}
