'use client';

import { useEffect, useRef, useState } from 'react';
import { PROJECTS_BY_ID } from '@/content/projects';
import { isCompact } from '@/hooks/useCompactLayout';
import styles from './HourForge.module.css';

const hourforge = PROJECTS_BY_ID.hourforge;

/** Screens of HourForge with demo data, shown in turn; the address bar follows them. */
const SCREENS = [
  { src: hourforge.cover, path: '', alt: 'HourForge sign-in screen' },
  { src: '/shots/hf-work.webp', path: '/app/work', alt: "My work: today's time entries" },
  { src: '/shots/hf-reports.webp', path: '/app/reports', alt: 'Report: time by day and by project' },
  { src: '/shots/hf-team.webp', path: '/app/teams', alt: 'A team with its members and roles' },
  { src: '/shots/hf-projects.webp', path: '/app/projects', alt: 'Projects of a team' },
];
const EVERY_MS = 3200;

/**
 * Browser window cycling through HourForge screens while it is on screen (still for reduced motion); on desktop it
 * straightens up as it scrolls into the middle.
 */
export function BrowserFrame() {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [inView, setInView] = useState(false);
  const [overDots, setOverDots] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || overDots || keyboardFocus || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    const timer = setTimeout(() => setShown((i) => (i + 1) % SCREENS.length), EVERY_MS);
    return () => clearTimeout(timer);
  }, [inView, overDots, keyboardFocus, shown]);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const tilt = () => {
      if (isCompact()) return;
      const r = frame.getBoundingClientRect();
      const p = Math.min(
        1,
        Math.max(0, 1 - (r.top + r.height / 2 - innerHeight * 0.5) / (innerHeight * 0.6)),
      );
      frame.style.setProperty('--rx', `${(14 * (1 - p)).toFixed(2)}deg`);
      frame.style.setProperty('--ry', `${(-10 * (1 - p)).toFixed(2)}deg`);
      frame.style.setProperty('--sc', (0.94 + 0.06 * p).toFixed(3));
    };
    tilt();
    addEventListener('scroll', tilt, { passive: true });
    return () => removeEventListener('scroll', tilt);
  }, []);

  return (
    <div className={styles.browser} ref={ref} data-testid="hf-browser">
      <div className={styles.bar}>
        <div className={styles.lights}>
          <i />
          <i />
          <i />
        </div>
        <a className={`${styles.url} ext`} href={hourforge.href} target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span>
            hourforge.pl<span className={styles.path}>{SCREENS[shown]!.path}</span>
          </span>
        </a>
        <div
          className={styles.dots}
          role="group"
          aria-label="HourForge screenshots"
          onPointerEnter={(e) => {
            if (e.pointerType !== 'touch') setOverDots(true);
          }}
          onPointerLeave={() => setOverDots(false)}
          onFocus={(e) => setKeyboardFocus(e.target.matches(':focus-visible'))}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setKeyboardFocus(false);
          }}
        >
          {SCREENS.map((screen, i) => (
            <button
              key={screen.src}
              type="button"
              aria-label={`Show ${screen.alt}`}
              aria-pressed={i === shown}
              title={screen.alt}
              onClick={() => setShown(i)}
            />
          ))}
        </div>
      </div>
      <div className={styles.view}>
        {SCREENS.map((screen, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized
          <img
            key={screen.src}
            className={styles.shot}
            data-shown={i === shown || undefined}
            src={screen.src}
            alt={i === shown ? screen.alt : ''}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
      </div>
    </div>
  );
}
