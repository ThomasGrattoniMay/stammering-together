"use client";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { NextIntlClientProvider, useLocale, useTranslations } from "next-intl";
import { BarChart3, BookOpen, CalendarDays, Handshake, Inbox, LayoutDashboard, Pencil, Plus, Settings, Store, Trash2, UsersRound } from "lucide-react";
import enApp from "@/messages/app/en.json";
import enSite from "@/messages/site/en.json";
import { sampleEnquiries, sampleInsights } from "@/data/enquiries";
import { organisations } from "@/data/organisations";
import type { CommunityEvent, EnquiryStatus, EventCategory, Resource, ResourceTopic, SupportType } from "@/data/types";
import { eventStart } from "@/lib/dates";
import { useNames, useToday } from "@/lib/hooks";
import { DASHBOARD_ORG, useDemo, useOrganisation } from "@/prototype/store";
import { Monogram } from "@/prototype/ui";
import { MonthlyBars, ReachBars } from "./charts";

const views = [
  ["overview", "Overview", LayoutDashboard], ["profile", "Organisation profile", Store], ["events", "Events", CalendarDays], ["resources", "Resources", BookOpen], ["enquiries", "Support enquiries", Inbox],
  ["community", "Community", UsersRound], ["collaborations", "Collaborations", Handshake], ["insights", "Insights", BarChart3], ["settings", "Settings", Settings],
] as const;
type View = (typeof views)[number][0];

const input = "field h-11 w-full px-3 text-[15px]";
const smallButton = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-ink/25 bg-white px-3.5 text-[14px] font-medium hover:border-ink";
const darkButton = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 text-[15px] font-semibold text-white hover:bg-teal";

export function Dashboard() {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  return (
    <div>
      {locale !== "en" && <p className="mb-4 text-[14px] text-muted">{t("englishOnly")}</p>}
      <NextIntlClientProvider locale="en" messages={{ app: enApp, ...enSite }}><Shell /></NextIntlClientProvider>
    </div>
  );
}

