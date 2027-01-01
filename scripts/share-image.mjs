/* Draws public/og.png from the home page. Serve the finished build first, then: node scripts/share-image.mjs http://localhost:3210/en/ */
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await page.goto(process.argv[2]);
await page.addStyleTag({ content: "header > * > *:not(a:first-child), main .lead, main .btn, .hero .lead ~ p, [data-testid=phone] + * { display: none !important } header { border: 0 !important } main section > .wrap { padding-top: 1rem !important }" });
await page.waitForTimeout(1500);
await page.screenshot({ path: "public/og.png" });
await browser.close();
