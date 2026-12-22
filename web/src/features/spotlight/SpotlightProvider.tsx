'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type SpotlightState = { open: boolean };
type SpotlightActions = { setOpen: (open: boolean) => void };

const SpotlightContext = createContext<SpotlightState | null>(null);
const SpotlightActionsContext = createContext<SpotlightActions | null>(null);

export function useSpotlight(): SpotlightState {
  const spotlight = useContext(SpotlightContext);
  if (!spotlight) throw new Error('useSpotlight must be used inside <SpotlightProvider>');
  return spotlight;
}

/** The actions never change, so buttons that only open Spotlight do not re-render with it. */
export function useSpotlightActions(): SpotlightActions {
  const actions = useContext(SpotlightActionsContext);
  if (!actions) throw new Error('useSpotlightActions must be used inside <SpotlightProvider>');
  return actions;
}

export function SpotlightProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const actions = useMemo<SpotlightActions>(() => ({ setOpen }), []);
  const state = useMemo<SpotlightState>(() => ({ open }), [open]);

  return (
    <SpotlightActionsContext.Provider value={actions}>
      <SpotlightContext.Provider value={state}>{children}</SpotlightContext.Provider>
    </SpotlightActionsContext.Provider>
  );
}
