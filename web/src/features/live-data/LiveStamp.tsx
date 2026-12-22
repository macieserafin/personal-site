'use client';

import { useEffect, useState } from 'react';
import { formatAgo } from '@/lib/format';

/**
 * "live · github.com/... · updated 12 s ago" - says where the numbers come from and how fresh they are.
 * When the last refresh failed it says the values are from an earlier time instead.
 */
export function LiveStamp({
  entry,
  source,
  className,
}: {
  entry: { updatedAt: Date | null; stale: boolean };
  source: string;
  className?: string;
}) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 10_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  const age = entry.updatedAt && now ? agoShort(entry.updatedAt, now) : '';
  return (
    <div className={className} data-testid="live-stamp" data-stale={entry.stale || undefined}>
      <span aria-hidden="true">{entry.stale ? '○' : '●'}</span>{' '}
      {entry.stale ? 'offline · last known' : 'live'} · {source}
      {age && <> · {entry.stale ? `from ${age}` : `updated ${age}`}</>}
    </div>
  );
}

function agoShort(at: Date, now: Date): string {
  const seconds = Math.max(0, Math.round((now.getTime() - at.getTime()) / 1000));
  if (seconds < 60) return `${seconds} s ago`;
  return formatAgo(at.toISOString(), now);
}
