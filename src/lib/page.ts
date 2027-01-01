import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { isLocale, localeInfo, locales, type Locale } from "@/i18n/locales";

export type PageKey = "home" | "vision" | "app" | "network" | "events" | "charities" | "founder" | "faq" | "involved" | "contact" | "demo";
/** Other languages reuse reviewed page text for titles and descriptions, so there is less to translate twice. */
const shared: Record<PageKey, readonly [title: string, description: string]> = {
  home: ["hero.title", "hero.text"], vision: ["nav.vision", "vision.text"], app: ["nav.app", "tour.text"], network: ["nav.network", "map.text"],
  events: ["nav.events", "eventsPage.text"], charities: ["nav.charities", "benefits.text"], founder: ["nav.about", "founder.title"], faq: ["nav.faq", "faq.text"],
  involved: ["nav.involved", "form.text"], contact: ["nav.contact", "contactPage.text"], demo: ["nav.demo", "footer.line"],
};
export type PageProps = { params: Promise<{ locale: string }> };

/** Title, description, canonical address, language alternatives and sharing preview for one page. */
export function pageMetadata(key: PageKey, path: string) {
  return async ({ params }: PageProps): Promise<Metadata> => {
    const { locale } = await params;
    const t = await getTranslations({ locale: locale as Locale, namespace: "pages" });
    const site = await getTranslations({ locale: locale as Locale });
    const read = (path: string) => site.markup(path as "hero.title", { a: (c) => c });
    const own = locale === "en";
    const homeTitle = own ? t("home.title") : read(shared.home[0]);
    const pageTitle = own ? t(`${key}.title`) : read(shared[key][0]);
    const title = key === "home" ? `${siteConfig.name}: ${homeTitle}` : `${pageTitle} | ${siteConfig.name}`;
    const description = own ? t(`${key}.description`) : read(shared[key][1]);
    const url = (l: string) => `${siteConfig.url}/${l}${path}/`;
    const image = { url: `${siteConfig.url}/og.png`, width: 1200, height: 630, alt: homeTitle };
    return {
      title, description,
      alternates: { canonical: url(locale), languages: { ...Object.fromEntries(locales.map((l) => [localeInfo[l].tag, url(l)])), "x-default": url("en") } },
      openGraph: { title, description, url: url(locale), siteName: siteConfig.name, type: "website", locale: localeInfo[locale as Locale].tag.replace("-", "_"), images: [image] },
      twitter: { card: "summary_large_image", title, description, images: [image.url] },
    };
  };
}

export async function pageLocale({ params }: PageProps): Promise<Locale> {
  const { locale } = await params;
  const safe = isLocale(locale) ? locale : "en";
  setRequestLocale(safe);
  return safe;
}
