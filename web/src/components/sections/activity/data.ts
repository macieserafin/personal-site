import activity from '@snapshot/activity.json';
import { dayAt } from '@/lib/activity';

/** Contributions per Monday-to-Sunday week, oldest first. */
function weekTotals(days: number[], end: string): number[] {
  const offset = (dayAt(0, days.length, end).getUTCDay() + 6) % 7;
  const weeks: number[] = [];
  days.forEach((n, i) => {
    const week = Math.floor((i + offset) / 7);
    weeks[week] = (weeks[week] ?? 0) + n;
  });
  return weeks;
}

function activityStats(days: number[], end: string) {
  let total = 0;
  let activeDays = 0;
  let best = 0;
  days.forEach((n, i) => {
    total += n;
    if (n > 0) activeDays++;
    if (n > days[best]!) best = i;
  });
  return {
    total,
    activeDays,
    best: { date: dayAt(best, days.length, end).toISOString().slice(0, 10), count: days[best] ?? 0 },
  };
}

/** The calendar saved at build time, with what both the hero bars and the window show. */
export const { days, end } = activity;
export const stats = activityStats(days, end);
export const weeks = weekTotals(days, end);
export const endDate = new Date(`${end}T00:00:00Z`);
export const startDate = new Date(endDate.getTime() - (days.length - 1) * 86_400_000);

export const day = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const plural = (n: number) => `${n} ${n === 1 ? 'contribution' : 'contributions'}`;
