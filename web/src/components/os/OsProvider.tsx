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
import { useBoot } from '@/features/boot/BootProvider';
import { frontWindow } from '@/features/windows/state';
import { useWindowActions, useWindows } from '@/features/windows/WindowsProvider';

type OsState = {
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

/** Shared "operating system" state: terminal, Spotlight and global shortcuts. */
export function OsProvider({ children }: { children: ReactNode }) {
  const { ready, finishBoot } = useBoot();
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
    const onKey = (e: KeyboardEvent) => {
      if (!ready) {
        finishBoot();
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
  }, [ready, finishBoot, spotlightOpen, terminalOpen, topWindow, closeTop]);

  const value = useMemo<OsState>(
    () => ({
      terminalOpen,
      toggleTerminal,
      runInTerminal,
      pendingCommand,
      clearPendingCommand,
      spotlightOpen,
      setSpotlightOpen,
    }),
    [terminalOpen, toggleTerminal, runInTerminal, pendingCommand, clearPendingCommand, spotlightOpen],
  );

  return <OsContext.Provider value={value}>{children}</OsContext.Provider>;
}
