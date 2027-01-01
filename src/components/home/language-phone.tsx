"use client";
import { useTranslations } from "next-intl";
import { localeInfo, type Locale } from "@/i18n/locales";
import { useDemo } from "@/prototype/store";
import { DeviceFrame } from "../phone";
import { Mark } from "../brand";

const greetings: [Locale, string][] = [["en", "Hello"], ["fr", "Bonjour"], ["es", "Hola"], ["pt", "Olá"], ["de", "Hallo"], ["hi", "नमस्ते"], ["ar", "مرحبًا"], ["zh", "你好"], ["ja", "こんにちは"]];

/** The second handset chooses the language of the first one. */
export function LanguagePhone() {
  const t = useTranslations("hero");
  const locale = useDemo((s) => s.locale) ?? "en";
  const set = useDemo((s) => s.set);
  return (
    <div className="hidden xl:block" role="group" aria-label={t("languages")}>
      <DeviceFrame screenClassName="bg-[#e9d8ae] text-ink">
        <div className="flex h-full flex-col px-5 pt-5">
          <Mark className="size-11" table="#fffdf8" />
          <p className="mt-4 w-[190px] text-[14px] leading-snug font-medium">{t("languagesHint")}</p>
          <div className="mt-4 flex w-[216px] flex-col">
            {greetings.map(([l, word]) => (
              <button key={l} type="button" lang={localeInfo[l].tag} aria-pressed={locale === l} onClick={() => set({ locale: l })}
                className={`flex min-h-[46px] flex-col items-start justify-center rounded-[10px] ps-2.5 text-start leading-none ${locale === l ? "bg-ink text-white" : "hover:bg-straw-deep/50"}`}>
                <span className="font-serif text-[23px] leading-tight tracking-[-0.02em]">{word}</span><span className="text-[11.5px] leading-tight">{localeInfo[l].native}</span>
              </button>
            ))}
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
