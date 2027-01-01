"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ExternalLink, Mail, Phone, Search } from "lucide-react";
import { Link } from "@/i18n/routing";
import { directory } from "@/data/organisations";
import type { Organisation } from "@/data/types";
import { localeInfo, type Locale } from "@/i18n/locales";
import { matches } from "@/lib/filters";
import { useNames } from "@/lib/hooks";
import { OrganisationMark } from "./organisation-mark";
import { Select } from "./select";

const english = new Intl.DisplayNames(["en"], { type: "region" });
const WORLD = "WORLD";

/* The chosen country lives in the address (…/network/#DE), so a list for one country can be shared and the back link returns to it. */
const listen = (f: () => void) => { addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); };
const choose = (code: string) => { history.replaceState(history.state, "", code ? `#${code}` : location.pathname + location.search); dispatchEvent(new Event("hashchange")); };

export function CountryDirectory() {
  const t = useTranslations("directory");
  const a = useTranslations("app");
  const m = useTranslations("map");
  const locale = useLocale() as Locale;
  const names = useNames(localeInfo[locale].tag);
  const [query, setQuery] = useState("");
  const [whole, setWhole] = useState(false);
  const hash = useSyncExternalStore(listen, () => location.hash.slice(1), () => "");

  const groups = useMemo(() => {
    const by = new Map<string, Organisation[]>();
    for (const o of directory) { const k = o.country ?? WORLD; by.set(k, [...(by.get(k) ?? []), o]); }
    return [...by].map(([code, list]) => ({ code, list, name: code === WORLD ? a("org.international") : names.country(code) }))
      .sort((x, y) => Number(x.code === WORLD) - Number(y.code === WORLD) || x.name.localeCompare(y.name, locale));
  }, [names, a, locale]);
  const picked = groups.some((g) => g.code === hash) ? hash : "";
  const found = query
    ? groups.flatMap((g) => {
        if (matches(query, g.name, g.code === WORLD ? "" : english.of(g.code))) return [g];
        const list = g.list.filter((o) => matches(query, o.name, o.city));
        return list.length ? [{ ...g, list }] : [];
      })
    : picked ? groups.filter((g) => g.code === picked) : groups;
  /* The full list is long. A few countries show how it works, and the button opens the rest. */
  const short = !query && !picked && !whole;
  const shown = short ? found.slice(0, 5) : found;
  const pick = (code: string) => { setQuery(""); choose(code); };
  const total = found.reduce((n, g) => n + g.list.length, 0);
  const all = { code: "", name: t("all"), list: directory };

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-4 size-[18px] text-muted" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t("search")} placeholder={t("search")} className="field h-[50px] w-full ps-10 pe-3 text-[15.5px]" />
        </div>
        <div className="mt-4 lg:hidden"><Select label={m("country")} value={query ? "" : picked} onChange={pick} options={[all, ...groups].map((g) => ({ value: g.code, label: `${g.name} (${g.list.length})` }))} /></div>
        <ul className="mt-4 hidden max-h-[calc(100svh-15rem)] overflow-y-auto border-y border-line lg:block" tabIndex={0} aria-label={m("country")}>
          {[all, ...groups].map((g) => {
            const on = !query && picked === g.code;
            return <li key={g.code} className="border-b border-line last:border-0"><button type="button" aria-pressed={on} onClick={() => pick(g.code)} className={`flex min-h-11 w-full items-center justify-between gap-3 px-3 text-start text-[15.5px] ${on ? "bg-solid font-semibold text-on-solid" : "hover:bg-sage/60"}`}><span>{g.name}</span><span className={`text-[14px] tabular-nums ${on ? "" : "text-muted"}`}>{g.list.length}</span></button></li>;
          })}
        </ul>
      </div>
      <div>
        <p className="text-[15px] text-muted" aria-live="polite">{m("count", { count: total })}</p>
        {shown.map((g) => (
          <section key={g.code} className="mt-8 first-of-type:mt-4" aria-label={g.name}>
            <h3 className="border-b border-ink pb-3 font-serif text-[1.75rem] leading-tight tracking-[-0.02em]">{g.name}</h3>
            <ul>{g.list.map((o) => <Entry key={o.id} organisation={o} />)}</ul>
          </section>
        ))}
        {short && <button type="button" onClick={() => setWhole(true)} className="btn btn-line mt-10">{t("all")} ({groups.length})</button>}
        {!shown.length && <p className="mt-6 border-t border-line pt-6">{t("none")}</p>}
      </div>
    </div>
  );
}

function Entry({ organisation: o }: { organisation: Organisation }) {
  const t = useTranslations("directory");
  const a = useTranslations("app");
  const c = o.contact;
  const phone = c?.phone ?? c?.helpline;
  return (
    <li className="grid gap-x-5 gap-y-3 border-b border-line py-6 sm:grid-cols-[56px_minmax(0,1fr)]">
      <OrganisationMark organisation={o} size={56} />
      <div className="min-w-0">
        <h4 className="text-[1.12rem] leading-snug font-semibold"><bdi>{o.name}</bdi></h4>
        {o.city && <p className="text-[14.5px] text-muted">{o.city}</p>}
        <p lang="en" dir="auto" className="mt-2 max-w-2xl text-[15.5px] leading-relaxed">{o.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-6 text-[15px]">
          {!o.unnamed && <Link href={`/network/${o.id}`} className="link inline-flex min-h-11 items-center gap-1.5 font-semibold">{t("profile")}<span className="sr-only">: {o.name}</span><ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></Link>}
          {c?.email && <a href={`mailto:${c.email}`} className="inline-flex min-h-11 min-w-0 items-center gap-2 hover:underline"><Mail className="size-4 shrink-0 text-muted" aria-hidden /><bdi className="break-all">{c.email}</bdi></a>}
          {phone && <a href={`tel:${phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center gap-2 hover:underline"><Phone className="size-4 shrink-0 text-muted" aria-hidden /><bdi dir="ltr">{phone}</bdi></a>}
          {o.website && <a href={o.website} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:underline">{a("org.website")}<span className="sr-only">: {o.name}</span><ExternalLink className="size-3.5 text-muted" aria-hidden /></a>}
          {o.unnamed && o.source && <a href={o.source.url} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center gap-1.5">{a("org.source")}<span className="sr-only">: {o.name}</span><ExternalLink className="size-3.5" aria-hidden /></a>}
        </div>
      </div>
    </li>
  );
}
