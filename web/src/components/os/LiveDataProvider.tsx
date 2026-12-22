'use client';

import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { fromSnapshot, withCache, type Entries, type Entry } from '@/features/live-data/entries';
import { createRefresher } from '@/features/live-data/refresher';
import { useWhileVisible } from '@/features/live-data/useWhileVisible';
import { pingHourForge } from '@/lib/live-data';
import type { SourceKey } from '@/lib/live/sources';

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

type LiveState = { entries: Entries; ping: Ping };

const LiveContext = createContext<LiveState>({
  entries: fromSnapshot(),
  ping: { up: null, ms: null, history: [], checkedAt: null },
});

/**
 * Keeps every live number fresh. Starts from the build-time snapshot (so the first paint is real), then each
 * source refreshes on its own interval. Polling pauses while the tab is hidden and catches up when it returns;
 * a failed refresh keeps the last value and marks it stale.
 */
export function LiveDataProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entries>(fromSnapshot);
  const [ping, setPing] = useState<Ping>({ up: null, ms: null, history: [], checkedAt: null });
  // one per provider, not per effect run: what was already asked is remembered through a StrictMode remount
  const [refresher] = useState(() => createRefresher((cache) => setEntries((all) => withCache(all, cache))));
  const lastPing = useRef(0);

  const refreshPing = async (signal: AbortSignal) => {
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
    refresher.refreshDue();
    if (returned || Date.now() - lastPing.current >= PING_EVERY_MS) void refreshPing(signal);
  });

  const value = useMemo(() => ({ entries, ping }), [entries, ping]);
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

/** One live source: its value (from the snapshot until the first refresh), when it was fetched, and if it is stale. */
export function useLive<K extends SourceKey>(key: K): Entry<K> {
  return useContext(LiveContext).entries[key];
}

/** hourforge.pl reachability: now, plus the pings measured during this visit. */
export function usePing(): Ping {
  return useContext(LiveContext).ping;
}

/** Compatibility view used by the menubar, hero live bar and dock badge. */
export function useLiveData() {
  const { entries, ping } = useContext(LiveContext);
  return {
    up: ping.up,
    ms: ping.ms,
    pushedAt: entries['hf.repo'].value?.pushedAt || null,
    repos: entries['gh.user'].value?.publicRepos ?? null,
    checkedAt: ping.checkedAt,
  };
}
