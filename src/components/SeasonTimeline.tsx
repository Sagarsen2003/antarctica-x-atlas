"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sun,
  ThermometerSnowflake,
  Waves,
  Plane,
  Ship,
  Binoculars,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Camera,
} from "lucide-react";
import type { SeasonMonth } from "@/types/antarctica";
import { SafeImage, type LightboxPayload } from "@/components/SafeImage";

interface SeasonTimelineProps {
  seasons: SeasonMonth[];
  onOpenLightbox: (payload: LightboxPayload) => void;
}

export function SeasonTimeline({
  seasons,
  onOpenLightbox,
}: SeasonTimelineProps) {
  const [activeIndex, setActiveIndex] = useState<number>(2);
  const current = seasons[activeIndex] ?? seasons[0];

  if (!current) return null;

  const daylightPct = Math.round((current.daylightHours / 24) * 100);

  return (
    <div className="polar-glass overflow-hidden rounded-3xl p-5 sm:p-7">
      {/* Header + Interactive Slider Controls */}
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="liquid-pill mb-1.5 inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#38BDF8]">
            <Compass className="h-3.5 w-3.5" />
            <span>Austral Expedition Window (Nov – Mar)</span>
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
            Best Time to Visit Visual Planner
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-slate-200/90">
            Scrub across the five-month Antarctic tourism and science season to
            preview seasonal photography, solar daylight, sea-ice breakup,
            wildlife phases, and Drake Passage vs. Air-Cruise routes.
          </p>
        </div>

        {/* Month Selector Pills */}
        <div className="liquid-glass-tile flex flex-wrap items-center gap-1.5 rounded-2xl p-1.5">
          {seasons.map((season, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={season.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`relative rounded-xl px-3.5 py-2 font-mono text-xs font-bold tracking-wider transition ${
                  active ? "text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="season-month-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="liquid-pill absolute inset-0 rounded-xl !border-white/60 !bg-gradient-to-r !from-[#38BDF8]/45 !to-emerald-400/35 shadow-[0_0_24px_rgba(56,189,248,0.45)]"
                  />
                )}
                <span className="relative z-10">{season.shortMonth}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Range Scrubber */}
      <div className="liquid-glass-tile mb-7 rounded-2xl px-4 py-4 sm:px-6">
        <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-400 sm:text-[11px]">
          <span className="hidden sm:inline">Early Spring (Nov)</span>
          <span className="sm:hidden">Nov</span>
          <span className="text-center font-bold text-[#38BDF8]">
            Active: {current.month.toUpperCase()}
          </span>
          <span className="hidden sm:inline">Early Autumn (Mar)</span>
          <span className="sm:hidden">Mar</span>
        </div>
        <input
          type="range"
          min={0}
          max={seasons.length - 1}
          step={1}
          value={activeIndex}
          onChange={(e) => setActiveIndex(Number(e.target.value))}
          aria-label="Select Antarctic expedition month from November to March"
          className="polar-slider w-full"
        />
        <div className="mt-2 grid grid-cols-5 text-center font-mono text-[10px] text-slate-500">
          {seasons.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`transition ${
                idx === activeIndex
                  ? "font-bold text-[#38BDF8]"
                  : "hover:text-slate-300"
              }`}
            >
              {s.month}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Month Breakdown */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.24 }}
          className="space-y-6"
        >
          {/* Widescreen Seasonal Hero Banner Photo */}
          <div
            onClick={() =>
              onOpenLightbox({
                src: current.imageUrl,
                title: `${current.month} — ${current.phaseTitle}`,
                caption: current.imageCaption,
                tag: "AUSTRAL SEASON TELEMETRY",
              })
            }
            className="group relative h-60 w-full cursor-pointer overflow-hidden rounded-2xl border border-[#38BDF8]/25 sm:h-72 lg:h-80"
          >
            <SafeImage
              src={current.imageUrl}
              alt={`${current.month} Antarctica wildlife and landscape`}
              caption={current.imageCaption}
              fallbackTitle={`${current.month} — ${current.phaseTitle}`}
              className="h-full w-full"
              imgClassName="object-cover transition-transform duration-700 group-hover:scale-105"
              showExpandButton
              onExpand={() =>
                onOpenLightbox({
                  src: current.imageUrl,
                  title: `${current.month} — ${current.phaseTitle}`,
                  caption: current.imageCaption,
                  tag: "AUSTRAL SEASON TELEMETRY",
                })
              }
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B14] via-[#060B14]/45 to-transparent" />

            <div className="keep-light-text pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
              <div className="max-w-2xl">
                <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">
                  {current.month} Seasonal Field Visual
                </div>
                <h4 className="mt-1 text-xl font-extrabold text-[#F8FAFC] sm:text-2xl">
                  {current.phaseTitle}
                </h4>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#060B14]/75 px-3 py-1.5 font-mono text-[10px] text-slate-300 backdrop-blur-md">
                <Camera className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                <span className="max-w-[260px] truncate">
                  {current.imageCaption}
                </span>
              </div>
            </div>
          </div>

          {/* Phase Summary + Environmental Telemetry Metrics */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="liquid-glass-tile rounded-2xl p-5 lg:col-span-5">
              <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">
                {current.month} Operational Briefing
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {current.expeditionSummary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
              <div className="liquid-glass-tile rounded-2xl p-4">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  <ThermometerSnowflake className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Peninsula Temp</span>
                </div>
                <div className="font-mono text-lg font-bold leading-tight text-[#F8FAFC] sm:text-xl">
                  {current.peninsulaTempC[0]}° to {current.peninsulaTempC[1]}°C
                </div>
                <div className="mt-1 font-mono text-[10px] text-slate-300/80">
                  Interior: {current.interiorTempC[0]}° to{" "}
                  {current.interiorTempC[1]}°C
                </div>
              </div>

              <div className="liquid-glass-tile rounded-2xl p-4">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  <Sun className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Daylight</span>
                </div>
                <div className="font-mono text-xl font-bold text-[#F8FAFC]">
                  {current.daylightHours} hrs
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-amber-300"
                    style={{ width: `${daylightPct}%` }}
                  />
                </div>
              </div>

              <div className="liquid-glass-tile rounded-2xl p-4">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  <Waves className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Pack Ice Cover</span>
                </div>
                <div className="font-mono text-xl font-bold text-[#F8FAFC]">
                  {current.seaIceCoveragePct}%
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-sky-400"
                    style={{ width: `${current.seaIceCoveragePct}%` }}
                  />
                </div>
              </div>

              <div className="liquid-glass-tile rounded-2xl p-4">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                  <Compass className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Access Score</span>
                </div>
                <div className="font-mono text-xl font-bold text-emerald-300">
                  {current.accessibilityScore}/100
                </div>
                <div className="mt-1 text-[11px] leading-tight text-slate-200/90">
                  {current.accessibilityLabel}
                </div>
              </div>
            </div>
          </div>

          {/* Wildlife Highlights + Travel Routes Grid */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-emerald-300">
                <Binoculars className="h-4 w-4" />
                <span>Wildlife &amp; Biological Highlights</span>
              </div>
              <div className="space-y-2.5">
                {current.wildlifeHighlights.map((item) => (
                  <div
                    key={item.title}
                    className="liquid-glass-tile rounded-2xl p-4 transition hover:border-emerald-300/45"
                  >
                    <h5 className="font-semibold text-[#F8FAFC]">
                      {item.title}
                    </h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200/90">
                      {item.detail}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.species.map((sp) => (
                        <span
                          key={sp}
                          className="rounded-full border border-emerald-300/35 bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-200"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                <Ship className="h-4 w-4" />
                <span>Voyage Corridors &amp; Transit Risk</span>
              </div>
              <div className="space-y-3">
                {current.routes.map((route) => {
                  const isAir = route.name.toLowerCase().includes("air");
                  const isHighSwell =
                    route.swellRisk === "High" || route.swellRisk === "Extreme";

                  return (
                    <div
                      key={route.name}
                      className="liquid-glass-tile rounded-2xl p-4 transition hover:border-white/40"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 text-[#38BDF8]">
                            {isAir ? (
                              <Plane className="h-4 w-4" />
                            ) : (
                              <Ship className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <h5 className="text-sm font-bold text-[#F8FAFC]">
                              {route.name}
                            </h5>
                            <div className="font-mono text-[11px] text-slate-400">
                              {route.origin} · {route.transitTime}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                              isHighSwell
                                ? "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]"
                                : "border-emerald-400/35 bg-emerald-400/10 text-emerald-300"
                            }`}
                          >
                            {isHighSwell && (
                              <AlertTriangle className="h-3 w-3" />
                            )}
                            Swell: {route.swellRisk}
                          </span>
                          {route.recommended && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#38BDF8]">
                              <CheckCircle2 className="h-3 w-3" />
                              Prime
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                        {route.notes}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
