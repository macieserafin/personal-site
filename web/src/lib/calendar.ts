/** Dates the page derives instead of hard-coding, so it never says "semester 5" a year later. */

/** PJATK terms start on 1 October and 1 March; the first was October 2024. The degree has 7. */
export const STUDY_START = { year: 2024, month: 9 };
export const SEMESTERS = 7;

/** Semester number on a given day: 1 from Oct 2024, 2 from Mar 2025... capped at the last one. */
export function semester(date: Date): number {
  const y = date.getFullYear();
  const m = date.getMonth();
  // terms started since STUDY_START: two a year, plus one when past 1 March / 1 October
  const academicYear = (m >= 9 ? y : y - 1) - STUDY_START.year;
  const term = academicYear * 2 + (m >= 9 ? 1 : m >= 2 ? 2 : 1);
  return Math.max(1, Math.min(SEMESTERS, term));
}

/** Year as a number with month precision, for the history timeline (Nov 2026 → 2026.83). */
export function yearFraction(date: Date): number {
  return date.getFullYear() + date.getMonth() / 12;
}
