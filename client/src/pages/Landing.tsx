import { useTitle } from "@/lib/useTitle";
import { LANDING_CSS } from "@/features/landing/animation/landingCss";
import { ClosingSection } from "@/features/landing/sections/ClosingSection";
import {
  FeaturesSection,
  ProblemSection,
  RolesSection,
  TrySection,
} from "@/features/landing/sections/ContentSections";
import { HeroSection } from "@/features/landing/sections/HeroSection";
import { HowItWorksSection } from "@/features/landing/sections/HowItWorksSection";
import { LandingFooter } from "@/features/landing/sections/LandingFooter";
import { LandingNav } from "@/features/landing/sections/LandingNav";

export function Landing() {
  useTitle("Write, discuss and improve code together");

  return (
    <div className="overflow-x-clip">
      <style>{LANDING_CSS}</style>
      <LandingNav />
      <main>
        <HeroSection />
        <ProblemSection />
        <FeaturesSection />
        <RolesSection />
        <HowItWorksSection />
        <TrySection />
        <ClosingSection />
      </main>
      <LandingFooter />
    </div>
  );
}
