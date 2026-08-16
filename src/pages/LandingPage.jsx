import { SiteHeader } from "../components/features/landing/SiteHeader";
import { Hero } from "../components/features/landing/Hero";
import { BrandFeelBand } from "../components/features/landing/BrandFeelBand";
import { HowItWorks } from "../components/features/landing/HowItWorks";
import { FeatureShowcase } from "../components/features/landing/FeatureShowcase";
import { ClosingCTA } from "../components/features/landing/ClosingCTA";
import { SiteFooter } from "../components/features/landing/SiteFooter";

/**
 * The public marketing page at "/". Account-first funnel: every CTA leads to
 * /signup. The in-browser calculator (PayoffCalculatorSection) still exists
 * in the codebase, tested and working — it's just not mounted here anymore,
 * so it stays available to bring back later without rebuilding it.
 */
export default function LandingPage() {
  return (
    <div
      id="top"
      className="min-h-screen font-sans text-brand-navy"
      style={{
        colorScheme: "light",
        background: "radial-gradient(ellipse 80% 50% at 15% 0%, rgba(217,243,238,0.7), transparent), radial-gradient(ellipse 60% 40% at 100% 20%, rgba(47,128,237,0.06), transparent), #F7FAFC",
      }}
    >
      <SiteHeader />
      <Hero />
      <BrandFeelBand />
      <HowItWorks />
      <FeatureShowcase />
      <ClosingCTA />
      <SiteFooter />
    </div>
  );
}
