'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import { frontWindow } from '@/features/windows/state';
import { useWindowActions, useWindows } from '@/features/windows/WindowsProvider';

type OsState = {
  /** true once the boot screen has finished (or was skipped) */
  ready: boolean;
  finishBoot: () => void;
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
 * Shared "operating system" state: boot, terminal, Spotlight and global shortcuts.
 * The body class `ready` is kept because the CSS keys the first animations off it.
 */
export function OsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [pendingCommand, setPendingCommand] = useState<string | null>(null);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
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
  const { windows } = useWindows();
  const { closeTop } = useWindowActions();
  const topWindow = frontWindow(windows);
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
        else closeTop();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [ready, spotlightOpen, terminalOpen, topWindow, closeTop]);

  const value = useMemo<OsState>(
    () => ({
      ready,
      finishBoot,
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
