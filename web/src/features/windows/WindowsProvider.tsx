'use client';

import { createContext, useContext, useMemo, useReducer, useState, type ReactNode } from 'react';
import { uiScale } from '@/lib/ui-scale';
import type { CollectionWindow, PlainWindow, WindowKey } from './keys';
import {
  INITIAL_WINDOWS,
  windowsReducer,
  type DesktopWindow,
  type MinimisedSection,
  type WindowRect,
} from './state';
import { useFocusReturn } from './useFocusReturn';

type Windows = { windows: DesktopWindow[]; minimisedSections: MinimisedSection[] };

type WindowActions = {
  /** opens (or brings back) the window for `key`; it grows out of `origin` */
  open: {
    (key: PlainWindow, origin?: Element | null): void;
    (key: CollectionWindow, origin: Element | null, item: string): void;
  };
  close: (id: number) => void;
  /** closes the front window, if there is one */
  closeTop: () => void;
  /** drops a window once its closing animation has finished */
  remove: (id: number) => void;
  focus: (id: number) => void;
  minimise: (id: number) => void;
  restore: (id: number) => void;
  toggleFull: (id: number) => void;
  move: (id: number, x: number, y: number) => void;
  resize: (id: number, rect: WindowRect) => void;
  minimiseSection: (section: MinimisedSection) => void;
  restoreSection: (name: string) => void;
};

const WindowsContext = createContext<Windows | null>(null);
const WindowActionsContext = createContext<WindowActions | null>(null);
const MinimisedSectionsContext = createContext<MinimisedSection[] | null>(null);

export function useWindows(): Windows {
  const windows = useContext(WindowsContext);
  if (!windows) throw new Error('useWindows must be used inside <WindowsProvider>');
  return windows;
}

/** Only the minimised in-page windows: they need not re-render while floating windows move. */
export function useMinimisedSections(): MinimisedSection[] {
  const sections = useContext(MinimisedSectionsContext);
  if (!sections) throw new Error('useMinimisedSections must be used inside <WindowsProvider>');
  return sections;
}

/** The actions never change, so using them alone does not re-render when windows do. */
export function useWindowActions(): WindowActions {
  const actions = useContext(WindowActionsContext);
  if (!actions) throw new Error('useWindowActions must be used inside <WindowsProvider>');
  return actions;
}

/** The floating windows and the in-page windows minimised to the dock. */
export function WindowsProvider({ children }: { children: ReactNode }) {
  const [{ windows }, dispatch] = useReducer(windowsReducer, INITIAL_WINDOWS);
  const [minimisedSections, setMinimisedSections] = useState<MinimisedSection[]>([]);
  const noteOpener = useFocusReturn(windows);

  const actions = useMemo<WindowActions>(
    () => ({
      open: (key: WindowKey, origin?: Element | null, item?: string) => {
        const r = origin?.getBoundingClientRect();
        noteOpener(key, origin);
        dispatch({
          type: 'open',
          key,
          item,
          viewport: { width: innerWidth, height: innerHeight, scale: uiScale() },
          origin: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null,
        });
      },
      close: (id) => dispatch({ type: 'close', id }),
      closeTop: () => dispatch({ type: 'closeTop' }),
      remove: (id) => dispatch({ type: 'remove', id }),
      focus: (id) => dispatch({ type: 'focus', id }),
      minimise: (id) => dispatch({ type: 'minimise', id }),
      restore: (id) => dispatch({ type: 'restore', id }),
      toggleFull: (id) => dispatch({ type: 'toggleFull', id }),
      move: (id, x, y) => dispatch({ type: 'move', id, x, y }),
      resize: (id, rect) => dispatch({ type: 'resize', id, rect }),
      minimiseSection: (section) =>
        setMinimisedSections((list) =>
          list.some((s) => s.name === section.name) ? list : [...list, section],
        ),
      restoreSection: (name) => setMinimisedSections((list) => list.filter((s) => s.name !== name)),
    }),
    [noteOpener],
  );
  const state = useMemo<Windows>(() => ({ windows, minimisedSections }), [windows, minimisedSections]);

  return (
    <WindowActionsContext.Provider value={actions}>
      <MinimisedSectionsContext.Provider value={minimisedSections}>
        <WindowsContext.Provider value={state}>{children}</WindowsContext.Provider>
      </MinimisedSectionsContext.Provider>
    </WindowActionsContext.Provider>
  );
}
