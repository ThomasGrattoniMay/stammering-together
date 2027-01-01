"use client";
import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { organisations } from "@/data/organisations";
import { regions } from "@/data/countries";
import type { SupportNeed, SupportRequest } from "@/data/types";
import { suggestOrganisations, type SupportMatch } from "@/lib/filters";
import { useDemo } from "./store";
import { cx, Empty, Monogram, Note, PrimaryButton, TopBar, useLocalNames } from "./ui";

const needs: SupportNeed[] = ["peers", "charity", "group", "parents", "education", "employment", "therapy", "guidance", "unsure"];
const languageOptions = ["en", "fr", "es", "pt", "de", "hi", "ar", "zh", "ja", "sw"];
const TOTAL = 7;

/** Steps: 0 opening, 1 to 7 questions, 8 results. */
export function SupportScreen() {
  const t = useTranslations("support");
  const tr = useTranslations();
  const names = useLocalNames();
  const uid = useId();
  const { step, answers, sentTo } = useDemo((s) => s.support);
  const { answerSupport, supportStep, set } = useDemo.getState();

  if (step === 0) return (
    <>
      <TopBar title={t("title")} />
      <div className="px-5 pt-8">
        <p className="font-serif text-[27px] leading-[1.2] text-balance">{t("opening")}</p>
        <p className="mt-6 rounded-xl bg-straw-soft px-4 py-3 text-[13.5px] leading-relaxed">{t("notLive")}</p>
        <div className="mt-6"><PrimaryButton onClick={() => supportStep(1)}>{t("start")}</PrimaryButton></div>
      </div>
      <Note>{tr("profile.notEmergency")}</Note>
    </>
  );

  const pick = <K extends keyof SupportRequest>(key: K, options: { value: NonNullable<SupportRequest[K]>; label: string }[]) => (
    <div role="radiogroup" aria-labelledby={`${uid}-q`} className="mt-5 space-y-2">
      {options.map((o) => {
        const on = answers[key] === o.value;
        return (
          <label key={String(o.value)} className={cx("flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-2 text-[15px] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal", on ? "border-teal bg-sage font-medium" : "border-line bg-white hover:border-teal")}>
            <input type="radio" name={`${uid}-${key}`} className="sr-only" checked={on} onChange={() => answerSupport({ [key]: o.value } as Partial<SupportRequest>)} />
            <span className="flex-1">{o.label}</span>{on && <Check className="size-4 text-teal" aria-hidden />}
          </label>
        );
      })}
    </div>
  );

  const steps = [
    { key: "who", q: t("who"), body: pick("who", [{ value: "me", label: t("me") }, { value: "someone", label: t("someone") }]) },
    { key: "need", q: t("need"), body: pick("need", needs.map((n) => ({ value: n, label: tr(`need.${n}`) }))) },
    { key: "age", q: t("age"), body: pick("age", (["children", "teens", "adults"] as const).map((a) => ({ value: a, label: tr(`age.${a}`) }))) },
    { key: "language", q: t("language"), body: pick("language", languageOptions.map((l) => ({ value: l, label: names.language(l) }))) },
    { key: "region", q: t("region"), body: pick("region", regions.map((r) => ({ value: r, label: tr(`region.${r}`) }))) },
    { key: "mode", q: t("mode"), body: pick("mode", [{ value: "online", label: tr("common.online") }, { value: "in-person", label: tr("common.in-person") }, { value: "either", label: t("either") }]) },
    { key: "contact", q: t("contact"), body: pick("contact", (["text", "email", "video"] as const).map((c) => ({ value: c, label: t(c) }))) },
  ] as const;

  const current = steps[step - 1];
  if (current) return (
    <>
      <TopBar title={t("title")} />
      <div className="flex flex-1 flex-col px-5 pt-4">
        <p className="text-[12.5px] text-muted">{t("step", { n: step, total: TOTAL })}</p>
        <div className="mt-2 flex gap-1" aria-hidden>{steps.map((s, i) => <span key={s.key} className={cx("h-1 flex-1 rounded-full", i < step ? "bg-teal" : "bg-line")} />)}</div>
        <h3 id={`${uid}-q`} className="mt-5 text-[22px] leading-tight font-semibold tracking-tight text-balance">{current.q}</h3>
        {current.body}
        <div className="dock sticky bottom-0 mt-auto flex gap-2 bg-app pt-4 pb-3">
          {step > 1 && <button type="button" onClick={() => supportStep(step - 1)} className="min-h-12 rounded-xl border border-ink/25 bg-white px-4 text-[15px] font-medium">{tr("common.back")}</button>}
          <PrimaryButton disabled={!answers[current.key]} onClick={() => supportStep(step + 1)}>{tr("common.next")}</PrimaryButton>
        </div>
      </div>
    </>
  );

  const found = suggestOrganisations(answers, organisations);
  return (
    <>
      <TopBar title={t("title")} />
      <div className="px-5 pt-4">
        <h3 className="text-[23px] font-semibold tracking-tight">{t("results")}</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">{t("notLive")}</p>
        {found.length === 0 ? <Empty>{t("noMatch")}</Empty> : <ul className="mt-4 space-y-3">{found.map((m) => <li key={m.organisation.id}><Suggestion match={m} sent={sentTo === m.organisation.id} onSend={() => set({ support: { step, answers, sentTo: m.organisation.id } })} /></li>)}</ul>}
        <div className="mt-5"><PrimaryButton tone="quiet" onClick={() => supportStep(0)}>{t("again")}</PrimaryButton></div>
      </div>
    </>
  );
}

