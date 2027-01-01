import { readFileSync } from "node:fs";
import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/locales";

type Tree = { [k: string]: string | Tree };
const load = (area: string, locale: string): Tree => JSON.parse(readFileSync(`src/messages/${area}/${locale}.json`, "utf8"));
const leaves = (t: Tree, at = ""): [string, string][] => Object.entries(t).flatMap(([k, v]) => (typeof v === "string" ? [[at + k, v] as [string, string]] : leaves(v, `${at}${k}.`)));
/** These fall back to English on purpose: see src/i18n/request.ts. */
const englishOnly = /^(pages|demoPage|notFound)\./;
const values = { name: "N", place: "P", n: 1, total: 7, count: 3, a: (c: string) => c, link: (c: string) => c };

describe.each(["site", "app"])("%s messages", (area) => {
  const english = leaves(load(area, "en"));
  it.each(locales.filter((l) => l !== "en"))("%s has every key, filled in and valid", (locale) => {
    const messages = load(area, locale);
    const own = new Map(leaves(messages));
    expect(english.map(([k]) => k).filter((k) => !englishOnly.test(k) && !own.get(k)?.trim())).toEqual([]);
    const errors: string[] = [];
    const t = createTranslator({ locale, messages: messages as never, onError: (e) => errors.push(e.message) });
    for (const [key, text] of english) {
      if (englishOnly.test(key)) continue;
      for (const count of [0, 1, 2, 5, 11]) t.markup(key as never, { ...values, count } as never);
      for (const tag of text.match(/<\/?\w+>|\{(name|n|total|place)\}/g) ?? []) expect(own.get(key), key).toContain(tag);
    }
    expect(errors).toEqual([]);
  });
});
