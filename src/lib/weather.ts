import type { WeatherData, ForecastDay } from '@/types/weather';

export async function fetchWeather(lat: number, lon: number): Promise<{
  current: WeatherData;
  forecast: ForecastDay[];
}> {
  const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
  if (!res.ok) throw new Error('Weather fetch failed');
  const data = await res.json();

  const current: WeatherData = {
    temp: Math.round(data.list[0].main.temp),
    feelsLike: Math.round(data.list[0].main.feels_like),
    humidity: data.list[0].main.humidity,
    windSpeed: Math.round(data.list[0].wind.speed),
    description: data.list[0].weather[0].description,
    icon: data.list[0].weather[0].icon,
    cityName: data.city.name,
  };

  // Group forecast by day, take midday reading
  const dailyMap = new Map<string, ForecastDay>();
  for (const item of data.list) {
    const date = item.dt_txt.split(' ')[0];
    if (!dailyMap.has(date)) {
      dailyMap.set(date, {
        date,
        tempMin: item.main.temp_min,
        tempMax: item.main.temp_max,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
      });
    } else {
      const existing = dailyMap.get(date)!;
      existing.tempMin = Math.min(existing.tempMin, item.main.temp_min);
      existing.tempMax = Math.max(existing.tempMax, item.main.temp_max);
    }
  }

  const forecast = Array.from(dailyMap.values()).slice(1, 6).map(d => ({
    ...d,
    tempMin: Math.round(d.tempMin),
    tempMax: Math.round(d.tempMax),
  }));

  return { current, forecast };
}
