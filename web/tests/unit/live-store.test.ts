import { describe, expect, it } from 'vitest';
import { combine, isDue, keepIfSame, loadCache, mergeCache, RETRY_MS, saveCache } from '@/lib/live/store';

const memory = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
};

describe('isDue', () => {
  const every = 15 * 60_000;
  it('is due when never tried', () => {
    expect(isDue(undefined, every, 1000)).toBe(true);
  });
  it('waits the full interval after a success', () => {
    const record = { attemptedAt: 1000 };
    expect(isDue(record, every, 1000 + every - 1)).toBe(false);
    expect(isDue(record, every, 1000 + every)).toBe(true);
  });
  it('retries sooner after a failure or an answer that never came', () => {
    expect(isDue({ attemptedAt: 1000, failed: true }, every, 1000 + RETRY_MS - 1)).toBe(false);
    expect(isDue({ attemptedAt: 1000, failed: true }, every, 1000 + RETRY_MS)).toBe(true);
    expect(isDue({ attemptedAt: 1000, pending: true }, every, 1000 + RETRY_MS)).toBe(true);
  });
  it('never waits longer than the interval, and ignores times from the future', () => {
    expect(isDue({ attemptedAt: 1000, failed: true }, 30_000, 31_000)).toBe(true);
    expect(isDue({ attemptedAt: 9_000_000 }, every, 1000)).toBe(true);
  });
});

describe('keepIfSame', () => {
  it('keeps the previous object when nothing changed', () => {
    const previous = { total: 2, recent: [{ n: 1 }] };
    expect(keepIfSame(previous, { total: 2, recent: [{ n: 1 }] })).toBe(previous);
  });
  it('takes the new value when something changed', () => {
    const next = { total: 3 };
    expect(keepIfSame({ total: 2 }, next)).toBe(next);
    expect(keepIfSame(undefined, next)).toBe(next);
  });
});

describe('cache', () => {
  it('returns what was saved by the same build', () => {
    const storage = memory();
    const cache = { build: 'a', blocked: { core: 5 }, records: { 'hf.repo': { attemptedAt: 1 } } };
    saveCache(storage, cache);
    expect(loadCache(storage, 'a')).toEqual(cache);
  });
  it('starts empty after a new build, with broken data, or without storage', () => {
    const empty = { build: 'b', blocked: {}, records: {} };
    const storage = memory();
    saveCache(storage, { build: 'a', blocked: {}, records: { 'hf.repo': { attemptedAt: 1 } } });
    expect(loadCache(storage, 'b')).toEqual(empty);
    storage.setItem('live', '{not json');
    expect(loadCache(storage, 'b')).toEqual(empty);
    expect(loadCache(undefined, 'b')).toEqual(empty);
  });
});

describe('mergeCache', () => {
  it('keeps the newest attempt of each source and the longest block', () => {
    const mine = { build: 'a', blocked: { core: 9 }, records: { 'hf.repo': { attemptedAt: 5 } } };
    const stored = {
      build: 'a',
      blocked: { core: 3, search: 7 },
      records: { 'hf.repo': { attemptedAt: 2 }, 'hf.ci': { attemptedAt: 4 } },
    };
    expect(mergeCache(mine, stored)).toEqual({
      build: 'a',
      blocked: { core: 9, search: 7 },
      records: { 'hf.repo': { attemptedAt: 5 }, 'hf.ci': { attemptedAt: 4 } },
    });
  });
});

describe('combine', () => {
  it('is as old as the oldest part and stale if any part is', () => {
    const older = new Date(1000);
    const newer = new Date(2000);
    expect(
      combine([
        { updatedAt: newer, stale: false },
        { updatedAt: older, stale: true },
      ]),
    ).toEqual({ updatedAt: older, stale: true });
  });
  it('has no age while a part has never been fetched', () => {
    expect(
      combine([
        { updatedAt: null, stale: false },
        { updatedAt: new Date(1), stale: false },
      ]),
    ).toEqual({
      updatedAt: null,
      stale: false,
    });
  });
});
