"use client";

import React, { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Compass, Radio, ShieldAlert } from "lucide-react";
import type {
  AtlasSelection,
  Attraction,
  LogisticsDataset,
  PinFilterMode,
  ResearchStation,
  SeasonMonth,
} from "@/types/antarctica";
import { computeDatasetTelemetry } from "@/lib/polarUtils";
import { useAtlasTheme } from "@/lib/themeStore";
import { useSmoothScroll } from "@/lib/useSmoothScroll";
import { TelemetryHud } from "@/components/TelemetryHud";
import { StationsDirectory } from "@/components/StationsDirectory";
import { AttractionsGrid } from "@/components/AttractionsGrid";
import { SeasonTimeline } from "@/components/SeasonTimeline";
import { LogisticsShowcase } from "@/components/LogisticsShowcase";
import { StationDrawer } from "@/components/StationDrawer";
import { ImageLightbox } from "@/components/ImageLightbox";
import { AuroraBackground } from "@/components/AuroraBackground";
import type { LightboxPayload } from "@/components/SafeImage";

const PolarGlobe = dynamic(
  () => import("@/components/PolarGlobe").then((mod) => mod.PolarGlobe),
  {
    ssr: false,
    loading: () => (
      <div className="polar-glass flex h-[420px] w-full items-center justify-center rounded-[28px] sm:h-[540px] md:h-[580px] lg:h-[560px] xl:h-[600px] 2xl:h-[680px]">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-white/25 border-t-[#38BDF8]" />
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8]">
            Initializing Polar 3D WebGL Telemetry...
          </p>
        </div>
      </div>
    ),
  }
);

interface AntarcticaAtlasAppProps {
  stations: ResearchStation[];
  attractions: Attraction[];
  seasons: SeasonMonth[];
  logistics: LogisticsDataset;
}

const FEATURED_WAYPOINTS = [
  { id: "amundsen-scott", label: "South Pole (90°S)" },
  { id: "bharati", label: "🇮🇳 Bharati" },
  { id: "maitri", label: "🇮🇳 Maitri" },
  { id: "showa", label: "🇯🇵 Showa" },
  { id: "esperanza", label: "🇦🇷 Esperanza" },
  { id: "concordia", label: "🇫🇷🇮🇹 Concordia" },
  { id: "mount-erebus", label: "🌋 Mt. Erebus" },
  { id: "lemaire-channel", label: "🧊 Lemaire Channel" },
];

