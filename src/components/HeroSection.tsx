import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileCheck2,
  Landmark,
  Lock,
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
      title: '₹50 Lakhs to ₹150 Crores',
      subtitle: 'High-ticket private liquidity for promoters',
    },
    {
      icon: MapPin,
      title: 'Tamil Nadu Only',
      subtitle: 'Dedicated coverage across all 38 TN districts',
    },
  ];

  const trustBadges = [
    {
      icon: MapPin,
      label: '100% Tamil Nadu Coverage',
      detail: 'All 38 districts served',
    },
    {
      icon: Building2,
      label: 'Up to 50% Property Value',
      detail: 'Transparent LTV cap',
    },
    {
      icon: Landmark,
      label: '₹50L – ₹150Cr Ticket Size',
      detail: 'Built for scale',
    },
    {
      icon: Lock,
      label: 'Direct Confidential Review',
      detail: 'No bureau footprint',
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-[#DBEAFE] bg-white bg-architectural-grid">
      <div
        className="pointer-events-none absolute -top-28 right-0 h-[440px] w-[540px] rounded-full bg-[#E6F0FF]/80 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 h-[340px] w-[420px] rounded-full bg-[#F0F6FF] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Authority Headline, CTAs & Key Highlights */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#F0F6FF] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#1E40AF]">
              <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>EXCLUSIVELY FOR PROPERTY OWNERS IN TAMIL NADU</span>
            </div>

            <h1 className="font-display mt-5 text-3xl leading-[1.12] font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl lg:text-[2.95rem]">
              Property-Backed Private Finance Across{' '}
              <span className="bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] bg-clip-text text-transparent">
                Tamil Nadu
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Get up to{' '}
              <strong className="font-semibold text-[#0F1E3D]">
                50% of Your Property Value
              </strong>{' '}
              — decisive private capital from{' '}
              <strong className="font-semibold text-[#1D4ED8]">
                ₹50 Lakhs to ₹150 Crores
              </strong>{' '}
              tailored for business owners, developers, and industrial promoters.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onScrollToSection('apply-now')}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#1D4ED8]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#1D4ED8]/30 active:scale-[0.98]"
              >
                <span>Apply for Property Finance</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onScrollToSection('how-it-works')}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#BFDBFE] bg-[#F0F6FF] px-6 py-3.5 text-base font-semibold text-[#1E40AF] transition-all duration-200 hover:bg-[#E6F0FF]"
              >
                <span>See How 50% LTV Works</span>
              </button>
            </div>

            {/* 4 Key Highlights Grid */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group flex items-start gap-3 rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF]/85 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:bg-[#E6F0FF]/80 hover:shadow-sm"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#1D4ED8] shadow-xs ring-1 ring-[#DBEAFE]">
                      <Icon className="h-4.5 w-4.5" />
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

          {/* Right Column: Property-Backed Hero Visual + Integrated 50% LTV Estimator */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#BFDBFE] bg-white p-4 shadow-[0_24px_56px_-18px_rgba(29,78,216,0.22)] sm:p-6">
              {/* Responsive Hero Property Image */}
              <div className="relative mx-auto w-full max-w-[270px] overflow-hidden rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF] shadow-md shadow-[#1D4ED8]/10 md:max-w-[420px] lg:max-w-[560px]">
                <img
                  src="/images/property-loan.jpg"
                  alt="Property-backed private finance up to 50% of property value in Tamil Nadu"
                  className="h-auto max-h-[190px] w-full object-cover md:max-h-[260px] lg:max-h-[300px]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F1E3D]/75 via-[#0F1E3D]/30 to-transparent p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#1D4ED8] shadow-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Up to 50% of Property Value
                    </span>
                    <span className="hidden rounded-full bg-[#1D4ED8] px-2.5 py-1 text-[11px] font-semibold text-white sm:inline-block">
                      Tamil Nadu Only
                    </span>
                  </div>
                </div>
              </div>

              {/* Compact Interactive 50% LTV Estimator */}
              <div className="mt-5 rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase">
                      Instant 50% LTV Calculator
                    </span>
                    <h2 className="font-display text-base font-bold text-[#0F1E3D] sm:text-lg">
                      Property Value:{' '}
                      <span className="text-[#1D4ED8] tabular-nums">
                        {formatLakhsCurrency(propertyValueLakhs)}
                      </span>
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] font-semibold text-[#475569]">
                      Eligible Capital
                    </span>
                    <span className="font-display text-xl font-extrabold text-[#1D4ED8] tabular-nums sm:text-2xl">
                      {formatLakhsCurrency(eligibleLoanLakhs)}
                    </span>
                  </div>
                </div>

                <input
                  id="hero-property-slider"
                  type="range"
                  min={100}
                  max={30000}
                  step={50}
                  value={propertyValueLakhs}
                  onChange={(e) => setPropertyValueLakhs(Number(e.target.value))}
                  className="royal-slider mt-3.5 w-full"
                  aria-label="Estimated property value in Tamil Nadu"
                />

                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#64748B] tabular-nums">
                  <span>₹1 Cr</span>
                  <span>₹150 Cr</span>
                  <span>₹300 Cr</span>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: '₹2 Cr', val: 200 },
                      { label: '₹10 Cr', val: 1000 },
                      { label: '₹50 Cr', val: 5000 },
                      { label: '₹200 Cr', val: 20000 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => setPropertyValueLakhs(preset.val)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                          propertyValueLakhs === preset.val
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-white text-[#1E40AF] ring-1 ring-[#DBEAFE] hover:bg-[#E6F0FF]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onApplyWithEstimate(propertyValueLakhs, eligibleLoanLakhs)
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] sm:w-auto"
                  >
                    <span>Proceed with {formatLakhsCurrency(eligibleLoanLakhs)}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Trust Badges Strip */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 lg:grid-cols-4 lg:gap-4">
          {trustBadges.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.label}
                className="flex items-center gap-3 rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF]/75 px-4 py-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:bg-white"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#1D4ED8] ring-1 ring-[#DBEAFE]">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-[#0F1E3D] sm:text-sm">
                    {badge.label}
                  </div>
                  <div className="truncate text-[11px] font-medium text-[#475569]">
                    {badge.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
