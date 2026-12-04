import { MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  return (
    <footer className="bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-[#DBEAFE] bg-[#F4F8FF] p-7 sm:p-9 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" />
              <div>
                <div className="font-display text-lg font-bold text-[#0F1E3D]">
                  Chola Finance Capital
                </div>
                <div className="text-xs font-semibold text-[#1D4ED8]">
                  Private Property-Backed Finance • Tamil Nadu
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#475569]">
              Structured high-value private financing from ₹50 Lakhs to ₹150
              Crores against immovable property across Tamil Nadu—up to 50% of
              property valuation with zero CIBIL barriers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 lg:col-span-6">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#1E3A8A] uppercase">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#475569]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('how-it-works')}
                    className="hover:text-[#1D4ED8]"
                  >
                    How It Works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('loan-eligibility')}
                    className="hover:text-[#1D4ED8]"
                  >
                    Loan Eligibility
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('apply-now')}
                    className="hover:text-[#1D4ED8]"
                  >
                    Apply Now
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#1E3A8A] uppercase">
                Regional Focus
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#475569]">
                <li className="flex items-center gap-1.5 font-medium text-[#0F1E3D]">
                  <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Tamil Nadu Only</span>
                </li>
                <li>Chennai • Coimbatore</li>
                <li>Madurai • Trichy • Salem</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-xs text-[#64748B] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Chola Finance Capital. Private
            Property-Backed Lending Exclusively in Tamil Nadu.
          </p>
          <p>Sanctions subject to clear property title &amp; 50% LTV valuation.</p>
        </div>
      </div>
    </footer>
  );
}
