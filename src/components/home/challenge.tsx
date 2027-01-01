"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

/* Positions for the scattered view, in percent and degrees. */
const slips = [
  { key: "group", x: 2, y: 3, r: -3 }, { key: "leaflet", x: 50, y: 0, r: 2 }, { key: "post", x: 27, y: 21, r: -1.5 }, { key: "newsletter", x: 54, y: 37, r: 3 },
  { key: "chat", x: 0, y: 43, r: 1.5 }, { key: "pdf", x: 46, y: 63, r: -2.5 }, { key: "talk", x: 6, y: 75, r: -1 },
] as const;

export function Challenge() {
  const t = useTranslations("challenge");
  const [together, setTogether] = useState(false);
  const reduced = useReducedMotion();
  return (
    <section className="day">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 pb-20 lg:grid-cols-[5fr_7fr] lg:gap-24 lg:pb-36">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="h2 settle">{t("title")}</h2>
          <p className="lead mt-6">{t("text")}</p>
          <p className="mt-5 text-muted">{t.rich("evidence", { link: (c) => <a className="link" href="https://www.nhs.uk/conditions/stammering/" target="_blank" rel="noreferrer">{c}</a> })}</p>
        </div>
        <div>
          <div role="group" aria-label={t("toggle")} className="flex gap-7 border-b border-line">
            {[false, true].map((v) => <button key={String(v)} type="button" aria-pressed={together === v} onClick={() => setTogether(v)} className="tab min-h-11 text-[15px]">{t(v ? "together" : "today")}</button>)}
          </div>
          <LayoutGroup>
            <ul className={`relative mt-6 min-h-[540px] sm:min-h-[480px] ${together ? "flex flex-col" : ""}`}>
              {slips.map((s, i) => (
                <motion.li key={s.key} layout={reduced ? false : "position"} transition={{ duration: 0.55, ease: [0.3, 0.7, 0.2, 1], delay: reduced ? 0 : i * 0.03 }}
                  className={together ? "flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line py-[0.95rem]" : "absolute w-[48%] hyphens-auto break-words bg-paper p-3.5 shadow-[0_1px_2px_rgb(60_50_30/0.14),0_22px_34px_-18px_rgb(60_50_30/0.34)] sm:w-[44%] sm:p-5"}
                  style={together ? undefined : { insetInlineStart: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg` }}>
                  <span className="block font-serif text-[1.3rem] leading-[1.15] tracking-[-0.02em] max-sm:text-[1.05rem]">{t(`slips.${s.key}.what`)}</span>
                  <span className="block text-[14px] leading-snug text-muted max-sm:text-[13px]">{t(`slips.${s.key}.where`)}</span>
                </motion.li>
              ))}
            </ul>
          </LayoutGroup>
          <p className="mt-4 text-[14px] text-muted" aria-live="polite">{t(together ? "togetherNote" : "todayNote")}</p>
        </div>
      </div>
    </section>
  );
}
