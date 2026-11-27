'use client';

import { useLiveData } from '@/components/os/LiveDataProvider';

/** Green / red / grey dot showing whether hourforge.pl answered. */
export function StatusDot() {
  const { up } = useLiveData();
  const state = up === null ? '' : up ? ' up' : ' down';
  return <span className={`dotst${state}`} aria-hidden="true" />;
}
