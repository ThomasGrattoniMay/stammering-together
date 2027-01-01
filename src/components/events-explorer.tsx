"use client";
import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { addMonths, isSameDay, startOfMonth } from "date-fns";
import { CalendarPlus, ChevronLeft, ChevronRight, X } from "lucide-react";
import { organisationById, organisations } from "@/data/organisations";
import type { AgeGroup, CollectionId, CommunityEvent, EventCategory, Mode, ResourceTopic } from "@/data/types";
import { localeInfo, type Locale } from "@/i18n/locales";
import { downloadText, eventStart, eventToIcs } from "@/lib/dates";
import { filterEvents, filterResources, type EventFilter } from "@/lib/filters";
import { useNames, useToday } from "@/lib/hooks";
import { MonthGrid } from "@/prototype/screens-discover";
import { useDemo } from "@/prototype/store";
import { Select } from "./select";

const unique = <T,>(xs: T[]) => [...new Set(xs)];
const views = ["upcoming", "calendar", "followed", "international"] as const;

export function EventsExplorer() {
  const t = useTranslations("eventsPage");
  const a = useTranslations("app");
  const locale = useLocale() as Locale;
  const tag = localeInfo[locale].tag;
  const names = useNames(tag);
  const today = useToday();
  const events = useDemo((s) => s.events);
  const followed = useDemo((s) => s.followed);
  const toggle = useDemo((s) => s.toggle);
  const [view, setView] = useState<(typeof views)[number]>("upcoming");
  const [f, setF] = useState<EventFilter>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [day, setDay] = useState<Date | null>(null);

  useEffect(() => {
    const read = () => { const id = location.hash.slice(1); if (id.startsWith("ev-")) setOpenId(id); };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const close = () => { setOpenId(null); if (location.hash) history.replaceState(null, "", location.pathname); };

  const list = useMemo(() => filterEvents(events, { ...f, international: view === "international", followed: view === "followed" ? followed : null }), [events, f, view, followed]);
  const patch = (p: EventFilter) => setF((x) => ({ ...x, ...p }));
  const any = { value: "", label: a("common.any") };
  const selectedDay = day ?? (today && list[0] ? eventStart(list[0], today) : today);
  const onDay = (d: Date) => (today ? list.filter((e) => isSameDay(eventStart(e, today), d)) : []);
  const shown = view === "calendar" && selectedDay ? onDay(selectedDay) : list;
  const month = today ? addMonths(startOfMonth(today), offset) : null;
  const current = events.find((e) => e.id === openId);

  return (
    <div>
      <div role="group" aria-label={a("events.title")} className="scroll-row flex gap-1 border-b border-line pb-3">{views.map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`min-h-12 shrink-0 rounded-full px-5 font-semibold ${view === v ? "bg-solid text-on-solid" : "hover:bg-sage"}`}>{a(`events.${v}`)}</button>)}</div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
        <details className="group lg:open:block" open>
          <summary className="flex min-h-11 items-center font-semibold lg:pointer-events-none lg:list-none">{a("common.filters")}</summary>
          <div className="mt-3 grid gap-4 sm:max-lg:grid-cols-3">
            <div><label htmlFor="event-search" className="mb-1 block text-[13.5px] font-medium">{a("common.search")}</label><input id="event-search" type="search" className="field h-11 w-full px-3 text-[15px]" value={f.query ?? ""} onChange={(e) => patch({ query: e.target.value })} /></div>
            <Select small label={t("type")} value={f.category ?? ""} onChange={(v) => patch({ category: v as EventCategory })} options={[any, ...unique(events.map((e) => e.category)).map((c) => ({ value: c, label: a(`category.${c}`) }))]} />
            <Select small label={t("near")} value={f.country ?? ""} onChange={(v) => patch({ country: v })} options={[any, ...unique(events.map((e) => e.country)).map((c) => ({ value: c, label: names.country(c) }))]} />
            <Select small label={a("events.where")} value={f.mode ?? ""} onChange={(v) => patch({ mode: v as Mode })} options={[any, { value: "online", label: a("common.online") }, { value: "in-person", label: a("common.in-person") }]} />
            <Select small label={a("common.language")} value={f.language ?? ""} onChange={(v) => patch({ language: v })} options={[any, ...unique(events.map((e) => e.language)).map((l) => ({ value: l, label: names.language(l) }))]} />
            <Select small label={t("date")} value={String(f.withinDays ?? "")} onChange={(v) => patch({ withinDays: v ? Number(v) : null })} options={[any, { value: "7", label: t("week") }, { value: "14", label: t("fortnight") }, { value: "30", label: t("month") }]} />
            <Select small label={a("discover.age")} value={f.age ?? ""} onChange={(v) => patch({ age: v as AgeGroup })} options={[any, ...(["children", "teens", "adults"] as const).map((x) => ({ value: x, label: a(`age.${x}`) }))]} />
            <Select small label={a("events.cost")} value={f.cost ?? ""} onChange={(v) => patch({ cost: v as "free" })} options={[any, { value: "free", label: a("common.free") }, { value: "paid", label: a("common.paid") }]} />
            <Select small label={a("events.organiser")} value={f.organisationId ?? ""} onChange={(v) => patch({ organisationId: v })} options={[any, ...organisations.filter((o) => events.some((e) => e.organisationId === o.id)).map((o) => ({ value: o.id, label: o.name }))]} />
          </div>
        </details>
        <div>
          <p className="mb-4 text-[14.5px] text-muted">{t("fictional")}</p>
          {view === "calendar" && month && today && selectedDay && (
            <div className="mb-8 max-w-md rounded-2xl border border-line bg-paper p-4">
              <div className="mb-2 flex items-center justify-between"><button type="button" aria-label={t("previous")} onClick={() => setOffset(offset - 1)} className="grid size-11 place-items-center rounded-full hover:bg-sage"><ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden /></button><p aria-live="polite" className="font-semibold">{new Intl.DateTimeFormat(tag, { month: "long", year: "numeric" }).format(month)}</p><button type="button" aria-label={t("next")} onClick={() => setOffset(offset + 1)} className="grid size-11 place-items-center rounded-full hover:bg-sage"><ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden /></button></div>
              <MonthGrid month={month} selected={selectedDay} onSelect={setDay} hasEvent={(d) => onDay(d).length} tag={tag} />
            </div>
          )}
          <p className="sr-only" aria-live="polite">{t("count", { count: shown.length })}</p>
          <ul className="border-t border-line" data-testid="event-list">
            {shown.map((e) => {
              const start = today && eventStart(e, today);
              const o = organisationById.get(e.organisationId)!;
              const following = followed.includes(o.id);
              return (
                <li key={e.id} className="grid gap-x-8 gap-y-2 border-b border-line py-6 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
                  <div className="text-teal"><span className="block text-[2rem] leading-none font-semibold tracking-tight">{start ? start.getDate() : " "}</span><span className="text-[14.5px] font-medium">{start && new Intl.DateTimeFormat(tag, { month: "short", weekday: "short" }).format(start)}</span></div>
                  <div><h3 className="text-[1.35rem] leading-snug font-semibold tracking-tight"><button type="button" lang={e.language} dir="auto" onClick={() => setOpenId(e.id)} className="text-start underline-offset-4 hover:underline">{e.title}</button></h3>
                    <p className="mt-1 text-[15px] text-muted"><bdi>{o.name}</bdi> <button type="button" aria-pressed={following} aria-label={`${a(following ? "common.following" : "common.follow")}: ${o.name}`} onClick={() => toggle("followed", o.id)} className="link ms-1 min-h-8 text-[14px]">{a(following ? "common.following" : "common.follow")}</button></p>
                    <p className="mt-2 text-[15.5px]">{[start && new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(start), e.mode === "online" ? a("common.online") : e.place, names.language(e.language), e.cost ?? a("common.free"), e.ages.map((x) => a(`age.${x}`)).join(", ")].filter(Boolean).map((x, i) => <span key={i}>{i > 0 && " · "}<bdi>{x}</bdi></span>)}</p></div>
                </li>
              );
            })}
            {shown.length === 0 && <li className="py-8 text-muted">{view === "calendar" ? a("events.noDay") : view === "followed" && !followed.length ? a("events.noFollowed") : a("common.none")}</li>}
          </ul>
        </div>
      </div>
      <Dialog.Root open={Boolean(current)} onOpenChange={(o) => { if (!o) close(); }}>
        <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-[80] bg-black/70" /><Dialog.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 z-[81] mx-auto max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-ground p-6 outline-none sm:top-1/2 sm:bottom-auto sm:max-w-2xl sm:-translate-y-1/2 sm:rounded-2xl sm:p-10">{current && today && <EventDetail event={current} today={today} />}</Dialog.Content></Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function EventDetail({ event: e, today }: { event: CommunityEvent; today: Date }) {
  const t = useTranslations("eventsPage");
  const a = useTranslations("app");
  const tag = localeInfo[useLocale() as Locale].tag;
  const names = useNames(tag);
  const saved = useDemo((s) => s.saved.includes(e.id));
  const registered = useDemo((s) => s.registered.includes(e.id));
  const toggle = useDemo((s) => s.toggle);
  const o = organisationById.get(e.organisationId)!;
  const start = eventStart(e, today);
  const when = (timeZone?: string) => new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZoneName: "short", timeZone }).format(start);
  return (
    <>
      <Dialog.Close aria-label={t("close")} className="float-end -me-2 -mt-2 grid size-11 place-items-center rounded-full hover:bg-sage"><X className="size-5" aria-hidden /></Dialog.Close>
      <p className="text-[14.5px] font-medium text-teal">{a(`category.${e.category}`)} · {a("common.sample")}</p>
      <Dialog.Title lang={e.language} dir="auto" className="h2 mt-2">{e.title}</Dialog.Title><p className="mt-2 text-muted"><bdi>{o.name}</bdi></p>
      <p lang="en" dir="auto" className="mt-5">{e.description}</p>
      <dl className="mt-6 border-t border-line [&>div]:grid [&>div]:gap-x-6 [&>div]:border-b [&>div]:border-line [&>div]:py-3 sm:[&>div]:grid-cols-[9rem_1fr] [&_dt]:text-muted">
        <div><dt>{a("events.when")}</dt><dd>{when(e.timeZone)}</dd></div><div><dt>{a("events.yourTime")}</dt><dd>{when()}</dd></div><div><dt>{a("events.where")}</dt><dd>{e.mode === "online" ? a("common.online") : <bdi>{e.place}, {names.country(e.country)}</bdi>}</dd></div>
        <div><dt>{a("common.language")}</dt><dd>{names.language(e.language)}</dd></div><div><dt>{a("events.cost")}</dt><dd>{e.cost ?? a("common.free")}</dd></div><div><dt>{a("events.access")}</dt><dd lang="en" dir="auto">{e.accessibility.join(", ")}</dd></div>
      </dl>
      <div className="mt-7 flex flex-wrap gap-3">{e.registration === "drop-in" ? <p className="flex items-center bg-sage px-4 font-medium">{a("events.dropIn")}</p> : <button type="button" aria-pressed={registered} className={`btn ${registered ? "btn-line" : "btn-ink"}`} onClick={() => toggle("registered", e.id)}>{a(registered ? "events.registered" : "events.register")}</button>}
        <button type="button" aria-pressed={saved} className="btn btn-line" onClick={() => toggle("saved", e.id)}>{a(saved ? "common.saved" : "common.save")}</button><button type="button" className="btn btn-line" onClick={() => downloadText(`${e.id}.ics`, eventToIcs(e, start, o.name), "text/calendar")}><CalendarPlus className="size-4" aria-hidden />{a("events.addCalendar")}</button></div>
    </>
  );
}

