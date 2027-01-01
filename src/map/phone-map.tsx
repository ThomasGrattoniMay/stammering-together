"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Organisation } from "@/data/types";
import { organisationById } from "@/data/organisations";
import { OrganisationRow, useLocalNames, useTag } from "@/prototype/ui";
import { WorldMap } from "./world-map";

export function PhoneMap({ organisations }: { organisations: Organisation[] }) {
  const t = useTranslations("map");
  const names = useLocalNames();
  const tag = useTag();
  const [selected, setSelected] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const shown = selected ? [organisationById.get(selected)!] : country ? organisations.filter((o) => o.country === country) : organisations.slice(0, 4);
  return (
    <>
      <WorldMap compact organisations={organisations} selectedId={selected} selectedCountry={country} language={tag} className="h-[300px] w-full shrink-0 border-y border-line"
        onSelect={(id) => { setSelected(id); setCountry(organisationById.get(id)?.country ?? null); }} onSelectCountry={(c) => { setCountry(c); setSelected(null); }}
        labels={{ zoomIn: t("zoomIn"), zoomOut: t("zoomOut"), world: t("world"), map: t("label"), failed: t("failed"), cluster: (n) => t("cluster", { count: n }) }} />
      <div aria-live="polite">
        {country && <p className="flex items-center justify-between px-5 pt-3 text-[14px] font-semibold">{names.country(country)}<button type="button" className="min-h-8 text-[13px] font-medium text-teal" onClick={() => { setCountry(null); setSelected(null); }}>{t("clear")}</button></p>}
        {shown.map((o) => <OrganisationRow key={o.id} organisation={o} />)}
      </div>
    </>
  );
}
