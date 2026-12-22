'use client';

import { useEffect } from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';

/** Once the page is `ready`, reveals its `.rv` elements as they scroll into view. */
export function useReveal(ready: boolean) {
  const compact = useCompactLayout();
  useEffect(() => {
    if (ready) return observeReveals(compact);
  }, [ready, compact]);
}

/** Reveals every `.rv` element as it scrolls into view, staggered in groups of four. */
function observeReveals(compact: boolean): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    },
    compact ? { rootMargin: '0px 0px -16px', threshold: 0 } : { threshold: 0.12 },
  );
  document.querySelectorAll<HTMLElement>('.rv').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });
  return () => observer.disconnect();
}
