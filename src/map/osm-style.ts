import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

const host = "https://tiles.openfreemap.org/styles/";

/** OpenStreetMap's streets and places, drawn by OpenFreeMap, which needs no key. Resolves to null when it cannot be reached. */
export async function loadStreets(dark: boolean, language: string): Promise<StyleSpecification | null> {
  try {
    const response = await fetch(host + (dark ? "dark" : "positron"), { signal: AbortSignal.timeout(6000) });
    const style = response.ok ? ((await response.json()) as StyleSpecification) : null;
    if (!style?.layers?.length) return null;
    const local = `name:${language.split("-")[0]}`;
    style.layers = style.layers.map((layer): LayerSpecification => {
      const text = layer.type === "symbol" ? layer.layout?.["text-field"] : undefined;
      if (layer.type !== "symbol" || !text || !JSON.stringify(text).includes('"name')) return layer;
      return { ...layer, layout: { ...layer.layout, "text-field": ["coalesce", ["get", local], text] } } as LayerSpecification;
    });
    return style;
  } catch { return null; }
}
