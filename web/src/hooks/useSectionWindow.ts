'use client';

import { useCallback, useEffect, useState } from 'react';
import { useOs } from '@/components/os/OsProvider';

/**
 * Minimise and full-screen state for an in-page window (Finder, ERD). Full screen lifts <main> above
 * the dock, stops the page scrolling and ends with Escape.
 */
export function useSectionWindow(name: string, title: string) {
  const { minimisedSections, minimiseSection } = useOs();
  const [full, setFull] = useState(false);
  const minimised = minimisedSections.some((s) => s.name === name);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('[data-os-layer]'))
        setFull(false);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [full]);

  const minimise = useCallback(() => {
    setFull(false);
    minimiseSection({ name, title });
  }, [minimiseSection, name, title]);

  return { minimised, full, setFull, minimise };
}
