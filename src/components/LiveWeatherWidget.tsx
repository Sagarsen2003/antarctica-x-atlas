"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CloudSnow,
  Gauge,
  RefreshCw,
  Thermometer,
  Wind,
  WifiOff,
  Radio,
} from "lucide-react";
import type {
  ClimatologyBaseline,
  Coordinates,
  LiveWeatherData,
} from "@/types/antarctica";
import { fetchStationWeather } from "@/lib/weatherService";
import { degreesToCompass, getWeatherSeverity } from "@/lib/polarUtils";

interface LiveWeatherWidgetProps {
  locationId: string;
  coordinates: Coordinates;
  baseline: ClimatologyBaseline;
}

export function LiveWeatherWidget({
  locationId,
  coordinates,
  baseline,
}: LiveWeatherWidgetProps) {
  const [weatherRecord, setWeatherRecord] = useState<{
    id: string;
    data: LiveWeatherData;
  } | null>(null);
  const [manualRefreshing, setManualRefreshing] = useState<boolean>(false);
  const [unit, setUnit] = useState<"C" | "F">("C");

  const loadWeather = useCallback(
    async (force = false) => {
      setManualRefreshing(true);
      const result = await fetchStationWeather(coordinates, baseline, force);
      setWeatherRecord({ id: locationId, data: result });
      setManualRefreshing(false);
    },
    [locationId, coordinates, baseline]
  );

  useEffect(() => {
    let active = true;
    fetchStationWeather(coordinates, baseline, false).then((result) => {
      if (active) {
        setWeatherRecord({ id: locationId, data: result });
      }
    });
    return () => {
      active = false;
    };
  }, [locationId, coordinates, baseline]);

  const weather =
    weatherRecord?.id === locationId ? weatherRecord.data : null;
  const loading = manualRefreshing || weather === null;

  const formatTemp = (celsius: number) => {
    if (unit === "C") return `${celsius.toFixed(1)}°C`;
    const fahrenheit = (celsius * 9) / 5 + 32;
    return `${fahrenheit.toFixed(1)}°F`;
  };

  if (!weather) {
    return (
      <div className="polar-glass rounded-xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#38BDF8]">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>Querying Open-Meteo Telemetry...</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="liquid-glass-tile h-16 animate-pulse rounded-lg"
            />
          ))}
        </div>
      </div>
    );
  }

  const severity = getWeatherSeverity(
    weather.temperatureC,
    weather.windSpeedKmh,
    weather.apparentTemperatureC
  );

  return (
    <div className="space-y-3">
      {/* Extreme Weather Warning Banner */}
      {severity.isExtreme && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/12 px-3.5 py-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#F59E0B]">
              {severity.headline}
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              {severity.detail}
            </p>
          </div>
        </div>
      )}

      {/* Main Weather Card */}
      <div className="polar-glass rounded-xl p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {weather.source === "open-meteo" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Live Open-Meteo Feed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                <WifiOff className="h-3 w-3" />
                Offline Climatology Fallback
              </span>
            )}
            <span className="font-mono text-[11px] text-slate-400">
              {weather.weatherLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setUnit((u) => (u === "C" ? "F" : "C"))}
              className="liquid-pill rounded-lg px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200 transition hover:text-[#38BDF8]"
              title="Toggle Celsius / Fahrenheit"
            >
              °{unit}
            </button>
            <button
              type="button"
              onClick={() => loadWeather(true)}
              disabled={loading}
              className="liquid-pill rounded-lg p-1.5 text-slate-200 transition hover:text-[#38BDF8] disabled:opacity-50"
              title="Refresh live weather telemetry"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="liquid-glass-tile rounded-xl p-2.5">
            <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
              <Thermometer className="h-3 w-3 text-[#38BDF8]" />
              <span>Air Temp</span>
            </div>
            <div className="font-mono text-lg font-bold tabular-nums text-[#F8FAFC]">
              {formatTemp(weather.temperatureC)}
            </div>
            <div className="font-mono text-[10px] text-slate-300/80">
              {formatTemp(weather.dailyMinC)} / {formatTemp(weather.dailyMaxC)}
            </div>
          </div>

          <div className="liquid-glass-tile rounded-xl p-2.5">
            <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
              <CloudSnow className="h-3 w-3 text-[#38BDF8]" />
              <span>Wind Chill</span>
            </div>
            <div
              className={`font-mono text-lg font-bold tabular-nums ${
                weather.apparentTemperatureC <= -28
                  ? "text-[#F59E0B]"
                  : "text-[#F8FAFC]"
              }`}
            >
              {formatTemp(weather.apparentTemperatureC)}
            </div>
            <div className="font-mono text-[10px] text-slate-300/80">
              Apparent index
            </div>
          </div>

          <div className="liquid-glass-tile rounded-xl p-2.5">
            <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
              <Wind className="h-3 w-3 text-[#38BDF8]" />
              <span>Wind Vector</span>
            </div>
            <div
              className={`font-mono text-lg font-bold tabular-nums ${
                weather.windSpeedKmh >= 35 ? "text-[#F59E0B]" : "text-[#F8FAFC]"
              }`}
            >
              {weather.windSpeedKmh.toFixed(0)}{" "}
              <span className="text-xs">km/h</span>
            </div>
            <div className="font-mono text-[10px] text-slate-300/80">
              {degreesToCompass(weather.windDirectionDeg)} (
              {weather.windDirectionDeg}°)
            </div>
          </div>

          <div className="liquid-glass-tile rounded-xl p-2.5">
            <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
              <Gauge className="h-3 w-3 text-[#38BDF8]" />
              <span>Barometer</span>
            </div>
            <div className="font-mono text-lg font-bold tabular-nums text-[#F8FAFC]">
              {weather.surfacePressureHpa}{" "}
              <span className="text-xs font-normal text-slate-300">hPa</span>
            </div>
            <div className="font-mono text-[10px] text-slate-300/80">
              {weather.isDay ? "Polar Daylight" : "Low / Dark Sky"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
