import { describe, expect, it } from 'vitest';
import { liveEvents, type Watched } from '@/lib/island';

const VISIT = 1000;
const at = <T>(value: T, ms = VISIT + 1) => ({ value, updatedAt: new Date(ms) });
const run = (sha: string, conclusion: string) => ({
  status: 'completed',
  conclusion,
  sha,
  message: 'change',
  startedAt: '2026-11-26T10:00:00Z',
  updatedAt: '2026-11-26T10:08:23Z',
  url: `https://example.test/${sha}`,
});
const issues = (...numbers: number[]) => ({
  total: numbers.length,
  recent: numbers.map((number) => ({ number, title: 't', mine: false })),
});

const watched = (over: Partial<Watched> = {}): Watched => ({
  repo: at({ pushedAt: '2026-11-26T09:00:00Z' }),
  ci: at(run('aaa1111', 'success')),
  issues: at(issues(75, 74)),
  ...over,
});

describe('liveEvents', () => {
  it('says nothing when nothing changed', () => {
    expect(liveEvents(watched(), watched(), VISIT)).toEqual([]);
  });

  it('reports a push, a finished CI run and a new issue seen during the visit', () => {
    const after = watched({
      repo: at({ pushedAt: '2026-11-26T11:00:00Z' }, VISIT + 2),
      ci: at(run('bbb2222', 'failure'), VISIT + 2),
      issues: at(issues(76, 75), VISIT + 2),
    });
    expect(liveEvents(watched(), after, VISIT).map((e) => e.text)).toEqual([
      'new push · hour-forge',
      'CI failed · hour-forge · 8 min 23 s',
      'new issue #76 · SLLAPP',
    ]);
  });

  it('stays quiet about differences from before the visit (build snapshot or an earlier visit)', () => {
    const old = watched({ repo: at({ pushedAt: '2026-11-20T09:00:00Z' }, VISIT - 1) });
    expect(liveEvents(old, watched(), VISIT)).toEqual([]);
  });

  it('stays quiet when the build snapshot is dated after the visitor clock', () => {
    // a clock running behind: the snapshot looks "newer" than the first real fetch
    const snapshot = watched({ repo: at({ pushedAt: '2026-11-20T09:00:00Z' }, VISIT + 500) });
    expect(liveEvents(snapshot, watched(), VISIT)).toEqual([]);
  });

  it('does not call a deleted issue new', () => {
    expect(liveEvents(watched(), watched({ issues: at(issues(74), VISIT + 2) }), VISIT)).toEqual([]);
  });
});
