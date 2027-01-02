import { pageLocale, pageMetadata, type PageProps } from "@/lib/page";
import { Hero } from "@/components/home/hero";
import { Challenge } from "@/components/home/challenge";
import { Model } from "@/components/home/model";
import { Voices } from "@/components/home/voices";
import { Tour } from "@/components/home/tour";
import { Benefits, EventsPreview, Invitation, Mission } from "@/components/home/sections";
import { DashboardSection, MapSection } from "@/components/blocks";
import { FounderSection } from "@/components/founder-faq";
import { InterestSection } from "@/components/interest-form";

export const generateMetadata = pageMetadata("home", "");

export default async function Home(props: PageProps) {
  await pageLocale(props);
  return (
    <>
      <Hero /><Mission /><Challenge /><Model /><MapSection /><Voices /><Tour /><EventsPreview />
      <Benefits /><DashboardSection /><Invitation /><FounderSection /><InterestSection />
    </>
  );
}
