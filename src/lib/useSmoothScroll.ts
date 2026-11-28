"use client";

import { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";

export function useSmoothScroll(paused: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const lenis = new Lenis({
      lerp: 0.068,
      smoothWheel: true,
      wheelMultiplier: 1.15,
      syncTouch: true,
      syncTouchLerp: 0.075,
      touchMultiplier: 1.25,
      autoRaf: true,
      anchors: { offset: -76 },
      prevent: (node) =>
        Boolean(node.closest && node.closest("[data-lenis-prevent]")),
    });

    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused]);

  const scrollToElement = useCallback((elementId: string) => {
    const el = document.getElementById(elementId);
    if (!el) return;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.start();
      lenis.scrollTo(el, { offset: -76, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return { scrollToElement };
}
