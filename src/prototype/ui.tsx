"use client";
import { useId, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, Bookmark, ChevronRight, Languages } from "lucide-react";
import type { Locale } from "@/i18n/locales";
import { localeInfo } from "@/i18n/locales";
import type { CommunityEvent, Organisation, Resource, TranslatableText } from "@/data/types";
import { organisationById } from "@/data/organisations";
import { dateFormat } from "@/lib/intl";
import { eventStart } from "@/lib/dates";
import { useNames, useToday } from "@/lib/hooks";
import { useDemo } from "./store";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const useTag = () => localeInfo[useLocale() as Locale].tag;
export const useLocalNames = () => useNames(useTag());

export function TopBar({ title, actions, large }: { title?: string; actions?: ReactNode; large?: boolean }) {
  const t = useTranslations("common");
  const back = useDemo((s) => s.back);
  const canGoBack = useDemo((s) => s.stacks[s.tab].length > 1);
  return (
    <div className={cx("sticky top-0 z-10 flex items-center gap-1 bg-app px-3", large ? "min-h-12 pt-1 pb-2" : "h-12 border-b border-line/70")}>
      {canGoBack && (
        <button type="button" onClick={back} aria-label={t("back")} className="grid size-10 place-items-center rounded-full hover:bg-sage">
          <ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden />
        </button>
      )}
      {title && <h3 className={cx("min-w-0 flex-1 truncate font-semibold", large ? "px-2 text-[22px] tracking-tight" : "text-[15px]")}><bdi>{title}</bdi></h3>}
      {!title && <span className="flex-1" />}
      {actions}
    </div>
  );
}

export function Section({ title, onMore, children }: { title: string; onMore?: () => void; children: ReactNode }) {
  const t = useTranslations("common");
  return (
    <section className="mt-7">
      <div className="mb-2 flex items-baseline justify-between px-5">
        <h4 className="text-[16px] font-semibold tracking-tight">{title}</h4>
        {onMore && <button type="button" onClick={onMore} className="-my-2 py-2 text-[13px] font-medium text-teal underline-offset-4 hover:underline" aria-label={`${t("seeAll")}: ${title}`}>{t("seeAll")}</button>}
      </div>
      {children}
    </section>
  );
}

export function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={cx("min-h-9 shrink-0 rounded-lg border px-3 text-[13px] font-medium whitespace-nowrap transition-colors", active ? "border-ink bg-ink text-white" : "border-line bg-white text-charcoal hover:border-teal")}>
      {children}
    </button>
  );
}

export function Segments<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="mx-5 flex border-b border-line">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={cx("-mb-px min-h-10 flex-1 border-b-2 px-1 text-[13px] font-medium transition-colors", o.value === value ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SelectField({ label, value, onChange, options, compact }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; compact?: boolean }) {
  const id = useId();
  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className={cx("mb-1 block text-[12px] font-medium text-muted", compact && "sr-only")}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field h-10 w-full truncate px-2 text-[13px]">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function PrimaryButton({ children, onClick, disabled, tone = "ink" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; tone?: "ink" | "quiet" }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={cx("min-h-12 w-full rounded-xl px-4 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-line disabled:text-muted", tone === "ink" ? "bg-ink text-white hover:bg-teal" : "border border-ink/25 bg-white text-ink hover:border-ink")}>
      {children}
    </button>
  );
}

export function SaveButton({ id, name, withLabel }: { id: string; name: string; withLabel?: boolean }) {
  const t = useTranslations("common");
  const saved = useDemo((s) => s.saved.includes(id));
  const toggle = useDemo((s) => s.toggle);
  return (
    <button type="button" aria-pressed={saved} aria-label={`${t("save")}: ${name}`} onClick={() => toggle("saved", id)}
      className={cx("flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full hover:bg-sage", withLabel ? "border border-line px-3.5 text-[13px] font-medium" : "w-10")}>
      <Bookmark className={cx("size-[18px]", saved ? "fill-teal text-teal" : "text-charcoal")} aria-hidden />
      {withLabel && (saved ? t("saved") : t("save"))}
    </button>
  );
}

const tints = ["bg-straw text-ink", "bg-teal text-white", "bg-sage text-teal", "bg-ink text-straw", "bg-clay-soft text-clay-ink"];
/** Initials on a quiet tint. Used in place of logos, which need permission. */
export function Monogram({ name, size = 40, round }: { name: string; size?: number; round?: boolean }) {
  const words = name.replace(/\(.*?\)|\b(the|for|of|des|das|und|who|association|member)\b/gi, "").split(/[\s,]+/).filter(Boolean);
  const initials = ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase();
  const hash = [...name].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return <span aria-hidden className={cx("light grid shrink-0 place-items-center font-semibold", round ? "rounded-full" : "rounded-[10px]", tints[hash % tints.length])} style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials}</span>;
}

