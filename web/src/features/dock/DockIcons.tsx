'use client';

import { useLiveData } from '@/features/live-data/LiveDataProvider';
import { sectionHref } from '@/content/sections';
import { useTerminal, useTerminalActions } from '@/features/terminal/TerminalProvider';
import { frontWindow } from '@/features/windows/state';
import { windowMeta } from '@/features/windows/metadata';
import { useMinimisedSections, useWindowActions, useWindows } from '@/features/windows/WindowsProvider';
import type { DockMenuItem } from './DockMenu';
import { ITEMS, THUMBNAILS } from './items';
import { useActiveSection } from './useActiveSection';
import type { MenuTriggers } from './useDockMenu';
import { useSectionMenu } from './useSectionMenu';
import styles from './Dock.module.css';

type Props = {
  /** ids of the icons that are bouncing */
  bouncing: string[];
  menuTriggers: MenuTriggers;
};

function Indicator({ running }: { running: boolean }) {
  return <span className={`${styles.indicator} ${running ? styles.running : ''}`} />;
}

/** The fixed icons: the sections, the terminal and contact. */
export function SectionIcons({ bouncing, menuTriggers }: Props) {
  const { open: terminalOpen } = useTerminal();
  const { toggle: toggleTerminal } = useTerminalActions();
  const { up } = useLiveData();
  const active = useActiveSection();
  const sectionMenu = useSectionMenu();

  return ITEMS.map((item, i) => {
    if (item === 'separator') return <span key={i} className={styles.separator} />;
    const isTerminal = !item.section;
    const running = isTerminal ? terminalOpen : item.section === active;
    const content = (
      <>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {item.icon}
        </svg>
        {item.section === 'work' && up && <span className={styles.badge} data-testid="dock-badge" />}
        <span className={styles.tip}>{item.label}</span>
        <Indicator running={running} />
      </>
    );
    const common = {
      className: styles.icon,
      'aria-label': item.label,
      'data-running': running,
      'data-bounce': (isTerminal && bouncing.includes('terminal')) || undefined,
      ...menuTriggers(() => sectionMenu(item)),
    };
    return item.section ? (
      <a key={item.label} href={sectionHref(item.section)} {...common}>
        {content}
      </a>
    ) : (
      <button key={item.label} type="button" {...common} onClick={() => toggleTerminal()}>
        {content}
      </button>
    );
  });
}

/** After a separator, one icon per open or minimised window and per minimised section, as on a Mac. */
export function WindowIcons({ bouncing, menuTriggers }: Props) {
  const windows = useWindows();
  const minimisedSections = useMinimisedSections();
  const windowActions = useWindowActions();
  const { restoreSection } = windowActions;
  const top = frontWindow(windows);

  const icons = [
    ...windows
      .filter((w) => !w.closing)
      .map((w) => {
        const meta = windowMeta(w.key, w.item);
        const title = meta?.title ?? w.key;
        const onClick = () => {
          if (w.minimised) windowActions.restore(w.id);
          else if (w.id === top?.id) windowActions.minimise(w.id);
          else windowActions.focus(w.id);
        };
        const menuItems = (): DockMenuItem[] => [
          w.minimised || w.id !== top?.id
            ? {
                label: 'Show',
                run: () => (w.minimised ? windowActions.restore(w.id) : windowActions.focus(w.id)),
              }
            : { label: 'Hide', run: () => windowActions.minimise(w.id) },
          ...(meta?.imageRatio
            ? []
            : [
                {
                  label: w.full ? 'Exit full screen' : 'Full screen',
                  run: () => windowActions.toggleFull(w.id),
                },
              ]),
          { label: 'Close', run: () => windowActions.close(w.id) },
        ];
        return { id: `w${w.id}`, key: w.key, title, minimised: w.minimised, onClick, menuItems };
      }),
    ...minimisedSections.map((s) => ({
      id: `s${s.name}`,
      key: s.name,
      title: s.title,
      minimised: true,
      onClick: () => restoreSection(s.name),
      menuItems: (): DockMenuItem[] => [{ label: 'Show', run: () => restoreSection(s.name) }],
    })),
  ];

  return (
    <>
      {icons.length > 0 && <span className={`${styles.separator} ${styles.windowSeparator}`} />}
      {icons.map((w) => (
        <button
          key={w.id}
          type="button"
          className={`${styles.icon} ${styles.windowIcon}`}
          aria-label={w.title}
          data-testid="dock-window"
          data-running={!w.minimised}
          data-minimised={w.minimised}
          data-bounce={bouncing.includes(w.id) || undefined}
          onClick={w.onClick}
          {...menuTriggers(w.menuItems)}
        >
          {THUMBNAILS[w.key] ? (
            <span className={styles.thumb} style={{ backgroundImage: `url(${THUMBNAILS[w.key]})` }} />
          ) : (
            <span className={styles.glyph} aria-hidden="true">
              {w.key.charAt(0).toUpperCase()}
            </span>
          )}
          <span className={styles.tip}>{w.title}</span>
          <Indicator running={!w.minimised} />
        </button>
      ))}
    </>
  );
}
