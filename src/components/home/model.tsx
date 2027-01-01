"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { arc } from "../brand";

const seats = [
  { key: "organisations", at: -90, span: 48 }, { key: "events", at: -38, span: 40 }, { key: "resources", at: 10, span: 42 }, { key: "services", at: 60, span: 44 },
  { key: "people", at: 114, span: 50 }, { key: "families", at: 168, span: 44 }, { key: "peers", at: 219, span: 42 },
] as const;

/** The round table: everyone keeps their own seat, and the platform is only the table. */
export function Model() {
  const t = useTranslations("model");
  const [active, setActive] = useState<(typeof seats)[number]["key"]>("organisations");
  return (
    <section className="on-dark bg-ink py-20 text-white lg:py-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-16">
        <div className="lg:order-2">
          <h2 className="h2">{t.rich("title", { a: (c) => <span className="accent">{c}</span> })}</h2>
          <p className="lead mt-6 !text-white/85">{t("text")}</p>
          <div className="mt-8 border-t border-white/25">
            {seats.map((s) => {
              const on = s.key === active;
              return (
                <div key={s.key} className="border-b border-white/25">
                  <button type="button" aria-expanded={on} onClick={() => setActive(s.key)} className={`flex min-h-12 w-full items-center gap-3 py-2 text-start font-semibold ${on ? "text-straw" : "hover:text-straw"}`}>{t(`seats.${s.key}.name`)}</button>
                  {on && <p className="max-w-lg pb-4 text-[16px] text-white/85">{t(`seats.${s.key}.text`)}</p>}
                </div>
              );
            })}
          </div>
        </div>
        <svg viewBox="-200 -200 400 400" className="mx-auto w-full max-w-[540px] select-none" role="img" aria-label={t("alt")}>
          <circle r="96" fill="var(--straw)" />
          <foreignObject x="-74" y="-60" width="148" height="120"><div className="grid h-full place-items-center text-center text-[16px] leading-[1.25] font-semibold tracking-tight text-ink">{t("centre")}</div></foreignObject>
          {seats.map((s) => {
            const on = s.key === active;
            return (
              <g key={s.key} onClick={() => setActive(s.key)} className="cursor-pointer">
                <path d={arc(152, s.at - s.span / 2 + 10, s.at + s.span / 2 - 10)} fill="none" strokeLinecap="round" strokeWidth={on ? 54 : 44} stroke={on ? "#fff" : "var(--teal-2)"} className="transition-all duration-300" />
                <path d={arc(118, s.at - 2, s.at + 2)} stroke={on ? "#fff" : "transparent"} strokeWidth="14" className="transition-colors" />
                <foreignObject x={152 * Math.cos((s.at * Math.PI) / 180) - 46} y={152 * Math.sin((s.at * Math.PI) / 180) - 22} width="92" height="44" className="pointer-events-none"><div className={`grid h-full place-items-center text-center text-[12.5px] leading-[1.1] font-semibold ${on ? "text-ink" : "text-white"}`}>{t(`seats.${s.key}.short`)}</div></foreignObject>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
