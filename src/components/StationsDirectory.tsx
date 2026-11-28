"use client";

import React, { useMemo, useState } from "react";
import {
  FileText,
  Navigation,
  Users,
  Mountain,
  Calendar,
  Building2,
  Link2,
} from "lucide-react";
import type {
  OperatingStatus,
  ResearchFocus,
  ResearchStation,
} from "@/types/antarctica";
import { formatLatLng } from "@/lib/polarUtils";
import { FilterBar, type CountryOption } from "@/components/FilterBar";
import { SafeImage, type LightboxPayload } from "@/components/SafeImage";

interface StationsDirectoryProps {
  stations: ResearchStation[];
  selectedId: string | null;
  onSelectStation: (station: ResearchStation, openDrawer: boolean) => void;
  syncToGlobe: boolean;
  onToggleSyncToGlobe: (val: boolean) => void;
  onFilteredStationsChange: (filtered: ResearchStation[]) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
}

export function StationsDirectory({
  stations,
  selectedId,
  onSelectStation,
  syncToGlobe,
  onToggleSyncToGlobe,
  onFilteredStationsChange,
  onOpenLightbox,
}: StationsDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState<"All" | OperatingStatus>("All");
  const [selectedFocus, setSelectedFocus] = useState<"All" | ResearchFocus>("All");

  const countries = useMemo<CountryOption[]>(() => {
    const map = new Map<string, { flag: string; count: number }>();
    for (const st of stations) {
      const existing = map.get(st.country);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(st.country, { flag: st.flag, count: 1 });
      }
    }
    return Array.from(map.entries())
      .map(([country, info]) => ({
        country,
        flag: info.flag,
        count: info.count,
      }))
      .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country));
  }, [stations]);

  const { yearRoundCount, summerOnlyCount } = useMemo(() => {
    let yr = 0;
    let so = 0;
    for (const s of stations) {
      if (s.status === "Year-Round") yr += 1;
      else so += 1;
    }
    return { yearRoundCount: yr, summerOnlyCount: so };
  }, [stations]);

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations.filter((station) => {
      if (selectedCountry !== "All" && station.country !== selectedCountry) {
        return false;
      }
      if (selectedStatus !== "All" && station.status !== selectedStatus) {
        return false;
      }
      if (
        selectedFocus !== "All" &&
        !station.researchFocus.includes(selectedFocus)
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          station.name,
          station.country,
          station.region,
          station.operator,
          station.description,
          station.logistics,
          ...station.primaryFields,
          ...station.researchFocus,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [stations, searchQuery, selectedCountry, selectedStatus, selectedFocus]);

  React.useEffect(() => {
    onFilteredStationsChange(filteredStations);
  }, [filteredStations, onFilteredStationsChange]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCountry("All");
    setSelectedStatus("All");
    setSelectedFocus("All");
  };

  return (
    <section id="stations-directory" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#38BDF8]">
            <Building2 className="h-3.5 w-3.5" />
            <span>International Scientific Outposts</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-3xl">
            Research Stations Explorer
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Filter {stations.length} active Antarctic stations across{" "}
            {countries.length} national programs. Inspect field photography,
            station dossiers, and live Open-Meteo surface telemetry.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleSyncToGlobe(!syncToGlobe)}
          className={`liquid-pill inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-full px-4 py-2 font-mono text-xs font-semibold sm:self-auto ${
            syncToGlobe
              ? "!border-[#38BDF8]/80 !bg-[#38BDF8]/25 text-white shadow-[0_0_20px_rgba(56,189,248,0.3)]"
              : "text-slate-100 hover:text-white"
          }`}
        >
          <Link2 className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>Map Sync: {syncToGlobe ? "ON" : "ALL PINS"}</span>
        </button>
      </div>

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCountry={selectedCountry}
        onCountryChange={setSelectedCountry}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedFocus={selectedFocus}
        onFocusChange={setSelectedFocus}
        countries={countries}
        totalCount={stations.length}
        filteredCount={filteredStations.length}
        yearRoundCount={yearRoundCount}
        summerOnlyCount={summerOnlyCount}
        onResetFilters={handleResetFilters}
      />

      {filteredStations.length === 0 ? (
        <div className="polar-glass flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
          <p className="font-mono text-sm font-semibold text-[#F8FAFC]">
            NO MATCHING TELEMETRY STATIONS FOUND
          </p>
          <p className="mt-1.5 max-w-md text-xs text-slate-300">
            No stations match the current combination of country, operational
            status, and research keywords.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="liquid-pill mt-4 rounded-full px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-white"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredStations.map((station) => {
            const isSelected = selectedId === station.id;
            const isYearRound = station.status === "Year-Round";
            return (
              <article
                key={station.id}
                style={{ contain: "layout style" }}
                className={`polar-glass group flex flex-col justify-between overflow-hidden rounded-3xl transition-colors duration-200 ${
                  isSelected
                    ? "!border-[#38BDF8]/80 shadow-[0_0_36px_rgba(56,189,248,0.28)]"
                    : "hover:!border-white/40"
                }`}
              >
                <div>
                  {/* Cover Photo with Lightbox Trigger */}
                  <div
                    onClick={() =>
                      onOpenLightbox({
                        src: station.imageUrl,
                        title: station.name,
                        caption: station.imageCaption,
                        tag: `${station.flag} ${station.country} · ${station.status}`,
                      })
                    }
                    className="relative h-44 w-full cursor-pointer overflow-hidden border-b border-white/15"
                  >
                    <SafeImage
                      src={station.imageUrl}
                      alt={station.name}
                      caption={station.imageCaption}
                      fallbackTitle={station.name}
                      fallbackTag={`${station.country} · ${station.status}`}
                      className="h-full w-full"
                      imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                      showExpandButton
                      onExpand={() =>
                        onOpenLightbox({
                          src: station.imageUrl,
                          title: station.name,
                          caption: station.imageCaption,
                          tag: `${station.flag} ${station.country} · ${station.status}`,
                        })
                      }
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent" />

                    {/* Top-Left Country & Status Badges */}
                    <div className="keep-light-text pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5">
                        <span className="text-base leading-none" aria-hidden="true">
                          {station.flag}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-white">
                          {station.country}
                        </span>
                      </div>

                      <span
                        className={`liquid-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                          isYearRound
                            ? "!border-[#38BDF8]/55 text-[#7DD3FC]"
                            : "!border-[#F59E0B]/55 text-[#FCD34D]"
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
                  </div>

                  {/* Card Body */}
                  <div className="p-5 pb-0">
                    <h3 className="text-lg font-bold tracking-tight text-[#F8FAFC] transition group-hover:text-[#38BDF8]">
                      {station.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-300/80">
                      {station.region}
                    </p>

                    {/* Monospace Telemetry Strip */}
                    <div className="liquid-glass-tile mt-3.5 grid grid-cols-3 gap-2 rounded-2xl p-2.5 font-mono text-[11px]">
                      <div className="min-w-0">
                        <div className="text-[9px] uppercase text-slate-300/75">
                          Coords
                        </div>
                        <div className="truncate font-semibold text-white">
                          {formatLatLng({ lat: station.lat, lng: station.lng })}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-[9px] uppercase text-slate-300/75">
                          <Mountain className="h-2.5 w-2.5" />
                          <span>Elev</span>
                        </div>
                        <div className="font-semibold text-white">
                          {station.elevationM.toLocaleString()} m
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-[9px] uppercase text-slate-300/75">
                          <Calendar className="h-2.5 w-2.5" />
                          <span>Est</span>
                        </div>
                        <div className="font-semibold text-white">
                          {station.establishedYear}
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-200/90">
                      {station.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {station.researchFocus.map((focus) => (
                        <span
                          key={focus}
                          className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] text-sky-100"
                        >
                          {focus}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Capacity + Actions */}
                <div className="p-5 pt-4">
                  <div className="border-t border-white/15 pt-3.5">
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#38BDF8]" />
                        Summer:{" "}
                        <strong className="text-white">
                          {station.summerPop}
                        </strong>
                      </span>
                      <span>
                        Winter:{" "}
                        <strong className="text-white">
                          {station.winterPop}
                        </strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectStation(station, true)}
                        className="liquid-pill inline-flex items-center justify-center gap-1.5 rounded-full !border-[#38BDF8]/50 !bg-[#38BDF8]/20 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-100 hover:text-white"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Dossier</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectStation(station, false)}
                        className="liquid-pill inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-100 hover:text-white"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>Fly Globe</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
