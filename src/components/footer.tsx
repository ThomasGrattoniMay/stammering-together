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
    <footer className="cinema">
      <div className="wrap pt-20 pb-12 lg:pt-32">
        <p className="statement max-w-[16ch]">{t("footer.line")}</p>
        <div className="mt-16 grid gap-12 border-t border-line pt-10 lg:mt-28 lg:grid-cols-[1fr_2fr]">
          <Wordmark className="self-start text-[1.35rem]" />
          <nav aria-label={t("footer.nav")} className="grid gap-x-8 gap-y-2 sm:grid-cols-3">
            {columns.map((c, i) => <ul key={i}>{c.map(([href, key]) => <li key={href}><Link href={href} className="inline-flex min-h-10 items-center text-[15.5px] text-charcoal transition-colors hover:text-accent-ink">{t(`nav.${key}`)}</Link></li>)}</ul>)}
          </nav>
        </div>
        <p className="mt-14 max-w-4xl text-[13.5px] leading-relaxed text-muted">{t("footer.notice", { name: siteConfig.name })}</p>
      </div>
    </footer>
  );
}
