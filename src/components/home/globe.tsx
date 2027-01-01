"use client";
import { useEffect, useRef } from "react";
import { flatGlobe } from "./flat-globe";

/** A turning globe, lit at the places in the directory. It can be dragged, rests off screen and stays still for reduced motion. */
export function Globe({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let clean: (() => void) | undefined, live = true;
    const canvas = () => { const c = document.createElement("canvas"); c.style.cssText = "width:100%;height:100%;display:block"; node.replaceChildren(c); return c; };
    import("./solid-globe").then((m) => m.solidGlobe(canvas(), still, () => undefined))
      .catch(() => (live ? flatGlobe(canvas(), still) : undefined))
      .then((done) => { if (live) clean = done; else done?.(); });
    return () => { live = false; clean?.(); };
  }, []);
  return <div ref={host} aria-hidden className={`aspect-square touch-pan-y cursor-grab active:cursor-grabbing ${className ?? ""}`} />;
}
