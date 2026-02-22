import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bookmark } from '@/types/bookmark';
import { generateId } from '@/lib/utils';

interface BookmarkState {
  bookmarks: Bookmark[];
  addBookmark: (bookmark: Omit<Bookmark, 'id' | 'faviconUrl'>) => void;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => void;
  deleteBookmark: (id: string) => void;
}

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return '';
  }
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set) => ({
      bookmarks: [],
      addBookmark: (bookmark) => set((s) => ({
        bookmarks: [...s.bookmarks, {
          ...bookmark,
          id: generateId(),
          faviconUrl: getFaviconUrl(bookmark.url),
        }],
      })),
      updateBookmark: (id, updates) => set((s) => ({
        bookmarks: s.bookmarks.map(b =>
          b.id === id
            ? { ...b, ...updates, faviconUrl: updates.url ? getFaviconUrl(updates.url) : b.faviconUrl }
            : b
        ),
      })),
      deleteBookmark: (id) => set((s) => ({ bookmarks: s.bookmarks.filter(b => b.id !== id) })),
    }),
    { name: 'life-os-bookmarks' }
  )
);
