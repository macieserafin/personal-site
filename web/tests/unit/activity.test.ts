import { describe, expect, it } from 'vitest';
import { activityStats, toActivity, windowStart } from '@/lib/activity';

const answer = (days: [string, number][]) => ({
  data: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: [
            { contributionDays: days.map(([date, contributionCount]) => ({ date, contributionCount })) },
          ],
        },
      },
    },
  },
});

describe('toActivity', () => {
  it('keeps the daily counts and the last day', () => {
    expect(
      toActivity(
        answer([
          ['2026-11-25', 3],
          ['2026-11-26', 0],
        ]),
      ),
    ).toEqual({
      end: '2026-11-26',
      days: [3, 0],
    });
  });

  it('rejects an error answer instead of drawing an empty year', () => {
    expect(() => toActivity({ errors: [{ message: 'Bad credentials' }] })).toThrow();
    expect(() => toActivity(answer([]))).toThrow();
  });
});

describe('activityStats', () => {
  it('counts the total, active days and the best day', () => {
    // 20 … 26 November
    expect(activityStats([1, 2, 0, 4, 9, 1, 0], '2026-11-26')).toEqual({
      total: 17,
      activeDays: 5,
      best: { date: '2026-11-24', count: 9 },
    });
  });
});

describe('windowStart', () => {
  const from = (today: string) => windowStart(new Date(`${today}T12:00:00Z`)).toISOString();

  it('goes three months back, whatever the year', () => {
    expect(from('2026-11-26')).toBe('2026-08-26T00:00:00.000Z');
    expect(from('2027-01-15')).toBe('2026-10-15T00:00:00.000Z');
  });

  it('stops at the end of a shorter month', () => {
    expect(from('2026-05-31')).toBe('2026-02-28T00:00:00.000Z');
  });
});
