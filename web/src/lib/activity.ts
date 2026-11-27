/**
 * The GitHub contribution calendar. GitHub only gives it to signed-in requests, so it is read at build time
 * (`scripts/snapshot.ts`) and saved to `content/activity.json`.
 */
export type Activity = {
  /** day of the last value, YYYY-MM-DD */
  end: string;
  /** contributions per day, oldest first */
  days: number[];
};

/** The section always shows this many months up to the day of the build. */
export const MONTHS = 3;

/** Midnight UTC, `MONTHS` before today; the end of a shorter month when that day does not exist. */
export function windowStart(today: Date): Date {
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth() - MONTHS;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(today.getUTCDate(), lastDay)));
}

export const ACTIVITY_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === 'object' ? (v as Json) : {});
function count(v: unknown): number {
  if (typeof v !== 'number') throw new Error('unexpected activity answer: missing number');
  return v;
}
function list(v: unknown): unknown[] {
  if (!Array.isArray(v) || !v.length) throw new Error('unexpected activity answer: missing days');
  return v;
}

/** Strict: an error answer throws, so the build keeps the previous calendar. */
export function toActivity(raw: unknown): Activity {
  const c = obj(obj(obj(obj(raw).data).user).contributionsCollection);
  const days = list(obj(c.contributionCalendar).weeks).flatMap((w) => list(obj(w).contributionDays).map(obj));
  const end = days.at(-1)?.date;
  if (typeof end !== 'string') throw new Error('unexpected activity answer: missing date');
  return { end, days: days.map((d) => count(d.contributionCount)) };
}

/** The date of `days[index]`, given the date of the last value. */
export function dayAt(index: number, length: number, end: string): Date {
  return new Date(Date.parse(`${end}T00:00:00Z`) - (length - 1 - index) * 86_400_000);
}

/** Contributions per Monday-to-Sunday week, oldest first. */
export function weekTotals(days: number[], end: string): number[] {
  const offset = (dayAt(0, days.length, end).getUTCDay() + 6) % 7;
  const weeks: number[] = [];
  days.forEach((n, i) => {
    const week = Math.floor((i + offset) / 7);
    weeks[week] = (weeks[week] ?? 0) + n;
  });
  return weeks;
}

export function activityStats(days: number[], end: string) {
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
