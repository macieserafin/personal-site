/**
 * What the browser remembers about each live source between ticks, reloads and tabs, so it only asks GitHub when
 * a value is really due. Pure rules here; features/live-data does the fetching.
 */
import type { Resource, SourceKey } from './sources';

/** wait after a failed (or unanswered) request */
export const RETRY_MS = 2 * 60_000;
const STORAGE_KEY = 'live';

export type SourceRecord = {
  /** last good value and when it arrived */
  value?: unknown;
  updatedAt?: number;
  attemptedAt: number;
  /** asked, not answered yet (or the page closed first) */
  pending?: boolean;
  /** the last completed attempt did not bring a value */
  failed?: boolean;
};

export type LiveCache = {
  /** values from another build may have another shape: they are dropped */
  build: string;
  /** a used-up rate limit: no requests to that budget before this time */
  blocked: Partial<Record<Resource, number>>;
  records: Partial<Record<SourceKey, SourceRecord>>;
};

export type Freshness = { updatedAt: Date | null; stale: boolean };

type Store = Pick<Storage, 'getItem' | 'setItem'> | undefined;

export function isDue(
  record: Pick<SourceRecord, 'attemptedAt' | 'pending' | 'failed'> | undefined,
  everyMs: number,
  now: number,
): boolean {
  // a time from the future means the clock was changed
  if (!record || record.attemptedAt > now) return true;
  const wait = record.pending || record.failed ? Math.min(RETRY_MS, everyMs) : everyMs;
  return now - record.attemptedAt >= wait;
}

/** The previous object when the new one says the same, so nothing on screen restarts for an unchanged answer. */
export function keepIfSame<T>(previous: T | undefined, next: T): T {
  return previous !== undefined && JSON.stringify(previous) === JSON.stringify(next) ? previous : next;
}

export function loadCache(storage: Store, build: string): LiveCache {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null') as LiveCache | null;
    if (saved?.build === build && saved.records && saved.blocked) return saved;
  } catch {
    // unreadable or unavailable storage: start empty
  }
  return { build, blocked: {}, records: {} };
}

export function saveCache(storage: Store, cache: LiveCache): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // private mode or a full quota: this tab still has the cache in memory
  }
}

/** This tab's memory combined with what other tabs stored: the newest attempt per source, the longest block. */
export function mergeCache(mine: LiveCache, stored: LiveCache): LiveCache {
  const records = { ...stored.records };
  for (const [key, record] of Object.entries(mine.records) as [SourceKey, SourceRecord][]) {
    const other = records[key];
    if (!other || record.attemptedAt >= other.attemptedAt) records[key] = record;
  }
  const blocked = { ...stored.blocked };
  for (const [resource, until] of Object.entries(mine.blocked) as [Resource, number][]) {
    blocked[resource] = Math.max(until, blocked[resource] ?? 0);
  }
  return { build: mine.build, blocked, records };
}

/** Freshness of a block that shows several sources: as old as the oldest, stale if any of them is. */
export function combine(parts: Freshness[]): Freshness {
  const times = parts.map((p) => p.updatedAt);
  return {
    updatedAt: times.every((t) => t !== null) ? new Date(Math.min(...times.map((t) => t!.getTime()))) : null,
    stale: parts.some((p) => p.stale),
  };
}
