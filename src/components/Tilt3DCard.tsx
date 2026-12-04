import { useRef, useState, type ReactNode } from 'react';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  /** Scroll progress (-1..1) from useScroll3D for continuous vertical/perspective glide */
  scrollProgress?: number;
  /** Direction bias for subtle scroll perspective rotation */
  scrollBias?: 'left' | 'right';
  /** Maximum pointer tilt degrees */
  maxTilt?: number;
}

/**
 * Interactive 3D perspective card supporting mouse hover tilt, gentle mobile touch tilt,
 * scroll-linked parallax glide, and a moving royal-blue specular light sheen.
 */
export function Tilt3DCard({
  children,
  className = '',
  scrollProgress = 0,
  scrollBias = 'right',
  maxTilt = 8,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
    active: false,
  });

  const applyCoordinates = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    const rotateY = (px - 0.5) * 2 * maxTilt;
    const rotateX = (0.5 - py) * 2 * maxTilt;

    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const resetTilt = () => {
    setTilt((prev) => ({
      ...prev,
      rotateX: 0,
      rotateY: 0,
      active: false,
    }));
  };

  // Continuous scroll-driven parallax & gentle 3D angle
  const parallaxY = Math.round(scrollProgress * -18 * 10) / 10;
  const scrollRotX = Math.round(scrollProgress * 3.5 * 10) / 10;
  const biasSign = scrollBias === 'left' ? 1 : -1;
  const scrollRotY = Math.round(scrollProgress * 4 * biasSign * 10) / 10;

  return (
    <div
      className="perspective-1200"
      style={{
        transform: `translate3d(0, ${parallaxY}px, 0)`,
        transition: 'transform 120ms linear',
      }}
    >
      <div
        ref={cardRef}
        onMouseMove={(e) => applyCoordinates(e.clientX, e.clientY)}
        onMouseLeave={resetTilt}
        onTouchMove={(e) => {
          if (e.touches[0]) {
            applyCoordinates(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        onTouchEnd={resetTilt}
        style={{
          transform: `perspective(1000px) rotateX(${
            tilt.active ? tilt.rotateX : scrollRotX
          }deg) rotateY(${tilt.active ? tilt.rotateY : scrollRotY}deg) scale3d(${
            tilt.active ? 1.015 : 1
          }, ${tilt.active ? 1.015 : 1}, 1)`,
          transformStyle: 'preserve-3d',
          transition: tilt.active
            ? 'transform 110ms ease-out'
            : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative will-change-transform ${className}`}
      >
        {children}

        {/* Royal-blue specular light sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle 280px at ${tilt.glareX}% ${tilt.glareY}%, rgba(37, 99, 235, 0.16), rgba(219, 234, 254, 0.08) 45%, transparent 72%)`,
          }}
        />
      </div>
    </div>
  );
}
