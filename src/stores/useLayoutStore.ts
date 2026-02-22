import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ResponsiveLayouts } from 'react-grid-layout';
import { DEFAULT_LAYOUTS } from '@/lib/constants';

interface LayoutState {
  layouts: ResponsiveLayouts;
  updateLayouts: (layouts: ResponsiveLayouts) => void;
  resetLayouts: () => void;
}

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      layouts: DEFAULT_LAYOUTS,
      updateLayouts: (layouts) => set({ layouts }),
      resetLayouts: () => set({ layouts: DEFAULT_LAYOUTS }),
    }),
    { name: 'life-os-layouts' }
  )
);
