import { ClipboardCheck, FileSearch, Landmark, Shield } from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

export function ValuationProcessSection() {
  const { ref, isVisible } = useRevealOnScroll();

  const steps = [
    {
      step: '01',
      icon: ClipboardCheck,
      title: 'Confidential Property & Capital Brief',
      description:
        'Share your required funding (₹50 Lakhs – ₹150 Crores), estimated property value, business profile, and Tamil Nadu district.',
    },
    {
      step: '02',
      icon: FileSearch,
      title: 'Local Tamil Nadu Property Valuation',
      description:
        'Our Tamil Nadu legal and valuation desk evaluates title clarity and current market value—without CIBIL checks or heavy ITR scrutiny.',
    },
    {
      step: '03',
      icon: Landmark,
      title: 'Direct Sanction Up to 50% LTV',
      description:
        'Receive clear private funding terms anchored at up to 50% of property valuation with direct leadership coordination.',
    },
  ];

  return (
    <section
      ref={ref}
      className={`reveal-section border-b border-[#DBEAFE] bg-[#F0F6FF] py-16 sm:py-20 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content: 3-Step Transparent Process */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <Shield className="h-3.5 w-3.5" />
              Property Valuation &amp; Process
            </span>

            <h2 className="font-display mt-3.5 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-3xl lg:text-4xl">
              Simple, Property-Value-Based Assessment
            </h2>

            <p className="mt-3 text-base leading-relaxed text-[#475569]">
              Every proposal is evaluated on real Tamil Nadu real-estate strength
              and marketable title—keeping documentation straightforward from
              inquiry to sanction.
            </p>

            <div className="mt-7 space-y-4">
              {steps.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="group flex items-start gap-4 rounded-2xl border border-[#DBEAFE] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-md hover:shadow-[#1D4ED8]/10"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#DBEAFE] transition-colors group-hover:bg-[#1D4ED8] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[#0F1E3D] sm:text-lg">
                          {item.title}
                        </h3>
                        <span className="font-display text-sm font-extrabold text-[#93C5FD]">
                          {item.step}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Visual: finance-analysis.jpg */}
          <div className="lg:col-span-6">
            <div
              className={`reveal-scale mx-auto w-full max-w-[270px] overflow-hidden rounded-2xl border-2 border-[#BFDBFE] bg-[#0B5ED7] shadow-[0_24px_56px_-16px_rgba(29,78,216,0.28)] transition-transform duration-300 hover:-translate-y-1 md:max-w-[430px] lg:max-w-[580px] ${
                isVisible ? 'is-visible' : ''
              }`}
            >
              <img
                src="/images/finance-analysis.jpg"
                alt="Transparent property-value-based financial assessment"
                className="mx-auto h-auto max-h-[200px] w-full object-contain md:max-h-[300px] lg:max-h-[380px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
