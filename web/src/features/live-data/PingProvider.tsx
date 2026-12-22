'use client';

import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { pingHourForge } from '@/lib/live-data';
import { useWhileVisible } from './useWhileVisible';

const PING_EVERY_MS = 30_000;
/** pings kept for the "this visit" sparkline */
const PING_HISTORY = 24;

type Ping = {
  /** null = not checked yet */
  up: boolean | null;
  ms: number | null;
  history: (number | null)[];
  checkedAt: Date | null;
};

const NOT_CHECKED: Ping = { up: null, ms: null, history: [], checkedAt: null };

const PingContext = createContext<Ping>(NOT_CHECKED);

/** Pings hourforge.pl while the tab is visible, and right away when the visitor comes back. */
export function PingProvider({ children }: { children: ReactNode }) {
  const [ping, setPing] = useState<Ping>(NOT_CHECKED);
  const lastPing = useRef(0);

  const refresh = async (signal: AbortSignal) => {
    lastPing.current = Date.now();
    const ms = await pingHourForge();
    if (signal.aborted) return;
    setPing((p) => ({
      up: ms !== null,
      ms,
      history: [...p.history, ms].slice(-PING_HISTORY),
      checkedAt: new Date(),
    }));
  };

  useWhileVisible((returned, signal) => {
    if (returned || Date.now() - lastPing.current >= PING_EVERY_MS) void refresh(signal);
  });

  return <PingContext.Provider value={ping}>{children}</PingContext.Provider>;
}

/** hourforge.pl reachability: now, plus the pings measured during this visit. */
export function usePing(): Ping {
  return useContext(PingContext);
}
