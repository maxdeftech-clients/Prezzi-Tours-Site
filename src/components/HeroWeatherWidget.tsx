import { Card } from './ui/card';
import { Button } from './ui/button';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Moon,
  RefreshCw,
  Sun,
  Wind,
} from 'lucide-react';
import { PortId } from '../types/tours';

type RegionId = Exclude<PortId, 'all'>;
type TempUnit = 'F' | 'C';

interface RegionCoords {
  id: RegionId;
  name: string;
  zoneLabel: string;
  lat: number;
  lng: number;
}

interface DailyOutlook {
  date: string;
  weatherCode: number;
  maxC: number;
  minC: number;
  rainChance: number;
}

interface RegionWeatherData {
  id: RegionId;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  rainChance: number;
  weatherCode: number;
  isDay: boolean;
  daily: DailyOutlook[];
}

interface HeroWeatherWidgetProps {
  selectedPort: PortId;
  onFilterByRegion: (portId: RegionId) => void;
}

const REGIONS: RegionCoords[] = [
  {
    id: 'montego-bay',
    name: 'Montego Bay',
    zoneLabel: 'Cruise Gate & Resorts',
    lat: 18.4638,
    lng: -77.9325,
  },
  {
    id: 'ocho-rios',
    name: 'Ocho Rios',
    zoneLabel: 'Falls & St. Ann Pier',
    lat: 18.4098,
    lng: -77.1105,
  },
  {
    id: 'falmouth',
    name: 'Falmouth',
    zoneLabel: 'Trelawny Port & Lagoon',
    lat: 18.4936,
    lng: -77.6542,
  },
  {
    id: 'negril',
    name: 'Negril',
    zoneLabel: 'Seven Mile & West End',
    lat: 18.2995,
    lng: -78.342,
  },
];

const TEMP_UNIT_STORAGE_KEY = 'prezzi_tours_temp_unit_v1';

const formatTemp = (celsius: number, unit: TempUnit): number =>
  unit === 'F' ? Math.round((celsius * 9) / 5 + 32) : Math.round(celsius);

const formatWind = (kmh: number, unit: TempUnit): string =>
  unit === 'F' ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;

const describeWeatherCode = (code: number, isDay = true): string => {
  if (code === 0) return isDay ? 'Sunny & Clear' : 'Clear Night';
  if (code === 1) return isDay ? 'Mostly Sunny' : 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Coastal Mist';
  if (code >= 51 && code <= 57) return 'Light Drizzle';
  if (code >= 61 && code <= 65) return 'Tropical Showers';
  if (code >= 80 && code <= 82) return 'Passing Showers';
  if (code >= 95) return 'Thunderstorms';
  return 'Tropical Breeze';
};

const renderWeatherIcon = (code: number, isDay = true, className = 'w-5 h-5') => {
  if (code >= 95) {
    return <CloudLightning className={`${className} text-[#B45309]`} />;
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return <CloudRain className={`${className} text-[#169447]`} />;
  }
  if (code >= 51 && code <= 57) {
    return <CloudDrizzle className={`${className} text-[#169447]`} />;
  }
  if (code === 3 || code === 45 || code === 48) {
    return <Cloud className={`${className} text-[#505b52]`} />;
  }
  if (code === 1 || code === 2) {
    return isDay ? (
      <CloudSun className={`${className} text-[#D97706]`} />
    ) : (
      <Moon className={`${className} text-[#00843d]`} />
    );
  }
  return isDay ? (
    <Sun className={`${className} text-[#D97706]`} />
  ) : (
    <Moon className={`${className} text-[#00843d]`} />
  );
};

