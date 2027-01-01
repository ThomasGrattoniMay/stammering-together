"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, ExternalLink, List, Mail, Map as MapIcon, Phone, Share2, X } from "lucide-react";
import { organisations } from "@/data/organisations";
import { regions } from "@/data/countries";
import type { CollectionId, CommunityEvent, EventCategory, RegionId, ResourceTopic, SupportType } from "@/data/types";
import { filterEvents, filterOrganisations, filterResources } from "@/lib/filters";
import { downloadText, eventStart, eventToIcs } from "@/lib/dates";
import { useToday } from "@/lib/hooks";
import { DASHBOARD_ORG, useDemo, useOrganisation, type DiscoverView } from "./store";
import { Chip, cx, Divider, Empty, EventRow, Monogram, Note, OrganisationRow, PrimaryButton, ResourceRow, Rows, SaveButton, Section, Segments, SelectField, TopBar, useLocalNames, useTag } from "./ui";

const PhoneMap = dynamic(() => import("@/map/phone-map").then((m) => m.PhoneMap), { ssr: false, loading: () => <div className="h-80 bg-sage" /> });

const supportTypes: SupportType[] = ["peer", "family", "education", "employment", "therapy", "guidance"];

export function DiscoverScreen({ view = "organisations" }: { view?: DiscoverView }) {
  const t = useTranslations("discover");
  const replace = useDemo((s) => s.replace);
  return (
    <>
      <TopBar title={t("title")} large />
      <Segments label={t("title")} value={view} onChange={(v) => replace({ screen: "discover", view: v })}
        options={(["organisations", "events", "library"] as const).map((v) => ({ value: v, label: t(v) }))} />
      {view === "organisations" ? <Organisations /> : view === "events" ? <Events /> : <Library />}
    </>
  );
}

function Organisations() {
  const t = useTranslations();
  const names = useLocalNames();
  const [mode, setMode] = useState<"list" | "map">("list");
  const [region, setRegion] = useState<RegionId | "">("");
  const [support, setSupport] = useState<SupportType | "">("");
  const [query, setQuery] = useState("");
  const list = useMemo(() => filterOrganisations(organisations, { region, support, query }, names.country), [region, support, query, names]);
  return (
    <>
      <div className="flex gap-2 px-5 pt-3">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t("common.search")} placeholder={t("common.search")} className="field h-10 min-w-0 flex-1 px-3 text-[14px]" />
        <button type="button" onClick={() => setMode(mode === "list" ? "map" : "list")} className="flex h-10 items-center gap-1.5 rounded-lg bg-ink px-3 text-[13px] font-medium text-white">
          {mode === "list" ? <MapIcon className="size-4" aria-hidden /> : <List className="size-4" aria-hidden />}{t(mode === "list" ? "discover.map" : "discover.list")}
        </button>
      </div>
      <div className="flex gap-2 px-5 pt-2 pb-2">
        <SelectField compact label={t("discover.region")} value={region} onChange={(v) => setRegion(v as RegionId | "")} options={[{ value: "", label: t("discover.region") }, ...regions.map((r) => ({ value: r, label: t(`region.${r}`) }))]} />
        <SelectField compact label={t("discover.support")} value={support} onChange={(v) => setSupport(v as SupportType | "")} options={[{ value: "", label: t("discover.support") }, ...supportTypes.map((s) => ({ value: s, label: t(`supportType.${s}`) }))]} />
      </div>
      {mode === "map" ? <PhoneMap organisations={list} /> : list.length ? <Rows>{list.slice(0, 24).map((o) => <OrganisationRow key={o.id} organisation={o} />)}</Rows> : <Empty>{t("common.none")}</Empty>}
      <Note>{t("discover.absent")}</Note>
    </>
  );
}

const eventViews = ["upcoming", "calendar", "followed", "international"] as const;

