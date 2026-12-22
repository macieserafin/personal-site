import type { CSSProperties, RefObject } from 'react';
import type { Diagram, TableBox } from '@/lib/erd/geometry';
import { GROUPS, groupOf, HEADER_HEIGHT, ROW_HEIGHT } from '@/lib/erd/groups';
import type { useErdGestures } from './useErdGestures';
import type { LinkDraw } from './useErdIntro';
import type { View } from './useErdViewport';
import styles from './ErdWindow.module.css';

/** which intro step brings each table in */
const groupIndex = new Map(GROUPS.flatMap((g, i) => g.tables.map((t) => [t, i])));

/** The schema itself: relation links, tables and link labels, drawn at the current pan and zoom. */
export function ErdDiagram({
  svgRef,
  diagram,
  view,
  handlers,
  dragging,
  showLabels,
  litTables,
  litLinks,
  selected,
  introGroups,
  linkDraw,
}: {
  svgRef: RefObject<SVGSVGElement | null>;
  diagram: Diagram;
  view: View;
  handlers: ReturnType<typeof useErdGestures>['handlers'];
  dragging: boolean;
  showLabels: boolean;
  /** null: nothing is highlighted */
  litTables: Set<string> | null;
  litLinks: Set<number> | null;
  selected: string | null;
  introGroups: number;
  linkDraw: LinkDraw;
}) {
  const tableState = (name: string) => (litTables ? (litTables.has(name) ? 'lit' : 'dim') : undefined);
  const linkState = (i: number) => (litLinks ? (litLinks.has(i) ? 'lit' : 'dim') : undefined);

  return (
    <svg
      ref={svgRef}
      className={styles.svg}
      data-testid="erd-svg"
      data-dragging={dragging}
      data-labels={showLabels}
      data-intro={introGroups < GROUPS.length || linkDraw !== 'done' ? 'running' : 'done'}
      role="img"
      aria-label="Serwio database schema"
      {...handlers}
    >
      <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
        <g>
          {diagram.links.map((link, i) => (
            <path
              key={i}
              className={styles.link}
              d={link.d}
              pathLength={1}
              data-link={`${link.rel.a}-${link.rel.b}`}
              data-state={linkState(i)}
              data-draw={linkDraw}
            />
          ))}
        </g>
        <g>
          {diagram.tables.map((t) => (
            <ErdTable
              key={t.name}
              table={t}
              state={tableState(t.name)}
              selected={t.name === selected}
              shown={introGroups > (groupIndex.get(t.name) ?? 0)}
            />
          ))}
        </g>
        <g>
          {diagram.links.map((link, i) => (
            <text
              key={i}
              className={styles.linkLabel}
              x={link.label.x}
              y={link.label.y}
              textAnchor="middle"
              data-state={linkState(i)}
            >
              {link.rel.label}
            </text>
          ))}
        </g>
      </g>
    </svg>
  );
}

function ErdTable({
  table,
  state,
  selected,
  shown,
}: {
  table: TableBox;
  state: 'lit' | 'dim' | undefined;
  selected: boolean;
  shown: boolean;
}) {
  const { x, y, w, h } = table;
  const group = groupOf(table.name);
  return (
    <g
      className={styles.table}
      data-table={table.name}
      data-state={state}
      data-selected={selected || undefined}
      data-shown={shown}
      style={{ '--gc': group.color } as CSSProperties}
    >
      <rect className={styles.tableBg} x={x} y={y} width={w} height={h} rx={8} />
      <rect className={styles.tableStripe} x={x + 10} y={y} width={w - 20} height={2} rx={1} />
      <text className={styles.tableName} x={x + 12} y={y + 18}>
        {table.name.toLowerCase()}
      </text>
      <path className={styles.tableRule} d={`M${x} ${y + HEADER_HEIGHT}h${w}`} />
      {table.cols.map((c, i) => {
        const rowY = y + HEADER_HEIGHT + ROW_HEIGHT * i + 14;
        return (
          <g key={c.name}>
            {c.keys.length > 0 && (
              <text className={styles.colKeys} x={x + 12} y={rowY - 1}>
                {c.keys.join(' ')}
              </text>
            )}
            <text x={x + 52} y={rowY}>
              {c.name}
            </text>
            <text className={styles.colType} x={x + w - 12} y={rowY} textAnchor="end">
              {c.type}
            </text>
          </g>
        );
      })}
    </g>
  );
}
