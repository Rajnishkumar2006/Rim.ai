import { LandingHero } from '@/components/landing/hero';
import { TrustedCompanies } from '@/components/landing/trusted-companies';
import { FeaturesGrid } from '@/components/landing/features-grid';
import { IntegrationsShowcase } from '@/components/landing/integrations-showcase';
import { PricingSection } from '@/components/landing/pricing-section';
import { TestimonialsSection } from '@/components/landing/testimonials';
import { FAQSection } from '@/components/landing/faq';
import { LandingFooter } from '@/components/landing/footer';
import { LandingNavbar } from '@/components/landing/navbar';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />
      <main>
        <LandingHero />
        <TrustedCompanies />
        <FeaturesGrid />
        <IntegrationsShowcase />
        <PricingSection />
        <TestimonialsSection />
        <FAQSection />
      </main>
      <LandingFooter />
    </div>
  );
}
