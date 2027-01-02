"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, NextIntlClientProvider, useTranslations, type AbstractIntlMessages } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Compass, House, MessageCircle, UserRound, UsersRound } from "lucide-react";
import { localeInfo, type Locale } from "@/i18n/locales";
import { siteConfig } from "@/config/site";
import en from "@/messages/app/en.json";
import { useDemo, tabs, type Screen, type Tab } from "./store";
import { cx } from "./ui";
import { DiscoverScreen, EventScreen, OrganisationScreen, ResourceScreen, SearchScreen } from "./screens-discover";
import { CommunityScreen, ConversationScreen, HomeScreen, MessagesScreen, NotificationsScreen, PeerScreen, ProfileScreen, ThreadScreen } from "./screens-social";
import { ShareScreen, StoryScreen } from "./screens-stories";
import { SupportScreen } from "./screens-support";

const icons: Record<Tab, typeof House> = { home: House, discover: Compass, community: UsersRound, messages: MessageCircle, profile: UserRound };

function renderScreen(s: Screen) {
  switch (s.screen) {
    case "home": return <HomeScreen />;
    case "discover": return <DiscoverScreen view={s.view} />;
    case "community": return <CommunityScreen view={s.view} />;
    case "messages": return <MessagesScreen />;
    case "profile": return <ProfileScreen />;
    case "search": return <SearchScreen />;
    case "notifications": return <NotificationsScreen />;
    case "support": return <SupportScreen />;
    case "organisation": return <OrganisationScreen id={s.id} />;
    case "event": return <EventScreen id={s.id} />;
    case "resource": return <ResourceScreen id={s.id} />;
    case "thread": return <ThreadScreen id={s.id} />;
    case "story": return <StoryScreen id={s.id} />;
    case "share": return <ShareScreen />;
    case "peer": return <PeerScreen id={s.id} />;
    case "conversation": return <ConversationScreen id={s.id} />;
  }
}

function Shell() {
  const t = useTranslations("tabs");
  const locale = useLocale() as Locale;
  const rtl = localeInfo[locale].dir === "rtl";
  const { tab, stacks, motion: direction } = useDemo();
  const selectTab = useDemo((s) => s.selectTab);
  const reduced = useReducedMotion();
  const stack = stacks[tab];
  const current = stack[stack.length - 1]!;
  const key = `${tab}:${stack.length}:${current.screen}:${"id" in current ? current.id : ""}`;
  const root = useRef<HTMLDivElement>(null);

  /* When a screen change removes the control that was focused, keep focus inside the phone. */
  const lastKey = useRef(key);
  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    const el = root.current;
    if (el?.dataset.active === "true" && (!document.activeElement || document.activeElement === document.body || !el.contains(document.activeElement))) el.querySelector<HTMLElement>("[data-phone-scroll]:last-of-type")?.focus({ preventScroll: true });
  }, [key]);

  const sign = (direction === "push" ? 1 : -1) * (rtl ? -1 : 1);
  const slide = !reduced && direction !== "none";
  return (
    <div ref={root} dir={rtl ? "rtl" : "ltr"} lang={localeInfo[locale].tag} className="app-surface flex h-full flex-col bg-app text-ink"
      onFocusCapture={(e) => { e.currentTarget.dataset.active = "true"; }} onPointerDownCapture={(e) => { e.currentTarget.dataset.active = "true"; }}
      onBlurCapture={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) e.currentTarget.dataset.active = "false"; }}>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={sign}>
          <motion.div key={key} data-phone-scroll tabIndex={-1}
            className="absolute inset-0 flex flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-app outline-none *:shrink-0 not-has-[.dock]:pb-6"
            initial={slide ? { x: direction === "push" ? `${sign * 100}%` : `${sign * 28}%` } : false}
            animate={{ x: 0 }} exit={slide ? { x: direction === "push" ? `${sign * -28}%` : `${sign * -100}%`, zIndex: direction === "pop" ? 1 : 0 } : { opacity: 1, transition: { duration: 0 } }}
            transition={{ type: "tween", ease: [0.32, 0.72, 0, 1], duration: 0.34 }}>
            {renderScreen(current)}
          </motion.div>
        </AnimatePresence>
      </div>
      <nav aria-label={siteConfig.name} className="grid shrink-0 grid-cols-5 border-t border-line bg-white px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        {tabs.map((x) => {
          const Icon = icons[x];
          const on = tab === x;
          return (
            <button key={x} type="button" aria-current={on ? "page" : undefined} onClick={() => selectTab(x)} className={cx("flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg text-[10.5px] leading-none font-medium", on ? "text-ink" : "text-muted hover:text-ink")}>
              <Icon className={cx("size-[21px]", on && "fill-straw")} strokeWidth={on ? 2.1 : 1.8} aria-hidden /><span className={cx("py-0.5 whitespace-nowrap", t(x).length > 5 && "text-[9.6px] tracking-[-0.02em]")}>{t(x)}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

/** The prototype application. It carries its own language, separate from the page around it. */
export function PrototypeApp() {
  const pageLocale = useLocale() as Locale;
  const chosen = useDemo((s) => s.locale);
  const wanted = chosen ?? pageLocale;
  const [loaded, setLoaded] = useState<{ locale: Locale; messages: AbstractIntlMessages }>({ locale: "en", messages: en });

  useEffect(() => { if (!useDemo.getState().locale) useDemo.getState().set({ locale: pageLocale }); }, [pageLocale]);
  useEffect(() => {
    let current = true;
    import(`../messages/app/${wanted}.json`).then((m) => { if (current) setLoaded({ locale: wanted, messages: m.default }); });
    return () => { current = false; };
  }, [wanted]);

  return <NextIntlClientProvider locale={loaded.locale} messages={loaded.messages} timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}><Shell /></NextIntlClientProvider>;
}
