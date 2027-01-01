import { useTranslations } from "next-intl";
import { withBase } from "@/config/site";

/** Licensed photographs, all graded the same way. None of them shows a member or a partner, and each one says so. Sources: public/photos/CREDITS.md */
export function Photo({ name, alt, className, position, sizes = "100vw", drift = true, scrim }: { name: "laugh" | "dawn" | "table" | "hands" | "friends"; alt: string; className?: string; position?: string; sizes?: string; drift?: boolean; scrim?: string }) {
  const t = useTranslations("photos");
  const src = (w: number) => withBase(`/photos/${name}-${w}.webp`);
  return (
    <figure className={`photo ${drift ? "drift" : ""} ${className ?? ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src(2400)} srcSet={`${src(1200)} 1200w, ${src(2400)} 2400w`} sizes={sizes} alt={alt} loading="lazy" decoding="async" style={{ objectPosition: position }} />
      {scrim && <div aria-hidden className={`absolute inset-0 ${scrim}`} />}
      <figcaption>{t("note")}</figcaption>
    </figure>
  );
}
