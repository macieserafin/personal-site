'use client';

import { useLive } from '@/features/live-data/LiveDataProvider';
import { usePing } from '@/features/live-data/PingProvider';
import { ActivityChip } from '@/components/sections/activity/ActivityChip';
import { StatusDot } from '@/features/live-data/StatusDot';
import { CONTACT } from '@/content/profile';
import { PROJECTS_BY_ID } from '@/content/projects';
import { formatAgo } from '@/lib/format';
import styles from './Hero.module.css';

/** "14:05" in 24-hour format. */
function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

/** Real, live facts: is hourforge.pl up and how fast; last push, public repos and recent activity on GitHub. */
export function LiveBar() {
  // every ping re-renders the bar, which also refreshes "last push N min ago"
  const { up, ms, checkedAt } = usePing();
  const pushedAt = useLive('hf.repo').value?.pushedAt || null;
  const repos = useLive('gh.user').value?.publicRepos ?? null;
  const loaded = checkedAt !== null;
  const value = (text: string) => (loaded ? text : '');

  return (
    <div className={`${styles.livebar} rv`} data-testid="livebar">
      {/* the server on one line, GitHub on the other */}
      <div className={styles.liverow}>
        <span className={styles.item}>
          <StatusDot />
          {/* the green dot says it is up; words only when it is not */}
          <a className="ext" href={PROJECTS_BY_ID.hourforge.href} target="_blank" rel="noopener">
            hourforge.pl
          </a>{' '}
          {loaded && !up && <b>unreachable</b>}
        </span>
        <span className={styles.item}>
          ping <b>{value(ms !== null ? `${ms} ms` : '-')}</b>
        </span>
        <em id="livets">{checkedAt ? formatTime(checkedAt) : ''}</em>
      </div>
      <div className={`${styles.liverow} ${styles.github}`}>
        <a className={`${styles.ghName} ext`} href={CONTACT.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
        <span className={styles.item}>
          last push <b>{value(pushedAt ? formatAgo(pushedAt) : 'unavailable')}</b>
        </span>
        <a
          className={`${styles.item} ext`}
          href={`${CONTACT.github}?tab=repositories`}
          target="_blank"
          rel="noopener"
        >
          repos <b>{value(repos !== null ? String(repos) : 'unavailable')}</b>
        </a>
        <ActivityChip />
      </div>
    </div>
  );
}
