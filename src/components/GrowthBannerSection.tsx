import { ArrowDown, MapPin, TrendingUp } from 'lucide-react';
import { useScroll3D } from '../hooks/useScroll3D';
import { Tilt3DCard } from './Tilt3DCard';

interface GrowthBannerSectionProps {
  onScrollToApply: () => void;
}

export function GrowthBannerSection({
  onScrollToApply,
}: GrowthBannerSectionProps) {
  const { ref, isVisible, progress } = useScroll3D(0.14);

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
        <div className="grid items-center gap-8 rounded-3xl border-2 border-[#BFDBFE] bg-gradient-to-br from-[#F0F6FF] via-white to-[#E6F0FF] p-6 shadow-[0_28px_64px_-22px_rgba(29,78,216,0.24)] sm:p-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Growth Across Tamil Nadu</span>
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
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1D4ED8]/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl sm:text-base"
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

          {/* Right Visual: growth-arrow.jpg in 3D Tilt & Scroll Parallax Frame */}
          <div className="lg:col-span-5">
            <Tilt3DCard
              scrollProgress={progress}
              scrollBias="left"
              maxTilt={9}
              className="mx-auto w-full max-w-[235px] overflow-hidden rounded-2xl border border-[#DBEAFE] bg-white p-3.5 shadow-[0_24px_56px_-16px_rgba(29,78,216,0.22)] md:max-w-[390px] lg:max-w-[540px]"
            >
              <img
                src="/images/growth-arrow.jpg"
                alt="Upward business growth across Tamil Nadu powered by Chola Finance Capital"
                className="mx-auto h-auto max-h-[180px] w-full object-contain md:max-h-[280px] lg:max-h-[360px]"
              />
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}