function Shell() {
  const [view, setView] = useState<View>("overview");
  const org = useOrganisation(DASHBOARD_ORG)!;
  const status = useDemo((s) => s.enquiryStatus);
  const waiting = Object.values(status).filter((s) => s === "new").length;
  const uid = useId();
  return (
    <div lang="en" dir="ltr" className="light overflow-hidden rounded-3xl border border-line bg-white text-[16px] text-ink shadow-[0_50px_100px_-40px_rgb(0_0_0/0.8)]" data-testid="dashboard">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-straw-soft px-5 py-2.5 text-[14px]"><span><strong className="font-semibold">Demonstration.</strong> A fictional charity with invented figures.</span><span className="text-muted">Changes stay in this browser tab.</span></div>
      <div className="lg:grid lg:min-h-[680px] lg:grid-cols-[236px_minmax(0,1fr)]">
        <div className="border-line bg-ivory max-lg:border-b lg:border-e lg:p-3">
          <p className="hidden items-center gap-2.5 px-2 pt-1 pb-4 text-[14.5px] leading-tight font-semibold lg:flex"><Monogram name={org.name} size={34} />{org.name}</p>
          <div className="p-4 lg:hidden"><label htmlFor={`${uid}-view`} className="mb-1 block text-[14px] font-medium">Dashboard section</label><select id={`${uid}-view`} className={input} value={view} onChange={(e) => setView(e.target.value as View)}>{views.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select></div>
          <nav aria-label="Dashboard" className="hidden lg:block"><ul className="space-y-0.5">{views.map(([v, label, Icon]) => <li key={v}><button type="button" aria-current={view === v ? "page" : undefined} onClick={() => setView(v)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-start text-[15px] font-medium ${view === v ? "bg-ink text-white" : "hover:bg-sage"}`}><Icon className="size-[18px]" aria-hidden /><span className="flex-1">{label}</span>{v === "enquiries" && waiting > 0 && <span aria-label={`${waiting} new`} className="rounded bg-straw px-1.5 text-[13px] font-semibold text-ink">{waiting}</span>}</button></li>)}</ul></nav>
        </div>
        <div className="min-w-0 p-5 sm:p-8">
          <h3 className="h3 mb-6">{views.find((v) => v[0] === view)![1]}</h3>
          {view === "overview" && <Overview go={setView} />}{view === "profile" && <Profile />}{view === "events" && <Events />}{view === "resources" && <Resources />}{view === "enquiries" && <Enquiries />}
          {view === "community" && <Engagement />}{view === "collaborations" && <Collaborations />}{view === "insights" && <Insights />}{view === "settings" && <SettingsView />}
        </div>
      </div>
    </div>
  );
}

function Overview({ go }: { go: (v: View) => void }) {
  const today = useToday();
  const events = useDemo((s) => s.events).filter((e) => e.organisationId === DASHBOARD_ORG).sort((a, b) => a.inDays - b.inDays);
  const status = useDemo((s) => s.enquiryStatus);
  const open = sampleEnquiries.filter((e) => status[e.id] === "new");
  const t = useTranslations("app");
  const figures = [["Profile views", sampleInsights.profileViews.at(-1)], ["Event listing views", sampleInsights.eventViews.at(-1)], ["Resource link clicks", sampleInsights.resourceClicks.at(-1)], ["Events saved", sampleInsights.savedEvents], ["Support enquiries", sampleInsights.enquiries]];
  return (
    <div className="space-y-9">
      <div><p className="text-[14px] text-muted">January, sample figures</p><dl className="mt-2 grid grid-cols-2 border-t border-line sm:grid-cols-5">{figures.map(([label, n]) => <div key={label as string} className="flex flex-col-reverse justify-end border-b border-line py-4 pe-3 sm:border-b-0"><dt className="text-[14px] leading-tight text-muted">{label}</dt><dd className="text-[2rem] leading-tight font-semibold tracking-tight">{n}</dd></div>)}</dl></div>
      <div className="grid gap-9 xl:grid-cols-2">
        <section><div className="flex items-baseline justify-between"><h4 className="font-semibold">Waiting for a reply</h4><button type="button" className="link min-h-9 text-[14px]" onClick={() => go("enquiries")}>Open enquiries</button></div><ul className="mt-2 divide-y divide-line border-y border-line">{open.length ? open.map((e) => <li key={e.id} className="py-3 text-[15px]"><strong className="font-semibold">{t(`need.${e.need}`)}</strong><span className="block text-[14px] text-muted">{e.reference} · {t(`age.${e.age}`)} · {e.region}</span></li>) : <li className="py-3 text-[15px] text-muted">Nothing is waiting.</li>}</ul></section>
        <section><div className="flex items-baseline justify-between"><h4 className="font-semibold">Next events</h4><button type="button" className="link min-h-9 text-[14px]" onClick={() => go("events")}>Manage events</button></div><ul className="mt-2 divide-y divide-line border-y border-line">{events.slice(0, 3).map((e) => <li key={e.id} className="py-3 text-[15px]"><strong className="font-semibold">{e.title}</strong><span className="block text-[14px] text-muted">{today && longDate(eventStart(e, today))}</span></li>)}</ul></section>
      </div>
      <MonthlyBars months={sampleInsights.months} values={sampleInsights.profileViews} label="Profile views per month" />
    </div>
  );
}

const longDate = (d: Date) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(d);

function Labelled({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return <div><label htmlFor={id} className="mb-1 block text-[14px] font-medium">{label}</label>{children(id)}</div>;
}

function Checks<T extends string>({ legend, options, value, onChange }: { legend: string; options: { value: T; label: string }[]; value: readonly T[]; onChange: (v: T[]) => void }) {
  return <fieldset><legend className="mb-1 text-[14px] font-medium">{legend}</legend><div className="flex flex-wrap gap-x-5">{options.map((o) => <label key={o.value} className="flex min-h-10 cursor-pointer items-center gap-2 text-[15px]"><input type="checkbox" className="size-[18px] accent-teal" checked={value.includes(o.value)} onChange={() => onChange(value.includes(o.value) ? value.filter((x) => x !== o.value) : [...value, o.value])} />{o.label}</label>)}</div></fieldset>;
}

const supportTypes: SupportType[] = ["peer", "family", "education", "employment", "therapy", "guidance"];
const languageCodes = ["en", "ur", "pl", "ar", "hi", "fr"];

function Profile() {
  const org = useOrganisation(DASHBOARD_ORG)!;
  const edits = useDemo((s) => s.profileEdits);
  const set = useDemo((s) => s.set);
  const t = useTranslations("app");
  const names = useNames("en");
  const update = (patch: Partial<typeof org>) => set({ profileEdits: { ...edits, ...patch } });
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="space-y-5">
        <Labelled label="Short description">{(id) => <textarea id={id} rows={3} maxLength={220} className="field w-full px-3 py-2.5 text-[15px]" value={org.summary} onChange={(e) => update({ summary: e.target.value })} />}</Labelled>
        <Labelled label="Our work, in our own words">{(id) => <textarea id={id} rows={4} maxLength={500} className="field w-full px-3 py-2.5 text-[15px]" value={org.mission ?? ""} onChange={(e) => update({ mission: e.target.value })} />}</Labelled>
        <div className="grid gap-5 sm:grid-cols-2"><Labelled label="Town or city">{(id) => <input id={id} className={input} value={org.city ?? ""} onChange={(e) => update({ city: e.target.value })} />}</Labelled><Labelled label="Website">{(id) => <input id={id} type="url" placeholder="https://" className={input} value={org.website ?? ""} onChange={(e) => update({ website: e.target.value })} />}</Labelled></div>
        <Checks legend="Languages" options={languageCodes.map((l) => ({ value: l, label: names.language(l) }))} value={org.languages} onChange={(languages) => update({ languages })} />
        <Checks legend="Support offered" options={supportTypes.map((s) => ({ value: s, label: t(`supportType.${s}`) }))} value={org.support} onChange={(support) => update({ support })} />
        <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[15px]"><input type="checkbox" className="size-[18px] accent-teal" checked={Boolean(org.acceptsEnquiries)} onChange={(e) => update({ acceptsEnquiries: e.target.checked })} />Accept support enquiries</label>
      </div>
      <Preview label="Public profile">
        <Monogram name={org.name} size={48} /><p className="mt-3 text-[18px] leading-tight font-semibold">{org.name}</p><p className="text-[13.5px] text-muted">{org.city}</p><p className="mt-3 text-[14.5px] break-words">{org.summary}</p>
        <p className="mt-3 border-t border-line pt-3 text-[13.5px] text-muted">{org.support.map((s) => t(`supportType.${s}`)).join(", ")}<br />{org.languages.map(names.language).join(", ")}</p>
      </Preview>
    </div>
  );
}

const Preview = ({ label, children }: { label: string; children: ReactNode }) => <aside aria-label={`Preview: ${label}`} className="self-start"><p className="mb-2 text-[14px] text-muted">Preview: {label.toLowerCase()}</p><div className="rounded-2xl border border-line bg-ivory p-5">{children}</div></aside>;

const categories: EventCategory[] = ["meetup", "peer-group", "webinar", "family", "youth", "university", "career", "awareness", "research", "social", "training", "conference"];
const accessOptions = ["Live captions", "Camera optional", "Join in by text", "Step-free entrance", "Quiet room", "Recording available"];
const blankEvent = (): CommunityEvent => ({ id: "", title: "", organisationId: DASHBOARD_ORG, category: "peer-group", inDays: 14, time: "18:30", durationMinutes: 90, timeZone: "Europe/London", mode: "online", country: "GB", language: "en", ages: ["adults"], cost: null, accessibility: [], registration: "required", description: "" });

function Events() {
  const t = useTranslations("app");
  const today = useToday();
  const all = useDemo((s) => s.events);
  const { publishEvent, removeEvent } = useDemo.getState();
  const [draft, setDraft] = useState<CommunityEvent | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);
  const editingId = draft?.id;
  useEffect(() => { if (editingId !== undefined) titleRef.current?.focus(); }, [editingId]);
  const mine = all.filter((e) => e.organisationId === DASHBOARD_ORG).sort((a, b) => a.inDays - b.inDays);
  const patch = (p: Partial<CommunityEvent>) => setDraft((d) => d && { ...d, ...p });
  const iso = (days: number) => { const d = new Date(today!); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const publish = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (draft.title.trim().length < 3) { setError("Give the event a title of at least three characters."); titleRef.current?.focus(); return; }
    publishEvent({ ...draft, id: draft.id || `ev-own-${mine.length}-${draft.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, title: draft.title.trim(), description: draft.description.trim() || "Details to follow." });
    setMessage(`“${draft.title.trim()}” is published. Open Events in the phone demonstration on this page to see it there.`);
    setDraft(null);
  };
  if (draft && today) return (
    <form onSubmit={publish} noValidate className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="space-y-5">
        <Labelled label="Title">{(id) => <><input id={id} ref={titleRef} className={input} value={draft.title} maxLength={90} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-e` : undefined} onChange={(e) => { patch({ title: e.target.value }); setError(""); }} />{error && <p id={`${id}-e`} role="alert" className="mt-1 text-[14px] font-medium text-clay-ink">{error}</p>}</>}</Labelled>
        <div className="grid gap-5 sm:grid-cols-3">
          <Labelled label="Date">{(id) => <input id={id} type="date" className={input} min={iso(0)} value={iso(draft.inDays)} onChange={(e) => { const [y, m, d] = e.target.value.split("-").map(Number); if (y && m && d) patch({ inDays: Math.max(0, Math.round((new Date(y, m - 1, d).getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / 864e5)) }); }} />}</Labelled>
          <Labelled label="Time (London)">{(id) => <input id={id} type="time" className={input} value={draft.time} onChange={(e) => e.target.value && patch({ time: e.target.value })} />}</Labelled>
          <Labelled label="Category">{(id) => <select id={id} className={input} value={draft.category} onChange={(e) => patch({ category: e.target.value as EventCategory })}>{categories.map((c) => <option key={c} value={c}>{t(`category.${c}`)}</option>)}</select>}</Labelled>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Labelled label="Where">{(id) => <select id={id} className={input} value={draft.mode} onChange={(e) => patch({ mode: e.target.value as "online" })}><option value="online">Online</option><option value="in-person">In person</option></select>}</Labelled>
          {draft.mode === "in-person" && <Labelled label="Venue">{(id) => <input id={id} className={input} value={draft.place ?? ""} onChange={(e) => patch({ place: e.target.value })} />}</Labelled>}
        </div>
        <Labelled label="Description">{(id) => <textarea id={id} rows={4} className="field w-full px-3 py-2.5 text-[15px]" value={draft.description} maxLength={600} onChange={(e) => patch({ description: e.target.value })} />}</Labelled>
        <Checks legend="Accessibility" options={accessOptions.map((a) => ({ value: a, label: a }))} value={draft.accessibility} onChange={(accessibility) => patch({ accessibility })} />
        <div className="flex gap-2"><button type="submit" className={darkButton}>{draft.id ? "Save changes" : "Publish event"}</button><button type="button" className={smallButton} onClick={() => setDraft(null)}>Cancel</button></div>
      </div>
      <Preview label="In the app"><p className="text-[13.5px] font-medium text-teal">{t(`category.${draft.category}`)}</p><p className="mt-1 text-[19px] leading-tight font-semibold break-words">{draft.title || "Your event title"}</p><p className="mt-2 text-[14px] text-muted">{longDate(eventStart(draft, today))}<br />{draft.mode === "online" ? "Online" : draft.place || "Venue to follow"}</p><p className="mt-3 text-[14.5px] break-words">{draft.description || "Your description will appear here."}</p>{draft.accessibility.length > 0 && <p className="mt-3 border-t border-line pt-3 text-[13.5px]">{draft.accessibility.join(" · ")}</p>}</Preview>
    </form>
  );
  return (
    <div>
      <button type="button" className={darkButton} onClick={() => { setDraft(blankEvent()); setMessage(""); }}><Plus className="size-4" aria-hidden />Create an event</button>
      <p role="status" className={message ? "mt-4 bg-sage px-4 py-3 text-[15px]" : ""}>{message}</p>
      <ul className="mt-6 divide-y divide-line border-y border-line">{mine.map((e) => <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><strong className="font-semibold">{e.title}</strong><span className="block text-[14px] text-muted">{t(`category.${e.category}`)} · {today && longDate(eventStart(e, today))} · {e.mode === "online" ? "Online" : e.place}</span></div><div className="flex gap-2"><button type="button" className={smallButton} aria-label={`Edit ${e.title}`} onClick={() => { setDraft(e); setMessage(""); }}><Pencil className="size-3.5" aria-hidden />Edit</button><button type="button" className={smallButton} aria-label={`Remove ${e.title}`} onClick={() => { removeEvent(e.id); setMessage(`“${e.title}” was removed.`); }}><Trash2 className="size-3.5" aria-hidden />Remove</button></div></li>)}</ul>
    </div>
  );
}

const topics: ResourceTopic[] = ["understanding", "parents", "education", "employment", "therapy", "experience", "research", "advocacy", "community"];

function Resources() {
  const t = useTranslations("app");
  const names = useNames("en");
  const org = useOrganisation(DASHBOARD_ORG)!;
  const all = useDemo((s) => s.resources);
  const publish = useDemo((s) => s.publishResource);
  const blank = { title: "", summary: "", topic: "community" as ResourceTopic, language: "en" };
  const [draft, setDraft] = useState(blank);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const mine = all.filter((r) => r.source === org.name);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.title.trim().length < 3) return setError(true);
    publish({ id: `r-own-${all.length}`, title: draft.title.trim(), summary: draft.summary.trim() || "Description to follow.", source: org.name, topic: draft.topic, kind: "article", language: draft.language, illustrative: true, collections: [] } satisfies Resource);
    setMessage(`“${draft.title.trim()}” is listed in the library.`); setDraft(blank); setError(false);
  };
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div>
        <p className="max-w-xl text-[15px] text-muted">The article stays on your own website. You add a title, a short description and a link, and the library sends readers to you.</p>
        <form onSubmit={submit} noValidate className="mt-5 space-y-5">
          <Labelled label="Article title">{(id) => <><input id={id} className={input} value={draft.title} aria-invalid={error} aria-describedby={error ? `${id}-e` : undefined} onChange={(e) => { setDraft({ ...draft, title: e.target.value }); setError(false); }} />{error && <p id={`${id}-e`} role="alert" className="mt-1 text-[14px] font-medium text-clay-ink">Give the article a title of at least three characters.</p>}</>}</Labelled>
          <Labelled label="Short description">{(id) => <textarea id={id} rows={3} className="field w-full px-3 py-2.5 text-[15px]" value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} />}</Labelled>
          <div className="grid gap-5 sm:grid-cols-2"><Labelled label="Topic">{(id) => <select id={id} className={input} value={draft.topic} onChange={(e) => setDraft({ ...draft, topic: e.target.value as ResourceTopic })}>{topics.map((x) => <option key={x} value={x}>{t(`topic.${x}`)}</option>)}</select>}</Labelled><Labelled label="Language">{(id) => <select id={id} className={input} value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value })}>{languageCodes.map((l) => <option key={l} value={l}>{names.language(l)}</option>)}</select>}</Labelled></div>
          <button type="submit" className={darkButton}>Add to library</button>
        </form>
        <p role="status" className={message ? "mt-4 bg-sage px-4 py-3 text-[15px]" : ""}>{message}</p>
        <h4 className="mt-8 font-semibold">Your listings</h4><ul className="mt-2 divide-y divide-line border-y border-line">{mine.map((r) => <li key={r.id} className="py-3.5"><span className="font-serif text-[1.15rem]">{r.title}</span><span className="block text-[14px] text-muted">{t(`topic.${r.topic}`)} · {names.language(r.language)}</span></li>)}</ul>
      </div>
      <Preview label="In the library"><p className="font-serif text-[20px] leading-tight break-words">{draft.title || "Your article title"}</p><p className="mt-1 text-[13.5px] text-muted">{org.name} · {names.language(draft.language)}</p><p className="mt-3 text-[14.5px] break-words">{draft.summary || "Your description will appear here."}</p></Preview>
    </div>
  );
}

const statusLabel: Record<EnquiryStatus, string> = { new: "New", "in-review": "In review", "info-requested": "Waiting for information", accepted: "Accepted", declined: "Declined", closed: "Closed" };
const nextSteps: Record<EnquiryStatus, { to: EnquiryStatus; label: string }[]> = {
  new: [{ to: "in-review", label: "Start review" }], "in-review": [{ to: "accepted", label: "Accept" }, { to: "info-requested", label: "Ask for information" }, { to: "declined", label: "Decline kindly" }],
  "info-requested": [{ to: "in-review", label: "Information received" }], accepted: [{ to: "closed", label: "Close enquiry" }], declined: [{ to: "closed", label: "Close enquiry" }], closed: [{ to: "in-review", label: "Reopen" }],
};
const explain: Record<EnquiryStatus, string> = {
  new: "Nobody has opened this yet.", "in-review": "Only people with the enquiries role can see it.", "info-requested": "The person decides whether to answer, and can withdraw at any time.",
  accepted: "The person receives your suggested next step in the way they chose.", declined: "The person is told kindly, with other organisations they could try.", closed: "Details are deleted after the retention period you agree.",
};

function Enquiries() {
  const t = useTranslations("app");
  const names = useNames("en");
  const status = useDemo((s) => s.enquiryStatus);
  const set = useDemo((s) => s.set);
  const [id, setId] = useState(sampleEnquiries[0]!.id);
  const e = sampleEnquiries.find((x) => x.id === id)!;
  const s = status[id]!;
  return (
    <div>
      <p className="mb-5 max-w-xl text-[15px] text-muted">You see only what the person agreed to share. Names and health details are not collected at this stage.</p>
      <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <ul className="self-start border-t border-line">{sampleEnquiries.map((q) => <li key={q.id} className="border-b border-line"><button type="button" aria-current={q.id === id ? "true" : undefined} onClick={() => setId(q.id)} className={`w-full px-3 py-3.5 text-start ${q.id === id ? "bg-sage" : "hover:bg-sage/50"}`}><span className="flex justify-between gap-3"><strong className="font-semibold">{t(`need.${q.need}`)}</strong><span className={`shrink-0 text-[13.5px] ${status[q.id] === "new" ? "font-semibold text-clay-ink" : "text-muted"}`}>{statusLabel[status[q.id]!]}</span></span><span className="text-[14px] text-muted">{q.reference}</span></button></li>)}</ul>
        <div><p className="text-[14px] text-muted">{e.reference}</p><p className="mt-1 text-[1.2rem] leading-snug font-semibold">{t(`need.${e.need}`)}</p><p className="mt-3">{e.note}</p>
          <dl className="mt-4 divide-y divide-line border-y border-line text-[15px] [&>div]:flex [&>div]:justify-between [&>div]:py-2.5 [&_dt]:text-muted"><div><dt>Age group</dt><dd>{t(`age.${e.age}`)}</dd></div><div><dt>Language</dt><dd>{names.language(e.language)}</dd></div><div><dt>Region</dt><dd>{e.region}</dd></div><div><dt>Reply by</dt><dd>{e.contact}</dd></div></dl>
          <div aria-live="polite" className="mt-5"><p className="font-semibold">{statusLabel[s]}</p><p className="text-[15px] text-muted">{explain[s]}</p></div>
          <div className="mt-4 flex flex-wrap gap-2">{nextSteps[s].map((n, i) => <button key={n.to} type="button" className={i === 0 ? darkButton : smallButton} onClick={() => set({ enquiryStatus: { ...status, [id]: n.to } })}>{n.label}</button>)}</div>
        </div>
      </div>
    </div>
  );
}

function Engagement() {
  const replies = useDemo((s) => s.replies);
  const reply = useDemo((s) => s.reply);
  const [text, setText] = useState("");
  const sent = replies["t-son"] ?? [];
  return (
    <div className="max-w-2xl">
      <p className="text-[15px] text-muted">Your organisation can take part in public conversations under its own name, always marked as a charity. It cannot see private messages.</p>
      <article className="mt-6 border-t border-line pt-5"><p lang="fr" className="font-serif text-[1.4rem] leading-snug">Mon fils de quatre ans commence à bégayer</p><p className="mt-1 text-[14px] text-muted">Parents and families · written in French</p>
        <p className="mt-4 border-s-2 border-clay ps-4 text-[15px]">You are welcome here, Marie. A speech and language therapist can tell you what is available where you live, and our family mornings are open to parents who just want to listen.<span className="mt-1 block text-[14px] text-clay-ink">Northern Stammering Network, Charity</span></p>
        {sent.map((s, i) => <p key={i} className="mt-4 border-s-2 border-clay ps-4 text-[15px] break-words">{s}</p>)}
        <form className="mt-5 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { reply("t-son", text.trim()); setText(""); } }}><div className="flex-1"><Labelled label="Add a public reply">{(id) => <input id={id} className={input} value={text} onChange={(e) => setText(e.target.value)} />}</Labelled></div><button type="submit" className={darkButton} disabled={!text.trim()}>Reply</button></form>
      </article>
    </div>
  );
}

const projects = [
  { id: "p-teachers", by: "Southern Cross Stammering Trust", title: "A shared guide for teachers", text: "Three organisations writing one classroom guide, to be published in each of their languages." },
  { id: "p-october", by: "Red Puentes", title: "One programme for 22 October", text: "A joint calendar of events for International Stammering Awareness Day, so that they do not clash." },
  { id: "p-review", by: "Majlis for People Who Stammer", title: "Arabic review group", text: "Looking for native speakers who stammer to review translated information before it is published." },
];

function Collaborations() {
  const joined = useDemo((s) => s.collaborations);
  const toggle = useDemo((s) => s.toggle);
  const names = useNames("en");
  return (
    <div>
      <ul className="border-t border-line">{projects.map((p) => { const on = joined.includes(p.id); return <li key={p.id} className="grid gap-4 border-b border-line py-5 sm:grid-cols-[1fr_auto] sm:items-center"><div><strong className="text-[1.08rem] font-semibold">{p.title}</strong><p className="mt-1 max-w-xl text-[15px]">{p.text}</p><p className="mt-1 text-[14px] text-muted">Proposed by {p.by}</p></div><button type="button" aria-pressed={on} className={on ? smallButton : darkButton} onClick={() => toggle("collaborations", p.id)}>{on ? "Interest noted" : "Express interest"}</button></li>; })}</ul>
      <h4 className="mt-8 font-semibold">Organisations you could meet</h4><p className="text-[14px] text-muted">All fictional.</p>
      <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">{organisations.filter((o) => o.status === "illustrative" && o.id !== DASHBOARD_ORG).slice(0, 6).map((o) => <li key={o.id} className="flex items-center gap-3 border-b border-line py-3"><Monogram name={o.name} size={38} /><span className="text-[15px] leading-tight font-medium">{o.name}<span className="block text-[14px] font-normal text-muted">{o.city}, {names.country(o.country!)}</span></span></li>)}</ul>
    </div>
  );
}

function Insights() {
  const [metric, setMetric] = useState<"profileViews" | "eventViews" | "resourceClicks">("profileViews");
  const t = useTranslations("app");
  const labels = { profileViews: "Profile views", eventViews: "Event listing views", resourceClicks: "Resource link clicks" };
  return (
    <div className="space-y-10">
      <div><div role="group" aria-label="Measure" className="mb-6 flex flex-wrap gap-2">{(Object.keys(labels) as (keyof typeof labels)[]).map((m) => <button key={m} type="button" aria-pressed={metric === m} onClick={() => setMetric(m)} className={`min-h-10 rounded-lg border px-3.5 text-[14px] font-medium ${metric === m ? "border-ink bg-ink text-white" : "border-ink/25 hover:border-ink"}`}>{labels[m]}</button>)}</div><MonthlyBars months={sampleInsights.months} values={sampleInsights[metric]} label={`${labels[metric]} per month`} /></div>
      <ReachBars rows={sampleInsights.reach.map((r) => ({ label: t(`region.${r.region}`), share: r.share }))} />
      <p className="max-w-xl text-[15px] text-muted">Invented figures. In a live service, insights would be grouped by broad region and never show who an individual is.</p>
    </div>
  );
}

function SettingsView() {
  const [on, setOn] = useState<string[]>(["email", "two"]);
  const rows = [["email", "Email us when a new enquiry arrives", "No details are included in the email itself."], ["translate", "Offer machine translation of our listings", "Always labelled, with the original one tap away."], ["two", "Require two-step sign-in for our team", "Recommended for anyone who can see enquiries."]] as const;
  return (
    <div className="max-w-2xl"><ul className="border-t border-line">{rows.map(([k, label, text]) => <li key={k} className="border-b border-line"><label className="flex cursor-pointer items-center justify-between gap-6 py-4"><span><span className="font-semibold">{label}</span><span className="block text-[14.5px] text-muted">{text}</span></span><input type="checkbox" className="size-5 shrink-0 accent-teal" checked={on.includes(k)} onChange={() => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])} /></label></li>)}</ul>
      <h4 className="mt-8 font-semibold">Team roles</h4><dl className="mt-2 border-t border-line text-[15px] [&>div]:grid [&>div]:border-b [&>div]:border-line [&>div]:py-3 sm:[&>div]:grid-cols-[9rem_1fr] [&_dt]:font-medium"><div><dt>Administrator</dt><dd>Manages the profile, the team and these settings</dd></div><div><dt>Editor</dt><dd>Adds events and resources. Cannot see enquiries</dd></div><div><dt>Enquiries</dt><dd>Reads and answers support enquiries</dd></div></dl></div>
  );
}
