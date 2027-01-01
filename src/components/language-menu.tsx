"use client";
import { useLocale, useTranslations } from "next-intl";
import { DropdownMenu } from "radix-ui";
import { Check, Languages } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/routing";
import { localeInfo, locales, type Locale } from "@/i18n/locales";
import { useDemo } from "@/prototype/store";

export function LanguageMenu({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const choose = (next: string) => {
    useDemo.getState().set({ locale: next as Locale });
    router.replace(pathname, { locale: next as Locale, scroll: false });
  };
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger aria-label={`${t("language")}: ${localeInfo[locale].native}`} className={`inline-flex min-h-11 items-center gap-2 rounded-[2px] px-2.5 text-[15px] font-medium hover:bg-sage ${className ?? ""}`}>
        <Languages className="size-[18px]" aria-hidden />{localeInfo[locale].native}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={6} className="z-[70] max-h-[min(36rem,var(--radix-dropdown-menu-content-available-height))] min-w-52 overflow-y-auto rounded-[3px] border border-line bg-paper p-1.5 text-[15px] shadow-[0_12px_32px_-12px_rgb(20_43_58/0.3)]">
          <DropdownMenu.RadioGroup value={locale} onValueChange={choose}>
            {locales.map((l) => <DropdownMenu.RadioItem key={l} value={l} lang={localeInfo[l].tag} className="menu-item justify-between"><bdi>{localeInfo[l].native}</bdi><DropdownMenu.ItemIndicator><Check className="size-4 text-teal" aria-hidden /></DropdownMenu.ItemIndicator></DropdownMenu.RadioItem>)}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
