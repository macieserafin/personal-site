'use client';

import { useLive } from '@/features/live-data/LiveDataProvider';
import { LiveNumber } from '@/features/live-data/LiveNumber';
import { LiveStamp } from '@/features/live-data/LiveStamp';
import { PROJECTS_BY_ID, repoName } from '@/content/projects';
import { combine } from '@/lib/live/store';
import styles from './Club.module.css';

/** SLLAPP in numbers, read live from the GitHub repository (issues, merged pull requests, commits). */
export function SllappStats() {
  const issues = useLive('sll.issues');
  const closedEntry = useLive('sll.closed');
  const mergedEntry = useLive('sll.merged');
  const mergedMineEntry = useLive('sll.mergedMine');
  const commitsEntry = useLive('sll.commits');
  const closed = closedEntry.value;
  const merged = mergedEntry.value;
  const mergedMine = mergedMineEntry.value;
  const commits = commitsEntry.value;
  // one stamp for the whole row: it only says "live" when every number in it is
  const freshness = combine([issues, closedEntry, mergedEntry, mergedMineEntry, commitsEntry]);

  return (
    <>
      <div className={styles.stats} data-testid="sll-stats">
        <div>
          <LiveNumber value={issues.value?.total} />
          issues
          <small>
            <LiveNumber as="span" value={closed} /> closed
          </small>
        </div>
        <div>
          <LiveNumber value={merged} />
          merged pull requests
          <small>
            <LiveNumber as="span" value={mergedMine} /> of them mine
          </small>
        </div>
        <div>
          <LiveNumber value={commits?.mine} />
          my commits
          <small>
            of <LiveNumber as="span" value={commits?.total} /> in total
          </small>
        </div>
        <div>
          <b>whole club</b>
          built by PJATK{'{AI}'}
          <small>backend · model · UI · design</small>
        </div>
      </div>
      <LiveStamp
        className={styles.stamp}
        entry={freshness}
        source={`github.com/${repoName(PROJECTS_BY_ID['sllapp-sign-language-learning-game'])}`}
      />
    </>
  );
}
