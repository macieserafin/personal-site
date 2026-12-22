'use client';

import { useEffect, useState } from 'react';
import type { SectionId } from '@/content/sections';
import { ITEMS } from './items';

/** The section in view, of those the dock has an icon for. */
export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('top');

  useEffect(() => {
    const targets = ITEMS.flatMap((item) => (item !== 'separator' && item.section ? [item.section] : []));
    const update = () => {
      let current: SectionId = 'top';
      for (const id of targets) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top < innerHeight * 0.45) current = id;
      }
      setActive(current);
    };
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  return active;
}
