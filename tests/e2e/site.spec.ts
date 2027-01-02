import AxeBuilder from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";

/** Every test also fails on an uncaught error or a console error. */
const test = base.extend<{ quiet: void }>({
  quiet: [async ({ page }, use) => {
    /* A bare style stands in for the street map, so that tests need no outside service. */
    await page.route("https://tiles.openfreemap.org/**", (r) => r.fulfill({ json: { version: 8, sources: {}, layers: [{ id: "sea", type: "background", paint: { "background-color": "#223" } }] } }));
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});

const paths = ["", "vision", "app", "network", "network/stamma", "events", "for-charities", "founder", "faq", "get-involved", "contact", "about-this-demo"];
const at = (locale: string, path = "") => `/${locale}/${path ? `${path}/` : ""}`;
const openPhone = async (page: Page, locale = "en") => {
  await page.goto(at(locale, "app"));
  const phone = page.getByTestId("phone");
  await expect(phone.locator("nav")).toBeVisible();
  return phone;
};
const openStreets = (page: Page) => expect(async () => { const button = page.getByRole("button", { name: "OpenStreetMap" }).filter({ visible: true }); await button.click(); await expect(button).toHaveAttribute("aria-pressed", "true", { timeout: 500 }); }).toPass();
const tab = (phone: ReturnType<Page["getByTestId"]>, name: string) => phone.locator("nav").getByRole("button", { name }).click();

test.describe("pages", () => {
  for (const path of paths) test(`/${path} has one heading, a title and no accessibility violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(at("en", path));
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/StamConnect/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{30,}/);
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await page.waitForTimeout(500);
    /* Close map markers may overlap. The list beside the map offers the same choices at full size. */
    const { violations } = await new AxeBuilder({ page }).exclude(".map-marker").exclude(".map-cluster").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
  });

  test("every internal link leads to a page", async ({ page, request }) => {
    const links = new Set<string>();
    for (const path of paths) {
      await page.goto(at("en", path));
      for (const href of await page.locator("a[href^='/']").evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) links.add(href.split("#")[0]!);
    }
    expect(links.size).toBeGreaterThanOrEqual(paths.length - 1);
    for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
  });

  test("main navigation works", async ({ page }) => {
    await page.goto(at("en"));
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "For charities" }).click();
    await expect(page).toHaveURL(/\/en\/for-charities/);
  });
});

test.describe("languages", () => {
  test("the menu changes language and keeps the page", async ({ page }) => {
    await page.goto(at("en", "events"));
    await page.getByRole("banner").getByRole("button", { name: /^Language/ }).click();
    await page.getByRole("menuitemradio", { name: "العربية" }).click();
    await expect(page).toHaveURL(/\/ar\/events/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });
  for (const locale of ["fr", "es", "pt", "de", "it", "nl", "sv", "pl", "tr", "af", "sw", "ha", "zu", "am", "ar", "fa", "ur", "hi", "ne", "bn", "ta", "id", "ms", "fil", "vi", "th", "zh", "ja", "ko"]) test(`${locale} home page is translated and fits a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(at(locale));
    await expect(page.locator("h1")).not.toContainText("Connecting");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
  test("a phone greeting changes only the app language", async ({ page }) => {
    await page.goto(at("en"));
    await page.getByRole("button", { name: /Bonjour/ }).click();
    await expect(page.getByTestId("phone").nth(1)).toContainText("communauté");
    await expect(page.locator("h1")).toContainText("Connecting");
  });
});

test.describe("phone", () => {
  test("search, filters and list or map", async ({ page }) => {
    const phone = await openPhone(page);
    await tab(phone, "Discover");
    await phone.getByRole("searchbox").fill("lyon");
    await expect(phone.getByText("Atelier Parole Libre")).toBeVisible();
    await expect(phone.getByText("Northern Stammering Network")).toHaveCount(0);
    await phone.getByRole("searchbox").fill("");
    await phone.getByRole("button", { name: "Map", exact: true }).click();
    await expect(phone.locator("[data-provider]")).toBeVisible();
  });
  test("calendar and event registration", async ({ page }) => {
    const phone = await openPhone(page);
    await tab(phone, "Discover");
    await phone.getByRole("button", { name: "Events", exact: true }).click();
    await phone.getByRole("button", { name: "Calendar", exact: true }).click();
    await expect(phone.getByRole("button", { name: /^[A-Z][a-z]+ 20\d\d$/ })).toHaveCount(2);
    await phone.getByRole("button", { name: "Upcoming" }).click();
    await phone.getByText("Interviews on your own terms").click();
    await phone.getByRole("button", { name: "Register", exact: true }).click();
    await expect(phone.getByText("Registered (demonstration)")).toBeVisible();
  });
  test("support journey asks for consent before sharing", async ({ page }) => {
    const phone = await openPhone(page);
    await phone.getByRole("button", { name: /Find support/ }).click();
    await phone.getByRole("button", { name: "Start" }).click();
    await expect(phone.getByRole("button", { name: "Continue" })).toBeDisabled();
    for (const answer of ["For me", "Joining a group", "Adults", "English", "Europe", "Either is fine", "Text message"]) {
      await phone.getByText(answer, { exact: true }).click();
      await phone.getByRole("button", { name: "Continue" }).click();
    }
    await expect(phone.getByText("Why this is suggested").first()).toBeVisible();
    await phone.getByRole("button", { name: "Ask about support" }).first().click();
    const send = phone.getByRole("button", { name: "Send enquiry" });
    await expect(send).toBeDisabled();
    await phone.getByRole("checkbox").check();
    await send.click();
    await expect(phone.getByText(/Nothing was sent/)).toBeVisible();
  });
  test("messages, requests and reset", async ({ page }) => {
    const phone = await openPhone(page);
    await tab(phone, "Messages");
    await phone.getByRole("button", { name: /Wanjiru/ }).click();
    await phone.getByRole("textbox").fill("Thank you, that helps");
    await phone.getByRole("button", { name: "Send" }).click();
    await expect(phone.getByText("Thank you, that helps")).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).first().click();
    await expect(phone.getByText("Welcome to your community.")).toBeVisible();
    await tab(phone, "Messages");
    await expect(phone.getByText("Thank you, that helps")).toHaveCount(0);
  });
  test("translation is offered on request and labelled", async ({ page }) => {
    const phone = await openPhone(page);
    await tab(phone, "Community");
    await phone.getByText("Mon fils de quatre ans commence à bégayer").click();
    await phone.getByRole("button", { name: "Translate" }).first().click();
    await expect(phone.getByText(/Machine translation/).first()).toBeVisible();
  });
  test("has no accessibility violations on its main screens, in English and Arabic", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const locale of ["en", "ar"]) {
      const phone = await openPhone(page, locale);
      for (let i = 0; i < 5; i++) {
        await phone.locator("nav button").nth(i).click();
        const { violations } = await new AxeBuilder({ page }).include('[data-testid="phone"]').withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        expect(violations.map((v) => `${locale} tab ${i} ${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
      }
    }
  });
  test("opens full screen on a phone and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(at("en"));
    await page.getByRole("button", { name: "Open full screen" }).first().click();
    const full = page.getByTestId("phone-full");
    await tab(full, "Community");
    await expect(full.getByText("Telling a new team, or not telling them")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(full).toHaveCount(0);
  });
});

test.describe("table", () => {
  test("a chair can be chosen with a pointer or the keyboard, and the empty one invites", async ({ page }) => {
    await page.goto(at("en", ""));
    const seat = (name: string) => page.locator(".table-seats").getByRole("button", { name });
    await expect(page.locator(".table-seat")).toHaveCount(8);
    await page.locator(".table-run").scrollIntoViewIfNeeded();
    await expect(page.locator("canvas[data-ready]").last()).toBeVisible({ timeout: 15000 });
    await seat("Articles and guides").focus();
    await page.keyboard.press("Enter");
    await expect(seat("Articles and guides")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".table-words")).toContainText("Stay on the publisher");
    await page.getByRole("button", { name: "Next seat" }).click();
    await expect(page.locator(".table-words")).toContainText("Each organisation decides");
    await seat("There is a place for your organisation at this table.").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".table-words").getByRole("link", { name: "Become a founding partner" })).toBeVisible();
    await page.locator(".table-list summary").click();
    await expect(page.locator(".table-list dt")).toHaveCount(8);
  });
});

test("the table's words stay clear of the chairs in a short, wide window", async ({ page }) => {
  await page.setViewportSize({ width: 681, height: 474 });
  await page.goto(at("de", ""));
  await page.locator(".table-run").scrollIntoViewIfNeeded();
  const words = (await page.locator(".table-words").boundingBox())!, space = (await page.locator(".table-space").boundingBox())!;
  expect(words.x + words.width).toBeLessThanOrEqual(space.x);
});

test.describe("many voices", () => {
  test("a portrait opens in place, leads on to the next, and closes with Escape", async ({ page }) => {
    await page.goto(at("en", ""));
    const tile = (name: RegExp) => page.locator(".voices-tiles").getByRole("button", { name });
    await expect(page.locator(".voices-tile")).toHaveCount(12);
    await page.locator(".voices-run").scrollIntoViewIfNeeded();
    await expect(page.locator(".voices canvas[data-ready]")).toBeVisible({ timeout: 15000 });
    await tile(/^Gwen/).focus();
    await page.keyboard.press("Enter");
    const panel = page.locator(".voices-panel");
    await expect(panel).toContainText("seventy-one years");
    await expect(panel).toContainText("A fictional person");
    await expect(panel).toBeFocused();
    await panel.getByRole("button", { name: "Next person" }).click();
    await expect(panel).toContainText("Caio");
    await panel.getByRole("button", { name: "Read Caio’s story" }).click();
    await expect(page.locator("#tour").getByTestId("phone")).toContainText("Caio");
  });
  test("Escape puts the portrait back and returns the focus", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(at("en", ""));
    await page.locator(".voices-run").scrollIntoViewIfNeeded();
    await expect(page.locator(".voices canvas[data-ready]")).toBeVisible({ timeout: 15000 });
    await page.getByRole("button", { name: /^Every voice has a story/ }).click();
    await expect(page.locator(".voices-panel")).toContainText("planned for the future");
    await page.keyboard.press("Escape");
    await expect(page.locator(".voices-panel")).toBeHidden();
    await expect(page.getByRole("button", { name: /^Every voice has a story/ })).toBeFocused();
  });
  test("the app shows how sharing a story could work, and sends nothing", async ({ page }) => {
    await page.goto(at("en", "app") + "#share");
    const phone = page.getByTestId("phone").first(), send = phone.getByRole("button", { name: "Send for review" });
    await expect(send).toBeDisabled();
    for (const choice of ["A name I choose", "No picture", "People in the community"]) await phone.getByText(choice, { exact: true }).click();
    await phone.getByRole("checkbox").check();
    await send.click();
    await expect(phone.getByRole("status")).toContainText("Nothing was sent");
  });
});

test.describe("map", () => {
  test("search, selection and keyboard", async ({ page }) => {
    await page.goto(at("en", "network"));
    const google = page.locator("iframe[data-provider=google-embed]");
    await page.getByRole("heading", { name: "See them on the map" }).scrollIntoViewIfNeeded();
    await expect(google).toBeVisible();
    await page.getByRole("searchbox", { name: "Search by name, city or country" }).fill("STAMMA");
    await page.locator("main li button").filter({ hasText: "STAMMA" }).first().click();
    await expect(google).toHaveAttribute("src", /q=43\+Bedford\+Street/);
    await openStreets(page);
    await expect(page.locator("[data-provider=osm]")).toBeVisible();
    await expect(page.getByText(/not a partner/i).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "View profile", exact: true })).toHaveAttribute("href", /network\/stamma/);
    await expect(page.getByRole("link", { name: /Google Maps/ })).toHaveAttribute("href", /google\.com\/maps/);
  });
  test("outlines appear when the street map cannot be read", async ({ page }) => {
    await page.route("https://tiles.openfreemap.org/**", (r) => r.fulfill({ json: {} }));
    await page.goto(at("en", "network"));
    await openStreets(page);
    await expect(page.locator("[data-provider=open]")).toBeVisible();
  });
  test("filters by country", async ({ page }) => {
    await page.goto(at("en", "network"));
    /* Repeated, because a choice made before the page is interactive is not kept. */
    await expect(async () => {
      await page.getByLabel("Country", { exact: true }).filter({ visible: true }).and(page.locator("select")).selectOption("BR");
      await expect(page.locator("main li button").filter({ hasText: "STAMMA" })).toHaveCount(0, { timeout: 500 });
    }).toPass();
    await expect(page.locator("main li button").filter({ hasText: "Casa das Conversas" })).toBeVisible();
  });
});

test.describe("country directory", () => {
  test("a country lists its organisations, and a profile leads back to it", async ({ page }) => {
    await page.goto(at("en", "network"));
    await expect(async () => {
      await page.getByRole("button", { name: /^Ireland/ }).click();
      await expect(page).toHaveURL(/#IE$/, { timeout: 500 });
    }).toPass();
    await expect(page.getByRole("heading", { level: 4 })).toHaveText(["Irish Stammering Association"]);
    await expect(page.getByRole("link", { name: "info@stammeringireland.ie" })).toHaveAttribute("href", "mailto:info@stammeringireland.ie");
    await page.getByRole("link", { name: /View profile/ }).click();
    await expect(page.locator("h1")).toHaveText("Irish Stammering Association");
    await page.getByRole("link", { name: "All organisations" }).click();
    await expect(page.getByRole("heading", { level: 4 })).toHaveText(["Irish Stammering Association"]);
  });
  test("search finds a country and leaves out fictional samples", async ({ page }) => {
    await page.goto(at("en", "network"));
    const search = page.getByRole("searchbox", { name: "Search for a country or organisation" });
    await expect(async () => { await search.fill("kenya"); await expect(page.getByText("Nothing matches that search.")).toBeVisible({ timeout: 500 }); }).toPass();
    await search.fill("united kingdom");
    await expect(page.getByRole("heading", { level: 4 })).toHaveCount(3);
  });
});

test.describe("events", () => {
  test("filters, details and calendar file", async ({ page }) => {
    await page.goto(at("en", "events"));
    const list = page.getByTestId("event-list");
    await expect(list.locator("> li")).toHaveCount(12);
    await expect(async () => {
      await page.locator("main").getByLabel("Language", { exact: true }).first().selectOption("fr");
      await expect(list.locator("> li")).toHaveCount(1, { timeout: 500 });
    }).toPass();
    await list.getByRole("button", { name: "Café des familles" }).click();
    const download = page.waitForEvent("download");
    await page.getByRole("dialog").getByRole("button", { name: "Add to calendar" }).click();
    expect((await download).suggestedFilename()).toMatch(/\.ics$/);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test.describe("charity dashboard", () => {
  test("a published event appears in the phone", async ({ page }) => {
    await page.goto(at("en", "for-charities"));
    const board = page.getByTestId("dashboard");
    /* The dashboard loads when its section comes near. */
    await page.getByRole("heading", { name: /in your hands/ }).scrollIntoViewIfNeeded();
    await board.scrollIntoViewIfNeeded();
    await board.getByRole("navigation").getByRole("button", { name: "Events" }).click();
    await board.getByRole("button", { name: "Create an event" }).click();
    await board.getByRole("button", { name: "Publish event" }).click();
    await expect(board.getByRole("alert")).toBeVisible();
    await board.getByLabel("Title").fill("Open evening for new members");
    await board.getByRole("button", { name: "Publish event" }).click();
    await expect(board.getByRole("status")).toContainText("is published");
    const phone = page.getByTestId("phone");
    await phone.scrollIntoViewIfNeeded();
    await expect(phone.getByText("Open evening for new members")).toBeVisible();
  });
  test("every section opens without accessibility violations", async ({ page }) => {
    await page.goto(at("en", "for-charities"));
    const board = page.getByTestId("dashboard");
    /* The dashboard loads when its section comes near. */
    await page.getByRole("heading", { name: /in your hands/ }).scrollIntoViewIfNeeded();
    await board.scrollIntoViewIfNeeded();
    const buttons = board.getByRole("navigation").getByRole("button");
    await expect(buttons).toHaveCount(9);
    for (let i = 0; i < 9; i++) {
      await buttons.nth(i).click();
      const { violations } = await new AxeBuilder({ page }).include('[data-testid="dashboard"]').withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${i} ${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
    }
  });
});

test.describe("interest form", () => {
  test("explains errors, then says plainly that nothing was sent", async ({ page }) => {
    await page.goto(at("en", "get-involved"));
    await page.getByRole("button", { name: "Complete the demonstration" }).click();
    await expect(page.locator("main [role=alert]")).toHaveCount(7);
    for (const [label, value] of [["Organisation", "Example Charity"], ["Country", "Ireland"], ["Your name", "Sample Person"], ["Your role", "Trustee"], ["Email address", "person@example.org"]] as const) await page.getByLabel(label, { exact: true }).fill(value);
    await page.getByLabel("Giving feedback").check();
    await page.getByLabel(/I agree/).check();
    await page.getByRole("button", { name: "Complete the demonstration" }).click();
    await expect(page.getByText("Nothing has been sent")).toBeVisible();
    await expect(page.locator("pre")).toContainText("Example Charity");
  });
});

test("home page has no horizontal scrolling at common widths", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(at("en"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(width)).toBeLessThanOrEqual(0);
  }
});

test("stays hidden from search engines until switched on", async ({ page }) => {
  await page.goto(at("en"));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
