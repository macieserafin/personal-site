'use client';

import { useEffect } from 'react';
import { useBoot } from '@/features/boot/BootProvider';
import { useSpotlightActions } from '@/features/spotlight/SpotlightProvider';
import { useTerminalActions } from '@/features/terminal/TerminalProvider';
import { useWindowActions } from '@/features/windows/WindowsProvider';
import type { Layer } from './useActiveLayer';

/**
 * The global keys. A key pressed during boot only skips it; Ctrl/⌘ K opens Spotlight from anywhere; the rest
 * depends on the layer on top. preventDefault marks a press as used, which full-screen in-page windows check.
 */
export function useShortcuts(layer: Layer) {
  const { ready, finishBoot } = useBoot();
  const { closeTop } = useWindowActions();
  const { toggle: toggleTerminal } = useTerminalActions();
  const { setOpen: setSpotlightOpen } = useSpotlightActions();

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
      if (layer === 'search') {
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
      if (e.key === 'Escape' && layer) {
        e.preventDefault();
        if (layer === 'terminal') toggleTerminal(false);
        else closeTop();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [ready, finishBoot, layer, closeTop, toggleTerminal, setSpotlightOpen]);
}
