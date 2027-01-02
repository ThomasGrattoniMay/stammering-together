"use client";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Check } from "lucide-react";
import { people, personById, type Person } from "@/data/stories";
import { withBase } from "@/config/site";
import { useDemo } from "./store";
import { Chip, cx, Note, PrimaryButton, SaveButton, TopBar, Translatable, useLocalNames } from "./ui";

/* eslint-disable @next/next/no-img-element */
const portrait = (p: Person, small?: boolean) => withBase(`/people/${p.id}${small ? "-s" : ""}.webp`);

/** A row of portraits for the home screen. */
export function StoryStrip() {
  const names = useLocalNames();
  const open = useDemo((s) => s.open);
  return (
    <div className="scroll-row flex gap-2.5 px-5">
      {people.slice(0, 7).map((p) => (
        <button key={p.id} type="button" onClick={() => open({ screen: "story", id: p.id })} className="w-[104px] shrink-0 text-start">
          <img src={portrait(p, true)} alt="" loading="lazy" className="h-[130px] w-full rounded-xl object-cover" />
          <span className="mt-1.5 block truncate font-serif text-[16px] leading-tight"><bdi lang={p.languages[0]}>{p.greeting}</bdi></span>
          <span className="block truncate text-[12px] text-muted">{p.name}, {names.country(p.country)}</span>
        </button>
      ))}
    </div>
  );
}

export function Stories() {
  const t = useTranslations();
  const names = useLocalNames();
  const push = useDemo((s) => s.push);
  const [language, setLanguage] = useState("");
  const list = people.filter((p) => !language || p.languages.includes(language)), [first, ...rest] = list;
  const card = (p: Person, large?: boolean) => (
    <button key={p.id} type="button" onClick={() => push({ screen: "story", id: p.id })} className={cx("group relative isolate overflow-hidden rounded-2xl text-start text-white", large ? "col-span-2 h-[290px]" : "h-[190px]")}>
      <img src={portrait(p)} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none" />
      <span className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgb(8_17_31/0.92)_0%,rgb(8_17_31/0.66)_38%,transparent_72%)]" />
      <span className="absolute inset-x-0 bottom-0 p-3.5">
        <span className={cx("block font-serif leading-tight", large ? "text-[28px]" : "text-[20px]")}><bdi lang={p.languages[0]}>{p.greeting}</bdi></span>
        {large && <span className="mt-1.5 block text-[14.5px] leading-snug">{t(`stories.quotes.${p.id}`)}</span>}
        <span className="mt-1 block text-[12.5px] leading-snug text-[#dfe2e0]">{p.name}, {names.country(p.country)}</span>
      </span>
    </button>
  );
  return (
    <>
      <p className="px-5 pt-4 text-[14px] leading-snug text-muted">{t("stories.intro")}</p>
      <div className="scroll-row flex gap-2 px-5 py-3"><Chip active={!language} onClick={() => setLanguage("")}>{t("common.all")}</Chip>{[...new Set(people.flatMap((p) => p.languages))].map((l) => <Chip key={l} active={language === l} onClick={() => setLanguage(language === l ? "" : l)}>{names.language(l)}</Chip>)}</div>
      <div className="grid grid-cols-2 gap-2 px-5">{first && card(first, true)}{rest.map((p) => card(p))}</div>
      <button type="button" onClick={() => push({ screen: "share" })} className="mx-5 mt-4 flex items-center gap-3 rounded-2xl bg-straw p-4 text-start hover:bg-straw-deep"><span className="flex-1 text-[16px] font-semibold">{t("stories.share")}</span><ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden /></button>
      <Note>{t("stories.sample")}</Note>
    </>
  );
}

