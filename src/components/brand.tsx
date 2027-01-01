import { siteConfig } from "@/config/site";

/** Seats of different widths round one shared table. */
export const SEATS = [
  { at: -90, span: 34 }, { at: -36, span: 24 }, { at: 14, span: 32 }, { at: 66, span: 20 }, { at: 112, span: 30 }, { at: 164, span: 26 }, { at: 216, span: 28 },
];
export const arc = (r: number, from: number, to: number, c = 0) => {
  const p = (deg: number) => { const a = (deg * Math.PI) / 180; return `${(c + r * Math.cos(a)).toFixed(3)} ${(c + r * Math.sin(a)).toFixed(3)}`; };
  return `M${p(from)}A${r} ${r} 0 0 1 ${p(to)}`;
};

export function Mark({ className, table = "var(--straw)" }: { className?: string; table?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <circle r="21" fill={table} />
      {SEATS.map((s) => <path key={s.at} d={arc(38, s.at - s.span / 2 + 4, s.at + s.span / 2 - 4)} fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" />)}
    </svg>
  );
}

/** The same mark with the chairs of the table section. The last seat, in gold, slides in to complete it. */
export function OpenSeatMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-54 -54 108 108" className={className} aria-hidden>
      <circle r="21" fill="#b98d3e" />
      {[-90, -45, 0, 45, 135, 180, 225].map((at) => <path key={at} d={arc(38, at - 11, at + 11)} fill="none" stroke="currentColor" strokeWidth="10.5" strokeLinecap="round" />)}
      <path className="mark-seat" d={arc(38, 79, 101)} fill="none" stroke="#b98d3e" strokeWidth="10.5" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span lang="en" dir="ltr" className={`flex items-center gap-2.5 text-[1.2rem] leading-none tracking-[-0.035em] whitespace-nowrap ${className ?? ""}`}>
      <Mark className="size-8 shrink-0" />
      <span className="font-semibold">{siteConfig.name}</span>
    </span>
  );
}
