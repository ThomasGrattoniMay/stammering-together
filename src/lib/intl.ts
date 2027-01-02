import names from "@/i18n/names.json";

/*
 * Some browsers carry no Hausa, Zulu or Nepali names for countries, languages and dates.
 * They would fall back to English, and differ from the page as it was built, so the names come with the site.
 */
type Names = { region: Record<string, string>; language: Record<string, string>; month: Record<string, string[]>; weekday: Record<string, string[]> };
const own = names as Record<string, Names | undefined>;

export function placeNames(tag: string) {
  const mine = own[tag];
  if (mine) return { country: (code: string) => mine.region[code] ?? code, language: (code: string) => mine.language[code] ?? code };
  const safe = (d: Intl.DisplayNames) => (code: string) => { try { return d.of(code) ?? code; } catch { return code; } };
  return { country: safe(new Intl.DisplayNames([tag], { type: "region" })), language: safe(new Intl.DisplayNames([tag], { type: "language" })) };
}

/** A date formatter for the language. Every language uses the same calendar as the month grid. */
export function dateFormat(tag: string, options: Intl.DateTimeFormatOptions) {
  const mine = own[tag];
  if (!mine) return new Intl.DateTimeFormat(tag, { calendar: "gregory", ...options });
  const english = new Intl.DateTimeFormat("en-GB", options);
  const index = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: options.timeZone }).format(d);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    format: (d: Date) => english.formatToParts(d).map((p) => {
      if (p.type === "month" && options.month && options.month in mine.month) return mine.month[options.month]![Number(index(d, { month: "numeric" })) - 1];
      if (p.type === "weekday" && options.weekday) return mine.weekday[options.weekday]![days.indexOf(index(d, { weekday: "short" }))];
      return p.value;
    }).join(""),
  };
}
