"use client";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { DropdownMenu } from "radix-ui";
import { Bell, Flag, Heart, MapPin, MoreHorizontal, Search, SendHorizontal, UserX, Users, ArrowUpRight, BadgeCheck, LifeBuoy } from "lucide-react";
import { conversationById, conversations, forumSpaces, initialNotifications, memberById, members, threads } from "@/data/community";
import { organisations } from "@/data/organisations";
import type { ForumSpaceId, MemberRole, ResourceTopic } from "@/data/types";
import { localeInfo, locales, type Locale } from "@/i18n/locales";
import { filterEvents } from "@/lib/filters";
import { useDemo, type Screen } from "./store";
import { Stories, StoryStrip } from "./screens-stories";
import { Chip, cx, Divider, Empty, EventRow, Monogram, Note, OrganisationRow, PrimaryButton, ResourceRow, Rows, SaveButton, Section, Segments, TopBar, Translatable, useAgo, useLocalNames } from "./ui";

/* ---------------------------------------------------------------- Home --- */

export function HomeScreen() {
  const t = useTranslations();
  const { push, selectTab, open } = useDemo.getState();
  const events = useDemo((s) => s.events);
  const resources = useDemo((s) => s.resources);
  const interests = useDemo((s) => s.interests);
  const unread = useDemo((s) => initialNotifications.filter((n) => !s.readNotifications.includes(n.id)).length);
  const articles = [...resources].sort((a, b) => Number(interests.includes(b.topic)) - Number(interests.includes(a.topic))).slice(0, 3);
  return (
    <>
      <div className="flex items-center justify-between px-5 pt-1">
        <span className="flex items-center gap-2 text-[12.5px] text-muted"><Monogram name="Demo Account" size={32} round />{t("profile.account")}</span>
        <button type="button" onClick={() => push({ screen: "notifications" })} className="relative grid size-11 place-items-center rounded-full hover:bg-sage" aria-label={`${t("notifications.title")} (${unread})`}>
          <Bell className="size-5" aria-hidden />{unread > 0 && <span className="absolute end-2.5 top-2.5 size-2.5 rounded-full border-2 border-app bg-clay" />}
        </button>
      </div>
      <div className="px-5 pt-3">
        <h3 className="text-[27px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance">{t("home.greeting")}</h3>
        <p className="mt-2 text-[14px] leading-snug text-muted">{t("home.sub")}</p>
        <button type="button" onClick={() => push({ screen: "search" })} className="field mt-4 flex h-12 w-full items-center gap-2.5 px-3.5 text-start text-[14px] text-muted"><Search className="size-[18px] shrink-0" aria-hidden /><span className="truncate">{t("home.search")}</span></button>
        <div className="mt-3 grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-2">
          <button type="button" onClick={() => push({ screen: "support" })} className="group row-span-2 flex min-h-[148px] flex-col rounded-2xl bg-straw p-3.5 text-start hover:bg-straw-deep">
            <span className="flex w-full justify-between"><LifeBuoy className="size-5" aria-hidden /><ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden /></span>
            <span className="mt-auto w-full text-[19px] leading-tight font-semibold tracking-tight hyphens-auto break-words">{t("home.support")}</span>
            <span className="mt-1 text-[12px] leading-snug">{t("home.supportText")}</span>
          </button>
          <button type="button" onClick={() => open({ screen: "community", view: "peers" })} className="flex flex-col justify-between rounded-2xl bg-sage p-3 text-start hover:bg-sage-deep"><Users className="size-[18px] text-teal" aria-hidden /><span className="w-full text-[13px] leading-tight font-semibold hyphens-auto break-words">{t("community.peers")}</span></button>
          <button type="button" onClick={() => open({ screen: "discover", view: "organisations" })} className="flex flex-col justify-between rounded-2xl bg-ink p-3 text-start text-white hover:bg-teal"><MapPin className="size-[18px] text-straw" aria-hidden /><span className="w-full text-[13px] leading-tight font-semibold tracking-tight hyphens-auto break-words">{t("home.organisations")}</span></button>
        </div>
      </div>
      <Section title={t("home.upcoming")} onMore={() => open({ screen: "discover", view: "events" })}><Rows>{filterEvents(events, {}).slice(0, 3).map((e) => <EventRow key={e.id} event={e} />)}</Rows></Section>
      <Section title={t("stories.title")} onMore={() => open({ screen: "community", view: "stories" })}><StoryStrip /></Section>
      <Section title={t("home.discussions")} onMore={() => selectTab("community")}><Rows>{threads.slice(0, 2).map((x) => <ThreadRow key={x.id} id={x.id} />)}</Rows></Section>
      <Section title={t("home.organisations")} onMore={() => open({ screen: "discover", view: "organisations" })}><Rows>{organisations.slice(1, 4).map((o) => <OrganisationRow key={o.id} organisation={o} />)}</Rows></Section>
      <Section title={t("home.articles")} onMore={() => open({ screen: "discover", view: "library" })}><Rows>{articles.map((r) => <ResourceRow key={r.id} resource={r} />)}</Rows></Section>
    </>
  );
}

