import { useState } from 'react';
import { Menu, PhoneCall, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({ onNavigateSection }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DBEAFE] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <BrandLogo className="transition-transform duration-200 group-hover:scale-105" />
          <div>
            <span className="font-display block text-base font-bold tracking-tight text-[#0F1E3D] sm:text-lg">
              Chola Finance Capital
            </span>
            <span className="block text-[11px] font-semibold tracking-wider text-[#1D4ED8] uppercase">
              Tamil Nadu Private Capital
            </span>
          </div>
        </button>

        {/* Desktop Navigation (Strictly Public Client Links) */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <button
            type="button"
            onClick={() => handleNavClick('how-it-works')}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('loan-eligibility')}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            Loan Eligibility
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('apply-now')}
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
          >
            Apply Now
          </button>
        </nav>

        {/* Right CTA & Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleNavClick('apply-now')}
            className="hidden items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#1D4ED8]/25 transition-all hover:bg-[#1E40AF] hover:shadow-md active:scale-[0.98] sm:inline-flex"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Request Call Back</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#F8FBFF] p-2 text-[#1E3A8A] transition-colors hover:bg-[#EFF6FF] lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#DBEAFE] bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleNavClick('how-it-works')}
              className="rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('loan-eligibility')}
              className="rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
            >
              Loan Eligibility
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('apply-now')}
              className="rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
            >
              Apply Now
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('apply-now')}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1E40AF]"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Request Call Back</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
