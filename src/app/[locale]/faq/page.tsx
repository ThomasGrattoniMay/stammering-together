import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { Faq } from "@/components/founder-faq";
import { InterestSection } from "@/components/interest-form";

export const generateMetadata = pageMetadata("faq", "/faq");

export default async function Page(props: PageProps) { await pageLocale(props); return <><Faq headingLevel="h1" /><InterestSection /></>; }
