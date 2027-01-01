import { useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { CountryDirectory } from "@/components/country-directory";
import { NetworkExplorer } from "@/components/network-explorer";
import { Invitation } from "@/components/home/sections";
import { PageIntro } from "@/components/blocks";

export const generateMetadata = pageMetadata("network", "/network");

export default async function Page(props: PageProps) { await pageLocale(props); return <Network />; }

function Network() {
  const t = useTranslations();
  return (
    <>
      <PageIntro title={t.rich("map.title", { a: (c) => <span className="accent">{c}</span> })} text={t("map.text")} />
      <section className="day"><div className="wrap py-16 lg:py-24">
        <div className="mb-12 grid gap-x-16 gap-y-5 lg:mb-16 lg:grid-cols-12"><h2 className="h2 lg:col-span-7">{t.rich("directory.title", { a: (c) => <span className="accent">{c}</span> })}</h2><p className="lead max-w-md lg:col-span-5 lg:self-end">{t("directory.text")}</p></div>
        <CountryDirectory />
      </div></section>
      <section className="py-20 lg:py-28"><div className="wrap"><h2 className="h2 mb-10">{t("directory.map")}</h2><NetworkExplorer detailed /><p className="mt-8 max-w-3xl border-t border-line pt-6">{t("app.discover.absent")} {t("networkPage.correct")}</p></div></section>
      <Invitation />
    </>
  );
}
