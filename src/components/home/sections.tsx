"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, X } from "lucide-react";
import { Link } from "@/i18n/routing";
import { localeInfo, locales, type Locale } from "@/i18n/locales";
import { organisationById } from "@/data/organisations";
import { memberById, threadById } from "@/data/community";
import { dateFormat } from "@/lib/intl";
import { eventStart } from "@/lib/dates";
import { filterEvents } from "@/lib/filters";
import { useNames, useToday } from "@/lib/hooks";
import { useDemo } from "@/prototype/store";
import { Photo } from "../photo";
import { StillPhone } from "../phone";

const Arrow = () => <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden />;
const accent = { a: (c: React.ReactNode) => <span className="accent">{c}</span> };

/** A picture that fills the window, one sentence over it, and the rest set quietly beneath. */
export function Mission() {
  const t = useTranslations("mission");
  const p = useTranslations("photos");
  return (
    <>
      <section className="cinema relative isolate flex min-h-[min(54rem,92svh)] items-end overflow-clip">
        <Photo name="friends" alt={p("friends")} position="68% 40%" className="!absolute inset-y-0 end-0 -z-10 w-full lg:w-[84%]" scrim="bg-[linear-gradient(0deg,rgb(8_17_31/0.92),rgb(8_17_31/0.5)_60%,rgb(8_17_31/0.08))] lg:bg-[linear-gradient(90deg,#08111f,rgb(8_17_31/0.72)_22%,rgb(8_17_31/0.12)_52%,rgb(8_17_31/0))] rtl:lg:-scale-x-100" />
        <div className="wrap pt-40 pb-16 lg:pb-24"><p className="statement settle max-w-[18ch] lg:!text-[clamp(2.6rem,1rem+2.6vw,3.9rem)]">{t("statement")}</p></div>
      </section>
      <section className="day">
        <div className="wrap grid gap-x-16 gap-y-8 py-16 lg:grid-cols-12 lg:py-28">
          <p className="lead lg:col-span-4 lg:col-start-5">{t("one")}</p><p className="lead lg:col-span-4 lg:pt-24">{t("two")}</p>
        </div>
      </section>
    </>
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
    <section className="day overflow-clip">
      <div className="wrap grid gap-x-14 lg:grid-cols-12">
        <div className="pt-20 lg:col-span-5 lg:pt-36">
          <h2 className="h2 settle max-w-[11ch]">{t.rich("title", accent)}</h2><p className="lead mt-7 max-w-md">{t("text")}</p>
          <StillPhone name="calendar" className="mt-14 mb-24 hidden lg:block [zoom:0.84]" />
        </div>
        <div className="relative z-10 bg-ground pt-12 pb-20 lg:col-span-7 lg:pt-36 lg:pb-32">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-1">
            <div role="group" aria-label={a("events.where")} className="flex gap-7">{(["", "online", "in-person"] as const).map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className="tab min-h-11 text-[15px]">{m ? a(`common.${m}`) : a("common.all")}</button>)}</div>
            <p className="pb-2 text-[13.5px] text-muted">{t("fictional")}</p>
          </div>
          <ul>
            {list.map((e) => {
              const start = today && eventStart(e, today);
              const part = (o: Intl.DateTimeFormatOptions) => (start ? dateFormat(tag, o).format(start) : " ");
              return (
                <li key={e.id} className="border-b border-line">
                  <Link href={`/events#${e.id}`} className="group grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 py-6 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-center">
                    <span className="row-span-2 text-[13.5px] leading-tight text-muted sm:row-span-1"><span className="block font-serif text-[2.6rem] leading-[0.95] tracking-[-0.04em] text-ink tabular-nums">{part({ day: "numeric" })}</span>{part({ weekday: "short" })}, {part({ month: "short" })}</span>
                    <span><bdi lang={e.language} className="font-serif text-[1.55rem] leading-[1.15] tracking-[-0.02em] transition-colors group-hover:text-teal">{e.title}</bdi><bdi className="mt-1 block text-[14.5px] text-muted">{organisationById.get(e.organisationId)?.name}</bdi></span>
                    <span className="text-[14.5px] text-charcoal sm:text-end">{e.mode === "online" ? a("common.online") : <bdi>{e.place}</bdi>}<span className="block text-muted max-sm:ms-2 max-sm:inline">{names.language(e.language)}</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/events" className="link mt-7 inline-flex min-h-11 items-center gap-2">{t("all")}<Arrow /></Link>
        </div>
      </div>
      <div className="day tint relative z-20"><div className="wrap grid gap-10 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4"><h3 className="font-serif text-[2rem] leading-tight tracking-[-0.03em]">{t("libraryTitle")}</h3><p className="mt-4 max-w-sm text-charcoal">{t("libraryText")}</p></div>
        <ul className="grid gap-x-12 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {resources.filter((r) => r.url).slice(0, 4).map((r) => <li key={r.id} className="border-t border-ink/25 py-5"><a href={r.url} target="_blank" rel="noreferrer" lang={r.language} className="font-serif text-[1.4rem] leading-snug underline-offset-4 hover:underline">{r.title}</a><bdi className="mt-1 block text-[14px] text-muted">{r.source}</bdi></li>)}
        </ul>
      </div></div>
    </section>
  );
}

export function CommunityPreview() {
  const t = useTranslations("communityHome");
  const a = useTranslations("app");
  const p = useTranslations("photos");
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
    <section className="day">
      <Photo name="laugh" alt={p("laugh")} position="50% 30%" className="h-[62svh] max-h-[44rem] min-h-[22rem]" />
      <div className="wrap grid items-start gap-14 pb-20 lg:grid-cols-12 lg:gap-16 lg:pb-32">
        <figure className="cinema relative z-10 -mt-20 p-7 sm:p-12 lg:col-span-7 lg:-mt-40 lg:p-16">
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
        <div className="lg:col-span-5 lg:pt-20">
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
  const p = useTranslations("photos");
  return (
    <section className="cinema">
      <div className="relative isolate flex min-h-[min(46rem,84svh)] items-end overflow-clip">
        <Photo name="hands" alt={p("hands")} position="40% 40%" className="!absolute inset-0 -z-10" scrim="bg-[linear-gradient(0deg,#08111f,rgb(8_17_31/0.55)_45%,rgb(8_17_31/0.08))]" />
        <div className="wrap pt-48 pb-14"><p className="statement settle max-w-[22ch]"><q>{a("opening")}</q></p></div>
      </div>
      <div className="wrap pb-20 lg:pb-32">
        <div className="mt-6 grid gap-12 lg:grid-cols-3 lg:gap-14">
          <div><h2 className="h3">{t("title")}</h2><p className="mt-4">{t("text")}</p><p className="mt-4 text-[15px] text-muted">{a("notLive")}</p><Link href="/app#support" className="btn btn-ink mt-7">{t("cta")}<Arrow /></Link></div>
          <fieldset className="lg:border-s lg:border-line lg:ps-10">
            <legend className="h3 float-start mb-3 w-full">{t("choose")}</legend>
            {shareable.map((k) => (
              <label key={k} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 border-b border-line text-[16px]">{t(`share.${k}.label`)}
                <input type="checkbox" role="switch" checked={on.includes(k)} onChange={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])} className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-[#8a8f86] transition-colors before:absolute before:start-1 before:top-1 before:size-5 before:rounded-full before:bg-paper before:transition-transform checked:bg-teal checked:before:translate-x-5 rtl:checked:before:-translate-x-5" />
              </label>
            ))}
          </fieldset>
          <div aria-live="polite" className="light self-start bg-[#fffdf8] p-8 text-ink shadow-[0_40px_60px_-30px_rgb(0_0_0/0.7)]">
            <p className="text-[14px] text-muted">{t("receipt")}</p>
            <ul className="mt-4 min-h-44 space-y-2.5">{shareable.filter((k) => on.includes(k)).map((k) => <li key={k}><span className="block text-[13px] text-muted">{t(`share.${k}.label`)}</span><span className="font-semibold">{t(`share.${k}.value`)}</span></li>)}{on.length === 0 && <li className="font-semibold">{t("nothing")}</li>}</ul>
            <p className="mt-5 border-t border-line pt-4 text-[14px] text-muted">{t("withdraw")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const taglines: Record<Locale, string> = {
  ms: "Satu platform. Banyak organisasi. Satu komuniti global.", af: "Een platform. Baie organisasies. Een wêreldwye gemeenskap.", fil: "Isang platform. Maraming organisasyon. Isang pandaigdigang komunidad.", fa: "یک پلتفرم. سازمان‌های بسیار. یک جامعهٔ جهانی.", zu: "Inkundla eyodwa. Izinhlangano eziningi. Umphakathi owodwa womhlaba wonke.", ne: "एउटै मञ्च। धेरै संस्था। एउटै विश्व समुदाय।", ta: "ஒரே தளம். பல அமைப்புகள். ஒரே உலகச் சமூகம்.", th: "หนึ่งแพลตฟอร์ม หลายองค์กร หนึ่งชุมชนโลก", am: "አንድ መድረክ። ብዙ ድርጅቶች። አንድ ዓለም አቀፍ ማኅበረሰብ።",
  sv: "En plattform. Många organisationer. En global gemenskap.", sw: "Jukwaa moja. Mashirika mengi. Jumuiya moja ya dunia.", ha: "Dandali ɗaya. Ƙungiyoyi da yawa. Al’ummar duniya ɗaya.", id: "Satu wadah. Banyak organisasi. Satu komunitas dunia.", vi: "Một nền tảng. Nhiều tổ chức. Một cộng đồng toàn cầu.", ko: "하나의 플랫폼. 많은 단체. 하나의 세계 공동체.",
  it: "Una piattaforma. Molte organizzazioni. Una comunità globale.", nl: "Eén platform. Veel organisaties. Eén wereldwijde gemeenschap.", pl: "Jedna platforma. Wiele organizacji. Jedna światowa społeczność.", tr: "Tek platform. Birçok kuruluş. Tek bir küresel topluluk.", ur: "ایک پلیٹ فارم۔ بہت سی تنظیمیں۔ ایک عالمی برادری۔", bn: "একটি মঞ্চ। বহু সংগঠন। একটি বিশ্ব সম্প্রদায়।",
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
    <section className="emerald">
      <div className="wrap py-20 lg:py-32">
        <div className="grid gap-6 lg:grid-cols-12"><h2 className="h2 settle lg:col-span-7">{t("title")}</h2><p className="lead lg:col-span-4 lg:col-start-9 lg:pt-3">{t("text")}</p></div>
        <div role="group" aria-label={t("choose")} className="scroll-row mt-14 flex gap-x-8 border-b border-line">{locales.map((l) => <button key={l} type="button" lang={localeInfo[l].tag} aria-pressed={chosen === l} onClick={() => setChosen(l)} className="tab min-h-12 shrink-0 text-[1.02rem]">{localeInfo[l].native}</button>)}</div>
        <div dir={info.dir} lang={info.tag} aria-live="polite" className="flex min-h-[17rem] items-center py-12 lg:min-h-[26rem]"><p className="display max-w-[15ch] !text-[clamp(2.4rem,1.2rem+4.6vw,5.8rem)] !leading-[1.08]">{taglines[chosen]}</p></div>
        <p className="max-w-2xl text-[14.5px] text-muted">{t("note")}</p>
      </div>
    </section>
  );
}

export function Benefits({ headingLevel: H = "h2", lead = true }: { headingLevel?: "h1" | "h2"; lead?: boolean }) {
  const t = useTranslations("benefits");
  return (
    <section className="day">
      <div className="wrap py-20 lg:py-36">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12">
          <H className={`${H === "h1" ? "h1" : "h2"} settle lg:col-span-8`}>{t.rich("title", accent)}</H>
          {lead && <p className="lead lg:col-span-4 lg:col-start-9 lg:self-end">{t("text")}</p>}
        </div>
        <div className="mt-16 grid items-start gap-x-16 gap-y-14 lg:mt-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="text-[15px] font-medium text-muted">{t("gainTitle")}</h3>
            <ul className="mt-4 border-t border-ink">{(["visible", "events", "reach", "enquiries", "learn"] as const).map((k) => <li key={k} className="grid gap-x-10 gap-y-2 border-b border-line py-7 sm:grid-cols-[1fr_1.15fr]"><strong className="font-serif text-[1.75rem] leading-[1.1] font-normal tracking-[-0.025em]">{t(`gain.${k}.name`)}</strong><span className="text-charcoal">{t(`gain.${k}.text`)}</span></li>)}</ul>
          </div>
          <div className="emerald p-8 sm:p-12 lg:col-span-5 lg:mt-28 lg:-me-6 2xl:-me-16">
            <h3 className="font-serif text-[2rem] leading-tight tracking-[-0.03em]">{t("notTitle")}</h3>
            <ul className="mt-6">{(["independence", "website", "ownership", "services", "data", "money"] as const).map((k) => <li key={k} className="flex items-start gap-4 border-t border-line py-4"><X className="mt-1 size-4 shrink-0 text-accent-ink" strokeWidth={1.5} aria-hidden />{t(`not.${k}`)}</li>)}</ul>
            <p className="mt-5 border-t border-line pt-5 text-[14.5px] text-muted">{t("honest")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Invitation() {
  const t = useTranslations("invitation");
  const p = useTranslations("photos");
  return (
    <section className="cinema relative isolate overflow-clip">
      <Photo name="dawn" alt={p("dawn")} position="50% 62%" className="!absolute inset-0 -z-10" scrim="max-lg:bg-[rgb(8_17_31/0.74)] lg:bg-[linear-gradient(90deg,rgb(8_17_31/0.9),rgb(8_17_31/0.74)_36%,rgb(8_17_31/0.3)_54%,rgb(8_17_31/0.84)_74%)] rtl:lg:-scale-x-100" />
      <div className="wrap grid gap-14 py-24 lg:min-h-[min(56rem,96svh)] lg:grid-cols-12 lg:items-end lg:py-32">
        <div className="lg:col-span-7"><h2 className="h1 settle max-w-[12ch]">{t("title")}</h2><p className="lead mt-8 max-w-xl">{t("text")}</p><div className="mt-10 flex flex-wrap gap-3"><Link href="/get-involved" className="btn btn-gold">{t("cta")}</Link><Link href="/for-charities" className="btn btn-line">{t("cta2")}</Link></div></div>
        <div className="lg:col-span-4 lg:col-start-9"><ul className="border-t border-ink/40">{(["feedback", "needs", "safety", "tools", "pilot"] as const).map((k) => <li key={k} className="border-b border-ink/40 py-4 font-serif text-[1.3rem] leading-snug tracking-[-0.015em]">{t(`can.${k}`)}</li>)}</ul><p className="mt-5 text-[14.5px] text-charcoal">{t("none")}</p></div>
      </div>
    </section>
  );
}
