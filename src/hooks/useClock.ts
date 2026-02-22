'use client';

import { useState, useEffect } from 'react';
import { getGreeting, formatReadableDate, getWeekNumber, getDayOfYearNumber } from '@/lib/utils';

interface ClockData {
  time: string;
  greeting: string;
  date: string;
  dayOfYear: number;
  weekNumber: number;
}

export function useClock(): ClockData {
  const [data, setData] = useState<ClockData>(() => compute());

  function compute(): ClockData {
    const now = new Date();
    return {
      time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      greeting: getGreeting(),
      date: formatReadableDate(now),
      dayOfYear: getDayOfYearNumber(now),
      weekNumber: getWeekNumber(now),
    };
  }

  useEffect(() => {
    const interval = setInterval(() => setData(compute()), 1000);
    return () => clearInterval(interval);
  }, []);

  return data;
}
