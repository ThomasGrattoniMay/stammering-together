import { withBase } from "@/config/site";
import layers from "./table-layers.json";

/*
 * The table, drawn from above on a canvas out of separate photographs: the floor, the chairs with
 * their own shadows, the tabletop, and what each seat brings to it. Distances are in metres on the
 * floor, measured from the middle of the table. The pictures are made by scripts/table.
 */
export const seatKeys = ["organisations", "events", "resources", "services", "invitation", "people", "families", "peers"] as const;
export type SeatKey = (typeof seatKeys)[number];
type Point = readonly [number, number];

/** Direction of each seat from the middle, clockwise from the right, in degrees. */
const angle: Record<SeatKey, number> = { organisations: -90, events: -45, resources: 0, services: 45, invitation: 90, people: 135, families: 180, peers: 225 };
const out = (k: SeatKey, r: number): Point => [Math.cos((angle[k] * Math.PI) / 180) * r, Math.sin((angle[k] * Math.PI) / 180) * r];
/** Where a seat is pressed, and where its name goes. */
export const seatAt = (k: SeatKey): Point => {
  const [x, y] = out(k, k === "invitation" ? 1.47 : 1.3), aside = k === "peers" ? 0.245 : k === "families" ? -0.145 : 0, a = (angle[k] * Math.PI) / 180;
  return [x - Math.sin(a) * aside, y + Math.cos(a) * aside];
};
/** How far the furthest chair back is from the middle. */
export const REACH = 1.84;

const TABLE = 1.09; // the tabletop is nearer the camera than the floor, so it looks a little larger
const city: Record<string, Point> = { london: [-0.051, -0.139], lagos: [-0.036, 0.114], delhi: [0.333, -0.001], tokyo: [0.638, -0.063], saoPaulo: [-0.29, 0.272], newYork: [-0.416, -0.085], mexico: [-0.563, 0.047], cairo: [0.1, -0.01], nairobi: [0.134, 0.155], capeTown: [0.035, 0.327], sydney: [0.703, 0.346], warsaw: [0.046, -0.146], lima: [-0.453, 0.213], jakarta: [0.496, 0.181], vancouver: [-0.64, -0.165], reykjavik: [-0.137, -0.242], beijing: [0.517, -0.084], dhaka: [0.402, 0.021] };
const routes: [string, string][] = [["london", "lagos"], ["newYork", "london"], ["saoPaulo", "london"], ["delhi", "nairobi"], ["tokyo", "delhi"], ["sydney", "jakarta"], ["mexico", "lima"], ["warsaw", "cairo"], ["jakarta", "delhi"], ["vancouver", "newYork"], ["nairobi", "capeTown"], ["reykjavik", "warsaw"]];
const reaches: Record<SeatKey, string[]> = {
  organisations: ["reykjavik", "london", "warsaw", "delhi"], events: ["warsaw", "beijing", "lagos", "tokyo"], resources: ["tokyo", "jakarta", "delhi", "cairo"], services: ["sydney", "jakarta", "nairobi", "capeTown"],
  invitation: ["capeTown", "lagos", "saoPaulo", "london", "delhi"], people: ["saoPaulo", "lima", "capeTown", "lagos"], families: ["mexico", "lima", "newYork", "saoPaulo"], peers: ["vancouver", "newYork", "reykjavik", "mexico"],
};

interface Curve { a: Point; b: Point; c: Point; at: number; seat?: SeatKey }
const bend = (a: Point, c: Point, lift: number): Point => [(a[0] + c[0]) / 2 - (c[1] - a[1]) * lift * 0.5, (a[1] + c[1]) / 2 - Math.hypot(c[0] - a[0], c[1] - a[1]) * lift];
const curves: Curve[] = [
  ...routes.map(([p, q], i) => ({ a: city[p]!, c: city[q]!, b: bend(city[p]!, city[q]!, 0.24), at: i / routes.length })),
  ...seatKeys.flatMap((seat) => reaches[seat].map((q, i) => { const a = out(seat, 0.68), c = city[q]!; return { a, c, b: bend(a, c, i % 2 ? 0.16 : -0.1), at: i * 0.12, seat }; })),
];
const along = ({ a, b, c }: Curve, t: number): Point => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]];

