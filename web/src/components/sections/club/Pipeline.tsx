'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { SLLAPP_PIPELINE } from '@/content/club';
import styles from './Club.module.css';

type Wire = { x1: number; x2: number; y1: number; y2: number };

/** The technical flow, with connections when all stages fit in one row. */
export function Pipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [wires, setWires] = useState<Wire[]>([]);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const measure = () => {
      const nodes = [...row.querySelectorAll<HTMLElement>('[data-node]')].map((n) => {
        return { l: n.offsetLeft, r: n.offsetLeft + n.offsetWidth, y: n.offsetTop + n.offsetHeight / 2 };
      });
      setWires(nodes.slice(1).map((b, i) => ({ x1: nodes[i]!.r, y1: nodes[i]!.y, x2: b.l, y2: b.y })));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.pipeline} ref={ref}>
      <svg className={styles.wire} data-testid="wire" aria-hidden="true">
        {wires.map((w, i) => (
          <g key={i}>
            <path
              id={`${id}-wire-${i}`}
              d={`M${w.x1},${w.y1} L${w.x2},${w.y2}`}
              stroke="rgba(255,255,255,.18)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              fill="none"
            />
            <circle r="3" className={styles.packet}>
              <animateMotion dur="1.4s" begin={`${i * 0.35}s`} repeatCount="indefinite">
                <mpath href={`#${id}-wire-${i}`} />
              </animateMotion>
            </circle>
          </g>
        ))}
      </svg>
      {SLLAPP_PIPELINE.map((node) => (
        <div key={node.title} className={`${styles.node} ${node.mine ? styles.nodeMine : ''}`} data-node>
          <div className={styles.layer}>{node.layer}</div>
          <b>{node.title}</b>
          <p>{node.text}</p>
        </div>
      ))}
    </div>
  );
}
