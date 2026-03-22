import type { ResponsiveLayouts } from 'react-grid-layout';

export const WIDGET_IDS = [
  'clock', 'weather', 'tasks', 'calendar', 'finance',
  'habits', 'notes', 'bookmarks', 'timer', 'inspiration', 'telegram',
] as const;

export type WidgetId = (typeof WIDGET_IDS)[number];

export const EXPENSE_CATEGORIES = ['Food', 'Housing', 'Transport', 'Entertainment', 'Other'] as const;

export const COLOR_TAGS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'] as const;

export const ACCENT_PRESETS = ['#6366f1', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'] as const;

export const DEFAULT_LAYOUTS: ResponsiveLayouts = {
  lg: [
    { i: 'clock', x: 0, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'weather', x: 4, y: 0, w: 4, h: 3, minW: 3, minH: 2 },
    { i: 'inspiration', x: 8, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'tasks', x: 0, y: 2, w: 4, h: 5, minW: 3, minH: 3 },
    { i: 'timer', x: 4, y: 3, w: 4, h: 4, minW: 3, minH: 3 },
    { i: 'calendar', x: 8, y: 2, w: 4, h: 5, minW: 3, minH: 3 },
    { i: 'habits', x: 0, y: 7, w: 6, h: 4, minW: 4, minH: 3 },
    { i: 'finance', x: 6, y: 7, w: 6, h: 4, minW: 4, minH: 3 },
    { i: 'notes', x: 0, y: 11, w: 8, h: 4, minW: 3, minH: 3 },
    { i: 'bookmarks', x: 8, y: 11, w: 4, h: 4, minW: 2, minH: 2 },
    { i: 'telegram', x: 0, y: 15, w: 4, h: 5, minW: 3, minH: 3 },
  ],
  md: [
    { i: 'clock', x: 0, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'weather', x: 4, y: 0, w: 4, h: 3, minW: 3, minH: 2 },
    { i: 'inspiration', x: 0, y: 2, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'tasks', x: 0, y: 4, w: 4, h: 5, minW: 3, minH: 3 },
    { i: 'timer', x: 4, y: 3, w: 4, h: 4, minW: 3, minH: 3 },
    { i: 'calendar', x: 0, y: 9, w: 4, h: 4, minW: 3, minH: 3 },
    { i: 'habits', x: 4, y: 7, w: 4, h: 4, minW: 4, minH: 3 },
    { i: 'finance', x: 0, y: 13, w: 8, h: 4, minW: 4, minH: 3 },
    { i: 'notes', x: 0, y: 17, w: 8, h: 4, minW: 3, minH: 3 },
    { i: 'bookmarks', x: 0, y: 21, w: 8, h: 3, minW: 2, minH: 2 },
    { i: 'telegram', x: 0, y: 24, w: 4, h: 5, minW: 3, minH: 3 },
  ],
  sm: [
    { i: 'clock', x: 0, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'weather', x: 0, y: 2, w: 4, h: 3, minW: 3, minH: 2 },
    { i: 'tasks', x: 0, y: 5, w: 4, h: 5, minW: 3, minH: 3 },
    { i: 'timer', x: 0, y: 10, w: 4, h: 4, minW: 3, minH: 3 },
    { i: 'calendar', x: 0, y: 14, w: 4, h: 4, minW: 3, minH: 3 },
    { i: 'habits', x: 0, y: 18, w: 4, h: 4, minW: 4, minH: 3 },
    { i: 'finance', x: 0, y: 22, w: 4, h: 4, minW: 4, minH: 3 },
    { i: 'notes', x: 0, y: 26, w: 4, h: 4, minW: 3, minH: 3 },
    { i: 'bookmarks', x: 0, y: 30, w: 4, h: 3, minW: 2, minH: 2 },
    { i: 'inspiration', x: 0, y: 33, w: 4, h: 2, minW: 2, minH: 2 },
    { i: 'telegram', x: 0, y: 35, w: 4, h: 5, minW: 3, minH: 3 },
  ],
};
