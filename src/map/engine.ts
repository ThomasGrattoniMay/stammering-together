/** The small set of things the explorer needs from a map, whoever provides it. */
export interface MarkerSpec { id: string; lng: number; lat: number; element: HTMLElement }

export interface MapEngine {
  provider: "google" | "osm" | "open";
  /** west, south, east, north */
  bounds(): [number, number, number, number];
  zoom(): number;
  setMarkers(markers: MarkerSpec[]): void;
  focus(lng: number, lat: number, zoom: number): void;
  world(): void;
  zoomBy(delta: number): void;
  highlight(countryNumeric: string | null): void;
  destroy(): void;
}

export interface EngineOptions {
  container: HTMLElement;
  /** Numeric codes of the countries that have at least one listing. */
  listed: string[];
  compact: boolean;
  language: string;
  dark: boolean;
  onChange: () => void;
  onCountry: (numeric: string) => void;
}

export const mapColours = { sea: "#E4EBE6", land: "#FBFAF6", listed: "#C9DBD0", selected: "#F4DF8F", border: "#A9BDB3", ink: "#142B3A" };
export const worldView = { lng: 14, lat: 32 };
