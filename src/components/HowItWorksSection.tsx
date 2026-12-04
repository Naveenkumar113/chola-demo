import {
  AlertCircle,
  CheckCircle2,
  Shield,
  XCircle,
} from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

export function HowItWorksSection() {
  const { ref, isVisible } = useRevealOnScroll();

  const bankBottlenecks = [
    'Automatic rejections due to low or fluctuating CIBIL scores',
    'Heavy 3-year audited ITR, GST, and DSCR cash-flow paperwork',
    'Months of layered branch-to-head-office credit committee delays',
    'Rigid caps for high-value ₹10 Cr – ₹150 Cr business funding',
  ];

  const cholaAdvantages = [
    'Zero CIBIL score barrier — underwriting rests on property equity',
    'No heavy income proof hassle for asset-rich business promoters',
    'Up to 50% of verified Tamil Nadu property market valuation',
    'Direct, confidential review by senior private capital leadership',
  ];

  return (
    <section
      id="how-it-works"
      ref={ref}
      className={`reveal-section border-b border-[#DBEAFE] bg-white py-16 sm:py-20 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Section Intro + loan-agreement.jpeg Illustration */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#F0F6FF] px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <Shield className="h-3.5 w-3.5" />
              Why Choose Chola Finance Capital
            </span>
            <h2 className="font-display mt-3.5 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-3xl lg:text-4xl">
              Fast, Asset-Backed Approval Over Bank Bureaucracy
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Traditional banks judge established business owners by rigid CIBIL
              algorithms and historic tax ratios. We lend cleanly against the
              real-world strength of your Tamil Nadu property—with direct owner
              review and zero bureau dependency.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div
              className={`reveal-scale mx-auto w-full max-w-[250px] overflow-hidden rounded-2xl border border-[#DBEAFE] bg-white p-4 shadow-[0_20px_48px_-16px_rgba(29,78,216,0.16)] transition-transform duration-300 hover:-translate-y-1 md:max-w-[400px] lg:max-w-[520px] ${
                isVisible ? 'is-visible' : ''
              }`}
            >
              <img
                src="/images/loan-agreement.jpeg"
                alt="Fast property-backed loan agreement without CIBIL or heavy income proof bottlenecks"
                className="mx-auto h-auto max-h-[190px] w-full object-contain md:max-h-[280px] lg:max-h-[340px]"
              />
            </div>
          </div>
        </div>

        {/* Contrast Comparison Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Traditional Bank Bottlenecks */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 shadow-xs sm:p-8">
            <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <span className="text-xs font-bold tracking-wider text-[#64748B] uppercase">
                  Conventional Lending
                </span>
                <h3 className="font-display mt-1 text-xl font-bold text-[#334155]">
                  Traditional Bank Bottlenecks
                </h3>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#64748B] ring-1 ring-[#E2E8F0]">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>

            <ul className="mt-6 space-y-4">
              {bankBottlenecks.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-[#475569]">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#94A3B8]" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Chola Finance Capital Private Lending */}
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#2563EB] bg-[#F0F6FF]/60 p-6 shadow-lg shadow-[#1D4ED8]/10 sm:p-8">
            <div className="flex items-center justify-between gap-3 border-b border-[#BFDBFE] pb-4">
              <div>
                <span className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
                  Property-Value-Based Finance
                </span>
                <h3 className="font-display mt-1 text-xl font-bold text-[#0F1E3D]">
                  Chola Finance Capital Advantage
                </h3>
              </div>
              <div className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#BFDBFE]">
                Up to 50% Value
              </div>
            </div>

            <ul className="mt-6 space-y-4">
              {cholaAdvantages.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm font-medium text-[#0F1E3D]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