/* ----------------------------------------------------------- Community --- */

const roleStyle: Record<MemberRole, string> = {
  member: "text-muted", peer: "text-teal", mentor: "text-teal", charity: "text-clay-ink", professional: "text-clay-ink", moderator: "text-ink",
};

function Author({ id, when }: { id: string; when?: string }) {
  const t = useTranslations("role");
  const m = memberById.get(id);
  if (!m) return null;
  return (
    <span className="flex items-center gap-2.5">
      <Monogram name={m.name} size={32} round />
      <span className="text-[13px] leading-tight"><bdi className="font-semibold">{m.name}</bdi><span className="block text-[12px]"><span className={roleStyle[m.role]}>{t(m.role)}</span>{when && <span className="text-muted"> · {when}</span>}</span></span>
    </span>
  );
}

function ThreadRow({ id }: { id: string }) {
  const t = useTranslations();
  const locale = useTranslations("common");
  const push = useDemo((s) => s.push);
  const added = useDemo((s) => s.replies[id]?.length ?? 0);
  const x = threads.find((y) => y.id === id)!;
  const names = useLocalNames();
  return (
    <button type="button" onClick={() => push({ screen: "thread", id })} className="block w-full px-5 py-3 text-start hover:bg-sage/50">
      <span dir="auto" lang={x.title.lang} className="block text-[15px] leading-snug font-semibold">{x.title.text}</span>
      <span className="mt-1 block text-[12.5px] text-muted">{t(`space.${x.space}`)} · {t("community.replies", { count: x.replies.length + added })} · <span aria-label={`${locale("language")}: ${names.language(x.title.lang)}`}>{names.language(x.title.lang)}</span></span>
    </button>
  );
}

export function CommunityScreen({ view = "conversations" }: { view?: "conversations" | "stories" | "peers" }) {
  const t = useTranslations();
  const replace = useDemo((s) => s.replace);
  const blocked = useDemo((s) => s.blocked);
  const [space, setSpace] = useState<ForumSpaceId | "">("");
  const [query, setQuery] = useState("");
  const list = threads.filter((x) => (!space || x.space === space) && !blocked.includes(x.authorId) && (!query || `${x.title.text} ${x.body.text} ${Object.values(x.title.translations ?? {}).join(" ")}`.toLowerCase().includes(query.toLowerCase())));
  return (
    <>
      <TopBar title={t("community.title")} large />
      <Segments label={t("community.title")} value={view} onChange={(v) => replace({ screen: "community", view: v })} options={[{ value: "conversations", label: t("community.conversations") }, { value: "stories", label: t("stories.title") }, { value: "peers", label: t("community.peers") }]} />
      {view === "peers" ? <Peers /> : view === "stories" ? <Stories /> : (
        <>
          <div className="px-5 pt-3"><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t("common.search")} placeholder={t("common.search")} className="field h-10 w-full px-3 text-[14px]" /></div>
          <div className="scroll-row flex gap-2 px-5 py-2"><Chip active={!space} onClick={() => setSpace("")}>{t("common.all")}</Chip>{forumSpaces.map((s) => <Chip key={s} active={space === s} onClick={() => setSpace(space === s ? "" : s)}>{t(`space.${s}`)}</Chip>)}</div>
          {list.length ? <Rows>{list.map((x) => <ThreadRow key={x.id} id={x.id} />)}</Rows> : <Empty>{t("common.none")}</Empty>}
          <details className="mx-5 mt-4 rounded-xl border border-line bg-white px-4 py-1 text-[13.5px]">
            <summary className="flex min-h-10 cursor-pointer items-center font-semibold">{t("community.guidelines")}</summary>
            <ol className="list-decimal space-y-1.5 ps-4 pb-3 leading-snug">{(["g1", "g2", "g3", "g4", "g5"] as const).map((g) => <li key={g}>{t(`community.${g}`)}</li>)}</ol>
          </details>
        </>
      )}
    </>
  );
}

