'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useReveal } from './useReveal';

type Boot = {
  /** true once the boot screen has finished (or was skipped) */
  ready: boolean;
  finishBoot: () => void;
};

const BootContext = createContext<Boot | null>(null);

export function useBoot(): Boot {
  const boot = useContext(BootContext);
  if (!boot) throw new Error('useBoot must be used inside <BootProvider>');
  return boot;
}

/**
 * Whether the page has booted. The body class `ready` is kept because the CSS keys the first animations
 * off it.
 */
export function BootProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const finishBoot = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (!ready) return;
    document.body.classList.add('ready');
    try {
      sessionStorage.setItem('booted', '1');
    } catch {
      // storage can be blocked; the boot screen then simply shows again next time
    }
  }, [ready]);
  useReveal(ready);

  const value = useMemo<Boot>(() => ({ ready, finishBoot }), [ready, finishBoot]);

  return <BootContext.Provider value={value}>{children}</BootContext.Provider>;
}
