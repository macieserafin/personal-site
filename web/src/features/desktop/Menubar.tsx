'use client';

import { StatusDot } from '@/features/live-data/StatusDot';
import { useSpotlightActions } from '@/features/spotlight/SpotlightProvider';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { PROFILE } from '@/content/profile';
import { PROJECTS_BY_ID } from '@/content/projects';
import { SECTION_LABELS, sectionHref } from '@/content/sections';
import { LANGUAGE_PANEL, SIGN_IN_PANEL } from '@/features/desktop/panels';
import { Clock } from './Clock';
import { MENU } from './menu';
import { LanguagePanel, SignInPanel } from './MenubarPanels';
import { MobileNav } from './MobileNav';
import styles from './Menubar.module.css';

/** macOS-style top bar: section links, live status, terminal and Spotlight shortcuts, clock. */
export function Menubar() {
  const { toggle: toggleTerminal } = useTerminalActions();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();
  return (
    <>
      <header className={styles.menubar} data-testid="menubar">
        <nav className={styles.left} aria-label="Sections">
          <b className={styles.desktopName}>{PROFILE.name}</b>
          <a className={styles.home} href={sectionHref('top')}>
            {PROFILE.name}
          </a>
          {MENU.map((id) => (
            <a key={id} href={sectionHref(id)}>
              {SECTION_LABELS[id]}
            </a>
          ))}
        </nav>
        <div className={styles.right}>
          <a
            className={`${styles.status} ext`}
            href={PROJECTS_BY_ID.hourforge.href}
            target="_blank"
            rel="noopener"
          >
            <StatusDot />
            <span className={styles.statusLabel}>hourforge.pl</span>
          </a>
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
          <button
            type="button"
            className={`${styles.key} ${styles.optional}`}
            popoverTarget={LANGUAGE_PANEL}
            aria-label="Language: English"
          >
            EN
          </button>
          <LanguagePanel />
          <Clock />
          <button type="button" className={styles.signin} popoverTarget={SIGN_IN_PANEL}>
            Sign in
          </button>
          <SignInPanel />
        </div>
      </header>
      <MobileNav />
    </>
  );
}
