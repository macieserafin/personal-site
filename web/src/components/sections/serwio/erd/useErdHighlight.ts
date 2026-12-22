'use client';

import { useMemo, useState } from 'react';
import type { LinkShape } from './geometry';
import { GROUPS } from './groups';
import { SERVICE_CALL_STEPS } from './serviceCall';

export type Pin = { kind: 'group'; id: string } | { kind: 'step'; index: number } | null;

/** `exact` lights only these tables and the links between them, without their direct neighbours. */
type Focus = { tables: string[]; exact?: boolean };

/** What is lit in the diagram: the hovered tables, else the selected one, else the pinned filter. */
export function useErdHighlight(links: LinkShape[]) {
  const [hover, setHoverFocus] = useState<Focus | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [pin, setPin] = useState<Pin>(null);

  const setHover = (tables: string[] | null, exact?: boolean) => setHoverFocus(tables && { tables, exact });

  const pinned = useMemo<Focus | null>(() => {
    if (!pin) return null;
    const exact = pin.kind === 'step';
    const tables = exact
      ? SERVICE_CALL_STEPS[pin.index]?.tables
      : GROUPS.find((g) => g.id === pin.id)?.tables;
    return tables ? { tables, exact } : null;
  }, [pin]);

  const { litTables, litLinks } = useMemo(() => {
    const focus = hover ?? (selected ? { tables: [selected] } : pinned);
    if (!focus) return { litTables: null, litLinks: null };
    const core = new Set(focus.tables);
    const tables = new Set(focus.tables);
    const lit = new Set<number>();
    links.forEach((l, i) => {
      const a = core.has(l.rel.a);
      const b = core.has(l.rel.b);
      if (focus.exact ? a && b : a || b) {
        lit.add(i);
        tables.add(l.rel.a);
        tables.add(l.rel.b);
      }
    });
    return { litTables: tables, litLinks: lit };
  }, [hover, selected, pinned, links]);
  const showLabels = litLinks !== null && litLinks.size <= 17;

  // picking a filter also drops the selection; the "all" chip (setPin) keeps it
  const pinAndDeselect = (next: Pin) => {
    setPin(next);
    setSelected(null);
  };

  return { setHover, selected, setSelected, pin, setPin, pinAndDeselect, litTables, litLinks, showLabels };
}
