"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  MapPin,
  Mountain,
  Calendar,
  Users,
  FlaskConical,
  Ship,
  Sparkles,
  Navigation,
  ShieldAlert,
  Compass,
  Camera,
} from "lucide-react";
import type { AtlasSelection } from "@/types/antarctica";
import { formatTelemetryCoords } from "@/lib/polarUtils";
import { LiveWeatherWidget } from "@/components/LiveWeatherWidget";
import { SafeImage, type LightboxPayload } from "@/components/SafeImage";

interface StationDrawerProps {
  selection: AtlasSelection | null;
  onClose: () => void;
  onFlyToSelection: (selection: AtlasSelection) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
}

export function StationDrawer({
  selection,
  onClose,
  onFlyToSelection,
  onOpenLightbox,
}: StationDrawerProps) {
  useEffect(() => {
    if (!selection) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selection, onClose]);

  return (
    <AnimatePresence>
      {selection && (
        <>
          <motion.div
            key="dossier-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#02050B]/65 backdrop-blur-[2px]"
          />

          <motion.aside
            key={`dossier-panel-${selection.data.id}`}
            initial={{ x: "100%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.5 }}
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
            role="dialog"
            aria-modal="true"
            aria-label="Expedition Dossier"
            className="polar-glass-strong fixed right-0 top-0 z-50 flex h-[100dvh] w-full max-w-xl flex-col shadow-[-24px_0_60px_rgba(0,0,0,0.7)]"
          >
            {selection.kind === "station" ? (
              <StationDossierContent
                selection={selection}
                onClose={onClose}
                onFlyToSelection={onFlyToSelection}
                onOpenLightbox={onOpenLightbox}
              />
            ) : (
              <AttractionDossierContent
                selection={selection}
                onClose={onClose}
                onFlyToSelection={onFlyToSelection}
                onOpenLightbox={onOpenLightbox}
              />
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function StationDossierContent({
  selection,
  onClose,
  onFlyToSelection,
  onOpenLightbox,
}: {
  selection: Extract<AtlasSelection, { kind: "station" }>;
  onClose: () => void;
  onFlyToSelection: (sel: AtlasSelection) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
}) {
  const station = selection.data;
  const coords = formatTelemetryCoords({ lat: station.lat, lng: station.lng });
  const isYearRound = station.status === "Year-Round";
  const winterPct =
    station.summerPop > 0
      ? Math.round((station.winterPop / station.summerPop) * 100)
      : 0;

  return (
    <>
      {/* Hero Cover Banner Photo + Header Overlay */}
      <div className="relative h-44 shrink-0 overflow-hidden border-b border-[#38BDF8]/25 sm:h-52">
        <SafeImage
          src={station.imageUrl}
          alt={station.name}
          caption={station.imageCaption}
          fallbackTitle={station.name}
          fallbackTag={`${station.country} · ${station.status}`}
          className="h-full w-full cursor-pointer"
          imgClassName="object-cover transition-transform duration-500 hover:scale-105"
          showExpandButton
          onExpand={() =>
            onOpenLightbox({
              src: station.imageUrl,
              title: station.name,
              caption: station.imageCaption,
              tag: `${station.flag} ${station.country} · ${coords.latStr} ${coords.lngStr}`,
            })
          }
          priority
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B14] via-[#060B14]/45 to-transparent" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="keep-light-text absolute left-4 top-3 z-20 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#060B14]/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-200 backdrop-blur-md transition hover:border-[#38BDF8]/60 hover:text-white"
          aria-label="Close dossier"
        >
          <X className="h-3.5 w-3.5" />
          <span>Close</span>
        </button>

        {/* Bottom Title Overlay */}
        <div className="keep-light-text pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-3.5 sm:px-6">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-lg leading-none" aria-hidden="true">
              {station.flag}
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
              {station.country}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                isYearRound
                  ? "border-[#38BDF8]/50 bg-[#060B14]/75 text-[#38BDF8]"
                  : "border-[#F59E0B]/50 bg-[#060B14]/75 text-[#F59E0B]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isYearRound ? "bg-[#38BDF8]" : "bg-[#F59E0B]"
                }`}
              />
              {station.status}
            </span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-2xl">
            {station.name}
          </h2>
          <p className="text-xs text-slate-300">
            {station.region} · {station.operator}
          </p>
        </div>
      </div>

      {/* Photo Attribution Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-white/[0.04] px-5 py-2 font-mono text-[10px] text-slate-300 sm:px-6">
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          <Camera className="h-3 w-3 shrink-0 text-[#38BDF8]" />
          <span className="truncate">{station.imageCaption}</span>
        </span>
        <button
          type="button"
          onClick={() =>
            onOpenLightbox({
              src: station.imageUrl,
              title: station.name,
              caption: station.imageCaption,
              tag: `${station.flag} ${station.country}`,
            })
          }
          className="shrink-0 text-[#7DD3FC] hover:underline"
        >
          Full Photo
        </button>
      </div>

      {/* Scrollable Body */}
      <div
        data-lenis-prevent
        className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="polar-glass rounded-xl p-3">
            <div className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <MapPin className="h-3 w-3 text-[#38BDF8]" />
              <span>Latitude</span>
            </div>
            <div className="font-mono text-xs font-bold text-[#F8FAFC]">
              {coords.latStr}
            </div>
          </div>
          <div className="polar-glass rounded-xl p-3">
            <div className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <Compass className="h-3 w-3 text-[#38BDF8]" />
              <span>Longitude</span>
            </div>
            <div className="font-mono text-xs font-bold text-[#F8FAFC]">
              {coords.lngStr}
            </div>
          </div>
          <div className="polar-glass rounded-xl p-3">
            <div className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <Mountain className="h-3 w-3 text-[#38BDF8]" />
              <span>Elevation</span>
            </div>
            <div className="font-mono text-sm font-bold text-[#F8FAFC]">
              {station.elevationM.toLocaleString()} m
            </div>
          </div>
          <div className="polar-glass rounded-xl p-3">
            <div className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <Calendar className="h-3 w-3 text-[#38BDF8]" />
              <span>Established</span>
            </div>
            <div className="font-mono text-sm font-bold text-[#F8FAFC]">
              {station.establishedYear}
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#38BDF8]">
            Surface Weather Telemetry
          </h3>
          <LiveWeatherWidget
            locationId={station.id}
            coordinates={{ lat: station.lat, lng: station.lng }}
            baseline={station.climatologyBaseline}
          />
        </div>

        <div className="polar-glass rounded-xl p-4">
          <h3 className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#38BDF8]">
            Expedition Briefing
          </h3>
          <p className="text-sm leading-relaxed text-slate-200">
            {station.description}
          </p>
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#38BDF8]/25 bg-[#38BDF8]/8 p-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
            <p className="text-xs leading-relaxed text-sky-100">
              <span className="font-semibold text-[#38BDF8]">Key Milestone: </span>
              {station.notableFact}
            </p>
          </div>
        </div>

        <div className="polar-glass rounded-xl p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#38BDF8]">
              <Users className="h-3.5 w-3.5" />
              <span>Personnel Capacity</span>
            </h3>
            <span className="font-mono text-xs text-slate-400">
              Winter Crew Ratio: {winterPct}%
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="liquid-glass-tile rounded-xl p-3">
              <div className="font-mono text-[10px] uppercase text-slate-300">
                Peak Austral Summer
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-[#F8FAFC]">
                {station.summerPop}{" "}
                <span className="text-xs font-normal text-slate-300">berths</span>
              </div>
            </div>
            <div className="liquid-glass-tile rounded-xl p-3">
              <div className="font-mono text-[10px] uppercase text-slate-300">
                Overwinter Crew
              </div>
              <div className="mt-0.5 font-mono text-xl font-bold text-[#F8FAFC]">
                {station.winterPop > 0 ? station.winterPop : "0 (Uncrewed)"}
              </div>
            </div>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-sky-300 transition-all duration-500"
              style={{
                width: `${Math.max(winterPct, station.winterPop > 0 ? 8 : 0)}%`,
              }}
            />
          </div>
        </div>

        <div className="polar-glass rounded-xl p-4">
          <h3 className="mb-2.5 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#38BDF8]">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Primary Research Disciplines</span>
          </h3>
          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {station.researchFocus.map((focus) => (
              <span
                key={focus}
                className="rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#38BDF8]"
              >
                {focus}
              </span>
            ))}
          </div>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {station.primaryFields.map((field) => (
              <li key={field} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                <span>{field}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="polar-glass rounded-xl p-4">
          <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#38BDF8]">
            <Ship className="h-3.5 w-3.5" />
            <span>Resupply &amp; Access Logistics</span>
          </h3>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {station.resupplyLogistics.methods.map((method) => (
              <span
                key={method}
                className="rounded-md border border-slate-700 bg-slate-900/90 px-2 py-1 font-mono text-[11px] text-slate-200"
              >
                {method}
              </span>
            ))}
          </div>
          <p className="mb-2 font-mono text-[11px] text-sky-300">
            Gateway: {station.resupplyLogistics.nearestAirfieldOrPort}
          </p>
          <p className="text-xs leading-relaxed text-slate-300">
            {station.resupplyLogistics.summary}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/15 bg-white/[0.04] px-5 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3.5 backdrop-blur-xl sm:px-6">
        <button
          type="button"
          onClick={() => onFlyToSelection(selection)}
          className="liquid-pill inline-flex flex-1 items-center justify-center gap-2 rounded-full !border-[#38BDF8]/55 !bg-[#38BDF8]/20 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-100 hover:text-white"
        >
          <Navigation className="h-3.5 w-3.5" />
          <span>Center Polar Globe</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="liquid-pill rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider text-slate-200 hover:text-white"
        >
          Close
        </button>
      </div>
    </>
  );
}

function AttractionDossierContent({
  selection,
  onClose,
  onFlyToSelection,
  onOpenLightbox,
}: {
  selection: Extract<AtlasSelection, { kind: "attraction" }>;
  onClose: () => void;
  onFlyToSelection: (sel: AtlasSelection) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
}) {
  const attraction = selection.data;
  const coords = formatTelemetryCoords({
    lat: attraction.lat,
    lng: attraction.lng,
  });

  return (
    <>
      <div className="relative h-44 shrink-0 overflow-hidden border-b border-emerald-400/25 sm:h-52">
        <SafeImage
          src={attraction.imageUrl}
          alt={attraction.name}
          caption={attraction.imageCaption}
          fallbackTitle={attraction.name}
          fallbackTag={attraction.category}
          className="h-full w-full cursor-pointer"
          imgClassName="object-cover transition-transform duration-500 hover:scale-105"
          showExpandButton
          onExpand={() =>
            onOpenLightbox({
              src: attraction.imageUrl,
              title: attraction.name,
              caption: attraction.imageCaption,
              tag: `${attraction.category} · ${attraction.region}`,
            })
          }
          priority
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B14] via-[#060B14]/45 to-transparent" />

        <button
          type="button"
          onClick={onClose}
          className="keep-light-text absolute left-4 top-3 z-20 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#060B14]/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-200 backdrop-blur-md transition hover:border-emerald-400/60 hover:text-white"
          aria-label="Close dossier"
        >
          <X className="h-3.5 w-3.5" />
          <span>Close</span>
        </button>

        <div className="keep-light-text pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-3.5 sm:px-6">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-[#060B14]/75 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {attraction.category}
            </span>
            <span className="font-mono text-xs text-slate-200">
              {attraction.region}
            </span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-2xl">
            {attraction.name}
          </h2>
          <p className="font-mono text-xs text-emerald-300/90">
            {attraction.elevationOrDepthLabel}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-white/15 bg-white/[0.04] px-5 py-2 font-mono text-[10px] text-slate-300 sm:px-6">
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          <Camera className="h-3 w-3 shrink-0 text-emerald-400" />
          <span className="truncate">{attraction.imageCaption}</span>
        </span>
        <button
          type="button"
          onClick={() =>
            onOpenLightbox({
              src: attraction.imageUrl,
              title: attraction.name,
              caption: attraction.imageCaption,
              tag: attraction.category,
            })
          }
          className="shrink-0 text-emerald-400 hover:underline"
        >
          Full Photo
        </button>
      </div>

      <div
        data-lenis-prevent
        className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div className="polar-glass rounded-xl p-3">
            <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Coordinates
            </div>
            <div className="font-mono text-xs font-bold text-[#F8FAFC]">
              {coords.latStr}
            </div>
            <div className="font-mono text-xs text-slate-300">
              {coords.lngStr}
            </div>
          </div>
          <div className="polar-glass rounded-xl p-3">
            <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Peak Window
            </div>
            <div className="font-mono text-xs font-bold text-emerald-300">
              {attraction.bestMonths}
            </div>
          </div>
          <div className="polar-glass col-span-2 rounded-xl p-3 sm:col-span-1">
            <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Access Mode
            </div>
            <div className="text-xs font-semibold text-[#F8FAFC]">
              {attraction.accessibility}
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
            Live Site Conditions
          </h3>
          <LiveWeatherWidget
            locationId={attraction.id}
            coordinates={{ lat: attraction.lat, lng: attraction.lng }}
            baseline={attraction.climatologyBaseline}
          />
        </div>

        <div className="polar-glass rounded-xl p-4">
          <h3 className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
            Landmark Overview
          </h3>
          <p className="text-sm leading-relaxed text-slate-200">
            {attraction.summary}
          </p>
        </div>

        <div className="polar-glass rounded-xl p-4">
          <h3 className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
            Expedition Highlights
          </h3>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
            {attraction.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/8 p-4">
          <h3 className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>IAATO &amp; Antarctic Treaty Protocol</span>
          </h3>
          <p className="text-xs leading-relaxed text-emerald-50/90">
            {attraction.visitorProtocol}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/15 bg-white/[0.04] px-5 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3.5 backdrop-blur-xl sm:px-6">
        <button
          type="button"
          onClick={() => onFlyToSelection(selection)}
          className="liquid-pill inline-flex flex-1 items-center justify-center gap-2 rounded-full !border-emerald-300/55 !bg-emerald-400/20 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-100 hover:text-white"
        >
          <Navigation className="h-3.5 w-3.5" />
          <span>Center on Globe</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="liquid-pill rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider text-slate-200 hover:text-white"
        >
          Close
        </button>
      </div>
    </>
  );
}
