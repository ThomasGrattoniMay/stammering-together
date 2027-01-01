import * as maplibregl from "maplibre-gl";
import { withBase } from "@/config/site";
import { mapColours as c, worldView, type EngineOptions, type MapEngine } from "./engine";
import { loadOutlines } from "./outlines";

maplibregl.setWorkerUrl(withBase("/vendor/maplibre/maplibre-gl-worker.mjs"));

/** Built-in map: MapLibre GL with bundled country outlines. Needs no key and contacts no outside service. */
export async function createOpenEngine(o: EngineOptions): Promise<MapEngine> {
  const outlines = await loadOutlines();
  const start = o.compact ? 0.2 : Math.max(0.6, Math.log2(o.container.clientWidth / 620));
  const map = new maplibregl.Map({
    container: o.container,
    center: [worldView.lng, worldView.lat], zoom: start, minZoom: 0, maxZoom: 7,
    attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false,
    cooperativeGestures: !o.compact, renderWorldCopies: true,
    style: {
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
    provider: "open",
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
