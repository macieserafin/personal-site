'use client';

import { usePing } from './PingProvider';
import styles from './StatusDot.module.css';

/** Green / red / grey dot showing whether hourforge.pl answered. */
export function StatusDot() {
  const { up } = usePing();
  const state = up === null ? '' : ` ${up ? styles.up : styles.down}`;
  return <span className={`${styles.dotst}${state}`} aria-hidden="true" />;
}
