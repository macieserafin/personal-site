'use client';

import { useEffect, useRef } from 'react';
import { useBoot } from '@/features/boot/BootProvider';

const GLYPHS = '!<>-_\\/[]{}=+*^?#01';

/** Animates `el` from random glyphs to `text`, letter by letter (one rAF frame per step). */
function scramble(el: HTMLElement, text: string): () => void {
  let frame = 0;
  let raf = 0;
  const total = text.length * 2 + 12;
  const step = () => {
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const start = i * 2;
      const char = text[i] ?? '';
      if (frame >= start + 10 || char === ' ') out += char;
      else if (frame > start) out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      else out += ' ';
    }
    el.textContent = out;
    frame += 1;
    if (frame <= total) raf = requestAnimationFrame(step);
    else el.textContent = text;
  };
  step();
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = text;
  };
}

/**
 * Text that "decodes" itself. With `delay` it runs that many ms after boot (hero);
 * without, it runs the first time it scrolls into view.
 */
export function Scramble({ text, delay }: { text: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { ready } = useBoot();

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let stop: (() => void) | undefined;
    if (delay !== undefined) {
      const timer = setTimeout(() => (stop = scramble(el, text)), delay);
      return () => {
        clearTimeout(timer);
        stop?.();
      };
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        stop = scramble(el, text);
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, [ready, text, delay]);

  return (
    <span ref={ref} className="scr" style={{ whiteSpace: 'pre' }}>
      {text}
    </span>
  );
}
