'use client';

import { MONTHS } from '@/lib/activity';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import { plural, stats, weeks } from './data';
import styles from './Activity.module.css';

const BUSIEST = Math.max(1, ...weeks);

/** The hero's glimpse of recent work: one bar per week. Opens the terrain in a window. */
export function ActivityChip() {
  const { open: openWindow } = useWindowActions();
  return (
    <button
      type="button"
      className={styles.chip}
      data-testid="activity-chip"
      aria-label={`${plural(stats.total)} in the last ${MONTHS} months: open the activity window`}
      onClick={(e) => openWindow('activity', e.currentTarget)}
    >
      <span className={styles.bars} aria-hidden="true">
        {weeks.map((total, i) => (
          <i key={i} style={{ height: `${Math.max(12, (total / BUSIEST) * 100)}%` }} />
        ))}
      </span>
      {MONTHS} months <b>{stats.total}</b> <span aria-hidden="true">↗</span>
    </button>
  );
}
