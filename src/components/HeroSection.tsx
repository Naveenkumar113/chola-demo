import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Landmark,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { MAX_LOAN_LAKHS, MIN_LOAN_LAKHS } from '../types/lead';
import { formatLakhsCurrency } from '../utils/formatters';

interface HeroSectionProps {
  onApplyWithEstimate: (propertyValueLakhs: number, loanAmountLakhs: number) => void;
  onScrollToSection: (sectionId: string) => void;
}

export function HeroSection({
  onApplyWithEstimate,
  onScrollToSection,
}: HeroSectionProps) {
  const [propertyValueLakhs, setPropertyValueLakhs] = useState<number>(1000);

  const rawMaxLoan = Math.floor(propertyValueLakhs * 0.5);
  const eligibleLoanLakhs = Math.min(
    MAX_LOAN_LAKHS,
    Math.max(MIN_LOAN_LAKHS, rawMaxLoan)
  );

  const highlights = [
    {
      icon: ShieldCheck,
      title: 'No CIBIL Score Check',
      subtitle: 'Past credit scores do not block sanction',
    },
    {
      icon: FileCheck2,
      title: 'No Heavy Income Proof Hassle',
      subtitle: 'Asset-first underwriting, not 3-year ITR delays',
    },
    {
      icon: Landmark,
      title: '₹50 Lakhs to ₹150 Crores Loan Range',
      subtitle: 'High-ticket private liquidity for promoters',
    },
    {
      icon: MapPin,
      title: 'Tamil Nadu Only',
      subtitle: 'Dedicated coverage across all 38 TN districts',
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-[#DBEAFE] bg-white bg-architectural-grid">
      <div
        className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[520px] rounded-full bg-[#DBEAFE]/55 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 h-[320px] w-[420px] rounded-full bg-[#EFF6FF] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#1E40AF]">
              <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>EXCLUSIVELY FOR PROPERTY OWNERS IN TAMIL NADU</span>
            </div>

            <h1 className="font-display mt-5 text-3xl leading-[1.14] font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl lg:text-5xl">
              Property-Backed Private Finance Across{' '}
              <span className="text-[#1D4ED8]">Tamil Nadu</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Get up to{' '}
              <strong className="font-semibold text-[#0F1E3D]">
                50% of Your Property Value
              </strong>{' '}
              — structured private capital from{' '}
              <strong className="font-semibold text-[#1D4ED8]">
                ₹50 Lakhs to ₹150 Crores
              </strong>{' '}
              built for business owners, developers, and industrialists without
              conventional bank delays.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onScrollToSection('apply-now')}
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-[#1D4ED8]/25 transition-all hover:bg-[#1E40AF] hover:shadow-lg hover:shadow-[#1D4ED8]/30 active:scale-[0.98]"
              >
                <span>Apply for Property Finance</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onScrollToSection('how-it-works')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#F4F8FF] px-6 py-3.5 text-base font-semibold text-[#1E40AF] transition-colors hover:bg-[#E6F0FD]"
              >
                <span>See How 50% LTV Works</span>
              </button>
            </div>

            {/* 4 Key Highlights */}
            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group flex items-start gap-3.5 rounded-2xl border border-[#DBEAFE] bg-[#F4F8FF]/90 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:bg-[#EFF6FF] hover:shadow-sm"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1D4ED8] shadow-xs ring-1 ring-[#DBEAFE]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-[#0F1E3D]">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Interactive 50% LTV Capital Estimator */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#BFDBFE] bg-white p-6 shadow-xl shadow-[#1D4ED8]/8 sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <span className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
                    Instant Eligibility Preview
                  </span>
                  <h2 className="font-display mt-0.5 text-xl font-bold text-[#0F1E3D]">
                    50% Property Value Estimator
                  </h2>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#DBEAFE]">
                  <Building2 className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="hero-property-slider"
                      className="text-sm font-semibold text-[#334155]"
                    >
                      Estimated Property Value
                    </label>
                    <span className="font-display text-xl font-bold text-[#0F1E3D] tabular-nums">
                      {formatLakhsCurrency(propertyValueLakhs)}
                    </span>
                  </div>

                  <input
                    id="hero-property-slider"
                    type="range"
                    min={100}
                    max={30000}
                    step={50}
                    value={propertyValueLakhs}
                    onChange={(e) => setPropertyValueLakhs(Number(e.target.value))}
                    className="royal-slider mt-3 w-full"
                    aria-label="Estimated property value in Tamil Nadu"
                  />

                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#64748B] tabular-nums">
                    <span>₹1 Crore</span>
                    <span>₹150 Crore</span>
                    <span>₹300 Crore</span>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: '₹2 Cr Property', val: 200 },
                    { label: '₹10 Cr Property', val: 1000 },
                    { label: '₹50 Cr Property', val: 5000 },
                    { label: '₹200 Cr Property', val: 20000 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => setPropertyValueLakhs(preset.val)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        propertyValueLakhs === preset.val
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-[#EFF6FF] text-[#1E40AF] hover:bg-[#DBEAFE]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Output Card */}
                <div className="rounded-2xl border border-[#BFDBFE] bg-[#F4F8FF] p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1E40AF]">
                    <span>Maximum Private Funding (Up to 50% LTV)</span>
                    <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                      50% Cap
                    </span>
                  </div>
                  <div className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#1D4ED8] tabular-nums">
                    {formatLakhsCurrency(eligibleLoanLakhs)}
                  </div>
                  <ul className="mt-3.5 space-y-2 text-xs text-[#334155]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <span>Zero CIBIL score dependency</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <span>Commercial, industrial &amp; residential TN properties</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <span>Confidential direct underwriting review</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onApplyWithEstimate(propertyValueLakhs, eligibleLoanLakhs)
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3.5 text-sm font-semibold text-white shadow-sm shadow-[#1D4ED8]/25 transition-all hover:bg-[#1E40AF] active:scale-[0.99]"
                >
                  <span>
                    Request {formatLakhsCurrency(eligibleLoanLakhs)} Against Property
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
