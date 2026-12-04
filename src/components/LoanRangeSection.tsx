import {
  ArrowRight,
  Building,
  Factory,
  Home,
  Landmark,
  MapPin,
  Warehouse,
} from 'lucide-react';
import { useScroll3D } from '../hooks/useScroll3D';
import { Tilt3DCard } from './Tilt3DCard';

interface LoanRangeSectionProps {
  onSelectPresetAmount: (lakhs: number) => void;
}

export function LoanRangeSection({ onSelectPresetAmount }: LoanRangeSectionProps) {
  const { ref, isVisible, progress } = useScroll3D(0.14);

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
      id="loan-range"
      ref={ref}
      className="overflow-hidden border-b border-[#DBEAFE] bg-white py-16 sm:py-20"
    >
      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 slide-3d-right ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        {/* Top Row: working-capital.jpg 3D Showcase + Range Headline */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 lg:order-1 lg:col-span-6">
            <Tilt3DCard
              scrollProgress={progress}
              scrollBias="left"
              maxTilt={8}
              className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl border border-[#BFDBFE] bg-[#F0F6FF]/80 p-3.5 shadow-[0_24px_56px_-16px_rgba(29,78,216,0.22)] md:max-w-[430px] lg:max-w-[580px]"
            >
              <img
                src="/images/working-capital.jpg"
                alt="High-ticket working capital and expansion loans from ₹50 Lakhs to ₹150 Crores"
                className="mx-auto h-auto max-h-[180px] w-full object-contain md:max-h-[295px] lg:max-h-[380px]"
              />
            </Tilt3DCard>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#F0F6FF] px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <Landmark className="h-3.5 w-3.5" />
              High-Ticket Working Capital
            </span>
            <h2 className="font-display mt-3.5 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-3xl lg:text-4xl">
              ₹50 Lakhs Minimum to ₹150 Crores Maximum Capacity
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Whether you need ₹50 Lakhs for immediate business liquidity or ₹150
              Crores for large-scale industrial or real-estate expansion, every
              facility is structured cleanly up to 50% of your Tamil Nadu
              property&apos;s market valuation.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {[
                { label: 'Apply for ₹50 Lakhs', val: 50 },
                { label: 'Apply for ₹10 Crores', val: 1000 },
                { label: 'Apply for ₹100 Crores', val: 10000 },
              ].map((btn) => (
                <button
                  key={btn.val}
                  type="button"
                  onClick={() => onSelectPresetAmount(btn.val)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#F0F6FF] px-3.5 py-2 text-xs font-bold text-[#1D4ED8] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:text-white"
                >
                  <span>{btn.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Primary Highlight Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-lg hover:shadow-[#1D4ED8]/10">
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
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#1E3A8A]"
            >
              <span>Inquire from ₹50 Lakhs</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border-2 border-[#1D4ED8] bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] p-7 text-white shadow-xl shadow-[#1D4ED8]/25 transition-all duration-200 hover:-translate-y-1">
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

          <div className="flex flex-col justify-between rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-lg hover:shadow-[#1D4ED8]/10">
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
        <div className="mt-10 rounded-2xl border border-[#DBEAFE] bg-[#F0F6FF]/70 p-6 sm:p-8">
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
                  className="rounded-2xl border border-[#DBEAFE] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-sm"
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
