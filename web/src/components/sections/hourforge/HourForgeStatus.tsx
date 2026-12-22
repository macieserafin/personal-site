'use client';

import { useEffect, useState } from 'react';
import { useLive } from '@/features/live-data/LiveDataProvider';
import { usePing } from '@/features/live-data/PingProvider';
import { PROJECTS_BY_ID } from '@/content/projects';
import { formatAgo, formatDuration } from '@/lib/format';
import type { CiRun } from '@/lib/live/sources';
import styles from './HourForge.module.css';

const CONCLUSION: Record<string, { mark: string; label: string; tone: 'ok' | 'bad' | 'dim' }> = {
  success: { mark: '✓', label: 'passed', tone: 'ok' },
  failure: { mark: '✕', label: 'failed', tone: 'bad' },
  cancelled: { mark: '-', label: 'cancelled', tone: 'dim' },
  skipped: { mark: '-', label: 'skipped', tone: 'dim' },
  timed_out: { mark: '✕', label: 'timed out', tone: 'bad' },
};

function ciState(run: CiRun) {
  if (run.status !== 'completed') return { mark: '◌', label: 'running', tone: 'warn' as const };
  return (
    CONCLUSION[run.conclusion] ?? { mark: '·', label: run.conclusion || run.status, tone: 'dim' as const }
  );
}

/** Ping sparkline for the pings measured during this visit; a gap marks a failed ping. */
function Sparkline({ history }: { history: (number | null)[] }) {
  const W = 120;
  const H = 22;
  const values = history.filter((v): v is number => v !== null);
  if (history.length < 2 || !values.length) return <svg className={styles.spark} viewBox={`0 0 ${W} ${H}`} />;
  const max = Math.max(...values, 1);
  const step = W / (history.length - 1);
  let d = '';
  let pen = false;
  history.forEach((v, i) => {
    if (v === null) {
      pen = false;
      return;
    }
    const x = (i * step).toFixed(1);
    const y = (H - 2 - (v / max) * (H - 4)).toFixed(1);
    d += `${pen ? 'L' : 'M'}${x} ${y}`;
    pen = true;
  });
  return (
    <svg className={styles.spark} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** HourForge right now: the last CI run on main and whether hourforge.pl answers. */
export function HourForgeStatus() {
  const ci = useLive('hf.ci');
  const ping = usePing();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  const run = ci.value;
  const state = run ? ciState(run) : null;
  return (
    <div className={styles.status} data-testid="hf-status" data-stale={ci.stale || undefined}>
      <div className={styles.statusRow} data-testid="hf-ci">
        <span className={styles.statusKey}>ci · main</span>
        {run && state ? (
          <a href={run.url} target="_blank" rel="noopener" className={styles.statusValue}>
            <b className={styles[state.tone]}>
              {state.mark} {state.label}
            </b>
            {run.status === 'completed' && (
              <span className={styles.duration}>{formatDuration(run.startedAt, run.updatedAt)}</span>
            )}
            <code>{run.sha}</code>
            <span className={styles.statusMessage}>{run.message}</span>
            {now && <span>{formatAgo(run.updatedAt, now)}</span>}
          </a>
        ) : (
          <span className={styles.statusValue}>-</span>
        )}
      </div>
      <div className={styles.statusRow} data-testid="hf-ping">
        <a
          className={`${styles.statusKey} ext`}
          href={PROJECTS_BY_ID.hourforge.href}
          target="_blank"
          rel="noopener"
        >
          hourforge.pl
        </a>
        <span className={styles.statusValue}>
          <b className={ping.up === null ? styles.dim : ping.up ? styles.ok : styles.bad}>
            {ping.up === null ? 'checking...' : ping.up ? `● up · ${ping.ms} ms` : '○ not answering'}
          </b>
          <Sparkline history={ping.history} />
          <span>this visit</span>
        </span>
      </div>
    </div>
  );
}
