import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { NetworkExplorer } from "./network-explorer";
import { Dashboard } from "@/dashboard/lazy";

const accent = { a: (c: React.ReactNode) => <span className="accent">{c}</span> };

export function MapSection() {
  const t = useTranslations("map");
  return (
    <section className="night"><div className="wrap py-20 lg:py-36">
      <div className="mb-12 grid gap-x-16 gap-y-6 lg:mb-20 lg:grid-cols-12"><h2 className="h1 settle lg:col-span-8">{t.rich("title", accent)}</h2><p className="lead lg:col-span-4 lg:self-end">{t("text")}</p></div>
      <NetworkExplorer /><Link href="/network" className="btn btn-line mt-10">{t("more")}</Link>
    </div></section>
  );
}

export function DashboardSection() {
  const t = useTranslations("dashboard");
  return (
    <section id="dashboard" className="night overflow-clip"><div className="wrap py-20 lg:py-36">
      <div className="mb-14 grid gap-x-16 gap-y-6 lg:mb-20 lg:grid-cols-12"><h2 className="h2 settle lg:col-span-6 lg:col-start-2">{t("title")}</h2><p className="lead lg:col-span-4 lg:col-start-8 lg:self-end">{t("text")}</p></div>
      {/* On a small screen the dashboard needs the whole width, so the display is put away. */}
      <div className="lg:mx-[3%]"><div className="display-case"><Dashboard /></div><div aria-hidden className="display-base max-lg:hidden" /></div>
    </div></section>
  );
}

export function PageIntro({ title, text, children }: { title: React.ReactNode; text?: string; children?: React.ReactNode }) {
  return <div className="wrap grid gap-x-16 gap-y-8 pt-16 pb-16 lg:grid-cols-12 lg:pt-32 lg:pb-24"><h1 className="h1 rise lg:col-span-9">{title}</h1>{text && <p className="lead max-w-2xl lg:col-span-6 lg:col-start-4">{text}</p>}{children && <div className="lg:col-span-12">{children}</div>}</div>;
}
