'use client';

import { usePing } from './PingProvider';

/** Green / red / grey dot showing whether hourforge.pl answered. */
export function StatusDot() {
  const { up } = usePing();
  const state = up === null ? '' : up ? ' up' : ' down';
  return <span className={`dotst${state}`} aria-hidden="true" />;
}
