"use client";
import { useId } from "react";

export function Select({ label, value, onChange, options, small }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; small?: boolean }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-[13.5px] font-medium text-charcoal">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`field w-full truncate px-3 text-[15px] ${small ? "h-11" : "h-12"}`}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
