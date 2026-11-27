import { describe, expect, it } from 'vitest';
import { monthWeeks, semester, yearFraction } from '@/lib/calendar';

const day = (iso: string) => new Date(`${iso}T12:00:00`);

describe('semester', () => {
  it('counts terms from October 2024, two a year', () => {
    expect(semester(day('2024-10-01'))).toBe(1);
    expect(semester(day('2025-02-28'))).toBe(1);
    expect(semester(day('2025-03-01'))).toBe(2);
    expect(semester(day('2025-09-30'))).toBe(2);
    expect(semester(day('2025-10-01'))).toBe(3);
    expect(semester(day('2026-03-15'))).toBe(4);
    expect(semester(day('2026-11-25'))).toBe(5);
    expect(semester(day('2027-03-01'))).toBe(6);
    expect(semester(day('2027-10-01'))).toBe(7);
  });

  it('stays within 1–7', () => {
    expect(semester(day('2024-01-01'))).toBe(1);
    expect(semester(day('2030-01-01'))).toBe(7);
  });
});

describe('yearFraction', () => {
  it('has month precision', () => {
    expect(yearFraction(day('2026-11-25'))).toBeCloseTo(2026 + 10 / 12);
    expect(yearFraction(day('2027-01-02'))).toBe(2027);
  });
});

describe('monthWeeks', () => {
  it('starts weeks on Monday and pads both ends', () => {
    // November 2026 starts on a Sunday and has 30 days
    const weeks = monthWeeks(2026, 10);
    expect(weeks[0]).toEqual([null, null, null, null, null, null, 1]);
    expect(weeks.at(-1)).toEqual([30, null, null, null, null, null, null]);
  });
});
