import { withBase } from "@/config/site";
import { people, type PersonId } from "@/data/stories";

/*
 * Eleven portraits on a canvas. One fills the window, the others gather round it like a hung exhibition, and
 * then every photograph bends into its place in the ring of the StamConnect mark. The twelfth place stays open.
 */
export type TileId = PersonId | "yours";
export const tileIds: TileId[] = [...people.map((p) => p.id), "yours"];

/** Centre and height as fractions of the window, measured from the middle of the hanging area. `near` is how close a picture hangs to the visitor. */
interface Place { x: number; y: number; h: number; ratio?: number }
interface Tile { wide: Place; tall: Place; near: number; at: number; seat: number; half?: 0 | 1; focus: [number, number] }
const tiles: Record<TileId, Tile> = {
  maya: { wide: { x: 0.075, y: -0.03, h: 0.47 }, tall: { x: 0.0, y: 0.015, h: 0.26 }, near: 1, at: 0, seat: 0, focus: [0.5, 0.42] },
  gwen: { wide: { x: 0.262, y: -0.215, h: 0.32 }, tall: { x: 0.375, y: -0.155, h: 0.17 }, near: 1.25, at: 0.13, seat: 1, half: 0, focus: [0.5, 0.42] },
  ines: { wide: { x: -0.118, y: -0.185, h: 0.34 }, tall: { x: -0.37, y: -0.155, h: 0.17 }, near: 1.15, at: 0.17, seat: 7, half: 1, focus: [0.52, 0.34] },
  caio: { wide: { x: 0.285, y: 0.2, h: 0.28, ratio: 1.1 }, tall: { x: 0.34, y: 0.225, h: 0.12, ratio: 1.1 }, near: 1.3, at: 0.21, seat: 2, focus: [0.5, 0.5] },
  neema: { wide: { x: -0.262, y: -0.255, h: 0.27 }, tall: { x: -0.005, y: -0.225, h: 0.15 }, near: 0.9, at: 0.32, seat: 7, half: 0, focus: [0.5, 0.42] },
  ren: { wide: { x: 0.432, y: -0.06, h: 0.36 }, tall: { x: 0.47, y: 0.045, h: 0.15 }, near: 1.1, at: 0.35, seat: 1, half: 1, focus: [0.5, 0.62] },
  karim: { wide: { x: 0.105, y: 0.37, h: 0.2, ratio: 1.15 }, tall: { x: -0.01, y: 0.235, h: 0.11, ratio: 1 }, near: 0.95, at: 0.38, seat: 3, half: 0, focus: [0.5, 0.4] },
  lucia: { wide: { x: -0.42, y: -0.13, h: 0.36 }, tall: { x: -0.45, y: 0.045, h: 0.15 }, near: 1.2, at: 0.41, seat: 6, focus: [0.48, 0.3] },
  jiwoo: { wide: { x: 0.452, y: 0.265, h: 0.23 }, tall: { x: -0.34, y: 0.225, h: 0.12 }, near: 1, at: 0.44, seat: 3, half: 1, focus: [0.42, 0.4] },
  deniz: { wide: { x: 0.43, y: -0.385, h: 0.19, ratio: 1.2 }, tall: { x: 0.68, y: -0.03, h: 0.12 }, near: 0.8, at: 0.47, seat: 5, half: 0, focus: [0.45, 0.42] },
  putri: { wide: { x: -0.155, y: 0.13, h: 0.18 }, tall: { x: -0.7, y: -0.03, h: 0.12 }, near: 0.85, at: 0.5, seat: 5, half: 1, focus: [0.6, 0.35] },
  yours: { wide: { x: 0, y: 0.6, h: 0.2 }, tall: { x: 0, y: 0.5, h: 0.1 }, near: 1, at: 0.62, seat: 4, focus: [0.5, 0.5] },
};

export const gathering = 0.64; // from here the portraits move into the ring
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const t = clamp(v); return t * t * t * (t * (t * 6 - 15) + 10); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface View {
  progress: number;
  selected: TileId | null;
  hovered: TileId | null;
  rtl: boolean;
  still: boolean;
  /** Height of the site header, which covers the top of the window. */
  top: number;
}
export interface Box { x: number; y: number; w: number; h: number }
/** Side by side when there is room, one above the other on a phone. */
export const isWide = (w: number, h: number) => w >= 600 && w / h >= 1.1;
/** Where the chosen portrait hangs, so that the words can sit beside or under it. */
export function portraitBox(w: number, h: number, top: number, rtl: boolean): Box {
  if (!isWide(w, h)) return { x: 0, y: top, w, h: (h - top) * 0.4 };
  const pad = Math.max(24, Math.min(w * 0.05, 90) + Math.max(0, (w - 1408) / 2)), tall = Math.min((h - top) * 0.86, 720, (w * 0.4) / 0.8);
  return { x: rtl ? w - pad - tall * 0.8 : pad, y: top + (h - top - tall) / 2, w: tall * 0.8, h: tall };
}
export function ringBox(w: number, h: number, top: number, rtl: boolean) {
  const wide = isWide(w, h), r = wide ? Math.min(w * 0.3, (h - top) * 0.465) : Math.min(w * 0.455, (h - top) * 0.33);
  const beside = wide && w < 2 * r + 620;
  return { r, x: beside ? (rtl ? r + 20 : w - r - 20) : w / 2, y: wide ? top + (h - top) / 2 : top + r + 14, beside };
}

