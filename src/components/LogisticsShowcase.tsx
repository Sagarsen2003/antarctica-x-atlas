"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Ship,
  Truck,
  ShieldCheck,
  Radio,
  Cpu,
  Layers,
  AlertOctagon,
  Camera,
} from "lucide-react";
import type { LogisticsAsset, LogisticsDataset } from "@/types/antarctica";
import { SafeImage, type LightboxPayload } from "@/components/SafeImage";

interface LogisticsShowcaseProps {
  data: LogisticsDataset;
  onOpenLightbox: (payload: LightboxPayload) => void;
}

type LogisticsTab = "vessels" | "vehicles" | "gear";

export function LogisticsShowcase({
  data,
  onOpenLightbox,
}: LogisticsShowcaseProps) {
  const [activeTab, setActiveTab] = useState<LogisticsTab>("vessels");

  const tabs: {
    id: LogisticsTab;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "vessels",
      label: "Icebreakers & Vessels",
      subtitle: "Shirase, Attenborough & Zodiac Ships",
      icon: Ship,
    },
    {
      id: "vehicles",
      label: "Overland & Ski Aviation",
      subtitle: "Hägglunds, PistenBully & LC-130 Skibirds",
      icon: Truck,
    },
    {
      id: "gear",
      label: "ECW Gear, Camps & Comms",
      subtitle: "3-Layer Armor, Tents & Satellite Links",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Tab Bar */}
      <div className="grid gap-3 md:grid-cols-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-3 rounded-2xl border p-3.5 text-left transition lg:gap-3.5 lg:p-4 ${
                active
                  ? "border-[#38BDF8]/60 bg-[#38BDF8]/12 shadow-[0_0_28px_rgba(56,189,248,0.14)]"
                  : "polar-glass hover:border-[#38BDF8]/40"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="logistics-tab-highlight"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="pointer-events-none absolute inset-0 rounded-2xl border border-[#38BDF8]/60"
                />
              )}
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                  active
                    ? "border-[#38BDF8]/50 bg-[#38BDF8]/20 text-[#38BDF8]"
                    : "border-slate-700 bg-slate-900/80 text-slate-400"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-semibold text-[#F8FAFC]">{tab.label}</div>
                <div className="font-mono text-[11px] text-slate-400">
                  {tab.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === "vessels" && (
          <motion.div
            key="tab-vessels"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 lg:grid-cols-3"
          >
            {data.vessels.map((asset) => (
              <LogisticsAssetCard
                key={asset.id}
                asset={asset}
                onOpenLightbox={onOpenLightbox}
              />
            ))}
          </motion.div>
        )}

        {activeTab === "vehicles" && (
          <motion.div
            key="tab-vehicles"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid gap-5 lg:grid-cols-3"
          >
            {data.vehicles.map((asset) => (
              <LogisticsAssetCard
                key={asset.id}
                asset={asset}
                onOpenLightbox={onOpenLightbox}
              />
            ))}
          </motion.div>
        )}

        {activeTab === "gear" && (
          <motion.div
            key="tab-gear"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* 4 Dedicated Field Gear & Tech Photo Cards */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {data.gearPhotoItems.map((item) => (
                <article
                  key={item.id}
                  className="polar-glass group flex flex-col justify-between overflow-hidden rounded-3xl transition hover:!border-white/40"
                >
                  <div>
                    <div
                      onClick={() =>
                        onOpenLightbox({
                          src: item.imageUrl,
                          title: item.title,
                          caption: item.imageCaption,
                          tag: `${item.category} · ${item.rating}`,
                        })
                      }
                      className="relative h-44 w-full cursor-pointer overflow-hidden border-b border-white/15"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        caption={item.imageCaption}
                        fallbackTitle={item.title}
                        fallbackTag={item.category}
                        className="h-full w-full"
                        imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                        showExpandButton
                        onExpand={() =>
                          onOpenLightbox({
                            src: item.imageUrl,
                            title: item.title,
                            caption: item.imageCaption,
                            tag: `${item.category} · ${item.rating}`,
                          })
                        }
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent" />
                      <div className="keep-light-text pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="liquid-pill rounded-full !border-[#38BDF8]/45 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-sky-100">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                        {item.rating}
                      </div>
                      <h4 className="mt-1 text-base font-bold text-[#F8FAFC]">
                        {item.title}
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200/90">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <div className="flex flex-wrap gap-1.5 border-t border-white/15 pt-3">
                      {item.specs.map((spec) => (
                        <span
                          key={spec}
                          className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] text-sky-100"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* 3-Layer + Extremities Survival System Matrix */}
            <div className="polar-glass rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                <Layers className="h-4 w-4" />
                <span>Extreme Cold-Weather (ECW) Layering System</span>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {data.gearLayers.map((gear) => (
                  <div
                    key={gear.layer}
                    className="liquid-glass-tile group flex flex-col justify-between overflow-hidden rounded-2xl transition hover:!border-white/40"
                  >
                    <div>
                      <div
                        onClick={() =>
                          onOpenLightbox({
                            src: gear.imageUrl,
                            title: `${gear.layer}: ${gear.title}`,
                            caption: gear.imageCaption,
                            tag: `ECW SYSTEM · ${gear.tempRating}`,
                          })
                        }
                        className="relative h-40 w-full cursor-pointer overflow-hidden border-b border-white/15"
                      >
                        <SafeImage
                          src={gear.imageUrl}
                          alt={gear.title}
                          caption={gear.imageCaption}
                          fallbackTitle={gear.title}
                          fallbackTag={gear.layer}
                          className="h-full w-full"
                          imgClassName="object-cover object-[center_22%] transition-transform duration-500 group-hover:scale-105"
                          showExpandButton
                          onExpand={() =>
                            onOpenLightbox({
                              src: gear.imageUrl,
                              title: `${gear.layer}: ${gear.title}`,
                              caption: gear.imageCaption,
                              tag: `ECW SYSTEM · ${gear.tempRating}`,
                            })
                          }
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent" />
                        <div className="keep-light-text pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="liquid-pill rounded-full !border-[#38BDF8]/50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-sky-100">
                            {gear.layer}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 pb-0">
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FCD34D]">
                          {gear.tempRating}
                        </div>
                        <div className="mt-1 font-mono text-[10px] tracking-wider text-slate-300/80">
                          {gear.code}
                        </div>
                        <h4 className="mt-1 text-base font-bold text-[#F8FAFC]">
                          {gear.title}
                        </h4>
                        <p className="mt-2 font-mono text-[11px] text-sky-100/90">
                          {gear.materials}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-3">
                      <p className="border-t border-white/15 pt-3 text-xs leading-relaxed text-slate-200/90">
                        {gear.purpose}
                      </p>
                      <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[10px] text-slate-300/75">
                        <Camera className="h-3 w-3 shrink-0 text-slate-300" />
                        <span className="truncate">{gear.imageCaption}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Satellite Comms vs Civilian Tech Limits */}
            <div className="polar-glass rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
                  <Radio className="h-4 w-4" />
                  <span>Polar Satellite Comms vs. Civilian Hardware Limits</span>
                </div>
                <span className="font-mono text-[11px] text-slate-300/80">
                  Why consumer electronics fail south of 75°S
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {data.commsComparison.map((row) => (
                  <div
                    key={row.system}
                    className="liquid-glass-tile group overflow-hidden rounded-2xl transition hover:!border-white/40"
                  >
                    <div
                      onClick={() =>
                        onOpenLightbox({
                          src: row.imageUrl,
                          title: row.system,
                          caption: row.imageCaption,
                          tag: "POLAR HARDWARE VS. CIVILIAN LIMITS",
                        })
                      }
                      className="relative h-44 w-full cursor-pointer overflow-hidden border-b border-white/15"
                    >
                      <SafeImage
                        src={row.imageUrl}
                        alt={row.system}
                        caption={row.imageCaption}
                        fallbackTitle={row.system}
                        fallbackTag="POLAR FIELD HARDWARE"
                        className="h-full w-full"
                        imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                        showExpandButton
                        onExpand={() =>
                          onOpenLightbox({
                            src: row.imageUrl,
                            title: row.system,
                            caption: row.imageCaption,
                            tag: "POLAR HARDWARE VS. CIVILIAN LIMITS",
                          })
                        }
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent" />
                      <div className="keep-light-text pointer-events-none absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-semibold text-[#F8FAFC]">
                          <Cpu className="h-4 w-4 text-[#38BDF8]" />
                          {row.system}
                        </span>
                        <span className="liquid-pill inline-flex items-center gap-1 rounded-full !border-[#F59E0B]/50 px-2.5 py-0.5 font-mono text-[10px] text-[#FCD34D]">
                          <AlertOctagon className="h-3 w-3" />
                          Field Hazard
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 p-4 text-xs">
                      <div className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-rose-200">
                          Civilian Limit:{" "}
                        </span>
                        <span className="text-slate-100">
                          {row.civilianLimit}
                        </span>
                      </div>
                      <div className="rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/12 px-3 py-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#7DD3FC]">
                          Polar Standard:{" "}
                        </span>
                        <span className="text-sky-50">{row.polarStandard}</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-300/85">
                        Failure Mode: {row.failureMode}
                      </div>
                      <div className="flex items-center gap-1.5 border-t border-white/15 pt-2 font-mono text-[10px] text-slate-300/75">
                        <Camera className="h-3 w-3 shrink-0 text-slate-300" />
                        <span className="truncate">{row.imageCaption}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LogisticsAssetCard({
  asset,
  onOpenLightbox,
}: {
  asset: LogisticsAsset;
  onOpenLightbox: (payload: LightboxPayload) => void;
}) {
  return (
    <article className="polar-glass group flex flex-col justify-between overflow-hidden rounded-3xl transition hover:!border-white/40">
      <div>
        <div
          onClick={() =>
            onOpenLightbox({
              src: asset.imageUrl,
              title: asset.name,
              caption: asset.imageCaption,
              tag: `${asset.designation} · ${asset.operator}`,
            })
          }
          className="relative h-48 w-full cursor-pointer overflow-hidden border-b border-white/15"
        >
          <SafeImage
            src={asset.imageUrl}
            alt={asset.name}
            caption={asset.imageCaption}
            fallbackTitle={asset.name}
            fallbackTag={asset.designation}
            className="h-full w-full"
            imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
            showExpandButton
            onExpand={() =>
              onOpenLightbox({
                src: asset.imageUrl,
                title: asset.name,
                caption: asset.imageCaption,
                tag: `${asset.designation} · ${asset.operator}`,
              })
            }
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent" />
          <div className="keep-light-text pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[10px] font-bold uppercase tracking-widest text-[#7DD3FC]">
              {asset.designation}
            </span>
          </div>
        </div>

        <div className="p-5 pb-0">
          <h4 className="text-lg font-bold text-[#F8FAFC]">{asset.name}</h4>
          <p className="mt-0.5 font-mono text-[11px] text-slate-300/80">
            {asset.operator}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-slate-200/90">
            {asset.description}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {asset.specs.map((spec) => (
              <div
                key={spec.label}
                className="liquid-glass-tile rounded-xl p-2.5"
              >
                <div className="font-mono text-[9px] uppercase tracking-wider text-slate-300/80">
                  {spec.label}
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold text-[#F8FAFC]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 p-5 pt-4">
        <div className="rounded-2xl border border-[#38BDF8]/30 bg-[#38BDF8]/12 px-3.5 py-2.5 text-xs text-sky-50">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7DD3FC]">
            Mission Role:{" "}
          </span>
          {asset.capabilityHighlight}
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-300/75">
          <Camera className="h-3 w-3 shrink-0 text-slate-300" />
          <span className="truncate">{asset.imageCaption}</span>
        </div>
      </div>
    </article>
  );
}
