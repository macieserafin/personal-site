'use client';

import { useEffect, useRef, useState } from 'react';
import { CONTACT } from '@/content/profile';
import { MONTHS } from '@/lib/activity';
import { day, days, end, endDate, plural, startDate, stats } from './data';
import { createTerrain, type Terrain } from './terrain';
import type { Cell } from './terrainGeometry';
import styles from './Activity.module.css';

const SUMMARY = `${plural(stats.total)} · ${stats.activeDays} active days · best ${stats.best.count} on ${day(
  new Date(`${stats.best.date}T00:00:00Z`),
)}`;

/** The activity window: the last months of GitHub activity as a terrain, read at build time. */
export function ActivityPanel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const terrainRef = useRef<Terrain | null>(null);
  const [active, setActive] = useState<Cell | null>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const terrain = createTerrain(canvas, days, end, { onHover: setActive, onFlat: setFlat });
    terrainRef.current = terrain;
    return () => terrain.destroy();
  }, []);

  const show = (next: boolean) => {
    setFlat(next);
    terrainRef.current?.setFlat(next);
  };

  return (
    <div className={styles.panel} data-testid="activity">
      <div className={styles.head}>
        <span>
          <b>last {MONTHS} months</b> {day(startDate)} - {day(endDate)}
        </span>
        <span className={styles.switch}>
          {(['Flat', 'Terrain'] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={flat === (name === 'Flat')}
              onClick={() => show(name === 'Flat')}
            >
              {name}
            </button>
          ))}
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        role="img"
        tabIndex={0}
        aria-label={`${SUMMARY} in the last ${MONTHS} months. Use the arrow keys to read each day.`}
      />
      <div className={styles.status}>
        <span aria-live="polite">{active ? `${plural(active.count)} · ${day(active.date)}` : SUMMARY}</span>
        <a href={CONTACT.github} target="_blank" rel="noopener">
          GitHub ↗
        </a>
      </div>
    </div>
  );
}
