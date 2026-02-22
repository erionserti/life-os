'use client';

import { useEffect, useCallback } from 'react';
import { useTimerStore } from '@/stores/useTimerStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { playSound, stopAll, AMBIENT_SOUNDS } from '@/lib/sounds';

export default function TimerWidget() {
  const {
    mode, isRunning, timeRemaining, sessionCount, selectedSound,
    totalDuration, start, pause, reset, tick, setMode, incrementSession, setSelectedSound,
  } = useTimerStore();
  const { pomodoroMinutes, shortBreakMinutes, longBreakMinutes } = useSettingsStore();

  const getDuration = useCallback((m: typeof mode) => {
    switch (m) {
      case 'work': return pomodoroMinutes * 60;
      case 'short-break': return shortBreakMinutes * 60;
      case 'long-break': return longBreakMinutes * 60;
    }
  }, [pomodoroMinutes, shortBreakMinutes, longBreakMinutes]);

  // Tick every second when running
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  // Handle timer completion
  useEffect(() => {
    if (timeRemaining > 0 || !isRunning) return;
    pause();
    stopAll();

    // Notify
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(mode === 'work' ? 'Break time!' : 'Back to work!');
    }

    if (mode === 'work') {
      incrementSession();
      const nextMode = sessionCount > 0 && sessionCount % 4 === 3 ? 'long-break' : 'short-break';
      setMode(nextMode);
      reset(getDuration(nextMode));
    } else {
      setMode('work');
      reset(getDuration('work'));
    }
  }, [timeRemaining, isRunning]);

  // Listen for keyboard shortcut
  useEffect(() => {
    const handler = () => {
      if (isRunning) {
        pause();
        stopAll();
      } else {
        start(timeRemaining || getDuration(mode));
        if (selectedSound) playSound(selectedSound);
      }
    };
    document.addEventListener('toggle-timer', handler);
    return () => document.removeEventListener('toggle-timer', handler);
  }, [isRunning, timeRemaining, mode, selectedSound, getDuration]);

  // Request notification permission
  useEffect(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const handleToggle = () => {
    if (isRunning) {
      pause();
      stopAll();
    } else {
      const dur = timeRemaining > 0 ? timeRemaining : getDuration(mode);
      start(dur);
      if (selectedSound) playSound(selectedSound);
    }
  };

  const handleReset = () => {
    pause();
    stopAll();
    reset(getDuration(mode));
  };

  const handleModeChange = (newMode: typeof mode) => {
    pause();
    stopAll();
    setMode(newMode);
    reset(getDuration(newMode));
  };

  const handleSoundChange = (id: string) => {
    if (selectedSound === id) {
      setSelectedSound(null);
      stopAll();
    } else {
      setSelectedSound(id);
      if (isRunning) playSound(id);
    }
  };

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const progress = totalDuration > 0 ? timeRemaining / totalDuration : 1;

  // SVG circle
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  const modeColors = {
    'work': 'text-accent',
    'short-break': 'text-success',
    'long-break': 'text-warning',
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      {/* Mode tabs */}
      <div className="flex gap-1">
        {([['work', 'Focus'], ['short-break', 'Short'], ['long-break', 'Long']] as const).map(([m, label]) => (
          <button
            key={m}
            onClick={() => handleModeChange(m)}
            className={`rounded-md px-2 py-0.5 text-xs ${mode === m ? 'bg-accent/20 text-accent' : 'text-text-muted hover:text-text-secondary'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Circular progress */}
      <div className="relative">
        <svg width="150" height="150" className="-rotate-90">
          <circle cx="75" cy="75" r={radius} fill="none" stroke="var(--color-border)" strokeWidth="4" />
          <circle
            cx="75" cy="75" r={radius} fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`transition-all duration-1000 ${modeColors[mode]}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-light tabular-nums text-text-primary">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <span className="text-xs text-text-muted capitalize">{mode.replace('-', ' ')}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button onClick={handleReset} className="rounded-lg p-2 text-text-muted hover:bg-surface-hover hover:text-text-primary" aria-label="Reset">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M2 8a6 6 0 1 1 1.76 4.24" /><path d="M2 4v4h4" />
          </svg>
        </button>
        <button
          onClick={handleToggle}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white hover:bg-accent-hover"
          aria-label={isRunning ? 'Pause' : 'Start'}
        >
          {isRunning ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="2" width="4" height="12" rx="1" /><rect x="9" y="2" width="4" height="12" rx="1" /></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2l10 6-10 6V2z" /></svg>
          )}
        </button>
      </div>

      {/* Session counter */}
      <p className="text-xs text-text-muted">Sessions: {sessionCount}</p>

      {/* Ambient sounds */}
      <div className="flex gap-1">
        {AMBIENT_SOUNDS.map((s) => (
          <button
            key={s.id}
            onClick={() => handleSoundChange(s.id)}
            className={`rounded-md px-2 py-0.5 text-xs ${
              selectedSound === s.id ? 'bg-accent/20 text-accent' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}