const getExcursionPlanningTip = (region: RegionCoords, data: RegionWeatherData): string => {
  const isStormy = data.weatherCode >= 95;
  const isRainy =
    (data.weatherCode >= 51 && data.weatherCode <= 67) ||
    (data.weatherCode >= 80 && data.weatherCode <= 82) ||
    data.rainChance >= 55;
  const isBreezy = data.windKmh >= 28;

  if (isStormy) {
    return `Active storms near ${region.name}: prioritize covered heritage stops or confirm marine departure windows via WhatsApp.`;
  }
  if (isRainy) {
    if (region.id === 'ocho-rios') {
      return `Passing showers in Ocho Rios: Dunn's River Falls & Blue Hole stay active. Pack water shoes and a waterproof pouch.`;
    }
    if (region.id === 'falmouth') {
      return `Brief rain possible around Falmouth: Martha Brae rafting & Luminous Lagoon run smoothly; bring a light dry layer.`;
    }
    return `Scattered tropical showers in ${region.name}: pack quick-dry wear; inland trails and heritage sites remain great options.`;
  }
  if (isBreezy) {
    if (region.id === 'negril' || region.id === 'montego-bay') {
      return `Breezy coastal winds in ${region.name}: ideal for beach shade and ATV trails; check sea swell before Jet Car or reef sails.`;
    }
    return `Fresh trade winds across ${region.name}: comfortable temperature for waterfall climbs, horseback rides, and hill tours.`;
  }

  switch (region.id) {
    case 'ocho-rios':
      return "Clear skies in Ocho Rios, prime conditions for Dunn's River Falls, Blue Hole, Dolphin Cove & Mystic Mountain.";
    case 'falmouth':
      return 'Calm Falmouth conditions, ideal for Martha Brae bamboo rafting and clear evening glow at Luminous Lagoon.';
    case 'negril':
      return "Smooth Negril coastline, great visibility for Seven Mile Beach lounging, snorkelling, and Rick's Café sunsets.";
    default:
      return 'Ideal Montego Bay conditions, great for Rose Hall, Bird Sanctuary, catamaran reef sails, and coastal drives.';
  }
};

const formatShortDay = (isoDate: string, idx: number): string => {
  if (idx === 0) return 'Today';
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', { weekday: 'short' });
};

