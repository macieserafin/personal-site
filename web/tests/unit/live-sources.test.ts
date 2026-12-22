import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchSource, RateLimitError, resourceOf, SOURCES, type SourceKey } from '@/lib/live/sources';

afterEach(() => vi.unstubAllGlobals());

/** Replaces the network (the only thing a unit test cannot reach) with one fixed answer. */
const answer = (status: number, body: string, headers: Record<string, string> = {}) =>
  vi.stubGlobal('fetch', async () => new Response(body, { status, headers }));

describe('a malformed answer is rejected, never shown as zero', () => {
  const broken: [SourceKey, unknown][] = [
    ['gh.user', {}],
    ['gh.lastPush', []],
    ['hf.repo', {}],
    ['hf.ci', {}],
    ['hf.tests', {}],
    ['hf.tests', { backend: { total: 10 }, frontend: { vitest: 1, playwright: 1 } }],
    ['sll.issues', { total_count: 3 }],
    ['sll.closed', {}],
    ['sll.merged', { message: 'Validation Failed' }],
    ['sll.mergedMine', []],
    ['sll.commits', []],
    ['serwio.commits', {}],
    ['serwio.erd', '<html>Not here</html>'],
  ];
  it.each(broken)('%s', (key, raw) => {
    expect(() => SOURCES[key].select(raw)).toThrow();
  });

  it('still accepts a repository without any CI run, and a real zero', () => {
    expect(SOURCES['hf.ci'].select({ workflow_runs: [] })).toBeNull();
    expect(SOURCES['sll.closed'].select({ total_count: 0 })).toBe(0);
  });
});

describe('rate limits', () => {
  it('knows which GitHub budget a source uses', () => {
    expect(resourceOf(SOURCES['hf.repo'].url)).toBe('core');
    expect(resourceOf(SOURCES['sll.closed'].url)).toBe('search');
    expect(resourceOf(SOURCES['hf.tests'].url)).toBeNull();
    expect(resourceOf(SOURCES['serwio.erd'].url)).toBeNull();
  });

  it('reports when the limit is used up and when it resets', async () => {
    answer(403, '{}', { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1795000000' });
    const error = await fetchSource('hf.repo').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(RateLimitError);
    expect((error as RateLimitError).resetAt).toBe(1795000000_000);
  });

  it('treats any other refusal as a plain failure', async () => {
    answer(403, '{}', { 'x-ratelimit-remaining': '12' });
    const error = await fetchSource('hf.repo').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(RateLimitError);
  });

  /**
   * One visitor without a token gets 60 core requests an hour and 10 searches a minute (and an unchanged
   * answer counts too). Leave a third of the core budget for reloads and the terminal.
   */
  it('keeps one hour of polling inside the unauthenticated budget', () => {
    const keys = Object.keys(SOURCES) as SourceKey[];
    const perHour = keys
      .filter((k) => resourceOf(SOURCES[k].url) === 'core')
      .reduce((sum, k) => sum + 3_600_000 / SOURCES[k].everyMs, 0);
    expect(perHour).toBeLessThanOrEqual(40);
    const searches = keys.filter((k) => resourceOf(SOURCES[k].url) === 'search');
    for (const k of searches) expect(SOURCES[k].everyMs).toBeGreaterThanOrEqual(60_000);
    expect(searches.length).toBeLessThanOrEqual(5);
  });
});
