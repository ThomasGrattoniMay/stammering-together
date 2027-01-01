/* Writes src/components/home/land-dots.json: evenly spaced points on land, for the globe on the home page. Run by hand if the spacing changes. */
import { readFileSync, writeFileSync } from "node:fs";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";

const world = JSON.parse(readFileSync("node_modules/world-atlas/land-110m.json", "utf8"));
const land = feature(world, world.objects.land);
const step = 2.15, dots = [];
for (let lat = -56; lat <= 78; lat += step) {
  const around = Math.round((360 * Math.cos((lat * Math.PI) / 180)) / step);
  for (let i = 0; i < around; i++) {
    const lng = -180 + (360 * i) / around;
    if (geoContains(land, [lng, lat])) dots.push(Math.round(lng * 10) / 10, Math.round(lat * 10) / 10);
  }
}
writeFileSync("src/components/home/land-dots.json", JSON.stringify(dots));
console.log(dots.length / 2, "dots");