function MoreMenu({ id, memberId }: { id: string; memberId: string }) {
  const t = useTranslations("common");
  const { toggle } = useDemo.getState();
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger aria-label={t("more")} className="grid size-10 place-items-center rounded-full hover:bg-sage"><MoreHorizontal className="size-5" aria-hidden /></DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" className="z-[90] min-w-40 rounded-xl border border-line bg-white p-1 text-[14px] text-ink shadow-lg">
          <DropdownMenu.Item onSelect={() => toggle("reported", id)} className="menu-item"><Flag className="size-4" aria-hidden />{t("report")}</DropdownMenu.Item>
          <DropdownMenu.Item onSelect={() => toggle("blocked", memberId)} className="menu-item"><UserX className="size-4" aria-hidden />{t("block")}</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function Reaction({ id, icon, label }: { id: string; icon?: ReactNode; label: string }) {
  const on = useDemo((s) => s.reactions.includes(id));
  const toggle = useDemo((s) => s.toggle);
  return <button type="button" aria-pressed={on} onClick={() => toggle("reactions", id)} className={cx("flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium", on ? "border-teal bg-sage text-teal" : "border-line bg-white")}>{icon}{label}</button>;
}

function Composer({ label, onSend }: { label: string; onSend: (text: string) => void }) {
  const t = useTranslations("common");
  const [text, setText] = useState("");
  const submit = (e: FormEvent) => { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText(""); } };
  return (
    <form onSubmit={submit} className="dock sticky bottom-0 mt-auto flex gap-2 border-t border-line bg-app px-4 py-2.5">
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label={label} placeholder={label} maxLength={400} dir="auto" className="field h-11 min-w-0 flex-1 px-3 text-[14px]" />
      <button type="submit" disabled={!text.trim()} aria-label={t("send")} className="grid size-11 place-items-center rounded-xl bg-ink text-white disabled:bg-line disabled:text-muted"><SendHorizontal className="size-[18px] rtl:-scale-x-100" aria-hidden /></button>
    </form>
  );
}

export function ThreadScreen({ id }: { id: string }) {
  const t = useTranslations();
  const ago = useAgo();
  const x = threads.find((y) => y.id === id);
  const mine = useDemo((s) => s.replies[id]);
  const blocked = useDemo((s) => s.blocked);
  const reported = useDemo((s) => s.reported.includes(id));
  const reply = useDemo((s) => s.reply);
  if (!x) return <TopBar />;
  return (
    <>
      <TopBar title={t(`space.${x.space}`)} actions={<><SaveButton id={id} name={x.title.text} /><MoreMenu id={id} memberId={x.authorId} /></>} />
      <div className="px-5 pt-4">
        <Author id={x.authorId} when={ago(x.hoursAgo)} />
        <Translatable text={x.title} as="h4" className="mt-3 font-serif text-[23px] leading-[1.18]" />
        <div className="mt-2"><Translatable text={x.body} className="text-[15px] leading-relaxed" /></div>
        <div className="mt-3 flex gap-2"><Reaction id={`${id}-thanks`} icon={<Heart className="size-3.5" aria-hidden />} label={t("community.thanks")} /><Reaction id={`${id}-metoo`} label={t("community.metoo")} /></div>
        <div aria-live="polite">{reported && <p className="mt-3 rounded-lg bg-sage px-3 py-2 text-[13px]">{t("community.reported")}</p>}{blocked.includes(x.authorId) && <p className="mt-3 rounded-lg bg-sage px-3 py-2 text-[13px]">{t("community.blockedNote")}</p>}</div>
      </div>
      <ol className="mt-5 mb-4 divide-y divide-line/70 border-t border-line">
        {x.replies.filter((r) => !blocked.includes(r.authorId)).map((r) => <li key={r.id} className="px-5 py-4"><Author id={r.authorId} when={ago(r.hoursAgo)} /><div className="mt-2"><Translatable text={r.body} className="text-[14.5px] leading-relaxed" /></div></li>)}
        {mine?.map((text, i) => <li key={i} className="bg-sage/50 px-5 py-4"><p className="text-[13px] font-semibold">{t("community.you")} <span className="font-normal text-muted">· {t("common.demo")}</span></p><p dir="auto" className="mt-1 text-[14.5px] leading-relaxed break-words">{text}</p></li>)}
      </ol>
      <Composer label={t("community.reply")} onSend={(text) => reply(id, text)} />
    </>
  );
}

