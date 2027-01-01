import { useLocale, useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { Challenge } from "@/components/home/challenge";
import { Model } from "@/components/home/model";
import { Invitation } from "@/components/home/sections";
import { PageIntro } from "@/components/blocks";
import { EnglishOnly } from "@/components/founder-faq";
import { getContent } from "@/content";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/routing";

export const generateMetadata = pageMetadata("vision", "/vision");

export default async function Page(props: PageProps) { await pageLocale(props); return <Vision />; }

function Vision() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { content, lang } = getContent(locale);
  return (
    <>
      <PageIntro title={t("vision.title")} text={t("vision.text")} />
      <section className="emerald"><div className="wrap grid gap-10 py-20 lg:grid-cols-[4fr_8fr] lg:gap-20 lg:py-32"><h2 className="h2">{t("vision.principlesTitle")}</h2>
        <ul>{(["collaboration", "connection", "borders", "respect", "languages", "judgement"] as const).map((k) => <li key={k} className="grid gap-x-10 gap-y-1 border-t border-line py-5 sm:grid-cols-[1fr_1.1fr]"><strong className="font-serif text-[1.6rem] leading-tight font-normal tracking-[-0.025em]">{t(`vision.principles.${k}.name`)}</strong><span>{t(`vision.principles.${k}.text`)}</span></li>)}</ul></div></section>
      <div className="day pt-20 lg:pt-36"><Challenge /></div><Model />
      <section className="night"><div className="wrap py-20 lg:py-36">
        <div className="max-w-3xl"><h2 className="h2">{t("vision.dayTitle")}</h2><p className="lead mt-5">{t("vision.dayText")}</p></div>
        <div className="mt-10"><EnglishOnly show={lang !== locale} /></div>
        <ol>{content.scenarios.map((s, i) => (
          <li key={s.title} className={`grid gap-4 border-t border-line py-10 lg:grid-cols-12 ${i === content.scenarios.length - 1 ? "border-b" : ""}`}>
            <p lang={lang} dir="auto" className={`text-teal lg:col-span-2 ${i % 2 ? "lg:col-start-3" : ""} font-medium`}>{s.who}</p>
            <div className={`lg:col-span-7 ${i % 2 ? "lg:col-start-5" : "lg:col-start-3"}`}><h3 lang={lang} dir="auto" className="font-serif text-[clamp(1.6rem,1.2rem+1.4vw,2.3rem)] leading-tight">{s.title}</h3><p lang={lang} dir="auto" className="mt-3 max-w-xl">{s.text}</p><Link href={`/app#${s.screen}`} className="link mt-3 inline-flex min-h-11 items-center">{t("common.seeInApp")}<span className="sr-only">: {s.title}</span></Link></div>
          </li>))}</ol>
      </div></section>
      <Invitation />
    </>
  );
}
