import type { CSSProperties } from 'react';
import { OpenButton } from '@/features/windows/OpenButton';
import { PROJECTS_BY_ID } from '@/content/projects';
import { groupOf } from '@/lib/erd/groups';
import { MY_PART, tablesOf } from './myPart';
import type { Pin } from './useErdHighlight';
import styles from './ErdWindow.module.css';

/** Project description, the "my part" list that lights up its tables, and the project links. */
export function ErdSidebar({
  description,
  allTables,
  pin,
  onHover,
  onPin,
}: {
  description: string;
  allTables: string[];
  pin: Pin;
  onHover: (tables: string[] | null) => void;
  onPin: (pin: Pin) => void;
}) {
  return (
    <aside className={styles.side}>
      <div className={styles.heading}>project</div>
      <p>{description}</p>
      <div className={styles.heading}>
        my part <small>hover ↓</small>
      </div>
      <ul className={styles.part}>
        {MY_PART.map((item, index) => {
          if (!item.tables) {
            return (
              <li key={item.label} className={styles.noTables}>
                {item.label}
              </li>
            );
          }
          const tables = tablesOf(item, allTables);
          const pressed = pin?.kind === 'part' && pin.index === index;
          const color = item.tables === '*' ? undefined : groupOf(tables[0]!).color;
          return (
            <li key={item.label}>
              <button
                type="button"
                aria-pressed={pressed}
                style={color ? ({ '--gc': color } as CSSProperties) : undefined}
                onPointerEnter={() => onHover(tables)}
                onPointerLeave={() => onHover(null)}
                onClick={() => onPin(pressed ? null : { kind: 'part', index })}
              >
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={styles.links}>
        <a className="btn" href={PROJECTS_BY_ID.serwio.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
        <OpenButton window="serwio">Details →</OpenButton>
      </div>
    </aside>
  );
}