const SIDE = 16, COUNT = SIDE * 4;
type Shape = Float32Array;
/** Clockwise from the top left corner. */
function rectangle(out: Shape, { x, y, w, h }: Box) {
  for (let i = 0; i < SIDE; i++) {
    const t = i / SIDE;
    out.set([x + w * t, y], i * 2); out.set([x + w, y + h * t], (SIDE + i) * 2); out.set([x + w * (1 - t), y + h], (SIDE * 2 + i) * 2); out.set([x, y + h * (1 - t)], (SIDE * 3 + i) * 2);
  }
}
/** A piece of the ring. Its points start at whichever corner keeps the picture from twisting on the way in. */
function sector(out: Shape, cx: number, cy: number, inner: number, outer: number, from: number, to: number) {
  const mid = (((from + to) / 2 + 90) % 360 + 360) % 360, turn = Math.round(mid / 90) % 4; // 0 up, 1 right, 2 down, 3 left
  const put = (i: number, a: number, r: number) => { const q = ((a * Math.PI) / 180), k = ((i + turn * SIDE) % COUNT) * 2; out[k] = cx + Math.cos(q) * r; out[k + 1] = cy + Math.sin(q) * r; };
  for (let i = 0; i < SIDE; i++) { const t = i / SIDE; put(i, mix(from, to, t), outer); put(SIDE + i, to, mix(outer, inner, t)); put(SIDE * 2 + i, mix(to, from, t), inner); put(SIDE * 3 + i, from, mix(inner, outer, t)); }
}
function bounds(s: Shape): Box {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (let i = 0; i < COUNT * 2; i += 2) { const x = s[i]!, y = s[i + 1]!; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
  return { x: a, y: b, w: c - a, h: d - b };
}

export interface Placed extends Box { /** 0 hidden to 1 shown. */ shown: number; /** 0 on the wall, 1 in the ring. */ ring: number }

export function createVoicesScene(canvas: HTMLCanvasElement, place: (id: TileId, at: Placed) => void, disc: (x: number, y: number, r: number, shown: number) => void) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const scratch = document.createElement("canvas"), soft = scratch.getContext("2d")!;
  const pictures: Record<string, HTMLImageElement> = {};
  let view: View | null = null, width = 0, height = 0, dpr = 1, frame = 0, visible = false, ready = false, gone = false, before = 0, p = 0, dim = 0, hush = 0;
  const each = (v: number) => Object.fromEntries(tileIds.map((k) => [k, v])) as Record<TileId, number>;
  const open = each(0), lift = each(0);
  const shape = new Float32Array(COUNT * 2), other = new Float32Array(COUNT * 2);
  const blend = (t: number) => { for (let i = 0; i < shape.length; i++) shape[i] = mix(shape[i]!, other[i]!, t); };
  const seat = new Path2D(); for (let i = 0; i < 7; i++) { const a = ((i * 45 - 90 + (i > 3 ? 45 : 0)) * Math.PI) / 180; seat.moveTo(38 * Math.cos(a - 0.19), 38 * Math.sin(a - 0.19)); seat.arc(0, 0, 38, a - 0.19, a + 0.19); }

  function draw() {
    const v = view!, top = v.top, wide = isWide(width, height), flip = v.rtl ? -1 : 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
    const ring = ringBox(width, height, top, v.rtl), gathered = ease((p - gathering) / 0.24);
    const wall = ctx.createRadialGradient(ring.x, ring.y, 0, ring.x, ring.y, Math.max(width, height) * 0.75);
    wall.addColorStop(0, "#15243a"); wall.addColorStop(1, "#08111f"); ctx.fillStyle = wall; ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingQuality = "high";

    const arrive = ease(p / 0.26), settle = ease((p - 0.1) / 0.5), zoom = mix(wide ? 1.42 : 1.3, 1, settle);
    const midX = width / 2, midY = wide ? top + (height - top) * 0.5 : top + (height - top) * 0.36;
    const area = wide ? height - top : height;
    const order = [...tileIds].sort((a, b) => open[a] - open[b] || tiles[a].near - tiles[b].near);
    for (const id of order) {
      const t = tiles[id], here = wide ? t.wide : t.tall, i = tileIds.indexOf(id);
      const enter = id === "maya" ? 1 : ease((p - t.at + 0.05) / 0.12);
      const into = id === "maya" ? gathered : ease((p - gathering - (i % 6) * 0.012) / 0.2);
      // On the wall. Nearer pictures come in from further out, which gives the movement its depth.
      const z = 1 + (zoom - 1) * t.near + (1 - ease((p - t.at + 0.05) / 0.3)) * 0.35 * t.near;
      const h = here.h * area * mix(zoom, 1, 0.4) * (0.94 + 0.06 * enter), w = h * (here.ratio ?? 0.8);
      const hung: Box = { x: midX + here.x * flip * width * z - w / 2, y: midY + here.y * area * z - h / 2, w, h };
      if (id === "maya" && arrive < 1) {
        // At first the photograph is the window itself, with the person to one side of the words.
const full: Box = wide ? { x: v.rtl ? -width * 0.04 : width * 0.24, y: 0, w: width * 0.8, h: height } : { x: -width * 0.03, y: -height * 0.03, w: width * 1.06, h: height * 1.06 };
        for (const k of ["x", "y", "w", "h"] as const) hung[k] = mix(full[k], hung[k], arrive);
      }
      rectangle(shape, hung);
      if (into > 0) {
        const mid = t.seat * 45 - 90 - (1 - into) * 42 * flip, gap = 3.1, from = mid - 22.5 + gap, to = mid + 22.5 - gap, cut = 0.55, grow = 1 + lift[id] * 0.018;
        const [a, b] = t.half === undefined ? [from, to] : t.half === 0 ? [from, mid - cut] : [mid + cut, to];
        sector(other, ring.x, ring.y, ring.r * 0.53 * grow, ring.r * grow, a, b); blend(into);
      }
      const chosen = ease(open[id]);
      if (chosen > 0) { rectangle(other, portraitBox(width, height, top, v.rtl)); blend(chosen); }
      const box = bounds(shape), quiet = Math.max(dim * (1 - chosen), hush * (1 - lift[id]) * 0.42), shown = enter * (1 - dim * (1 - chosen) * 0.93);
      const flat = v.selected && v.selected !== id ? 0 : shown;
      place(id, { ...box, shown: flat, ring: into });
      if (shown < 0.004 || box.x > width || box.y > height || box.x + box.w < 0 || box.y + box.h < 0) continue;

      ctx.save(); ctx.globalAlpha = shown;
      const corner = mix(2, Math.min(11, ring.r * 0.035), into * (1 - chosen));
      ctx.beginPath(); ctx.moveTo((shape[0]! + shape[2]!) / 2, (shape[1]! + shape[3]!) / 2);
      for (let k = 1; k <= COUNT; k++) { const j = (k % COUNT) * 2, n = ((k + 1) % COUNT) * 2; if (k % SIDE) ctx.lineTo(shape[j]!, shape[j + 1]!); else ctx.arcTo(shape[j]!, shape[j + 1]!, shape[n]!, shape[n + 1]!, corner); }
      ctx.closePath(); ctx.clip();
      const im = pictures[id === "maya" && box.w > 640 && pictures["maya-l"]?.naturalWidth ? "maya-l" : id];
      if (id === "yours") {
        const g = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h); g.addColorStop(0, "#ead9b0"); g.addColorStop(1, "#c9a963"); ctx.fillStyle = g; ctx.fillRect(box.x, box.y, box.w, box.h);
        if (into > 0.5 && chosen < 1) { const k = ring.r * 0.045, x = box.x + box.w / 2, y = box.y + box.h * 0.5; ctx.globalAlpha = shown * (into * 2 - 1) * (1 - chosen); ctx.strokeStyle = "#0f1f33"; ctx.lineWidth = Math.max(1.5, ring.r * 0.006); ctx.beginPath(); ctx.moveTo(x - k, y); ctx.lineTo(x + k, y); ctx.moveTo(x, y - k); ctx.lineTo(x, y + k); ctx.stroke(); }
        if (chosen > 0.01) { const k = Math.min(box.w, box.h) * 0.006; ctx.globalAlpha = shown * chosen; ctx.translate(box.x + box.w / 2, box.y + box.h / 2); ctx.scale(k, k); ctx.lineWidth = 10.5; ctx.lineCap = "round"; ctx.strokeStyle = ctx.fillStyle = "#0f1f33"; ctx.stroke(seat); ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill(); }
      } else if (im?.naturalWidth) {
        const s = Math.max(box.w / im.naturalWidth, box.h / im.naturalHeight) * (1.02 + 0.05 * lift[id] * (1 - chosen) + 0.05 * (1 - enter)), iw = im.naturalWidth * s, ih = im.naturalHeight * s;
        const at = (want: number, size: number, room: number) => Math.min(0, Math.max(room - size, room / 2 - want * size));
        const ix = at(t.focus[0], iw, box.w), iy = at(t.focus[1], ih, box.h), melt = id === "maya" && wide ? clamp(1 - arrive * 2.4) * (1 - chosen) : 0;
        if (melt > 0) { // at first the near side of the portrait melts into the wall
          scratch.width = Math.ceil(box.w * dpr); scratch.height = Math.ceil(box.h * dpr);
          const g = soft.createLinearGradient(v.rtl ? scratch.width : 0, 0, scratch.width * (v.rtl ? 0.56 : 0.44), 0); g.addColorStop(0, `rgb(0 0 0 / ${1 - melt})`); g.addColorStop(1, "#000");
          soft.drawImage(im, ix * dpr, iy * dpr, iw * dpr, ih * dpr); soft.globalCompositeOperation = "destination-in"; soft.fillStyle = g; soft.fillRect(0, 0, scratch.width, scratch.height); soft.globalCompositeOperation = "source-over";
          ctx.drawImage(scratch, box.x, box.y, box.w, box.h);
        } else ctx.drawImage(im, box.x + ix, box.y + iy, iw, ih);
      }
      if (quiet > 0.01) { ctx.globalAlpha = shown * quiet; ctx.fillStyle = "#08111f"; ctx.fillRect(box.x, box.y, box.w, box.h); }
      ctx.restore();
    }

    // Shade behind the words, strongest while one portrait fills the window.
    const shade = (1 - arrive) * 0.86 + 0.5 * arrive * (1 - gathered); ctx.globalAlpha = shade * (1 - dim);
    if (shade * (1 - dim) > 0.01) {
      if (wide) { const x = v.rtl ? width : 0, g = ctx.createRadialGradient(x, height, 0, x, height, width * 0.62); g.addColorStop(0, "#08111f"); g.addColorStop(0.45, "rgb(8 17 31 / 0.8)"); g.addColorStop(1, "rgb(8 17 31 / 0)"); ctx.fillStyle = g; }
      else { const g = ctx.createLinearGradient(0, height * 0.45, 0, height); g.addColorStop(0, "rgb(8 17 31 / 0)"); g.addColorStop(0.45, "rgb(8 17 31 / 0.9)"); g.addColorStop(1, "#08111f"); ctx.fillStyle = g; }
      ctx.fillRect(0, 0, width, height);
    }

    const sun = ease((p - gathering - 0.1) / 0.16), r = ring.r * 0.43 * (0.6 + 0.4 * sun), seen = sun * (1 - dim);
    if (seen > 0.004) {
      const g = ctx.createRadialGradient(ring.x - r * 0.3, ring.y - r * 0.4, 0, ring.x, ring.y, r * 1.25); g.addColorStop(0, "#f3e7c9"); g.addColorStop(1, "#d8bd84");
      ctx.globalAlpha = seen; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ring.x, ring.y, r, 0, 7); ctx.fill();
    }
    disc(ring.x, ring.y, ring.r * 0.43, seen);
    ctx.globalAlpha = 1;
  }

  function tick(now: number) {
    frame = 0; if (!view || !ready || gone || !width) return;
    const dt = Math.min(64, now - before || 16); before = now; let settled = true;
    const near = (from: number, to: number, ms: number) => { const next = view!.still || Math.abs(to - from) < 0.0006 ? to : from + (to - from) * (1 - Math.exp(-dt / ms)); if (next !== to) settled = false; return next; };
    p = near(p, view.progress, 120); dim = near(dim, view.selected ? 1 : 0, 170); hush = near(hush, view.hovered && !view.selected ? 1 : 0, 160);
    for (const id of tileIds) { open[id] = near(open[id], view.selected === id ? 1 : 0, 190); lift[id] = near(lift[id], view.hovered === id ? 1 : 0, 160); }
    draw(); canvas.dataset.ready = ""; if (!settled) request(); else before = 0;
  }
  const request = () => { if (!frame && visible && !gone) frame = requestAnimationFrame(tick); };
  const size = new ResizeObserver(() => {
    width = canvas.clientWidth; height = canvas.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5.5e6 / Math.max(1, width * height)));
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); request();
  });
  size.observe(canvas);
  const sight = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); before = 0; request(); }, { rootMargin: "100px" });
  sight.observe(canvas);
  const load = (n: string) => { const im = new Image(); im.decoding = "async"; im.src = withBase(`/people/${n}.webp`); pictures[n] = im; return im.decode().catch(() => {}); };
  load("maya-l").then(() => { ready = true; if (view) p = view.progress; request(); });
  for (const person of people) load(person.id).then(request);

  return { set(next: View) { view = next; request(); }, destroy() { gone = true; cancelAnimationFrame(frame); size.disconnect(); sight.disconnect(); } };
}
