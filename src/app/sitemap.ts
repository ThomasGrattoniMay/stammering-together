import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { profiles } from "@/data/organisations";
import { localeInfo, locales } from "@/i18n/locales";

export const dynamic = "force-static";
const paths = ["", "/vision", "/app", "/network", "/events", "/for-charities", "/founder", "/faq", "/get-involved", "/contact", "/about-this-demo", ...profiles.map((o) => `/network/${o.id}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((p) => locales.map((l) => ({
    url: `${siteConfig.url}/${l}${p}/`, alternates: { languages: Object.fromEntries(locales.map((x) => [localeInfo[x].tag, `${siteConfig.url}/${x}${p}/`])) },
  })));
}
