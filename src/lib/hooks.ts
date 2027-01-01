"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import hausa from "@/i18n/hausa-names.json";

const noop = () => () => {};
/** False during static rendering and hydration, true afterwards. */
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

/** Today's date, or null until the page is running in a browser. */
export function useToday() {
  const mounted = useMounted();
  return useMemo(() => (mounted ? new Date() : null), [mounted]);
}

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (notify) => { const m = window.matchMedia(query); m.addEventListener("change", notify); return () => m.removeEventListener("change", notify); },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True once the element has come near the viewport. Used to delay heavy parts. */
export function useNearViewport<T extends Element>(margin = "400px") {
  const [node, ref] = useState<T | null>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!node || near) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) setNear(true); }, { rootMargin: margin });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, near, margin]);
  return [ref, near] as const;
}

export function useNames(tag: string) {
  return useMemo(() => {
    /* Some browsers do not carry Hausa names, so they come with the page. */
    if (tag === "ha") return { country: (code: string) => (hausa.region as Record<string, string>)[code] ?? code, language: (code: string) => (hausa.language as Record<string, string>)[code] ?? code };
    const region = new Intl.DisplayNames([tag], { type: "region" });
    const language = new Intl.DisplayNames([tag], { type: "language" });
    const safe = (d: Intl.DisplayNames) => (code: string) => { try { return d.of(code) ?? code; } catch { return code; } };
    return { country: safe(region), language: safe(language) };
  }, [tag]);
}
