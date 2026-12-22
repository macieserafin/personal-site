'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { SourceKey } from '@/lib/live/sources';
import { fromSnapshot, withCache, type Entries, type Entry } from './entries';
import { PingProvider, usePing } from './PingProvider';
import { createRefresher } from './refresher';
import { useWhileVisible } from './useWhileVisible';

const LiveContext = createContext<Entries>(fromSnapshot());

/**
 * Keeps every live number fresh. Starts from the build-time snapshot (so the first paint is real), then each
 * source refreshes on its own interval. Polling pauses while the tab is hidden and catches up when it returns;
 * a failed refresh keeps the last value and marks it stale.
 *
 * hourforge.pl is pinged by the nested PingProvider, so a ping does not re-render the readers of the sources.
 */
export function LiveDataProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entries>(fromSnapshot);
  // one per provider, not per effect run: what was already asked is remembered through a StrictMode remount
  const [refresher] = useState(() => createRefresher((cache) => setEntries((all) => withCache(all, cache))));
  useWhileVisible(refresher.refreshDue);

  return (
    <LiveContext.Provider value={entries}>
      <PingProvider>{children}</PingProvider>
    </LiveContext.Provider>
  );
}

/** One live source: its value (from the snapshot until the first refresh), when it was fetched, and if it is stale. */
export function useLive<K extends SourceKey>(key: K): Entry<K> {
  return useContext(LiveContext)[key];
}

/** Compatibility view used by the menubar, hero live bar and dock badge. */
export function useLiveData() {
  const entries = useContext(LiveContext);
  const ping = usePing();
  return {
    up: ping.up,
    ms: ping.ms,
    pushedAt: entries['hf.repo'].value?.pushedAt || null,
    repos: entries['gh.user'].value?.publicRepos ?? null,
    checkedAt: ping.checkedAt,
  };
}
