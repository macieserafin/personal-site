'use client';

import { useLive } from '@/features/live-data/LiveDataProvider';
import { LiveNumber } from '@/features/live-data/LiveNumber';
import styles from './HourForge.module.css';

/** Test counts from the last green CI run on main, read live. */
export function HourForgeNumbers() {
  const tests = useLive('hf.tests').value;
  return (
    <div className={`${styles.numbers} rv`} data-testid="hf-numbers">
      <div>
        <LiveNumber value={tests?.backend} />
        backend tests
      </div>
      <div>
        <LiveNumber value={tests?.integration} />
        integration tests
      </div>
      <div>
        <b>MIT</b>license
      </div>
    </div>
  );
}
