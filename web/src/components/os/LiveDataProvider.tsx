'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import snapshot from '@/content/live-snapshot.json';
import { pingHourForge } from '@/lib/live-data';
import {
  fetchSource,
  RateLimitError,
  resourceOf,
  SOURCES,
  type LiveValues,
  type SourceKey,
} from '@/lib/live/sources';
import {
  isDue,
  keepIfSame,
  loadCache,
  mergeCache,
  saveCache,
  type LiveCache,
  type SourceRecord,
} from '@/lib/live/store';

const PING_EVERY_MS = 30_000;
/** pings kept for the "this visit" sparkline */
const PING_HISTORY = 24;
/** never trust a reset time further away than GitHub's one-hour window */
const MAX_BLOCK_MS = 60 * 60_000;
const BUILD = process.env.BUILD_TIME ?? 'dev';

type Entry<K extends SourceKey> = {
  value: LiveValues[K] | undefined;
  /** when the value was last fetched (build time for the snapshot) */
  updatedAt: Date | null;
  /** the last refresh failed: the value shown is older than it should be */
  stale: boolean;
};
type Entries = { [K in SourceKey]: Entry<K> };

type Ping = {
  /** null = not checked yet */
  up: boolean | null;
  ms: number | null;
  history: (number | null)[];
  checkedAt: Date | null;
};

type LiveState = { entries: Entries; ping: Ping };

const SNAPSHOT = snapshot as unknown as {
  takenAt: Partial<Record<SourceKey, string>>;
  values: Partial<LiveValues>;
};

function fromSnapshot(): Entries {
  const entries = {} as Record<SourceKey, Entry<SourceKey>>;
  for (const key of Object.keys(SOURCES) as SourceKey[]) {
    const at = SNAPSHOT.takenAt[key];
    entries[key] = { value: SNAPSHOT.values[key], updatedAt: at ? new Date(at) : null, stale: false };
  }
  return entries as Entries;
}

const LiveContext = createContext<LiveState>({
  entries: fromSnapshot(),
  ping: { up: null, ms: null, history: [], checkedAt: null },
});

/** The storage shared between tabs; undefined where the browser forbids it. */
function sharedStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Entries updated from the cache; the same object when nothing changed, so nothing re-renders. */
function withCache(entries: Entries, cache: LiveCache): Entries {
  let next: Record<SourceKey, Entry<SourceKey>> | null = null;
  for (const [key, record] of Object.entries(cache.records) as [SourceKey, SourceRecord][]) {
    const old = entries[key] as Entry<SourceKey>;
    if (!old) continue;
    const value = record.value === undefined ? old.value : keepIfSame(old.value, record.value);
    const updatedAt = record.updatedAt ?? old.updatedAt?.getTime();
    const stale = !!record.failed;
    if (value === old.value && updatedAt === old.updatedAt?.getTime() && stale === old.stale) continue;
    next ??= { ...(entries as Record<SourceKey, Entry<SourceKey>>) };
    next[key] = {
      value: value as Entry<SourceKey>['value'],
      updatedAt: updatedAt === undefined ? null : new Date(updatedAt),
      stale,
    };
  }
  return (next as Entries | null) ?? entries;
}

/**
 * Keeps every live number fresh. Starts from the build-time snapshot (so the first paint is real), then each
 * source refreshes on its own interval. What was fetched is remembered across reloads and tabs, so GitHub is only
 * asked when a value is due; a used-up rate limit pauses requests until it resets. Polling pauses while the tab is
 * hidden and catches up when it returns; a failed refresh keeps the last value and marks it stale.
 */
export function LiveDataProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entries>(fromSnapshot);
  const [ping, setPing] = useState<Ping>({ up: null, ms: null, history: [], checkedAt: null });
  const cache = useRef<LiveCache>({ build: BUILD, blocked: {}, records: {} });
  const lastPing = useRef(0);

  useEffect(() => {
    let disposed = false;
    const storage = sharedStorage();

    const read = () => {
      cache.current = mergeCache(cache.current, loadCache(storage, BUILD));
      return cache.current;
    };

    /** writes one record (and possibly a block), then puts it on screen */
    const write = (key: SourceKey, record: SourceRecord, blocked: LiveCache['blocked'] = {}) => {
      const current = read();
      cache.current = {
        build: BUILD,
        blocked: { ...current.blocked, ...blocked },
        records: { ...current.records, [key]: record },
      };
      saveCache(storage, cache.current);
      setEntries((all) => withCache(all, cache.current));
    };

    // not cancelled on unmount: the request is already counted, so its answer is worth keeping
    const refresh = async (key: SourceKey) => {
      const attemptedAt = Date.now();
      const before = read().records[key];
      write(key, { ...before, attemptedAt, pending: true });
      try {
        const value = await fetchSource(key);
        write(key, { value, updatedAt: Date.now(), attemptedAt });
      } catch (error) {
        const resource = resourceOf(SOURCES[key].url);
        const blocked =
          resource && error instanceof RateLimitError
            ? { [resource]: Math.min(error.resetAt, Date.now() + MAX_BLOCK_MS) }
            : {};
        write(key, { ...read().records[key], attemptedAt, pending: false, failed: true }, blocked);
      }
    };

    const refreshPing = async () => {
      lastPing.current = Date.now();
      const ms = await pingHourForge();
      if (disposed) return;
      setPing((p) => ({
        up: ms !== null,
        ms,
        history: [...p.history, ms].slice(-PING_HISTORY),
        checkedAt: new Date(),
      }));
    };

    /** runs whatever is due; `returned` (tab came back, window focused) also pings right away */
    const tick = (returned = false) => {
      if (document.hidden) return;
      const now = Date.now();
      const current = read();
      // another tab may have fetched something
      setEntries((all) => withCache(all, current));
      for (const key of Object.keys(SOURCES) as SourceKey[]) {
        const record = current.records[key];
        if (!isDue(record, SOURCES[key].everyMs, now)) continue;
        const resource = resourceOf(SOURCES[key].url);
        if (resource && (current.blocked[resource] ?? 0) > now) {
          if (!record?.failed) write(key, { ...record, attemptedAt: record?.attemptedAt ?? 0, failed: true });
          continue;
        }
        void refresh(key);
      }
      if (returned || now - lastPing.current >= PING_EVERY_MS) void refreshPing();
    };

    tick(true);
    const timer = setInterval(() => tick(), 5_000);
    const onVisible = () => !document.hidden && tick(true);
    const onFocus = () => tick(true);
    document.addEventListener('visibilitychange', onVisible);
    addEventListener('focus', onFocus);
    return () => {
      disposed = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      removeEventListener('focus', onFocus);
    };
  }, []);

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
