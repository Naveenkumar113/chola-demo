import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Landmark,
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
    'Direct, confidential review by Gokul & senior decision-makers',
  ];

  const steps = [
    {
      step: '01',
      icon: ClipboardCheck,
      title: 'Submit Property & Capital Brief',
      description:
        'Share your required funding (₹50 Lakhs – ₹150 Crores), estimated property value, business activity, and Tamil Nadu district.',
    },
    {
      step: '02',
      icon: FileSearch,
      title: 'Rapid TN Property Valuation',
      description:
        'Our local Tamil Nadu valuation & legal desk assesses title clarity and current market value—without CIBIL or ITR bottlenecks.',
    },
    {
      step: '03',
      icon: Landmark,
      title: 'Direct Sanction Up to 50% LTV',
      description:
        'Receive clear private terms up to 50% of property valuation with direct personal coordination from Gokul and our capital team.',
    },
  ];

  return (
    <section
      id="how-it-works"
      ref={ref}
      className={`reveal-section border-b border-[#DBEAFE] bg-[#F4F8FF] py-16 sm:py-20 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
            <Shield className="h-3.5 w-3.5" />
            Why Chola Finance Capital
          </span>
          <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl">
            Asset-Backed Speed Over Bank Bureaucracy
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Traditional banks judge established business owners by rigid CIBIL
            algorithms and historic tax ratios. We lend cleanly against the
            real-world strength of your Tamil Nadu property.
          </p>
        </div>

        {/* Contrast Comparison Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Traditional Bank Bottlenecks */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
              <div>
                <span className="text-xs font-bold tracking-wider text-[#64748B] uppercase">
                  Conventional Lending
                </span>
                <h3 className="font-display mt-1 text-xl font-bold text-[#334155]">
                  Traditional Bank Bottlenecks
                </h3>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#64748B]">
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
          <div className="relative overflow-hidden rounded-3xl border-2 border-[#2563EB] bg-white p-6 shadow-lg shadow-[#1D4ED8]/10 sm:p-8">
            <div className="flex items-center justify-between gap-3 border-b border-[#DBEAFE] pb-4">
              <div>
                <span className="text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
                  Property-Value-Based Finance
                </span>
                <h3 className="font-display mt-1 text-xl font-bold text-[#0F1E3D]">
                  Chola Finance Capital Advantage
                </h3>
              </div>
              <div className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#BFDBFE]">
                Up to 50% Value
              </div>
            </div>

            <ul className="mt-6 space-y-4">
              {cholaAdvantages.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm font-medium text-[#0F1E3D]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3-Step Execution Flow */}
        <div className="mt-14">
          <div className="mb-8 text-center">
            <h3 className="font-display text-xl font-bold text-[#0F1E3D] sm:text-2xl">
              How Our 3-Step Sanction Process Works
            </h3>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="group rounded-3xl border border-[#DBEAFE] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-md hover:shadow-[#1D4ED8]/8 sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#DBEAFE] transition-colors group-hover:bg-[#1D4ED8] group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-display text-2xl font-extrabold text-[#DBEAFE] transition-colors group-hover:text-[#93C5FD]">
                      {item.step}
                    </span>
                  </div>
                  <h4 className="font-display mt-5 text-lg font-bold text-[#0F1E3D]">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