function Events() {
  const t = useTranslations();
  const names = useLocalNames();
  const events = useDemo((s) => s.events);
  const followed = useDemo((s) => s.followed);
  const [view, setView] = useState<(typeof eventViews)[number]>("upcoming");
  const [category, setCategory] = useState<EventCategory | "">("");
  const [mode, setMode] = useState<"" | "online" | "in-person">("");
  const [language, setLanguage] = useState("");
  const filter = { category, mode, language, followed: view === "followed" ? followed : null, international: view === "international" };
  const list = filterEvents(events, filter);
  const unique = <T,>(xs: T[]) => [...new Set(xs)];
  return (
    <>
      <div className="scroll-row flex gap-2 px-5 pt-3">{eventViews.map((v) => <Chip key={v} active={view === v} onClick={() => setView(v)}>{t(`events.${v}`)}</Chip>)}</div>
      <div className="flex gap-2 px-5 py-2">
        <SelectField compact label={t("library.topic")} value={category} onChange={(v) => setCategory(v as EventCategory | "")} options={[{ value: "", label: t("common.all") }, ...unique(events.map((e) => e.category)).map((c) => ({ value: c, label: t(`category.${c}`) }))]} />
        <SelectField compact label={t("events.where")} value={mode} onChange={(v) => setMode(v as typeof mode)} options={[{ value: "", label: t("events.where") }, { value: "online", label: t("common.online") }, { value: "in-person", label: t("common.in-person") }]} />
        <SelectField compact label={t("common.language")} value={language} onChange={setLanguage} options={[{ value: "", label: t("common.language") }, ...unique(events.map((e) => e.language)).map((l) => ({ value: l, label: names.language(l) }))]} />
      </div>
      {view === "calendar" ? <PhoneCalendar events={list} /> : list.length ? <Rows>{list.map((e) => <EventRow key={e.id} event={e} />)}</Rows> : <Empty>{t(view === "followed" ? "events.noFollowed" : "common.none")}</Empty>}
    </>
  );
}

export function MonthGrid({ month, selected, onSelect, hasEvent, tag }: { month: Date; selected: Date; onSelect: (d: Date) => void; hasEvent: (d: Date) => number; tag: string }) {
  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) });
  const weekday = new Intl.DateTimeFormat(tag, { weekday: "narrow" });
  const full = new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="grid grid-cols-7 text-center">
      {days.slice(0, 7).map((d) => <span key={d.getTime()} aria-hidden className="pb-1 text-[11px] text-muted">{weekday.format(d)}</span>)}
      {days.map((d) => {
        const n = hasEvent(d);
        const active = isSameDay(d, selected);
        return (
          <button key={d.getTime()} type="button" aria-pressed={active} aria-label={`${full.format(d)}${n ? ` (${n})` : ""}`} onClick={() => onSelect(d)}
            className={cx("relative mx-auto grid size-10 place-items-center rounded-full text-[13px]", active ? "bg-ink font-semibold text-white" : n ? "bg-straw font-semibold text-ink hover:bg-straw-deep" : "hover:bg-sage", !isSameMonth(d, month) && !active && !n && "text-muted/70")}>
            {d.getDate()}
          </button>
        );
      })}
    </div>
  );
}

function PhoneCalendar({ events }: { events: CommunityEvent[] }) {
  const t = useTranslations("events");
  const tag = useTag();
  const monthName = (d: Date) => new Intl.DateTimeFormat(tag, { month: "long", year: "numeric" }).format(d);
  const today = useToday();
  const [picked, setPicked] = useState<Date | null>(null);
  const [offset, setOffset] = useState(0);
  if (!today) return null;
  const on = (d: Date) => events.filter((e) => isSameDay(eventStart(e, today), d));
  const first = events[0] ? eventStart(events[0], today) : today;
  const selected = picked ?? first;
  const month = addMonths(startOfMonth(today), offset);
  return (
    <div className="px-3">
      <div className="flex items-center justify-between py-1">
        <button type="button" aria-label={monthName(addMonths(month, -1))} onClick={() => setOffset(offset - 1)} className="grid size-10 place-items-center rounded-full hover:bg-sage"><ChevronLeft className="size-4 rtl:-scale-x-100" aria-hidden /></button>
        <p className="text-[14px] font-semibold" aria-live="polite">{monthName(month)}</p>
        <button type="button" aria-label={monthName(addMonths(month, 1))} onClick={() => setOffset(offset + 1)} className="grid size-10 place-items-center rounded-full hover:bg-sage"><ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden /></button>
      </div>
      <MonthGrid month={month} selected={selected} onSelect={setPicked} hasEvent={(d) => on(d).length} tag={tag} />
      <div className="-mx-3 mt-2 border-t border-line">{on(selected).length ? <Rows>{on(selected).map((e) => <EventRow key={e.id} event={e} />)}</Rows> : <Empty>{t("noDay")}</Empty>}</div>
    </div>
  );
}

const collections: CollectionId[] = ["new", "families", "university", "workplace", "community"];

