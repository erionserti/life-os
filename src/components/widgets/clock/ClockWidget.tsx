'use client';

import { useClock } from '@/hooks/useClock';

export default function ClockWidget() {
  const { time, greeting, date, dayOfYear, weekNumber } = useClock();

  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
      <p className="text-lg text-text-secondary">{greeting}</p>
      <p className="text-5xl font-light tracking-wider text-text-primary tabular-nums">{time}</p>
      <p className="text-sm text-text-secondary">{date}</p>
      <div className="flex gap-4 text-xs text-text-muted">
        <span>Day {dayOfYear}</span>
        <span>Week {weekNumber}</span>
      </div>
    </div>
  );
}
