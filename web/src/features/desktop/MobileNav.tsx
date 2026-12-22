'use client';

import { useEffect, useRef } from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import { useSpotlightActions } from '@/features/spotlight/SpotlightProvider';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { windowMeta } from '@/features/windows/metadata';
import { useWindowActions, useWindows } from '@/features/windows/WindowsProvider';
import { SECTION_LABELS, sectionHref, type SectionId } from '@/content/sections';
import { MENU } from './menu';
import styles from './Menubar.module.css';

/** the phone's More panel: everything the bar below it does not already show */
const MORE_MENU: SectionId[] = [
  'top',
  'work',
  'serwio',
  'sll',
  ...MENU.filter((id) => id !== 'work' && id !== 'contact'),
];
const MORE_LABELS: Partial<Record<SectionId, string>> = { work: 'HourForge' };

/** The phone's bar at the bottom of the screen, with its More panel. */
export function MobileNav() {
  const { toggle: toggleTerminal } = useTerminalActions();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();
  const windows = useWindows();
  const { restore } = useWindowActions();
  const menu = useRef<HTMLDivElement>(null);
  const compact = useCompactLayout();
  useEffect(() => {
    if (!compact) menu.current?.hidePopover?.();
  }, [compact]);
  return (
    <nav className={styles.mobileNav} aria-label="Portfolio">
      <a href={sectionHref('projects')}>
        <svg viewBox="0 0 24 24">
          <path d="M3 7h7l2 2h9v10H3z M3 7V5h7l2 2h8" />
        </svg>
        {SECTION_LABELS.projects}
      </a>
      <button type="button" onClick={() => setSpotlightOpen(true)}>
        <svg viewBox="0 0 24 24">
          <circle cx="10" cy="10" r="6.5" />
          <path d="m15 15 5 5" />
        </svg>
        Search
      </button>
      <a href={sectionHref('contact')}>
        <svg viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="m4 7 8 6 8-6" />
        </svg>
        {SECTION_LABELS.contact}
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
        {MORE_MENU.map((id) => (
          <a key={id} href={sectionHref(id)}>
            {MORE_LABELS[id] ?? SECTION_LABELS[id]}
          </a>
        ))}
        <button type="button" onClick={() => toggleTerminal(true)}>
          Terminal
        </button>
        {windows
          .filter((w) => w.minimised && !w.closing)
          .map((w) => (
            <button type="button" key={w.id} onClick={() => restore(w.id)}>
              Restore {windowMeta(w.key, w.item)?.title ?? w.key}
            </button>
          ))}
      </div>
    </nav>
  );
}
