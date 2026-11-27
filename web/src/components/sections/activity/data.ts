import activity from '@/content/activity.json';
import { activityStats, weekTotals } from '@/lib/activity';

/** The calendar saved at build time, with what both the hero bars and the window show. */
export const { days, end } = activity;
export const stats = activityStats(days, end);
export const weeks = weekTotals(days, end);
export const endDate = new Date(`${end}T00:00:00Z`);
export const startDate = new Date(endDate.getTime() - (days.length - 1) * 86_400_000);

export const day = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const plural = (n: number) => `${n} ${n === 1 ? 'contribution' : 'contributions'}`;
