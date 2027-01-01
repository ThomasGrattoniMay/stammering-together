import * as maplibregl from "maplibre-gl";
import { withBase } from "@/config/site";
import { mapColours as c, worldView, type EngineOptions, type MapEngine } from "./engine";
import { loadStreets } from "./osm-style";
import { loadOutlines } from "./outlines";

maplibregl.setWorkerUrl(withBase("/vendor/maplibre/maplibre-gl-worker.mjs"));

/** MapLibre GL over OpenStreetMap. If the streets cannot be loaded, the bundled country outlines stand in for them. */
export async function createOpenEngine(o: EngineOptions): Promise<MapEngine> {
  const [outlines, streets] = await Promise.all([loadOutlines(), loadStreets(o.dark, o.language)]);
  const firstLabel = streets ? streets.layers.findIndex((l) => l.type === "symbol") : -1;
  const split = firstLabel < 0 ? streets?.layers.length ?? 0 : firstLabel;
  const start = o.compact ? 0.2 : Math.max(0.6, Math.log2(o.container.clientWidth / 620));
  const map = new maplibregl.Map({
    container: o.container,
    center: [worldView.lng, worldView.lat], zoom: start, minZoom: 0, maxZoom: streets ? 17 : 7,
    attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false,
    cooperativeGestures: !o.compact, renderWorldCopies: true,
    style: streets ? {
      ...streets,
      sources: { ...streets.sources, countries: { type: "geojson", data: outlines } },
      layers: [
        ...streets.layers.slice(0, split),
        /* Invisible, so that a click still finds its country. */
        { id: "land", type: "fill", source: "countries", paint: { "fill-opacity": 0 } },
        { id: "selected", type: "fill", source: "countries", maxzoom: 9, filter: ["==", ["get", "code"], "none"], paint: { "fill-color": c.selected, "fill-opacity": o.dark ? 0.16 : 0.4 } },
        ...streets.layers.slice(split),
      ],
    } : {
      version: 8,
      sources: { countries: { type: "geojson", data: outlines } },
      layers: [
        { id: "sea", type: "background", paint: { "background-color": c.sea } },
        { id: "land", type: "fill", source: "countries", paint: { "fill-color": ["case", ["in", ["get", "code"], ["literal", o.listed]], c.listed, c.land] } },
        { id: "selected", type: "fill", source: "countries", filter: ["==", ["get", "code"], "none"], paint: { "fill-color": c.selected } },
        { id: "borders", type: "line", source: "countries", paint: { "line-color": c.border, "line-width": ["interpolate", ["linear"], ["zoom"], 0, 0.4, 5, 1.2] } },
      ],
    },
  });
  map.touchZoomRotate.disableRotation();
  map.on("moveend", o.onChange);
  map.on("click", "land", (e) => { const code = e.features?.[0]?.properties?.code; if (code) o.onCountry(String(code)); });
  map.on("mousemove", "land", (e) => { map.getCanvas().style.cursor = o.listed.includes(String(e.features?.[0]?.properties?.code)) ? "pointer" : ""; });
  await new Promise<void>((done) => map.once("load", () => done()));
  const canvas = map.getCanvas();
  canvas.setAttribute("tabindex", "-1");
  let markers: maplibregl.Marker[] = [];
  return {
    provider: streets ? "osm" : "open",
    bounds: () => { const b = map.getBounds(); return [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]; },
    zoom: () => map.getZoom() + 1,
    setMarkers: (list) => { markers.forEach((m) => m.remove()); markers = list.map((m) => new maplibregl.Marker({ element: m.element }).setLngLat([m.lng, m.lat]).addTo(map)); },
    focus: (lng, lat, zoom) => map.easeTo({ center: [lng, lat], zoom: zoom - 1, duration: 700 }),
    world: () => map.easeTo({ center: [worldView.lng, worldView.lat], zoom: start, duration: 700 }),
    zoomBy: (d) => map.easeTo({ zoom: map.getZoom() + d, duration: 250 }),
    highlight: (n) => map.setFilter("selected", ["==", ["get", "code"], n || "none"]),
    destroy: () => map.remove(),
  };
}
