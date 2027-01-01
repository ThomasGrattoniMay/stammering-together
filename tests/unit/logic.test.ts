import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { countryByCode } from "@/data/countries";
import { sampleEvents as events } from "@/data/events";
import { organisations } from "@/data/organisations";
import { resources } from "@/data/resources";
import { eventStart, eventToIcs, zonedTime } from "@/lib/dates";
import { filterEvents, filterOrganisations, filterResources, matches, suggestOrganisations } from "@/lib/filters";
import { emptyRequest, useDemo } from "@/prototype/store";

describe("search", () => {
  it("ignores accents and word order", () => {
    expect(matches("familles cafe", "Café des familles")).toBe(true);
    expect(matches("zzz", "Café")).toBe(false);
  });
  it("finds organisations by translated country name", () => {
    const found = filterOrganisations(organisations, { query: "Brésil" }, (c) => new Intl.DisplayNames("fr", { type: "region" }).of(c) ?? c);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((o) => o.country === "BR")).toBe(true);
  });
  it("combines organisation filters", () => {
    const found = filterOrganisations(organisations, { region: "africa", support: "peer" });
    expect(found.length).toBeGreaterThan(0);
    for (const o of found) { expect(countryByCode.get(o.country!)?.region).toBe("africa"); expect(o.support).toContain("peer"); }
  });
  it("filters and orders events", () => {
    const found = filterEvents(events, { mode: "online", withinDays: 14 });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((e) => e.mode === "online" && e.inDays <= 14)).toBe(true);
    expect(found.map((e) => e.inDays)).toEqual(found.map((e) => e.inDays).sort((a, b) => a - b));
  });
  it("filters resources by collection", () => {
    const found = filterResources(resources, { collection: "university" });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((r) => r.collections.includes("university"))).toBe(true);
  });
});

describe("support suggestions", () => {
  const ask = { ...emptyRequest, who: "me", need: "group", age: "adults", language: "pt", region: "south-america", mode: "either", contact: "text" } as const;
  it("always gives a reason and puts the best fit first", () => {
    const found = suggestOrganisations(ask, organisations);
    expect(found[0]!.reasons).toEqual(expect.arrayContaining(["need", "language", "region", "age"]));
    expect(found.every((m) => m.reasons.length > 0)).toBe(true);
  });
  it("never suggests a real organisation, because this is not a referral service", () => {
    for (const age of ["children", "teens", "adults"] as const) {
      expect(suggestOrganisations({ ...ask, age, language: "en" }, organisations, 99).every((m) => m.organisation.status === "illustrative")).toBe(true);
    }
  });
  it("does not let location rule out an online service", () => {
    const found = suggestOrganisations({ ...ask, language: "en", region: "south-america", mode: "online" }, organisations, 99);
    expect(found.some((m) => !m.reasons.includes("region"))).toBe(true);
  });
});

describe("dates", () => {
  it("converts local event times, in summer and winter", () => {
    expect(zonedTime(2027, 0, 15, "18:30", "Europe/London").toISOString()).toBe("2027-01-15T18:30:00.000Z");
    expect(zonedTime(2027, 6, 15, "18:30", "Europe/London").toISOString()).toBe("2027-07-15T17:30:00.000Z");
    expect(zonedTime(2027, 0, 15, "19:00", "Asia/Kolkata").toISOString()).toBe("2027-01-15T13:30:00.000Z");
  });
  it("writes calendar files that say they are samples", () => {
    const text = eventToIcs(events[0]!, eventStart(events[0]!, new Date(2027, 0, 1)), "Organiser");
    expect(text).toContain("SUMMARY:[Sample]");
    expect(text).toMatch(/DTSTART:\d{8}T\d{6}Z/);
  });
});

describe("honesty of the data", () => {
  it("shows nobody as a partner until participation is confirmed", () => {
    expect(siteConfig.confirmedPartnerIds).toEqual([]);
    expect(organisations.filter((o) => o.status === "confirmed")).toEqual([]);
  });
  it("gives a public source for every real organisation", () => {
    for (const o of organisations.filter((x) => x.status === "listed")) expect(o.source?.url, o.name).toMatch(/^https:/);
  });
  it("shows a logo only with a file, and contact details only for real organisations", () => {
    for (const o of organisations) {
      if (o.logo) expect(o.logo, o.name).toMatch(/^\/logos\//);
      if (o.status === "illustrative") expect(o.contact, o.name).toBeUndefined();
      for (const p of [o.contact?.phone, o.contact?.helpline]) if (p) expect(p, o.name).toMatch(/^[+0][\d ]+$/);
    }
  });
  it("attributes events to fictional organisations only", () => {
    const fictional = new Set(organisations.filter((o) => o.status === "illustrative").map((o) => o.id));
    for (const e of events) expect(fictional.has(e.organisationId), e.title).toBe(true);
  });
  it("links real resources and marks the rest as samples", () => {
    for (const r of resources) expect(Boolean(r.url), r.title).toBe(!r.illustrative);
  });
  it("has unique ids", () => {
    for (const list of [organisations, events, resources]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
  });
});

describe("demonstration state", () => {
  it("resets everything except the language", () => {
    const s = useDemo.getState();
    s.set({ locale: "ar" }); s.toggle("saved", "x"); s.send("c-noor", "hello"); s.publishEvent({ ...events[0]!, id: "new" });
    s.reset();
    const after = useDemo.getState();
    expect([after.saved, after.sent, after.events.length, after.locale]).toEqual([[], {}, events.length, "ar"]);
  });
});
