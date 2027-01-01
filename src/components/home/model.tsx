"use client";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useMediaQuery, useNearViewport } from "@/lib/hooks";
import { OpenSeatMark } from "../brand";
import { closing, createTableScene, reveal, seatKeys, type SeatKey, type View } from "./table-scene";

type Given = Exclude<SeatKey, "invitation">;
const given = seatKeys.filter((k): k is Given => k !== "invitation");
/** Where a chair's name sits beside it, so that it never covers the chair or leaves the page. */
const beside: Record<SeatKey, string> = { organisations: "start", events: "start", resources: "below", services: "start", invitation: "start", people: "end", families: "below", peers: "end" };

/**
 * A table without borders. The page scrolls from a detail of the map out to the whole table, seen from
 * directly above, and ends at an empty chair. Every chair can be chosen at any point along the way.
 */
export function Model() {
  const t = useTranslations("model"), nav = useTranslations("nav");
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const wide = useMediaQuery("(min-width: 600px) and (min-aspect-ratio: 11/10)");
  const [near, isNear] = useNearViewport<HTMLDivElement>("1600px");
  const section = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), space = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const buttons = useRef<Partial<Record<SeatKey, HTMLButtonElement | null>>>({});
  const scene = useRef<ReturnType<typeof createTableScene> | null>(null);
  const view = useRef<View>({ progress: 0, selected: null, hovered: null, x: 0, y: 0, half: 1, lean: 0, still: false });
  const [selected, setSelected] = useState<SeatKey | null>(null);
  const [hovered, setHovered] = useState<SeatKey | null>(null);
  /** 0 the map alone, 1 the first line, 2 the second line and the seats, 3 the invitation. */
  const [scrolled, setScrolled] = useState(0);
  const act = still ? 2 : scrolled;

  useEffect(() => {
    if (!isNear || !canvas.current) return;
    const s = createTableScene(canvas.current, (k, x, y, scale) => {
      const b = buttons.current[k]; if (!b) return;
      const size = Math.max(44, scale * 0.52);
      b.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`; b.style.width = b.style.height = `${size}px`;
    });
    scene.current = s; s.set({ ...view.current });
    return () => { s.destroy(); scene.current = null; };
  }, [isNear]);

  useEffect(() => {
    const update = () => {
      const box = section.current!.getBoundingClientRect(), frame = stage.current!.getBoundingClientRect(), room = space.current!.getBoundingClientRect();
      const length = box.height - frame.height, progress = still ? 0.7 : length > 0 ? Math.min(1, Math.max(0, -box.top / length)) : 0;
      view.current = { progress, selected, hovered, still, x: room.left - frame.left + room.width / 2, y: room.top - frame.top + room.height / 2, half: Math.max(86, Math.min(room.width * (wide ? 0.5 : 0.53), room.height * 0.5)), lean: wide ? 0.05 : 0.07 };
      scene.current?.set({ ...view.current });
      const next = progress > closing ? 3 : progress > reveal * (wide ? 0.82 : 0.92) ? 2 : progress > reveal * (wide ? 0.52 : 0.74) ? 1 : 0;
      setScrolled((was) => { if (next === 3 && was !== 3 && was !== 0) setSelected(null); return next; });
    };
    update();
    const resized = new ResizeObserver(update); resized.observe(stage.current!); resized.observe(space.current!);
    window.addEventListener("scroll", update, { passive: true });
    return () => { resized.disconnect(); window.removeEventListener("scroll", update); };
  }, [selected, hovered, still, wide, isNear]);

  /** Someone using the keyboard reaches the chairs before the scroll does, so bring the whole table into view. */
  const settle = () => {
    const box = section.current!.getBoundingClientRect(), length = box.height - stage.current!.clientHeight, now = -box.top / length;
    if (!still && (now < reveal || now > 1)) window.scrollTo({ top: window.scrollY + box.top + length * (reveal + 0.12), behavior: "instant" });
  };
  const choose = (k: SeatKey) => setSelected(selected === k ? null : k);
  const step = (by: number) => { settle(); setSelected(seatKeys[(seatKeys.indexOf(selected ?? (by > 0 ? "peers" : "organisations")) + by + seatKeys.length) % seatKeys.length]!); };
  const inviting = selected === "invitation" || (act === 3 && !selected);
  const nameOf = (k: SeatKey) => (k === "invitation" ? t("invite") : t(`seats.${k}.name`));

  return (
    <section className="table-story day tint" aria-labelledby="table-title">
      <div ref={section} className="table-run">
      <div ref={stage} className="table-stage" data-act={act} data-inviting={inviting || undefined}>
        <div ref={near} className="absolute inset-0"><canvas ref={canvas} role="img" aria-label={t("alt")} className="size-full" /></div>
        <div className="table-layout wrap">
          <div className="table-title">
            <h2 id="table-title" className="h2"><span className="table-line" data-on={act > 0 || undefined}>{t("seat")}</span> <span className="table-line" data-on={act > 1 || undefined}>{t.rich("table", { a: (c) => <span className="accent">{c}</span> })}</span></h2>
            <div className="table-invite" aria-hidden={!inviting}><OpenSeatMark className="mb-3 size-11 lg:mb-7 lg:size-20" /><p className="h2">{t("invite")}</p></div>
          </div>
          <div ref={space} className="table-space" />
          <div className="table-panel" data-on={act > 1 || undefined}>
            <div aria-live="polite" className="table-words">
              {inviting
                ? <div key="invitation" className="table-in"><Link href="/get-involved" className="btn btn-ink">{nav("cta")}</Link></div>
                : selected
                  ? <div key={selected} className="table-in"><h3 className="font-serif text-[1.65rem] leading-[1.1] tracking-[-0.02em] lg:text-[2rem]">{nameOf(selected)}</h3><p className="mt-3 text-[16px] leading-relaxed text-charcoal lg:text-[17px]">{t(`seats.${selected as Given}.text`)}</p><p className="mt-3 border-s-2 border-gold ps-4 text-[16px] leading-relaxed lg:mt-4 lg:text-[17px]">{t(`seats.${selected as Given}.reach`)}</p></div>
                  : <div key="text" className="table-in"><p className="lead max-lg:!text-[1.05rem] max-lg:!leading-[1.5]">{t("text")}</p></div>}
            </div>
            <div className="mt-4 flex items-center gap-1 lg:mt-7">
              <button type="button" onClick={() => step(-1)} aria-label={t("previous")} className="table-arrow -ms-3"><ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden /></button>
              <button type="button" onClick={() => step(1)} aria-label={t("next")} className="table-arrow"><ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden /></button>
              <p className="table-hint ms-2 text-[14.5px] text-charcoal">{t("hint")}</p>
            </div>
          </div>
        </div>
        <div className="table-seats" dir="ltr" data-on={act > 1 || undefined}>
          {seatKeys.map((k) => (
            <button key={k} ref={(b) => { buttons.current[k] = b; }} type="button" aria-pressed={selected === k} aria-label={nameOf(k)} onClick={() => { settle(); choose(k); }}
              onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { settle(); setHovered(k); } }} onBlur={() => setHovered(null)} onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(k)} onPointerLeave={() => setHovered(null)} className="table-seat">
              <span aria-hidden className="table-cue" />
              {k !== "invitation" && <span aria-hidden dir="auto" className={`table-name table-name-${beside[k]}`}>{t(`seats.${k}.short`)}</span>}
            </button>
          ))}
        </div>
      </div>
      </div>
      <details className="table-list wrap">
        <summary>{t("list")}</summary>
        <dl>{given.map((k) => <div key={k}><dt>{t(`seats.${k}.name`)}</dt><dd>{t(`seats.${k}.text`)} {t(`seats.${k}.reach`)}</dd></div>)}<div><dt>{t("invite")}</dt><dd><Link href="/get-involved" className="link">{nav("cta")}</Link></dd></div></dl>
      </details>
      <noscript><style>{`.table-run{height:auto!important}.table-stage{position:relative!important;height:auto!important}.table-line,.table-panel{opacity:1!important;translate:none!important}.table-seats,.table-arrow,.table-panel p:last-child{display:none!important}`}</style></noscript>
    </section>
  );
}
