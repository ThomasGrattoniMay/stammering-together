import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { FounderSection } from "@/components/founder-faq";
import { Invitation, Mission } from "@/components/home/sections";

export const generateMetadata = pageMetadata("founder", "/founder");

export default async function Page(props: PageProps) { await pageLocale(props); return <><FounderSection headingLevel="h1" link={false} /><Mission /><Invitation /></>; }
