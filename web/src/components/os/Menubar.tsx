'use client';

import { useEffect, useRef, useState } from 'react';
import { StatusDot } from '@/components/ui/StatusDot';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import { useSpotlightActions } from '@/features/spotlight/SpotlightProvider';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { windowMeta } from '@/features/windows/metadata';
import { useWindowActions, useWindows } from '@/features/windows/WindowsProvider';
import { PROJECTS_BY_ID } from '@/content/projects';
import { SECTION_LABELS, sectionHref, type SectionId } from '@/content/sections';
import { monthWeeks } from '@/lib/calendar';
import styles from './Menubar.module.css';

const MENU: SectionId[] = ['work', 'game', 'stack', 'about', 'club', 'history', 'contact'];
/** the phone's More panel: everything the bar below it does not already show */
const MORE_MENU: SectionId[] = [
  'top',
  'work',
  'serwio',
  'sll',
  ...MENU.filter((id) => id !== 'work' && id !== 'contact'),
];
const MORE_LABELS: Partial<Record<SectionId, string>> = { work: 'HourForge' };

/** macOS-style top bar: section links, live status, terminal and Spotlight shortcuts, clock. */
export function Menubar() {
  const { toggle: toggleTerminal } = useTerminalActions();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();
  return (
    <>
      <header className={styles.menubar} data-testid="menubar">
        <nav className={styles.left} aria-label="Sections">
          <b className={styles.desktopName}>Maciej Serafin</b>
          <a className={styles.home} href={sectionHref('top')}>
            Maciej Serafin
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

function MobileNav() {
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

/** Id of the language panel; Spotlight opens it too. */
export const LANGUAGE_PANEL = 'menubar-language';

/** The language picker: English is the only language for now. */
function LanguagePanel() {
  return (
    <div className={`${styles.panel} ${styles.languagePanel}`} id={LANGUAGE_PANEL} popover="auto">
      <span className={styles.panelLabel}>Language</span>
      <button
        type="button"
        aria-pressed="true"
        onClick={(e) => e.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()}
      >
        English <span aria-hidden="true">✓</span>
      </button>
    </div>
  );
}

/** Id of the Sign in panel; Spotlight opens it too. */
export const SIGN_IN_PANEL = 'menubar-signin';

/** What Sign in opens for now: the panel is still being built. */
function SignInPanel() {
  return (
    <div className={`${styles.panel} ${styles.signinPanel}`} id={SIGN_IN_PANEL} popover="auto">
      <div className={styles.building} aria-hidden="true" />
      <b>Coming soon</b>
      <p>
        I&apos;m still building the sign-in panel. Until it&apos;s ready, everything on this site is open
        without an account.
      </p>
      <span className={styles.soon}>
        <i />
        under construction
      </span>
    </div>
  );
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** The clock; clicking it opens a month calendar, as on a Mac. */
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
    <>
      <button
        type="button"
        className={`${styles.status} ${styles.clock}`}
        id="clock"
        popoverTarget="menubar-calendar"
        aria-label={`${now}, open calendar`}
      >
        {now}
      </button>
      <Calendar />
    </>
  );
}

function Calendar() {
  const panel = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState<Date | null>(null);
  // months away from the current one; resets each time the calendar opens
  const [shift, setShift] = useState(0);

  const onToggle = (e: React.ToggleEvent<HTMLDivElement>) => {
    if (e.newState !== 'open') return;
    setToday(new Date());
    setShift(0);
  };

  const shown = today ? new Date(today.getFullYear(), today.getMonth() + shift, 1) : null;
  const isToday = (day: number | null) => !!day && !!today && shift === 0 && day === today.getDate();

  return (
    <div
      className={`${styles.panel} ${styles.calendar}`}
      id="menubar-calendar"
      popover="auto"
      ref={panel}
      onToggle={onToggle}
    >
      {shown && (
        <>
          <div className={styles.calHead}>
            <b>{shown.toLocaleString('en-GB', { month: 'long', year: 'numeric' })}</b>
            <span>
              <button type="button" aria-label="Previous month" onClick={() => setShift(shift - 1)}>
                ‹
              </button>
              <button
                type="button"
                aria-label="This month"
                onClick={() => setShift(0)}
                disabled={shift === 0}
              >
                •
              </button>
              <button type="button" aria-label="Next month" onClick={() => setShift(shift + 1)}>
                ›
              </button>
            </span>
          </div>
          <table className={styles.calGrid}>
            <thead>
              <tr>
                {WEEKDAYS.map((day) => (
                  <th key={day} scope="col">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthWeeks(shown.getFullYear(), shown.getMonth()).map((week, i) => (
                <tr key={i}>
                  {week.map((day, j) => (
                    <td key={j} data-today={isToday(day) || undefined} data-weekend={j > 4 || undefined}>
                      {day ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
