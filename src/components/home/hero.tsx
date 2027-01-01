"use client";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/i18n/locales";
import { localeInfo } from "@/i18n/locales";
import { useDemo } from "@/prototype/store";
import { DeviceFrame, Phone } from "../phone";
import { Mark } from "../brand";

const greetings: [Locale, string][] = [["en", "Hello"], ["fr", "Bonjour"], ["es", "Hola"], ["pt", "Olá"], ["de", "Hallo"], ["hi", "नमस्ते"], ["ar", "مرحبًا"], ["zh", "你好"], ["ja", "こんにちは"]];

export function Hero() {
  const t = useTranslations("hero");
  return (
    <section className="overflow-x-clip pt-6 pb-16 lg:pt-4 lg:pb-24">
      <div className="wrap grid items-start gap-x-8 gap-y-14 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="lg:sticky lg:top-24 lg:pt-[clamp(0rem,6vh,4.5rem)]">
          <p className="text-[15px] font-medium text-teal">{t("label")}</p>
          <h1 className="display mt-5">{t.rich("title", { a: (c) => <span className="accent">{c}</span> })}</h1>
          <p className="lead mt-7 max-w-[34rem]">{t("text")}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/get-involved" className="btn btn-ink">{t("cta")}</Link>
            <Link href="/app" className="btn btn-line">{t("cta2")}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link>
          </div>
          <p className="mt-6 max-w-sm text-[14.5px] text-muted">{t("note")}</p>
        </div>
        <div className="relative mx-auto lg:mx-0 xl:w-[520px]">
          <LanguagePhone label={t("languages")} hint={t("languagesHint")} />
          <Phone className="relative z-10 xl:ms-[186px] xl:pt-11" />
        </div>
      </div>
    </section>
  );
}

/** The second handset chooses the language of the first one. */
function LanguagePhone({ label, hint }: { label: string; hint: string }) {
  const locale = useDemo((s) => s.locale) ?? "en";
  const set = useDemo((s) => s.set);
  return (
    <div className="absolute start-0 top-0 hidden xl:block" role="group" aria-label={label}>
      <DeviceFrame screenClassName="bg-straw text-ink">
        <div className="flex h-full flex-col ps-4 pt-5">
          <Mark className="size-11" table="#fff" />
          <p className="mt-4 w-[150px] text-[14px] leading-snug font-medium">{hint}</p>
          <div className="mt-4 flex w-[168px] flex-col">
            {greetings.map(([l, word]) => (
              <button key={l} type="button" lang={localeInfo[l].tag} aria-pressed={locale === l} onClick={() => set({ locale: l })}
                className={`flex min-h-[46px] flex-col items-start justify-center rounded-s-lg ps-2 text-start leading-none ${locale === l ? "bg-ink text-white" : "hover:bg-straw-deep"}`}>
                <span className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">{word}</span><span className="text-[11.5px] leading-tight">{localeInfo[l].native}</span>
              </button>
            ))}
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
