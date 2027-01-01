/* Draws public/globe/land.webp, the sharp land mask of the home page's globe, from Natural Earth's public domain outlines. */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { geoEquirectangular, geoPath } from "d3-geo";
import { feature } from "topojson-client";
const [w, h] = [4096, 2048];
const world = JSON.parse(readFileSync("node_modules/world-atlas/land-50m.json", "utf8"));
const path = geoPath(geoEquirectangular().scale(w / (2 * Math.PI)).translate([w / 2, h / 2]))(feature(world, world.objects.land));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage();
const url = await page.evaluate(([d, w, h]) => {
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d");
  g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fill(new Path2D(d));
  return c.toDataURL("image/webp", 0.85);
}, [path, w, h]);
writeFileSync("public/globe/land.webp", Buffer.from(url.split(",")[1], "base64"));
await browser.close();
