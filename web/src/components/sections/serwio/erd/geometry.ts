import { HEADER_HEIGHT, LAYOUT, ROW_HEIGHT, TABLE_WIDTH } from './groups';
import type { ErdModel, ErdRel, ErdTable } from './parse';

type Point = { x: number; y: number };
export type TableBox = ErdTable & { x: number; y: number; w: number; h: number };
/** `right` is set when a link reaches past the tables it joins, so the bounds can include it. */
export type LinkShape = { rel: ErdRel; d: string; label: Point; right?: number };
export type Diagram = {
  tables: TableBox[];
  links: LinkShape[];
  bounds: { x: number; y: number; w: number; h: number };
};

/** how far a self-relation's control points stand out from the table */
const LOOP_PULL = 64;
/** room for half of a link label centred on the loop */
const LOOP_LABEL = 40;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

function tableHeight(table: ErdTable): number {
  return HEADER_HEIGHT + ROW_HEIGHT * table.cols.length + 8;
}

/**
 * Crow's-foot notation drawn at `p`, pointing along `u` (away from the table).
 * many → three-toed foot; optional → circle; exactly one → bar.
 */
function cardinalityGlyph(p: Point, u: Point, token: string): string {
  const v = { x: -u.y, y: u.x };
  const at = (t: number) => ({ x: p.x + u.x * t, y: p.y + u.y * t });
  const line = (a: Point, b: Point) => `M${a.x} ${a.y}L${b.x} ${b.y}`;
  const bar = (t: number) => {
    const c = at(t);
    return line({ x: c.x + v.x * 6, y: c.y + v.y * 6 }, { x: c.x - v.x * 6, y: c.y - v.y * 6 });
  };
  const circle = (t: number) => {
    const c = at(t);
    const r = 3.5;
    return `M${c.x - r} ${c.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  };
  const many = /[{}]/.test(token);
  const optional = token.includes('o');
  if (many) {
    const tip = at(12);
    const toes = [-1, 0, 1].map((s) => line({ x: p.x + v.x * 7 * s, y: p.y + v.y * 7 * s }, tip)).join('');
    return toes + (optional ? circle(19) : bar(16));
  }
  return bar(7) + (optional ? circle(16) : bar(12));
}

/** The cubic from `pa` to `pb` with its cardinality glyphs; `ua`/`ub` point away from the tables. */
function curveShape(rel: ErdRel, pa: Point, ua: Point, pb: Point, ub: Point, pull: number): LinkShape {
  const c1 = { x: pa.x + ua.x * pull, y: pa.y + ua.y * pull };
  const c2 = { x: pb.x + ub.x * pull, y: pb.y + ub.y * pull };
  const curve = `M${pa.x} ${pa.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${pb.x} ${pb.y}`;
  return {
    rel,
    d: curve + cardinalityGlyph(pa, ua, rel.ca) + cardinalityGlyph(pb, ub, rel.cb),
    // midpoint of the cubic (t = 0.5)
    label: { x: (pa.x + 3 * c1.x + 3 * c2.x + pb.x) / 8, y: (pa.y + 3 * c1.y + 3 * c2.y + pb.y) / 8 },
  };
}

/** A relation of a table with itself: a small loop on its right side. */
function loopShape(t: TableBox, rel: ErdRel, offset: number): LinkShape {
  const x = t.x + t.w;
  const mid = t.y + t.h / 2;
  const half = Math.min(22, t.h / 2 - 8);
  const out = { x: 1, y: 0 };
  const shape = curveShape(rel, { x, y: mid - half }, out, { x, y: mid + half }, out, LOOP_PULL + offset);
  return { ...shape, right: shape.label.x + LOOP_LABEL };
}

/**
 * Bezier between the nearest sides of two tables. Side-by-side tables connect left/right,
 * stacked ones top/bottom; `offset` separates several relations between the same pair, and `spread` is the
 * largest of their offsets: the ends stay that far from the corners, so clamping never merges the lines.
 */
function linkShape(a: TableBox, b: TableBox, rel: ErdRel, offset: number, spread: number): LinkShape {
  if (a === b) return loopShape(a, rel, offset);
  const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  let pa: Point;
  let pb: Point;
  let ua: Point;
  let ub: Point;
  if (Math.abs(cb.x - ca.x) > (a.w + b.w) / 2 + 10) {
    const s = cb.x > ca.x ? 1 : -1;
    pa = {
      x: s > 0 ? a.x + a.w : a.x,
      y: clamp(cb.y, a.y + HEADER_HEIGHT + 8 + spread, a.y + a.h - 10 - spread) + offset,
    };
    pb = {
      x: s > 0 ? b.x : b.x + b.w,
      y: clamp(ca.y, b.y + HEADER_HEIGHT + 8 + spread, b.y + b.h - 10 - spread) + offset,
    };
    ua = { x: s, y: 0 };
    ub = { x: -s, y: 0 };
  } else {
    const s = cb.y > ca.y ? 1 : -1;
    pa = { x: clamp(cb.x, a.x + 24 + spread, a.x + a.w - 24 - spread) + offset, y: s > 0 ? a.y + a.h : a.y };
    pb = { x: clamp(ca.x, b.x + 24 + spread, b.x + b.w - 24 - spread) + offset, y: s > 0 ? b.y : b.y + b.h };
    ua = { x: 0, y: s };
    ub = { x: 0, y: -s };
  }
  const pull = Math.max(36, Math.hypot(pb.x - pa.x, pb.y - pa.y) / 2.6);
  return curveShape(rel, pa, ua, pb, ub, pull);
}

/** Positions every table from LAYOUT and routes every relation. */
export function buildDiagram(model: ErdModel): Diagram {
  const placed = model.tables.filter((t) => LAYOUT[t.name]);
  const bottom = Math.max(0, ...placed.map((t) => LAYOUT[t.name]!.y + tableHeight(t)));
  let extra = 0;
  const tables: TableBox[] = model.tables.map((t) => {
    // tables the hand-made layout does not know (the schema is read live from the repo) go in a row underneath
    const pos = LAYOUT[t.name] ?? {
      x: (extra++ % 6) * 342,
      y: bottom + 80 + Math.floor((extra - 1) / 6) * 300,
    };
    return { ...t, x: pos.x, y: pos.y, w: TABLE_WIDTH, h: tableHeight(t) };
  });
  const byName = new Map(tables.map((t) => [t.name, t]));

  const pairKey = (r: ErdRel) => [r.a, r.b].sort().join();
  const pairCount = new Map<string, number>();
  for (const r of model.rels) pairCount.set(pairKey(r), (pairCount.get(pairKey(r)) ?? 0) + 1);
  const pairSeen = new Map<string, number>();

  const links = model.rels.map((rel) => {
    const key = pairKey(rel);
    const index = pairSeen.get(key) ?? 0;
    pairSeen.set(key, index + 1);
    const spread = (((pairCount.get(key) ?? 1) - 1) / 2) * 22;
    const offset = index * 22 - spread;
    return linkShape(byName.get(rel.a)!, byName.get(rel.b)!, rel, offset, spread);
  });

  const x = Math.min(...tables.map((t) => t.x));
  const y = Math.min(...tables.map((t) => t.y));
  const w = Math.max(...tables.map((t) => t.x + t.w), ...links.map((l) => l.right ?? x)) - x;
  const h = Math.max(...tables.map((t) => t.y + t.h)) - y;
  return { tables, links, bounds: { x, y, w, h } };
}
