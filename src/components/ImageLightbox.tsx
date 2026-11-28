"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Camera, Compass } from "lucide-react";
import { SafeImage, type LightboxPayload } from "@/components/SafeImage";

interface ImageLightboxProps {
  payload: LightboxPayload | null;
  onClose: () => void;
}

export function ImageLightbox({ payload, onClose }: ImageLightboxProps) {
  useEffect(() => {
    if (!payload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [payload, onClose]);

  return (
    <AnimatePresence>
      {payload && (
        <motion.div
          key="image-lightbox-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="keep-light-text fixed inset-0 z-[70] flex items-center justify-center bg-[#02050B]/90 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={payload.title}
        >
          <motion.div
            key="image-lightbox-card"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="polar-glass-strong relative flex w-full max-w-5xl flex-col overflow-hidden rounded-3xl shadow-[0_24px_90px_rgba(0,0,0,0.75)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/15 bg-white/[0.04] px-5 py-3.5">
              <div className="min-w-0">
                {payload.tag && (
                  <div className="mb-0.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#38BDF8]">
                    <Compass className="h-3 w-3" />
                    <span>{payload.tag}</span>
                  </div>
                )}
                <h3 className="truncate text-base font-bold text-[#F8FAFC] sm:text-lg">
                  {payload.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="liquid-pill rounded-full p-2 text-slate-200 hover:text-white"
                aria-label="Close photo lightbox"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Full Viewport Image Stage */}
            <div className="relative h-[55vh] w-full bg-black/40 sm:h-[68vh]">
              <SafeImage
                src={payload.src}
                alt={payload.title}
                caption={payload.caption}
                fallbackTitle={payload.title}
                className="h-full w-full"
                imgClassName="object-contain"
                priority
              />
            </div>

            {/* Caption Footer */}
            {payload.caption && (
              <div className="flex items-center gap-2 border-t border-white/15 bg-white/[0.04] px-5 py-3 font-mono text-xs text-slate-200">
                <Camera className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                <span>{payload.caption}</span>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
