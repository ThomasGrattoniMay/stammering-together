"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, ExternalLink, MapPin, Search } from "lucide-react";
import { organisations, organisationById, organisationCountries, organisationLanguages } from "@/data/organisations";
import { regions } from "@/data/countries";
import type { AgeGroup, Mode, OrganisationType, PartnerStatus, RegionId, SupportType } from "@/data/types";
import { localeInfo, type Locale } from "@/i18n/locales";
import { filterOrganisations, type OrganisationFilter } from "@/lib/filters";
import { useNames, useNearViewport } from "@/lib/hooks";
import { Link } from "@/i18n/routing";
import { OrganisationMark } from "./organisation-mark";
import { Select } from "./select";
import { GoogleEmbed } from "@/map/google-embed";
import { siteConfig } from "@/config/site";

const WorldMap = dynamic(() => import("@/map/world-map").then((m) => m.WorldMap), { ssr: false, loading: () => <div className="h-full bg-sage" /> });

const statuses: PartnerStatus[] = ["confirmed", "listed", "illustrative"];
const swatch: Record<PartnerStatus, string> = { confirmed: "size-3.5 rounded bg-ink", listed: "size-3 rounded-full bg-teal", illustrative: "size-3 rotate-45 rounded-[2px] bg-clay" };
const supportTypes: SupportType[] = ["peer", "family", "education", "employment", "therapy", "guidance"];