export function DateBlock({ date, tag }: { date: Date | null; tag: string }) {
  return (
    <span className="flex w-12 shrink-0 flex-col items-center rounded-[10px] bg-sage py-1.5 leading-none text-teal" aria-hidden>
      <span className="text-[18px] font-semibold">{date ? new Intl.DateTimeFormat("en", { day: "numeric" }).format(date) : "·"}</span>
      <span className="mt-1 text-[11px] font-medium">{date ? dateFormat(tag, { month: "short" }).format(date) : " "}</span>
    </span>
  );
}

export function EventRow({ event }: { event: CommunityEvent }) {
  const t = useTranslations();
  const tag = useTag();
  const today = useToday();
  const push = useDemo((s) => s.push);
  const start = today && eventStart(event, today);
  const names = useLocalNames();
  return (
    <button type="button" onClick={() => push({ screen: "event", id: event.id })} className="flex w-full items-start gap-3 px-5 py-3 text-start hover:bg-sage/50">
      <DateBlock date={start} tag={tag} />
      <span className="min-w-0 flex-1">
        <span dir="auto" lang={event.language} className="block text-[14.5px] leading-snug font-semibold">{event.title}</span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
          <bdi>{organisationById.get(event.organisationId)?.name}</bdi>
          <br />
          {start && dateFormat(tag, { weekday: "short", hour: "2-digit", minute: "2-digit" }).format(start)}
          {" · "}{event.mode === "online" ? t("common.online") : names.country(event.country)}
          {" · "}{names.language(event.language)}
        </span>
      </span>
    </button>
  );
}

export function OrganisationRow({ organisation: o }: { organisation: Organisation }) {
  const t = useTranslations();
  const names = useLocalNames();
  const push = useDemo((s) => s.push);
  return (
    <button type="button" onClick={() => push({ screen: "organisation", id: o.id })} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-sage/50">
      <Monogram name={o.name} size={44} />
      <span className="min-w-0 flex-1">
        <bdi className="block text-[14.5px] leading-snug font-semibold">{o.name}</bdi>
        <span className="block text-[12.5px] text-muted">{o.country ? names.country(o.country) : t("org.international")} · {t(`status.${o.status}`)}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted rtl:-scale-x-100" aria-hidden />
    </button>
  );
}

export function ResourceRow({ resource: r }: { resource: Resource }) {
  const t = useTranslations();
  const names = useLocalNames();
  const push = useDemo((s) => s.push);
  return (
    <div className="flex items-start gap-1 pe-3 ps-5">
      <button type="button" onClick={() => push({ screen: "resource", id: r.id })} className="min-w-0 flex-1 py-3 text-start">
        <span dir="auto" lang={r.language} className="block font-serif text-[17px] leading-snug hover:underline">{r.title}</span>
        <span className="mt-1 block text-[12.5px] leading-snug text-muted"><bdi>{r.source}</bdi> · {names.language(r.language)}{r.illustrative && ` · ${t("common.sample")}`}</span>
      </button>
      <span className="pt-2"><SaveButton id={r.id} name={r.title} /></span>
    </div>
  );
}

/** Original text with an optional, clearly labelled sample translation. */
export function Translatable({ text, className, as: As = "p" }: { text: TranslatableText; className?: string; as?: "p" | "span" | "h4" }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const [shown, setShown] = useState(false);
  const target: Locale | null = text.lang === locale ? null : text.translations?.[locale] ? locale : text.lang !== "en" && text.translations?.en ? "en" : null;
  const translated = shown && target ? text.translations?.[target] : undefined;
  return (
    <>
      <As dir="auto" lang={translated && target ? target : text.lang} className={className}>{translated ?? text.text}</As>
      {target && As !== "h4" && (
        <span className="mt-1 block text-[12px] text-muted">
          <button type="button" onClick={() => setShown(!shown)} className="-my-1 inline-flex min-h-8 items-center gap-1.5 font-medium text-teal underline-offset-4 hover:underline">
            <Languages className="size-3.5" aria-hidden />{shown ? t("original") : t("translate")}
          </button>
          {shown && <span className="block">{t("machine")}</span>}
        </span>
      )}
    </>
  );
}

export const Divider = () => <hr className="mx-5 border-line/70" />;
export const Rows = ({ children }: { children: ReactNode }) => <div className="divide-y divide-line/70">{children}</div>;
export const Empty = ({ children }: { children: ReactNode }) => <p className="px-5 py-8 text-center text-[14px] text-muted">{children}</p>;
export const Note = ({ children }: { children: ReactNode }) => <p className="mx-5 mt-4 border-s-2 border-teal-2 ps-3 text-[12.5px] leading-relaxed text-muted">{children}</p>;

export function useAgo() {
  const t = useTranslations("ago");
  return (hours: number) => (hours < 24 ? t("hours", { count: hours }) : t("days", { count: Math.round(hours / 24) }));
}
