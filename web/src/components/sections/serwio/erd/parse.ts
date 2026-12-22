export type ErdColumn = { type: string; name: string; keys: string[] };
export type ErdTable = { name: string; cols: ErdColumn[] };
/** `ca`/`cb` are Mermaid cardinality tokens for each end, e.g. `||`, `|o`, `o{`, `|{`. */
export type ErdRel = { a: string; ca: string; cb: string; b: string; label: string };
export type ErdModel = { tables: ErdTable[]; rels: ErdRel[] };

const TABLE_START = /^\s*(\w+)\s*\{\s*$/;
const TABLE_END = /^\s*\}/;
// a column may end with a quoted comment, which is not shown
const COLUMN = /^\s*(\w+)\s+(\w+)(?:\s+([A-Z,]+))?(?:\s+"[^"]*")?\s*$/;
const RELATION = /^\s*(\w+)\s+(\|\||\|o|o\|)(?:--|\.\.)(o\{|\|\{|o\||\|\||\|o)\s+(\w+)\s*:\s*(\w+)/;

/** Parses the subset of Mermaid `erDiagram` syntax used by the Serwio schema. */
export function parseERD(source: string): ErdModel {
  const tables: ErdTable[] = [];
  const rels: ErdRel[] = [];
  let current: ErdTable | null = null;

  for (const line of source.split(/\r?\n/)) {
    if (current) {
      if (TABLE_END.test(line)) {
        current = null;
        continue;
      }
      const col = line.match(COLUMN);
      if (col) current.cols.push({ type: col[1]!, name: col[2]!, keys: col[3] ? col[3].split(',') : [] });
      continue;
    }
    const table = line.match(TABLE_START);
    if (table) {
      current = { name: table[1]!, cols: [] };
      tables.push(current);
      continue;
    }
    const rel = line.match(RELATION);
    if (rel) rels.push({ a: rel[1]!, ca: rel[2]!, cb: rel[3]!, b: rel[4]!, label: rel[5]! });
  }
  // Mermaid allows a relation to a table that has no column block: draw it empty
  const known = new Set(tables.map((t) => t.name));
  for (const name of rels.flatMap((r) => [r.a, r.b])) {
    if (!known.has(name)) {
      known.add(name);
      tables.push({ name, cols: [] });
    }
  }
  return { tables, rels };
}
