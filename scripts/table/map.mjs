/* Projects the world onto the round tabletop (van der Grinten: the whole world in a circle) for scene.py,
   and the cities the light travels between for the website. Units: 1 = table radius, y down. */
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoProjection, geoStream } from "d3-geo";
import { feature } from "topojson-client";
const require = createRequire(import.meta.url);
const P = Math.PI;
const vanDerGrinten = (l, p) => {
  if (Math.abs(p) < 1e-6) return [l, 0];
  const s = Math.asin(Math.min(1, Math.abs((2 * p) / P)));
  if (Math.abs(l) < 1e-6 || Math.abs(Math.abs(p) - P / 2) < 1e-6) return [0, Math.sign(p) * P * Math.tan(s / 2)];
  const A = Math.abs(P / l - l / P) / 2, A2 = A * A, c = Math.cos(s), G = c / (Math.sin(s) + c - 1), G2 = G * G;
  const p0 = G * (2 / Math.sin(s) - 1), p2 = p0 * p0, S = p2 + A2, d = G - p2, Q = A2 + G;
  return [
    (Math.sign(l) * P * (A * d + Math.sqrt(A2 * d * d - S * (G2 - p2)))) / S,
    (Math.sign(p) * P * (p0 * Q - A * Math.sqrt((A2 + 1) * S - Q * Q))) / S,
  ];
};
const project = geoProjection(vanDerGrinten).rotate([-11, 0]).scale(0.93 / P).translate([0, 0.15]).precision(0.0004);
const world = JSON.parse(fs.readFileSync(require.resolve("world-atlas/land-50m.json"), "utf8"));
const rings = [];
let ring = null;
geoStream(feature(world, world.objects.land), project.stream({
  polygonStart() {}, polygonEnd() {}, lineStart() { ring = []; }, point(x, y) { ring.push([x, y]); },
  lineEnd() {
    const area = Math.abs(ring.reduce((a, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length]; return a + x * v - u * y; }, 0) / 2);
    const middle = ring.reduce((a, q) => a + q[1], 0) / ring.length; // leaves Antarctica out, to keep the rim clear
    if (area > 0.00002 && middle < 0.5) rings.push(ring.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]));
  },
}));
const cities = { london: [0, 51], lagos: [4, 7], delhi: [77, 28], tokyo: [139, 36], saoPaulo: [-46, -23], newYork: [-74, 41], mexico: [-99, 19], cairo: [31, 30], nairobi: [37, -1], capeTown: [18, -33], sydney: [151, -33], warsaw: [21, 52], lima: [-77, -12], jakarta: [107, -6], vancouver: [-123, 49], reykjavik: [-21, 64], beijing: [116, 40], dhaka: [90, 24], istanbul: [29, 41], auckland: [174, -37] };
fs.writeFileSync(process.argv[2] ?? "/tmp/scene/land.json", JSON.stringify(rings));
console.log(rings.length, rings.flat().length);
console.log(JSON.stringify(Object.fromEntries(Object.entries(cities).map(([k, v]) => [k, project(v).map((n) => +n.toFixed(3))]))));
