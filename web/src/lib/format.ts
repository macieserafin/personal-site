/** "12 min ago", "3 h ago", "6 days ago" - relative time used across live data. */
export function formatAgo(iso: string, now: Date = new Date()): string {
  const seconds = (now.getTime() - new Date(iso).getTime()) / 1000;
  if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))} min ago`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} h ago`;
  const days = Math.round(seconds / 86400);
  return `${days} ${days === 1 ? 'day' : 'days'} ago`;
}

/** "14:05" in 24-hour format. */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

/** "13 min 35 s" between two ISO times. */
export function formatDuration(fromIso: string, toIso: string): string {
  const total = Math.max(0, Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 1000));
  const min = Math.floor(total / 60);
  const s = total % 60;
  return min ? `${min} min ${s} s` : `${s} s`;
}
