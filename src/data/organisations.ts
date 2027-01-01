import { siteConfig } from "@/config/site";
import { countries, countryByCode } from "./countries";
import type { Organisation } from "./types";

/* -------------------------------------------------------------------------
 * Real organisations, from public information checked in January 2027.
 * They have not been contacted, and being listed implies neither partnership
 * nor endorsement. Add only what the organisation itself has published.
 * ---------------------------------------------------------------------- */

const isaSource = { label: "International Stuttering Association, member associations", url: "https://www.isastutter.org/who-we-are/member-associations" };

const named: Organisation[] = [
  {
    id: "stamma", name: "STAMMA (British Stammering Association)", status: "listed", type: "charity", country: "GB", city: "London", lat: 51.53, lng: -0.1,
    summary: "UK charity and membership organisation representing people who stammer, active since 1978.",
    languages: ["en"], support: ["peer", "guidance", "employment", "family"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://stamma.org", source: { label: "stamma.org", url: "https://stamma.org/groups" },
  },
  {
    id: "asc", name: "Action for Stammering Children", status: "listed", type: "charity", country: "GB", city: "London", lat: 51.51, lng: -0.13,
    summary: "UK charity supporting children and young people who stammer, their families and the people who help them.",
    languages: ["en"], support: ["family", "guidance"], ages: ["children", "teens"], modes: ["online", "in-person"],
    website: "https://www.actionforstammeringchildren.org", source: { label: "JustGiving charity page", url: "https://justgiving.com/actionforstammeringchildren" },
  },
  {
    id: "mpc", name: "Michael Palin Centre for Stammering", status: "listed", type: "clinical", country: "GB", city: "London", lat: 51.5255, lng: -0.1085,
    summary: "NHS centre in London offering assessment and therapy for children, young people and adults, with training and research.",
    languages: ["en"], support: ["therapy", "family"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://michaelpalincentreforstammering.org", source: { label: "michaelpalincentreforstammering.org", url: "https://michaelpalincentreforstammering.org/about-the-michael-palin-centre/what-we-do" },
  },
  {
    id: "nsa", name: "National Stuttering Association", status: "listed", type: "self-help", country: "US", city: "New York", lat: 40.6, lng: -74.1,
    summary: "US nonprofit supporting children and adults who stutter through local chapters, events, education and advocacy.",
    languages: ["en"], support: ["peer", "family", "guidance"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"],
    website: "https://westutter.org", source: { label: "NIDCD directory, National Institutes of Health", url: "https://www.nidcd.nih.gov/directory/national-stuttering-association-nsa" },
  },
  {
    id: "sfa", name: "The Stuttering Foundation", status: "listed", type: "charity", country: "US", city: "Memphis", lat: 35.15, lng: -90.05,
    summary: "US nonprofit providing free online materials in several languages for people who stutter, families and professionals.",
    languages: ["en", "es"], support: ["guidance", "therapy", "family"], ages: ["children", "teens", "adults"], modes: ["online"],
    website: "https://www.stutteringhelp.org", source: { label: "NIDCD directory, National Institutes of Health", url: "https://www.nidcd.nih.gov/directory/stuttering-foundation-america-sfa" },
  },
  {
    id: "csa", name: "Canadian Stuttering Association", status: "listed", type: "self-help", country: "CA", city: "Toronto", lat: 43.65, lng: -79.38,
    summary: "National nonprofit linking independent self-help groups across Canada and promoting public understanding.",
    languages: ["en"], support: ["peer", "family", "guidance"], ages: ["teens", "adults"], modes: ["online", "in-person"],
    website: "https://www.stutter.ca", source: { label: "NORD organisation directory", url: "https://rarediseases.org/organizations/canadian-stuttering-association/" },
  },
  {
    id: "tisa", name: "The Indian Stammering Association", status: "listed", type: "self-help", country: "IN", city: "Dehradun", lat: 30.44, lng: 77.73,
    summary: "Volunteer-led self-help groups in many Indian cities, communication workshops and daily online meetings.",
    languages: ["hi", "en"], support: ["peer", "guidance"], ages: ["teens", "adults"], modes: ["online", "in-person"],
    website: "https://stammer.in", source: { label: "Wikipedia", url: "https://en.wikipedia.org/wiki/The_Indian_Stammering_Association" },
  },
  {
    id: "speakeasy-au", name: "Speak Easy Association of Australia", status: "listed", type: "self-help", country: "AU", lat: -25.5, lng: 134.4,
    summary: "Australian support association for people who stutter, listed by the Australian Stuttering Research Centre.",
    languages: ["en"], support: ["peer"], ages: ["adults"], modes: ["online", "in-person"],
    website: "https://speakeasy.org.au", source: { label: "Australian Stuttering Research Centre, UTS", url: "https://www.uts.edu.au/research/centres/australian-stuttering-research-centre/community-support-groups" },
  },
  {
    id: "isa", name: "International Stuttering Association", status: "listed", type: "umbrella", country: null,
    summary: "International body of national self-help associations, working towards a world that understands stuttering.",
    languages: ["en"], support: ["guidance", "peer"], ages: ["adults"], modes: ["online"],
    website: "https://www.isastutter.org", source: { label: "isastutter.org", url: "https://www.isastutter.org/who-we-are/introduction" },
  },
  {
    id: "stutter-social", name: "Stutter Social", status: "listed", type: "online", country: null,
    summary: "Online community for people who stutter, listed as an international member of the ISA.",
    languages: ["en"], support: ["peer"], ages: ["adults"], modes: ["online"], source: isaSource,
  },
  {
    id: "stamily", name: "Stamily", status: "listed", type: "online", country: null,
    summary: "International community, listed as a member of the ISA. Its website hosts the Declaration of the Right to Stutter in many languages.",
    languages: ["en"], support: ["peer"], ages: ["adults"], modes: ["online"], source: { label: "STAMMA", url: "https://stamma.org/node/4264" },
  },
];

/** Countries the ISA lists as having a member association. One country-level entry each. */
const isaCountries = [
  "BJ", "BF", "CM", "ML", "MR", "NG", "ZA", "TG", "UG", "ZM", "IR", "IL", "JP", "KG", "NP", "PK", "AT", "BE", "BG", "HR", "DK", "EE", "FI", "FR", "DE",
  "HU", "IS", "IE", "XK", "LT", "LU", "NL", "NO", "PL", "ES", "SE", "CH", "CA", "DO", "US", "AU", "NZ", "AR", "BR", "GB",
];
const alreadyNamed = new Set(["GB", "US", "CA", "AU"]);

const englishNames = new Intl.DisplayNames(["en"], { type: "region" });

const isaMembers: Organisation[] = isaCountries.filter((code) => !alreadyNamed.has(code)).map((code) => {
  const country = countryByCode.get(code)!;
  const name = code === "XK" ? "Kosovo" : englishNames.of(code)!;
  return {
    id: `isa-${code.toLowerCase()}`, name: `ISA member association, ${name}`, status: "listed", type: "self-help", country: code, lat: country.lat, lng: country.lng,
    summary: `The International Stuttering Association lists a member association in ${name}. Details can be added once the association has reviewed them.`,
    languages: [], support: ["peer"], ages: [], modes: [], source: isaSource,
  };
});

/* -------------------------------------------------------------------------
 * Fictional organisations, used to show what a complete profile could look
 * like. None of these exist.
 * ---------------------------------------------------------------------- */

const illustrative: Organisation[] = [
  {
    id: "northern-lights", name: "Northern Stammering Network", status: "illustrative", type: "charity", country: "GB", city: "Leeds", lat: 53.8, lng: -1.55,
    summary: "Evening groups, family days and a friendly first conversation for anyone in the north of England.",
    mission: "We run small, regular gatherings where stammering is ordinary. Some members are having therapy, some have no interest in it, and both are welcome.",
    languages: ["en", "ur"], support: ["peer", "family", "guidance"], ages: ["children", "teens", "adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "atelier-parole", name: "Atelier Parole Libre", status: "illustrative", type: "self-help", country: "FR", city: "Lyon", lat: 45.76, lng: 4.84,
    summary: "Theatre, reading circles and weekly meetings for adults who stammer, in Lyon and online.",
    mission: "Our members choose what we do each season. Recently that has meant a staged reading, a walking group and a monthly evening for partners and friends.",
    languages: ["fr", "en"], support: ["peer", "employment"], ages: ["adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "casa-das-vozes", name: "Casa das Conversas", status: "illustrative", type: "charity", country: "BR", city: "Recife", lat: -8.05, lng: -34.9,
    summary: "Portuguese-language groups and school workshops across north-east Brazil, with most sessions online.",
    mission: "Distance should not decide who gets to belong. We bring teachers, parents and young people into the same conversation.",
    languages: ["pt", "es"], support: ["peer", "family", "education"], ages: ["children", "teens", "adults"], modes: ["online", "in-person"], acceptsEnquiries: true,
  },
  {
    id: "nairobi-circle", name: "Nairobi Stammering Circle", status: "illustrative", type: "self-help", country: "KE", city: "Nairobi", lat: -1.29, lng: 36.82,
    summary: "Saturday meet-ups, a student network and a phone-friendly text group for people across East Africa.",
    mission: "Most of our members join by text first. We keep everything light on data so that a slow connection is never a reason to miss out.",
    languages: ["en", "sw"], support: ["peer", "education", "employment"], ages: ["teens", "adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "amman-majlis", name: "Majlis for People Who Stammer", status: "illustrative", type: "self-help", country: "JO", city: "Amman", lat: 31.95, lng: 35.93,
    summary: "An Arabic-language community for young adults and families, meeting monthly in Amman and weekly online.",
    mission: "We collect and share Arabic-language information, and host gatherings where families can ask questions freely.",
    languages: ["ar", "en"], support: ["peer", "family"], ages: ["teens", "adults"], modes: ["online", "in-person"], acceptsEnquiries: true,
  },
  {
    id: "pune-collective", name: "Pune Stammering Collective", status: "illustrative", type: "self-help", country: "IN", city: "Pune", lat: 18.52, lng: 73.86,
    summary: "Hindi, Marathi and English groups with a focus on first jobs, interviews and college life.",
    mission: "Our workshops are led by people who stammer. We work with employers on what good interviews look like, rather than asking candidates to change.",
    languages: ["hi", "mr", "en"], support: ["peer", "employment", "education"], ages: ["teens", "adults"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "osaka-table", name: "Osaka Kotoba Table", status: "illustrative", type: "self-help", country: "JP", city: "Osaka", lat: 34.69, lng: 135.5,
    summary: "A monthly shared meal and discussion for people who stammer, with a text-only online room.",
    mission: "Nobody has to introduce themselves aloud. You can write, speak, or simply eat.",
    languages: ["ja"], support: ["peer"], ages: ["adults"], modes: ["in-person", "online"], acceptsEnquiries: false,
  },
  {
    id: "sprechzeit", name: "Sprechzeit Familiennetz", status: "illustrative", type: "charity", country: "DE", city: "Hamburg", lat: 53.55, lng: 9.99,
    summary: "Weekend family camps and parent evenings for children who stammer, in German and Turkish.",
    mission: "Children set the pace. Parents meet each other, and siblings are always included.",
    languages: ["de", "tr"], support: ["family", "education", "therapy"], ages: ["children", "teens"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "puentes", name: "Red Puentes", status: "illustrative", type: "online", country: "MX", city: "Guadalajara", lat: 20.67, lng: -103.35,
    summary: "An online Spanish-language network linking peer supporters in Mexico, Central America and Spain.",
    mission: "We match people by what they have in common: a job, a course, being a new parent. Stammering is the starting point, not the whole conversation.",
    languages: ["es"], support: ["peer", "guidance", "employment"], ages: ["adults"], modes: ["online"], acceptsEnquiries: true,
  },
  {
    id: "southern-cross", name: "Southern Cross Stammering Trust", status: "illustrative", type: "charity", country: "NZ", city: "Wellington", lat: -41.29, lng: 174.78,
    summary: "Youth programmes and teacher training for schools in Aotearoa New Zealand and the Pacific.",
    mission: "We help schools make room for every way of speaking, from the morning roll to the final-year presentation.",
    languages: ["en", "mi"], support: ["education", "family", "peer"], ages: ["children", "teens"], modes: ["in-person", "online"], acceptsEnquiries: true,
  },
  {
    id: "chengdu-tea", name: "Chengdu Teahouse Group", status: "illustrative", type: "self-help", country: "CN", city: "Chengdu", lat: 30.57, lng: 104.07,
    summary: "Informal Mandarin-language meet-ups in a teahouse, and a reading group that meets online.",
    mission: "We began as six friends. We still think the best meetings feel like an afternoon among friends.",
    languages: ["zh"], support: ["peer"], ages: ["adults"], modes: ["in-person", "online"], acceptsEnquiries: false,
  },
];

export const organisations: Organisation[] = [...illustrative, ...named, ...isaMembers].map((o) =>
  siteConfig.confirmedPartnerIds.includes(o.id) ? { ...o, status: "confirmed" as const } : o,
);

export const organisationById = new Map(organisations.map((o) => [o.id, o]));
export const organisationCountries = countries.filter((k) => organisations.some((o) => o.country === k.code));
export const organisationLanguages = [...new Set(organisations.flatMap((o) => o.languages))].sort();
