import { useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { Tour } from "@/components/home/tour";
import { Multilingual, SupportPreview } from "@/components/home/sections";
import { AppDeepLink } from "@/components/app-deep-link";
import { Link } from "@/i18n/routing";

export const generateMetadata = pageMetadata("app", "/app");

export default async function Page(props: PageProps) { await pageLocale(props); return <AppPage />; }

function AppPage() {
  const t = useTranslations("appPage");
  return (
    <>
      <AppDeepLink /><Tour headingLevel="h1" />
      <section className="day"><div className="wrap grid gap-12 py-20 lg:grid-cols-2 lg:gap-28 lg:py-36">
        <div><h2 className="h2">{t("safeTitle")}</h2><p className="lead mt-5">{t("safeText")}</p><Link href="/about-this-demo" className="link mt-5 inline-flex min-h-11 items-center">{t("safeLink")}</Link></div>
        <ul className="border-t border-line">{(["age", "moderation", "messaging", "location", "peers", "escalation"] as const).map((k) => <li key={k} className="border-b border-line py-4">{t(`safe.${k}`)}</li>)}</ul>
      </div></section>
      <SupportPreview /><Multilingual />
    </>
  );
}
