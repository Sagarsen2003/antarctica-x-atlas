"use client";

import React from "react";
import {
  Flame,
  Snowflake,
  Waves,
  Landmark,
  Droplets,
  Navigation,
  FileText,
  MapPin,
} from "lucide-react";
import type { Attraction, AttractionCategory } from "@/types/antarctica";
import { formatLatLng } from "@/lib/polarUtils";
import { SafeImage, type LightboxPayload } from "@/components/SafeImage";

interface AttractionsGridProps {
  attractions: Attraction[];
  selectedId: string | null;
  onSelectAttraction: (attraction: Attraction, openDrawer: boolean) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
}

function getCategoryIcon(category: AttractionCategory) {
  switch (category) {
    case "Volcanic & Geothermal":
      return Flame;
    case "Maritime Passage":
      return Waves;
    case "Historic Heritage":
      return Landmark;
    case "Geochemical Anomaly":
      return Droplets;
    default:
      return Snowflake;
  }
}

export function AttractionsGrid({
  attractions,
  selectedId,
  onSelectAttraction,
  onOpenLightbox,
}: AttractionsGridProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
            <MapPin className="h-3.5 w-3.5" />
            <span>Emerald Pins · Natural &amp; Historic Wonders</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC] sm:text-3xl">
            Iconic Polar Landmarks &amp; Passages
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-300">
            Explore eight defining geological formations, volcanic calderas,
            marine channels, and Heroic Age monuments—click any photograph to
            expand or fly to its coordinates on the globe.
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {attractions.map((item) => {
          const Icon = getCategoryIcon(item.category);
          const isSelected = selectedId === item.id;

          return (
            <article
              key={item.id}
              style={{ contain: "layout style" }}
              className={`polar-glass group flex flex-col justify-between overflow-hidden rounded-3xl transition-colors duration-200 ${
                isSelected
                  ? "!border-emerald-300/80 shadow-[0_0_36px_rgba(16,185,129,0.28)]"
                  : "hover:!border-white/40"
              }`}
            >
              <div>
                {/* Rich Landscape Photo with Hover Zoom & Lightbox */}
                <div
                  onClick={() =>
                    onOpenLightbox({
                      src: item.imageUrl,
                      title: item.name,
                      caption: item.imageCaption,
                      tag: `${item.category} · ${item.region}`,
                    })
                  }
                  className="relative h-44 w-full cursor-pointer overflow-hidden border-b border-white/15"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    caption={item.imageCaption}
                    fallbackTitle={item.name}
                    fallbackTag={item.category}
                    className="h-full w-full"
                    imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                    showExpandButton
                    onExpand={() =>
                      onOpenLightbox({
                        src: item.imageUrl,
                        title: item.name,
                        caption: item.imageCaption,
                        tag: `${item.category} · ${item.region}`,
                      })
                    }
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent" />
                  <div className="keep-light-text pointer-events-none absolute bottom-2.5 left-3">
                    <span className="liquid-pill inline-flex items-center gap-1.5 rounded-full !border-emerald-300/45 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                      <Icon className="h-3 w-3" />
                      <span>{item.category}</span>
                    </span>
                  </div>
                </div>

                <div className="p-5 pb-0">
                  <h3 className="text-lg font-bold text-[#F8FAFC] transition group-hover:text-emerald-300">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-300/80">
                    {item.region}
                  </p>

                  <div className="liquid-glass-tile mt-3 rounded-2xl p-2.5 font-mono text-[11px]">
                    <div className="text-emerald-300">
                      {formatLatLng({ lat: item.lat, lng: item.lng })}
                    </div>
                    <div className="mt-0.5 truncate text-[10px] text-slate-300/80">
                      {item.elevationOrDepthLabel}
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-200/90">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-4">
                <div className="border-t border-white/15 pt-3.5">
                  <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-slate-300">
                    <span>Best Window:</span>
                    <span className="font-semibold text-emerald-300">
                      {item.bestMonths}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectAttraction(item, true)}
                      className="liquid-pill inline-flex items-center justify-center gap-1.5 rounded-full !border-emerald-300/45 !bg-emerald-400/15 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-200 hover:!bg-emerald-400/25"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Dossier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectAttraction(item, false)}
                      className="liquid-pill inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-100 hover:text-emerald-200"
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
    </div>
  );
}
