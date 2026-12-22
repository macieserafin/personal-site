'use client';

import { useSyncExternalStore } from 'react';

// the same query as the `max-width: 1000px` rules of the stylesheets
const compactQuery = () => window.matchMedia('(max-width: 1000px)');

/** Whether the compact (phone and tablet) layout is on right now; `useCompactLayout` follows its changes. */
export const isCompact = () => compactQuery().matches;

const subscribe = (notify: () => void) => {
  const query = compactQuery();
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};

export function useCompactLayout() {
  return useSyncExternalStore(subscribe, isCompact, () => false);
}
