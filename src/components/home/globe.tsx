"use client";
import { useEffect, useRef } from "react";
import { organisations } from "@/data/organisations";
import dots from "./land-dots.json";

type Vec = [number, number, number];
const rad = Math.PI / 180;
const toVec = (lng: number, lat: number): Vec => [Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lng * rad)];
const land: Vec[] = Array.from({ length: dots.length / 2 }, (_, i) => toVec(dots[i * 2]!, dots[i * 2 + 1]!));
const places: Vec[] = organisations.filter((o) => o.lat !== undefined && o.lng !== undefined).map((o) => toVec(o.lng!, o.lat!));

/** Great-circle links between listed places, lifted off the surface. Decorative: no real relationship is implied. */
const links = places.flatMap((a, i) => {
  const b = places[(i * 7 + 11) % places.length]!;
  const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  if (i % 3 || angle < 0.35 || angle > 1.3) return [];
  const points = Array.from({ length: 33 }, (_, k): Vec => {
    const t = k / 32, s = Math.sin(angle), p = Math.sin((1 - t) * angle) / s, q = Math.sin(t * angle) / s, lift = 1 + Math.sin(t * Math.PI) * angle * 0.1;
    return [(a[0] * p + b[0] * q) * lift, (a[1] * p + b[1] * q) * lift, (a[2] * p + b[2] * q) * lift];
  });
  return [{ points, phase: (i * 0.37) % 1 }];
});

/** A slowly turning globe lit at the places in the directory. It can be dragged, stops off screen and stays still for reduced motion. */
export function Globe({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tilt = 24 * rad, ct = Math.cos(tilt), st = Math.sin(tilt);
    let spin = -18 * rad, size = 0, frame = 0, last = 0, visible = false, drag: number | null = null;

    const draw = (now: number) => {
      const light = document.documentElement.dataset.theme === "light";
      const rgb = light ? "20,43,58" : "150,178,200", warm = light ? "178,128,20" : "246,221,130", line = light ? "23,92,96" : "127,209,192";
      const cs = Math.cos(spin), ss = Math.sin(spin), R = size * 0.455, c = size / 2;
      const turn = ([x, y, z]: Vec): Vec => { const x1 = x * cs + z * ss, z1 = z * cs - x * ss; return [c + x1 * R, c - (y * ct - z1 * st) * R, y * st + z1 * ct]; };
      g.clearRect(0, 0, size, size);
      const fill = g.createRadialGradient(c, c - R * 0.7, R * 0.1, c, c, R);
      if (light) { fill.addColorStop(0, "#ffffff"); fill.addColorStop(1, "#e9eee9"); } else { fill.addColorStop(0, "#1a2a38"); fill.addColorStop(1, "#0a1018"); }
      g.fillStyle = fill; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
      const air = g.createRadialGradient(c, c, R * 0.97, c, c, size / 2);
      air.addColorStop(0, `rgba(${line},${light ? 0.16 : 0.3})`); air.addColorStop(1, `rgba(${line},0)`);
      g.fillStyle = air; g.beginPath(); g.arc(c, c, size / 2, 0, 2 * Math.PI); g.moveTo(c + R, c); g.arc(c, c, R, 0, 2 * Math.PI, true); g.fill();
      g.beginPath(); g.arc(c, c, R, 0, 2 * Math.PI);
      g.strokeStyle = `rgba(${rgb},.28)`; g.lineWidth = 1; g.stroke();
      const unit = Math.max(1, size / 560);
      for (const v of land) { const [x, y, z] = turn(v); if (z > 0) { g.fillStyle = `rgba(${rgb},${0.25 + z * 0.65})`; g.fillRect(x - unit / 2, y - unit / 2, unit * 1.25, unit * 1.25); } }
      g.lineWidth = 1.1;
      for (const { points, phase } of links) {
        const at = still ? 1 : ((now / 5200 + phase) % 1) * 1.5;
        for (let k = 1; k < points.length; k++) {
          const [x0, y0, z0] = turn(points[k - 1]!), [x1, y1, z1] = turn(points[k]!);
          if (z0 < 0.02 || z1 < 0.02) continue;
          const glow = still ? 0.35 : Math.max(0, 1 - Math.abs(k / 32 - at) * 4);
          g.strokeStyle = `rgba(${line},${0.16 + glow * 0.75})`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        }
      }
      for (const v of places) {
        const [x, y, z] = turn(v); if (z < 0) continue;
        g.fillStyle = `rgba(${warm},${0.16 * z})`; g.beginPath(); g.arc(x, y, 7 * unit, 0, 7); g.fill();
        g.fillStyle = `rgba(${warm},${0.35 + z * 0.65})`; g.beginPath(); g.arc(x, y, 2 * unit, 0, 7); g.fill();
      }
    };
    const loop = (now: number) => {
      if (drag === null) spin += Math.min(50, now - last) * 0.00006;
      last = now; draw(now);
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const fit = () => { const ratio = Math.min(2, devicePixelRatio || 1); size = canvas.clientWidth; canvas.width = canvas.height = Math.round(size * ratio); g.setTransform(ratio, 0, 0, ratio, 0, 0); wake(); };
    const down = (e: PointerEvent) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (drag !== null) { spin += (e.clientX - drag) / (size * 0.46); drag = e.clientX; wake(); } };
    const up = () => { drag = null; };
    const resize = new ResizeObserver(fit);
    const seen = new IntersectionObserver(([e]) => { visible = e!.isIntersecting; if (visible) wake(); });
    const theme = new MutationObserver(wake);
    resize.observe(canvas); seen.observe(canvas); theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); theme.disconnect(); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); };
  }, []);
  return <canvas ref={ref} aria-hidden className={`aspect-square touch-pan-y cursor-grab active:cursor-grabbing ${className ?? ""}`} />;
}
