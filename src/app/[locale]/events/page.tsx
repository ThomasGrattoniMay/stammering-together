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
      <section className="day"><div className="wrap py-16 lg:py-24"><h2 className="sr-only">{t("app.events.title")}</h2><EventsExplorer /></div></section>
      <section id="library" className="day tint"><div className="wrap py-20 lg:py-32"><div className="mb-8 max-w-2xl"><h2 className="h2">{t("eventsPage.libraryTitle")}</h2><p className="lead mt-4">{t("eventsPage.libraryText")}</p></div><LibraryExplorer /></div></section>
      <CommunityPreview />
    </>
  );
}
