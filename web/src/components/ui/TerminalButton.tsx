'use client';

import type { ReactNode } from 'react';
import { useOs } from '@/components/os/OsProvider';

/** Any button that toggles the quake terminal. */
export function TerminalButton({ className, children }: { className?: string; children: ReactNode }) {
  const { toggleTerminal } = useOs();
  return (
    <button type="button" className={className} onClick={() => toggleTerminal()}>
      {children}
    </button>
  );
}