export const HeroWeatherWidget: React.FC<HeroWeatherWidgetProps> = ({
  selectedPort,
  onFilterByRegion,
}) => {
  const [unit, setUnit] = useState<TempUnit>(() => {
    try {
      const saved = localStorage.getItem(TEMP_UNIT_STORAGE_KEY);
      return saved === 'C' || saved === 'F' ? saved : 'F';
    } catch {
      return 'F';
    }
  });
  const [focusedRegionId, setFocusedRegionId] = useState<RegionId>('montego-bay');
  const [weatherByRegion, setWeatherByRegion] = useState<Record<
    RegionId,
    RegionWeatherData
  > | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    if (selectedPort !== 'all') {
      setFocusedRegionId(selectedPort);
    }
  }, [selectedPort]);

  useEffect(() => {
    try {
      localStorage.setItem(TEMP_UNIT_STORAGE_KEY, unit);
    } catch {
      // ignore storage errors
    }
  }, [unit]);

  const fetchRegionalWeather = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setErrorMsg('');

    try {
      const latitudes = REGIONS.map((r) => r.lat).join(',');
      const longitudes = REGIONS.map((r) => r.lng).join(',');
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitudes}&longitude=${longitudes}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&temperature_unit=celsius&wind_speed_unit=kmh&timezone=America%2FJamaica&forecast_days=3`;

      const res = await fetch(url, { signal });
      if (!res.ok) {
        throw new Error(`Weather service returned ${res.status}`);
      }

      const payload = await res.json();
      const entries = Array.isArray(payload) ? payload : [payload];

      if (entries.length < REGIONS.length) {
        throw new Error('Incomplete regional weather response');
      }

      const mapped = {} as Record<RegionId, RegionWeatherData>;
      REGIONS.forEach((region, index) => {
        const entry = entries[index];
        const cur = entry?.current;
        if (!cur || typeof cur.temperature_2m !== 'number') {
          throw new Error(`Missing weather telemetry for ${region.name}`);
        }
        const dailyRaw = entry?.daily || {};
        const dates: string[] = Array.isArray(dailyRaw.time) ? dailyRaw.time : [];

        const daily: DailyOutlook[] = dates.slice(0, 3).map((d, i) => ({
          date: d,
          weatherCode: Number(dailyRaw.weather_code?.[i] ?? cur.weather_code ?? 0),
          maxC: Number(dailyRaw.temperature_2m_max?.[i] ?? cur.temperature_2m),
          minC: Number(dailyRaw.temperature_2m_min?.[i] ?? cur.temperature_2m),
          rainChance: Number(dailyRaw.precipitation_probability_max?.[i] ?? 0),
        }));

        mapped[region.id] = {
          id: region.id,
          tempC: cur.temperature_2m,
          feelsLikeC: Number(cur.apparent_temperature ?? cur.temperature_2m),
          humidity: Number(cur.relative_humidity_2m ?? 0),
          windKmh: Number(cur.wind_speed_10m ?? 0),
          rainChance: Number(cur.precipitation_probability ?? daily[0]?.rainChance ?? 0),
          weatherCode: Number(cur.weather_code ?? 0),
          isDay: cur.is_day !== 0,
          daily,
        };
      });

      setWeatherByRegion(mapped);
      setLastUpdated(
        new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setErrorMsg('Unable to load live regional forecast right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchRegionalWeather(controller.signal);
    return () => controller.abort();
  }, [fetchRegionalWeather]);

  const focusedRegion = REGIONS.find((r) => r.id === focusedRegionId) || REGIONS[0];
  const focusedWeather = weatherByRegion ? weatherByRegion[focusedRegion.id] : null;

  return (
    <Card
      aria-label="Live regional weather forecast across Jamaica's four main excursion regions"
      className="mt-5 px-5"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h2 className="text-sm font-extrabold text-[#151a16] tracking-tight inline-flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-[#00843d]" />
            <span>Regional Excursion Weather</span>
          </h2>
          <span className="text-xs text-[#505b52] tabular-nums">
            Live Jamaica Coast Conditions{lastUpdated ? ` · Updated ${lastUpdated}` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Temperature Unit Switcher */}
          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex items-center p-0.5 bg-[#edf5e8] rounded-lg border border-[#00843d]/10"
          >
            <Button
              size="auto"
              variant="ghost"
              type="button"
              onClick={() => setUnit('F')}
              aria-pressed={unit === 'F'}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                unit === 'F'
                  ? 'bg-white text-[#00843d] shadow-xs'
                  : 'text-[#505b52] hover:text-[#151a16]'
              }`}
            >
              °F
            </Button>
            <Button
              size="auto"
              variant="ghost"
              type="button"
              onClick={() => setUnit('C')}
              aria-pressed={unit === 'C'}
              className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                unit === 'C'
                  ? 'bg-white text-[#00843d] shadow-xs'
                  : 'text-[#505b52] hover:text-[#151a16]'
              }`}
            >
              °C
            </Button>
          </div>

          <Button
            size="auto"
            variant="ghost"
            type="button"
            onClick={() => fetchRegionalWeather()}
            disabled={loading}
            aria-label="Refresh regional weather forecast"
            className="px-2.5 py-1.5 text-xs font-semibold text-[#00843d] bg-[#edf5e8] hover:bg-[#e0f2d9] rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Weather Content States */}
      {loading && !weatherByRegion ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {REGIONS.map((region) => (
            <div
              key={region.id}
              className="p-3.5 rounded-xl bg-[#edf5e8] border border-[#00843d]/10 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#151a16]">{region.name}</span>
                <span className="text-xs text-[#657567]">Loading...</span>
              </div>
              <div className="h-7 w-20 rounded bg-white/80" />
              <div className="h-3.5 w-32 rounded bg-white/70" />
            </div>
          ))}
        </div>
      ) : errorMsg && !weatherByRegion ? (
        <div className="p-4 rounded-xl bg-[#edf5e8] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-[#3f5445]">{errorMsg}</p>
          <Button
            size="auto"
            variant="ghost"
            type="button"
            onClick={() => fetchRegionalWeather()}
            className="px-3.5 py-1.5 text-xs font-bold prezzi-primary rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            Retry Forecast
          </Button>
        </div>
      ) : weatherByRegion ? (
        <>
          {/* 4-Region Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {REGIONS.map((region) => {
              const data = weatherByRegion[region.id];
              const isFocused = focusedRegionId === region.id;
              const today = data.daily[0];

              return (
                <Button
                  size="auto"
                  variant="ghost"
                  key={region.id}
                  type="button"
                  onClick={() => setFocusedRegionId(region.id)}
                  aria-pressed={isFocused}
                  className={`items-stretch text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d] ${
                    isFocused
                      ? 'bg-[#e0f2d9]/70 border-[#00843d] shadow-emerald-low'
                      : 'bg-[#fbfaf6] border-[#00843d]/10 hover:border-[#00843d]/35 hover:bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm font-extrabold text-[#151a16] block truncate">
                        {region.name}
                      </span>
                      <span className="text-[11px] text-[#505b52] block truncate">
                        {region.zoneLabel}
                      </span>
                    </div>
                    <div className="shrink-0 mt-0.5">
                      {renderWeatherIcon(data.weatherCode, data.isDay, 'w-5 h-5')}
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold font-mono text-[#151a16] tabular-nums">
                        {formatTemp(data.tempC, unit)}°{unit}
                      </span>
                      <span className="text-xs font-semibold text-[#3f5445] truncate">
                        {describeWeatherCode(data.weatherCode, data.isDay)}
                      </span>
                    </div>
                    {today && (
                      <span className="text-[11px] font-mono text-[#505b52] tabular-nums whitespace-nowrap shrink-0">
                        {formatTemp(today.maxC, unit)}° / {formatTemp(today.minC, unit)}°
                      </span>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#00843d]/10 flex items-center justify-between gap-2 text-[11px] text-[#505b52] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-[#169447]" />
                      Rain {data.rainChance}%
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Wind className="w-3 h-3 text-[#00843d]" />
                      {formatWind(data.windKmh, unit)}
                    </span>
                  </div>
                </Button>
              );
            })}
          </div>

          {/* Focused Region 3-Day Outlook & Excursion Planning Bar */}
          {focusedWeather && (
            <div className="pt-3 border-t border-[#00843d]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs font-bold text-[#063b21]">
                  {focusedRegion.name} Excursion Outlook · Feels like{' '}
                  <span className="font-mono tabular-nums">
                    {formatTemp(focusedWeather.feelsLikeC, unit)}°{unit}
                  </span>{' '}
                  · Humidity {focusedWeather.humidity}%
                </p>
                <p className="text-xs text-[#3f5445] leading-relaxed">
                  {getExcursionPlanningTip(focusedRegion, focusedWeather)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {focusedWeather.daily.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 max-w-full text-xs text-[#3f5445] bg-[#edf5e8] px-3 py-1.5 rounded-lg tabular-nums">
                    {focusedWeather.daily.map((day, idx) => (
                      <div
                        key={day.date}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span className="font-semibold text-[#151a16]">
                          {formatShortDay(day.date, idx)}
                        </span>
                        {renderWeatherIcon(day.weatherCode, true, 'w-3.5 h-3.5')}
                        <span className="font-mono text-[11px] text-[#505b52]">
                          {formatTemp(day.maxC, unit)}°/{formatTemp(day.minC, unit)}°
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  size="auto"
                  variant="ghost"
                  type="button"
                  onClick={() => onFilterByRegion(focusedRegion.id)}
                  className="px-3.5 py-2 text-xs font-bold prezzi-primary rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d]"
                >
                  <span>Filter {focusedRegion.name} Tours</span>
                </Button>
              </div>
            </div>
          )}
        </>
      ) : null}
    </Card>
  );
};
