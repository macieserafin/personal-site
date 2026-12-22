'use client';

import { useEffect, useLayoutEffect, type ReactNode } from 'react';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import { BootProvider, useBoot } from '@/features/boot/BootProvider';
import { SpotlightProvider, useSpotlight, useSpotlightActions } from '@/features/spotlight/SpotlightProvider';
import { TerminalProvider, useTerminal, useTerminalActions } from '@/features/terminal/TerminalProvider';
import { frontWindow } from '@/features/windows/state';
import { useWindowActions, useWindows, WindowsProvider } from '@/features/windows/WindowsProvider';

/** The shared state of the desktop. */
export function DesktopProviders({ children }: { children: ReactNode }) {
  return (
    <BootProvider>
      <WindowsProvider>
        <TerminalProvider>
          <SpotlightProvider>
            {children}
            <DesktopEffects />
          </SpotlightProvider>
        </TerminalProvider>
      </WindowsProvider>
    </BootProvider>
  );
}

/** What concerns several of those states at once. */
function DesktopEffects() {
  const { ready, finishBoot } = useBoot();
  const { windows } = useWindows();
  const { closeTop } = useWindowActions();
  const { open: terminalOpen } = useTerminal();
  const { toggle: toggleTerminal } = useTerminalActions();
  const { open: spotlightOpen } = useSpotlight();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();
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
        toggleTerminal();
        return;
      }
      if (e.key === 'Escape') {
        if (terminalOpen || topWindow) e.preventDefault();
        if (terminalOpen) toggleTerminal(false);
        else closeTop();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [ready, finishBoot, spotlightOpen, terminalOpen, topWindow, closeTop, toggleTerminal, setSpotlightOpen]);

  return null;
}
