import { format, getWeek, getDayOfYear, subDays, startOfMonth, eachDayOfInterval, endOfMonth } from 'date-fns';

export function generateId(): string {
  return crypto.randomUUID();
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function formatReadableDate(date: Date): string {
  return format(date, 'EEEE, MMMM d, yyyy');
}

export function getWeekNumber(date: Date): number {
  return getWeek(date);
}

export function getDayOfYearNumber(date: Date): number {
  return getDayOfYear(date);
}

export function calculateStreak(completions: Record<string, boolean>): number {
  let streak = 0;
  let date = new Date();
  // Check if today is completed, if not start from yesterday
  if (!completions[formatDate(date)]) {
    date = subDays(date, 1);
  }
  while (completions[formatDate(date)]) {
    streak++;
    date = subDays(date, 1);
  }
  return streak;
}

export function calculateLongestStreak(completions: Record<string, boolean>): number {
  const dates = Object.keys(completions).filter(d => completions[d]).sort();
  if (dates.length === 0) return 0;

  let longest = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1]);
    const curr = new Date(dates[i]);
    const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

export function getMonthDays(year: number, month: number): Date[] {
  const start = startOfMonth(new Date(year, month));
  const end = endOfMonth(start);
  return eachDayOfInterval({ start, end });
}

export function getWeatherEmoji(icon: string): string {
  const map: Record<string, string> = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️',
  };
  return map[icon] || '🌤️';
}
