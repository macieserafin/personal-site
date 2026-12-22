'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { LiveText } from '@/features/live-data/LiveText';
import { OpenButton } from '@/features/windows/OpenButton';
import { YEAR_LOG, type YearItem } from '@/content/history';
import styles from './History.module.css';
import { KIND_COLOR } from './kindColor';

const byYear = YEAR_LOG.reduce<[string, YearItem[]][]>((groups, item) => {
  const last = groups.at(-1);
  if (last && last[0] === item.year) last[1].push(item);
  else groups.push([item.year, [item]]);
  return groups;
}, []);

/** Phone history: years stick while their entries scroll by, and a line fills as you read. */
export function YearLog() {
  const ref = useRef<HTMLDivElement>(null);
  const [fill, setFill] = useState(0);
  const [active, setActive] = useState<Set<string>>(new Set());

  useEffect(() => {
    const log = ref.current;
    if (!log) return;
    const update = () => {
      if (getComputedStyle(log).display === 'none') return;
      const r = log.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      setFill(progress * r.height);
      const current = new Set<string>();
      log.querySelectorAll<HTMLElement>('[data-year]').forEach((group) => {
        const b = group.getBoundingClientRect();
        if (b.top < innerHeight * 0.6 && b.bottom > innerHeight * 0.2) current.add(group.dataset.year ?? '');
      });
      setActive(current);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  return (
    <div className={styles.yearLog} ref={ref}>
      <div className={styles.fill} style={{ height: fill }} data-testid="ylog-fill" />
      {byYear.map(([year, items]) => (
        <div
          key={year}
          className={`${styles.yearGroup} ${active.has(year) ? styles.active : ''}`}
          data-year={year}
        >
          <div className={styles.year}>{year}</div>
          <div>
            {items.map((item) => (
              <div
                key={item.title}
                className={styles.yearItem}
                style={{ '--c': KIND_COLOR[item.kind] } as CSSProperties}
              >
                <div className={styles.kind}>{item.label}</div>
                <h3>{item.title}</h3>
                <p>
                  <LiveText text={item.text} />
                </p>
                {item.open && (
                  <OpenButton window={item.open} className={styles.yearLink}>
                    certificate →
                  </OpenButton>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
