import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { siteConfig } from "@/config/site";
import { mapColours as c, worldView, type EngineOptions, type MapEngine } from "./engine";
import { loadOutlines } from "./outlines";

declare global { interface Window { gm_authFailure?: () => void } }

let configured = false;
/** Set when Google rejects the key. Every map on the page then uses the built-in one. */
let rejected = false;
const rejectionListeners = new Set<() => void>();
export const googleAvailable = () => Boolean(siteConfig.maps.googleApiKey) && !rejected;
export const onGoogleRejected = (fn: () => void) => { rejectionListeners.add(fn); return () => { rejectionListeners.delete(fn); }; };

const styles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: c.land }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4A5F69" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: c.land }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: c.sea }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: c.border }] },
  { featureType: "administrative.province", stylers: [{ visibility: "off" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ECE8DD" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
];

/** Google Maps, in the platform's colours, with the same markers and country shading as the built-in map. */
export async function createGoogleEngine(o: EngineOptions): Promise<MapEngine> {
  if (!configured) {
    configured = true;
    window.gm_authFailure = () => { rejected = true; rejectionListeners.forEach((fn) => fn()); };
    setOptions({ key: siteConfig.maps.googleApiKey!, v: "quarterly", language: o.language });
  }
  const [{ Map, OverlayView }, outlines] = await Promise.all([importLibrary("maps") as Promise<google.maps.MapsLibrary>, loadOutlines()]);
  if (rejected) throw new Error("Google Maps key was not accepted");
  const start = o.compact ? 1 : o.container.clientWidth > 1100 ? 2.4 : 1.6;
  const map = new Map(o.container, {
    center: worldView, zoom: start, minZoom: 1, maxZoom: 16, styles, isFractionalZoomEnabled: true,
    disableDefaultUI: true, clickableIcons: false, keyboardShortcuts: false, backgroundColor: c.sea,
    gestureHandling: o.compact ? "greedy" : "cooperative",
  });

  let selected: string | null = null;
  map.data.addGeoJson(outlines);
  const restyle = () => map.data.setStyle((f) => {
    const code = String(f.getProperty("code"));
    const isListed = o.listed.includes(code);
    return { fillColor: code === selected ? c.selected : c.listed, fillOpacity: code === selected ? 0.65 : isListed ? 0.55 : 0, strokeWeight: 0, cursor: isListed ? "pointer" : "default" };
  });
  restyle();
  map.data.addListener("click", (e: google.maps.Data.MouseEvent) => o.onCountry(String(e.feature.getProperty("code"))));
  map.addListener("idle", o.onChange);

  class HtmlMarker extends OverlayView {
    constructor(private at: google.maps.LatLng, private el: HTMLElement) { super(); this.setMap(map); }
    override onAdd() { this.el.style.position = "absolute"; OverlayView.preventMapHitsAndGesturesFrom(this.el); this.getPanes()!.overlayMouseTarget.appendChild(this.el); }
    override draw() { const p = this.getProjection()?.fromLatLngToDivPixel(this.at); if (p) this.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; }
    override onRemove() { this.el.remove(); }
  }
  await new Promise<void>((done) => google.maps.event.addListenerOnce(map, "idle", () => done()));

  let markers: HtmlMarker[] = [];
  return {
    provider: "google",
    bounds: () => { const b = map.getBounds(); if (!b) return [-180, -85, 180, 85]; const sw = b.getSouthWest(), ne = b.getNorthEast(); return sw.lng() < ne.lng() ? [sw.lng(), sw.lat(), ne.lng(), ne.lat()] : [-180, sw.lat(), 180, ne.lat()]; },
    zoom: () => map.getZoom() ?? start,
    setMarkers: (list) => { markers.forEach((m) => m.setMap(null)); markers = list.map((m) => new HtmlMarker(new google.maps.LatLng(m.lat, m.lng), m.element)); },
    focus: (lng, lat, zoom) => { map.panTo({ lat, lng }); map.setZoom(zoom); },
    world: () => { map.setZoom(start); map.panTo(worldView); },
    zoomBy: (d) => map.setZoom((map.getZoom() ?? start) + d),
    highlight: (n) => { selected = n; restyle(); },
    destroy: () => { markers.forEach((m) => m.setMap(null)); google.maps.event.clearInstanceListeners(map); o.container.replaceChildren(); },
  };
}
