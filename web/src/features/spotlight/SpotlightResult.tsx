'use client';

import type { SpotlightItem } from './useSpotlightItems';
import styles from './Spotlight.module.css';

/** The title with the typed letters picked out. */
function Title({ text, at }: { text: string; at: number[] }) {
  if (!at.length) return <>{text}</>;
  const hit = new Set(at);
  return <>{[...text].map((letter, i) => (hit.has(i) ? <mark key={i}>{letter}</mark> : letter))}</>;
}

type Props = {
  item: SpotlightItem;
  /** where in the title the typed letters are */
  at: number[];
  selected: boolean;
  /** what an item that asks something has answered, or that it is still waiting */
  answer: string | undefined;
  onPointerMove: () => void;
  onPick: () => void;
  onShowActions: () => void;
};

/** One row of the results. */
export function SpotlightResult({ item, at, selected, answer, onPointerMove, onPick, onShowActions }: Props) {
  // most items ask nothing: their detail is there from the start
  const waiting = !!item.ask && answer === item.ask.waiting;
  return (
    <div
      className={styles.item}
      role="option"
      aria-selected={selected}
      onPointerMove={onPointerMove}
      onClick={onPick}
    >
      <span>
        <Title text={item.title} at={at} />
        {item.featured && <span aria-label="featured"> ★</span>}
      </span>
      <span className={styles.meta}>
        {(answer ?? item.detail) && (
          <small className={styles.detail} data-waiting={waiting || undefined}>
            {answer ?? item.detail}
          </small>
        )}
        <small>{item.kind}</small>
        {item.actions && (
          // the keyboard way in is →; this is the same for the pointer
          <span
            className={styles.more}
            aria-hidden="true"
            data-testid="spotlight-actions"
            onClick={(e) => {
              e.stopPropagation();
              onShowActions();
            }}
          >
            →
          </span>
        )}
      </span>
    </div>
  );
}
