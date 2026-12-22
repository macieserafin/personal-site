'use client';

import type { ReactNode } from 'react';
import { OsProvider } from '@/components/os/OsProvider';
import { WindowsProvider } from '@/features/windows/WindowsProvider';

/** The shared state of the desktop. */
export function DesktopProviders({ children }: { children: ReactNode }) {
  return (
    <WindowsProvider>
      <OsProvider>{children}</OsProvider>
    </WindowsProvider>
  );
}
