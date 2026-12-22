import { describe, expect, it } from 'vitest';
import { SERWIO_MMD } from '@/content/serwio-erd';
import { buildDiagram } from '@/components/sections/serwio/erd/geometry';
import { parseERD } from '@/components/sections/serwio/erd/parse';

// the schema is read live from the Serwio repository: a change there must never break the page
describe('a schema read live', () => {
  it('is parsed completely', () => {
    const model = parseERD(SERWIO_MMD);
    expect(model.tables).toHaveLength(21);
    expect(model.rels).toHaveLength(41);
  });

  it('may add tables the hand-made layout does not know: they are placed without overlaps', () => {
    const added = `${SERWIO_MMD}
    INVOICE {
        uuid id PK
    }
    SERVICE_ORDER ||--o{ INVOICE : invoices`;
    const { tables } = buildDiagram(parseERD(added));
    const invoice = tables.find((t) => t.name === 'INVOICE')!;
    const overlapping = tables.filter(
      (t) =>
        t !== invoice &&
        invoice.x < t.x + t.w &&
        t.x < invoice.x + invoice.w &&
        invoice.y < t.y + t.h &&
        t.y < invoice.y + invoice.h,
    );
    expect(overlapping).toEqual([]);
  });

  it('may name a table only in a relation: it is drawn empty instead of crashing', () => {
    const model = parseERD('erDiagram\n  A {\n    uuid id PK\n  }\n  A ||--o{ B : has\n');
    expect(model.tables.map((t) => t.name)).toEqual(['A', 'B']);
    expect(() => buildDiagram(model)).not.toThrow();
  });
});
