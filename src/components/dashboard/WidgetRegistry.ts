import { lazy, type ComponentType } from 'react';
import type { WidgetMeta } from '@/types/widget';

export interface WidgetRegistration {
  id: string;
  meta: WidgetMeta;
  component: React.LazyExoticComponent<ComponentType>;
}

export const WIDGET_REGISTRY: Record<string, WidgetRegistration> = {
  clock: {
    id: 'clock',
    meta: { name: 'Clock & Greeting', icon: '🕐', defaultW: 4, defaultH: 2, minW: 2, minH: 2 },
    component: lazy(() => import('@/components/widgets/clock/ClockWidget')),
  },
  weather: {
    id: 'weather',
    meta: { name: 'Weather', icon: '🌦️', defaultW: 4, defaultH: 3, minW: 3, minH: 2 },
    component: lazy(() => import('@/components/widgets/weather/WeatherWidget')),
  },
  tasks: {
    id: 'tasks',
    meta: { name: 'Tasks', icon: '✅', defaultW: 4, defaultH: 5, minW: 3, minH: 3 },
    component: lazy(() => import('@/components/widgets/tasks/TaskWidget')),
  },
  calendar: {
    id: 'calendar',
    meta: { name: 'Calendar', icon: '📅', defaultW: 4, defaultH: 5, minW: 3, minH: 3 },
    component: lazy(() => import('@/components/widgets/calendar/CalendarWidget')),
  },
  finance: {
    id: 'finance',
    meta: { name: 'Finance', icon: '💰', defaultW: 6, defaultH: 4, minW: 4, minH: 3 },
    component: lazy(() => import('@/components/widgets/finance/FinanceWidget')),
  },
  habits: {
    id: 'habits',
    meta: { name: 'Habits', icon: '📊', defaultW: 6, defaultH: 4, minW: 4, minH: 3 },
    component: lazy(() => import('@/components/widgets/habits/HabitWidget')),
  },
  notes: {
    id: 'notes',
    meta: { name: 'Notes', icon: '📝', defaultW: 8, defaultH: 4, minW: 3, minH: 3 },
    component: lazy(() => import('@/components/widgets/notes/NotesWidget')),
  },
  bookmarks: {
    id: 'bookmarks',
    meta: { name: 'Quick Links', icon: '🔗', defaultW: 4, defaultH: 4, minW: 2, minH: 2 },
    component: lazy(() => import('@/components/widgets/bookmarks/BookmarksWidget')),
  },
  timer: {
    id: 'timer',
    meta: { name: 'Focus Timer', icon: '📈', defaultW: 4, defaultH: 4, minW: 3, minH: 3 },
    component: lazy(() => import('@/components/widgets/timer/TimerWidget')),
  },
  inspiration: {
    id: 'inspiration',
    meta: { name: 'Inspiration', icon: '💡', defaultW: 4, defaultH: 2, minW: 2, minH: 2 },
    component: lazy(() => import('@/components/widgets/inspiration/InspirationWidget')),
  },
  telegram: {
    id: 'telegram',
    meta: { name: 'Telegram', icon: '✈️', defaultW: 4, defaultH: 5, minW: 3, minH: 3 },
    component: lazy(() => import('@/components/widgets/telegram/TelegramWidget')),
  },
};
