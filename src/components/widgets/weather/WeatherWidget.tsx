'use client';

import { useState, useEffect } from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { fetchWeather } from '@/lib/weather';
import { getWeatherEmoji } from '@/lib/utils';
import type { WeatherData, ForecastDay } from '@/types/weather';

export default function WeatherWidget() {
  const { lat, lon, error: geoError, loading: geoLoading } = useGeolocation();
  const weatherUnit = useSettingsStore((s) => s.weatherUnit);
  const [current, setCurrent] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!lat || !lon) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const data = await fetchWeather(lat!, lon!);
        if (cancelled) return;
        setCurrent(data.current);
        setForecast(data.forecast);
        setError(null);
      } catch (err) {
        if (!cancelled) setError('Failed to load weather');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    // Refresh every 10 minutes
    const interval = setInterval(load, 10 * 60 * 1000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [lat, lon]);

  const toUnit = (temp: number) => {
    if (weatherUnit === 'imperial') return Math.round(temp * 9 / 5 + 32);
    return Math.round(temp);
  };

  const unitLabel = weatherUnit === 'imperial' ? '°F' : '°C';

  if (geoLoading || loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-text-muted">Loading weather...</p>
      </div>
    );
  }

  if (geoError || error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2">
        <p className="text-sm text-text-muted">{geoError || error}</p>
        <p className="text-xs text-text-muted">Enable location access or set an API key</p>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      {/* Current */}
      <div className="flex items-center gap-3">
        <span className="text-4xl">{getWeatherEmoji(current.icon)}</span>
        <div>
          <p className="text-3xl font-light text-text-primary">{toUnit(current.temp)}{unitLabel}</p>
          <p className="text-sm capitalize text-text-secondary">{current.description}</p>
          <p className="text-xs text-text-muted">{current.cityName}</p>
        </div>
      </div>

      {/* Details */}
      <div className="flex gap-4 text-xs text-text-muted">
        <span>Feels {toUnit(current.feelsLike)}{unitLabel}</span>
        <span>Humidity {current.humidity}%</span>
        <span>Wind {current.windSpeed} m/s</span>
      </div>

      {/* 5-day forecast */}
      <div className="flex gap-2 overflow-x-auto">
        {forecast.map((day) => (
          <div key={day.date} className="flex shrink-0 flex-col items-center gap-1 rounded-lg bg-surface-hover p-2 min-w-[60px]">
            <span className="text-[10px] text-text-muted">
              {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
            </span>
            <span className="text-lg">{getWeatherEmoji(day.icon)}</span>
            <div className="flex gap-1 text-[10px]">
              <span className="text-text-primary">{toUnit(day.tempMax)}°</span>
              <span className="text-text-muted">{toUnit(day.tempMin)}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
