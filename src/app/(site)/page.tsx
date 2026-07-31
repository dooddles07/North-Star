import { HeroScrub } from "@/components/home/hero-scrub";
import { FitmentBand } from "@/components/home/fitment-band";
import { DropMarquee } from "@/components/home/drop-marquee";
import { CategoryBento } from "@/components/home/category-bento";
import { FeaturedRail } from "@/components/home/featured-rail";
import { BuildStory } from "@/components/home/build-story";
import { TrustRow } from "@/components/home/trust-row";

export default function Home() {
  return (
    <>
      <HeroScrub />
      <FitmentBand />
      <DropMarquee />
      <CategoryBento />
      <FeaturedRail />
      <BuildStory />
      <TrustRow />
    </>
  );
}
