'use client';

import type { ReactNode } from 'react';
import { OsProvider } from '@/components/os/OsProvider';
import { BootProvider } from '@/features/boot/BootProvider';
import { WindowsProvider } from '@/features/windows/WindowsProvider';

/** The shared state of the desktop. */
export function DesktopProviders({ children }: { children: ReactNode }) {
  return (
    <BootProvider>
      <WindowsProvider>
        <OsProvider>{children}</OsProvider>
      </WindowsProvider>
    </BootProvider>
  );
}
