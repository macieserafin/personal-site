import type { CSSProperties } from 'react';
import type { TableBox } from '@/lib/erd/geometry';
import { groupOf } from '@/lib/erd/groups';
import type { ErdRel } from '@/lib/erd/parse';
import styles from './ErdWindow.module.css';

/** The panel over the canvas with the selected table's columns and relations; empty without a selection. */
export function ErdInspector({
  table,
  rels,
  onSelect,
}: {
  table: TableBox | undefined;
  rels: ErdRel[];
  onSelect: (name: string | null) => void;
}) {
  return (
    <aside className={styles.inspector} data-testid="erd-inspector" aria-live="polite">
      <div>{table && <TableDetails table={table} rels={rels} onSelect={onSelect} />}</div>
    </aside>
  );
}

function TableDetails({
  table,
  rels,
  onSelect,
}: {
  table: TableBox;
  rels: ErdRel[];
  onSelect: (name: string | null) => void;
}) {
  const group = groupOf(table.name);
  const relations = rels.filter((r) => r.a === table.name || r.b === table.name);
  return (
    <>
      <button type="button" className={styles.close} aria-label="close" onClick={() => onSelect(null)}>
        ×
      </button>
      <div className={styles.inspectorName}>{table.name.toLowerCase()}</div>
      <div className={styles.inspectorGroup} style={{ '--gc': group.color } as CSSProperties}>
        <i />
        {group.label}
      </div>
      <div className={styles.heading}>columns · {table.cols.length}</div>
      {table.cols.map((c) => (
        <div key={c.name} className={styles.col} data-col>
          <em>{c.keys.join(' ')}</em>
          <span>{c.name}</span>
          <span>{c.type}</span>
        </div>
      ))}
      <div className={styles.heading}>relations · {relations.length}</div>
      {relations.map((r, i) => {
        const other = r.a === table.name ? r.b : r.a;
        return (
          <button key={i} type="button" className={styles.relation} onClick={() => onSelect(other)}>
            <span>{r.label}</span>
            <b>→ {other.toLowerCase()}</b>
          </button>
        );
      })}
    </>
  );
}
