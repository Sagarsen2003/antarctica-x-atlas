"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Expand, Radio } from "lucide-react";

export interface LightboxPayload {
  src: string;
  title: string;
  caption?: string;
  tag?: string;
}

interface SafeImageProps {
  src: string;
  alt: string;
  caption?: string;
  fallbackTitle?: string;
  fallbackTag?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  showExpandButton?: boolean;
  onExpand?: () => void;
}

/**
 * Resilient polar image component with shimmer skeleton and automatic
 * custom Polar Telemetry SVG fallback if an external CDN image fails to load.
 */
export function SafeImage({
  src,
  alt,
  caption,
  fallbackTitle,
  fallbackTag = "POLAR TELEMETRY ARCHIVE",
  className = "",
  imgClassName = "object-cover",
  priority = false,
  showExpandButton = false,
  onExpand,
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const hasError = !src || failedSrc === src;
  const isLoaded = loadedSrc === src;

  return (
    <div
      className={`relative overflow-hidden bg-[#081120] ${className}`}
    >
      {!hasError ? (
        <>
          {!isLoaded && (
            <div className="absolute inset-0 z-0 animate-pulse bg-gradient-to-br from-[#0B172B] via-[#0F1E36] to-[#060B14]" />
          )}
          <Image
            src={src}
            alt={alt}
            fill
            unoptimized
            decoding="async"
            priority={priority}
            referrerPolicy="no-referrer"
            onLoad={() => setLoadedSrc(src)}
            onError={() => setFailedSrc(src)}
            className={`transition-[opacity,transform] duration-500 ${
              isLoaded ? "opacity-100" : "opacity-0"
            } ${imgClassName}`}
          />
        </>
      ) : (
        /* Custom Polar Telemetry Fallback Graphic */
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#081529] via-[#0B1C34] to-[#060B14] p-4 text-center">
          <svg
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="polarPeak" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#060B14" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <path
              d="M0 175 L65 110 L125 148 L205 72 L285 135 L345 92 L400 155 L400 220 L0 220 Z"
              fill="url(#polarPeak)"
            />
            <path
              d="M0 175 L65 110 L125 148 L205 72 L285 135 L345 92 L400 155"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeOpacity="0.6"
            />
            <circle cx="205" cy="72" r="3" fill="#38BDF8" />
          </svg>
          <div className="relative z-10 flex flex-col items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-[#38BDF8]">
              <Radio className="h-2.5 w-2.5" />
              {fallbackTag}
            </span>
            <p className="max-w-[240px] text-xs font-semibold text-slate-200">
              {fallbackTitle || alt}
            </p>
            {caption && (
              <p className="line-clamp-1 max-w-[240px] font-mono text-[9px] text-slate-400">
                {caption}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Subtle Bottom Scrim + Optional Lightbox Trigger */}
      {showExpandButton && onExpand && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExpand();
          }}
          aria-label={`Inspect photo of ${alt}`}
          className="keep-light-text absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-lg border border-[#38BDF8]/40 bg-[#060B14]/75 px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F8FAFC] backdrop-blur-md transition hover:border-[#38BDF8] hover:bg-[#38BDF8]/20"
        >
          <Expand className="h-3 w-3 text-[#38BDF8]" />
          <span className="hidden sm:inline">Expand</span>
        </button>
      )}
    </div>
  );
}
