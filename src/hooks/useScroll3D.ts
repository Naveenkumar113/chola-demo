import { useEffect, useRef, useState } from 'react';

interface Scroll3DState {
  isVisible: boolean;
  /** Normalized progress from -1 (below viewport) through 0 (centered) to +1 (above viewport) */
  progress: number;
}

/**
 * Combines IntersectionObserver reveal with a rAF-throttled passive scroll progress
 * calculation (-1..1) for smooth 60fps 3D perspective & parallax effects.
 */
export function useScroll3D<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.14
) {
  const ref = useRef<T | null>(null);
  const [state, setState] = useState<Scroll3DState>({
    isVisible: false,
    progress: 0,
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {
      setState({ isVisible: true, progress: 0 });
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState((prev) =>
            prev.isVisible ? prev : { ...prev, isVisible: true }
          );
          observer.unobserve(element);
        }
      },
      { threshold, rootMargin: '0px 0px -36px 0px' }
    );
    observer.observe(element);

    let rafId = 0;

    const computeProgress = () => {
      rafId = 0;
      const rect = element.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const elementCenter = rect.top + rect.height * 0.5;
      const viewportCenter = vh * 0.5;
      const raw = (viewportCenter - elementCenter) / (vh * 0.85);
      const clamped = Math.max(-1, Math.min(1, raw));
      setState((prev) =>
        Math.abs(prev.progress - clamped) < 0.008
          ? prev
          : { ...prev, progress: clamped }
      );
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(computeProgress);
      }
    };

    computeProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [threshold]);

  return { ref, isVisible: state.isVisible, progress: state.progress };
}
