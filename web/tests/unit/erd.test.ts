import { describe, expect, it } from 'vitest';
import { SERWIO_MMD } from '@/content/serwio-erd';
import { buildDiagram, type TableBox } from '@/components/sections/serwio/erd/geometry';
import { LAYOUT } from '@/components/sections/serwio/erd/groups';
import { parseERD } from '@/components/sections/serwio/erd/parse';

const overlap = (a: TableBox, b: TableBox) =>
  a !== b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// the schema is read live from the Serwio repository: a change there must never break the page
describe('a schema read live', () => {
  it('is parsed completely', () => {
    const model = parseERD(SERWIO_MMD);
    expect(model.tables).toHaveLength(24);
    expect(model.rels).toHaveLength(53);
    // columns with a quoted "NULL" comment are kept
    const order = model.tables.find((t) => t.name === 'SERVICE_ORDER')!;
    expect(order.cols).toHaveLength(11);
    expect(order.cols.map((c) => c.name)).toContain('closed_at');
    expect(parseERD(SERWIO_MMD.replaceAll('\n', '\r\n'))).toEqual(model);
  });

  it('has a hand-made place for every embedded table, without overlaps', () => {
    const { tables } = buildDiagram(parseERD(SERWIO_MMD));
    expect(tables.filter((t) => !LAYOUT[t.name])).toEqual([]);
    expect(tables.filter((a) => tables.some((b) => overlap(a, b)))).toEqual([]);
  });

  it('draws a relation of a table with itself outside the table box, inside the bounds', () => {
    const { tables, links, bounds } = buildDiagram(parseERD(SERWIO_MMD));
    const code = tables.find((t) => t.name === 'SERVICE_OBJECT_QR_CODE')!;
    const loop = links.find((l) => l.rel.a === code.name && l.rel.b === code.name)!;
    expect(loop.label.x).toBeGreaterThan(code.x + code.w);
    expect(bounds.x + bounds.w).toBeGreaterThan(loop.label.x);
  });

  it('never draws two relations on top of each other', () => {
    const { links } = buildDiagram(parseERD(SERWIO_MMD));
    expect(new Set(links.map((l) => `${l.label.x},${l.label.y}`)).size).toBe(links.length);
  });

  it('may add tables the hand-made layout does not know: they are placed without overlaps', () => {
    const added = `${SERWIO_MMD}
    INVOICE {
        uuid id PK
    }
    SERVICE_ORDER ||--o{ INVOICE : invoices`;
    const { tables } = buildDiagram(parseERD(added));
    const invoice = tables.find((t) => t.name === 'INVOICE')!;
    expect(tables.filter((t) => overlap(invoice, t))).toEqual([]);
  });

  it('may name a table only in a relation: it is drawn empty instead of crashing', () => {
    const model = parseERD('erDiagram\n  A {\n    uuid id PK\n  }\n  A ||--o{ B : has\n');
    expect(model.tables.map((t) => t.name)).toEqual(['A', 'B']);
    expect(() => buildDiagram(model)).not.toThrow();
  });
});
