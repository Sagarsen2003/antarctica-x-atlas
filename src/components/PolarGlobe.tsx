"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { GlobeInstance } from "globe.gl";
import {
  Compass,
  Globe2,
  Map as MapIcon,
  Minus,
  Plus,
  RotateCw,
  Crosshair,
  Sparkles,
} from "lucide-react";
import type { AtlasSelection, PinFilterMode } from "@/types/antarctica";
import {
  buildPolarSvgCoastlinePaths,
  generatePolarGlobeTextureDataUrl,
  getPinCategoryLabel,
  getPinColor,
  projectSouthPoleStereographic,
} from "@/lib/polarGlobeMap";
import { formatLatLng } from "@/lib/polarUtils";
import { SafeImage } from "@/components/SafeImage";

interface PolarGlobeProps {
  items: AtlasSelection[];
  selectedItem: AtlasSelection | null;
  pinFilter: PinFilterMode;
  onPinFilterChange: (mode: PinFilterMode) => void;
  onSelectItem: (item: AtlasSelection) => void;
  flyTrigger: number;
}

interface GlobePointDatum {
  id: string;
  lat: number;
  lng: number;
  color: string;
  radius: number;
  altitude: number;
  item: AtlasSelection;
}

interface GlobeRingDatum {
  lat: number;
  lng: number;
  color: string;
  maxR: number;
  propagationSpeed: number;
  repeatPeriod: number;
}

const EARTH_BLUE_MARBLE =
  "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg";