export function AntarcticaAtlasApp({
  stations,
  attractions,
  seasons,
  logistics,
}: AntarcticaAtlasAppProps) {
  const [selectedItem, setSelectedItem] = useState<AtlasSelection | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [pinFilter, setPinFilter] = useState<PinFilterMode>("all");
  const [syncToGlobe, setSyncToGlobe] = useState<boolean>(false);
  const [filteredStations, setFilteredStations] =
    useState<ResearchStation[]>(stations);
  const [flyTrigger, setFlyTrigger] = useState<number>(0);
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);
  const [theme, setTheme] = useAtlasTheme();
  const { scrollToElement } = useSmoothScroll(drawerOpen || Boolean(lightbox));

  const telemetry = useMemo(
    () => computeDatasetTelemetry(stations),
    [stations]
  );

  const globeItems = useMemo<AtlasSelection[]>(() => {
    const activeStations = syncToGlobe ? filteredStations : stations;
    const stationItems: AtlasSelection[] = activeStations.map((data) => ({
      kind: "station",
      data,
    }));
    const attractionItems: AtlasSelection[] = attractions.map((data) => ({
      kind: "attraction",
      data,
    }));
    return [...stationItems, ...attractionItems];
  }, [stations, filteredStations, attractions, syncToGlobe]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      scrollToElement(sectionId);
    },
    [scrollToElement]
  );

  const handleSelectGlobePin = useCallback((item: AtlasSelection) => {
    setSelectedItem(item);
    setDrawerOpen(true);
    setFlyTrigger((c) => c + 1);
  }, []);

  const handleSelectStation = useCallback(
    (station: ResearchStation, openDrawer: boolean) => {
      const sel: AtlasSelection = { kind: "station", data: station };
      setSelectedItem(sel);
      setFlyTrigger((c) => c + 1);
      if (openDrawer) {
        setDrawerOpen(true);
      } else {
        setDrawerOpen(false);
        scrollToSection("hero-globe");
      }
    },
    [scrollToSection]
  );

  const handleSelectAttraction = useCallback(
    (attraction: Attraction, openDrawer: boolean) => {
      const sel: AtlasSelection = { kind: "attraction", data: attraction };
      setSelectedItem(sel);
      setFlyTrigger((c) => c + 1);
      if (openDrawer) {
        setDrawerOpen(true);
      } else {
        setDrawerOpen(false);
        scrollToSection("hero-globe");
      }
    },
    [scrollToSection]
  );

  const handleFeaturedWaypointClick = (id: string) => {
    const st = stations.find((s) => s.id === id);
    if (st) {
      handleSelectStation(st, true);
      return;
    }
    const attr = attractions.find((a) => a.id === id);
    if (attr) {
      handleSelectAttraction(attr, true);
    }
  };

  return (
    <div className="polar-grid-bg relative min-h-screen flex flex-col">
      <AuroraBackground theme={theme} />
      <TelemetryHud
        telemetry={telemetry}
        onJumpSection={scrollToSection}
        theme={theme}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1600px] flex-1 space-y-16 px-4 py-6 sm:px-6 lg:space-y-24 lg:py-8">
        {/* Section A: Hero & Interactive 3D Polar Globe */}
        <section id="hero-globe" className="scroll-mt-24 space-y-4">
          <PolarGlobe
            items={globeItems}
            selectedItem={selectedItem}
            pinFilter={pinFilter}
            onPinFilterChange={setPinFilter}
            onSelectItem={handleSelectGlobePin}
            flyTrigger={flyTrigger}
          />

          <div className="polar-glass flex flex-col gap-2.5 rounded-3xl px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
              <Compass className="h-4 w-4 shrink-0 text-[#38BDF8]" />
              <span>Quick Fly-To Waypoints:</span>
            </div>
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
              {FEATURED_WAYPOINTS.map((wp) => {
                const active = selectedItem?.data.id === wp.id;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => handleFeaturedWaypointClick(wp.id)}
                    className={`liquid-pill min-h-[32px] shrink-0 rounded-full px-3.5 py-1 font-mono text-[11px] font-medium ${
                      active
                        ? "!border-[#38BDF8]/80 !bg-[#38BDF8]/25 text-white shadow-[0_0_20px_rgba(56,189,248,0.35)]"
                        : "text-slate-100 hover:text-white"
                    }`}
                  >
                    {wp.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section B: International Research Stations Explorer */}
        <StationsDirectory
          stations={stations}
          selectedId={selectedItem?.data.id ?? null}
          onSelectStation={handleSelectStation}
          syncToGlobe={syncToGlobe}
          onToggleSyncToGlobe={setSyncToGlobe}
          onFilteredStationsChange={setFilteredStations}
          onOpenLightbox={setLightbox}
        />

        {/* Section C: Landmarks & Tourist Season Planner */}
        <section id="season-landmarks" className="scroll-mt-24 space-y-12">
          <AttractionsGrid
            attractions={attractions}
            selectedId={selectedItem?.data.id ?? null}
            onSelectAttraction={handleSelectAttraction}
            onOpenLightbox={setLightbox}
          />
          <SeasonTimeline
            seasons={seasons}
            onOpenLightbox={setLightbox}
          />
        </section>

        {/* Section D: Expedition Logistics & Gear Showcase */}
        <section id="expedition-logistics" className="scroll-mt-24 space-y-6">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#38BDF8]">
              <Radio className="h-3.5 w-3.5" />
              <span>Polar Field Engineering &amp; Survival</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-3xl">
              Expedition Logistics &amp; Extreme Cold Gear
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              How modern scientific agencies and IAATO expedition operators
              penetrate pack ice, haul fuel trains across 4,000 m domes, and
              keep electronics alive below -40 °C.
            </p>
          </div>
          <LogisticsShowcase data={logistics} onOpenLightbox={setLightbox} />
        </section>
      </main>

      <footer className="liquid-chrome-bar relative z-10 mt-16 border-t px-4 py-8 backdrop-blur-2xl backdrop-saturate-[185%] sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-sm font-bold tracking-[0.2em] text-[#F8FAFC]">
              <span>
                ANTARCTICA <span className="text-[#38BDF8]">X</span> ATLAS
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Dedicated to peaceful international polar science under the
              Antarctic Treaty System (1959). Live weather via Open-Meteo &amp;
              field photography via Wikimedia Commons.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-medium text-slate-200">
                Antarctica X Atlas · Developed by{" "}
                <strong className="font-semibold text-[#F8FAFC]">
                  Sagar Sengupta
                </strong>
              </span>
              <a
                href="https://github.com/Sagarsen2003"
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-[#F8FAFC] hover:text-[#38BDF8]"
                aria-label="Visit Sagar Sengupta GitHub profile"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-3.5 w-3.5 text-[#38BDF8]"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>GitHub · @Sagarsen2003</span>
              </a>
            </div>
          </div>
          <div className="liquid-glass-tile flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 font-mono text-[11px] text-slate-200">
            <ShieldAlert className="h-4 w-4 text-[#38BDF8]" />
            <span>
              {telemetry.activeStations} Stations · {attractions.length}{" "}
              Landmarks · 61 Verified Photos
            </span>
          </div>
        </div>
      </footer>

      {/* Slide-Over Expedition Dossier Drawer */}
      <StationDrawer
        selection={drawerOpen ? selectedItem : null}
        onClose={() => setDrawerOpen(false)}
        onFlyToSelection={(sel) => {
          setSelectedItem(sel);
          setFlyTrigger((c) => c + 1);
          scrollToSection("hero-globe");
        }}
        onOpenLightbox={setLightbox}
      />

      {/* Full-Screen Image Lightbox Modal */}
      <ImageLightbox
        payload={lightbox}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
