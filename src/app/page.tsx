import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { FeatureGrid } from "@/components/landing/feature-grid";
import { ExampleSection } from "@/components/landing/example-section";
import { OpenSourceSection } from "@/components/landing/open-source-section";
import { CallToAction } from "@/components/landing/call-to-action";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <HeroSection />
        <HowItWorks />
        <FeatureGrid />
        <ExampleSection />
        <OpenSourceSection />
        <CallToAction />
      </main>
      <SiteFooter />
    </>
  );
}
