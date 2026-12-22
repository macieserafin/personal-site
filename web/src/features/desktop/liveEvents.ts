/** The news the island brings by itself: something changed on GitHub while the visitor was here. */
import { PROJECTS_BY_ID } from '@/content/projects';
import { formatDuration } from '@/lib/format';
import type { LiveValues } from '@/lib/live/sources';
import type { IslandMessage } from './messages';

type Seen<T> = { value: T | undefined; updatedAt: Date | null };
export type Watched = {
  repo: Seen<LiveValues['hf.repo']>;
  ci: Seen<LiveValues['hf.ci']>;
  issues: Seen<LiveValues['sll.issues']>;
};

const REPO = PROJECTS_BY_ID.hourforge.github;
const SLLAPP = PROJECTS_BY_ID['sllapp-sign-language-learning-game'].github;

/**
 * The news between two states of the live data. Only values the browser fetched during this visit are compared:
 * a difference from the build snapshot or from an earlier visit did not happen "just now".
 */
export function liveEvents(before: Watched, after: Watched, since: number): IslandMessage[] {
  const events: IslandMessage[] = [];
  const pair = <K extends keyof Watched>(key: K) => {
    const old = before[key];
    const { value: now, updatedAt } = after[key];
    // the older value must come from this visit and the newer one must really be newer (a visitor's clock may
    // run behind the build, which dates the snapshot)
    const fresh =
      !!old.updatedAt && !!updatedAt && old.updatedAt.getTime() >= since && updatedAt > old.updatedAt;
    return fresh && old.value && now
      ? ([old.value, now] as [NonNullable<Watched[K]['value']>, NonNullable<Watched[K]['value']>])
      : null;
  };

  const repo = pair('repo');
  if (repo && repo[0].pushedAt !== repo[1].pushedAt) {
    events.push({
      key: 'push',
      icon: '●',
      tone: 'info',
      text: 'new push · hour-forge',
      href: `${REPO}/commits`,
    });
  }

  const ci = pair('ci');
  if (ci) {
    const [was, run] = ci;
    if (was.sha !== run.sha || was.status !== run.status || was.conclusion !== run.conclusion) {
      const done = run.status === 'completed';
      const passed = run.conclusion === 'success';
      events.push({
        key: 'ci',
        icon: !done ? '●' : passed ? '✓' : '✕',
        tone: !done ? 'info' : passed ? 'ok' : 'bad',
        text: done
          ? `CI ${passed ? 'passed' : run.conclusion === 'failure' ? 'failed' : run.conclusion} · hour-forge · ${formatDuration(run.startedAt, run.updatedAt)}`
          : `CI running · hour-forge · ${run.sha}`,
        href: run.url,
      });
    }
  }

  const issues = pair('issues');
  if (issues) {
    const newest = Math.max(0, ...issues[0].recent.map((i) => i.number));
    const added = issues[1].recent.filter((i) => i.number > newest);
    if (added.length) {
      const top = Math.max(...added.map((i) => i.number));
      events.push({
        key: 'issue',
        icon: '●',
        tone: 'info',
        text: `new issue #${top} · SLLAPP`,
        href: `${SLLAPP}/issues/${top}`,
      });
    }
  }
  return events;
}
