'use client';

import { useEffect, useRef } from 'react';
import { useBoot } from '@/features/boot/BootProvider';

const FIRST_MS = 1600;
const CHANGE_MS = 900;

const format = (n: number) => Math.round(n).toLocaleString('en');
const easeOutQuart = (q: number) => 1 - Math.pow(1 - q, 4);

/**
 * A live number. The markup always holds the real value (what search engines, screen readers and anything
 * off-screen read). The first time it scrolls into view it counts up from 0; afterwards, whenever the value
 * changes (a refresh brought new data) it rolls from the old value to the new one. Tabular figures keep the width
 * steady. `value` undefined renders a dash (no data yet, never a made-up number).
 */
export function LiveNumber({
  value,
  suffix = '',
  as: Tag = 'b',
  className,
}: {
  value: number | undefined;
  suffix?: string;
  as?: 'b' | 'span';
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { ready } = useBoot();
  const shown = useRef<number | null>(null); // what is on screen now (null = not revealed yet)
  const raf = useRef(0);
  // the value at the moment of the reveal, not the one when the observer was set up
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  const animate = (from: number, to: number, ms: number) => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || from === to) {
      el.textContent = format(to) + suffix;
      shown.current = to;
      return;
    }
    const start = performance.now();
    const step = (t: number) => {
      const q = Math.min(1, (t - start) / ms);
      const current = from + (to - from) * easeOutQuart(q);
      el.textContent = format(current) + (q === 1 ? suffix : '');
      shown.current = current;
      if (q < 1) raf.current = requestAnimationFrame(step);
    };
    step(start);
  };

  // first reveal: count up from zero
  useEffect(() => {
    const el = ref.current;
    if (!el || !ready || value === undefined || shown.current !== null) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        if (latest.current !== undefined) animate(0, latest.current, FIRST_MS);
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reveal once; later changes are handled below
  }, [ready, value === undefined]);

  // later changes: roll from what is shown to the new value
  useEffect(() => {
    if (value === undefined || shown.current === null) return;
    animate(shown.current, value, CHANGE_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animate only depends on refs and suffix
  }, [value]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <Tag ref={ref as never} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {value === undefined ? '-' : format(value) + suffix}
    </Tag>
  );
}
