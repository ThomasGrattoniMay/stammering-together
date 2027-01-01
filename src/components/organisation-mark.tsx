import type { Organisation } from "@/data/types";
import { Monogram } from "@/prototype/ui";
import { siteConfig } from "@/config/site";

/** The organisation's logo once it has agreed to that, and its initials until then. */
export function OrganisationMark({ organisation: o, size }: { organisation: Organisation; size: number }) {
  if (!o.logo) return <Monogram name={o.name} size={size} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${siteConfig.basePath}${o.logo}`} alt="" width={size} height={size} className="shrink-0 bg-white object-contain p-1" style={{ width: size, height: size }} />;
}
