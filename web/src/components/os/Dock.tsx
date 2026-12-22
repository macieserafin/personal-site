'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { goToSection } from '@/lib/goToSection';
import { copyText } from '@/lib/island';
import { CERTIFICATE } from '@/content/certificate';
import type { WindowKey } from '@/features/windows/keys';
import { windowMeta } from '@/features/windows/metadata';
import { CONTACT } from '@/content/profile';
import { PROJECTS_BY_ID } from '@/content/projects';
import { SISYPHUS_DEMO } from '@/content/game';
import { useTerminal, useTerminalActions } from '@/features/terminal/TerminalProvider';
import { frontWindow } from '@/features/windows/state';
import { useMinimisedSections, useWindowActions, useWindows } from '@/features/windows/WindowsProvider';
import { uiScale } from '@/lib/ui-scale';
import { DockMenu, type DockMenuItem } from './DockMenu';
import { useLiveData } from './LiveDataProvider';
import styles from './Dock.module.css';

type DockItem = { label: string; href?: string; icon: ReactNode };

const ITEMS: (DockItem | 'separator')[] = [
  {
    label: 'Home',
    href: '#top',
    icon: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  },
  {
    label: 'Work',
    href: '#work',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 9h18" />
      </>
    ),
  },
  {
    label: 'Game',
    href: '#game',
    icon: (
      <>
        <rect x="2" y="7" width="20" height="11" rx="4" />
        <path d="M7 11v3M5.5 12.5h3M16 12h.01M18 14h.01" />
      </>
    ),
  },
  {
    label: 'Stack',
    href: '#stack',
    icon: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="1" />
        <rect x="13" y="3" width="8" height="8" rx="1" />
        <rect x="3" y="13" width="8" height="8" rx="1" />
        <rect x="13" y="13" width="8" height="8" rx="1" />
      </>
    ),
  },
  {
    label: 'About',
    href: '#about',
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
      </>
    ),
  },
  {
    label: 'PJATK{AI}',
    href: '#club',
    icon: (
      <path d="M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2" />
    ),
  },
  {
    label: 'History',
    href: '#history',
    icon: (
      <>
        <circle cx="6" cy="6" r="2" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="12" r="2" />
        <path d="M6 8v8M8 6h4a4 4 0 0 1 4 4" />
      </>
    ),
  },
  'separator',
  { label: 'Terminal', icon: <path d="M5 7l5 5-5 5M12 17h7" /> },
  {
    label: 'Contact',
    href: '#contact',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
  },
];

const ICON_REACH = 150;
/** biggest icon size, relative to the resting size */
const MAGNIFY = 1.7;
/** time constant of the size easing: lower = snappier */
const EASE_SECONDS = 0.06;

const LONG_PRESS_MS = 500;
const BOUNCE_MS = 1000;

const { hourforge, 'sisyphus-the-mushroom': sisyphus } = PROJECTS_BY_ID;

/**
 * Thumbnails for windows that have a picture; the rest get a glyph with their first letter. Looked up by any
 * dock icon (also minimised sections), but only window keys can be listed.
 */
const THUMBNAILS: Partial<Record<string, string>> = {
  hourforge: hourforge.cover,
  'sisyphus-game': sisyphus.image,
  cert: CERTIFICATE.image,
  readme: '/photo.webp',
} satisfies Partial<Record<WindowKey, string>>;

const openUrl = (url: string) => window.open(url, '_blank', 'noopener');
const goTo = (href: string) => () => goToSection(href);
const sectionLink = (href: string) => () =>
  copyText(`${location.origin}${location.pathname}${href}`, 'link copied');

type MenuState = { id: string; left: number; items: DockMenuItem[]; trigger: HTMLElement } | null;

/**
 * The dock: sections on the left; terminal and contact; then, after a separator, every open or minimised
 * window - like macOS. Icons magnify under the pointer, bounce when something launches and have context
 * menus (right click, long press, or the menu key / Shift+F10).
 */
