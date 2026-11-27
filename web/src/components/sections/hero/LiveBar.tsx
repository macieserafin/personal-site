'use client';

import { useLiveData } from '@/components/os/LiveDataProvider';
import { ActivityChip } from '@/components/sections/activity/ActivityChip';
import { StatusDot } from '@/components/ui/StatusDot';
import { formatAgo, formatTime } from '@/lib/format';
import styles from './Hero.module.css';

/** Real, live facts: is hourforge.pl up and how fast; last push, public repos and recent activity on GitHub. */
export function LiveBar() {
  const { up, ms, pushedAt, repos, checkedAt } = useLiveData();
  const loaded = checkedAt !== null;
  const value = (text: string) => (loaded ? text : '');

  return (
    <div className={`${styles.livebar} rv`} data-testid="livebar">
      {/* the server on one line, GitHub on the other */}
      <div className={styles.liverow}>
        <span className={styles.item}>
          <StatusDot />
          {/* the green dot says it is up; words only when it is not */}
          hourforge.pl {loaded && !up && <b>unreachable</b>}
        </span>
        <span className={styles.item}>
          ping <b>{value(ms !== null ? `${ms} ms` : '-')}</b>
        </span>
        <em id="livets">{checkedAt ? formatTime(checkedAt) : ''}</em>
      </div>
      <div className={styles.liverow}>
        <span className={styles.item}>
          last push <b>{value(pushedAt ? formatAgo(pushedAt) : 'unavailable')}</b>
        </span>
        <span className={styles.item}>
          repos <b>{value(repos !== null ? String(repos) : 'unavailable')}</b>
        </span>
        <ActivityChip />
      </div>
    </div>
  );
}
