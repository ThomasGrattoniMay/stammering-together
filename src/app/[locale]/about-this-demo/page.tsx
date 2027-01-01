import { useLocale, useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { PageIntro } from "@/components/blocks";

export const generateMetadata = pageMetadata("demo", "/about-this-demo");

export default async function Page(props: PageProps) { await pageLocale(props); return <Demo />; }

function Demo() {
  const t = useTranslations("demoPage");
  const common = useTranslations("common");
  const locale = useLocale();
  const list = (group: "works" | "simulated" | "needed" | "privacy", keys: readonly string[]) => (
    <section className="grid gap-5 border-t border-line py-10 lg:grid-cols-[18rem_1fr] lg:gap-16"><h2 className="h3">{t(`${group}.title`)}</h2><ul className="max-w-2xl list-disc space-y-2.5 ps-5 marker:text-teal-2">{keys.map((k) => <li key={k}>{t(`${group}.${k}` as "works.one")}</li>)}</ul></section>
  );
  return <>{locale !== "en" && <p className="wrap pt-8 text-[14px] text-muted">{common("englishOnly")}</p>}<div lang="en" dir="ltr"><PageIntro title={t("title")} text={t("text")}><div className="mt-14">{list("works", ["one", "two", "three", "four"])}{list("simulated", ["one", "two", "three", "four"])}{list("needed", ["one", "two", "three", "four"])}{list("privacy", ["one", "two", "three"])}</div></PageIntro></div></>;
}
