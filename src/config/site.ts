/** Vercel provides its own address, so nothing has to be set there until you add a domain. */
const onVercel = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;

/**
 * Central configuration. Change the platform name, contact details, feature
 * switches and partner status here; nothing else needs editing.
 */
export const siteConfig = {
  /** Working title only. Not an established or registered brand. */
  name: "Stammering Together",
  nameIsProvisional: true,
  url: (process.env.NEXT_PUBLIC_SITE_URL || (onVercel ? `https://${onVercel}` : "http://localhost:3000")).replace(/\/$/, ""),
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",

  founder: {
    name: "Thomas Grattoni-May",
    /** Path to an approved photograph in /public, for example "/founder.jpg". */
    photo: null as string | null,
    riseProfile: "https://www.risefortheworld.org/winners/thomas-pierre-grattoni-may/",
  },

  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
    formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || null,
  },

  maps: {
    googleApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || null,
  },

  /** Ids (see src/data/organisations.ts) whose participation is confirmed in writing. */
  confirmedPartnerIds: [] as string[],

  demonstrationMode: true,
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
} as const;

export const withBase = (path: string) => `${siteConfig.basePath}${path}`;