function Library() {
  const t = useTranslations();
  const names = useLocalNames();
  const resources = useDemo((s) => s.resources);
  const [collection, setCollection] = useState<CollectionId | "">("");
  const [topic, setTopic] = useState<ResourceTopic | "">("");
  const [language, setLanguage] = useState("");
  const list = filterResources(resources, { collection, topic, language });
  return (
    <>
      <div className="scroll-row flex gap-2 px-5 pt-3">
        {collections.map((c) => <Chip key={c} active={collection === c} onClick={() => setCollection(collection === c ? "" : c)}>{t(`collection.${c}`)}</Chip>)}
      </div>
      <div className="flex gap-2 px-5 py-2">
        <SelectField compact label={t("library.topic")} value={topic} onChange={(v) => setTopic(v as ResourceTopic | "")} options={[{ value: "", label: t("library.topic") }, ...[...new Set(resources.map((r) => r.topic))].map((x) => ({ value: x, label: t(`topic.${x}`) }))]} />
        <SelectField compact label={t("common.language")} value={language} onChange={setLanguage} options={[{ value: "", label: t("common.language") }, ...[...new Set(resources.map((r) => r.language))].map((l) => ({ value: l, label: names.language(l) }))]} />
      </div>
      {list.length ? <Rows>{list.map((r) => <ResourceRow key={r.id} resource={r} />)}</Rows> : <Empty>{t("common.none")}</Empty>}
    </>
  );
}

