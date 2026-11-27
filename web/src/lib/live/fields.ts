import { semester } from '@/lib/calendar';
import type { LiveValues, SourceKey } from './sources';

const field = <K extends SourceKey>(key: K, pick: (v: LiveValues[K] | undefined) => number | undefined) =>
  [key, pick] as const;

/** The live numbers prose can quote, as `{{name}}` in a content string. */
export const FIELDS = {
  'hf.allTests': field('hf.tests', (v) => v?.all),
  'hf.backendTests': field('hf.tests', (v) => v?.backend),
  'hf.integrationTests': field('hf.tests', (v) => v?.integration),
  'hf.vitestTests': field('hf.tests', (v) => v?.vitest),
  'hf.playwrightTests': field('hf.tests', (v) => v?.playwright),
  'sll.myCommits': field('sll.commits', (v) => v?.mine),
  'sll.allCommits': field('sll.commits', (v) => v?.total),
  'sll.people': field('sll.commits', (v) => v?.people),
  'serwio.myCommits': field('serwio.commits', (v) => v?.mine),
  'serwio.allCommits': field('serwio.commits', (v) => v?.total),
};

/** Values derived from today's date: plain text, they do not count up. */
export const DATES = {
  'pjatk.semester': (today: Date) => String(semester(today)),
  year: (today: Date) => String(today.getFullYear()),
};

export type LiveField = keyof typeof FIELDS;
export type DateField = keyof typeof DATES;

export const TOKEN = /\{\{([\w.]+)\}\}/g;

/** Replaces every `{{token}}` with plain text: live numbers from `values`, dates from `today`. */
export function fillTokens(text: string, values: Partial<LiveValues>, today: Date): string {
  return text.replace(TOKEN, (whole, name: string) => {
    if (name in DATES) return DATES[name as DateField](today);
    if (name in FIELDS) {
      const [key, pick] = FIELDS[name as LiveField] as [SourceKey, (v: unknown) => number | undefined];
      const value = pick(values[key]);
      return value === undefined ? whole : value.toLocaleString('en-US');
    }
    return whole;
  });
}
