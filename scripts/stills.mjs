/* Photographs the working app for the still handsets in public/stills. Serve the finished build first, then: node scripts/stills.mjs http://localhost:3210 */
import { chromium } from "@playwright/test";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await page.goto(`${process.argv[2]}/en/app/`);
const phone = page.getByTestId("phone");
await phone.locator("nav").waitFor();
await page.addStyleTag({ content: ".handset-shine{display:none}" });
const screen = phone.locator("xpath=..").locator("xpath=..");
const shoot = async (name) => { await page.waitForTimeout(700); const buffer = await screen.screenshot({ type: "png" }); const url = await page.evaluate(async (b64) => { const i = new Image(); i.src = `data:image/png;base64,${b64}`; await i.decode(); const c = Object.assign(document.createElement("canvas"), { width: 628, height: Math.round((628 * i.height) / i.width) }); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c.toDataURL("image/webp", 0.88); }, buffer.toString("base64")); (await import("node:fs")).writeFileSync(`public/stills/${name}.webp`, Buffer.from(url.split(",")[1], "base64")); };
await phone.locator("nav").getByRole("button", { name: "Discover" }).click();
await phone.getByRole("button", { name: "Events", exact: true }).click();
await phone.getByRole("button", { name: "Calendar", exact: true }).click();
await shoot("calendar");
await phone.getByRole("button", { name: "Upcoming" }).click();
await phone.getByText("Interviews on your own terms").click();
await shoot("event");
await browser.close();