export function OrganisationScreen({ id }: { id: string }) {
  const t = useTranslations();
  const names = useLocalNames();
  const o = useOrganisation(id);
  const events = useDemo((s) => s.events);
  const resources = useDemo((s) => s.resources);
  const followed = useDemo((s) => s.followed.includes(id));
  const { toggle, push } = useDemo.getState();
  if (!o) return <TopBar title="" />;
  const theirs = filterEvents(events, { organisationId: id });
  const articles = resources.filter((r) => r.source === o.name || (id === "stamma" && r.source.startsWith("STAMMA")) || (id === DASHBOARD_ORG && r.source === "Northern Stammering Network"));
  return (
    <>
      <TopBar actions={<SaveButton id={o.id} name={o.name} />} />
      <div className="px-5 pt-3">
        <Monogram name={o.name} size={60} />
        <h3 className="mt-3 text-[23px] leading-[1.15] font-semibold tracking-tight"><bdi>{o.name}</bdi></h3>
        <p className="mt-1 text-[13px] text-muted">{t(`orgType.${o.type}`)} · {[o.city, o.country ? names.country(o.country) : t("org.international")].filter(Boolean).join(", ")}</p>
        <p dir="auto" lang="en" className="mt-3 text-[14.5px] leading-relaxed">{o.summary}</p>
        <div className="mt-4 flex gap-2">
          <button type="button" aria-pressed={followed} onClick={() => toggle("followed", id)} className={cx("min-h-11 flex-1 rounded-xl text-[14px] font-semibold", followed ? "border border-ink/25 bg-white" : "bg-ink text-white hover:bg-teal")}>{t(followed ? "common.following" : "common.follow")}</button>
          {o.website && <a href={o.website} target="_blank" rel="noreferrer" className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-ink/25 bg-white text-[14px] font-semibold">{t("org.website")}<ExternalLink className="size-3.5" aria-hidden /></a>}
        </div>
        {(o.contact?.email || o.contact?.phone) && <div className="mt-3 text-[13.5px]">
          {o.contact.email && <a className="flex min-h-10 items-center gap-2.5 border-b border-line/70" href={`mailto:${o.contact.email}`}><Mail className="size-4 shrink-0 text-muted" aria-hidden /><bdi className="break-all">{o.contact.email}</bdi></a>}
          {o.contact.phone && <a className="flex min-h-10 items-center gap-2.5 border-b border-line/70" href={`tel:${o.contact.phone.replace(/\s/g, "")}`}><Phone className="size-4 shrink-0 text-muted" aria-hidden /><bdi dir="ltr">{o.contact.phone}</bdi></a>}
        </div>}
      </div>
      <Note>{t(o.status === "illustrative" ? "org.sampleNote" : "org.listedNote")}{o.source && <> {t("org.source")}: <a className="underline" href={o.source.url} target="_blank" rel="noreferrer"><bdi>{o.source.label}</bdi></a></>}</Note>
      {o.mission && <Section title={t("org.about")}><p dir="auto" lang="en" className="px-5 font-serif text-[17px] leading-relaxed">{o.mission}</p></Section>}
      {(o.support.length > 0 && o.ages.length > 0) && (
        <Section title={t("org.offers")}>
          <dl className="mx-5 divide-y divide-line/70 text-[13.5px] [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-2.5 [&_dd]:text-end [&_dt]:shrink-0 [&_dt]:text-muted">
            <div><dt>{t("discover.support")}</dt><dd>{o.support.map((s) => t(`supportType.${s}`)).join(", ")}</dd></div>
            <div><dt>{t("discover.age")}</dt><dd>{o.ages.map((a) => t(`age.${a}`)).join(", ")}</dd></div>
            <div><dt>{t("events.where")}</dt><dd>{o.modes.map((m) => t(`common.${m}`)).join(", ")}</dd></div>
            <div><dt>{t("org.languages")}</dt><dd>{o.languages.map(names.language).join(", ")}</dd></div>
          </dl>
          {o.status === "illustrative" && <div className="px-5 pt-3">{o.acceptsEnquiries ? <PrimaryButton onClick={() => push({ screen: "support" })}>{t("org.enquire")}</PrimaryButton> : <p className="text-[13px] text-muted">{t("org.notAccepting")}</p>}</div>}
        </Section>
      )}
      {theirs.length > 0 && <Section title={t("org.events")}><Rows>{theirs.map((e) => <EventRow key={e.id} event={e} />)}</Rows></Section>}
      {articles.length > 0 && <Section title={t("org.resources")}><Rows>{articles.map((r) => <ResourceRow key={r.id} resource={r} />)}</Rows></Section>}
    </>
  );
}

export function EventScreen({ id }: { id: string }) {
  const t = useTranslations();
  const tag = useTag();
  const names = useLocalNames();
  const today = useToday();
  const events = useDemo((s) => s.events);
  const registered = useDemo((s) => s.registered.includes(id));
  const e = events.find((x) => x.id === id);
  const organiser = useOrganisation(e?.organisationId ?? "");
  const { toggle } = useDemo.getState();
  const [copied, setCopied] = useState(false);
  if (!e || !today) return <TopBar />;
  const start = eventStart(e, today);
  const format = (timeZone?: string) => new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone, timeZoneName: "short" }).format(start);
  const related = filterEvents(events, {}).filter((x) => x.id !== id && (x.category === e.category || x.language === e.language)).slice(0, 2);
  const share = async () => {
    try { await navigator.clipboard.writeText(`${e.title} (${t("common.sample")})`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard not permitted */ }
  };
  return (
    <>
      <TopBar actions={<SaveButton id={e.id} name={e.title} />} />
      <div className="px-5 pt-2">
        <p className="text-[13px] font-medium text-teal">{t(`category.${e.category}`)} · {t("common.sample")}</p>
        <h3 dir="auto" lang={e.language} className="mt-1 text-[24px] leading-[1.15] font-semibold tracking-tight">{e.title}</h3>
        <dl className="mt-4 space-y-3 border-y border-line py-4 text-[13.5px] [&_dt]:text-[12px] [&_dt]:text-muted">
          <div><dt>{t("events.when")}</dt><dd className="font-medium">{format(e.timeZone)}</dd></div>
          <div><dt>{t("events.yourTime")}</dt><dd className="font-medium">{format()}</dd></div>
          <div><dt>{t("events.where")}</dt><dd className="font-medium">{e.mode === "online" ? t("common.online") : <bdi>{e.place}, {names.country(e.country)}</bdi>}</dd></div>
          <div className="grid grid-cols-2 gap-3">
            <div><dt>{t("common.language")}</dt><dd className="font-medium">{names.language(e.language)}</dd></div>
            <div><dt>{t("events.cost")}</dt><dd className="font-medium">{e.cost ?? t("common.free")}</dd></div>
          </div>
          <div><dt>{t("events.who")}</dt><dd className="font-medium">{e.ages.map((a) => t(`age.${a}`)).join(", ")}</dd></div>
        </dl>
        <p dir="auto" lang="en" className="mt-4 text-[14.5px] leading-relaxed">{e.description}</p>
        {e.accessibility.length > 0 && <>
          <h4 className="mt-5 text-[13px] font-semibold">{t("events.access")}</h4>
          <ul dir="auto" lang="en" className="mt-1.5 space-y-1 text-[13.5px]">{e.accessibility.map((a) => <li key={a} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden />{a}</li>)}</ul>
        </>}
        <div className="mt-5 space-y-2">
          {e.registration === "drop-in" ? <p className="rounded-xl bg-sage px-4 py-3 text-[14px] font-medium">{t("events.dropIn")}</p>
            : <PrimaryButton tone={registered ? "quiet" : "ink"} onClick={() => toggle("registered", id)}>{t(registered ? "events.registered" : "events.register")}</PrimaryButton>}
          <div className="flex gap-2">
            <button type="button" onClick={() => downloadText(`${e.id}.ics`, eventToIcs(e, start, organiser?.name ?? ""), "text/calendar")} className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-2 text-[13px] font-medium"><CalendarPlus className="size-4" aria-hidden />{t("events.addCalendar")}</button>
            <button type="button" onClick={share} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-4 text-[13px] font-medium"><Share2 className="size-4" aria-hidden /><span aria-live="polite">{t(copied ? "common.copied" : "common.share")}</span></button>
          </div>
        </div>
      </div>
      {organiser && <Section title={t("events.organiser")}><OrganisationRow organisation={organiser} /></Section>}
      {related.length > 0 && <><Divider /><Section title={t("events.related")}><Rows>{related.map((x) => <EventRow key={x.id} event={x} />)}</Rows></Section></>}
    </>
  );
}

