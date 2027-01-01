import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { Phone } from "../phone";
import { Globe } from "./globe";

/** The working phone in front, the world behind it, and room around both. */
export function Hero() {
  const t = useTranslations("hero");
  return (
    <section className="cinema hero relative isolate overflow-clip">
      <div className="hero-globe recede absolute -z-10"><Globe className="size-full" /></div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-linear-to-b from-[rgb(8_17_31/0.92)] via-[rgb(8_17_31/0.55)] to-transparent" />
      <div className="wrap pointer-events-none relative grid items-center sm:min-h-[calc(100svh-5rem)] sm:grid-cols-[minmax(0,1fr)_auto] [&_a]:pointer-events-auto">
        <div className="relative z-10 pt-8 sm:py-8">
          <h1 className="display rise">{t.rich("title", { a: (c) => <span className="accent">{c}</span> })}</h1>
          <p className="lead rise mt-6 max-w-[27rem] sm:max-lg:max-w-[20rem] [animation-delay:0.12s] lg:mt-10">{t("text")}</p>
          <div className="rise mt-8 flex flex-wrap gap-3 [animation-delay:0.22s] lg:mt-11">
            <Link href="/get-involved" className="btn btn-gold">{t("cta")}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link>
            <Link href="/app" className="btn btn-line bg-ground/40">{t("cta2")}</Link>
          </div>
          <p className="mt-10 text-[14px] text-muted max-lg:hidden">{t("note")}</p>
        </div>
        <div className="hero-phone arrive pointer-events-auto relative z-10"><Phone /></div>
      </div>
    </section>
  );
}
