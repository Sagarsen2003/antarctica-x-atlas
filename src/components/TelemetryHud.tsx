"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Clock,
  Flag,
  Globe2,
  Radio,
  Sun,
  Moon,
  Users,
  Building2,
} from "lucide-react";
import logoImg from "../../public/logo.png";
import {
  getPolarSeasonInfo,
  type DatasetTelemetrySummary,
} from "@/lib/polarUtils";
import type { AtlasTheme } from "@/lib/themeStore";

interface TelemetryHudProps {
  telemetry: DatasetTelemetrySummary;
  onJumpSection: (sectionId: string) => void;
  theme: AtlasTheme;
  onToggleTheme: () => void;
}

const clockListeners = new Set<() => void>();
let currentClockSecond = Math.floor(Date.now() / 1000) * 1000;
let clockInterval: ReturnType<typeof setInterval> | null = null;

function subscribeToUtcClock(listener: () => void) {
  clockListeners.add(listener);
  if (!clockInterval) {
    currentClockSecond = Math.floor(Date.now() / 1000) * 1000;
    clockInterval = setInterval(() => {
      currentClockSecond = Math.floor(Date.now() / 1000) * 1000;
      for (const cb of clockListeners) cb();
    }, 1000);
  }
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0 && clockInterval) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
  };
}

function getClockSnapshot(): number {
  return currentClockSecond;
}

function getClockServerSnapshot(): number | null {
  return null;
}

