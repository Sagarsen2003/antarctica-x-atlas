"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Search,
  X,
  Snowflake,
  Telescope,
  Fish,
  Mountain,
  RotateCcw,
} from "lucide-react";
import type { OperatingStatus, ResearchFocus } from "@/types/antarctica";

export interface CountryOption {
  country: string;
  flag: string;
  count: number;
}

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCountry: string;
  onCountryChange: (country: string) => void;
  selectedStatus: "All" | OperatingStatus;
  onStatusChange: (status: "All" | OperatingStatus) => void;
  selectedFocus: "All" | ResearchFocus;
  onFocusChange: (focus: "All" | ResearchFocus) => void;
  countries: CountryOption[];
  totalCount: number;
  filteredCount: number;
  yearRoundCount: number;
  summerOnlyCount: number;
  onResetFilters: () => void;
}

const FOCUS_OPTIONS: {
  value: "All" | ResearchFocus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "All", label: "All Disciplines", icon: Snowflake },
  { value: "Climate & Glaciology", label: "Climate & Glaciology", icon: Snowflake },
  { value: "Astronomy", label: "Astronomy", icon: Telescope },
  { value: "Marine Biology", label: "Marine Biology", icon: Fish },
  { value: "Geology", label: "Geology", icon: Mountain },
];

export function FilterBar({
  searchQuery,
  onSearchChange,
  selectedCountry,
  onCountryChange,
  selectedStatus,
  onStatusChange,
  selectedFocus,
  onFocusChange,
  countries,
  totalCount,
  filteredCount,
  yearRoundCount,
  summerOnlyCount,
  onResetFilters,
}: FilterBarProps) {
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCountry !== "All" ||
    selectedStatus !== "All" ||
    selectedFocus !== "All";

  return (
    <div className="polar-glass space-y-4 rounded-3xl p-4 sm:p-5">
      {/* Row 1: Search Input + Operating Status + Reset */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#38BDF8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search station name, country, region, or research field (e.g. Bharati, Dome C, neutrinos)..."
            className="liquid-glass-tile w-full rounded-full py-2.5 pl-10 pr-10 text-sm text-[#F8FAFC] placeholder:text-slate-400 focus:border-white/50 focus:outline-none focus:ring-1 focus:ring-[#38BDF8]/50"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-300 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Operating Status Segmented Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: "All", label: `All (${totalCount})`, dot: null },
              {
                value: "Year-Round",
                label: `Year-Round (${yearRoundCount})`,
                dot: "bg-[#38BDF8]",
              },
              {
                value: "Summer-Only",
                label: `Summer-Only (${summerOnlyCount})`,
                dot: "bg-[#F59E0B]",
              },
            ] as const
          ).map((item) => {
            const active = selectedStatus === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onStatusChange(item.value)}
                className={`liquid-pill relative flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs font-semibold ${
                  active
                    ? "!border-[#38BDF8]/80 !bg-[#38BDF8]/25 text-white"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                {item.dot && <span className={`h-2 w-2 rounded-full ${item.dot}`} />}
                <span>{item.label}</span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-xs text-slate-100 hover:text-[#38BDF8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Research Focus Pills */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-white/15 pt-3.5 pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
        <span className="mr-1 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-300">
          Research Focus:
        </span>
        {FOCUS_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = selectedFocus === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFocusChange(opt.value)}
              className={`liquid-pill relative flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                active
                  ? "!border-white/55 text-white"
                  : "text-slate-200 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="focus-pill-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#38BDF8]/35 via-emerald-400/25 to-violet-400/30"
                />
              )}
              <Icon className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Country Flag Filter Chips + Live Count */}
      <div className="flex flex-col gap-2.5 border-t border-white/15 pt-3.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <span className="mr-1 shrink-0 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-300">
            Nation:
          </span>
          <button
            type="button"
            onClick={() => onCountryChange("All")}
            className={`liquid-pill min-h-[32px] shrink-0 rounded-full px-3 py-1 font-mono text-[11px] font-medium ${
              selectedCountry === "All"
                ? "!border-[#38BDF8]/80 !bg-[#38BDF8]/25 text-white"
                : "text-slate-200 hover:text-white"
            }`}
          >
            🌐 All Nations
          </button>
          {countries.map((item) => {
            const active = selectedCountry === item.country;
            return (
              <button
                key={item.country}
                type="button"
                onClick={() => onCountryChange(item.country)}
                className={`liquid-pill inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
                  active
                    ? "!border-[#38BDF8]/80 !bg-[#38BDF8]/25 text-white"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                <span aria-hidden="true">{item.flag}</span>
                <span>{item.country}</span>
                <span className="font-mono text-[10px] text-slate-300/80">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="shrink-0 font-mono text-xs text-slate-300 sm:pt-1">
          Showing{" "}
          <span className="font-bold text-[#38BDF8]">{filteredCount}</span> /{" "}
          {totalCount} stations
        </div>
      </div>
    </div>
  );
}
