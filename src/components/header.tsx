"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { Wordmark } from "./brand";
import { ThemeToggle } from "./theme-toggle";
import { LanguageMenu } from "./language-menu";

export const mainNav = [["/vision", "vision"], ["/app", "app"], ["/network", "network"], ["/for-charities", "charities"], ["/founder", "about"]] as const;
const more = [["/events", "events"], ["/faq", "faq"], ["/contact", "contact"]] as const;

export function Header() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`cinema sticky top-0 z-50 ${pathname === "/" && !scrolled ? "!bg-transparent" : "!bg-ground/95 backdrop-blur-xl"} transition-[border-color] ${scrolled ? "border-b border-line" : "border-b border-transparent"}`}>
      <div className="wrap flex h-20 items-center gap-3">
        <Link href="/" className="me-auto"><Wordmark /></Link>
        <nav aria-label={t("main")} className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {mainNav.map(([href, key]) => {
              const on = pathname.startsWith(href);
              return <li key={href}><Link href={href} aria-current={on ? "page" : undefined} className={`inline-flex min-h-11 items-center px-2.5 text-[14.5px] whitespace-nowrap transition-colors hover:text-ink ${on ? "text-ink underline decoration-gold decoration-2 underline-offset-8" : "text-charcoal"}`}>{t(key)}</Link></li>;
            })}
          </ul>
        </nav>
        <LanguageMenu className="max-sm:hidden" />
        <ThemeToggle />
        <Link href="/get-involved" className="btn btn-ink !min-h-11 !px-4 !text-[15px] whitespace-nowrap max-md:!hidden">{t("cta")}</Link>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger aria-label={t("open")} className="grid size-11 place-items-center rounded-lg hover:bg-sage xl:hidden"><Menu className="size-6" aria-hidden /></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Content aria-describedby={undefined} className="cinema fixed inset-0 z-[70] flex flex-col overflow-y-auto outline-none">
              <div className="wrap flex h-20 shrink-0 items-center"><Dialog.Title className="me-auto"><Wordmark /></Dialog.Title><Dialog.Close aria-label={t("close")} className="grid size-11 place-items-center rounded-lg hover:bg-sage"><X className="size-6" aria-hidden /></Dialog.Close></div>
              <nav aria-label={t("main")} className="wrap flex-1 pt-4">
                <ul>{[...mainNav, ...more].map(([href, key]) => <li key={href} className="border-b border-line"><Link href={href} onClick={() => setOpen(false)} aria-current={pathname.startsWith(href) ? "page" : undefined} className="flex min-h-15 items-center font-serif text-[2rem] tracking-[-0.03em]">{t(key)}</Link></li>)}</ul>
              </nav>
              <div className="wrap flex flex-col gap-3 py-8"><Link href="/get-involved" onClick={() => setOpen(false)} className="btn btn-ink">{t("cta")}</Link><LanguageMenu className="justify-center border border-line" /></div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
