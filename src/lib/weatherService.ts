import type {
  ClimatologyBaseline,
  Coordinates,
  LiveWeatherData,
} from "@/types/antarctica";
import { calculateWindChill } from "@/lib/polarUtils";

interface CacheEntry {
  data: LiveWeatherData;
  expiresAt: number;
}

const WEATHER_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export function decodeWmoWeatherCode(code: number): string {
  if (code === 0) return "Clear Polar Sky";
  if (code === 1 || code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast Stratus";
  if (code === 45 || code === 48) return "Freezing Ice Fog";
  if (code >= 51 && code <= 57) return "Freezing Drizzle";
  if (code >= 61 && code <= 67) return "Sleet / Freezing Rain";
  if (code >= 71 && code <= 74) return "Light Snowfall";
  if (code >= 75 && code <= 77) return "Heavy Snow / Diamond Dust";
  if (code >= 80 && code <= 82) return "Coastal Squall";
  if (code === 85 || code === 86) return "Blowing Snow Showers";
  if (code >= 95) return "Polar Low Storm";
  return "Antarctic Marine Layer";
}

function buildClimatologyFallback(
  coords: Coordinates,
  baseline: ClimatologyBaseline
): LiveWeatherData {
  const now = new Date();
  const month = now.getUTCMonth();
  const seasonalFactor = (1 + Math.cos((month / 6) * Math.PI)) / 2;
  const interpolatedTemp =
    baseline.julAvgC + (baseline.janAvgC - baseline.julAvgC) * seasonalFactor;

  const seed = Math.abs(Math.sin(coords.lat * 12.9898 + coords.lng * 78.233));
  const tempJitter = (seed - 0.5) * 3.2;
  const temperatureC = Number((interpolatedTemp + tempJitter).toFixed(1));
  const windSpeedKmh = Number(
    Math.max(8, baseline.avgWindKmh + (seed - 0.4) * 14).toFixed(1)
  );
  const apparentTemperatureC = Number(
    calculateWindChill(temperatureC, windSpeedKmh).toFixed(1)
  );

  const weatherCode = windSpeedKmh > 38 ? 85 : temperatureC < -25 ? 0 : 2;

  return {
    temperatureC,
    apparentTemperatureC,
    windSpeedKmh,
    windDirectionDeg: Math.round(seed * 359),
    surfacePressureHpa: coords.lat < -75 ? 688 : 986,
    weatherCode,
    weatherLabel: decodeWmoWeatherCode(weatherCode),
    isDay: month >= 9 || month <= 2,
    dailyMinC: Number((temperatureC - 3.5).toFixed(1)),
    dailyMaxC: Number((temperatureC + 2.2).toFixed(1)),
    fetchedAtIso: now.toISOString(),
    source: "fallback",
  };
}

/**
 * Fetches live real-time weather from Open-Meteo (`current_weather=true` + extended telemetry).
 * Falls back cleanly to seasonal climatology telemetry if offline or unreachable.
 */
export async function fetchStationWeather(
  coords: Coordinates,
  baseline: ClimatologyBaseline,
  forceRefresh = false
): Promise<LiveWeatherData> {
  const cacheKey = `${coords.lat.toFixed(3)},${coords.lng.toFixed(3)}`;
  const cached = WEATHER_CACHE.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", coords.lat.toFixed(4));
    url.searchParams.set("longitude", coords.lng.toFixed(4));
    url.searchParams.set("current_weather", "true");
    url.searchParams.set(
      "current",
      "temperature_2m,apparent_temperature,wind_speed_10m,wind_direction_10m,surface_pressure,weather_code,is_day"
    );
    url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min");
    url.searchParams.set("forecast_days", "1");
    url.searchParams.set("timezone", "UTC");

    const response = await fetch(url.toString(), {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }

    const json = await response.json();
    const cur = json?.current;
    const legacy = json?.current_weather;
    const daily = json?.daily;

    const rawTemp =
      typeof cur?.temperature_2m === "number"
        ? cur.temperature_2m
        : legacy?.temperature;

    if (typeof rawTemp !== "number") {
      throw new Error("Invalid Open-Meteo telemetry payload");
    }

    const weatherCode =
      typeof cur?.weather_code === "number"
        ? cur.weather_code
        : typeof legacy?.weathercode === "number"
        ? legacy.weathercode
        : 0;
    const temperatureC = Number(rawTemp.toFixed(1));
    const windSpeedKmh = Number(
      (
        cur?.wind_speed_10m ??
        legacy?.windspeed ??
        baseline.avgWindKmh
      ).toFixed(1)
    );
    const windDirectionDeg = Math.round(
      cur?.wind_direction_10m ?? legacy?.winddirection ?? 180
    );
    const apparentTemperatureC =
      typeof cur?.apparent_temperature === "number"
        ? Number(cur.apparent_temperature.toFixed(1))
        : Number(calculateWindChill(temperatureC, windSpeedKmh).toFixed(1));

    const data: LiveWeatherData = {
      temperatureC,
      apparentTemperatureC,
      windSpeedKmh,
      windDirectionDeg,
      surfacePressureHpa: Math.round(
        cur?.surface_pressure ?? (coords.lat < -75 ? 688 : 985)
      ),
      weatherCode,
      weatherLabel: decodeWmoWeatherCode(weatherCode),
      isDay: (cur?.is_day ?? legacy?.is_day) === 1,
      dailyMinC:
        typeof daily?.temperature_2m_min?.[0] === "number"
          ? Number(daily.temperature_2m_min[0].toFixed(1))
          : Number((temperatureC - 3).toFixed(1)),
      dailyMaxC:
        typeof daily?.temperature_2m_max?.[0] === "number"
          ? Number(daily.temperature_2m_max[0].toFixed(1))
          : Number((temperatureC + 2).toFixed(1)),
      fetchedAtIso: new Date().toISOString(),
      source: "open-meteo",
    };

    WEATHER_CACHE.set(cacheKey, {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return data;
  } catch {
    return buildClimatologyFallback(coords, baseline);
  } finally {
    clearTimeout(timeout);
  }
}
