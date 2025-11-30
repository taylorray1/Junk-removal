import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import SEOHead from '../components/SEOHead';
import Hero from '../components/Hero';
import MonthlySpecial from '../components/MonthlySpecial';
import CompetitiveAdvantages from '../components/CompetitiveAdvantages';
import Services from '../components/Services';
import AdditionalServices from '../components/AdditionalServices';
import TextForQuote from '../components/TextForQuote';
import Pricing from '../components/Pricing';
import ServiceAreas from '../components/ServiceAreas';
import FAQ from '../components/FAQ';
import CTASection from '../components/CTASection';
import Contact from '../components/Contact';
import EmailSignup from '../components/EmailSignup';

export default function HomePage() {
  return (
    <>
      <Navigation />
      <SEOHead />
      <Hero />
      <MonthlySpecial />
      <CompetitiveAdvantages />
      <Services />
      <AdditionalServices />
      <TextForQuote />
      <Pricing />
      <ServiceAreas />
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <EmailSignup />
        </div>
      </section>
      <FAQ />
      <CTASection />
      <Contact />
      <Footer />
    </>
  );
}
