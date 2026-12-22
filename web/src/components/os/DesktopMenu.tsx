'use client';

import { CONTACT } from '@/content/profile';
import { PROJECTS_BY_ID } from '@/content/projects';
import { copyText } from '@/lib/island';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, type MenuEntry } from '@/components/ui/Menu';
import { useSpotlightActions } from '@/features/spotlight/SpotlightProvider';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { useWindowActions, useWindows } from '@/features/windows/WindowsProvider';

const SOURCE = PROJECTS_BY_ID['personal-site'].github;
const EDGE = 8;

type Context = { link: string | null; windowId: number | null; section: string | null };
type Open = { x: number; y: number; context: Context } | null;

/** Where the right click landed: a link, a desktop window, a page section. */
function contextOf(target: Element): Context {
  const link = target.closest<HTMLAnchorElement>('a[href]');
  const win = target.closest<HTMLElement>('[data-window-id]');
  const section = target.closest<HTMLElement>('main section[id], #top');
  return {
    link: link ? link.href : null,
    windowId: win ? Number(win.dataset.windowId) : null,
    section: section?.id ?? null,
  };
}

/** The browser's own menu stays where it is useful: text fields, selected text, and with Shift held. */
function keepNativeMenu(e: MouseEvent): boolean {
  const target = e.target as Element | null;
  if (e.defaultPrevented || e.shiftKey || !target) return true;
  if (target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return true;
  if (matchMedia('(pointer: coarse)').matches) return true; // long press selects text on phones
  return (getSelection()?.toString().trim() ?? '') !== '';
}

/** Right click anywhere on the page: a small macOS-style menu that knows what it was opened on. */
export function DesktopMenu() {
  const { windows } = useWindows();
  const windowActions = useWindowActions();
  const { toggle: toggleTerminal } = useTerminalActions();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();
  const [open, setOpen] = useState<Open>(null);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      if (keepNativeMenu(e)) return;
      e.preventDefault();
      setOpen({ x: e.clientX, y: e.clientY, context: contextOf(e.target as Element) });
    };
    addEventListener('contextmenu', onContextMenu);
    return () => removeEventListener('contextmenu', onContextMenu);
  }, []);

  useEffect(() => {
    // the menu is fixed to the screen, so scrolling (even a smooth scroll still running) leaves it open
    if (!open) return;
    addEventListener('resize', close);
    return () => removeEventListener('resize', close);
  }, [open, close]);

  // keep the whole menu on screen (flip left/up at the edges), before it is ever painted
  useLayoutEffect(() => {
    const menu = ref.current;
    if (!open || !menu) return;
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${open.x + width > innerWidth - EDGE ? Math.max(EDGE, open.x - width) : open.x}px`;
    menu.style.top = `${open.y + height > innerHeight - EDGE ? Math.max(EDGE, open.y - height) : open.y}px`;
    menu.style.visibility = 'visible';
  }, [open]);

  if (!open) return null;

  const { link, windowId, section } = open.context;
  const liveWindows = windows.filter((w) => !w.closing);
  const entries: MenuEntry[] = [];
  if (link) {
    entries.push(
      { label: 'Open link', run: () => window.open(link, '_blank', 'noopener') },
      { label: 'Copy link address', run: () => copyText(link, 'link copied') },
      'separator',
    );
  }
  if (windowId !== null) {
    entries.push(
      { label: 'Close window', hint: 'esc', run: () => windowActions.close(windowId) },
      { label: 'Full screen', run: () => windowActions.toggleFull(windowId) },
      'separator',
    );
  } else if (section) {
    entries.push({
      label: 'Copy link to this section',
      run: () => copyText(`${location.origin}${location.pathname}#${section}`, 'link copied'),
    });
  }
  entries.push(
    { label: 'Open terminal', hint: '`', run: () => toggleTerminal(true) },
    { label: 'Search...', hint: '⌘K', run: () => setSpotlightOpen(true) },
    { label: 'Back to top', run: () => scrollTo({ top: 0, behavior: 'smooth' }) },
    'separator',
    { label: 'Copy e-mail', run: () => copyText(CONTACT.email, 'email copied') },
    { label: 'View page source on GitHub', run: () => window.open(SOURCE, '_blank', 'noopener') },
  );
  if (liveWindows.length > 0) {
    entries.push('separator', {
      label: 'Close all windows',
      run: () => liveWindows.forEach((w) => windowActions.close(w.id)),
    });
  }

  return (
    <Menu
      ref={ref}
      testId="desktop-menu"
      entries={entries}
      onClose={close}
      footer="shift + right click: browser menu"
      style={{ position: 'fixed', left: open.x, top: open.y, zIndex: 300, visibility: 'hidden' }}
    />
  );
}
