'use client';

import { useLayoutEffect } from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import type { Layer } from './useActiveLayer';

/**
 * On phones a layer covers the whole screen, so the page behind it is made inert. A layout effect, so that
 * the page is usable again before focus returns to it (a passive effect, see useFocusReturn).
 */
export function useInertBackground(layer: Layer) {
  const compact = useCompactLayout();
  useLayoutEffect(() => {
    if (!compact || !layer) return;
    const behind = Array.from(
      document.querySelectorAll<HTMLElement>(
        'body > main, body > header, body > nav, body > footer, [data-testid="island"]',
      ),
    );
    behind.forEach((el) => {
      el.inert = true;
    });
    return () =>
      behind.forEach((el) => {
        el.inert = false;
      });
  }, [compact, layer]);
}
