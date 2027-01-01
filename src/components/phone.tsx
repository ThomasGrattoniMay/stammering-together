"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { Maximize2, RotateCcw, X } from "lucide-react";
import { useDemo, type Screen } from "@/prototype/store";
import { useMediaQuery, useNearViewport } from "@/lib/hooks";
import { withBase } from "@/config/site";
import { Mark } from "./brand";

const PrototypeApp = dynamic(() => import("@/prototype/app").then((m) => m.PrototypeApp), { ssr: false, loading: () => <Splash /> });

const Splash = () => <div className="grid h-full place-items-center bg-app text-ink"><Mark className="size-16" /></div>;

function Clock() {
  const [now, setNow] = useState<string>("09:41");
  useEffect(() => {
    const tick = () => setNow(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(new Date()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{now}</span>;
}

/** The handset: frame, status bar and camera cut-out around whatever is on screen. */
export function DeviceFrame({ children, className, screenClassName = "bg-app text-ink" }: { children: React.ReactNode; className?: string; screenClassName?: string }) {
  return (
    <div className={`handset w-[334px] max-w-[calc(100vw-2.5rem)] shrink-0 ${className ?? ""}`}>
      <span aria-hidden className="handset-key -start-[3px] top-[124px] h-8" /><span aria-hidden className="handset-key -start-[3px] top-[182px] h-14" /><span aria-hidden className="handset-key -start-[3px] top-[250px] h-14" /><span aria-hidden className="handset-key -end-[3px] top-[206px] h-24" />
      <div className="handset-glass">
      <div className={`light flex h-[672px] flex-col overflow-hidden rounded-[46px] ${screenClassName}`}>
        <div aria-hidden dir="ltr" className="relative flex h-11 shrink-0 items-center justify-between ps-7 pe-6 text-[13.5px] leading-none font-semibold">
          <Clock />
          <span className="absolute start-1/2 top-[9px] h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-[#05070a]"><span className="lens" /></span>
          <svg viewBox="0 0 48 12" className="h-3 w-12 fill-current"><path d="M0 8h3v4H0zM5 6h3v6H5zM10 3h3v9h-3zM15 0h3v12h-3z" /><path d="M24 1.5h18a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H24a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zm0 1.2a.8.8 0 0 0-.8.8v5c0 .44.36.8.8.8h18a.8.8 0 0 0 .8-.8v-5a.8.8 0 0 0-.8-.8zM45.2 4.5c.9.2 1.4.8 1.4 1.5s-.5 1.3-1.4 1.5z" /><rect x="24.4" y="3.9" width="14" height="4.2" rx=".6" /></svg>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
      <span aria-hidden className="handset-shine" />
      </div>
    </div>
  );
}

/**
 * The interactive phone. On small screens the handset is a preview that opens
 * the same app at full size, so nobody has to use a phone inside a phone.
 */
export function Phone({ className, start }: { className?: string; start?: Screen }) {
  const t = useTranslations("phone");
  const [ref, near] = useNearViewport<HTMLDivElement>();
  const [full, setFull] = useState(false);
  const small = useMediaQuery("(max-width: 639px)");
  const reset = useDemo((s) => s.reset);
  useEffect(() => { if (start) useDemo.getState().open(start); }, [start]);

  return (
    <Dialog.Root open={full} onOpenChange={setFull}>
      <div ref={ref} className={`flex flex-col items-center ${className ?? ""}`} role="group" aria-label={t("label")}>
        <div className="relative">
          <DeviceFrame>
            <div className="h-full" inert={small} data-testid="phone">{near && !full ? <PrototypeApp /> : <Splash />}</div>
          </DeviceFrame>
          <Dialog.Trigger className="absolute inset-0 rounded-[58px] sm:hidden"><span className="light absolute inset-x-8 bottom-24 flex min-h-13 items-center justify-center gap-2 rounded-[3px] bg-ink px-4 text-[15px] font-semibold text-white shadow-lg"><Maximize2 className="size-4" aria-hidden />{t("expand")}</span></Dialog.Trigger>
        </div>
        <div className="mt-4 flex items-center gap-4 text-[14px] text-muted">
          <span>{t("demo")}</span>
          <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-1.5 font-medium text-ink underline-offset-4 hover:underline"><RotateCcw className="size-3.5" aria-hidden />{t("reset")}</button>
          <Dialog.Trigger className="hidden min-h-10 items-center gap-1.5 font-medium text-ink underline-offset-4 hover:underline sm:inline-flex lg:hidden"><Maximize2 className="size-3.5" aria-hidden />{t("expand")}</Dialog.Trigger>
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink" />
        <Dialog.Content aria-describedby={undefined} className="light fixed inset-0 z-[81] text-ink mx-auto flex max-w-[30rem] flex-col bg-app outline-none">
          <div className="on-dark flex h-12 shrink-0 items-center gap-2 bg-ink ps-4 pe-1 text-white">
            <Dialog.Title className="flex-1 truncate text-[14px] font-medium">{t("demo")}</Dialog.Title>
            <button type="button" onClick={reset} aria-label={t("reset")} className="grid size-11 place-items-center"><RotateCcw className="size-4" aria-hidden /></button>
            <Dialog.Close aria-label={t("close")} className="grid size-11 place-items-center"><X className="size-5" aria-hidden /></Dialog.Close>
          </div>
          <div className="min-h-0 flex-1" data-testid="phone-full">{full && <PrototypeApp />}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** A still of the app, for compositions that show a feature rather than offer it. */
export function StillPhone({ name, className }: { name: string; className?: string }) {
  return <div aria-hidden className={`handset w-[334px] shrink-0 ${className ?? ""}`}><div className="handset-glass"><img src={withBase(`/stills/${name}.webp`)} alt="" width={628} height={1344} loading="lazy" decoding="async" className="block h-auto w-full rounded-[46px]" /><span className="handset-shine" /></div></div>; // eslint-disable-line @next/next/no-img-element
}
