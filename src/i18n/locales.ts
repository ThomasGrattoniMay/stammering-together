export const locales = ["en", "fr", "es", "pt", "de", "it", "nl", "sv", "pl", "tr", "sw", "ha", "ar", "ur", "hi", "bn", "id", "vi", "zh", "ja", "ko"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

interface LocaleInfo {
  /** The language's name in its own script. */
  native: string;
  english: string;
  dir: "ltr" | "rtl";
  /** BCP 47 tag used for dates, times and the html lang attribute. */
  tag: string;
}

export const localeInfo: Record<Locale, LocaleInfo> = {
  en: { native: "English", english: "English", dir: "ltr", tag: "en-GB" },
  fr: { native: "Français", english: "French", dir: "ltr", tag: "fr" },
  es: { native: "Español", english: "Spanish", dir: "ltr", tag: "es" },
  pt: { native: "Português", english: "Portuguese", dir: "ltr", tag: "pt" },
  de: { native: "Deutsch", english: "German", dir: "ltr", tag: "de" },
  it: { native: "Italiano", english: "Italian", dir: "ltr", tag: "it" },
  nl: { native: "Nederlands", english: "Dutch", dir: "ltr", tag: "nl" },
  pl: { native: "Polski", english: "Polish", dir: "ltr", tag: "pl" },
  tr: { native: "Türkçe", english: "Turkish", dir: "ltr", tag: "tr" },
  ur: { native: "اردو", english: "Urdu", dir: "rtl", tag: "ur" },
  bn: { native: "বাংলা", english: "Bengali", dir: "ltr", tag: "bn" },
  sv: { native: "Svenska", english: "Swedish", dir: "ltr", tag: "sv" },
  sw: { native: "Kiswahili", english: "Swahili", dir: "ltr", tag: "sw" },
  ha: { native: "Hausa", english: "Hausa", dir: "ltr", tag: "ha" },
  id: { native: "Bahasa Indonesia", english: "Indonesian", dir: "ltr", tag: "id" },
  vi: { native: "Tiếng Việt", english: "Vietnamese", dir: "ltr", tag: "vi" },
  ko: { native: "한국어", english: "Korean", dir: "ltr", tag: "ko" },
  hi: { native: "हिन्दी", english: "Hindi", dir: "ltr", tag: "hi" },
  ar: { native: "العربية", english: "Arabic", dir: "rtl", tag: "ar" },
  zh: { native: "简体中文", english: "Simplified Chinese", dir: "ltr", tag: "zh-Hans" },
  ja: { native: "日本語", english: "Japanese", dir: "ltr", tag: "ja" },
};

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
