'use client';

import { useSyncExternalStore } from 'react';

const compact = () => window.matchMedia('(max-width: 1000px)');
const subscribe = (notify: () => void) => {
  const query = compact();
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};

export function useCompactLayout() {
  return useSyncExternalStore(
    subscribe,
    () => compact().matches,
    () => false,
  );
}
