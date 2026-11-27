import { describe, expect, it } from 'vitest';
import { formatAgo } from '@/lib/format';

describe('formatAgo', () => {
  it('says "1 day" in the singular and "days" otherwise', () => {
    const now = new Date('2026-11-27T12:00:00Z');
    expect(formatAgo('2026-11-26T12:00:00Z', now)).toBe('1 day ago');
    expect(formatAgo('2026-11-24T12:00:00Z', now)).toBe('3 days ago');
  });
});
