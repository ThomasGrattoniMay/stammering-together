import { useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { Benefits, Invitation } from "@/components/home/sections";
import { DashboardSection } from "@/components/blocks";
import { Model } from "@/components/home/model";
import { InterestSection } from "@/components/interest-form";
import { Link } from "@/i18n/routing";
import { Phone } from "@/components/phone";
import type { Screen } from "@/prototype/store";

export const generateMetadata = pageMetadata("charities", "/for-charities");
const eventsScreen: Screen = { screen: "discover", view: "events" };

export default async function Page(props: PageProps) { await pageLocale(props); return <Charities />; }

function Charities() {
  const t = useTranslations();
  return (
    <>
      <div className="[&>section]:border-t-0 [&>section]:pt-12 lg:[&>section]:pt-20"><Benefits headingLevel="h1" /></div>
      <DashboardSection />
      <section className="bg-paper border-b border-line pb-20 lg:pb-28"><div className="wrap grid items-center gap-12 border-t border-line pt-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-24"><div><h2 className="h2">{t("charitiesPage.phoneTitle")}</h2><p className="lead mt-5 max-w-xl">{t("charitiesPage.phoneText")}</p><Link href="/get-involved" className="btn btn-ink mt-8">{t("invitation.cta")}</Link></div><Phone start={eventsScreen} className="mx-auto" /></div></section>
      <Model /><Invitation /><InterestSection />
    </>
  );
}
