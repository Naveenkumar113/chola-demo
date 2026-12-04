import { ArrowRight, Building, Factory, Home, Landmark, MapPin, Warehouse } from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

interface LoanRangeSectionProps {
  onSelectPresetAmount: (lakhs: number) => void;
}

export function LoanRangeSection({ onSelectPresetAmount }: LoanRangeSectionProps) {
  const { ref, isVisible } = useRevealOnScroll();

  const keyCities = [
    'Chennai',
    'Coimbatore',
    'Madurai',
    'Tiruchirappalli',
    'Salem',
    'Tiruppur',
    'Hosur',
    'Erode',
    'Vellore',
    'Thanjavur',
    'Tirunelveli',
    'Thoothukudi',
  ];

  const assetClasses = [
    {
      icon: Building,
      title: 'Commercial Complexes & IT Parks',
      detail: 'Showrooms, office towers & leased commercial buildings',
    },
    {
      icon: Factory,
      title: 'Industrial Land & Factories',
      detail: 'SIPCOT plots, spinning mills & manufacturing plants',
    },
    {
      icon: Home,
      title: 'High-Value Residential Estates',
      detail: 'Independent bungalows, urban villas & prime land parcels',
    },
    {
      icon: Warehouse,
      title: 'Warehouses & Institutional Assets',
      detail: 'Logistics hubs, cold storages, hospitals & schools',
    },
  ];

  return (
    <section
      id="loan-eligibility"
      ref={ref}
      className={`reveal-section border-b border-[#DBEAFE] bg-white py-16 sm:py-20 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <Landmark className="h-3.5 w-3.5" />
              Loan Eligibility &amp; Regional Mandate
            </span>
            <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-4xl">
              Built for Serious Capital Across Tamil Nadu
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#475569]">
            Whether you need ₹50 Lakhs for immediate business liquidity or ₹150
            Crores for large-scale expansion, every facility is structured
            transparently against Tamil Nadu property.
          </p>
        </div>

        {/* 3 Primary Highlight Cards */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* Card 1: Minimum Ticket */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#DBEAFE] bg-[#F4F8FF] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-md">
            <div>
              <span className="inline-block rounded-lg bg-white px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#DBEAFE]">
                Minimum Ticket Size
              </span>
              <div className="font-display mt-5 text-3xl font-extrabold text-[#0F1E3D] tabular-nums sm:text-4xl">
                ₹50 Lakhs
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Ideal for established MSMEs, traders, clinics, and commercial
                property owners requiring rapid working capital backed by an
                asset worth ₹1 Crore or more.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectPresetAmount(50)}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
            >
              <span>Inquire from ₹50 Lakhs</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Card 2: Maximum Capacity */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-[#1D4ED8] bg-gradient-to-br from-[#1D4ED8] to-[#1E40AF] p-7 text-white shadow-lg shadow-[#1D4ED8]/20 transition-all duration-200 hover:-translate-y-1">
            <div>
              <span className="inline-block rounded-lg bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                High-Value Institutional Scale
              </span>
              <div className="font-display mt-5 text-3xl font-extrabold text-white tabular-nums sm:text-4xl">
                ₹100 – ₹150 Crores
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#DBEAFE]">
                Dedicated private capital lines for real estate developers,
                industrial groups, spinning mills, and large enterprises—capped
                cleanly at up to 50% of verified collateral valuation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectPresetAmount(10000)}
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#1D4ED8] transition-colors hover:bg-[#EFF6FF]"
            >
              <span>Apply for High-Value Funding</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Card 3: Tamil Nadu Only Focus */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#DBEAFE] bg-[#F4F8FF] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-md">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-xs font-bold text-[#1D4ED8] ring-1 ring-[#DBEAFE]">
                <MapPin className="h-3.5 w-3.5" />
                100% Tamil Nadu Exclusive
              </span>
              <div className="font-display mt-5 text-3xl font-extrabold text-[#0F1E3D]">
                All 38 Districts
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                Deep local familiarity with Tamil Nadu patta, chitta, DTCP/CMDA
                approvals, and industrial corridors enables faster, reliable
                property valuation.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {keyCities.map((city) => (
                  <span
                    key={city}
                    className="rounded-md border border-[#DBEAFE] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A]"
                  >
                    {city}
                  </span>
                ))}
                <span className="rounded-md bg-[#DBEAFE] px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]">
                  +26 TN Districts
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Eligible Property Collateral Strip */}
        <div className="mt-10 rounded-3xl border border-[#DBEAFE] bg-[#F8FBFF] p-6 sm:p-8">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h3 className="font-display text-lg font-bold text-[#0F1E3D]">
              Eligible Property Collateral Across Tamil Nadu
            </h3>
            <span className="text-xs font-semibold text-[#1D4ED8]">
              Clear marketable title • Up to 50% LTV
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {assetClasses.map((asset) => {
              const Icon = asset.icon;
              return (
                <div
                  key={asset.title}
                  className="rounded-2xl border border-[#DBEAFE] bg-white p-4 transition-colors hover:border-[#93C5FD]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h4 className="mt-3 text-sm font-bold text-[#0F1E3D]">
                    {asset.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    {asset.detail}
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