/* -------------------------------------------------------- Peer support --- */

function Peers() {
  const t = useTranslations();
  const names = useLocalNames();
  const push = useDemo((s) => s.push);
  const blocked = useDemo((s) => s.blocked);
  const [language, setLanguage] = useState("");
  const all = members.filter((m) => (m.role === "peer" || m.role === "mentor") && !blocked.includes(m.id));
  return (
    <>
      <Note>{t("peer.intro")}</Note>
      <div className="scroll-row flex gap-2 px-5 py-3"><Chip active={!language} onClick={() => setLanguage("")}>{t("common.all")}</Chip>{[...new Set(all.flatMap((m) => m.languages))].map((l) => <Chip key={l} active={language === l} onClick={() => setLanguage(language === l ? "" : l)}>{names.language(l)}</Chip>)}</div>
      <Rows>{all.filter((m) => !language || m.languages.includes(language)).map((m) => (
        <button key={m.id} type="button" onClick={() => push({ screen: "peer", id: m.id })} className="block w-full px-5 py-3.5 text-start hover:bg-sage/50">
          <Author id={m.id} /><span className="mt-2 block text-[13px] text-muted">{m.languages.map(names.language).join(", ")}</span><span className="block text-[13.5px]" lang="en">{m.interests.join(", ")}</span>
        </button>
      ))}</Rows>
    </>
  );
}

export function PeerScreen({ id }: { id: string }) {
  const t = useTranslations();
  const names = useLocalNames();
  const m = memberById.get(id);
  const requested = useDemo((s) => s.peerRequests.includes(id));
  const toggle = useDemo((s) => s.toggle);
  if (!m) return <TopBar />;
  return (
    <>
      <TopBar actions={<MoreMenu id={`member-${id}`} memberId={id} />} />
      <div className="px-5 pt-3">
        <Monogram name={m.name} size={72} round />
        <h3 className="mt-3 text-[24px] font-semibold tracking-tight"><bdi>{m.name}</bdi></h3>
        <p className={cx("flex items-center gap-1 text-[13.5px] font-medium", roleStyle[m.role])}>{m.role === "mentor" && <BadgeCheck className="size-4" aria-hidden />}{t(`role.${m.role}`)}</p>
        <p lang="en" dir="auto" className="mt-4 font-serif text-[18px] leading-relaxed">{m.about}</p>
        <dl className="mt-5 divide-y divide-line/70 border-y border-line text-[13.5px] [&>div]:flex [&>div]:justify-between [&>div]:gap-4 [&>div]:py-2.5 [&_dd]:text-end [&_dt]:text-muted">
          <div><dt>{t("org.languages")}</dt><dd>{m.languages.map(names.language).join(", ")}</dd></div>
          <div><dt>{t("discover.region")}</dt><dd lang="en">{m.region}</dd></div>
          <div><dt>{t("peer.interests")}</dt><dd lang="en">{m.interests.join(", ")}</dd></div>
          <div><dt>{t("peer.offers")}</dt><dd lang="en">{m.offers?.join(", ")}</dd></div>
        </dl>
        <div className="mt-5"><PrimaryButton tone={requested ? "quiet" : "ink"} onClick={() => toggle("peerRequests", id)}>{t(requested ? "peer.requested" : "peer.request")}</PrimaryButton></div>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">{t("peer.next", { name: m.name })}</p>
      </div>
      <Note>{t("peer.intro")}</Note>
    </>
  );
}

/* ------------------------------------------------------------ Messages --- */

