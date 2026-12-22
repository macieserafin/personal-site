/**
 * What the pill in the menubar (the "dynamic island") can say: something changed on GitHub while the visitor was
 * here, a click was done, or hourforge.pl stopped answering.
 */
import { PROJECTS_BY_ID } from '@/content/projects';
import { formatDuration } from './format';
import type { LiveValues } from './live/sources';

export type IslandMessage = {
  /** a newer message with the same key replaces the older one */
  key: string;
  icon: '✓' | '✕' | '●' | '○' | '⧉';
  tone: 'ok' | 'bad' | 'info';
  text: string;
  /** opened when the pill is clicked */
  href?: string;
  /** an answer to the visitor's own click: shown before waiting messages */
  urgent?: boolean;
};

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

const EVENT = 'island';

/** Shows a message in the island, from anywhere. */
export function announce(message: IslandMessage): void {
  dispatchEvent(new CustomEvent<IslandMessage>(EVENT, { detail: message }));
}

/** Calls `show` for every announced message; returns the unsubscribe function. */
export function onAnnounce(show: (message: IslandMessage) => void): () => void {
  const listener = (e: Event) => show((e as CustomEvent<IslandMessage>).detail);
  addEventListener(EVENT, listener);
  return () => removeEventListener(EVENT, listener);
}

/** Copies to the clipboard and says so (or says that it could not). */
export function copyText(text: string, done: string): void {
  const say = (ok: boolean) =>
    announce({
      key: 'copy',
      icon: ok ? '⧉' : '✕',
      tone: ok ? 'info' : 'bad',
      text: ok ? done : 'could not copy',
      urgent: true,
    });
  if (!navigator.clipboard) return say(false);
  navigator.clipboard.writeText(text).then(
    () => say(true),
    () => say(false),
  );
}
