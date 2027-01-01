"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";

/** Runs before the page is drawn, so a saved choice never flashes. */
export const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch{}`;

const watch = (changed: () => void) => { const seen = new MutationObserver(changed); seen.observe(document.documentElement, { attributeFilter: ["data-theme"] }); return () => seen.disconnect(); };
export const useLightTheme = () => useSyncExternalStore(watch, () => document.documentElement.dataset.theme === "light", () => false);

export function ThemeToggle() {
  const t = useTranslations("nav");
  const flip = () => {
    const root = document.documentElement;
    const light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch { /* Private windows may refuse storage. The switch still works. */ }
  };
  return <button type="button" onClick={flip} aria-label={t("theme")} title={t("theme")} className="grid size-11 place-items-center rounded-full border border-line hover:bg-sage"><Sun className="theme-sun size-[18px]" aria-hidden /><Moon className="theme-moon size-[18px]" aria-hidden /></button>;
}
