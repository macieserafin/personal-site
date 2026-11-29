'use client';

import { useEffect } from 'react';

/** On a project page, menu links like #contact or #stack lead to the home page section they name. */
export function SectionLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href^="#"]');
      const href = link?.getAttribute('href');
      if (!href || href === '#' || document.getElementById(href.slice(1))) return;
      e.preventDefault();
      location.assign(`/${href}`);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
