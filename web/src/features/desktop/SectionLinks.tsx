'use client';

import { useEffect } from 'react';
import { followHashLink } from '@/features/desktop/navigation';

/** On a project page, menu links like #contact or #stack lead to the home page section they name. */
export function SectionLinks() {
  useEffect(() => {
    document.addEventListener('click', followHashLink);
    return () => document.removeEventListener('click', followHashLink);
  }, []);
  return null;
}
