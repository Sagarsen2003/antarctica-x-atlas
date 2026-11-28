"use client";

import { useSyncExternalStore } from "react";

export type AtlasTheme = "dark" | "light";

const STORAGE_KEY = "antarctica-atlas-theme";
const listeners = new Set<() => void>();

let currentTheme: AtlasTheme = "dark";
let initialized = false;

function applyThemeToDocument(theme: AtlasTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", theme === "light" ? "#E6F3FF" : "#060B14");
  }
}

function hydrateThemeFromStorage() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      currentTheme = saved;
    }
  } catch {
    // Ignore storage access errors in restricted privacy contexts
  }
  applyThemeToDocument(currentTheme);
}

function subscribe(listener: () => void) {
  hydrateThemeFromStorage();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AtlasTheme {
  return currentTheme;
}

function getServerSnapshot(): AtlasTheme {
  return "dark";
}

export function setAtlasTheme(next: AtlasTheme) {
  initialized = true;
  currentTheme = next;
  applyThemeToDocument(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage access errors
  }
  for (const listener of listeners) {
    listener();
  }
}

export function useAtlasTheme(): [AtlasTheme, (next: AtlasTheme) => void] {
  const theme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return [theme, setAtlasTheme];
}