export function NetworkExplorer({ detailed = false }: { detailed?: boolean }) {
  const t = useTranslations("map");
  const a = useTranslations("app");
  const d = useTranslations("directory");
  const locale = useLocale() as Locale;
  const names = useNames(localeInfo[locale].tag);
  const [filter, setFilter] = useState<OrganisationFilter>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"map" | "list">("map");
  /* With a Google key the full map, pins included, is Google's. Without one, Google's frame and OpenStreetMap, which carries every pin, sit side by side. */
  const keyed = Boolean(siteConfig.maps.googleApiKey);
  const [google, setGoogle] = useState(!keyed);
  const [ref, near] = useNearViewport<HTMLDivElement>("600px");
  const patch = (p: OrganisationFilter) => { setFilter((f) => ({ ...f, ...p })); setSelected(null); };
  const list = useMemo(() => filterOrganisations(organisations, filter, names.country), [filter, names]);
  const current = selected ? organisationById.get(selected) : null;
  const any = { value: "", label: a("common.any") };
  const countryName = (code?: string | null) => (code ? names.country(code) : null);
  const active = Object.values(filter).some(Boolean);

  const views: [string, boolean, () => void][] = [
    ...(keyed ? [] : [["Google Maps", view === "map" && google, () => { setView("map"); setGoogle(true); }] as [string, boolean, () => void]]),
    [keyed ? a("discover.map") : "OpenStreetMap", view === "map" && !google, () => { setView("map"); setGoogle(false); }],
    [a("discover.list"), view === "list", () => setView("list")],
  ];
  return (
    <div ref={ref}>
      {detailed && (
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Select label={a("common.language")} value={filter.language ?? ""} onChange={(v) => patch({ language: v })} options={[any, ...organisationLanguages.map((l) => ({ value: l, label: names.language(l) }))]} />
          <Select label={a("discover.age")} value={filter.age ?? ""} onChange={(v) => patch({ age: v as AgeGroup })} options={[any, ...(["children", "teens", "adults"] as const).map((x) => ({ value: x, label: a(`age.${x}`) }))]} />
          <Select label={t("meeting")} value={filter.mode ?? ""} onChange={(v) => patch({ mode: v as Mode })} options={[any, ...(["online", "in-person"] as const).map((x) => ({ value: x, label: a(`common.${x}`) }))]} />
          <Select label={t("type")} value={filter.type ?? ""} onChange={(v) => patch({ type: v as OrganisationType })} options={[any, ...(["charity", "self-help", "clinical", "umbrella", "online"] as const).map((x) => ({ value: x, label: a(`orgType.${x}`) }))]} />
        </div>
      )}
      <div className="mb-3 flex rounded-[3px] border border-line p-1 lg:hidden" role="group" aria-label={t("view")}>
        {views.map(([label, on, choose]) => <button key={label} type="button" aria-pressed={on} onClick={choose} className={`min-h-11 flex-auto rounded-[2px] px-2 text-[14px] font-semibold ${on ? "bg-solid text-on-solid" : ""}`}>{label}</button>)}
      </div>
      <div className="grid overflow-hidden rounded-[3px] border border-line bg-paper lg:h-[700px] lg:grid-cols-[370px_minmax(0,1fr)]">
        <div className="flex min-h-0 flex-col border-line max-lg:border-b lg:border-e">
          <div className="space-y-3 border-b border-line p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3.5 top-3.5 size-[18px] text-muted" aria-hidden />
              <input type="search" value={filter.query ?? ""} onChange={(e) => patch({ query: e.target.value })} aria-label={t("search")} placeholder={t("search")} className="field h-12 w-full ps-10 pe-3 text-[15px]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Select small label={a("discover.region")} value={filter.region ?? ""} onChange={(v) => patch({ region: v as RegionId, country: "" })} options={[any, ...regions.map((r) => ({ value: r, label: a(`region.${r}`) }))]} />
              <Select small label={a("discover.support")} value={filter.support ?? ""} onChange={(v) => patch({ support: v as SupportType })} options={[any, ...supportTypes.map((s) => ({ value: s, label: a(`supportType.${s}`) }))]} />
              {detailed && <Select small label={t("country")} value={filter.country ?? ""} onChange={(v) => patch({ country: v })} options={[any, ...organisationCountries.map((c) => ({ value: c.code, label: names.country(c.code) })).sort((x, y) => x.label.localeCompare(y.label, locale))]} />}
              {detailed && <Select small label={t("status")} value={filter.status ?? ""} onChange={(v) => patch({ status: v as PartnerStatus })} options={[any, ...statuses.map((s) => ({ value: s, label: a(`status.${s}`) }))]} />}
            </div>
            <p className="flex min-h-6 items-center justify-between text-[14px] text-muted" aria-live="polite"><span>{t("count", { count: list.length })}{filter.country && <> · <strong className="font-semibold text-ink">{names.country(filter.country)}</strong></>}</span>{active && <button type="button" onClick={() => { setFilter({}); setSelected(null); }} className="link -my-2 py-2 text-[14px]">{a("common.clear")}</button>}</p>
          </div>
          <div className={`min-h-0 flex-1 overflow-y-auto ${view === "map" && !current && !google ? "max-lg:hidden" : "max-lg:max-h-[30rem]"}`} tabIndex={0} role="region" aria-label={t("results")}>
            {current ? (
              <article className="p-5">
                <button type="button" onClick={() => setSelected(null)} className="-ms-1 inline-flex min-h-10 items-center gap-1.5 text-[14px] font-medium text-teal"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />{t("back")}</button>
                <div className="mt-3 flex items-start gap-3"><OrganisationMark organisation={current} size={48} /><div><h3 className="text-[1.15rem] leading-tight font-semibold tracking-tight"><bdi>{current.name}</bdi></h3><p className="mt-1 flex items-center gap-2 text-[14px] text-muted"><span aria-hidden className={swatch[current.status]} />{a(`status.${current.status}`)}</p></div></div>
                <p lang="en" dir="auto" className="mt-4 text-[15.5px] leading-relaxed">{current.summary}</p>
                <dl className="mt-4 divide-y divide-line border-y border-line text-[14.5px] [&>div]:grid [&>div]:grid-cols-[7rem_1fr] [&>div]:gap-3 [&>div]:py-2.5 [&_dt]:text-muted">
                  <div><dt>{t("where")}</dt><dd>{[current.city, current.country ? names.country(current.country) : a("org.international")].filter(Boolean).join(", ")}</dd></div>
                  {current.languages.length > 0 && <div><dt>{a("org.languages")}</dt><dd>{current.languages.map(names.language).join(", ")}</dd></div>}
                  <div><dt>{a("discover.support")}</dt><dd>{current.support.map((s) => a(`supportType.${s}`)).join(", ")}</dd></div>
                </dl>
                <p className="mt-4 text-[13.5px] leading-relaxed text-muted">{a(current.status === "illustrative" ? "org.sampleNote" : "org.listedNote")}</p>
                <div className="mt-4 flex flex-col items-start gap-1 text-[15px]">
                  {current.status !== "illustrative" && !current.unnamed && <Link className="link inline-flex min-h-10 items-center gap-1.5 font-semibold" href={`/network/${current.id}`}>{d("profile")}<ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden /></Link>}
                  {current.website && <a className="link inline-flex min-h-10 items-center gap-1.5" href={current.website} target="_blank" rel="noreferrer">{a("org.website")}<ExternalLink className="size-3.5" aria-hidden /></a>}
                  {current.source && <a className="link inline-flex min-h-10 items-center gap-1.5" href={current.source.url} target="_blank" rel="noreferrer">{a("org.source")}<ExternalLink className="size-3.5" aria-hidden /></a>}
                  {current.status !== "illustrative" && current.city && <a className="link inline-flex min-h-10 items-center gap-1.5" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(current.pin ?? `${current.name}, ${current.city}`)}`} target="_blank" rel="noreferrer">{t("google")}<MapPin className="size-3.5" aria-hidden /></a>}
                </div>
              </article>
            ) : (
              <ul className="divide-y divide-line">
                {list.map((o) => (
                  <li key={o.id}><button type="button" onClick={() => setSelected(o.id)} className="flex w-full items-start gap-3 px-5 py-3.5 text-start hover:bg-sage/60">
                    <span aria-hidden className={`mt-1.5 shrink-0 ${swatch[o.status]}`} /><span><bdi className="block text-[15.5px] leading-snug font-semibold">{o.name}</bdi><span className="text-[14px] text-muted">{[o.city, o.country ? names.country(o.country) : a("org.international")].filter(Boolean).join(", ")} · {a(`status.${o.status}`)}</span></span>
                  </button></li>
                ))}
                {list.length === 0 && <li className="p-6 text-muted">{a("common.none")}</li>}
              </ul>
            )}
          </div>
        </div>
        <div className={`relative min-h-[440px] max-lg:h-[62vh] ${view === "list" ? "max-lg:hidden" : ""} max-lg:order-first`}>
          {near && google && <GoogleEmbed organisation={current} country={countryName(current?.country ?? filter.country)} language={localeInfo[locale].tag} title={`Google Maps: ${current?.name ?? a("map.label")}`} className="absolute inset-0 size-full" />}
          {!keyed && (
            <div className="light absolute start-1/2 top-3 z-10 hidden lg:flex -translate-x-1/2 rounded-[3px] bg-white p-1 text-ink shadow-[0_6px_20px_rgb(0_0_0/0.25)] rtl:translate-x-1/2" role="group" aria-label={a("discover.map")}>
              {[true, false].map((g) => <button key={String(g)} type="button" aria-pressed={google === g} onClick={() => setGoogle(g)} className={`min-h-10 rounded-[2px] px-4 text-[14px] font-semibold whitespace-nowrap ${google === g ? "bg-solid text-on-solid" : "hover:bg-sage"}`}>{g ? "Google Maps" : "OpenStreetMap"}</button>)}
            </div>
          )}
          {google && !current && !filter.country && <p className="light pointer-events-none absolute inset-x-4 bottom-10 z-10 mx-auto w-fit max-w-[80%] rounded-[3px] bg-white px-4 py-2.5 text-center text-[14px] font-medium text-ink shadow-[0_6px_20px_rgb(0_0_0/0.25)]">{t("pick")}</p>}
          {near && !google && <WorldMap organisations={list} selectedId={selected} selectedCountry={current?.country ?? (filter.country || null)} language={localeInfo[locale].tag} className="h-full"
            onSelect={setSelected} onSelectCountry={(c) => { setFilter((f) => ({ ...f, country: f.country === c ? "" : c, region: "" })); setSelected(null); setView("map"); }}
            labels={{ zoomIn: a("map.zoomIn"), zoomOut: a("map.zoomOut"), world: a("map.world"), map: a("map.label"), failed: a("map.failed"), cluster: (n) => a("map.cluster", { count: n }) }} />}
        </div>
      </div>
      <ul className="mt-5 grid gap-x-10 gap-y-3 text-[14.5px] md:grid-cols-3">
        {statuses.map((s) => <li key={s} className="flex items-start gap-3"><span aria-hidden className={`mt-1.5 shrink-0 ${swatch[s]}`} /><span><strong className="font-semibold">{a(`status.${s}`)}</strong><span className="block text-muted">{t(`legend.${s}`)}</span></span></li>)}
      </ul>
    </div>
  );
}
