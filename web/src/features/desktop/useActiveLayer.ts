'use client';

import { useSpotlight } from '@/features/spotlight/SpotlightProvider';
import { useTerminal } from '@/features/terminal/TerminalProvider';
import { frontWindow } from '@/features/windows/state';
import { useWindows } from '@/features/windows/WindowsProvider';

export type Layer = 'search' | 'terminal' | 'window' | null;

/** The layer on top of the page: Spotlight covers the terminal, which covers the windows. */
export function useActiveLayer(): Layer {
  const { windows } = useWindows();
  const { open: terminalOpen } = useTerminal();
  const { open: spotlightOpen } = useSpotlight();
  return spotlightOpen ? 'search' : terminalOpen ? 'terminal' : frontWindow(windows) ? 'window' : null;
}
