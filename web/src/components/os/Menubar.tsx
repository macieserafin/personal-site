'use client';

import { useEffect, useRef, useState } from 'react';
import { StatusDot } from '@/components/ui/StatusDot';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import { resolveWindow } from '@/content/pages';
import { useOs } from './OsProvider';
import styles from './Menubar.module.css';

const SECTIONS = [
  ['Work', '#work'],
  ['Game', '#game'],
  ['Stack', '#stack'],
  ['About', '#about'],
  ['Club', '#club'],
  ['History', '#history'],
  ['Contact', '#contact'],
] as const;

/** macOS-style top bar: section links, live status, terminal and Spotlight shortcuts, clock. */
export function Menubar() {
  const { toggleTerminal, setSpotlightOpen } = useOs();
  return (
    <>
      <header className={styles.menubar} data-testid="menubar">
        <nav className={styles.left} aria-label="Sections">
          <b className={styles.desktopName}>Maciej Serafin</b>
          <a className={styles.home} href="#top">
            Maciej Serafin
          </a>
          {SECTIONS.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className={styles.right}>
          <span className={styles.status}>
            <StatusDot />
            <span className={styles.statusLabel}>hourforge.pl</span>
          </span>
          <button type="button" className={styles.key} onClick={() => toggleTerminal()}>
            &gt;_ terminal
          </button>
          <button
            type="button"
            className={`${styles.key} ${styles.optional}`}
            onClick={() => setSpotlightOpen(true)}
          >
            ⌘K
          </button>
          <span className={`${styles.key} ${styles.optional}`}>EN</span>
          <Clock />
          <a className={styles.signin} href="#">
            Sign in
          </a>
        </div>
      </header>
      <MobileNav />
    </>
  );
}

function MobileNav() {
  const { setSpotlightOpen, toggleTerminal, windows, restoreWindow } = useOs();
  const menu = useRef<HTMLDivElement>(null);
  const compact = useCompactLayout();
  useEffect(() => {
    if (!compact) menu.current?.hidePopover?.();
  }, [compact]);
  return (
    <nav className={styles.mobileNav} aria-label="Portfolio">
      <a href="#projects">
        <svg viewBox="0 0 24 24">
          <path d="M3 7h7l2 2h9v10H3z M3 7V5h7l2 2h8" />
        </svg>
        Projects
      </a>
      <button type="button" onClick={() => setSpotlightOpen(true)}>
        <svg viewBox="0 0 24 24">
          <circle cx="10" cy="10" r="6.5" />
          <path d="m15 15 5 5" />
        </svg>
        Search
      </button>
      <a href="#contact">
        <svg viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="m4 7 8 6 8-6" />
        </svg>
        Contact
      </a>
      <button type="button" popoverTarget="mobile-sections">
        <svg viewBox="0 0 24 24">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        More
      </button>
      <div
        className={styles.morePanel}
        id="mobile-sections"
        popover="auto"
        ref={menu}
        onClick={() => menu.current?.hidePopover()}
      >
        <a href="#top">Home</a>
        <a href="#work">HourForge</a>
        <a href="#serwio">Serwio</a>
        <a href="#sll">SLLAPP</a>
        {SECTIONS.filter(([, href]) => href !== '#work' && href !== '#contact').map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
        <button type="button" onClick={() => toggleTerminal(true)}>
          Terminal
        </button>
        {windows
          .filter((w) => w.minimised && !w.closing)
          .map((w) => (
            <button type="button" key={w.id} onClick={() => restoreWindow(w.id)}>
              Restore {resolveWindow(w.key, w.item)?.title ?? w.key}
            </button>
          ))}
      </div>
    </nav>
  );
}

function Clock() {
  const [now, setNow] = useState('');
  useEffect(() => {
    const tick = () =>
      setNow(new Date().toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }));
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className={`${styles.status} ${styles.clock}`} id="clock">
      {now}
    </span>
  );
}
