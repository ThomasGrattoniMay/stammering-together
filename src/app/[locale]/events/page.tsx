import { useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { EventsExplorer, LibraryExplorer } from "@/components/events-explorer";
import { CommunityPreview } from "@/components/home/sections";
import { PageIntro } from "@/components/blocks";

export const generateMetadata = pageMetadata("events", "/events");

export default async function Page(props: PageProps) { await pageLocale(props); return <Events />; }

function Events() {
  const t = useTranslations();
  return (
    <>
      <PageIntro title={t.rich("eventsHome.title", { a: (c) => <span className="accent">{c}</span> })} text={t("eventsPage.text")} />
      <section className="pb-20 lg:pb-28"><div className="wrap"><h2 className="sr-only">{t("app.events.title")}</h2><EventsExplorer /></div></section>
      <section id="library" className="border-y border-line bg-paper py-20 lg:py-28"><div className="wrap"><div className="mb-8 max-w-2xl"><h2 className="h2">{t("eventsPage.libraryTitle")}</h2><p className="lead mt-4">{t("eventsPage.libraryText")}</p></div><LibraryExplorer /></div></section>
      <CommunityPreview />
    </>
  );
}
