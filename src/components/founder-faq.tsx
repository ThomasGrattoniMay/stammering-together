"use client";
import { useLocale, useTranslations } from "next-intl";
import { Accordion } from "radix-ui";
import { ArrowRight, Plus } from "lucide-react";
import { siteConfig, withBase } from "@/config/site";
import { getContent } from "@/content";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/routing";

/** Marks copy that only exists in English on a page in another language. */
export function EnglishOnly({ show }: { show: boolean }) {
  const t = useTranslations("common");
  return show ? <p className="mb-5 text-[14px] text-muted">{t("englishOnly")}</p> : null;
}

export function FounderPortrait() {
  const t = useTranslations("founder");
  if (siteConfig.founder.photo) return <img src={withBase(siteConfig.founder.photo)} alt={siteConfig.founder.name} className="aspect-[4/5] w-full object-cover" />; // eslint-disable-line @next/next/no-img-element
  return (
    <div className="emerald flex aspect-[4/5] w-full flex-col justify-between p-8">
      <span aria-hidden className="font-serif text-[clamp(5rem,11vw,9rem)] leading-none tracking-[-0.06em] text-accent-ink italic">TG</span>
      <span className="text-[14px] text-charcoal">{t("photo")}</span>
    </div>
  );
}

export function FounderSection({ headingLevel: H = "h2", link = true }: { headingLevel?: "h1" | "h2"; link?: boolean }) {
  const t = useTranslations("founder");
  const locale = useLocale() as Locale;
  const { content: { founder }, lang } = getContent(locale);
  return (
    <section className="day">
      <div className="wrap grid items-start gap-12 py-20 lg:grid-cols-[4fr_7fr] lg:gap-28 lg:py-36">
        <div className="lg:sticky lg:top-28"><FounderPortrait /><p className="mt-4 font-semibold" lang="en">{siteConfig.founder.name}</p><p className="text-[15px] text-muted">{t("role")}</p></div>
        <div>
          <H className={H === "h1" ? "h1" : "h2"}>{t("title")}</H>
          <div className="mt-8"><EnglishOnly show={lang !== locale} />
            <div lang={lang} dir="auto" className="prose-serif space-y-5">{founder.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
            <dl lang={lang} dir={lang === "en" ? "ltr" : undefined} className="mt-10 border-t border-line">{founder.facts.map((f) => <div key={f.label} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[8rem_1fr]"><dt className="font-semibold">{f.label}</dt><dd className="text-charcoal">{f.text}{f.href && <> <a className="link" href={f.href} target="_blank" rel="noreferrer">Rise profile</a></>}</dd></div>)}</dl>
            <p lang={lang} dir="auto" className="mt-4 text-[14.5px] text-muted">{founder.note}</p>
          </div>
          {link && <Link href="/founder" className="link mt-6 inline-flex min-h-11 items-center gap-2">{t("more")}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link>}
        </div>
      </div>
    </section>
  );
}

export function Faq({ limit, headingLevel: H = "h2" }: { limit?: number; headingLevel?: "h1" | "h2" }) {
  const t = useTranslations("faq");
  const locale = useLocale() as Locale;
  const { content: { faq }, lang } = getContent(locale);
  return (
    <section className="day">
      <div className="wrap grid gap-10 py-20 lg:grid-cols-[4fr_7fr] lg:gap-28 lg:py-32">
        <div className="lg:sticky lg:top-28 lg:self-start"><H className={H === "h1" ? "h1" : "h2"}>{t("title")}</H><p className="lead mt-5">{t("text")}</p></div>
        <div>
          <EnglishOnly show={lang !== locale} />
          <div lang={lang} dir={lang === "en" ? "ltr" : undefined}><Accordion.Root type="multiple" defaultValue={limit ? [] : ["0"]} className="border-t border-line">
            {faq.slice(0, limit).map((f, i) => (
              <Accordion.Item key={f.question} value={String(i)} className="border-b border-line">
                <Accordion.Header asChild>{H === "h1" ? <h2><FaqTrigger question={f.question} /></h2> : <h3><FaqTrigger question={f.question} /></h3>}</Accordion.Header>
                <Accordion.Content forceMount hidden={undefined} className="data-[state=closed]:hidden"><div className="accordion-body max-w-2xl pb-6"><p>{f.answer}</p>{!f.decided && <p className="mt-3 inline-block border border-line px-3 py-1 text-[14px] font-medium">{t("open")}</p>}</div></Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root></div>
          {limit && <Link href="/faq" className="link mt-6 inline-flex min-h-11 items-center gap-2">{t("all")}<ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link>}
        </div>
      </div>
    </section>
  );
}

const FaqTrigger = ({ question }: { question: string }) => (
  <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-start font-serif text-[1.6rem] leading-[1.15] tracking-[-0.025em] transition-colors hover:text-teal">{question}<Plus className="size-5 shrink-0 stroke-[1.25] transition-transform duration-300 group-data-[state=open]:rotate-45" aria-hidden /></Accordion.Trigger>
);
