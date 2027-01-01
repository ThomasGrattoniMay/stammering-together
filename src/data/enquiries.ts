import type { Enquiry } from "./types";

/** Fictional enquiries for the organisation dashboard. Deliberately minimal: no names, no health details. */
export const sampleEnquiries: Enquiry[] = [
  { id: "q1", reference: "SE-1042", hoursAgo: 4, region: "Europe", language: "en", age: "adults", need: "group", contact: "Email", note: "Would like to join an online group. Prefers evenings.", status: "new" },
  { id: "q2", reference: "SE-1041", hoursAgo: 21, region: "Europe", language: "ur", age: "children", need: "parents", contact: "Text message", note: "A parent asking about family days and information in Urdu.", status: "new" },
  { id: "q3", reference: "SE-1037", hoursAgo: 52, region: "Europe", language: "en", age: "teens", need: "education", contact: "Email", note: "Looking for advice before starting sixth form.", status: "in-review" },
  { id: "q4", reference: "SE-1029", hoursAgo: 120, region: "Asia", language: "en", age: "adults", need: "employment", contact: "Video call", note: "Interested in interview preparation with a peer.", status: "accepted" },
];

/** Invented figures, labelled as such wherever they appear. */
export const sampleInsights = {
  months: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
  profileViews: [180, 214, 392, 305, 268, 341],
  eventViews: [96, 133, 287, 190, 142, 236],
  resourceClicks: [61, 84, 140, 122, 97, 128],
  savedEvents: 74,
  enquiries: 19,
  reach: [
    { region: "europe", share: 58 }, { region: "asia", share: 17 }, { region: "africa", share: 11 },
    { region: "north-america", share: 8 }, { region: "oceania", share: 4 }, { region: "south-america", share: 2 },
  ],
} as const;
