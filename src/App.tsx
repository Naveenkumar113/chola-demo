import { useEffect, useState } from 'react';
import { AdminPortal } from './components/AdminPortal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { LoanInquiryForm } from './components/LoanInquiryForm';
import { LoanRangeSection } from './components/LoanRangeSection';
import { Navbar } from './components/Navbar';
import { leadService } from './services/leadService';
import type { LeadStatus, LoanLead, LoanLeadInput } from './types/lead';

function isAdminRoute(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin';
}

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [leads, setLeads] = useState<LoanLead[]>(() => leadService.getAll());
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

  const handleCreateLead = (input: LoanLeadInput): LoanLead => {
    const created = leadService.create(input);
    setLeads(leadService.getAll());
    return created;
  };

  const handleUpdateLeadStatus = (id: string, status: LeadStatus) => {
    const updated = leadService.updateStatus(id, status);
    setLeads(updated);
  };

  const handleResetDemoData = () => {
    const restored = leadService.resetDemoData();
    setLeads(restored);
  };

  // Strictly separated /admin route — never rendered on public /
  if (isAdminRoute(pathname)) {
    return (
      <AdminPortal
        leads={leads}
        onUpdateStatus={handleUpdateLeadStatus}
        onResetDemoData={handleResetDemoData}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#0F1E3D]">
      <Navbar onNavigateSection={scrollToSection} />
      <main>
        <HeroSection
          onApplyWithEstimate={handleApplyWithEstimate}
          onScrollToSection={scrollToSection}
        />
        <HowItWorksSection />
        <LoanRangeSection onSelectPresetAmount={handleSelectPresetAmount} />
        <LoanInquiryForm
          prefillValues={formPrefill}
          onSubmitLead={handleCreateLead}
        />
      </main>
      <Footer onNavigateSection={scrollToSection} />
    </div>
  );
}

export default App;
