import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { Faq } from "@/components/founder-faq";
import { InterestSection } from "@/components/interest-form";

export const generateMetadata = pageMetadata("faq", "/faq");

export default async function Page(props: PageProps) { await pageLocale(props); return <><div className="[&>section]:border-t-0"><Faq headingLevel="h1" /></div><InterestSection /></>; }
