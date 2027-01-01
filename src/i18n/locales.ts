export const locales = ["en", "fr", "es", "pt", "de", "hi", "ar", "zh", "ja"] as const;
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
  hi: { native: "हिन्दी", english: "Hindi", dir: "ltr", tag: "hi" },
  ar: { native: "العربية", english: "Arabic", dir: "rtl", tag: "ar" },
  zh: { native: "简体中文", english: "Simplified Chinese", dir: "ltr", tag: "zh-Hans" },
  ja: { native: "日本語", english: "Japanese", dir: "ltr", tag: "ja" },
};

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
