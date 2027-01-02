"use client";
import { useEffect } from "react";
import { useDemo, type Screen } from "@/prototype/store";

const targets: Record<string, Screen> = {
  support: { screen: "support" }, events: { screen: "discover", view: "events" }, library: { screen: "discover", view: "library" }, peers: { screen: "community", view: "peers" },
  stories: { screen: "community", view: "stories" }, share: { screen: "share" },
  "thread-son": { screen: "thread", id: "t-son" }, interview: { screen: "event", id: "ev-interview" }, "first-evening": { screen: "event", id: "ev-first-evening" },
};

/** Lets other pages link straight to a screen in the phone, for example /app#support. */
export function AppDeepLink() {
  useEffect(() => {
    const go = () => {
      const target = targets[location.hash.slice(1)];
      if (!target) return;
      useDemo.getState().open(target);
      document.querySelector('[data-testid="phone"]')?.scrollIntoView({ block: "center" });
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  return null;
}
