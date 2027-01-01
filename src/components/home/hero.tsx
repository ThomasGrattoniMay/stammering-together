"use client";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Link } from "@/i18n/routing";
import { localeInfo, type Locale } from "@/i18n/locales";
import { organisations } from "@/data/organisations";
import { eventStart } from "@/lib/dates";
import { filterEvents } from "@/lib/filters";
import { useToday } from "@/lib/hooks";
import { useDemo } from "@/prototype/store";
import { DeviceFrame, Phone } from "../phone";
import { Mark } from "../brand";
import { Globe } from "./globe";

const greetings: [Locale, string][] = [["en", "Hello"], ["fr", "Bonjour"], ["es", "Hola"], ["pt", "Olá"], ["de", "Hallo"], ["hi", "नमस्ते"], ["ar", "مرحبًا"], ["zh", "你好"], ["ja", "こんにちは"]];

export function Hero() {
  const t = useTranslations("hero");
  return (
    <section>
      <div className="relative overflow-clip">
        <Globe className="absolute bottom-0 start-1/2 w-[108vw] -translate-x-1/2 sm:top-[max(0rem,calc(50%-29vw))] sm:bottom-auto sm:start-[77%] sm:w-[58vw] lg:top-1/2 lg:w-[min(56vw,820px)] lg:-translate-y-1/2 rtl:translate-x-1/2" />
        <div className="wrap pointer-events-none relative z-10 flex items-center pt-8 pb-[98vw] sm:min-h-[min(61vw,calc(100svh-4.5rem))] sm:py-6 lg:min-h-[min(50rem,calc(100svh-5rem))] [&_a]:pointer-events-auto">
          <div className="max-sm:text-center sm:w-[54%] lg:w-[52%]">
            <p className="rise inline-flex items-center gap-2.5 rounded-full border border-line bg-paper px-4 py-2 text-[14px] font-medium text-charcoal max-lg:hidden"><span aria-hidden className="size-2 rounded-full bg-gold" />{t("label")}</p>
            <h1 className="hero-title rise lg:mt-7">{t.rich("title", { a: (c) => <span className="accent">{c}</span> })}</h1>
            <p className="lead rise mt-4 max-w-[34rem] max-sm:mx-auto max-lg:text-[1rem] lg:mt-6">{t("text")}</p>
            <div className="rise mt-6 flex flex-wrap gap-3 max-sm:justify-center lg:mt-9">
              <Link href="/get-involved" className="btn btn-ink">{t("cta")}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link>
              <Link href="/app" className="btn btn-line bg-ground/60">{t("cta2")}</Link>
            </div>
            <p className="mt-7 text-[14.5px] text-muted max-lg:hidden">{t("note")}</p>
          </div>
        </div>
      </div>
      <div className="relative mx-auto flex w-fit items-start justify-center pt-6 pb-16 lg:pt-10">
        <LanguagePhone label={t("languages")} hint={t("languagesHint")} />
        <Phone className="relative z-10 lg:-ms-14 lg:pt-20" />
        <Notes />
      </div>
    </section>
  );
}

/** Small notes beside the phones. Each one is true of this demonstration and leads to the part it describes. */
function Notes() {
  const m = useTranslations("map");
  const a = useTranslations("app");
  const tag = localeInfo[useLocale() as Locale].tag;
  const today = useToday();
  const next = filterEvents(useDemo((s) => s.events), {})[0];
  const note = "absolute z-20 hidden items-center gap-3 rounded-2xl border border-line bg-paper py-3 ps-3 pe-5 text-start text-[14px] leading-tight shadow-[0_24px_50px_-20px_rgb(0_0_0/0.6)] transition-transform hover:-translate-y-0.5 xl:flex";
  const icon = "grid size-10 shrink-0 place-items-center rounded-xl bg-gold text-[#142b3a]";
  return (
    <>
      <Link href="/network" className={`${note} -start-56 top-72`}><span className={icon}><MapPin className="size-5" aria-hidden /></span><span className="font-semibold">{m("count", { count: organisations.length })}<span className="block font-normal text-muted">{a("discover.map")}</span></span></Link>
      {next && today && <Link href={`/events#${next.id}`} className={`${note} -end-52 top-44 max-w-64`}><span className={icon}><CalendarDays className="size-5" aria-hidden /></span><span className="font-semibold"><bdi lang={next.language}>{next.title}</bdi><span className="mt-0.5 block font-normal text-muted">{new Intl.DateTimeFormat(tag, { weekday: "short", day: "numeric", month: "short" }).format(eventStart(next, today))} · {a("common.sample")}</span></span></Link>}
    </>
  );
}

/** The second handset chooses the language of the first one. */
function LanguagePhone({ label, hint }: { label: string; hint: string }) {
  const locale = useDemo((s) => s.locale) ?? "en";
  const set = useDemo((s) => s.set);
  return (
    <div className="hidden lg:block" role="group" aria-label={label}>
      <DeviceFrame screenClassName="bg-straw text-ink">
        <div className="flex h-full flex-col px-5 pt-5">
          <Mark className="size-11" table="#fff" />
          <p className="mt-4 w-[190px] text-[14px] leading-snug font-medium">{hint}</p>
          <div className="mt-4 flex w-[216px] flex-col">
            {greetings.map(([l, word]) => (
              <button key={l} type="button" lang={localeInfo[l].tag} aria-pressed={locale === l} onClick={() => set({ locale: l })}
                className={`flex min-h-[46px] flex-col items-start justify-center rounded-lg ps-2.5 text-start leading-none ${locale === l ? "bg-ink text-white" : "hover:bg-straw-deep"}`}>
                <span className="text-[19px] leading-tight font-semibold tracking-[-0.02em]">{word}</span><span className="text-[11.5px] leading-tight">{localeInfo[l].native}</span>
              </button>
            ))}
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
