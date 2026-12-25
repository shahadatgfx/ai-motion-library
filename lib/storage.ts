"use client";
// Lightweight preferences in LocalStorage (favorites, preview metadata, theme).
// Video files themselves live in IndexedDB (see videoStore.ts) — never in LocalStorage.

import { useSyncExternalStore } from "react";

type Listener = () => void;

function createLocalStore<T>(key: string, initial: T) {
  let cache: T | null = null;
  const listeners = new Set<Listener>();
  const read = (): T => {
    if (cache !== null) return cache;
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      cache = initial;
    }
    return cache;
  };
  const write = (next: T) => {
    cache = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage may be unavailable (private mode); keep in memory */
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: Listener) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = null;
        l();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };
  const useValue = () => useSyncExternalStore(subscribe, read, () => initial);
  return { read, write, subscribe, useValue };
}

// ---- favorites -------------------------------------------------------------------
const favStore = createLocalStore<string[]>("aml:favorites", []);
export const useFavorites = favStore.useValue;
export function toggleFavorite(slug: string) {
  const cur = favStore.read();
  favStore.write(cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]);
}

// ---- custom preview metadata -----------------------------------------------------
export type PreviewSource = "upload" | "url";
export interface CustomPreviewMeta {
  source: PreviewSource;
  url?: string; // for source === "url"
  fileName?: string; // for uploads (blob is in IndexedDB)
  mimeType?: string;
  platform?: string;
  notes?: string;
  updatedAt: number;
}
const metaStore = createLocalStore<Record<string, CustomPreviewMeta>>("aml:previews", {});
export const useCustomPreviews = metaStore.useValue;
export function setCustomPreview(slug: string, meta: CustomPreviewMeta | null) {
  const cur = { ...metaStore.read() };
  if (meta) cur[slug] = meta;
  else delete cur[slug];
  metaStore.write(cur);
}
export function patchCustomPreview(slug: string, patch: Partial<CustomPreviewMeta>) {
  const cur = metaStore.read();
  if (!cur[slug]) return;
  metaStore.write({ ...cur, [slug]: { ...cur[slug], ...patch, updatedAt: Date.now() } });
}

// ---- theme -----------------------------------------------------------------------
const themeStore = createLocalStore<"dark" | "light">("aml:theme", "dark");
export const useTheme = themeStore.useValue;
export const setTheme = (t: "dark" | "light") => themeStore.write(t);

// ---- prompt builder selection (persisted so "Add to builder" works across pages) ---
const builderStore = createLocalStore<string[]>("aml:builder", []);
export const useBuilderSelection = builderStore.useValue;
export const readBuilderSelection = builderStore.read;
export function setBuilderSelection(slugs: string[]) {
  builderStore.write(slugs.slice(0, 3));
}
export function addToBuilder(slug: string): "added" | "exists" | "full" {
  const cur = builderStore.read();
  if (cur.includes(slug)) return "exists";
  if (cur.length >= 3) return "full";
  builderStore.write([...cur, slug]);
  return "added";
}
