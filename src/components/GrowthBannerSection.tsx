import { ArrowDown, MapPin, TrendingUp } from 'lucide-react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

interface GrowthBannerSectionProps {
  onScrollToApply: () => void;
}

export function GrowthBannerSection({
  onScrollToApply,
}: GrowthBannerSectionProps) {
  const { ref, isVisible } = useRevealOnScroll();

  return (
    <section
      ref={ref}
      className={`reveal-section border-b border-[#DBEAFE] bg-white py-14 sm:py-18 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl border-2 border-[#BFDBFE] bg-gradient-to-br from-[#F0F6FF] via-white to-[#E6F0FF] p-6 shadow-[0_24px_60px_-20px_rgba(29,78,216,0.22)] sm:p-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Scale Across Tamil Nadu</span>
            </div>

            <h2 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-[#0F1E3D] sm:text-3xl lg:text-4xl">
              Accelerate Your Business Growth Without Bank Delays
            </h2>

            <p className="mt-3.5 max-w-2xl text-base leading-relaxed text-[#475569]">
              From Chennai and Coimbatore to Madurai, Trichy, Salem, and Hosur,
              put your Tamil Nadu property equity to work. Request ₹50 Lakhs to
              ₹150 Crores confidentially in under 90 seconds.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onScrollToApply}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1D4ED8]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl sm:text-base"
              >
                <span>Proceed to Loan Inquiry Form</span>
                <ArrowDown className="h-4 w-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#DBEAFE] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1E40AF]">
                <MapPin className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>38 Districts • Up to 50% LTV</span>
              </span>
            </div>
          </div>

          {/* Right Visual: growth-arrow.jpg */}
          <div className="lg:col-span-5">
            <div
              className={`reveal-scale mx-auto w-full max-w-[240px] overflow-hidden rounded-2xl border border-[#DBEAFE] bg-white p-3 shadow-[0_20px_48px_-16px_rgba(29,78,216,0.2)] transition-transform duration-300 hover:-translate-y-1 md:max-w-[380px] lg:max-w-[520px] ${
                isVisible ? 'is-visible' : ''
              }`}
            >
              <img
                src="/images/growth-arrow.jpg"
                alt="Upward business growth across Tamil Nadu powered by Chola Finance Capital"
                className="mx-auto h-auto max-h-[180px] w-full object-contain md:max-h-[270px] lg:max-h-[340px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
