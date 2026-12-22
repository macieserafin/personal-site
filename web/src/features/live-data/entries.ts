/** What the page shows for each live source: first the build-time snapshot, then whatever the cache brings. */
import snapshot from '@/content/live-snapshot.json';
import { SOURCES, type LiveValues, type SourceKey } from '@/lib/live/sources';
import { keepIfSame, type LiveCache, type SourceRecord } from '@/lib/live/store';

export type Entry<K extends SourceKey> = {
  value: LiveValues[K] | undefined;
  /** when the value was last fetched (build time for the snapshot) */
  updatedAt: Date | null;
  /** the last refresh failed: the value shown is older than it should be */
  stale: boolean;
};
export type Entries = { [K in SourceKey]: Entry<K> };

const SNAPSHOT = snapshot as unknown as {
  takenAt: Partial<Record<SourceKey, string>>;
  values: Partial<LiveValues>;
};

export function fromSnapshot(): Entries {
  const entries = {} as Record<SourceKey, Entry<SourceKey>>;
  for (const key of Object.keys(SOURCES) as SourceKey[]) {
    const at = SNAPSHOT.takenAt[key];
    entries[key] = { value: SNAPSHOT.values[key], updatedAt: at ? new Date(at) : null, stale: false };
  }
  return entries as Entries;
}

/** Entries updated from the cache; the same object when nothing changed, so nothing re-renders. */
export function withCache(entries: Entries, cache: LiveCache): Entries {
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
