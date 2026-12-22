'use client';

import { useMemo, useState } from 'react';
import type { LinkShape } from '@/lib/erd/geometry';
import { GROUPS } from '@/lib/erd/groups';
import { MY_PART, tablesOf } from './myPart';

export type Pin = { kind: 'group'; id: string } | { kind: 'part'; index: number } | null;

/** What is lit in the diagram: the hovered tables, else the selected one, else the pinned filter. */
export function useErdHighlight(links: LinkShape[], allTables: string[]) {
  const [hover, setHover] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [pin, setPin] = useState<Pin>(null);

  const pinnedTables = useMemo(() => {
    if (!pin) return null;
    if (pin.kind === 'group') return GROUPS.find((g) => g.id === pin.id)?.tables ?? null;
    const item = MY_PART[pin.index];
    return item?.tables ? tablesOf(item, allTables) : null;
  }, [pin, allTables]);

  const { litTables, litLinks } = useMemo(() => {
    const focus = hover ?? (selected ? [selected] : pinnedTables);
    if (!focus) return { litTables: null, litLinks: null };
    const core = new Set(focus);
    const tables = new Set(focus);
    const lit = new Set<number>();
    links.forEach((l, i) => {
      if (core.has(l.rel.a) || core.has(l.rel.b)) {
        lit.add(i);
        tables.add(l.rel.a);
        tables.add(l.rel.b);
      }
    });
    return { litTables: tables, litLinks: lit };
  }, [hover, selected, pinnedTables, links]);
  const showLabels = litLinks !== null && litLinks.size <= 12;

  // picking a filter also drops the selection; the "all" chip (setPin) keeps it
  const pinAndDeselect = (next: Pin) => {
    setPin(next);
    setSelected(null);
  };

  return { setHover, selected, setSelected, pin, setPin, pinAndDeselect, litTables, litLinks, showLabels };
}
