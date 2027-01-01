import type { Locale } from "@/i18n/locales";

export type Id = string;
export type RegionId = "africa" | "asia" | "europe" | "north-america" | "south-america" | "oceania";

export interface Country {
  /** ISO 3166-1 alpha-2. */
  code: string;
  /** ISO 3166-1 numeric, which matches the ids in the country outlines. */
  numeric: string;
  region: RegionId;
  /** Approximate centre, for country-level markers. */
  lat: number;
  lng: number;
}

/**
 * confirmed    participation agreed in writing (currently nobody)
 * listed       a real organisation, shown from public information only
 * illustrative a fictional organisation made up for this demonstration
 */
export type PartnerStatus = "confirmed" | "listed" | "illustrative";

export type OrganisationType = "charity" | "self-help" | "clinical" | "umbrella" | "online";
export type SupportType = "peer" | "family" | "education" | "employment" | "therapy" | "guidance";
export type AgeGroup = "children" | "teens" | "adults";
export type Mode = "online" | "in-person";

export interface Organisation {
  id: Id;
  name: string;
  status: PartnerStatus;
  type: OrganisationType;
  /** null for organisations that are international or online only. */
  country: string | null;
  city?: string;
  lat?: number;
  lng?: number;
  /** The street address as a map should look it up. Left out when only a town or a post box is known. */
  pin?: string;
  summary: string;
  mission?: string;
  languages: string[];
  support: SupportType[];
  ages: AgeGroup[];
  modes: Mode[];
  acceptsEnquiries?: boolean;
  website?: string;
  /** Published by the organisation itself. Never a named person's own address or number. */
  contact?: { email?: string; phone?: string; helpline?: string; address?: string; form?: string };
  /** A file in public/. Set it only once the organisation has agreed to its logo being shown. */
  logo?: string;
  /** Known only as "a member association in this country", so it has no profile page. */
  unnamed?: boolean;
  /** Where the public information about a real organisation was checked. */
  source?: { label: string; url: string };
}

export type EventCategory =
  | "meetup" | "conference" | "webinar" | "peer-group" | "family"
  | "youth" | "university" | "career" | "awareness" | "research" | "social" | "training";

export interface CommunityEvent {
  id: Id;
  title: string;
  organisationId: Id;
  category: EventCategory;
  /** Days from today, so that sample events are always upcoming. */
  inDays: number;
  /** Local start time at the organiser, HH:mm. */
  time: string;
  durationMinutes: number;
  timeZone: string;
  mode: Mode;
  place?: string;
  country: string;
  language: string;
  ages: AgeGroup[];
  cost: string | null;
  accessibility: string[];
  registration: "required" | "drop-in";
  description: string;
  international?: boolean;
}

export type ResourceTopic =
  | "understanding" | "parents" | "education" | "employment" | "therapy"
  | "experience" | "research" | "advocacy" | "community";

export type CollectionId = "new" | "families" | "university" | "workplace" | "community";

export interface Resource {
  id: Id;
  title: string;
  source: string;
  summary: string;
  topic: ResourceTopic;
  kind: "article" | "guide" | "directory" | "declaration" | "video";
  language: string;
  published?: string;
  /** Link to the original. Absent for illustrative samples. */
  url?: string;
  illustrative: boolean;
  collections: CollectionId[];
  translatedSummaries?: Partial<Record<Locale, string>>;
}

export type MemberRole = "member" | "peer" | "mentor" | "charity" | "professional" | "moderator";

export interface Member {
  id: Id;
  name: string;
  role: MemberRole;
  region: string;
  languages: string[];
  interests: string[];
  about?: string;
  offers?: string[];
}

export interface TranslatableText {
  lang: Locale;
  text: string;
  /** Sample machine translations, shown only on request and always labelled. */
  translations?: Partial<Record<Locale, string>>;
}

export type ForumSpaceId =
  | "introductions" | "everyday" | "education" | "employment" | "relationships"
  | "families" | "achievements" | "advocacy" | "international" | "research" | "general";

export interface ThreadReply { id: Id; authorId: Id; body: TranslatableText; hoursAgo: number }

export interface DiscussionThread {
  id: Id;
  space: ForumSpaceId;
  title: TranslatableText;
  body: TranslatableText;
  authorId: Id;
  hoursAgo: number;
  replies: ThreadReply[];
}

export interface Message { id: Id; from: "me" | Id; body: TranslatableText; time: string }
export interface Conversation { id: Id; memberId: Id; messages: Message[]; request?: boolean }

export type SupportNeed =
  | "peers" | "charity" | "group" | "parents" | "education" | "employment" | "therapy" | "guidance" | "unsure";

export interface SupportRequest {
  who: "me" | "someone" | null;
  region: RegionId | null;
  language: string | null;
  age: AgeGroup | null;
  need: SupportNeed | null;
  mode: Mode | "either" | null;
  contact: "text" | "email" | "video" | null;
}

export type EnquiryStatus = "new" | "in-review" | "info-requested" | "accepted" | "declined" | "closed";

export interface Enquiry {
  id: Id;
  reference: string;
  hoursAgo: number;
  region: string;
  language: string;
  age: AgeGroup;
  need: SupportNeed;
  contact: string;
  note: string;
  status: EnquiryStatus;
}

export interface Notification { id: Id; kind: "event" | "reply" | "resource" | "request"; text: string; target: { screen: string; id?: Id }; hoursAgo: number }

export interface PartnershipEnquiry {
  organisation: string;
  country: string;
  website?: string;
  contactName: string;
  role: string;
  email: string;
  language: string;
  interests: string[];
  message?: string;
  consent: boolean;
}
