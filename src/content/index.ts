import type { Locale } from "@/i18n/locales";
import { en } from "./en";
import type { LongFormContent } from "./types";

/** Long-form copy. Add a reviewed translation as src/content/<locale>.ts and list it here. */
const content: Partial<Record<Locale, LongFormContent>> = { en };

export function getContent(locale: Locale) {
  return { content: content[locale] ?? en, lang: content[locale] ? locale : ("en" as Locale) };
}
