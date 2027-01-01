"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import Supercluster from "supercluster";
import { useLightTheme } from "@/components/theme-toggle";
import { Globe2, Minus, Plus } from "lucide-react";
import type { Organisation } from "@/data/types";
import { countryByCode, countryByNumeric } from "@/data/countries";
import { organisations as everyOrganisation } from "@/data/organisations";
import type { MapEngine } from "./engine";
import { googleAvailable, onGoogleRejected } from "./google-engine";

export interface MapLabels { zoomIn: string; zoomOut: string; world: string; map: string; failed: string; cluster: (n: number) => string }

interface Props {
  organisations: Organisation[];
  selectedId: string | null;
  selectedCountry: string | null;
  onSelect: (id: string) => void;
  onSelectCountry: (code: string) => void;
  labels: MapLabels;
  language: string;
  compact?: boolean;
  className?: string;
}

const listed = [...new Set(everyOrganisation.map((o) => o.country && countryByCode.get(o.country)?.numeric).filter((x): x is string => Boolean(x)))];

/** Clickable, keyboard-reachable markers over whichever map is available. */
export function WorldMap({ organisations, selectedId, selectedCountry, onSelect, onSelectCountry, labels, language, compact = false, className }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<MapEngine | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState(0);
  /* The phone is always light. */
  const light = useLightTheme();
  const dark = !light && !compact;

  const changed = useEffectEvent(() => setView((v) => v + 1));
  const country = useEffectEvent((numeric: string) => { const c = countryByNumeric.get(numeric); if (c && listed.includes(numeric)) onSelectCountry(c.code); });
  const select = useEffectEvent((id: string) => onSelect(id));
  const clusterLabel = useEffectEvent((n: number) => labels.cluster(n));

  useEffect(() => onGoogleRejected(() => setAttempt((a) => a + 1)), []);

  useEffect(() => {
    if (!container.current) return;
    /* Each attempt gets its own node, so a provider that fails leaves nothing behind. */
    const node = document.createElement("div");
    node.style.cssText = "position:absolute;inset:0";
    container.current.appendChild(node);
    let live = true;
    let current: MapEngine | null = null;
    const options = { container: node, listed, compact, language, dark, onChange: () => { if (live) changed(); }, onCountry: (n: string) => { if (live) country(n); } };
    const open = () => import("./open-engine").then((m) => m.createOpenEngine(options));
    const google = () => import("./google-engine").then((m) => m.createGoogleEngine(options));
    (googleAvailable() ? google().catch(() => { node.replaceChildren(); return open(); }) : open())
      .then((e) => { if (live) { current = e; setEngine(e); } else e.destroy(); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; setEngine(null); current?.destroy(); node.remove(); };
  }, [attempt, compact, language, dark]);

  const index = useMemo(() => {
    const sc = new Supercluster<{ id: string }>({ radius: compact ? 40 : 36, extent: 256, maxZoom: 9 });
    sc.load(organisations.filter((o) => o.lat !== undefined && o.lng !== undefined).map((o) => ({ type: "Feature", properties: { id: o.id }, geometry: { type: "Point", coordinates: [o.lng!, o.lat!] } })));
    return sc;
  }, [organisations, compact]);

  useEffect(() => {
    if (!engine) return;
    const [west, south, east, north] = engine.bounds();
    const wide = east - west >= 360;
    const clusters = index.getClusters([wide ? -180 : west, Math.max(south, -85), wide ? 180 : east, Math.min(north, 85)], Math.round(engine.zoom()));
    engine.setMarkers(clusters.map((f) => {
      const [lng, lat] = f.geometry.coordinates as [number, number];
      const el = document.createElement("button");
      el.type = "button";
      if ("cluster" in f.properties && f.properties.cluster) {
        const { cluster_id, point_count } = f.properties;
        el.className = "map-cluster";
        el.textContent = String(point_count);
        el.style.setProperty("--size", `${Math.min(56, 30 + Math.sqrt(point_count) * 4)}px`);
        el.setAttribute("aria-label", clusterLabel(point_count));
        el.addEventListener("click", (e) => { e.stopPropagation(); engine.focus(lng, lat, Math.min(index.getClusterExpansionZoom(cluster_id) + 0.5, 10)); });
        return { id: `cluster-${cluster_id}`, lng, lat, element: el };
      }
      const id = (f.properties as { id: string }).id;
      const o = everyOrganisation.find((x) => x.id === id)!;
      el.className = `map-marker map-marker-${o.status}`;
      el.setAttribute("aria-label", o.name);
      el.setAttribute("aria-pressed", String(id === selectedId));
      el.title = o.name;
      el.addEventListener("click", (e) => { e.stopPropagation(); select(id); });
      return { id, lng, lat, element: el };
    }));
  }, [engine, index, view, selectedId]);

  useEffect(() => {
    if (!engine) return;
    engine.highlight(selectedCountry ? countryByCode.get(selectedCountry)?.numeric ?? null : null);
  }, [engine, selectedCountry]);

  const lastFocus = useRef<string | null>(null);
  useEffect(() => {
    if (!engine) return;
    const o = selectedId ? everyOrganisation.find((x) => x.id === selectedId) : undefined;
    const c = selectedCountry ? countryByCode.get(selectedCountry) : undefined;
    const key = o?.lat !== undefined ? o.id : c?.code ?? null;
    if (key === lastFocus.current) return;
    lastFocus.current = key;
    if (o?.lat !== undefined && o.lng !== undefined) engine.focus(o.lng, o.lat, Math.max(engine.zoom(), o.city ? (engine.provider === "osm" ? 10 : 5) : 4));
    else if (c) engine.focus(c.lng, c.lat, 4);
  }, [engine, selectedId, selectedCountry]);

  const control = (k: "zoomIn" | "zoomOut" | "world") => {
    if (k === "world") { lastFocus.current = null; engine?.world(); } else engine?.zoomBy(k === "zoomIn" ? 1 : -1);
  };

  return (
    <div role="region" aria-label={labels.map} className={`light relative isolate overflow-hidden bg-sage text-ink ${className ?? ""}`} data-provider={engine?.provider} data-dark={(dark && engine?.provider === "osm") || undefined} dir="ltr">
      <div ref={container} className="absolute inset-0" />
      {failed && <p role="alert" className="absolute inset-0 grid place-items-center p-8 text-center text-sm">{labels.failed}</p>}
      <div className="absolute end-3 bottom-8 z-10 flex flex-col overflow-hidden rounded-xl border border-line bg-white">
        {([["zoomIn", Plus], ["zoomOut", Minus], ["world", Globe2]] as const).map(([k, Icon]) => (
          <button key={k} type="button" aria-label={labels[k]} title={labels[k]} onClick={() => control(k)} className="grid size-11 place-items-center border-b border-line last:border-0 hover:bg-sage"><Icon className="size-[18px]" aria-hidden /></button>
        ))}
      </div>
      {engine?.provider === "osm" && <p className="absolute start-2 bottom-1.5 z-10 rounded bg-white/90 px-1.5 text-[11px] text-ink [&_a]:underline" lang="en">© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://openmaptiles.org/">OpenMapTiles</a>, <a href="https://openfreemap.org">OpenFreeMap</a></p>}
      {engine?.provider === "open" && <p className="absolute start-2 bottom-1.5 z-10 text-[11px] text-charcoal/80" lang="en">Map: MapLibre, Natural Earth</p>}
    </div>
  );
}
