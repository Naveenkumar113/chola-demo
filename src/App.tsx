import { useEffect, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { BusinessPartnershipSection } from './components/BusinessPartnershipSection';
import { Footer } from './components/Footer';
import { GrowthBannerSection } from './components/GrowthBannerSection';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { LoanInquiryForm } from './components/LoanInquiryForm';
import { LoanRangeSection } from './components/LoanRangeSection';
import { Navbar } from './components/Navbar';
import { ValuationProcessSection } from './components/ValuationProcessSection';

function isAdminRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin';
}

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [formPrefill, setFormPrefill] = useState<{
    loanAmountLakhs?: number;
    propertyValueLakhs?: number;
    nonce: number;
  }>({ nonce: 0 });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplyWithEstimate = (
    propertyValueLakhs: number,
    loanAmountLakhs: number
  ) => {
    setFormPrefill({
      propertyValueLakhs,
      loanAmountLakhs,
      nonce: Date.now(),
    });
    scrollToSection('apply-now');
  };

  const handleSelectPresetAmount = (loanAmountLakhs: number) => {
    setFormPrefill({
      loanAmountLakhs,
      propertyValueLakhs: loanAmountLakhs * 2,
      nonce: Date.now(),
    });
    scrollToSection('apply-now');
  };

  if (isAdminRoute(pathname)) {
    return <AdminPortal />;
  }

  return (
    <div className="min-h-screen bg-white text-[#0F1E3D]">
      <Navbar onNavigateSection={scrollToSection} />
      <main>
        <HeroSection
          onApplyWithEstimate={handleApplyWithEstimate}
          onScrollToSection={scrollToSection}
        />
        <BusinessPartnershipSection
          onScrollToApply={() => scrollToSection('apply-now')}
        />
        <HowItWorksSection />
        <ValuationProcessSection />
        <LoanRangeSection onSelectPresetAmount={handleSelectPresetAmount} />
        <GrowthBannerSection
          onScrollToApply={() => scrollToSection('apply-now')}
        />
        <LoanInquiryForm prefillValues={formPrefill} />
      </main>
      <Footer onNavigateSection={scrollToSection} />
    </div>
  );
}

export default App;
