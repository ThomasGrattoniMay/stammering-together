import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { FeatureCollection, Geometry, Position } from "geojson";
import { withBase } from "@/config/site";

/** Keeps outlines that cross the 180° meridian (Russia, Fiji) in one piece, instead of drawing a line across the map. */
const unwrap = (ring: Position[]): Position[] => {
  let shift = 0;
  return ring.map((p, i) => {
    const previous = ring[i - 1];
    if (previous) { const jump = p[0]! - previous[0]!; if (jump > 180) shift -= 360; else if (jump < -180) shift += 360; }
    return [p[0]! + shift, p[1]!];
  });
};
const continuous = (g: Geometry): Geometry =>
  g.type === "Polygon" ? { ...g, coordinates: g.coordinates.map(unwrap) } : g.type === "MultiPolygon" ? { ...g, coordinates: g.coordinates.map((p) => p.map(unwrap)) } : g;

let cached: Promise<FeatureCollection<Geometry, { name: string }>> | null = null;

/** Country outlines from Natural Earth (public domain), loaded once. Antarctica is left out. */
export function loadOutlines() {
  cached ??= fetch(withBase("/geo/countries-50m.json")).then(async (r) => {
    if (!r.ok) throw new Error("Country outlines could not be loaded");
    const topology = (await r.json()) as Topology<{ countries: GeometryCollection<{ name: string }> }>;
    const all = feature(topology, topology.objects.countries);
    return { ...all, features: all.features.filter((f) => f.id !== "010").map((f) => ({ ...f, geometry: continuous(f.geometry), properties: { ...f.properties, code: String(f.id ?? "") } })) };
  }).catch((error) => { cached = null; throw error; });
  return cached;
}