const collections: CollectionId[] = ["new", "families", "university", "workplace", "community"];

export function LibraryExplorer() {
  const t = useTranslations("eventsPage");
  const a = useTranslations("app");
  const locale = useLocale() as Locale;
  const names = useNames(localeInfo[locale].tag);
  const resources = useDemo((s) => s.resources);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<ResourceTopic | "">("");
  const [language, setLanguage] = useState("");
  const [collection, setCollection] = useState<CollectionId | "">("");
  const any = { value: "", label: a("common.any") };
  const list = filterResources(resources, { query, topic, language, collection });
  return (
    <div>
      <div role="group" aria-label={t("collections")} className="flex flex-wrap gap-2">{collections.map((c) => <button key={c} type="button" aria-pressed={collection === c} onClick={() => setCollection(collection === c ? "" : c)} className={`min-h-11 rounded-lg border px-4 text-[15px] font-medium ${collection === c ? "border-ink bg-solid text-on-solid" : "border-ink/25 hover:border-ink"}`}>{a(`collection.${c}`)}</button>)}</div>
      <div className="mt-5 grid gap-4 sm:grid-cols-3"><div><label htmlFor="library-search" className="mb-1 block text-[13.5px] font-medium">{a("common.search")}</label><input id="library-search" type="search" className="field h-11 w-full px-3 text-[15px]" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <Select small label={a("library.topic")} value={topic} onChange={(v) => setTopic(v as ResourceTopic)} options={[any, ...unique(resources.map((r) => r.topic)).map((x) => ({ value: x, label: a(`topic.${x}`) }))]} /><Select small label={a("common.language")} value={language} onChange={setLanguage} options={[any, ...unique(resources.map((r) => r.language)).map((l) => ({ value: l, label: names.language(l) }))]} /></div>
      <ul className="mt-8 grid gap-x-16 border-t border-line md:grid-cols-2" data-testid="library-list">{list.map((r) => <li key={r.id} className="border-b border-line py-6"><h3 lang={r.language} dir="auto" className="font-serif text-[1.55rem] leading-snug">{r.title}</h3><p className="mt-1 text-[14.5px] text-muted"><bdi>{r.source}</bdi>{r.published && <> · <bdi>{r.published}</bdi></>} · {names.language(r.language)}</p><p lang={r.language} dir="auto" className="mt-2">{r.summary}</p>{r.url ? <a className="link mt-2 inline-flex min-h-10 items-center" href={r.url} target="_blank" rel="noreferrer" aria-label={`${a("library.original")}: ${r.title}`}>{a("library.original")}</a> : <p className="mt-3 text-[14.5px] text-muted">{a("library.sampleNote")}</p>}</li>)}{list.length === 0 && <li className="py-8 text-muted">{a("common.none")}</li>}</ul>
    </div>
  );
}
