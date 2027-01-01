import { useTranslations } from "next-intl";
import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { siteConfig } from "@/config/site";
import { PageIntro } from "@/components/blocks";
import { Link } from "@/i18n/routing";

export const generateMetadata = pageMetadata("contact", "/contact");

export default async function Page(props: PageProps) { await pageLocale(props); return <Contact />; }

function Contact() {
  const t = useTranslations("contactPage");
  const { email } = siteConfig.contact;
  return (
    <PageIntro title={t("title")} text={t("text")}>
      <dl className="mt-14 border-t border-line [&>div]:grid [&>div]:gap-3 [&>div]:border-b [&>div]:border-line [&>div]:py-8 md:[&>div]:grid-cols-[18rem_1fr] [&_dt]:text-[1.3rem] [&_dt]:font-semibold [&_dt]:tracking-tight">
        <div><dt>{t("charity")}</dt><dd><p>{t("charityText")}</p><Link href="/get-involved" className="btn btn-ink mt-5">{t("charityCta")}</Link></dd></div>
        <div><dt>{t("write")}</dt><dd>{email ? <a className="link text-[1.2rem]" href={`mailto:${email}`}>{email}</a> : <p>{t("noEmail")}</p>}</dd></div>
        <div><dt>{t("support")}</dt><dd><p>{t("supportText")}</p><Link href="/network" className="link mt-3 inline-flex min-h-11 items-center">{t("supportCta")}</Link></dd></div>
        <div><dt>{t("urgent")}</dt><dd>{t("urgentText")}</dd></div>
      </dl>
    </PageIntro>
  );
}