function Suggestion({ match: { organisation: o, reasons }, sent, onSend }: { match: SupportMatch; sent: boolean; onSend: () => void }) {
  const t = useTranslations("support");
  const tr = useTranslations();
  const names = useLocalNames();
  const push = useDemo((s) => s.push);
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <button type="button" onClick={() => push({ screen: "organisation", id: o.id })} className="flex w-full items-center gap-3 text-start">
        <Monogram name={o.name} size={40} /><span className="text-[15px] leading-tight font-semibold hover:underline"><bdi>{o.name}</bdi><span className="block text-[12.5px] font-normal text-muted">{o.country && names.country(o.country)} · {tr("common.sample")}</span></span>
      </button>
      <p className="mt-3 text-[12.5px] font-semibold">{t("why")}</p>
      <ul className="mt-1 space-y-0.5 text-[13.5px]">{reasons.map((r) => <li key={r} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden />{t(`reason.${r}`)}</li>)}</ul>
      <p className="mt-3 text-[13px] text-muted">{o.support.map((s) => tr(`supportType.${s}`)).join(" · ")}</p>
      {!o.acceptsEnquiries ? <p className="mt-3 text-[13px] font-medium text-clay-ink">{tr("org.notAccepting")}</p>
        : sent ? <p role="status" className="mt-3 rounded-xl bg-sage px-3.5 py-3 text-[13.5px] leading-relaxed">{t("sent", { name: o.name })}</p>
        : !open ? <div className="mt-3"><PrimaryButton onClick={() => setOpen(true)}>{tr("org.enquire")}</PrimaryButton></div>
        : (
          <div className="mt-3 border-t border-line pt-3 text-[13.5px] leading-relaxed">
            <p><strong className="font-semibold">{t("share")}</strong><br />{t("shareText")}</p>
            <p className="mt-2"><strong className="font-semibold">{t("then")}</strong><br />{t("thenText")}</p>
            <label className="my-3 flex cursor-pointer items-start gap-3"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-teal" />{t("consent", { name: o.name })}</label>
            <PrimaryButton disabled={!consent} onClick={onSend}>{t("send")}</PrimaryButton>
          </div>
        )}
    </div>
  );
}
