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

export function Wordmark({ className }: { className?: string }) {
  const [first, ...rest] = siteConfig.name.split(" ");
  return (
    <span lang="en" dir="ltr" className={`inline-flex items-center gap-2.5 text-[1.2rem] leading-none tracking-[-0.035em] whitespace-nowrap ${className ?? ""}`}>
      <Mark className="size-8 shrink-0" />
      <span className="font-semibold">{first} <span className="font-serif text-[1.12em] font-normal italic">{rest.join(" ")}</span></span>
    </span>
  );
}
