import { countryByCode } from "@/data/countries";
import type { AgeGroup, CommunityEvent, CollectionId, EventCategory, Mode, Organisation, OrganisationType, PartnerStatus, RegionId, Resource, ResourceTopic, SupportRequest, SupportType, SupportNeed } from "@/data/types";

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
export const matches = (query: string, ...fields: (string | undefined)[]) => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const haystack = fold(fields.filter(Boolean).join(" "));
  return words.every((w) => haystack.includes(w));
};

export interface OrganisationFilter {
  query?: string; region?: RegionId | ""; country?: string; language?: string; support?: SupportType | "";
  age?: AgeGroup | ""; mode?: Mode | ""; type?: OrganisationType | ""; status?: PartnerStatus | "";
}

export function filterOrganisations(list: Organisation[], f: OrganisationFilter, countryName: (code: string) => string = (c) => c) {
  return list.filter((o) => {
    const region = o.country ? countryByCode.get(o.country)?.region : undefined;
    return (!f.query || matches(f.query, o.name, o.summary, o.city, o.country ? countryName(o.country) : ""))
      && (!f.region || region === f.region)
      && (!f.country || o.country === f.country)
      && (!f.language || o.languages.includes(f.language))
      && (!f.support || o.support.includes(f.support))
      && (!f.age || o.ages.includes(f.age))
      && (!f.mode || o.modes.includes(f.mode))
      && (!f.type || o.type === f.type)
      && (!f.status || o.status === f.status);
  });
}

export interface EventFilter {
  query?: string; category?: EventCategory | ""; language?: string; mode?: Mode | ""; age?: AgeGroup | ""; cost?: "free" | "paid" | "";
  organisationId?: string; country?: string; withinDays?: number | null; international?: boolean; followed?: string[] | null;
}

export function filterEvents(list: CommunityEvent[], f: EventFilter) {
  return list
    .filter((e) =>
      (!f.query || matches(f.query, e.title, e.description, e.place))
      && (!f.category || e.category === f.category)
      && (!f.language || e.language === f.language)
      && (!f.mode || e.mode === f.mode)
      && (!f.age || e.ages.includes(f.age))
      && (!f.cost || (f.cost === "free") === (e.cost === null))
      && (!f.organisationId || e.organisationId === f.organisationId)
      && (!f.country || e.country === f.country)
      && (!f.withinDays || e.inDays <= f.withinDays)
      && (!f.international || e.international)
      && (!f.followed || f.followed.includes(e.organisationId)))
    .sort((a, b) => a.inDays - b.inDays || a.time.localeCompare(b.time));
}

export interface ResourceFilter { query?: string; topic?: ResourceTopic | ""; language?: string; collection?: CollectionId | "" }

export const filterResources = (list: Resource[], f: ResourceFilter) =>
  list.filter((r) =>
    (!f.query || matches(f.query, r.title, r.source, r.summary))
    && (!f.topic || r.topic === f.topic)
    && (!f.language || r.language === f.language)
    && (!f.collection || r.collections.includes(f.collection)));

const needToSupport: Record<SupportNeed, SupportType[]> = {
  peers: ["peer"], charity: ["guidance", "peer"], group: ["peer"], parents: ["family"], education: ["education"],
  employment: ["employment"], therapy: ["therapy"], guidance: ["guidance"], unsure: ["guidance", "peer"],
};

export type MatchReason = "need" | "language" | "region" | "age" | "mode";
export interface SupportMatch { organisation: Organisation; reasons: MatchReason[] }

/**
 * Suggests organisations and always says why. Location is a preference and
 * never a barrier: an online service elsewhere can still be suggested.
 * Only illustrative profiles are used, so no real service is ever implied.
 */
export function suggestOrganisations(request: SupportRequest, list: Organisation[], limit = 3): SupportMatch[] {
  const weights: Record<MatchReason, number> = { need: 4, language: 4, region: 2, age: 2, mode: 1 };
  return list
    .filter((o) => o.status === "illustrative")
    .map((organisation) => {
      const reasons: MatchReason[] = [];
      if (request.need && needToSupport[request.need].some((s) => organisation.support.includes(s))) reasons.push("need");
      if (request.language && organisation.languages.includes(request.language)) reasons.push("language");
      if (request.region && organisation.country && countryByCode.get(organisation.country)?.region === request.region) reasons.push("region");
      if (request.age && organisation.ages.includes(request.age)) reasons.push("age");
      if (request.mode && request.mode !== "either" && organisation.modes.includes(request.mode)) reasons.push("mode");
      return { organisation, reasons };
    })
    .filter(({ organisation, reasons }) => {
      if (request.age && !reasons.includes("age")) return false;
      if (request.language && !reasons.includes("language") && !reasons.includes("region")) return false;
      return !(request.mode === "in-person" && request.region && !reasons.includes("region")) && organisation.modes.length > 0;
    })
    .sort((a, b) => score(b.reasons) - score(a.reasons))
    .slice(0, limit);

  function score(reasons: MatchReason[]) { return reasons.reduce((n, r) => n + weights[r], 0); }
}
