"use client";
import { create } from "zustand";
import type { Locale } from "@/i18n/locales";
import type { CommunityEvent, EnquiryStatus, Organisation, Resource, ResourceTopic, SupportRequest } from "@/data/types";
import { sampleEvents } from "@/data/events";
import { resources } from "@/data/resources";
import { sampleEnquiries } from "@/data/enquiries";
import { organisationById } from "@/data/organisations";

export type Tab = "home" | "discover" | "community" | "messages" | "profile";
export const tabs: Tab[] = ["home", "discover", "community", "messages", "profile"];

export type DiscoverView = "organisations" | "events" | "library";
export type Screen =
  | { screen: "home" } | { screen: "discover"; view?: DiscoverView } | { screen: "community"; view?: "conversations" | "stories" | "peers" }
  | { screen: "messages" } | { screen: "profile" } | { screen: "search" } | { screen: "notifications" } | { screen: "support" }
  | { screen: "organisation"; id: string } | { screen: "event"; id: string } | { screen: "resource"; id: string }
  | { screen: "thread"; id: string } | { screen: "story"; id: string } | { screen: "share" } | { screen: "peer"; id: string } | { screen: "conversation"; id: string };

const roots: Record<Tab, Screen> = {
  home: { screen: "home" }, discover: { screen: "discover" }, community: { screen: "community" }, messages: { screen: "messages" }, profile: { screen: "profile" },
};
/** The tab that a screen belongs to when it is opened from outside the phone. */
const homeTab: Record<Screen["screen"], Tab> = {
  home: "home", search: "home", notifications: "home", support: "home", discover: "discover", organisation: "discover", event: "discover", resource: "discover",
  community: "community", thread: "community", story: "community", share: "community", peer: "community", messages: "messages", conversation: "messages", profile: "profile",
};

export const emptyRequest: SupportRequest = { who: null, region: null, language: null, age: null, need: null, mode: null, contact: null };

const initialState = () => ({
  tab: "home" as Tab,
  stacks: Object.fromEntries(tabs.map((t) => [t, [roots[t]]])) as Record<Tab, Screen[]>,
  /** Last navigation direction, for the slide transition. */
  motion: "none" as "push" | "pop" | "none",
  locale: null as Locale | null,
  followed: ["northern-lights"] as string[],
  saved: [] as string[],
  registered: [] as string[],
  reactions: [] as string[],
  reported: [] as string[],
  blocked: [] as string[],
  replies: {} as Record<string, string[]>,
  sent: {} as Record<string, string[]>,
  requests: { "c-noor": "pending" } as Record<string, "pending" | "accepted" | "declined">,
  peerRequests: [] as string[],
  interests: [] as ResourceTopic[],
  contactRule: "everyone" as "everyone" | "peersOnly" | "nobody",
  showRegion: false,
  readNotifications: [] as string[],
  support: { step: 0, answers: emptyRequest, sentTo: null as string | null },

  /* Shared with the organisation dashboard, so that publishing there shows up here. */
  events: sampleEvents as CommunityEvent[],
  resources: resources as Resource[],
  profileEdits: {} as Partial<Organisation>,
  enquiryStatus: Object.fromEntries(sampleEnquiries.map((e) => [e.id, e.status])) as Record<string, EnquiryStatus>,
  collaborations: [] as string[],
});

type State = ReturnType<typeof initialState>;
type ListKey = "followed" | "saved" | "registered" | "reactions" | "reported" | "blocked" | "peerRequests" | "interests" | "collaborations";

interface Actions {
  push: (s: Screen) => void;
  back: () => void;
  selectTab: (t: Tab) => void;
  /** Opens a screen from elsewhere on the page, with a sensible way back. */
  open: (s: Screen) => void;
  replace: (s: Screen) => void;
  toggle: (key: ListKey, value: string) => void;
  set: (patch: Partial<State>) => void;
  reply: (threadId: string, text: string) => void;
  send: (conversationId: string, text: string) => void;
  answerRequest: (conversationId: string, answer: "accepted" | "declined") => void;
  answerSupport: (patch: Partial<SupportRequest>) => void;
  supportStep: (step: number) => void;
  publishEvent: (e: CommunityEvent) => void;
  removeEvent: (id: string) => void;
  publishResource: (r: Resource) => void;
  reset: () => void;
}

export const useDemo = create<State & Actions>()((set) => ({
  ...initialState(),
  push: (s) => set((st) => ({ motion: "push", stacks: { ...st.stacks, [st.tab]: [...st.stacks[st.tab], s] } })),
  back: () => set((st) => {
    const stack = st.stacks[st.tab];
    return stack.length > 1 ? { motion: "pop", stacks: { ...st.stacks, [st.tab]: stack.slice(0, -1) } } : {};
  }),
  selectTab: (t) => set((st) => ({ tab: t, motion: "none", stacks: t === st.tab ? { ...st.stacks, [t]: [roots[t]] } : st.stacks })),
  open: (s) => set((st) => {
    const tab = homeTab[s.screen];
    const isRoot = s.screen === roots[tab].screen;
    return { tab, motion: isRoot ? "none" : "push", stacks: { ...st.stacks, [tab]: isRoot ? [s] : [roots[tab], s] } };
  }),
  replace: (s) => set((st) => ({ motion: "none", stacks: { ...st.stacks, [st.tab]: [...st.stacks[st.tab].slice(0, -1), s] } })),
  toggle: (key, value) => set((st) => {
    const list = st[key] as string[];
    return { [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] } as Partial<State>;
  }),
  set: (patch) => set(patch),
  reply: (id, text) => set((st) => ({ replies: { ...st.replies, [id]: [...(st.replies[id] ?? []), text] } })),
  send: (id, text) => set((st) => ({ sent: { ...st.sent, [id]: [...(st.sent[id] ?? []), text] } })),
  answerRequest: (id, answer) => set((st) => ({ requests: { ...st.requests, [id]: answer } })),
  answerSupport: (patch) => set((st) => ({ support: { ...st.support, answers: { ...st.support.answers, ...patch } } })),
  supportStep: (step) => set((st) => ({ support: step === 0 ? { step: 0, answers: emptyRequest, sentTo: null } : { ...st.support, step, sentTo: null } })),
  publishEvent: (e) => set((st) => ({ events: [...st.events.filter((x) => x.id !== e.id), e] })),
  removeEvent: (id) => set((st) => ({
    events: st.events.filter((x) => x.id !== id),
    stacks: Object.fromEntries(tabs.map((t) => [t, st.stacks[t].filter((s) => !(s.screen === "event" && s.id === id))])) as Record<Tab, Screen[]>,
  })),
  publishResource: (r) => set((st) => ({ resources: [r, ...st.resources.filter((x) => x.id !== r.id)] })),
  /* The language is kept, so that someone reading in Arabic is not sent back to English. */
  reset: () => set((st) => ({ ...initialState(), locale: st.locale })),
}));

/** The organisation that the dashboard demonstration belongs to. */
export const DASHBOARD_ORG = "northern-lights";

export function useOrganisation(id: string): Organisation | undefined {
  const edits = useDemo((s) => s.profileEdits);
  const base = organisationById.get(id);
  return base && id === DASHBOARD_ORG ? { ...base, ...edits } : base;
}
