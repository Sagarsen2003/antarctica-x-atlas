import type { Coordinates, ResearchStation } from "@/types/antarctica";

export interface PolarSeasonInfo {
  seasonName: "Austral Summer" | "Polar Night";
  subLabel: string;
  solarElevationDeg: number;
  daylightAtPole: boolean;
  badgeTone: "cyan" | "amber";
}

export interface WeatherSeverity {
  isExtreme: boolean;
  level: "NOMINAL" | "ADVISORY" | "EXTREME";
  headline: string;
  detail: string;
}

export interface DatasetTelemetrySummary {
  activeStations: number;
  countriesRepresented: number;
  peakSummerPopulation: number;
  winterPopulation: number;
  yearRoundCount: number;
  summerOnlyCount: number;
}

/**
 * Formats decimal coordinates into standard polar hemisphere notation.
 */
export function formatLatLng(coords: Coordinates): string {
  const latHem = coords.lat < 0 ? "S" : "N";
  const lngHem = coords.lng < 0 ? "W" : "E";
  return `${Math.abs(coords.lat).toFixed(2)}°${latHem} · ${Math.abs(coords.lng).toFixed(2)}°${lngHem}`;
}

/**
 * Formats coordinates in compact monospace degrees notation.
 */
export function formatTelemetryCoords(coords: Coordinates): {
  latStr: string;
  lngStr: string;
} {
  const latHem = coords.lat < 0 ? "S" : "N";
  const lngHem = coords.lng < 0 ? "W" : "E";
  return {
    latStr: `${Math.abs(coords.lat).toFixed(4)}° ${latHem}`,
    lngStr: `${Math.abs(coords.lng).toFixed(4)}° ${lngHem}`,
  };
}

/**
 * Computes seasonal status (Austral Summer vs. Polar Night) and approximate
 * solar elevation at the Geographic South Pole (-90°) for any UTC date.
 */
export function getPolarSeasonInfo(date: Date): PolarSeasonInfo {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const currentUtc = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes()
  );
  const dayOfYear = (currentUtc - startOfYear) / 86_400_000;

  const declination =
    -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const southPoleSolarElevation = -declination;
  const isAustralSummer = southPoleSolarElevation >= -0.8;

  if (isAustralSummer) {
    const isPeak = southPoleSolarElevation > 15;
    return {
      seasonName: "Austral Summer",
      subLabel: isPeak
        ? "24h Midnight Sun Window · Peak Field Ops"
        : "Polar Daylight Transition · Active Aviation",
      solarElevationDeg: Number(southPoleSolarElevation.toFixed(1)),
      daylightAtPole: true,
      badgeTone: "cyan",
    };
  }

  return {
    seasonName: "Polar Night",
    subLabel: "24h Darkness at Plateau · Overwinter Isolation",
    solarElevationDeg: Number(southPoleSolarElevation.toFixed(1)),
    daylightAtPole: false,
    badgeTone: "amber",
  };
}

/**
 * Standard meteorological wind chill index (valid <= 10°C and wind >= 4.8 km/h).
 */
export function calculateWindChill(tempC: number, windKmh: number): number {
  if (tempC > 10 || windKmh < 4.8) return tempC;
  const vPow = Math.pow(windKmh, 0.16);
  return 13.12 + 0.6215 * tempC - 11.37 * vPow + 0.3965 * tempC * vPow;
}

/**
 * Evaluates extreme polar weather alert thresholds for UI hazard banners.
 */
export function getWeatherSeverity(
  tempC: number,
  windKmh: number,
  apparentC: number
): WeatherSeverity {
  if (tempC <= -30 || apparentC <= -40 || windKmh >= 50) {
    return {
      isExtreme: true,
      level: "EXTREME",
      headline: "CONDITION 1 / EXTREME POLAR HAZARD",
      detail:
        windKmh >= 50
          ? "Severe katabatic gale winds detected — outdoor travel restricted."
          : "Cryogenic plateau temperatures — frostbite risk on exposed skin < 5 min.",
    };
  }

  if (tempC <= -20 || apparentC <= -28 || windKmh >= 35) {
    return {
      isExtreme: true,
      level: "ADVISORY",
      headline: "CONDITION 2 / KATABATIC WIND & COLD ADVISORY",
      detail:
        "Sustained windchill or sub-zero plateau chill requires full ECW 3-layer shell.",
    };
  }

  return {
    isExtreme: false,
    level: "NOMINAL",
    headline: "CONDITION 3 / NOMINAL POLAR OPS",
    detail: "Atmospheric conditions within standard austral operational limits.",
  };
}

/**
 * Converts wind azimuth degrees into 16-point compass bearing.
 */
export function degreesToCompass(deg: number): string {
  const dirs = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];
  const idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  return dirs[idx];
}

/**
 * Derives live aggregate station statistics from the active JSON dataset.
 */
export function computeDatasetTelemetry(
  stations: ResearchStation[]
): DatasetTelemetrySummary {
  const uniqueCountries = new Set<string>();
  let peakSummerPopulation = 0;
  let winterPopulation = 0;
  let yearRoundCount = 0;
  let summerOnlyCount = 0;

  for (const st of stations) {
    for (const part of st.country.split("/")) {
      uniqueCountries.add(part.trim());
    }
    peakSummerPopulation += st.summerPop;
    winterPopulation += st.winterPop;
    if (st.status === "Year-Round") {
      yearRoundCount += 1;
    } else {
      summerOnlyCount += 1;
    }
  }

  return {
    activeStations: stations.length,
    countriesRepresented: uniqueCountries.size,
    peakSummerPopulation,
    winterPopulation,
    yearRoundCount,
    summerOnlyCount,
  };
}
