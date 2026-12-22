'use client';

import { useEffect, useState, type RefObject } from 'react';
import { GROUPS } from '@/lib/erd/groups';

export type LinkDraw = 'hidden' | 'armed' | 'drawing' | 'done';

const INTRO_GROUP_MS = 120;

/** The intro, once the window scrolls into view: how many groups are shown and how far the links are drawn. */
export function useErdIntro(windowRef: RefObject<HTMLDivElement | null>) {
  const [introGroups, setIntroGroups] = useState(0);
  const [linkDraw, setLinkDraw] = useState<LinkDraw>('hidden');

  useEffect(() => {
    const root = windowRef.current;
    if (!root) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timers.push(
        setTimeout(() => {
          setIntroGroups(GROUPS.length);
          setLinkDraw('done');
        }, 0),
      );
      return () => timers.forEach(clearTimeout);
    }
    const run = () => {
      GROUPS.forEach((_, i) => timers.push(setTimeout(() => setIntroGroups(i + 1), INTRO_GROUP_MS * i)));
      const linksAt = INTRO_GROUP_MS * GROUPS.length + 80;
      timers.push(setTimeout(() => setLinkDraw('armed'), linksAt));
      timers.push(setTimeout(() => setLinkDraw('drawing'), linksAt + 30));
      timers.push(setTimeout(() => setLinkDraw('done'), linksAt + 1000));
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0.25 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [windowRef]);

  return { introGroups, linkDraw };
}