export function StoryScreen({ id }: { id: string }) {
  const t = useTranslations();
  const names = useLocalNames();
  const { open, replace } = useDemo.getState();
  const p = personById.get(id);
  if (!p) return <TopBar />;
  const after = people[(people.indexOf(p) + 1) % people.length]!;
  return (
    <>
      <TopBar title={t("stories.title")} actions={<SaveButton id={`story-${id}`} name={p.name} />} />
      <div className="relative h-[330px]">
        <img src={portrait(p)} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgb(8_17_31/0.9)_0%,rgb(8_17_31/0.55)_32%,transparent_62%)]" />
        <div className="absolute inset-x-5 bottom-4 text-white">
          <p className="font-serif text-[38px] leading-tight"><bdi lang={p.languages[0]}>{p.greeting}</bdi></p>
          <h3 className="mt-1 text-[15px] font-semibold"><bdi>{p.name}</bdi> <span className="font-normal">{names.country(p.country)} · {p.languages.map(names.language).join(", ")}</span></h3>
        </div>
      </div>
      <div className="px-5 pt-5">
        <blockquote className="font-serif text-[23px] leading-[1.25] tracking-[-0.01em]">{t(`stories.quotes.${p.id}`)}</blockquote>
        <div className="mt-4"><Translatable text={p.story} className="text-[15.5px] leading-relaxed" /></div>
        <h4 className="mt-6 text-[14px] font-semibold text-teal">{t("stories.advice")}</h4>
        <div className="mt-1"><Translatable text={p.advice} className="font-serif text-[18px] leading-snug" /></div>
        <p className="mt-5 text-[13px] text-muted">{p.topics.map((x) => t(x as "events.title")).join(" · ")}</p>
        <button type="button" onClick={() => open(p.next.screen)} className="mt-4 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-sage px-4 text-start text-[15px] font-semibold hover:bg-sage-deep"><span className="flex-1">{t(p.next.label as "events.title")}</span><ArrowRight className="size-5 text-teal rtl:-scale-x-100" aria-hidden /></button>
        <button type="button" onClick={() => replace({ screen: "story", id: after.id })} className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-2.5 text-start hover:border-teal">
          <img src={portrait(after, true)} alt="" className="h-14 w-11 rounded-lg object-cover" />
          <span className="flex-1"><span className="block font-serif text-[18px] leading-tight"><bdi lang={after.languages[0]}>{after.greeting}</bdi></span><span className="text-[12.5px] text-muted">{after.name}, {names.country(after.country)}</span></span><ArrowRight className="me-1 size-4 rtl:-scale-x-100" aria-hidden />
        </button>
      </div>
      <Note>{t("stories.sample")}</Note>
    </>
  );
}

const questions = { name: ["nameOwn", "nameOther", "nameNone"], picture: ["pictureFace", "pictureOther", "pictureNone"], who: ["whoAll", "whoMembers"] } as const;
type Question = keyof typeof questions;

/** Shows how contributing could work. The choices stay in this component and go nowhere. */
export function ShareScreen() {
  const t = useTranslations("stories");
  const uid = useId();
  const [chosen, setChosen] = useState<Partial<Record<Question, string>>>({});
  const [agreed, setAgreed] = useState(false);
  const [sent, setSent] = useState(false);
  const row = (on: boolean) => cx("flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 text-[14.5px] leading-snug transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal", on ? "border-teal bg-sage font-medium" : "border-line bg-white hover:border-teal");
  return (
    <>
      <TopBar title={t("share")} />
      <div className="px-5 pt-4">
        <p className="rounded-xl bg-straw-soft px-4 py-3 text-[13.5px] leading-relaxed">{t("shareIntro")}</p>
        {(Object.keys(questions) as Question[]).map((q) => (
          <fieldset key={q} className="mt-6">
            <legend className="mb-2.5 font-serif text-[21px] leading-tight">{t(q)}</legend>
            <div className="space-y-2">{questions[q].map((o) => <label key={o} className={row(chosen[q] === o)}><input type="radio" name={`${uid}-${q}`} className="sr-only" checked={chosen[q] === o} onChange={() => { setChosen({ ...chosen, [q]: o }); setSent(false); }} /><span className="flex-1">{t(o)}</span>{chosen[q] === o && <Check className="size-4 text-teal" aria-hidden />}</label>)}</div>
          </fieldset>
        ))}
        <label className={cx(row(agreed), "mt-6 !items-start !py-3")}><input type="checkbox" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setSent(false); }} className="mt-0.5 size-5 shrink-0 accent-[#1f5647]" /><span>{t("agree")}</span></label>
        <p className="mt-2.5 text-[13px] leading-relaxed text-muted">{t("agreeText")}</p>
        <div className="mt-5"><PrimaryButton disabled={!agreed || Object.keys(chosen).length < 3} onClick={() => setSent(true)}>{t("send")}</PrimaryButton></div>
        <div role="status">{sent && <p className="mt-4 rounded-xl bg-sage px-4 py-3 text-[14px] leading-relaxed">{t("done")}</p>}</div>
      </div>
    </>
  );
}
