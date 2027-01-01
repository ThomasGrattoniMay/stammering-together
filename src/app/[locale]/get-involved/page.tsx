import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { InterestSection } from "@/components/interest-form";
import { Invitation } from "@/components/home/sections";

export const generateMetadata = pageMetadata("involved", "/get-involved");

export default async function Page(props: PageProps) { await pageLocale(props); return <><InterestSection headingLevel="h1" /><Invitation /></>; }
