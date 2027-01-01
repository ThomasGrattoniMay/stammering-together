import { useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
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
      <section className="pb-20 lg:pb-28"><div className="wrap"><h2 className="sr-only">{t("map.results")}</h2><NetworkExplorer detailed /><p className="mt-8 max-w-3xl border-t border-line pt-6">{t("app.discover.absent")} {t("networkPage.correct")}</p></div></section>
      <Invitation />
    </>
  );
}