export function ResourceScreen({ id }: { id: string }) {
  const t = useTranslations();
  const names = useLocalNames();
  const tag = useTag();
  const locale = tag.slice(0, 2) as "en";
  const r = useDemo((s) => s.resources).find((x) => x.id === id);
  const [translated, setTranslated] = useState(false);
  if (!r) return <TopBar />;
  const translation = r.language !== locale ? r.translatedSummaries?.[locale] : undefined;
  return (
    <>
      <TopBar actions={<SaveButton id={r.id} name={r.title} />} />
      <article className="px-5 pt-2">
        <p className="text-[13px] font-medium text-teal">{t(`topic.${r.topic}`)}{r.illustrative && ` · ${t("common.sample")}`}</p>
        <h3 dir="auto" lang={r.language} className="mt-2 font-serif text-[28px] leading-[1.12]">{r.title}</h3>
        <p className="mt-2 text-[13px] text-muted"><bdi>{r.source}</bdi>{r.published && <> · <bdi>{r.published}</bdi></>} · {names.language(r.language)}</p>
        <p dir="auto" lang={translated ? locale : r.language} className="mt-5 text-[15px] leading-relaxed">{translated ? translation : r.summary}</p>
        {translation && <p className="mt-2 text-[12px] text-muted"><button type="button" className="min-h-8 font-medium text-teal underline" onClick={() => setTranslated(!translated)}>{t(translated ? "common.original" : "common.translate")}</button>{translated && <span className="block">{t("common.machine")}</span>}</p>}
        <div className="mt-6">
          {r.url ? (
            <><a href={r.url} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink text-[15px] font-semibold text-white hover:bg-teal">{t("library.original")}<ExternalLink className="size-4" aria-hidden /></a>
              <p className="mt-2 text-[12.5px] text-muted">{t("library.linkNote")}</p></>
          ) : <p className="rounded-xl bg-sage px-4 py-3 text-[13.5px]">{t("library.sampleNote")}</p>}
        </div>
      </article>
    </>
  );
}

export function SearchScreen() {
  const t = useTranslations();
  const names = useLocalNames();
  const [query, setQuery] = useState("");
  const { events, resources } = useDemo();
  const back = useDemo((s) => s.back);
  const q = query.trim();
  const orgs = q ? filterOrganisations(organisations, { query: q }, names.country).slice(0, 6) : [];
  const evs = q ? filterEvents(events, { query: q }).slice(0, 4) : [];
  const res = q ? filterResources(resources, { query: q }).slice(0, 4) : [];
  const none = q && !orgs.length && !evs.length && !res.length;
  return (
    <>
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-app px-4 py-2">
        <input autoFocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t("search.title")} placeholder={t("home.search")} className="field h-11 min-w-0 flex-1 px-3 text-[15px]" />
        <button type="button" onClick={back} aria-label={t("common.cancel")} className="grid size-10 place-items-center rounded-full hover:bg-sage"><X className="size-5" aria-hidden /></button>
      </div>
      {!q && <p className="px-5 pt-5 text-[14px] text-muted">{t("search.hint")}</p>}
      <div aria-live="polite">{none && <Empty>{t("common.none")}</Empty>}</div>
      {orgs.length > 0 && <Section title={t("search.organisations")}><Rows>{orgs.map((o) => <OrganisationRow key={o.id} organisation={o} />)}</Rows></Section>}
      {evs.length > 0 && <Section title={t("search.events")}><Rows>{evs.map((e) => <EventRow key={e.id} event={e} />)}</Rows></Section>}
      {res.length > 0 && <Section title={t("search.resources")}><Rows>{res.map((r) => <ResourceRow key={r.id} resource={r} />)}</Rows></Section>}
    </>
  );
}
