import type { CSSProperties } from 'react';
import { OpenButton } from '@/features/windows/OpenButton';
import { PROJECTS_BY_ID } from '@/content/projects';
import { groupOf } from './groups';
import { SERVICE_CALL_STEPS } from './serviceCall';
import type { Pin } from './useErdHighlight';
import styles from './ErdWindow.module.css';

/** Project description, the steps of a service call that light up their tables, and the project links. */
export function ErdSidebar({
  description,
  pin,
  onHover,
  onPin,
}: {
  description: string;
  pin: Pin;
  onHover: (tables: string[] | null) => void;
  onPin: (pin: Pin) => void;
}) {
  return (
    <aside className={styles.side}>
      <div className={styles.heading}>project</div>
      <p>{description}</p>
      <div className={styles.heading}>
        how a service call moves <small>hover ↓</small>
      </div>
      <ol className={styles.steps}>
        {SERVICE_CALL_STEPS.map(({ label, tables }, index) => {
          const pressed = pin?.kind === 'step' && pin.index === index;
          return (
            <li key={label}>
              <button
                type="button"
                aria-pressed={pressed}
                style={{ '--gc': groupOf(tables[0]!).color } as CSSProperties}
                onPointerEnter={() => onHover(tables)}
                onPointerLeave={() => onHover(null)}
                onClick={() => onPin(pressed ? null : { kind: 'step', index })}
              >
                {label}
              </button>
            </li>
          );
        })}
      </ol>
      <div className={styles.links}>
        <a className="btn" href={PROJECTS_BY_ID.serwio.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
        <OpenButton window="serwio">Details →</OpenButton>
      </div>
    </aside>
  );
}
