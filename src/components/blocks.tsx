import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { NetworkExplorer } from "./network-explorer";
import { Dashboard } from "@/dashboard/lazy";

const accent = { a: (c: React.ReactNode) => <span className="accent">{c}</span> };

export function MapSection() {
  const t = useTranslations("map");
  return (
    <section className="py-20 lg:py-28"><div className="wrap">
      <div className="mb-10 grid items-end gap-6 lg:grid-cols-[7fr_5fr] lg:gap-16"><h2 className="h2">{t.rich("title", accent)}</h2><p className="lead">{t("text")}</p></div>
      <NetworkExplorer /><Link href="/network" className="btn btn-line mt-8">{t("more")}</Link>
    </div></section>
  );
}

export function DashboardSection() {
  const t = useTranslations("dashboard");
  return (
    <section id="dashboard" className="border-t border-line bg-paper py-20 lg:py-28"><div className="wrap"><div className="mb-10 max-w-2xl"><h2 className="h2">{t("title")}</h2><p className="lead mt-5">{t("text")}</p></div><Dashboard /></div></section>
  );
}

export function PageIntro({ title, text, children }: { title: React.ReactNode; text?: string; children?: React.ReactNode }) {
  return <div className="wrap pt-12 pb-14 lg:pt-20 lg:pb-20"><h1 className="h1 max-w-5xl">{title}</h1>{text && <p className="lead mt-7 max-w-2xl">{text}</p>}{children}</div>;
}