export function MessagesScreen() {
  const t = useTranslations();
  const push = useDemo((s) => s.push);
  const { requests, blocked, sent } = useDemo();
  const visible = conversations.filter((c) => !blocked.includes(c.memberId) && requests[c.id] !== "declined");
  const pending = visible.filter((c) => requests[c.id] === "pending");
  const open = visible.filter((c) => requests[c.id] !== "pending");
  const row = (c: (typeof conversations)[number]) => {
    const last = sent[c.id]?.at(-1) ?? c.messages.at(-1)!.body.text;
    return (
      <button key={c.id} type="button" onClick={() => push({ screen: "conversation", id: c.id })} className="block w-full px-5 py-3.5 text-start hover:bg-sage/50">
        <Author id={c.memberId} /><span dir="auto" className="mt-1.5 block truncate text-[13.5px] text-muted">{last}</span>
      </button>
    );
  };
  return (
    <>
      <TopBar title={t("messages.title")} large />
      {pending.length > 0 && <><h4 className="px-5 pt-2 text-[13px] font-semibold text-clay-ink">{t("messages.requests")}</h4><Rows>{pending.map(row)}</Rows><Divider /></>}
      {open.length ? <Rows>{open.map(row)}</Rows> : <Empty>{t("messages.empty")}</Empty>}
      <Note>{t("messages.local")}</Note>
    </>
  );
}

export function ConversationScreen({ id }: { id: string }) {
  const t = useTranslations();
  const c = conversationById.get(id);
  const status = useDemo((s) => s.requests[id]);
  const mine = useDemo((s) => s.sent[id]);
  const isBlocked = useDemo((s) => (c ? s.blocked.includes(c.memberId) : false));
  const reported = useDemo((s) => s.reported.includes(id));
  const { send, answerRequest, back } = useDemo.getState();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (mine?.length) end.current?.parentElement?.closest("[data-phone-scroll]")?.scrollTo({ top: 99999 }); }, [mine?.length]);
  const m = c && memberById.get(c.memberId);
  if (!c || !m) return <TopBar />;
  return (
    <>
      <TopBar title={m.name} actions={<MoreMenu id={id} memberId={m.id} />} />
      <p className="px-5 pt-3 text-center text-[12px] text-muted">{t("messages.local")}</p>
      <div className="flex flex-col gap-2 px-4 py-4">
        {c.messages.map((x) => (
          <div key={x.id} className={cx("max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-snug", x.from === "me" ? "self-end rounded-ee-md bg-teal text-white" : "self-start rounded-es-md border border-line bg-white")}>
            <Translatable text={x.body} />
          </div>
        ))}
        {mine?.map((text, i) => <p key={i} dir="auto" className="max-w-[82%] self-end rounded-2xl rounded-ee-md bg-teal px-3.5 py-2.5 text-[14.5px] leading-snug break-words text-white">{text}</p>)}
        <div ref={end} />
      </div>
      <div aria-live="polite" className="px-5">{(reported || isBlocked) && <p className="rounded-lg bg-sage px-3 py-2 text-[13px]">{t(isBlocked ? "community.blockedNote" : "community.reported")}</p>}</div>
      {status === "pending" ? (
        <div className="mt-auto border-t border-line bg-white p-5">
          <p className="text-[13.5px] leading-relaxed"><bdi className="font-semibold">{m.name}</bdi> {t("messages.wants")}</p>
          <div className="mt-3 flex gap-2"><PrimaryButton onClick={() => answerRequest(id, "accepted")}>{t("messages.accept")}</PrimaryButton><PrimaryButton tone="quiet" onClick={() => { answerRequest(id, "declined"); back(); }}>{t("messages.decline")}</PrimaryButton></div>
        </div>
      ) : !isBlocked && <Composer label={t("messages.write")} onSend={(text) => send(id, text)} />}
    </>
  );
}

/* ------------------------------------------------------------- Profile --- */

const interestTopics: ResourceTopic[] = ["education", "employment", "parents", "experience", "advocacy", "research", "therapy"];

