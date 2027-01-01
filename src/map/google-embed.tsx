import type { Organisation } from "@/data/types";

interface Props { organisation?: Organisation | null; country?: string | null; language: string; title: string; className?: string }

/** Google's own map in a frame. It needs no key, but shows one place at a time: pins for every organisation need the key described in the README. */
export function GoogleEmbed({ organisation: o, country, language, title, className }: Props) {
  const q = new URLSearchParams({ hl: language, output: "embed" });
  /* Google finds the street itself when there is one. Otherwise the whole town is shown, not a pin at a made-up spot. */
  if (o?.pin) { q.set("q", o.pin); q.set("z", "15"); }
  else if (o?.city && o.status !== "illustrative") { q.set("q", country ? `${o.city}, ${country}` : o.city); q.set("z", "10"); }
  else if (o?.city && o.lat !== undefined) { q.set("q", `${o.lat},${o.lng} (${o.name.replace(/[()]/g, "")} – sample)`); q.set("z", "11"); }
  else if (country) { q.set("q", country); q.set("z", "5"); }
  else { q.set("ll", "25,10"); q.set("z", "2"); }
  const src = `https://maps.google.com/maps?${q}`;
  /* The key replaces the frame, so that choosing places does not fill the browser's back button. */
  return <iframe key={src} src={src} title={title} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className={`block border-0 bg-[#a9d6e5] ${className ?? ""}`} data-provider="google-embed" />;
}
