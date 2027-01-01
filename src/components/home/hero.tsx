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
    <section className="relative overflow-clip">
      <div className="wrap relative z-10 pt-14 text-center sm:pt-20">
        <p className="rise inline-flex items-center gap-2.5 rounded-full border border-line bg-paper px-4 py-2 text-[14px] font-medium text-charcoal"><span aria-hidden className="size-2 rounded-full bg-gold" />{t("label")}</p>
        <h1 className="display rise mx-auto mt-7 max-w-[13ch]">{t.rich("title", { a: (c) => <span className="accent">{c}</span> })}</h1>
        <p className="lead rise mx-auto mt-7 max-w-[40rem]">{t("text")}</p>
        <div className="rise mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/get-involved" className="btn btn-ink">{t("cta")}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link>
          <Link href="/app" className="btn btn-line">{t("cta2")}</Link>
        </div>
      </div>
      <div className="relative mt-14 lg:mt-16">
        <Globe className="absolute start-1/2 -top-24 w-[min(1180px,175vw)] -translate-x-1/2 rtl:translate-x-1/2" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-ground to-transparent" />
        <div className="pointer-events-none relative z-10 mx-auto flex w-fit items-start justify-center pb-16 lg:gap-0 [&>*]:pointer-events-auto">
          <LanguagePhone label={t("languages")} hint={t("languagesHint")} />
          <Phone className="relative z-10 lg:-ms-14 lg:pt-20" />
          <Notes />
        </div>
        <p className="wrap relative z-10 pb-20 text-center text-[14.5px] text-muted">{t("note")}</p>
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
