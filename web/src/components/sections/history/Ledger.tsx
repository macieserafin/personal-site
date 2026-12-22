'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useOs } from '@/components/os/OsProvider';
import { useToday } from '@/components/os/useToday';
import { LiveText } from '@/components/ui/LiveText';
import { AFTER_NOW, FIRST_YEAR, LEDGER, type LedgerRow } from '@/content/history';
import { yearFraction } from '@/lib/calendar';
import styles from './History.module.css';
import { KIND_COLOR } from './kindColor';

type Timeline = {
  now: number;
  /** horizontal position of a year on the track, as a percentage */
  at: (year: number) => string;
  /** one tick per year, labels every other year */
  ticks: number[];
  scale: number[];
};

/** The track runs from FIRST_YEAR to a little after today, so "now" moves with the calendar. */
function timeline(today: Date): Timeline {
  const now = yearFraction(today);
  const last = now + AFTER_NOW;
  const ticks = Array.from({ length: Math.floor(now) - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
  return {
    now,
    at: (year) => `${(((year - FIRST_YEAR) / (last - FIRST_YEAR)) * 100).toFixed(2)}%`,
    ticks,
    // a label too close to "now" would collide with it
    scale: ticks.filter((y) => (y - FIRST_YEAR) % 2 === 0 && now - y > 0.6),
  };
}

/** Desktop history: one row per role, each with a mini timeline; rows expand for details. */
export function Ledger() {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const today = useToday();
  const t = timeline(today);
  const { at } = t;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggle = (i: number) =>
    setOpen((was) => {
      const next = new Set(was);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className={`${styles.ledger} ${shown ? styles.shown : ''}`} ref={ref}>
      {LEDGER.map((row, i) => (
        <Row key={row.title} row={row} index={i} timeline={t} open={open.has(i)} onToggle={() => toggle(i)} />
      ))}
      <div className={styles.scale}>
        <div className={styles.scaleLabels}>
          {t.scale.map((y) => (
            <span key={y} style={{ left: at(y) }}>
              {y}
            </span>
          ))}
          <b style={{ left: at(t.now) }}>now</b>
        </div>
      </div>
    </div>
  );
}

function Row({
  row,
  index,
  timeline: { at, ticks, now },
  open,
  onToggle,
}: {
  row: LedgerRow;
  index: number;
  timeline: Timeline;
  open: boolean;
  onToggle: () => void;
}) {
  const { openWindow } = useOs();
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle();
    }
  };
  return (
    <div
      className={`${styles.row} ${row.child ? styles.child : ''} ${open ? styles.open : ''}`}
      style={{ '--c': KIND_COLOR[row.kind] } as CSSProperties}
      data-testid="ledger-row"
    >
      <div
        className={styles.head}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={onToggle}
        onKeyDown={onKey}
      >
        <div className={styles.name}>
          <b>{row.title}</b>
          <span className={styles.swap}>
            <span className={styles.where}>{row.where}</span>
            <span className={styles.summary}>{row.summary}</span>
          </span>
        </div>
        <div className={styles.years}>
          {row.years}
          {row.ongoing && <em>now</em>}
        </div>
        <div className={styles.track}>
          {ticks.map((y) => (
            <span key={y} className={styles.tick} style={{ left: at(y) }} />
          ))}
          <span className={styles.nowLine} style={{ left: at(now) }} />
          {row.span && (
            <span
              className={`${styles.bar} ${row.span.to ? '' : styles.live}`}
              style={{
                left: at(row.span.from),
                width: `calc(${at(row.span.to ?? now)} - ${at(row.span.from)})`,
                transitionDelay: `${0.1 + index * 0.12}s`,
              }}
            />
          )}
          {row.milestones?.map((m) => (
            <span
              key={m}
              className={styles.milestone}
              style={{ left: at(m), transitionDelay: `${0.9 + index * 0.08}s` }}
            />
          ))}
        </div>
        <div className={styles.chevron}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </div>
      <div className={styles.body}>
        <div>
          <div className={styles.inner}>
            <p>
              <LiveText text={row.text} />
            </p>
            <div className={styles.extra}>
              {row.tags && (
                <div className="chips">
                  {row.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              )}
              {row.link &&
                (row.link.target.startsWith('#') ? (
                  <a href={row.link.target}>{row.link.label}</a>
                ) : (
                  <button
                    type="button"
                    className={styles.link}
                    onClick={(e) => openWindow(row.link!.target, e.currentTarget)}
                  >
                    {row.link.label}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
