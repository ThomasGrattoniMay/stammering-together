import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";
import { defaultLocale, locales } from "./locales";

export const routing = defineRouting({ locales, defaultLocale, localePrefix: "always" });
export const { Link, usePathname, useRouter } = createNavigation(routing);
