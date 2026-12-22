'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  CASCADE,
  INITIAL_WINDOWS,
  frontWindow,
  windowsReducer,
  type DesktopWindow,
  type WindowRect,
} from '@/lib/windows';
import { uiScale } from '@/lib/ui-scale';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import type { CollectionWindow, PlainWindow, WindowKey } from '@/features/windows/keys';

/** An in-page window (Finder, ERD) minimised to the dock. */
export type MinimisedSection = { name: string; title: string };

type OsState = {
  /** true once the boot screen has finished (or was skipped) */
  ready: boolean;
  finishBoot: () => void;
  windows: DesktopWindow[];
  /** opens (or brings back) the window for `key`; it grows out of `origin` */
  openWindow: {
    (key: PlainWindow, origin?: Element | null): void;
    (key: CollectionWindow, origin: Element | null, item: string): void;
  };
  closeWindow: (id: number) => void;
  /** drops a window once its closing animation has finished */
  removeWindow: (id: number) => void;
  focusWindow: (id: number) => void;
  minimiseWindow: (id: number) => void;
  restoreWindow: (id: number) => void;
  toggleFullWindow: (id: number) => void;
  moveWindow: (id: number, x: number, y: number) => void;
  resizeWindow: (id: number, rect: WindowRect) => void;
  minimisedSections: MinimisedSection[];
  minimiseSection: (section: MinimisedSection) => void;
  restoreSection: (name: string) => void;
  terminalOpen: boolean;
  toggleTerminal: (open?: boolean) => void;
  /** opens the terminal and runs `command` in it (used by the dock menu) */
  runInTerminal: (command: string) => void;
  /** a command waiting for the terminal to run it, or null */
  pendingCommand: string | null;
  clearPendingCommand: () => void;
  spotlightOpen: boolean;
  setSpotlightOpen: (open: boolean) => void;
};

const OsContext = createContext<OsState | null>(null);

export function useOs(): OsState {
  const os = useContext(OsContext);
  if (!os) throw new Error('useOs must be used inside <OsProvider>');
  return os;
}

/**
 * Shared "operating system" state: boot, open windows and global shortcuts.
 * The body class `ready` is kept because the CSS keys the first animations off it.
 */