const names = ["floor", "table", "detail", ...seatKeys.flatMap((k) => [`seat-${k}`, `thing-${k}`])].filter((n) => !n.startsWith("thing-") || n.slice(6) in layers.thing);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Slow at both ends. */
const ease = (v: number) => { const t = clamp(v); return t * t * t * (t * (t * 6 - 15) + 10); };

export interface View {
  /** 0 to 1 through the section. */
  progress: number;
  selected: SeatKey | null;
  hovered: SeatKey | null;
  /** Middle and half-size of the space left for the table, in CSS pixels. */
  x: number; y: number; half: number;
  /** How much closer the camera moves to a chosen seat. */
  lean: number;
  still: boolean;
}

export const reveal = 0.34; // by here the whole table is in view
export const closing = 0.8; // from here the empty chair has the floor

export function createTableScene(canvas: HTMLCanvasElement, place: (k: SeatKey, x: number, y: number, scale: number) => void) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const buffer = document.createElement("canvas"), still = buffer.getContext("2d", { alpha: false })!;
  const pictures: Record<string, HTMLImageElement> = {};
  let view: View | null = null, width = 0, height = 0, dpr = 1, frame = 0, visible = false, ready = false, gone = false, before = 0, clock = 0, buffered = "";
  const lift = Object.fromEntries(seatKeys.map((k) => [k, 0])) as Record<SeatKey, number>;
  let p = 0, focus = 0, settled = false;
  const room = { x: 0, y: 0, half: 0 }; // follows the space left by the words, without jumping
  const light: [number, number] = [0, 0];
  const pan: [number, number] = [0, 0];

  const camera = () => {
    const v = { ...view!, ...room }, open = ease(p / reveal), base = v.half / REACH;
    const close = Math.max(width, height * 1.35) * 0.92; // the opening frame shows about one continent and its neighbours
    const k = Math.exp(Math.log(Math.max(close, base * 2.1)) * (1 - open) + Math.log(base) * open) * (1 + focus * v.lean);
    const mx = (width / 2) * (1 - open) + v.x * open, my = (height / 2) * (1 - open) + v.y * open;
    const look: Point = [0.02 + 0.22 * (p / reveal), 0.02];
    return { k, x: mx - look[0] * k * (1 - open) - pan[0] * k * v.lean * 1.1, y: my - look[1] * k * (1 - open) - pan[1] * k * v.lean * 1.1 };
  };

  function photograph(g: CanvasRenderingContext2D, c: ReturnType<typeof camera>) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#dfdbce"; g.fillRect(0, 0, width, height);
    g.imageSmoothingQuality = "high";
    const put = (name: string, x: number, y: number, w: number, h: number) => { const im = pictures[name]; if (im?.naturalWidth) g.drawImage(im, c.x + x * c.k, c.y + y * c.k, w * c.k, h * c.k); };
    const cover = Math.max(1, (width + Math.abs(c.x - width / 2) * 2) / (8 * c.k), (height + Math.abs(c.y - height / 2) * 2) / (5 * c.k));
    if (cover > 1) { // very wide or tall windows: stretch the floor behind, the original sits over its middle
      put("floor", -4 * cover, -2.5 * cover, 8 * cover, 5 * cover);
    } else put("floor", -4, -2.5, 8, 5);
    const piece = (kind: "seat" | "thing", k: SeatKey) => {
      const box = (layers[kind] as Partial<Record<SeatKey, number[]>>)[k]; if (!box) return;
      const [x, y, w, h] = box as [number, number, number, number], n = lift[k];
      if (n < 0.002) return put(`${kind}-${k}`, x, y, w, h);
      const [dx, dy] = out(k, kind === "seat" ? 0.055 * n : -0.022 * n), [sx, sy] = kind === "seat" ? seatAt(k) : out(k, 0.87);
      g.save(); g.translate(c.x + (sx + dx) * c.k, c.y + (sy + dy) * c.k); g.rotate((kind === "seat" ? 0.045 : -0.03) * n * (angle[k] > 0 && angle[k] < 180 ? -1 : 1)); g.scale(1 + 0.012 * n, 1 + 0.012 * n); g.translate(-c.x - sx * c.k, -c.y - sy * c.k);
      put(`${kind}-${k}`, x, y, w, h); g.restore();
    };
    const under = g.createRadialGradient(c.x + 0.02 * c.k, c.y + 0.03 * c.k, 0.96 * c.k, c.x + 0.02 * c.k, c.y + 0.03 * c.k, 1.2 * c.k); // the table rests on the floor: a faint shade at its edge, no cast shadow
    under.addColorStop(0, "rgb(70 62 50 / 0.2)"); under.addColorStop(0.45, "rgb(70 62 50 / 0.06)"); under.addColorStop(1, "rgb(70 62 50 / 0)");
    g.fillStyle = under; g.beginPath(); g.arc(c.x, c.y, 1.25 * c.k, 0, 7); g.fill();
    for (const k of seatKeys) piece("seat", k);
    put("table", -1.15, -1.15, 2.3, 2.3);
    const close = clamp(1.6 - p / reveal / 0.45); // near the table, a closer photograph of the same place
    if (close > 0) { g.globalAlpha = close; put("detail", -0.67, -0.42, 1.34, 0.84); g.globalAlpha = 1; }
    for (const k of seatKeys) piece("thing", k);
    const dusk = 1 - ease(p / reveal / 0.9);
    if (dusk > 0.003) { // at first the light only grazes the map, then it opens up
      const sweep = (p / reveal) * 0.5, beam = g.createLinearGradient(width * (0.05 + sweep), 0, width * (0.95 + sweep * 0.4), height);
      const dark = (v: number) => `rgb(33 40 42 / ${v * dusk})`;
      beam.addColorStop(0, dark(0.62)); beam.addColorStop(0.26, dark(0.16)); beam.addColorStop(0.42, dark(0)); beam.addColorStop(0.55, dark(0.04)); beam.addColorStop(0.8, dark(0.46)); beam.addColorStop(1, dark(0.72));
      g.globalCompositeOperation = "multiply"; g.fillStyle = beam; g.fillRect(0, 0, width, height); g.globalCompositeOperation = "source-over";
    }
    if (focus > 0.003) { // the room falls quiet around the chosen seat
      const x = c.x + light[0] * 1.05 * c.k, y = c.y + light[1] * 1.05 * c.k, r = 2.3 * c.k;
      const shade = g.createRadialGradient(x, y, 0.42 * c.k, x, y, r);
      shade.addColorStop(0, "rgb(70 62 50 / 0)"); shade.addColorStop(0.3, `rgb(70 62 50 / ${0.07 * focus})`); shade.addColorStop(1, `rgb(70 62 50 / ${0.24 * focus})`);
      g.globalCompositeOperation = "multiply"; g.fillStyle = shade; g.fillRect(0, 0, width, height);
      const glow = g.createRadialGradient(x, y, 0, x, y, 0.75 * c.k);
      glow.addColorStop(0, `rgb(255 240 212 / ${0.34 * focus})`); glow.addColorStop(1, "rgb(255 240 212 / 0)");
      g.globalCompositeOperation = "soft-light"; g.fillStyle = glow; g.fillRect(0, 0, width, height);
      g.globalCompositeOperation = "source-over";
    }
  }

  function connections(c: ReturnType<typeof camera>, chosen: SeatKey | null) {
    const k = c.k * TABLE, at = ([x, y]: Point): Point => [c.x + x * k, c.y + y * k], unit = Math.max(0.8, Math.min(1.5, k / 260));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = "round";
    const world = view!.still ? 1 : clamp((p - reveal + 0.04) / 0.24);
    for (const curve of curves) {
      const mine = curve.seat ? lift[curve.seat] * (curve.seat === chosen ? 1 : 0.6) : 0;
      const drawn = curve.seat ? ease(mine * 1.5 - curve.at) : ease(world * 2 - curve.at);
      const strength = curve.seat ? Math.min(1, mine * 1.4) : 1 - focus * 0.78;
      if (drawn < 0.004 || strength < 0.02) continue;
      const [ax, ay] = at(curve.a), steps = 30;
      ctx.globalAlpha = strength * 0.9; ctx.strokeStyle = "#a67c33"; ctx.lineWidth = 1.15 * unit;
      ctx.beginPath(); ctx.moveTo(ax, ay);
      for (let i = 1; i <= steps; i++) { const [x, y] = at(along(curve, (i / steps) * drawn)); ctx.lineTo(x, y); }
      ctx.stroke();
      const dot = ([x, y]: Point, r: number) => { ctx.fillStyle = "#8f6823"; ctx.beginPath(); ctx.arc(x, y, r * unit, 0, 7); ctx.fill(); ctx.fillStyle = "#fff6df"; ctx.beginPath(); ctx.arc(x, y, r * unit * 0.58, 0, 7); ctx.fill(); };
      if (!curve.seat) dot([ax, ay], 2.7);
      if (drawn > 0.97) dot(at(curve.c), 2.7);
      if (drawn > 0.97 && !view!.still) { // something useful on its way, unhurried
        const t = (clock / 5200 + curve.at * 1.7) % 1.5; if (t > 1) continue;
        const [x, y] = at(along(curve, ease(t))), r = 7 * unit, halo = ctx.createRadialGradient(x, y, 0, x, y, r);
        halo.addColorStop(0, "rgb(255 250 236 / 0.95)"); halo.addColorStop(0.28, "rgb(255 240 205 / 0.75)"); halo.addColorStop(1, "rgb(255 232 184 / 0)");
        ctx.globalAlpha = strength * Math.sin(t * Math.PI); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function tick(now: number) {
    frame = 0;
    if (!view || !ready || gone || !width) return;
    const dt = Math.min(64, now - before || 16); before = now; clock += dt;
    const jump = view.still, near = (from: number, to: number, ms: number) => (jump || Math.abs(to - from) < 0.0006 ? to : from + (to - from) * (1 - Math.exp(-dt / ms)));
    const last = !jump && view.progress > closing, chosen = view.selected ?? (last ? "invitation" : null);
    p = near(p, view.progress, 110);
    settled = p === view.progress;
    for (const k of seatKeys) { const to = k === chosen ? 1 : k === view.hovered ? 0.45 : 0; lift[k] = near(lift[k], to, 210); settled &&= lift[k] === to; }
    for (const a of ["x", "y", "half"] as const) { room[a] = !room[a] || Math.abs(room[a] - view[a]) < 0.2 ? view[a] : near(room[a], view[a], 180); settled &&= room[a] === view[a]; }
    const to = chosen ? 1 : 0; focus = near(focus, to, 260); settled &&= focus === to;
    if (chosen) { const s = seatAt(chosen); for (const i of [0, 1] as const) { light[i] = focus < 0.05 ? s[i] : near(light[i], s[i], 240); pan[i] = near(pan[i], s[i], 300); settled &&= light[i] === s[i] && pan[i] === s[i]; } }
    else for (const i of [0, 1] as const) { pan[i] = near(pan[i], 0, 300); settled &&= pan[i] === 0; }

    const c = camera();
    if (settled) { // only the lights are moving now, so the photograph underneath is kept
      const key = [width, height, dpr, c.x, c.y, c.k, chosen, view.hovered].join();
      if (key !== buffered) { buffer.width = canvas.width; buffer.height = canvas.height; photograph(still, c); buffered = key; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(buffer, 0, 0);
    } else { buffered = ""; photograph(ctx, c); }
    connections(c, chosen);
    for (const k of seatKeys) { const [x, y] = seatAt(k), [dx, dy] = out(k, 0.055 * lift[k]); place(k, c.x + (x + dx) * c.k, c.y + (y + dy) * c.k, c.k); }
    canvas.dataset.ready = "";
    if (!settled || (!jump && p > reveal - 0.06)) request();
  }
  const request = () => { if (!frame && visible && !gone) frame = requestAnimationFrame(tick); };

  const size = new ResizeObserver(() => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5.5e6 / Math.max(1, width * height)));
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); buffered = ""; request();
  });
  size.observe(canvas);
  const sight = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); before = 0; request(); }, { rootMargin: "100px" });
  sight.observe(canvas);
  Promise.all(names.map((n) => { const im = new Image(); im.decoding = "async"; im.src = withBase(`/table/${n}.webp`); pictures[n] = im; return im.decode().catch(() => {}); })).then(() => { ready = true; if (view) p = view.progress; request(); });

  return {
    set(next: View) { view = next; buffered = ""; request(); },
    destroy() { gone = true; cancelAnimationFrame(frame); size.disconnect(); sight.disconnect(); },
  };
}
