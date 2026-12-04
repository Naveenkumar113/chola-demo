import { ArrowRight, CheckCircle2, Handshake } from 'lucide-react';
import { useScroll3D } from '../hooks/useScroll3D';
import { Tilt3DCard } from './Tilt3DCard';

interface BusinessPartnershipSectionProps {
  onScrollToApply: () => void;
}

export function BusinessPartnershipSection({
  onScrollToApply,
}: BusinessPartnershipSectionProps) {
  const { ref, isVisible, progress } = useScroll3D(0.14);

  const clientProfiles = [
    'Manufacturing units, spinning mills & engineering plants needing expansion capital',
    'Real estate builders & commercial developers seeking decisive bridge liquidity',
    'Hospitality, healthcare, logistics & trading promoters with high-value TN assets',
  ];

  return (
    <section
      ref={ref}
      className="overflow-hidden border-b border-[#DBEAFE] bg-white py-14 sm:py-18"
    >
      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 slide-3d-right ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="grid items-center gap-10 rounded-3xl border border-[#DBEAFE] bg-[#F0F6FF]/80 p-6 shadow-[0_24px_60px_-24px_rgba(29,78,216,0.18)] backdrop-blur-sm sm:p-10 lg:grid-cols-12 lg:gap-12">
          {/* Visual Column: business-handshake.webp in 3D Tilt & Scroll Parallax Frame */}
          <div className="lg:col-span-6">
            <Tilt3DCard
              scrollProgress={progress}
              scrollBias="left"
              maxTilt={8}
              className="mx-auto w-full max-w-[250px] overflow-hidden rounded-2xl border border-[#BFDBFE] bg-white p-3.5 shadow-[0_24px_56px_-16px_rgba(29,78,216,0.22)] md:max-w-[410px] lg:max-w-[560px]"
            >
              <img
                src="/images/business-handshake.webp"
                alt="Trusted private capital partnership for Tamil Nadu business owners"
                className="mx-auto h-auto max-h-[180px] w-full object-contain md:max-h-[290px] lg:max-h-[380px]"
              />
            </Tilt3DCard>
          </div>

          {/* Content Column */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <Handshake className="h-3.5 w-3.5" />
              Business Partnership &amp; Funding
            </span>

            <h2 className="font-display mt-3.5 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-3xl lg:text-4xl">
              Trusted Private Capital for Tamil Nadu Business Owners
            </h2>

            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              When business opportunities move faster than bank committees,{' '}
              <strong className="font-semibold text-[#0F1E3D]">
                Chola Finance Capital
              </strong>{' '}
              acts as a discreet, asset-backed private funding partner—unlocking
              substantial liquidity strictly against your Tamil Nadu property.
            </p>

            <ul className="mt-6 space-y-3">
              {clientProfiles.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 rounded-2xl border border-[#DBEAFE] bg-white/95 px-4 py-3 text-sm font-medium text-[#1E293B] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD]"
                >
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#1D4ED8]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={onScrollToApply}
              className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#1D4ED8]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span>Discuss Your Capital Requirement</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
