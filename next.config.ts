import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * The site is exported as static files, so it runs on Vercel, GitHub Pages or
 * any plain web host. NEXT_PUBLIC_BASE_PATH is only needed when the site lives
 * in a sub-folder, as it does on GitHub Pages project sites.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  experimental: { globalNotFound: true },
};

export default withNextIntl(nextConfig);
