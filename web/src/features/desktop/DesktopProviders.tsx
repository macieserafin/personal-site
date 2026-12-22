'use client';

import type { ReactNode } from 'react';
import { BootProvider } from '@/features/boot/BootProvider';
import { SpotlightProvider } from '@/features/spotlight/SpotlightProvider';
import { TerminalProvider } from '@/features/terminal/TerminalProvider';
import { WindowsProvider } from '@/features/windows/WindowsProvider';
import { useActiveLayer } from './useActiveLayer';
import { useInertBackground } from './useInertBackground';
import { useShortcuts } from './useShortcuts';
import { useVisualViewport } from './useVisualViewport';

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
  const layer = useActiveLayer();
  useVisualViewport(layer === 'search' || layer === 'terminal');
  useInertBackground(layer);
  useShortcuts(layer);
  return null;
}
