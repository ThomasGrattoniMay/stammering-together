"use client";
import { useTranslations } from "next-intl";
import { localeInfo, type Locale } from "@/i18n/locales";
import { useDemo } from "@/prototype/store";
import { DeviceFrame } from "../phone";
import { Mark } from "../brand";

const greetings: [Locale, string][] = [["en", "Hello"], ["fr", "Bonjour"], ["es", "Hola"], ["pt", "Olá"], ["de", "Hallo"], ["it", "Ciao"], ["nl", "Hallo"], ["sv", "Hej"], ["pl", "Cześć"], ["tr", "Merhaba"], ["af", "Hallo"], ["sw", "Habari"], ["ha", "Sannu"], ["zu", "Sawubona"], ["am", "ሰላም"], ["ar", "مرحبًا"], ["fa", "سلام"], ["ur", "السلام علیکم"], ["hi", "नमस्ते"], ["ne", "नमस्ते"], ["bn", "নমস্কার"], ["ta", "வணக்கம்"], ["id", "Halo"], ["ms", "Helo"], ["fil", "Kumusta"], ["vi", "Xin chào"], ["th", "สวัสดี"], ["zh", "你好"], ["ja", "こんにちは"], ["ko", "안녕하세요"]];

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
          <div className="scroll-quiet mt-4 -me-2 flex min-h-0 w-[224px] flex-1 flex-col overflow-y-auto pb-10">
            {greetings.map(([l, word]) => (
              <button key={l} type="button" lang={localeInfo[l].tag} aria-pressed={locale === l} onClick={() => set({ locale: l })}
                className={`flex min-h-[46px] shrink-0 flex-col items-start justify-center rounded-[10px] ps-2.5 text-start leading-none ${locale === l ? "bg-ink text-white" : "hover:bg-straw-deep/50"}`}>
                <span className="font-serif text-[23px] leading-tight tracking-[-0.02em]">{word}</span><span className="text-[11.5px] leading-tight">{localeInfo[l].native}</span>
              </button>
            ))}
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
}
