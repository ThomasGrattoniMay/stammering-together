// Copies the files the map needs out of their npm packages, so they always match the installed versions.
import { cpSync, mkdirSync } from "node:fs";
mkdirSync("public/vendor/maplibre", { recursive: true });
mkdirSync("public/geo", { recursive: true });
for (const f of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) cpSync(`node_modules/maplibre-gl/dist/${f}`, `public/vendor/maplibre/${f}`);
cpSync("node_modules/world-atlas/countries-50m.json", "public/geo/countries-50m.json");
