'use client';

import { useEffect, useRef } from 'react';
import { useBoot } from '@/features/boot/BootProvider';

const DURATION_MS = 1600;

/** Counts from 0 to `to` (ease-out quart) the first time it scrolls into view; `suffix` appears at the end. */
export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useBoot();

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;
    let raf = 0;
    const run = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = to.toLocaleString('en') + suffix;
        return;
      }
      const started = performance.now();
      const tick = (t: number) => {
        const q = Math.min(1, (t - started) / DURATION_MS);
        el.textContent =
          Math.round(to * (1 - Math.pow(1 - q, 4))).toLocaleString('en') + (q === 1 ? suffix : '');
        if (q < 1) raf = requestAnimationFrame(tick);
      };
      tick(started);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ready, to, suffix]);

  return <b ref={ref}>0</b>;
}