export function ProfileScreen() {
  const t = useTranslations();
  const { saved, interests, contactRule, showRegion, locale, events, resources } = useDemo();
  const { toggle, set, reset } = useDemo.getState();
  const ruleName = useId();
  const savedOrgs = organisations.filter((o) => saved.includes(o.id));
  return (
    <>
      <TopBar title={t("profile.title")} large />
      <div className="flex items-center gap-3 px-5"><Monogram name="Demo Account" size={52} round /><p className="text-[14px]"><strong className="font-semibold">{t("profile.account")}</strong><span className="block text-[12.5px] text-muted">{t("profile.accountText")}</span></p></div>
      <Section title={t("profile.appLanguage")}>
        <div className="grid grid-cols-3 gap-2 px-5">
          {locales.map((l: Locale) => <button key={l} type="button" lang={localeInfo[l].tag} aria-pressed={locale === l} onClick={() => set({ locale: l })} className={cx("min-h-11 rounded-lg border text-[13.5px] font-medium", locale === l ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-teal")}>{localeInfo[l].native}</button>)}
        </div>
      </Section>
      <Section title={t("profile.interests")}>
        <p className="-mt-1 mb-2 px-5 text-[12.5px] text-muted">{t("profile.interestsText")}</p>
        <div className="flex flex-wrap gap-2 px-5">{interestTopics.map((i) => <Chip key={i} active={interests.includes(i)} onClick={() => toggle("interests", i)}>{t(`topic.${i}`)}</Chip>)}</div>
      </Section>
      <Section title={t("profile.savedTitle")}>
        {saved.length === 0 ? <p className="px-5 text-[13.5px] text-muted">{t("profile.savedEmpty")}</p> : (
          <Rows>{savedOrgs.map((o) => <OrganisationRow key={o.id} organisation={o} />)}{events.filter((e) => saved.includes(e.id)).map((e) => <EventRow key={e.id} event={e} />)}{resources.filter((r) => saved.includes(r.id)).map((r) => <ResourceRow key={r.id} resource={r} />)}{threads.filter((x) => saved.includes(x.id)).map((x) => <ThreadRow key={x.id} id={x.id} />)}</Rows>
        )}
      </Section>
      <Section title={t("profile.privacy")}>
        <fieldset className="mx-5 rounded-xl border border-line bg-white px-4 py-3">
          <legend className="float-start mb-1 w-full text-[13px] text-muted">{t("profile.whoContact")}</legend>
          {(["everyone", "peersOnly", "nobody"] as const).map((r) => <label key={r} className="flex min-h-10 w-full cursor-pointer items-center gap-3 text-[14px]"><input type="radio" name={ruleName} checked={contactRule === r} onChange={() => set({ contactRule: r })} className="size-[18px] accent-teal" />{t(`profile.${r}`)}</label>)}
        </fieldset>
        <label className="mx-5 mt-2 flex min-h-12 cursor-pointer items-center justify-between rounded-xl border border-line bg-white px-4 text-[14px]">{t("profile.showRegion")}<input type="checkbox" checked={showRegion} onChange={() => set({ showRegion: !showRegion })} className="size-5 accent-teal" /></label>
        <Note>{t("profile.minors")}</Note><Note>{t("profile.notEmergency")}</Note>
      </Section>
      <div className="px-5 pt-6"><PrimaryButton tone="quiet" onClick={reset}>{t("profile.reset")}</PrimaryButton></div>
    </>
  );
}

export function NotificationsScreen() {
  const t = useTranslations("notifications");
  const ago = useAgo();
  const read = useDemo((s) => s.readNotifications);
  const { set, open } = useDemo.getState();
  return (
    <>
      <TopBar title={t("title")} actions={read.length < initialNotifications.length && <button type="button" className="px-2 text-[13px] font-medium text-teal" onClick={() => set({ readNotifications: initialNotifications.map((n) => n.id) })}>{t("clear")}</button>} />
      <Rows>{initialNotifications.map((n) => (
        <button key={n.id} type="button" onClick={() => { set({ readNotifications: [...new Set([...read, n.id])] }); open({ screen: n.target.screen, id: n.target.id } as Screen); }} className="flex w-full gap-3 px-5 py-3.5 text-start hover:bg-sage/50">
          <span aria-hidden className={cx("mt-1.5 size-2 shrink-0 rounded-full", read.includes(n.id) ? "bg-line" : "bg-clay")} />
          <span className="text-[14px] leading-snug"><span lang="en" dir="auto" className={cx("block", !read.includes(n.id) && "font-semibold")}>{n.text}</span><span className="text-[12px] text-muted">{ago(n.hoursAgo)}</span></span>
        </button>
      ))}</Rows>
      {read.length === initialNotifications.length && <p aria-live="polite" className="px-5 pt-4 text-[13px] text-muted">{t("empty")}</p>}
    </>
  );
}
