"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { people, personById, type Person } from "@/data/stories";
import { localeInfo, type Locale } from "@/i18n/locales";
import { useMediaQuery, useNames, useNearViewport } from "@/lib/hooks";
import { withBase } from "@/config/site";
import { useDemo, type Screen } from "@/prototype/store";
import { createVoicesScene, gathering, isWide, portraitBox, ringBox, tileIds, type TileId, type View } from "./voices-scene";

/** Opens a screen on the phone further down this page, and takes the visitor to it. */
function openInApp(screen: Screen) {
  useDemo.getState().open(screen);
  const phone = document.querySelector('#tour [data-testid="phone"]') ?? document.getElementById("tour");
  phone?.scrollIntoView({ block: "center", behavior: "instant" });
}

/**
 * Many voices, one community. The page scrolls from one portrait, to a wall of them, to the ring of the
 * StamConnect mark. Any portrait can be chosen on the way, and opens in place.
 */
export function Voices() {
  const t = useTranslations("voices"), a = useTranslations("app"), model = useTranslations("model");
  const locale = useLocale() as Locale, { dir, tag } = localeInfo[locale], rtl = dir === "rtl";
  const names = useNames(tag);
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [near, isNear] = useNearViewport<HTMLDivElement>("1400px");
  const run = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), sun = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const buttons = useRef<Partial<Record<TileId, HTMLButtonElement | null>>>({});
  const scene = useRef<ReturnType<typeof createVoicesScene> | null>(null);
  const view = useRef<View>({ progress: 0, selected: null, hovered: null, rtl, still: false, top: 72 });
  const opened = useRef(0);
  const [selected, setSelected] = useState<TileId | null>(null);
  const [hovered, setHovered] = useState<TileId | null>(null);
  const [scrolled, setScrolled] = useState(0);
  /** 0 one person, 1 experiences, 2 countries and languages, 3 the ring. */
  const act = still ? 3 : scrolled;

  useEffect(() => {
    if (!isNear || !canvas.current) return;
    const s = createVoicesScene(canvas.current, (id, { x, y, w, h, shown, ring }) => {
      const b = buttons.current[id]; if (!b) return;
      const grip = ring > 0.5 ? 0.8 : 1; // neighbours in the ring overlap at the corners
      b.style.transform = `translate(${x + (w * (1 - grip)) / 2}px, ${y + (h * (1 - grip)) / 2}px)`; b.style.width = `${w * grip}px`; b.style.height = `${h * grip}px`;
      b.style.pointerEvents = shown > 0.5 ? "auto" : "none"; b.style.setProperty("--label", String(Math.max(0, shown - ring * 3)));
    }, (x, y, r, shown) => { const d = sun.current; if (!d) return; d.style.transform = `translate(${x - r}px, ${y - r}px)`; d.style.width = d.style.height = `${r * 2}px`; d.style.opacity = String(Math.max(0, shown * 2 - 1)); });
    scene.current = s; s.set({ ...view.current });
    return () => { s.destroy(); scene.current = null; };
  }, [isNear]);

  useEffect(() => {
    const update = () => {
      const el = stage.current!, box = run.current!.getBoundingClientRect(), w = el.clientWidth, h = el.clientHeight, length = box.height - h;
      const progress = still ? 1 : length > 0 ? Math.min(1, Math.max(0, -box.top / length)) : 0, top = document.querySelector("header")?.clientHeight ?? 72;
      view.current = { progress, selected, hovered, rtl, still, top }; scene.current?.set({ ...view.current });
      const p = portraitBox(w, h, top, rtl), r = ringBox(w, h, top, rtl), wide = isWide(w, h);
      el.dataset.wide = String(wide); el.dataset.beside = String(r.beside);
      for (const [k, v] of Object.entries({ "--top": top, "--side": wide ? (rtl ? w - p.x : p.x + p.w) : 0, "--under": wide ? top : p.y + p.h, "--ring-end": r.y + r.r, "--free": r.beside ? w - 2 * r.r - 20 : w / 2 - r.r })) el.style.setProperty(k, `${v}px`);
      setScrolled(progress > gathering + 0.15 ? 3 : progress > 0.36 ? 2 : progress > 0.14 ? 1 : 0);
      if (selected && !still && Math.abs(progress - opened.current) > 0.14) setSelected(null); // scrolling on puts the portrait back
    };
    update();
    const resized = new ResizeObserver(update); resized.observe(stage.current!);
    window.addEventListener("scroll", update, { passive: true });
    return () => { resized.disconnect(); window.removeEventListener("scroll", update); };
  }, [selected, hovered, still, rtl, isNear]);

  /** The portraits cannot take the focus until the story has closed, so it is handed back afterwards. */
  const giveBack = useRef<TileId | null>(null);
  useEffect(() => {
    if (selected) panel.current?.focus({ preventScroll: true });
    else if (giveBack.current) { buttons.current[giveBack.current]?.focus({ preventScroll: true }); giveBack.current = null; }
  }, [selected]);

  /** The keyboard reaches the portraits before the scroll does, so bring the finished ring into view. */
  const settle = () => {
    const box = run.current!.getBoundingClientRect(), length = box.height - stage.current!.clientHeight, now = -box.top / length;
    if (!still && (now < gathering || now > 1)) window.scrollTo({ top: window.scrollY + box.top + length * 0.96, behavior: "instant" });
  };
  const choose = (id: TileId, keyboard: boolean) => {
    if (keyboard) settle();
    const box = run.current!.getBoundingClientRect(), length = box.height - stage.current!.clientHeight;
    opened.current = still || length <= 0 ? 1 : Math.min(1, Math.max(0, -box.top / length)); setHovered(null); setSelected(id);
  };
  const close = () => { giveBack.current = selected; setSelected(null); setHovered(null); };
  const step = (by: number) => setSelected(tileIds[(tileIds.indexOf(selected!) + by + tileIds.length) % tileIds.length]!);

  const where = (p: Person) => `${names.country(p.country)} · ${p.languages.map(names.language).join(", ")}`;
  const person = selected && selected !== "yours" ? personById.get(selected) : undefined;
  const pointed = hovered && hovered !== "yours" ? personById.get(hovered) : undefined;
  const line = (on: boolean) => ({ className: "voices-line", "data-on": on || undefined });

  return (
    <section id="voices" className="voices night" aria-labelledby="voices-title">
      <div ref={run} className="voices-run">
        <div ref={stage} className="voices-stage" data-act={act} data-open={selected ? "" : undefined} onKeyDown={(e) => { if (e.key === "Escape" && selected) { e.stopPropagation(); close(); } }}>
          <div ref={near} className="absolute inset-0"><canvas ref={canvas} role="img" aria-label={t("alt")} className="size-full" /></div>

          <div className="voices-words" inert={selected ? true : undefined}>
            <div {...line(act === 0)}><p lang={people[0]!.languages[0]} className="voices-hello">{people[0]!.greeting}</p></div>
            <h2 id="voices-title" className="voices-title h2" data-small={act > 0 || undefined}>{t.rich("title", { a: (c) => <span className="accent">{c}</span> })}</h2>
            <p {...line(act === 1)}><span className="h2">{t("experiences")}</span></p>
            <p {...line(act === 2)}><span className="h2 block">{t("countries")}</span><span className="h2 accent block">{t("languages")}</span></p>
            <div {...line(act === 3)}><p className="text-[16px] leading-relaxed text-charcoal lg:text-[17px]">{t("hint")}</p></div>
          </div>
          <div className="voices-aside voices-line" data-on={(act === 3 && !selected) || undefined}><p className="font-serif text-[1.3rem] leading-snug tracking-[-0.015em]">{t("invite")}</p></div>
          <p className="voices-note">{t("note")}</p>
          <div ref={sun} className="voices-sun" aria-hidden={act < 3}>
            {pointed
              ? <p key={pointed.id} className="voices-in"><span className="voices-sun-hello"><bdi lang={pointed.languages[0]}>{pointed.greeting}</bdi></span><span className="voices-sun-name">{pointed.name}, {names.country(pointed.country)}</span></p>
              : <p key="shared" className="voices-in voices-sun-line">{t("shared")}</p>}
          </div>

          <div className="voices-tiles" inert={selected ? true : undefined}>
            {tileIds.map((id) => {
              const who = personById.get(id);
              return (
                <button key={id} ref={(b) => { buttons.current[id] = b; }} type="button" aria-label={who ? `${who.name}, ${names.country(who.country)}` : t("invite")} onClick={(e) => choose(id, e.detail === 0)}
                  onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { settle(); setHovered(id); } }} onBlur={() => setHovered(null)} onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(id)} onPointerLeave={() => setHovered(null)} className="voices-tile">
                  {who && <span aria-hidden className="voices-label"><span className="voices-label-hello"><bdi lang={who.languages[0]}>{who.greeting}</bdi></span><span className="voices-label-name">{who.name}, {names.country(who.country)}</span></span>}
                </button>
              );
            })}
          </div>

          <div ref={panel} tabIndex={-1} role="region" aria-label={person?.name ?? t("invite")} className="voices-panel" hidden={!selected}>
            {selected && (
              <div key={selected} className="voices-story">
                {person ? (
                  <>
                    <p className="voices-hello"><bdi lang={person.languages[0]}>{person.greeting}</bdi></p>
                    <h3 className="mt-3 text-[17px] font-semibold"><bdi>{person.name}</bdi> <span className="font-normal text-muted">{where(person)}</span></h3>
                    <blockquote className="voices-quote">{a(`stories.quotes.${person.id}`)}</blockquote>
                    <p className="voices-topics">{person.topics.map((x) => a(x as "events.title")).join(" · ")}</p>
                    <button type="button" onClick={() => openInApp({ screen: "story", id: person.id })} className="btn btn-gold mt-6">{t("read", { name: person.name })}</button>
                    <p className="voices-fiction">{a("stories.sample")}</p>
                  </>
                ) : (
                  <>
                    <p className="voices-quote !mt-0">{t("invite")}</p>
                    <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-charcoal">{t("inviteText")}</p>
                    <button type="button" onClick={() => openInApp({ screen: "share" })} className="btn btn-gold mt-6">{t("inviteCta")}</button>
                  </>
                )}
              </div>
            )}
            <div className="voices-controls">
              <button type="button" onClick={() => step(-1)} aria-label={t("previous")} className="voices-arrow"><ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden /></button>
              <button type="button" onClick={() => step(1)} aria-label={t("next")} className="voices-arrow"><ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden /></button>
              <button type="button" onClick={close} className="ms-2 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium underline-offset-4 hover:underline"><X className="size-4" aria-hidden />{t("close")}</button>
            </div>
          </div>
        </div>
      </div>
      <details className="voices-list wrap">
        <summary>{model("list")}</summary>
        <ul>{people.map((p) => (
          <li key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={withBase(`/people/${p.id}-s.webp`)} alt="" width={72} height={90} loading="lazy" />
            <div><p className="font-serif text-[1.3rem]"><bdi lang={p.languages[0]}>{p.greeting}</bdi></p><p className="text-[15px]"><b className="font-semibold">{p.name}</b> <span className="text-muted">{where(p)}</span></p><p className="mt-1.5 text-charcoal">{a(`stories.quotes.${p.id}`)}</p></div>
          </li>
        ))}</ul>
        <p className="pb-10 text-[15px] text-muted">{t("note")} {t("inviteText")}</p>
      </details>
      <noscript><style>{`.voices-run{height:auto!important}.voices-stage{display:none!important}`}</style></noscript>
    </section>
  );
}
