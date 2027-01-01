"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Pause, Play } from "lucide-react";
import { useDemo, type Screen } from "@/prototype/store";
import { Phone } from "../phone";
import { LanguagePhone } from "./language-phone";

const steps: { key: "discover" | "events" | "library" | "community" | "support" | "languages"; screen: Screen }[] = [
  { key: "discover", screen: { screen: "discover", view: "organisations" } },
  { key: "events", screen: { screen: "event", id: "ev-campus" } },
  { key: "library", screen: { screen: "discover", view: "library" } },
  { key: "community", screen: { screen: "thread", id: "t-phone" } },
  { key: "support", screen: { screen: "support" } },
  { key: "languages", screen: { screen: "thread", id: "t-poem" } },
];
const SECONDS = 7;

/** Optional tour. It only moves by itself after Play, and stops as soon as the phone is touched. */
export function Tour({ headingLevel: H = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const t = useTranslations("tour");
  const [step, setStep] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const open = useDemo((s) => s.open);
  const go = (i: number) => { setStep(i); open(steps[i]!.screen); };
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      const next = (step ?? -1) + 1;
      if (next >= steps.length) setPlaying(false);
      else { setStep(next); open(steps[next]!.screen); }
    }, step === null ? 0 : SECONDS * 1000);
    return () => clearTimeout(id);
  }, [playing, step, open]);
  return (
    <section id="tour" className="emerald overflow-clip py-20 lg:py-32">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          <H className={`${H === "h1" ? "h1" : "h2"} settle`}>{t("title")}</H>
          <p className="lead mt-6 max-w-xl">{t("text")}</p>
          <button type="button" onClick={() => { if (!playing && step === steps.length - 1) setStep(null); setPlaying(!playing); }} className="btn btn-ink mt-8 !min-h-12">
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}{t(playing ? "pause" : "play")}
          </button>
          <ol className="mt-8 border-t border-line">
            {steps.map((s, i) => {
              const on = step === i;
              return (
                <li key={s.key} className="border-b border-line">
                  <button type="button" aria-current={on ? "step" : undefined} onClick={() => { setPlaying(false); go(i); }} className="group flex min-h-14 w-full items-baseline gap-5 py-3 text-start">
                    <span className={`w-5 shrink-0 font-serif text-[1.35rem] ${on ? "text-accent-ink" : "text-muted"}`}>{i + 1}</span>
                    <span><span className={`block font-serif text-[1.55rem] leading-tight tracking-[-0.025em] transition-colors group-hover:text-accent-ink ${on ? "text-accent-ink" : ""}`}>{t(`steps.${s.key}.name`)}</span>{on && <span className="mt-1 block max-w-md text-[16px] text-charcoal">{t(`steps.${s.key}.text`)}</span>}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div onPointerDownCapture={() => setPlaying(false)} onKeyDownCapture={() => setPlaying(false)} className="mx-auto flex items-start"><LanguagePhone /><Phone className="relative z-10 lg:-ms-16 lg:pt-24 xl:ms-[-3rem]" /></div>
      </div>
    </section>
  );
}