const EARTH_TOPOLOGY =
  "https://unpkg.com/three-globe/example/img/earth-topology.png";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function PolarGlobe({
  items,
  selectedItem,
  pinFilter,
  onPinFilterChange,
  onSelectItem,
  flyTrigger,
}: PolarGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const globeRef = useRef<GlobeInstance | null>(null);
  const onSelectRef = useRef(onSelectItem);

  useEffect(() => {
    onSelectRef.current = onSelectItem;
  }, [onSelectItem]);

  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [hoveredItem, setHoveredItem] = useState<AtlasSelection | null>(null);
  const [svgZoom, setSvgZoom] = useState<number>(1);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (pinFilter === "all") return true;
      if (pinFilter === "attractions") return item.kind === "attraction";
      if (pinFilter === "year-round") {
        return item.kind === "station" && item.data.status === "Year-Round";
      }
      if (pinFilter === "summer-only") {
        return item.kind === "station" && item.data.status === "Summer-Only";
      }
      return true;
    });
  }, [items, pinFilter]);

  const pointsData = useMemo<GlobePointDatum[]>(() => {
    return visibleItems.map((item, idx) => {
      const isSelected = selectedItem?.data.id === item.data.id;
      const baseAlt =
        item.kind === "attraction"
          ? 0.055
          : item.data.status === "Year-Round"
          ? 0.045
          : 0.062;
      const stagger = (idx % 3) * 0.008;

      return {
        id: item.data.id,
        lat: item.data.lat,
        lng: item.data.lng,
        color: isSelected ? "#F8FAFC" : getPinColor(item),
        radius: isSelected ? 0.65 : item.kind === "attraction" ? 0.45 : 0.42,
        altitude: isSelected ? 0.13 : baseAlt + stagger,
        item,
      };
    });
  }, [visibleItems, selectedItem]);

  const ringsData = useMemo<GlobeRingDatum[]>(() => {
    if (selectedItem) {
      return [
        {
          lat: selectedItem.data.lat,
          lng: selectedItem.data.lng,
          color: getPinColor(selectedItem),
          maxR: 6,
          propagationSpeed: 2.2,
          repeatPeriod: 1100,
        },
      ];
    }

    const beaconIds = new Set([
      "amundsen-scott",
      "bharati",
      "mcmurdo",
      "mount-erebus",
    ]);
    return visibleItems
      .filter((item) => beaconIds.has(item.data.id))
      .map((item) => ({
        lat: item.data.lat,
        lng: item.data.lng,
        color: getPinColor(item),
        maxR: 3.4,
        propagationSpeed: 1.4,
        repeatPeriod: 1800,
      }));
  }, [visibleItems, selectedItem]);

  // Initialize 3D Globe.gl instance cleanly on client
  useEffect(() => {
    if (viewMode !== "3d") return;
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let instance: GlobeInstance | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;

    const initGlobe = async () => {
      try {
        const GlobeModule = await import("globe.gl");
        const Globe = GlobeModule.default;
        if (disposed || !container) return;

        const width = container.clientWidth || 960;
        const height = container.clientHeight || 620;
        const instantTexture = generatePolarGlobeTextureDataUrl();

        instance = new Globe(container, {
          animateIn: true,
          waitForGlobeReady: false,
          rendererConfig: { antialias: true, alpha: true },
        });

        instance
          .width(width)
          .height(height)
          .backgroundColor("rgba(0,0,0,0)")
          .globeImageUrl(instantTexture || EARTH_BLUE_MARBLE);

        // Preload NASA Blue Marble + topology bump and upgrade smoothly once ready
        const hiResImg = new window.Image();
        hiResImg.crossOrigin = "anonymous";
        hiResImg.onload = () => {
          if (!disposed && instance) {
            instance.globeImageUrl(EARTH_BLUE_MARBLE).bumpImageUrl(EARTH_TOPOLOGY);
          }
        };
        hiResImg.src = EARTH_BLUE_MARBLE;

        instance
          .showAtmosphere(true)
          .atmosphereColor("#38BDF8")
          .atmosphereAltitude(0.18)
          .showGraticules(true)
          .pointLat((d) => (d as GlobePointDatum).lat)
          .pointLng((d) => (d as GlobePointDatum).lng)
          .pointColor((d) => (d as GlobePointDatum).color)
          .pointAltitude((d) => (d as GlobePointDatum).altitude)
          .pointRadius((d) => (d as GlobePointDatum).radius)
          .pointsTransitionDuration(450)
          .pointLabel((d) => {
            const datum = d as GlobePointDatum;
            const color = getPinColor(datum.item);
            const subtitle = escapeHtml(getPinCategoryLabel(datum.item));
            const title = escapeHtml(datum.item.data.name);
            const imgSrc = escapeHtml(datum.item.data.imageUrl);
            const coords = formatLatLng({
              lat: datum.item.data.lat,
              lng: datum.item.data.lng,
            });
            return `
              <div style="display:flex;align-items:center;gap:10px;background:linear-gradient(145deg,rgba(255,255,255,0.16),rgba(15,23,42,0.72));border:1px solid rgba(255,255,255,0.34);border-radius:16px;padding:8px 11px;backdrop-filter:blur(22px) saturate(195%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.48),0 14px 36px rgba(0,0,0,0.55);font-family:var(--font-plus-jakarta),sans-serif;min-width:240px;max-width:300px;">
                <img src="${imgSrc}" alt="${title}" referrerpolicy="no-referrer" onerror="this.style.display='none'" style="width:52px;height:52px;border-radius:10px;object-fit:cover;border:1px solid rgba(255,255,255,0.35);flex-shrink:0;background:rgba(255,255,255,0.08);" />
                <div style="min-width:0;">
                  <div style="font-size:10px;font-family:var(--font-jetbrains-mono),monospace;color:${color};text-transform:uppercase;letter-spacing:0.06em;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${subtitle}</div>
                  <div style="font-size:13px;font-weight:700;color:#F8FAFC;margin-top:2px;line-height:1.25;">${title}</div>
                  <div style="font-size:10px;font-family:var(--font-jetbrains-mono),monospace;color:#94A3B8;margin-top:3px;">${coords} · Open Dossier</div>
                </div>
              </div>
            `;
          })
          .onPointClick((d) => {
            const datum = d as GlobePointDatum;
            setAutoRotate(false);
            onSelectRef.current(datum.item);
          })
          .onPointHover((d) => {
            const datum = d as GlobePointDatum | null;
            setHoveredItem(datum ? datum.item : null);
          })
          .ringLat((d) => (d as GlobeRingDatum).lat)
          .ringLng((d) => (d as GlobeRingDatum).lng)
          .ringColor((d: object) => {
            const c = (d as GlobeRingDatum).color;
            return (t: number) => {
              const alpha = Math.max(0, 1 - t);
              if (c === "#F59E0B") return `rgba(245, 158, 11, ${alpha})`;
              if (c === "#10B981") return `rgba(16, 185, 129, ${alpha})`;
              return `rgba(56, 189, 248, ${alpha})`;
            };
          })
          .ringMaxRadius((d) => (d as GlobeRingDatum).maxR)
          .ringPropagationSpeed((d) => (d as GlobeRingDatum).propagationSpeed)
          .ringRepeatPeriod((d) => (d as GlobeRingDatum).repeatPeriod)
          .pathsData([
            {
              coords: Array.from({ length: 73 }, (_, i) => [
                -66.5622,
                -180 + i * 5,
              ]),
            },
          ])
          .pathPoints((d) => (d as { coords: [number, number][] }).coords)
          .pathPointLat((p) => (p as [number, number])[0])
          .pathPointLng((p) => (p as [number, number])[1])
          .pathPointAlt(0.008)
          .pathColor(() => "rgba(56, 189, 248, 0.55)")
          .pathStroke(1.2)
          .pathDashLength(0.05)
          .pathDashGap(0.025)
          .pathDashAnimateTime(18000);

        const controls = instance.controls();
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.enableZoom = false; // Allow fluid page wheel scrolling cleanly; zoom via +/- buttons
        controls.minDistance = 135;
        controls.maxDistance = 420;
        controls.autoRotate = autoRotate;
        controls.autoRotateSpeed = 0.45;

        // Cap device pixel ratio for crisp visuals without stalling high-DPI scrolling
        instance.renderer().setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

        // Initial camera view focused over the South Pole (lat: -82, lng: 0, altitude: 1.8)
        instance.pointOfView({ lat: -82, lng: 0, altitude: 1.8 }, 0);

        globeRef.current = instance;
        setWebglReady(true);
        setWebglError(false);

        visibilityObserver = new IntersectionObserver(
          (entries) => {
            if (!instance || disposed) return;
            const visible = entries[0]?.isIntersecting ?? true;
            if (visible) {
              instance.resumeAnimation();
            } else {
              instance.pauseAnimation();
            }
          },
          { threshold: 0.01 }
        );
        visibilityObserver.observe(container);

        resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            if (instance && entry.contentRect.width > 0) {
              instance
                .width(entry.contentRect.width)
                .height(entry.contentRect.height);
            }
          }
        });
        resizeObserver.observe(container);
      } catch {
        if (!disposed) {
          setWebglError(true);
          setViewMode("2d");
        }
      }
    };

    initGlobe();

    return () => {
      disposed = true;
      visibilityObserver?.disconnect();
      resizeObserver?.disconnect();
      if (instance) {
        instance._destructor();
      }
      globeRef.current = null;
      setWebglReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !webglReady) return;
    globe.pointsData(pointsData);
    globe.ringsData(ringsData);
  }, [pointsData, ringsData, webglReady]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !webglReady) return;
    globe.controls().autoRotate = autoRotate;
  }, [autoRotate, webglReady]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || !webglReady || !selectedItem) return;
    setAutoRotate(false);
    globe.pointOfView(
      {
        lat: selectedItem.data.lat,
        lng: selectedItem.data.lng,
        altitude: 0.92,
      },
      1000
    );
  }, [selectedItem, flyTrigger, webglReady]);

  const handleRecenterSouthPole = () => {
    if (viewMode === "3d" && globeRef.current) {
      globeRef.current.pointOfView({ lat: -82, lng: 0, altitude: 1.8 }, 1000);
    } else {
      setSvgZoom(1);
    }
  };

  const handleZoomStep = (delta: number) => {
    if (viewMode === "3d" && globeRef.current) {
      const pov = globeRef.current.pointOfView();
      const nextAlt = Math.max(0.42, Math.min(2.6, pov.altitude + delta));
      globeRef.current.pointOfView(
        { lat: pov.lat, lng: pov.lng, altitude: nextAlt },
        350
      );
    } else {
      setSvgZoom((z) => Math.max(0.85, Math.min(3.5, z - delta * 1.4)));
    }
  };

  const svgCenter = 400;
  const svgScale = 190;
  const { antarcticaPaths, outerLandPaths } = useMemo(
    () => buildPolarSvgCoastlinePaths(svgCenter, svgCenter, svgScale),
    []
  );

  const circleRadii = useMemo(() => {
    return [-80, -70, -66.5622, -60].map((lat) => {
      const p = projectSouthPoleStereographic(
        lat,
        0,
        svgCenter,
        svgCenter,
        svgScale
      );
      return {
        lat,
        r: Math.abs(svgCenter - p.y),
        isCircle: lat === -66.5622,
      };
    });
  }, []);

  const heroCardContent = (
    <>
      <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#38BDF8] sm:mb-1.5">
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">Southern Hemisphere Telemetry</span>
      </div>
      <h1 className="text-lg font-extrabold tracking-tight text-[#F8FAFC] sm:text-2xl">
        Polar Station &amp; Expedition Globe
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
        Hover any beacon for a photo preview, or click to fly the orbital
        camera and inspect live Open-Meteo weather &amp; mission dossiers.
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-3.5">
        {(
          [
            { mode: "all", label: "All Pins", dot: "bg-[#6366F1]" },
            { mode: "year-round", label: "Year-Round", dot: "bg-[#38BDF8]" },
            { mode: "summer-only", label: "Summer-Only", dot: "bg-[#F59E0B]" },
            { mode: "attractions", label: "Landmarks", dot: "bg-[#10B981]" },
          ] as const
        ).map((chip) => {
          const active = pinFilter === chip.mode;
          return (
            <button
              key={chip.mode}
              type="button"
              onClick={() => onPinFilterChange(chip.mode)}
              className={`liquid-pill inline-flex min-h-[28px] items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                active
                  ? "!border-[#38BDF8]/80 !bg-[#38BDF8]/25 text-white"
                  : "text-slate-100 hover:text-white"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${chip.dot}`} />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <div className="space-y-3 sm:space-y-0">
      {/* Smartphone Header Card (renders cleanly above globe on < 640px so touch globe stays unobstructed) */}
      <div className="polar-glass rounded-3xl p-4 sm:hidden">
        {heroCardContent}
      </div>

      <div className="polar-glass relative h-[420px] w-full overflow-hidden rounded-[28px] sm:h-[540px] md:h-[580px] lg:h-[560px] xl:h-[600px] 2xl:h-[680px]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.04) 0%, rgba(3, 7, 18, 0.14) 65%, rgba(3, 7, 18, 0.42) 100%)",
          }}
        />

        {/* 3D Globe Canvas */}
        {viewMode === "3d" && (
          <div
            ref={containerRef}
            className="relative h-full w-full cursor-grab active:cursor-grabbing"
          />
        )}

        {/* 2D Polar Stereographic Projection Map */}
        {viewMode === "2d" && (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden p-3 sm:p-4">
            <svg
              viewBox="0 0 800 800"
              preserveAspectRatio="xMidYMid meet"
              className="h-full max-h-[620px] w-full max-w-[620px] select-none transition-transform duration-300"
              style={{ transform: `scale(${svgZoom})` }}
              role="img"
              aria-label="Interactive South Polar Stereographic Projection Map"
            >
            <defs>
              <radialGradient id="polarOcean" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(14, 36, 64, 0.58)" />
                <stop offset="65%" stopColor="rgba(7, 19, 36, 0.45)" />
                <stop offset="100%" stopColor="rgba(4, 8, 18, 0.35)" />
              </radialGradient>
              <radialGradient id="iceSheet" cx="50%" cy="50%" r="45%">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="60%" stopColor="#DBEAFE" />
                <stop offset="100%" stopColor="#93C5FD" />
              </radialGradient>
            </defs>

            <circle
              cx={svgCenter}
              cy={svgCenter}
              r={375}
              fill="url(#polarOcean)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={1.5}
            />

            {Array.from({ length: 12 }, (_, idx) => {
              const angle = (idx * 30 * Math.PI) / 180;
              const x2 = svgCenter + 375 * Math.sin(angle);
              const y2 = svgCenter - 375 * Math.cos(angle);
              return (
                <line
                  key={idx}
                  x1={svgCenter}
                  y1={svgCenter}
                  x2={x2}
                  y2={y2}
                  stroke="rgba(56,189,248,0.1)"
                  strokeWidth={1}
                />
              );
            })}

            {circleRadii.map((c) => (
              <g key={c.lat}>
                <circle
                  cx={svgCenter}
                  cy={svgCenter}
                  r={c.r}
                  fill="none"
                  stroke={
                    c.isCircle
                      ? "rgba(56, 189, 248, 0.55)"
                      : "rgba(56, 189, 248, 0.16)"
                  }
                  strokeWidth={c.isCircle ? 1.4 : 1}
                  strokeDasharray={c.isCircle ? "6 5" : undefined}
                />
                <text
                  x={svgCenter + 5}
                  y={svgCenter - c.r + 12}
                  fill={c.isCircle ? "#38BDF8" : "#64748B"}
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {c.isCircle
                    ? "66.5°S Antarctic Circle"
                    : `${Math.abs(c.lat)}°S`}
                </text>
              </g>
            ))}

            {outerLandPaths.map((d, idx) => (
              <path
                key={`outer-${idx}`}
                d={d}
                fill="#112036"
                stroke="rgba(56,189,248,0.3)"
                strokeWidth={0.9}
              />
            ))}

            {antarcticaPaths.map((d, idx) => (
              <path
                key={`ant-${idx}`}
                d={d}
                fill="url(#iceSheet)"
                stroke="#38BDF8"
                strokeWidth={1.6}
                opacity={0.93}
              />
            ))}

            <text
              x={svgCenter - 8}
              y={38}
              fill="#38BDF8"
              fontSize="11"
              fontFamily="monospace"
            >
              0°E
            </text>
            <text
              x={744}
              y={svgCenter + 4}
              fill="#38BDF8"
              fontSize="11"
              fontFamily="monospace"
            >
              90°E
            </text>
            <text
              x={svgCenter - 14}
              y={768}
              fill="#38BDF8"
              fontSize="11"
              fontFamily="monospace"
            >
              180°
            </text>
            <text
              x={24}
              y={svgCenter + 4}
              fill="#38BDF8"
              fontSize="11"
              fontFamily="monospace"
            >
              90°W
            </text>

            {visibleItems.map((item) => {
              const pos = projectSouthPoleStereographic(
                item.data.lat,
                item.data.lng,
                svgCenter,
                svgCenter,
                svgScale
              );
              const color = getPinColor(item);
              const isSelected = selectedItem?.data.id === item.data.id;
              return (
                <g
                  key={item.data.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className="cursor-pointer"
                  onClick={() => onSelectItem(item)}
                  onMouseEnter={() => setHoveredItem(item)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  {isSelected && (
                    <circle
                      r={14}
                      fill="none"
                      stroke={color}
                      strokeWidth={2}
                      opacity={0.85}
                    />
                  )}
                  <circle
                    r={isSelected ? 7.5 : 5.5}
                    fill={color}
                    stroke="#060B14"
                    strokeWidth={1.8}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Top Responsive HUD Bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-end gap-2.5 sm:inset-x-6 sm:top-6 sm:justify-between sm:gap-4">
        <div className="polar-glass pointer-events-auto hidden min-w-0 rounded-2xl p-4 sm:block sm:max-w-[270px] md:max-w-[295px] md:p-5 lg:max-w-sm">
          {heroCardContent}
        </div>

        {/* Top-Right View & Camera Controls */}
        <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-2">
          <div className="polar-glass flex items-center gap-1 rounded-2xl p-1">
            <button
              type="button"
              disabled={webglError}
              onClick={() => setViewMode("3d")}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-mono text-[10px] font-bold transition sm:gap-1.5 sm:px-3 sm:text-[11px] ${
                viewMode === "3d"
                  ? "liquid-pill !border-white/60 !bg-white/25 text-white shadow-[0_0_20px_rgba(56,189,248,0.3)]"
                  : "text-slate-200 hover:bg-white/10 hover:text-white disabled:opacity-40"
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" />
              <span>3D Globe</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-mono text-[10px] font-bold transition sm:gap-1.5 sm:px-3 sm:text-[11px] ${
                viewMode === "2d"
                  ? "liquid-pill !border-white/60 !bg-white/25 text-white shadow-[0_0_20px_rgba(56,189,248,0.3)]"
                  : "text-slate-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Polar Map</span>
            </button>
          </div>

          <div className="polar-glass flex flex-col gap-0.5 rounded-2xl p-0.5 sm:gap-1 sm:p-1">
            <button
              type="button"
              onClick={() => handleZoomStep(-0.35)}
              className="rounded-xl p-1.5 text-slate-200 transition hover:bg-white/15 hover:text-white sm:p-2"
              title="Zoom In"
              aria-label="Zoom in"
            >
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep(0.35)}
              className="rounded-xl p-1.5 text-slate-200 transition hover:bg-white/15 hover:text-white sm:p-2"
              title="Zoom Out"
              aria-label="Zoom out"
            >
              <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              onClick={handleRecenterSouthPole}
              className="rounded-xl p-1.5 text-slate-200 transition hover:bg-white/15 hover:text-white sm:p-2"
              title="Re-center South Pole"
              aria-label="Re-center on South Pole"
            >
              <Crosshair className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            {viewMode === "3d" && (
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                className={`rounded-xl p-1.5 transition sm:p-2 ${
                  autoRotate
                    ? "bg-white/20 text-[#38BDF8]"
                    : "text-slate-300 hover:bg-white/15 hover:text-white"
                }`}
                title="Toggle Auto-Rotate"
                aria-label="Toggle globe auto-rotation"
              >
                <RotateCw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Responsive HUD Bar (Legend + Hover Preview Card / Status) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-wrap items-end justify-between gap-2 sm:inset-x-6 sm:bottom-6">
        <div className="polar-glass pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-3 py-2 font-mono text-[10px] sm:gap-3.5 sm:px-3.5 sm:text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-slate-200">
            <span className="h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8] sm:h-2.5 sm:w-2.5" />
            Year-Round Station
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-200">
            <span className="h-2 w-2 rounded-full bg-[#F59E0B] shadow-[0_0_8px_#F59E0B] sm:h-2.5 sm:w-2.5" />
            Summer-Only Station
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-200">
            <span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981] sm:h-2.5 sm:w-2.5" />
            Attraction / Landmark
          </span>
        </div>

        {/* Synchronized Hover Thumbnail Card or Locked Status */}
        {hoveredItem ? (
          <div className="polar-glass-strong pointer-events-auto flex max-w-xs items-center gap-3 rounded-xl p-2 pr-3.5">
            <SafeImage
              src={hoveredItem.data.imageUrl}
              alt={hoveredItem.data.name}
              fallbackTitle={hoveredItem.data.name}
              className="h-11 w-14 shrink-0 rounded-lg border border-[#38BDF8]/30"
            />
            <div className="min-w-0">
              <div className="truncate font-mono text-[10px] font-bold uppercase text-[#38BDF8]">
                {getPinCategoryLabel(hoveredItem)}
              </div>
              <div className="truncate text-xs font-bold text-[#F8FAFC]">
                {hoveredItem.data.name}
              </div>
              <div className="truncate font-mono text-[10px] text-slate-400">
                {formatLatLng({
                  lat: hoveredItem.data.lat,
                  lng: hoveredItem.data.lng,
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="polar-glass pointer-events-auto flex max-w-full items-center gap-2 rounded-xl px-3 py-2 font-mono text-[10px] text-slate-300 sm:px-3.5 sm:text-[11px]">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
            {selectedItem ? (
              <span className="truncate">
                Locked:{" "}
                <strong className="text-[#38BDF8]">
                  {selectedItem.data.name}
                </strong>
              </span>
            ) : (
              <span>{visibleItems.length} Active Telemetry Beacons</span>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
