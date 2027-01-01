import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale } from "./locales";

type Tree = { [key: string]: string | Tree };

/** English fills any gap, so a part-finished translation never shows a raw key. */
function withFallback(base: Tree, over: Tree): Tree {
  const out: Tree = { ...base };
  for (const [key, value] of Object.entries(over)) {
    const under = base[key];
    out[key] = typeof value === "object" && typeof under === "object" ? withFallback(under, value) : value;
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : defaultLocale;
  const [site, app, siteEn, appEn] = await Promise.all([
    import(`../messages/site/${locale}.json`), import(`../messages/app/${locale}.json`),
    import("../messages/site/en.json"), import("../messages/app/en.json"),
  ]);
  /* The website reuses the app's labels for filters, categories and statuses. */
  const messages = { ...withFallback(siteEn.default, site.default), app: withFallback(appEn.default, app.default) };
  return { locale, messages, timeZone: "UTC" };
});
