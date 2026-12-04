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
import { useScroll3D } from '../hooks/useScroll3D';
import { MAX_LOAN_LAKHS, MIN_LOAN_LAKHS } from '../types/lead';
import { formatLakhsCurrency } from '../utils/formatters';
import { Tilt3DCard } from './Tilt3DCard';

interface HeroSectionProps {
  onApplyWithEstimate: (propertyValueLakhs: number, loanAmountLakhs: number) => void;
  onScrollToSection: (sectionId: string) => void;
}

export function HeroSection({
  onApplyWithEstimate,
  onScrollToSection,
}: HeroSectionProps) {
  const [propertyValueLakhs, setPropertyValueLakhs] = useState<number>(1000);
  const { ref, progress } = useScroll3D(0.05);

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

  // Parallax depth offset for floating glass pills and subtle background watermark
  const floatShift = Math.round(progress * 10 * 10) / 10;
  const bgShiftY = Math.round(progress * -22 * 10) / 10;

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-b border-[#DBEAFE] bg-white"
    >
      {/* Background Business-Growth Layer (z-0, non-interactive) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Base crisp-white & soft light-blue surface gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/88 via-white/78 to-[#F0F6FF]/85 lg:bg-gradient-to-r lg:from-white/90 lg:via-white/75 lg:to-[#E6F0FF]/60" />

        <div
          className="relative h-full w-full will-change-transform"
          style={{
            transform: `translate3d(0, ${bgShiftY}px, 0)`,
            transition: 'transform 120ms linear',
          }}
        >
          <img
            src="/images/hero-growth-bg.jpg"
            alt=""
            className="h-full w-full object-cover object-top opacity-25 lg:object-center lg:opacity-30"
          />
        </div>

        {/* Soft left text-readability feather so the watermark stays subtle behind headline */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-white/20 to-[#F0F6FF]/35 lg:bg-gradient-to-r lg:from-white/60 lg:via-white/25 lg:to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-18">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="hero-enter inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#F0F6FF]/95 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#1E40AF] shadow-2xs backdrop-blur-xs">
              <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span>EXCLUSIVELY FOR PROPERTY OWNERS IN TAMIL NADU</span>
            </div>

            <h1 className="hero-enter-delay-1 font-display mt-5 text-3xl leading-[1.12] font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl lg:text-[2.95rem]">
              Property-Backed Private Finance Across{' '}
              <span className="bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] bg-clip-text text-transparent">
                Tamil Nadu
              </span>
            </h1>

            <p className="hero-enter-delay-2 mt-4 max-w-xl text-base leading-relaxed text-[#334155] sm:text-lg">
              Get up to{' '}
              <strong className="font-semibold text-[#0F1E3D]">
                50% of Your Property Value
              </strong>{' '}
              — structured private capital from{' '}
              <strong className="font-semibold text-[#1D4ED8]">
                ₹50 Lakhs to ₹150 Crores
              </strong>{' '}
              with zero CIBIL score checks or heavy income proof bottlenecks.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-enter-delay-3 mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onScrollToSection('apply-now')}
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#1D4ED8]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#1D4ED8]/35 active:scale-[0.98]"
              >
                <span>Apply for Loan</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onScrollToSection('how-it-works')}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#BFDBFE] bg-white/90 px-6 py-3.5 text-base font-semibold text-[#1E40AF] backdrop-blur-xs transition-all duration-200 hover:bg-[#E6F0FF]"
              >
                <span>See How 50% LTV Works</span>
              </button>
            </div>

            {/* 4 Key Highlights Grid */}
            <div className="hero-enter-delay-3 mt-8 grid gap-3 sm:grid-cols-2">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group flex items-start gap-3 rounded-2xl border border-[#DBEAFE] bg-white/85 p-3.5 backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:bg-white hover:shadow-md hover:shadow-[#1D4ED8]/10"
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

          {/* Right Column: 3D Layered Hero Showcase + Floating Depth Badges + Quick 50% LTV */}
          <div className="lg:col-span-6">
            <Tilt3DCard
              scrollProgress={progress}
              scrollBias="right"
              maxTilt={7}
              className="rounded-3xl border border-[#BFDBFE] bg-white/90 p-4 shadow-[0_28px_64px_-20px_rgba(29,78,216,0.25)] backdrop-blur-md sm:p-6"
            >
              {/* Layered 3D Property Frame */}
              <div className="preserve-3d relative mx-auto w-full max-w-[260px] md:max-w-[430px] lg:max-w-[580px]">
                <div className="overflow-hidden rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF] shadow-lg shadow-[#1D4ED8]/12">
                  <img
                    src="/images/property-loan.jpg"
                    alt="Property-backed private finance up to 50% of property value in Tamil Nadu"
                    className="h-auto max-h-[180px] w-full object-cover md:max-h-[290px] lg:max-h-[340px]"
                  />
                </div>

                {/* Floating Depth Badge 1 — Top Left */}
                <div
                  className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/90 px-2.5 py-1.5 text-[11px] font-bold text-[#1D4ED8] shadow-md shadow-[#1D4ED8]/15 backdrop-blur-md sm:top-3.5 sm:left-3.5 sm:px-3"
                  style={{
                    transform: `translate3d(0, ${-floatShift * 0.4}px, 34px)`,
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                  <span>Up to 50% Property Value</span>
                </div>

                {/* Floating Depth Badge 2 — Top Right (tablet/desktop) */}
                <div
                  className="pointer-events-none absolute top-3.5 right-3.5 hidden items-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#1D4ED8]/95 px-3 py-1.5 text-[11px] font-bold text-white shadow-md shadow-[#1D4ED8]/25 backdrop-blur-md sm:flex"
                  style={{
                    transform: `translate3d(0, ${floatShift * 0.5}px, 42px)`,
                  }}
                >
                  <Landmark className="h-3.5 w-3.5 shrink-0" />
                  <span>₹50L – ₹150Cr</span>
                </div>

                {/* Floating Depth Badge 3 — Bottom Left (tablet/desktop) */}
                <div
                  className="pointer-events-none absolute bottom-3.5 left-3.5 hidden items-center gap-1.5 rounded-xl border border-white/85 bg-white/92 px-3 py-1.5 text-[11px] font-bold text-[#0F1E3D] shadow-md shadow-[#1D4ED8]/15 backdrop-blur-md md:flex"
                  style={{
                    transform: `translate3d(0, ${floatShift * 0.35}px, 30px)`,
                  }}
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                  <span>No CIBIL Check</span>
                </div>

                {/* Floating Depth Badge 4 — Bottom Right */}
                <div
                  className="pointer-events-none absolute right-2.5 bottom-2.5 flex items-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#F0F6FF]/95 px-2.5 py-1.5 text-[11px] font-bold text-[#1E3A8A] shadow-md shadow-[#1D4ED8]/15 backdrop-blur-md sm:right-3.5 sm:bottom-3.5 sm:px-3"
                  style={{
                    transform: `translate3d(0, ${-floatShift * 0.3}px, 38px)`,
                  }}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" />
                  <span>Tamil Nadu Only</span>
                </div>
              </div>

              {/* Compact 50% LTV Quick Calculator */}
              <div
                className="mt-5 rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF] p-4 sm:p-5"
                style={{ transform: 'translate3d(0, 0, 18px)' }}
              >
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
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1E3A8A] sm:w-auto"
                  >
                    <span>Proceed with {formatLakhsCurrency(eligibleLoanLakhs)}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>

        {/* 4 Floating Depth Trust Strip */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 lg:grid-cols-4 lg:gap-4">
          {[
            {
              icon: Building2,
              label: 'Up to 50% Property Value',
              detail: 'Transparent LTV cap',
            },
            {
              icon: Landmark,
              label: '₹50L – ₹150Cr Range',
              detail: 'High-ticket capacity',
            },
            {
              icon: ShieldCheck,
              label: 'No CIBIL Check',
              detail: 'Asset-first review',
            },
            {
              icon: MapPin,
              label: 'Tamil Nadu Only',
              detail: 'All 38 districts covered',
            },
          ].map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.label}
                className="flex items-center gap-3 rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF]/80 px-4 py-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:bg-white hover:shadow-md hover:shadow-[#1D4ED8]/8"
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
