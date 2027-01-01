import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { MotionConfig } from "motion/react";
import { siteConfig } from "@/config/site";
import { isLocale, localeInfo, locales } from "@/i18n/locales";
import { Header } from "@/components/header";
import { themeScript } from "@/components/theme-toggle";
import { Footer } from "@/components/footer";
import { fontVariables } from "../fonts";
import "../globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));
export const viewport: Viewport = { themeColor: "#080c12", width: "device-width", initialScale: 1 };
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  robots: siteConfig.allowIndexing ? undefined : { index: false, follow: false },
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const [messages, t] = await Promise.all([getMessages(), getTranslations("common")]);
  return (
    <html lang={localeInfo[locale].tag} dir={localeInfo[locale].dir} className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <NextIntlClientProvider messages={messages}>
          <MotionConfig reducedMotion="user">
            <a href="#content" className="btn btn-ink fixed start-4 top-3 z-[100] -translate-y-24 focus:translate-y-0">{t("skip")}</a>
            <Header />
            <main id="content" tabIndex={-1} className="outline-none">{children}</main>
            <Footer />
          </MotionConfig>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
