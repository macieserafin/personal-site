'use client';

import type { ReactNode } from 'react';
import { useTerminalActions } from './TerminalProvider';

/** Any button that toggles the quake terminal. */
export function TerminalButton({ className, children }: { className?: string; children: ReactNode }) {
  const { toggle: toggleTerminal } = useTerminalActions();
  return (
    <button type="button" className={className} onClick={() => toggleTerminal()}>
      {children}
    </button>
  );
}
