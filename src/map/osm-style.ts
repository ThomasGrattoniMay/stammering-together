import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

const host = "https://tiles.openfreemap.org/styles/";

/* The night style is nearly black, so it takes the site's own blues. The first match wins. */
const night: [RegExp, string][] = [
  [/^background|pier/, "#1e2c3a"], [/^water/, "#0b131c"], [/ice_shelf|glacier/, "#2a3a49"], [/residential|wood|park|aeroway-area/, "#22333f"], [/^building/, "#293a49"],
  [/highway_(motorway|major)/, "#4d6478"], [/highway|railway|aeroway/, "#354859"], [/boundary/, "#4a6073"],
];
const recolour = (layer: LayerSpecification): LayerSpecification => {
  if (layer.type === "symbol") return { ...layer, paint: { ...layer.paint, "text-color": layer.id.startsWith("place") ? "#c3d0db" : "#8fa2b3", "text-halo-color": "#0f1822", "text-halo-width": 1.2 } };
  const colour = night.find(([id]) => id.test(layer.id))?.[1];
  return colour && ["background", "fill", "line"].includes(layer.type) ? ({ ...layer, paint: { ...layer.paint, [`${layer.type}-color`]: colour } } as LayerSpecification) : layer;
};

/** OpenStreetMap's streets and places, drawn by OpenFreeMap, which needs no key. Resolves to null when it cannot be reached. */
export async function loadStreets(dark: boolean, language: string): Promise<StyleSpecification | null> {
  try {
    const response = await fetch(host + (dark ? "dark" : "positron"), { signal: AbortSignal.timeout(6000) });
    const style = response.ok ? ((await response.json()) as StyleSpecification) : null;
    if (!style?.layers?.length) return null;
    const local = `name:${language.split("-")[0]}`;
    style.layers = style.layers.map((original): LayerSpecification => {
      const layer = dark ? recolour(original) : original;
      const text = layer.type === "symbol" ? layer.layout?.["text-field"] : undefined;
      if (layer.type !== "symbol" || !text || !JSON.stringify(text).includes('"name')) return layer;
      return { ...layer, layout: { ...layer.layout, "text-field": ["coalesce", ["get", local], text] } } as LayerSpecification;
    });
    return style;
  } catch { return null; }
}
