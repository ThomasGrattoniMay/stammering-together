"use client";
import { useId, useState } from "react";

/** One series, one colour. Values are reachable by pointer, by keyboard and as a table. */
export function MonthlyBars({ months, values, label }: { months: readonly string[]; values: readonly number[]; label: string }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.ceil(Math.max(...values) / 100) * 100;
  const shown = active ?? values.length - 1;
  return (
    <figure>
      <figcaption className="flex items-baseline justify-between text-[14px]"><span className="text-muted">{label}</span><span aria-live="polite"><strong className="text-[17px] font-semibold tabular-nums">{values[shown]}</strong> <span className="text-muted">{months[shown]}</span></span></figcaption>
      <div className="relative mt-4 h-44" onMouseLeave={() => setActive(null)}>
        {[1, 0.5].map((f) => <div key={f} aria-hidden className="absolute inset-x-0 border-t border-line/80" style={{ bottom: `calc(${f} * (100% - 1.5rem) + 1.5rem)` }}><span className="absolute end-0 -top-5 text-[12px] text-muted">{max * f}</span></div>)}
        <div className="absolute inset-0 flex pe-9">
          {values.map((v, i) => (
            <button key={months[i]} type="button" aria-label={`${months[i]}: ${v}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} className="group flex h-full flex-1 flex-col items-center justify-end">
              <span className={`w-6 rounded-t transition-colors ${i === shown ? "bg-teal" : "bg-[#9dbdb6] group-hover:bg-teal-2"}`} style={{ height: `calc(${v / max} * (100% - 1.5rem))` }} />
              <span className="h-6 pt-1 text-[12.5px] text-muted">{months[i]}</span>
            </button>
          ))}
        </div>
      </div>
      <DataTable caption={label} head={["Month", label]} rows={months.map((m, i) => [m, String(values[i])])} />
    </figure>
  );
}

export function ReachBars({ rows }: { rows: { label: string; share: number }[] }) {
  return (
    <figure>
      <figcaption className="text-[14px] text-muted">Where profile views came from, by broad region</figcaption>
      <ul className="mt-4 space-y-3">{rows.map((r) => <li key={r.label} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-[14px]"><span>{r.label}</span><span aria-hidden className="h-3"><span className="block h-full rounded-e bg-teal" style={{ width: `${(r.share / rows[0]!.share) * 100}%` }} /></span><span className="text-end font-medium tabular-nums">{r.share}%</span></li>)}</ul>
    </figure>
  );
}

function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  const id = useId();
  return (
    <details className="mt-3 text-[13.5px]"><summary className="inline-flex min-h-8 items-center font-medium text-teal underline underline-offset-4">View as table</summary>
      <table aria-labelledby={id} className="mt-2 w-full max-w-xs text-start tabular-nums"><caption id={id} className="sr-only">{caption}</caption><thead><tr>{head.map((h) => <th key={h} scope="col" className="border-b border-line py-1 text-start font-medium">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className="border-b border-line py-1">{c}</td>)}</tr>)}</tbody></table>
    </details>
  );
}
