import { describe, expect, it } from 'vitest';
import { fuzzy, search } from '@/features/spotlight/fuzzy';

const NAMES = ['text-novel-engine', 'serwio', 'hourforge', 'sisyphus-the-mushroom', 'Copy email address'];
const find = (query: string) => search(query, NAMES, (name) => ({ title: name })).map((r) => r.item);

describe('fuzzy', () => {
  it('matches letters in order, whatever is between them, and says where', () => {
    expect(fuzzy('hf', 'hourforge')?.at).toEqual([0, 4]);
    expect(fuzzy('hfx', 'hourforge')).toBeNull();
  });

  it('prefers word starts and unbroken runs', () => {
    expect(find('stm')[0]).toBe('sisyphus-the-mushroom');
    expect(find('ser')[0]).toBe('serwio');
    expect(find('email')).toEqual(['Copy email address']);
  });

  it('ignores spaces and case, and keeps the order when nothing is typed', () => {
    expect(find('COPY MAIL')).toEqual(['Copy email address']);
    expect(find('')).toEqual(NAMES);
  });

  it('also finds an item by its kind, below title matches', () => {
    const items = [
      { title: 'serwio', kind: 'Java · Spring' },
      { title: 'Java notes', kind: 'file' },
    ];
    expect(search('java', items, (i) => i).map((r) => r.item.title)).toEqual(['Java notes', 'serwio']);
  });
});
