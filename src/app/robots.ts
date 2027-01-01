import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export const dynamic = "force-static";

/* Crawling stays allowed while indexing is off: search engines must be able to read the "noindex" on each page. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: siteConfig.allowIndexing ? `${siteConfig.url}/sitemap.xml` : undefined };
}
