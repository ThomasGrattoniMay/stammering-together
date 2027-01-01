"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Check, X } from "lucide-react";
import { Link } from "@/i18n/routing";
import { localeInfo, locales, type Locale } from "@/i18n/locales";
import { organisationById } from "@/data/organisations";
import { memberById, threadById } from "@/data/community";
import { eventStart } from "@/lib/dates";
import { filterEvents } from "@/lib/filters";
import { useNames, useToday } from "@/lib/hooks";
import { useDemo } from "@/prototype/store";

const Arrow = () => <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />;
const accent = { a: (c: React.ReactNode) => <span className="accent">{c}</span> };

export function Mission() {
  const t = useTranslations("mission");
  return (
    <section className="py-20 lg:py-28">
      <div className="wrap grid gap-8 lg:grid-cols-12">
        <p className="text-[clamp(1.55rem,1rem+2.1vw,2.9rem)] leading-[1.2] font-medium tracking-[-0.03em] text-pretty lg:col-span-10 lg:col-start-1">{t("statement")}</p>
        <div className="grid gap-6 border-t border-line pt-6 sm:grid-cols-2 lg:col-span-7 lg:col-start-6"><p>{t("one")}</p><p>{t("two")}</p></div>
      </div>
    </section>
  );
}

export function EventsPreview() {
  const t = useTranslations("eventsHome");
  const a = useTranslations("app");
  const locale = useLocale() as Locale;
  const tag = localeInfo[locale].tag;
  const names = useNames(tag);
  const today = useToday();
  const all = useDemo((s) => s.events);
  const resources = useDemo((s) => s.resources);
  const [mode, setMode] = useState<"" | "online" | "in-person">("");
  const list = filterEvents(all, { mode }).slice(0, 6);
  return (
    <section className="py-20 lg:py-24">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16"><h2 className="h2">{t.rich("title", accent)}</h2><p className="lead">{t("text")}</p></div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label={a("events.where")} className="flex gap-1">{(["", "online", "in-person"] as const).map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`min-h-11 rounded-full px-5 text-[15px] font-semibold ${mode === m ? "bg-solid text-on-solid" : "hover:bg-sage"}`}>{m ? a(`common.${m}`) : a("common.all")}</button>)}</div>
          <p className="text-[14px] text-muted">{t("fictional")}</p>
        </div>
        <ul className="panel mt-5 overflow-hidden">
          {list.map((e) => {
            const start = today && eventStart(e, today);
            return (
              <li key={e.id} className="border-b border-line last:border-0">
                <Link href={`/events#${e.id}`} className="group grid gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-sage sm:px-7 md:grid-cols-[9rem_minmax(0,1fr)_13rem_7rem] md:items-baseline md:py-5">
                  <span className="text-[15px] font-medium text-teal tabular-nums">{start ? new Intl.DateTimeFormat(tag, { weekday: "short", day: "numeric", month: "short" }).format(start) : " "}</span>
                  <span><bdi lang={e.language} className="text-[1.25rem] leading-snug font-semibold tracking-tight underline-offset-4 group-hover:underline">{e.title}</bdi><bdi className="block text-[15px] text-muted">{organisationById.get(e.organisationId)?.name}</bdi></span>
                  <span className="text-[15px]">{e.mode === "online" ? a("common.online") : <bdi>{e.place}</bdi>}</span><span className="text-[15px] text-muted">{names.language(e.language)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/events" className="link mt-6 inline-flex min-h-11 items-center gap-2">{t("all")}<Arrow /></Link>
        <div className="mt-16 grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-16">
          <div><h3 className="h3">{t("libraryTitle")}</h3><p className="mt-3 text-muted">{t("libraryText")}</p></div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {resources.filter((r) => r.url).slice(0, 4).map((r) => <li key={r.id} className="border-t border-line py-5"><a href={r.url} target="_blank" rel="noreferrer" lang={r.language} className="font-serif text-[1.4rem] leading-snug underline-offset-4 hover:underline">{r.title}</a><bdi className="mt-1 block text-[14.5px] text-muted">{r.source}</bdi></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function CommunityPreview() {
  const t = useTranslations("communityHome");
  const a = useTranslations("app");
  const locale = useLocale() as Locale;
  const [translated, setTranslated] = useState(false);
  const thread = threadById.get("t-poem")!;
  const target: Locale = thread.body.translations?.[locale] ? locale : "en";
  const show = translated && locale !== "ar";
  const body = show ? thread.body.translations![target]! : thread.body.text;
  const title = show ? thread.title.translations![target] ?? thread.title.translations!.en! : thread.title.text;
  const author = memberById.get(thread.authorId)!;
  const reply = thread.replies[0]!;
  return (
    <section className="py-20 lg:py-24">
      <div className="wrap grid items-start gap-14 lg:grid-cols-[7fr_5fr] lg:gap-20">
        <figure className="panel p-6 sm:p-10">
          <blockquote>
            <p dir="auto" lang={show ? target : "ar"} className="font-serif text-[clamp(1.8rem,1.2rem+2.1vw,2.9rem)] leading-[1.25] tracking-[-0.015em]">{title}</p>
            <p dir="auto" lang={show ? target : "ar"} className="mt-5 text-[1.2rem] leading-relaxed">{body}</p>
          </blockquote>
          <figcaption className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-muted"><span><bdi className="font-semibold text-ink">{author.name}</bdi>, {a(`role.${author.role}`)}</span>
            {locale !== "ar" && <button type="button" onClick={() => setTranslated(!translated)} className="link min-h-11">{a(translated ? "common.original" : "common.translate")}</button>}</figcaption>
          <p aria-live="polite" className="min-h-6 text-[14px] text-muted">{show && a("common.machine")}</p>
          <div className="ms-6 mt-6 border-s-2 border-straw-deep ps-5 sm:ms-16"><p lang="en" dir="auto" className="text-[1.05rem]">{reply.body.text}</p><p className="mt-1 text-[14.5px] text-muted"><bdi className="font-semibold text-ink">{memberById.get(reply.authorId)!.name}</bdi>, {a("role.peer")}</p></div>
          <p className="mt-8 text-[14px] text-muted">{t("fictional")}</p>
        </figure>
        <div className="lg:order-2">
          <h2 className="h2">{t("title")}</h2><p className="lead mt-6">{t("text")}</p>
          <h3 className="h3 mt-10">{t("peerTitle")}</h3><p className="mt-3">{t("peerText")}</p>
          <ul className="mt-5 divide-y divide-line border-y border-line">{(["member", "peer", "mentor", "charity", "professional"] as const).map((r) => <li key={r} className="grid grid-cols-[9.5rem_1fr] gap-4 py-3 text-[15px]"><strong className="font-semibold">{a(`role.${r}`)}</strong><span className="text-muted">{t(`roles.${r}`)}</span></li>)}</ul>
        </div>
      </div>
    </section>
  );
}

const shareable = ["need", "language", "region", "age", "contact", "name"] as const;

/** Shows consent as something you can see: the right-hand note holds only what is switched on. */
export function SupportPreview() {
  const t = useTranslations("supportHome");
  const a = useTranslations("app.support");
  const [on, setOn] = useState<string[]>(["need", "language"]);
  return (
    <section className="py-20 lg:py-24">
      <div className="wrap"><div className="panel p-6 sm:p-10 lg:p-16">
        <div className="max-w-3xl"><p className="font-serif text-[clamp(1.9rem,1.2rem+2.6vw,3.3rem)] leading-[1.16] tracking-[-0.02em] text-balance"><q>{a("opening")}</q></p></div>
        <div className="mt-12 grid gap-12 lg:grid-cols-3 lg:gap-14">
          <div><h2 className="h3">{t("title")}</h2><p className="mt-4">{t("text")}</p><p className="mt-4 text-[15px] text-muted">{a("notLive")}</p><Link href="/app#support" className="btn btn-ink mt-7">{t("cta")}<Arrow /></Link></div>
          <fieldset className="lg:border-s lg:border-line lg:ps-10">
            <legend className="h3 float-start mb-3 w-full">{t("choose")}</legend>
            {shareable.map((k) => (
              <label key={k} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 border-b border-line text-[16px]">{t(`share.${k}.label`)}
                <input type="checkbox" role="switch" checked={on.includes(k)} onChange={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])} className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-[#8a8f86] transition-colors before:absolute before:start-1 before:top-1 before:size-5 before:rounded-full before:bg-paper before:transition-transform checked:bg-teal checked:before:translate-x-5 rtl:checked:before:-translate-x-5" />
              </label>
            ))}
          </fieldset>
          <div aria-live="polite" className="light self-start rounded-2xl bg-white p-6 text-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)]">
            <p className="text-[14px] text-muted">{t("receipt")}</p>
            <ul className="mt-4 min-h-44 space-y-2.5">{shareable.filter((k) => on.includes(k)).map((k) => <li key={k}><span className="block text-[13px] text-muted">{t(`share.${k}.label`)}</span><span className="font-semibold">{t(`share.${k}.value`)}</span></li>)}{on.length === 0 && <li className="font-semibold">{t("nothing")}</li>}</ul>
            <p className="mt-5 border-t border-line pt-4 text-[14px] text-muted">{t("withdraw")}</p>
          </div>
        </div>
      </div></div>
    </section>
  );
}

const taglines: Record<Locale, string> = {
  en: "One platform. Many organisations. One global community.", fr: "Une plateforme. De nombreuses organisations. Une communauté mondiale.", es: "Una plataforma. Muchas organizaciones. Una comunidad mundial.",
  pt: "Uma plataforma. Muitas organizações. Uma comunidade global.", de: "Eine Plattform. Viele Organisationen. Eine weltweite Gemeinschaft.", hi: "एक मंच। अनेक संगठन। एक वैश्विक समुदाय।", ar: "منصة واحدة. منظمات كثيرة. مجتمع عالمي واحد.",
  zh: "一个平台，众多组织，一个全球社区。", ja: "ひとつの場に、たくさんの団体。世界でひとつのコミュニティ。",
};

export function Multilingual() {
  const t = useTranslations("languagesHome");
  const page = useLocale() as Locale;
  const [chosen, setChosen] = useState<Locale>(page === "ar" ? "en" : "ar");
  const info = localeInfo[chosen];
  return (
    <section className="py-20 lg:py-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16"><h2 className="h2">{t("title")}</h2><p className="lead">{t("text")}</p></div>
        <div className="panel mt-12 px-5 sm:px-8">
          <div role="group" aria-label={t("choose")} className="scroll-row flex gap-x-1 border-b border-line py-3">{locales.map((l) => <button key={l} type="button" lang={localeInfo[l].tag} aria-pressed={chosen === l} onClick={() => setChosen(l)} className={`min-h-12 shrink-0 rounded-full px-5 text-[1rem] font-medium ${chosen === l ? "bg-solid text-on-solid" : "hover:bg-sage"}`}>{localeInfo[l].native}</button>)}</div>
          <div dir={info.dir} lang={info.tag} aria-live="polite" className="flex min-h-[14rem] items-center py-10 lg:min-h-[17rem]"><p className="max-w-5xl font-serif text-[clamp(1.9rem,1.1rem+3.4vw,4rem)] leading-[1.25] tracking-[-0.02em] text-balance">{taglines[chosen]}</p></div>
        </div>
        <p className="mt-5 max-w-3xl text-[15px] text-muted">{t("note")}</p>
      </div>
    </section>
  );
}

export function Benefits({ headingLevel: H = "h2", lead = true }: { headingLevel?: "h1" | "h2"; lead?: boolean }) {
  const t = useTranslations("benefits");
  return (
    <section className="py-20 lg:py-24">
      <div className="wrap">
        <H className={`${H === "h1" ? "h1" : "h2"} max-w-4xl`}>{t.rich("title", accent)}</H>
        {lead && <p className="lead mt-6 max-w-2xl">{t("text")}</p>}
        <div className="mt-14 grid gap-5 lg:grid-cols-[7fr_5fr]">
          <div className="panel p-6 sm:p-9">
            <h3 className="h3 border-b border-line pb-5">{t("gainTitle")}</h3>
            <ul>{(["visible", "events", "reach", "enquiries", "learn"] as const).map((k) => <li key={k} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[13rem_1fr]"><strong className="text-[1.08rem] leading-snug font-semibold">{t(`gain.${k}.name`)}</strong><span className="text-charcoal">{t(`gain.${k}.text`)}</span></li>)}</ul>
          </div>
          <div className="panel p-6 sm:p-9">
            <h3 className="h3 border-b border-line pb-5">{t("notTitle")}</h3>
            <ul>{(["independence", "website", "ownership", "services", "data", "money"] as const).map((k) => <li key={k} className="flex items-start gap-3 border-b border-line py-4"><X className="mt-1 size-4 shrink-0 text-clay-ink" aria-hidden />{t(`not.${k}`)}</li>)}</ul>
            <p className="mt-5 text-[15px] text-muted">{t("honest")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Invitation() {
  const t = useTranslations("invitation");
  return (
    <section className="py-12 lg:py-16">
      <div className="wrap"><div className="light grid grid-cols-[minmax(0,1fr)] gap-12 rounded-[2rem] bg-straw p-7 text-ink sm:p-12 lg:grid-cols-[7fr_5fr] lg:gap-20 lg:p-16">
        <div><h2 className="h1">{t("title")}</h2><p className="lead mt-7 max-w-xl">{t("text")}</p><div className="mt-9 flex flex-wrap gap-3"><Link href="/get-involved" className="btn btn-ink">{t("cta")}</Link><Link href="/for-charities" className="btn btn-line">{t("cta2")}</Link></div></div>
        <div className="lg:pt-3"><ul className="border-t border-ink/20">{(["feedback", "needs", "safety", "tools", "pilot"] as const).map((k) => <li key={k} className="flex items-start gap-3 border-b border-ink/30 py-4 text-[1.05rem]"><Check className="mt-1 size-[18px] shrink-0" aria-hidden />{t(`can.${k}`)}</li>)}</ul><p className="mt-5 text-[15px]">{t("none")}</p></div>
      </div></div>
    </section>
  );
}
