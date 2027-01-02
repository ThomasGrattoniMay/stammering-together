"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { placeNames } from "@/lib/intl";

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
  return useMemo(() => placeNames(tag), [tag]);
}
