import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { Hero } from "@/components/home/hero";
import { Challenge } from "@/components/home/challenge";
import { Model } from "@/components/home/model";
import { Tour } from "@/components/home/tour";
import { Benefits, CommunityPreview, EventsPreview, Invitation, Mission, Multilingual, SupportPreview } from "@/components/home/sections";
import { DashboardSection, MapSection } from "@/components/blocks";
import { Faq, FounderSection } from "@/components/founder-faq";
import { InterestSection } from "@/components/interest-form";

export const generateMetadata = pageMetadata("home", "");

export default async function Home(props: PageProps) {
  await pageLocale(props);
  return (
    <>
      <Hero /><Mission /><Challenge /><Model /><MapSection /><Tour /><EventsPreview /><CommunityPreview /><SupportPreview /><Multilingual />
      <Benefits /><DashboardSection /><Invitation /><FounderSection /><Faq limit={5} /><InterestSection />
    </>
  );
}
