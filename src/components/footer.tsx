import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/routing";
import { Wordmark } from "./brand";

export function Footer() {
  const t = useTranslations();
  const columns = [
    [["/vision", "vision"], ["/app", "app"], ["/network", "network"], ["/events", "events"]],
    [["/for-charities", "charities"], ["/get-involved", "involved"], ["/founder", "about"]],
    [["/faq", "faq"], ["/contact", "contact"], ["/about-this-demo", "demo"]],
  ] as const;
  return (
    <footer className="border-t border-line">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr] lg:py-20">
        <div><Wordmark className="text-[1.5rem]" /><p className="mt-5 max-w-sm text-charcoal">{t("footer.line")}</p></div>
        <nav aria-label={t("footer.nav")} className="grid gap-x-8 gap-y-2 sm:grid-cols-3">
          {columns.map((c, i) => <ul key={i}>{c.map(([href, key]) => <li key={href}><Link href={href} className="inline-flex min-h-11 items-center text-charcoal hover:text-ink underline-offset-4 hover:underline">{t(`nav.${key}`)}</Link></li>)}</ul>)}
        </nav>
        <p className="max-w-4xl border-t border-line pt-8 text-[14px] leading-relaxed text-muted lg:col-span-2">{t("footer.notice", { name: siteConfig.name })}</p>
      </div>
    </footer>
  );
}
