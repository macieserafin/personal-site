/**
 * Decides when each source is asked and keeps what came back. It is remembered across reloads and tabs, so
 * GitHub is only asked when a value is due; a used-up rate limit pauses requests until it resets. No React
 * here: `onChange` gets the cache whenever it was read or written.
 */
import { fetchSource, RateLimitError, resourceOf, SOURCES, type SourceKey } from '@/lib/live/sources';
import { isDue, loadCache, mergeCache, saveCache, type LiveCache, type SourceRecord } from '@/lib/live/store';

/** never trust a reset time further away than GitHub's one-hour window */
const MAX_BLOCK_MS = 60 * 60_000;
const BUILD = process.env.BUILD_TIME ?? 'dev';

/** The storage shared between tabs; undefined where the browser forbids it. */
function sharedStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function createRefresher(onChange: (cache: LiveCache) => void) {
  let cache: LiveCache = { build: BUILD, blocked: {}, records: {} };

  const read = () => {
    cache = mergeCache(cache, loadCache(sharedStorage(), BUILD));
    return cache;
  };

  /** writes one record (and possibly a block), then reports it */
  const write = (key: SourceKey, record: SourceRecord, blocked: LiveCache['blocked'] = {}) => {
    const current = read();
    cache = {
      build: BUILD,
      blocked: { ...current.blocked, ...blocked },
      records: { ...current.records, [key]: record },
    };
    saveCache(sharedStorage(), cache);
    onChange(cache);
  };

  // never cancelled: the request is already counted, so its answer is worth keeping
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

  /** starts a fetch for every source whose turn it is */
  const refreshDue = () => {
    const now = Date.now();
    const current = read();
    // another tab may have fetched something
    onChange(current);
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
  };

  return { refreshDue };
}