export function TelemetryHud({
  telemetry,
  onJumpSection,
  theme,
  onToggleTheme,
}: TelemetryHudProps) {
  const timestamp = useSyncExternalStore(
    subscribeToUtcClock,
    getClockSnapshot,
    getClockServerSnapshot
  );

  const now = timestamp !== null ? new Date(timestamp) : null;

  const utcTime = now ? now.toISOString().slice(11, 19) : "--:--:--";
  const utcDate = now
    ? now.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        timeZone: "UTC",
      })
    : "--- --, ----";

  const seasonInfo = now ? getPolarSeasonInfo(now) : null;

  const isLight = theme === "light";

  return (
    <header className="liquid-chrome-bar sticky top-0 z-40 w-full border-b pt-[env(safe-area-inset-top)] backdrop-blur-2xl backdrop-saturate-[195%]">
      <div className="mx-auto flex max-w-[1760px] flex-wrap items-center justify-between gap-x-2 gap-y-2 px-2.5 py-2 sm:gap-x-3 sm:px-6 sm:py-2.5">
        {/* Left Brand Identity */}
        <button
          type="button"
          onClick={() => onJumpSection("hero-globe")}
          className="group flex min-w-0 items-center gap-1.5 text-left focus:outline-none sm:gap-3"
        >
          <div className="liquid-pill relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl p-0.5 sm:h-10 sm:w-10">
            <Image
              src={logoImg}
              alt="ANTARCTICA X ATLAS logo"
              width={40}
              height={40}
              unoptimized
              priority
              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute -right-1 -top-1 flex h-2 w-2 sm:h-2.5 sm:w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 sm:h-2.5 sm:w-2.5" />
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-mono text-[10.5px] font-bold tracking-[0.06em] text-[#F8FAFC] min-[375px]:text-[11px] min-[375px]:tracking-[0.08em] sm:text-sm sm:tracking-[0.18em] 2xl:text-base">
                ANTARCTICA <span className="text-[#38BDF8]">X</span> ATLAS
              </span>
            </div>
          </div>
        </button>

        {/* Center Navigation */}
        <nav className="no-scrollbar order-3 flex w-full items-center justify-start gap-1.5 overflow-x-auto pb-0.5 md:justify-center xl:order-2 xl:w-auto xl:pb-0">
          {[
            { id: "hero-globe", label: "3D Polar Atlas", icon: Globe2 },
            {
              id: "stations-directory",
              label: `Stations (${telemetry.activeStations})`,
              icon: Building2,
            },
            { id: "season-landmarks", label: "Landmarks & Season", icon: Sun },
            { id: "expedition-logistics", label: "Logistics & Gear", icon: Radio },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpSection(item.id)}
                className="liquid-pill flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-100 hover:text-white xl:px-3 xl:py-1.5 xl:text-xs"
              >
                <Icon className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Live Telemetry HUD Readouts */}
        <div className="order-2 flex shrink-0 items-center gap-1 sm:gap-2 xl:order-3">
          {/* Liquid Glass Dark / Light Mode Slider */}
          <button
            type="button"
            role="switch"
            aria-checked={isLight}
            aria-label={`Switch to ${isLight ? "dark" : "light"} aurora glass theme`}
            title={`Switch to ${isLight ? "Polar Night (Dark)" : "Glacial Day (Light)"} mode`}
            onClick={onToggleTheme}
            className="liquid-pill group relative inline-flex h-[28px] w-[48px] shrink-0 items-center justify-between rounded-full p-0.5 min-[375px]:h-[30px] min-[375px]:w-[54px] min-[375px]:p-1 sm:h-[34px] sm:w-[70px]"
          >
            {/* Track Active Thumb */}
            <motion.span
              aria-hidden="true"
              layout
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className={`pointer-events-none absolute top-0.5 h-[22px] w-[20px] rounded-full min-[375px]:top-1 min-[375px]:h-[20px] min-[375px]:w-[22px] sm:h-[24px] sm:w-[30px] ${
                isLight
                  ? "left-[calc(100%-23px)] border border-amber-300/80 bg-gradient-to-b from-amber-300/90 to-sky-200/85 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_2px_10px_rgba(245,158,11,0.4)] min-[375px]:left-[calc(100%-26px)] sm:left-[calc(100%-34px)]"
                  : "left-0.5 border border-cyan-300/60 bg-gradient-to-b from-cyan-400/45 to-indigo-500/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_0_14px_rgba(56,189,248,0.45)] min-[375px]:left-1"
              }`}
            />
            <span className="relative z-10 flex h-[22px] w-[20px] items-center justify-center min-[375px]:h-[20px] min-[375px]:w-[22px] sm:h-[24px] sm:w-[30px]">
              <Moon
                className={`h-3 w-3 transition-colors sm:h-3.5 sm:w-3.5 ${
                  !isLight ? "text-white" : "text-slate-500"
                }`}
              />
            </span>
            <span className="relative z-10 flex h-[22px] w-[20px] items-center justify-center min-[375px]:h-[20px] min-[375px]:w-[22px] sm:h-[24px] sm:w-[30px]">
              <Sun
                className={`h-3 w-3 transition-colors sm:h-3.5 sm:w-3.5 ${
                  isLight ? "text-amber-900" : "text-slate-300"
                }`}
              />
            </span>
          </button>

          {/* South Pole UTC Clock */}
          <div className="polar-glass flex items-center gap-1 rounded-lg px-1.5 py-1 min-[375px]:px-2 sm:gap-2 sm:px-2.5 sm:py-1.5">
            <Clock className="h-3 w-3 shrink-0 text-[#38BDF8] sm:h-3.5 sm:w-3.5" />
            <div className="leading-tight">
              <div className="font-mono text-[9.5px] font-semibold tabular-nums text-[#F8FAFC] min-[375px]:text-[10px] sm:text-xs">
                {utcTime} <span className="text-[#38BDF8]">UTC</span>
              </div>
              <div className="hidden font-mono text-[9px] uppercase tracking-wider text-slate-400 min-[1700px]:block">
                South Pole · {utcDate}
              </div>
            </div>
          </div>

          {/* Seasonal Status Pill */}
          {seasonInfo && (
            <div
              className={`hidden items-center gap-1.5 rounded-lg border px-2 py-1 backdrop-blur-md sm:flex sm:gap-2 sm:px-2.5 sm:py-1.5 ${
                seasonInfo.badgeTone === "cyan"
                  ? "border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#38BDF8]"
                  : "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]"
              }`}
              title={seasonInfo.subLabel}
            >
              {seasonInfo.daylightAtPole ? (
                <Sun className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              ) : (
                <Moon className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              )}
              <div className="leading-tight">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wide sm:text-[11px]">
                  <span className="sm:hidden">
                    {seasonInfo.daylightAtPole ? "Summer" : "Polar Night"}
                  </span>
                  <span className="hidden sm:inline">{seasonInfo.seasonName}</span>
                </div>
                <div className="hidden font-mono text-[9px] text-slate-300 2xl:block">
                  Pole Sun {seasonInfo.solarElevationDeg > 0 ? "+" : ""}
                  {seasonInfo.solarElevationDeg}°
                </div>
              </div>
            </div>
          )}

          {/* Quick Dataset Telemetry Stats (Ultrawide 1640px+ Desktops so 1440-1600px stays 1 clean row) */}
          <div className="polar-glass hidden items-center gap-3 rounded-lg px-3 py-1.5 min-[1640px]:flex">
            <div className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#38BDF8]" />
              <div className="leading-tight">
                <div className="font-mono text-xs font-bold text-[#F8FAFC]">
                  {telemetry.activeStations}
                </div>
                <div className="font-mono text-[9px] uppercase text-slate-400">
                  Stations
                </div>
              </div>
            </div>
            <div className="h-5 w-px bg-slate-700/80" />
            <div className="flex items-center gap-1.5">
              <Flag className="h-3.5 w-3.5 text-[#38BDF8]" />
              <div className="leading-tight">
                <div className="font-mono text-xs font-bold text-[#F8FAFC]">
                  {telemetry.countriesRepresented}
                </div>
                <div className="font-mono text-[9px] uppercase text-slate-400">
                  Nations
                </div>
              </div>
            </div>
            <div className="h-5 w-px bg-slate-700/80" />
            <div className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#F59E0B]" />
              <div className="leading-tight">
                <div className="font-mono text-xs font-bold text-[#F8FAFC]">
                  ~{telemetry.peakSummerPopulation.toLocaleString()}
                </div>
                <div className="font-mono text-[9px] uppercase text-slate-400">
                  Peak Pop
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