export function OsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [windowsState, dispatch] = useReducer(windowsReducer, INITIAL_WINDOWS);
  const [minimisedSections, setMinimisedSections] = useState<MinimisedSection[]>([]);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [pendingCommand, setPendingCommand] = useState<string | null>(null);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const openers = useRef(new Map<string, HTMLElement>());
  const compact = useCompactLayout();
  const inputPanelOpen = terminalOpen || spotlightOpen;

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!compact || !inputPanelOpen || !viewport) return;
    const style = document.documentElement.style;
    const sync = () => {
      style.setProperty('--visible-height', `${viewport.height}px`);
      style.setProperty('--visible-top', `${viewport.offsetTop}px`);
    };
    sync();
    viewport.addEventListener('resize', sync);
    viewport.addEventListener('scroll', sync);
    return () => {
      viewport.removeEventListener('resize', sync);
      viewport.removeEventListener('scroll', sync);
      style.removeProperty('--visible-height');
      style.removeProperty('--visible-top');
    };
  }, [compact, inputPanelOpen]);

  const finishBoot = useCallback(() => setReady(true), []);
  const openWindow = useCallback(
    (key: WindowKey, origin?: Element | null, item?: string) => {
      const r = origin?.getBoundingClientRect();
      const trigger = origin ?? document.activeElement;
      if (
        trigger instanceof HTMLElement &&
        trigger.closest('[data-window-key]')?.getAttribute('data-window-key') !== key
      )
        openers.current.set(key, trigger);
      const open = windowsState.windows.filter((w) => !w.closing).length;
      const s = uiScale();
      const width = Math.min(980 * s, innerWidth * 0.92);
      dispatch({
        type: 'open',
        key,
        item,
        x: (innerWidth - width) / 2 + open * CASCADE * s,
        y: Math.max(46 * s, innerHeight * 0.07) + open * CASCADE * s,
        origin: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null,
      });
    },
    [windowsState.windows],
  );
  const closeWindow = useCallback((id: number) => dispatch({ type: 'close', id }), []);
  const removeWindow = useCallback((id: number) => dispatch({ type: 'remove', id }), []);
  const topWindow = frontWindow(windowsState.windows);
  const previous = useRef<typeof topWindow>(undefined);
  const activeLayer = spotlightOpen ? 'search' : terminalOpen ? 'terminal' : topWindow ? 'window' : null;
  useLayoutEffect(() => {
    if (!compact || !activeLayer) return;
    const behind = Array.from(
      document.querySelectorAll<HTMLElement>(
        'body > main, body > header, body > nav, body > footer, [data-testid="island"]',
      ),
    );
    behind.forEach((el) => {
      el.inert = true;
    });
    return () =>
      behind.forEach((el) => {
        el.inert = false;
      });
  }, [compact, activeLayer]);
  useEffect(() => {
    const last = previous.current;
    previous.current = topWindow;
    if (!last || last.id === topWindow?.id) return;
    if (!windowsState.windows.find((w) => w.id === last.id)?.closing) return;
    const opener = openers.current.get(last.key);
    openers.current.delete(last.key);
    if (compact && opener?.isConnected && !opener.closest('[inert]')) opener.focus({ preventScroll: true });
  }, [compact, topWindow, windowsState.windows]);
  const focusWindow = useCallback((id: number) => dispatch({ type: 'focus', id }), []);
  const minimiseWindow = useCallback((id: number) => dispatch({ type: 'minimise', id }), []);
  const restoreWindow = useCallback((id: number) => dispatch({ type: 'restore', id }), []);
  const toggleFullWindow = useCallback((id: number) => dispatch({ type: 'toggleFull', id }), []);
  const moveWindow = useCallback(
    (id: number, x: number, y: number) => dispatch({ type: 'move', id, x, y }),
    [],
  );
  const resizeWindow = useCallback(
    (id: number, rect: WindowRect) => dispatch({ type: 'resize', id, rect }),
    [],
  );
  const minimiseSection = useCallback(
    (section: MinimisedSection) =>
      setMinimisedSections((list) => (list.some((s) => s.name === section.name) ? list : [...list, section])),
    [],
  );
  const restoreSection = useCallback(
    (name: string) => setMinimisedSections((list) => list.filter((s) => s.name !== name)),
    [],
  );
  const toggleTerminal = useCallback((open?: boolean) => setTerminalOpen((was) => open ?? !was), []);
  const runInTerminal = useCallback((command: string) => {
    setPendingCommand(command);
    setTerminalOpen(true);
  }, []);
  const clearPendingCommand = useCallback(() => setPendingCommand(null), []);

  useEffect(() => {
    if (!ready) return;
    document.body.classList.add('ready');
    try {
      sessionStorage.setItem('booted', '1');
    } catch {
      // storage can be blocked; the boot screen then simply shows again next time
    }
    return observeReveals(compact);
  }, [ready, compact]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!ready) {
        setReady(true);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen(true);
        return;
      }
      if (spotlightOpen) {
        // the search field handles arrows and Enter; Escape must work even before it has focus
        if (e.key === 'Escape') {
          e.preventDefault();
          setSpotlightOpen(false);
        }
        return;
      }
      if (e.key === '`') {
        e.preventDefault();
        setTerminalOpen((was) => !was);
        return;
      }
      if (e.key === 'Escape') {
        if (terminalOpen || topWindow) e.preventDefault();
        if (terminalOpen) setTerminalOpen(false);
        else dispatch({ type: 'closeTop' });
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [ready, spotlightOpen, terminalOpen, topWindow]);

  const value = useMemo<OsState>(
    () => ({
      ready,
      finishBoot,
      windows: windowsState.windows,
      openWindow,
      closeWindow,
      removeWindow,
      focusWindow,
      minimiseWindow,
      restoreWindow,
      toggleFullWindow,
      moveWindow,
      resizeWindow,
      minimisedSections,
      minimiseSection,
      restoreSection,
      terminalOpen,
      toggleTerminal,
      runInTerminal,
      pendingCommand,
      clearPendingCommand,
      spotlightOpen,
      setSpotlightOpen,
    }),
    [
      ready,
      finishBoot,
      windowsState.windows,
      openWindow,
      closeWindow,
      removeWindow,
      focusWindow,
      minimiseWindow,
      restoreWindow,
      toggleFullWindow,
      moveWindow,
      resizeWindow,
      minimisedSections,
      minimiseSection,
      restoreSection,
      terminalOpen,
      toggleTerminal,
      runInTerminal,
      pendingCommand,
      clearPendingCommand,
      spotlightOpen,
    ],
  );

  return <OsContext.Provider value={value}>{children}</OsContext.Provider>;
}

/** Reveals every `.rv` element as it scrolls into view, staggered in groups of four. */
function observeReveals(compact: boolean): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    },
    compact ? { rootMargin: '0px 0px -16px', threshold: 0 } : { threshold: 0.12 },
  );
  document.querySelectorAll<HTMLElement>('.rv').forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    observer.observe(el);
  });
  return () => observer.disconnect();
}
