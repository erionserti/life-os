import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Quote {
  text: string;
  author: string;
}

interface InspirationState {
  currentQuote: Quote | null;
  favorites: Quote[];
  setCurrentQuote: (quote: Quote) => void;
  addFavorite: (quote: Quote) => void;
  removeFavorite: (text: string) => void;
  isFavorite: (text: string) => boolean;
}

export const useInspirationStore = create<InspirationState>()(
  persist(
    (set, get) => ({
      currentQuote: null,
      favorites: [],
      setCurrentQuote: (quote) => set({ currentQuote: quote }),
      addFavorite: (quote) => set((s) => ({ favorites: [...s.favorites, quote] })),
      removeFavorite: (text) => set((s) => ({ favorites: s.favorites.filter(f => f.text !== text) })),
      isFavorite: (text) => get().favorites.some(f => f.text === text),
    }),
    {
      name: 'life-os-inspiration',
      partialize: (state) => ({ favorites: state.favorites }),
    }
  )
);