export function Dock() {
  const { open: terminalOpen } = useTerminal();
  const { toggle: toggleTerminal, runCommand } = useTerminalActions();
  const windows = useWindows();
  const minimisedSections = useMinimisedSections();
  const windowActions = useWindowActions();
  const { restoreSection } = windowActions;
  const { up } = useLiveData();
  const dockRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState('#top');
  const [menu, setMenu] = useState<MenuState>(null);
  const closeMenu = useCallback((returnFocus?: boolean) => {
    setMenu((open) => {
      if (returnFocus) open?.trigger.focus();
      return null;
    });
  }, []);
  // while a menu is open the icons hold still, or the menu would slide with the dock
  const menuOpen = useRef(false);
  /** puts every icon back to its resting size at once (set by the magnification effect) */
  const snapToRest = useRef<() => void>(() => {});
  useEffect(() => {
    menuOpen.current = menu !== null;
  }, [menu]);
  const [bouncing, setBouncing] = useState<string[]>([]);
  const top = frontWindow(windows);

  /* ---------- section in view ---------- */
  useEffect(() => {
    const targets = ITEMS.flatMap((item) => (item !== 'separator' && item.href ? [item.href] : []));
    const update = () => {
      let current = '#top';
      for (const href of targets) {
        const section = document.querySelector(href);
        if (section && section.getBoundingClientRect().top < innerHeight * 0.45) current = href;
      }
      setActive(current);
    };
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  /* ---------- magnification ---------- */
  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    // no magnification for touch screens or reduced motion
    if (matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
    const scale = uiScale();
    const base = (innerWidth < 1000 ? 32 : 46) * scale;
    const max = base * MAGNIFY;
    const sizes = new Map<HTMLElement, number>();
    let pointerX: number | null = null;
    let frame = 0;
    let last = 0;

    /**
     * Where each icon's centre is when nothing is magnified. Measuring the magnified icons instead feeds back
     * into itself (bigger icons move, so the next move measures them somewhere else) and makes the dock jitter.
     */
    const restCentres = () => {
      const style = getComputedStyle(dock);
      const gap = parseFloat(style.columnGap) || 0;
      const items = [...dock.children].filter(
        (el): el is HTMLElement => el instanceof HTMLElement && getComputedStyle(el).position !== 'absolute',
      );
      const widths = items.map((el) => {
        if (el.classList.contains(styles.icon!)) return base;
        const cs = getComputedStyle(el);
        return el.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight);
      });
      const total =
        widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1) + parseFloat(style.paddingLeft) * 2;
      let x = innerWidth / 2 - total / 2 + parseFloat(style.paddingLeft);
      const centres = new Map<HTMLElement, number>();
      items.forEach((el, i) => {
        if (el.classList.contains(styles.icon!)) centres.set(el, x + base / 2);
        x += (widths[i] ?? 0) + gap;
      });
      return centres;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const centres = restCentres();
      let moving = false;
      for (const [icon, centre] of centres) {
        const distance = pointerX === null || menuOpen.current ? Infinity : Math.abs(pointerX - centre);
        // cosine fall-off: full size under the pointer, smoothly back to base at ICON_REACH
        const t =
          distance < ICON_REACH * scale ? (Math.cos((Math.PI * distance) / (ICON_REACH * scale)) + 1) / 2 : 0;
        const target = base + (max - base) * t;
        const current = sizes.get(icon) ?? base;
        // frame-rate independent easing towards the target, never past it
        const next = current + (target - current) * (1 - Math.exp(-dt / EASE_SECONDS));
        const settled = Math.abs(target - next) < 0.1;
        const size = settled ? target : next;
        sizes.set(icon, size);
        icon.style.width = icon.style.height = `${size}px`;
        if (!settled) moving = true;
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    snapToRest.current = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      pointerX = null;
      for (const icon of dock.querySelectorAll<HTMLElement>(`.${styles.icon}`)) {
        sizes.set(icon, base);
        icon.style.width = icon.style.height = `${base}px`;
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      kick();
    };
    const onLeave = () => {
      pointerX = null;
      kick();
    };
    dock.addEventListener('pointermove', onMove);
    dock.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      dock.removeEventListener('pointermove', onMove);
      dock.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  /* ---------- bounce when something launches ---------- */
  const seen = useRef<{ open: Set<number>; terminal: boolean }>({ open: new Set(), terminal: false });
  useEffect(() => {
    const launched: string[] = [];
    const nowOpen = new Set(windows.filter((w) => !w.minimised && !w.closing).map((w) => w.id));
    for (const id of nowOpen) if (!seen.current.open.has(id)) launched.push(`w${id}`);
    if (terminalOpen && !seen.current.terminal) launched.push('terminal');
    seen.current = { open: nowOpen, terminal: terminalOpen };
    if (!launched.length) return;
    const start = setTimeout(() => setBouncing((b) => [...b, ...launched]), 0);
    const stop = setTimeout(() => setBouncing((b) => b.filter((id) => !launched.includes(id))), BOUNCE_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, [windows, terminalOpen]);

  /* ---------- context menus ---------- */
  const sectionMenu = (item: DockItem): DockMenuItem[] => {
    const href = item.href ?? '';
    const go = { label: `Go to ${item.label}`, run: goTo(href) };
    const link = { label: 'Copy link', run: sectionLink(href) };
    switch (item.label) {
      case 'Work':
        return [
          { label: 'Open hourforge.pl ↗', run: () => openUrl(hourforge.href) },
          { label: 'GitHub ↗', run: () => openUrl(hourforge.github) },
          { label: 'Details', run: () => windowActions.open('hourforge') },
          go,
          link,
        ];
      case 'Game':
        return [
          { label: 'Download demo', run: () => openUrl(SISYPHUS_DEMO) },
          { label: 'GitHub ↗', run: () => openUrl(sisyphus.github) },
          { label: "How it's built", run: () => windowActions.open('sisyphus-game') },
          go,
        ];
      case 'About':
        return [{ label: 'Read the README', run: () => windowActions.open('readme') }, go, link];
      case 'Contact':
        return [
          { label: 'Copy e-mail', run: () => copyText(CONTACT.email, 'email copied') },
          {
            label: 'LinkedIn ↗',
            run: () => openUrl(CONTACT.linkedin),
          },
          { label: 'GitHub ↗', run: () => openUrl(CONTACT.github) },
          go,
        ];
      case 'Terminal':
        return [
          { label: 'Open terminal', run: () => toggleTerminal(true) },
          { label: 'Run help', run: () => runCommand('help') },
          { label: 'Run ping hourforge.pl', run: () => runCommand('ping hourforge.pl') },
        ];
      default:
        return [go, link];
    }
  };

  const openMenu = (id: string, target: HTMLElement, items: DockMenuItem[]) => {
    snapToRest.current();
    const dock = dockRef.current?.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    setMenu({ id, items, trigger: target, left: r.left + r.width / 2 - (dock?.left ?? 0) });
  };

  const longPress = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pressedLong = useRef(false);
  /** Right click, long press and the keyboard menu key all open the same menu. */
  const menuTriggers = (id: string, items: () => DockMenuItem[]) => ({
    onContextMenu: (e: MouseEvent<HTMLElement>) => {
      e.preventDefault();
      openMenu(id, e.currentTarget, items());
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
        e.preventDefault();
        openMenu(id, e.currentTarget, items());
      }
    },
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'touch') return;
      const target = e.currentTarget;
      pressedLong.current = false;
      longPress.current = setTimeout(() => {
        pressedLong.current = true;
        openMenu(id, target, items());
      }, LONG_PRESS_MS);
    },
    onPointerUp: () => clearTimeout(longPress.current),
    onPointerLeave: () => clearTimeout(longPress.current),
    onClickCapture: (e: MouseEvent<HTMLElement>) => {
      // the long press already opened the menu; do not also follow the link
      if (pressedLong.current) {
        e.preventDefault();
        e.stopPropagation();
        pressedLong.current = false;
      }
    },
  });

  /* ---------- window icons after the separator ---------- */
  const windowIcons = [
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

  const indicator = (running: boolean) => (
    <span className={`${styles.indicator} ${running ? styles.running : ''}`} />
  );

  return (
    <nav className={styles.dock} ref={dockRef} aria-label="Dock" data-testid="dock">
      {ITEMS.map((item, i) => {
        if (item === 'separator') return <span key={i} className={styles.separator} />;
        const isTerminal = !item.href;
        const running = isTerminal ? terminalOpen : item.href === active;
        const content = (
          <>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {item.icon}
            </svg>
            {item.label === 'Work' && up && <span className={styles.badge} data-testid="dock-badge" />}
            <span className={styles.tip}>{item.label}</span>
            {indicator(running)}
          </>
        );
        const common = {
          className: styles.icon,
          'aria-label': item.label,
          'data-running': running,
          'data-bounce': (isTerminal && bouncing.includes('terminal')) || undefined,
          ...menuTriggers(item.label, () => sectionMenu(item)),
        };
        return isTerminal ? (
          <button key={item.label} type="button" {...common} onClick={() => toggleTerminal()}>
            {content}
          </button>
        ) : (
          <a key={item.label} href={item.href} {...common}>
            {content}
          </a>
        );
      })}

      {windowIcons.length > 0 && <span className={`${styles.separator} ${styles.windowSeparator}`} />}
      {windowIcons.map((w) => (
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
          {...menuTriggers(w.id, w.menuItems)}
        >
          {THUMBNAILS[w.key] ? (
            <span className={styles.thumb} style={{ backgroundImage: `url(${THUMBNAILS[w.key]})` }} />
          ) : (
            <span className={styles.glyph} aria-hidden="true">
              {w.key.charAt(0).toUpperCase()}
            </span>
          )}
          <span className={styles.tip}>{w.title}</span>
          {indicator(!w.minimised)}
        </button>
      ))}

      {menu && <DockMenu items={menu.items} left={menu.left} onClose={closeMenu} />}
    </nav>
  );
}
