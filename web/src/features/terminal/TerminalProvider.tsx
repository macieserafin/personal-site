'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type TerminalState = {
  open: boolean;
  /** a command waiting for the terminal to run it, or null */
  pendingCommand: string | null;
};

type TerminalActions = {
  toggle: (open?: boolean) => void;
  /** opens the terminal and runs `command` in it (used by the dock menu) */
  runCommand: (command: string) => void;
  clearPendingCommand: () => void;
};

const TerminalContext = createContext<TerminalState | null>(null);
const TerminalActionsContext = createContext<TerminalActions | null>(null);

export function useTerminal(): TerminalState {
  const terminal = useContext(TerminalContext);
  if (!terminal) throw new Error('useTerminal must be used inside <TerminalProvider>');
  return terminal;
}

/** The actions never change, so buttons that only open the terminal do not re-render with it. */
export function useTerminalActions(): TerminalActions {
  const actions = useContext(TerminalActionsContext);
  if (!actions) throw new Error('useTerminalActions must be used inside <TerminalProvider>');
  return actions;
}

export function TerminalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [pendingCommand, setPendingCommand] = useState<string | null>(null);

  const actions = useMemo<TerminalActions>(
    () => ({
      toggle: (next) => setOpen((was) => next ?? !was),
      runCommand: (command) => {
        setPendingCommand(command);
        setOpen(true);
      },
      clearPendingCommand: () => setPendingCommand(null),
    }),
    [],
  );
  const state = useMemo<TerminalState>(() => ({ open, pendingCommand }), [open, pendingCommand]);

  return (
    <TerminalActionsContext.Provider value={actions}>
      <TerminalContext.Provider value={state}>{children}</TerminalContext.Provider>
    </TerminalActionsContext.Provider>
  );
}
