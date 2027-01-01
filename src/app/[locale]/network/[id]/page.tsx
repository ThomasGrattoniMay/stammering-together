import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/routing";
import { localeInfo, type Locale } from "@/i18n/locales";
import { directory, organisationById, profiles } from "@/data/organisations";
import type { Organisation } from "@/data/types";
import { pageLocale, pageMetadata } from "@/lib/page";
import { OrganisationMark } from "@/components/organisation-mark";
import { GoogleEmbed } from "@/map/google-embed";

type Props = { params: Promise<{ locale: string; id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => profiles.map((o) => ({ id: o.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale } = await params;
  const o = organisationById.get(id)!;
  const t = await getTranslations({ locale: locale as Locale });
  const base = await pageMetadata("network", `/network/${id}`)({ params });
  const title = `${o.name} | StamConnect`, description = `${o.summary} ${t("app.org.listedNote")}`;
  return { ...base, title, description, openGraph: { ...base.openGraph, title, description }, twitter: { ...base.twitter, title, description } };
}

export default async function Page(props: Props) {
  await pageLocale(props);
  const o = organisationById.get((await props.params).id);
  return o ? <Profile organisation={o} /> : notFound();
}

function Profile({ organisation: o }: { organisation: Organisation }) {
  const t = useTranslations("directory");
  const a = useTranslations("app");
  const m = useTranslations("map");
  const n = useTranslations("networkPage");
  const tag = localeInfo[useLocale() as Locale].tag;
  const country = o.country ? new Intl.DisplayNames([tag], { type: "region" }).of(o.country)! : a("org.international");
  const language = new Intl.DisplayNames([tag], { type: "language" });
  const place = [o.city, country].filter(Boolean).join(", ");
  const c = o.contact ?? {};
  const code = o.country ?? "WORLD";
  const others = directory.filter((x) => x.country === o.country && x.id !== o.id && !x.unnamed);
  const tel = (p: string) => <a className="link" href={`tel:${p.replace(/\s/g, "")}`}><bdi dir="ltr">{p}</bdi></a>;
  const facts: [string, string][] = [
    [m("type"), a(`orgType.${o.type}`)],
    [a("discover.support"), o.support.map((s) => a(`supportType.${s}`)).join(", ")],
    [a("discover.age"), o.ages.map((x) => a(`age.${x}`)).join(", ")],
    [m("meeting"), o.modes.map((x) => a(`common.${x}`)).join(", ")],
    [a("org.languages"), o.languages.map((l) => language.of(l)).join(", ")],
  ];
  return (
    <>
      <div className="wrap pt-10 pb-20 lg:pt-16 lg:pb-28">
        <Link href={`/network#${code}`} className="inline-flex min-h-11 items-center gap-2 text-[15px] text-muted hover:text-ink"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{m("back")}</Link>
        <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[120px_minmax(0,1fr)] lg:gap-14">
          <OrganisationMark organisation={o} size={112} />
          <div>
            <h1 className="h1 rise !max-w-[18ch] text-balance max-sm:!text-[2.35rem] break-words"><bdi>{o.name}</bdi></h1>
            <p className="mt-5 text-[1.05rem] text-muted">{place}</p>
            <p lang="en" dir="auto" className="lead mt-8 max-w-2xl">{o.summary}</p>
            {o.website && <a href={o.website} target="_blank" rel="noreferrer" className="btn btn-gold mt-9">{a("org.website")}<ExternalLink className="size-4" aria-hidden /></a>}
          </div>
        </div>
      </div>
      <section className="day"><div className="wrap grid gap-14 py-16 lg:grid-cols-2 lg:gap-24 lg:py-24">
        <div>
          <h2 className="h2">{t("contact")}</h2>
          {Object.keys(c).length ? (
            <dl className="mt-8 border-t border-line text-[1.05rem] [&>div]:grid [&>div]:gap-x-6 [&>div]:gap-y-1 [&>div]:border-b [&>div]:border-line [&>div]:py-4 sm:[&>div]:grid-cols-[8.5rem_minmax(0,1fr)] [&_dt]:text-[15px] [&_dt]:text-muted">
              {c.email && <div><dt>{t("email")}</dt><dd className="min-w-0 break-words"><a className="link" href={`mailto:${c.email}`}><bdi>{c.email}</bdi></a></dd></div>}
              {c.phone && <div><dt>{t("phone")}</dt><dd>{tel(c.phone)}</dd></div>}
              {c.helpline && <div><dt>{t("helpline")}</dt><dd>{tel(c.helpline)}</dd></div>}
              {c.address && <div><dt>{t("address")}</dt><dd><bdi>{c.address}</bdi></dd></div>}
              {c.form && <div><dt>{t("form")}</dt><dd><a className="link" href={c.form} target="_blank" rel="noreferrer">{t("openForm")}</a></dd></div>}
            </dl>
          ) : <p className="mt-6 border-t border-line pt-6">{t("noContact")}</p>}
          <p className="mt-6 text-[15px] leading-relaxed text-muted">{t("checked")} {o.source && <>{a("org.source")}: <a className="link" href={o.source.url} target="_blank" rel="noreferrer"><bdi>{o.source.label}</bdi></a></>}</p>
        </div>
        <div>
          <h2 className="h2">{t("about")}</h2>
          <dl className="mt-8 border-t border-line text-[1.05rem] [&>div]:grid [&>div]:gap-x-6 [&>div]:gap-y-1 [&>div]:border-b [&>div]:border-line [&>div]:py-4 sm:[&>div]:grid-cols-[11rem_minmax(0,1fr)] [&_dt]:text-[15px] [&_dt]:text-muted">
            {facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        {o.city && <GoogleEmbed organisation={o} country={o.country ? country : null} language={tag} title={`Google Maps: ${o.name}`} className="h-[380px] w-full lg:col-span-2 lg:h-[460px]" />}
      </div></section>
      <section className="wrap py-16 lg:py-24">
        {others.length > 0 && <>
          <h2 className="h2">{t("more", { place: country })}</h2>
          <ul className="mt-8 mb-14 border-t border-line">{others.map((x) => <li key={x.id} className="border-b border-line"><Link href={`/network/${x.id}`} className="flex min-h-16 items-center justify-between gap-6 py-3 text-[1.1rem] font-medium hover:text-accent-ink"><bdi>{x.name}</bdi><ArrowRight className="size-5 shrink-0 rtl:-scale-x-100" aria-hidden /></Link></li>)}</ul>
        </>}
        <p className="max-w-3xl text-[15.5px] leading-relaxed text-muted">{a("org.listedNote")} {n("correct")} <Link href="/contact" className="link">{t("correctLink")}</Link></p>
      </section>
    </>
  );
}
