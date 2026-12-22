import type { WindowKey } from './keys';

export type WindowRect = { x: number; y: number; width: number; height: number };

/** A floating window on the desktop (project details, README, certificate, game page). */
export type DesktopWindow = {
  id: number;
  /** what the window shows, e.g. "hourforge" or "readme" */
  key: WindowKey;
  /** selected item when the window shows a collection */
  item?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  /** stacking order; the highest is the front window */
  z: number;
  minimised: boolean;
  full: boolean;
  /** closing animation in progress; removed when it ends */
  closing: boolean;
  /** centre of the element that opened it (viewport px), for the grow-in animation; null = window centre */
  origin: { x: number; y: number } | null;
};

export type WindowsState = { windows: DesktopWindow[]; nextId: number; nextZ: number };

/** An in-page window (Finder, ERD) minimised to the dock. */
export type MinimisedSection = { name: string; title: string };

export type WindowAction =
  | {
      type: 'open';
      key: WindowKey;
      item?: string;
      /** viewport size and UI scale at the time of opening, to place a new window */
      viewport: { width: number; height: number; scale: number };
      origin: DesktopWindow['origin'];
    }
  | { type: 'focus' | 'close' | 'remove' | 'minimise' | 'restore' | 'toggleFull'; id: number }
  | { type: 'move'; id: number; x: number; y: number }
  | { type: 'resize'; id: number; rect: WindowRect }
  | { type: 'closeTop' };

export const INITIAL_WINDOWS: WindowsState = { windows: [], nextId: 1, nextZ: 1 };

/** Offset between windows opened one after another. */
const CASCADE = 28;

const update = (state: WindowsState, id: number, patch: Partial<DesktopWindow>): WindowsState => ({
  ...state,
  windows: state.windows.map((w) => (w.id === id ? { ...w, ...patch } : w)),
});

const raise = (state: WindowsState, id: number, patch: Partial<DesktopWindow> = {}): WindowsState => ({
  ...update(state, id, { ...patch, z: state.nextZ }),
  nextZ: state.nextZ + 1,
});

/** The visible window on top, if any. */
export function frontWindow(windows: DesktopWindow[]): DesktopWindow | undefined {
  return windows
    .filter((w) => !w.minimised && !w.closing)
    .reduce<DesktopWindow | undefined>((top, w) => (!top || w.z > top.z ? w : top), undefined);
}

export function windowsReducer(state: WindowsState, action: WindowAction): WindowsState {
  switch (action.type) {
    case 'open': {
      // the same content never opens twice: bring the existing window back instead
      const existing = state.windows.find((w) => w.key === action.key && !w.closing);
      if (existing)
        return raise(state, existing.id, { minimised: false, item: action.item ?? existing.item });
      // centred, each new window a step down and right of those already open
      const { width, height, scale } = action.viewport;
      const offset = state.windows.filter((w) => !w.closing).length * CASCADE * scale;
      const window: DesktopWindow = {
        id: state.nextId,
        key: action.key,
        item: action.item,
        x: (width - Math.min(980 * scale, width * 0.92)) / 2 + offset,
        y: Math.max(46 * scale, height * 0.07) + offset,
        z: state.nextZ,
        minimised: false,
        full: false,
        closing: false,
        origin: action.origin,
      };
      return { windows: [...state.windows, window], nextId: state.nextId + 1, nextZ: state.nextZ + 1 };
    }
    case 'focus':
      return raise(state, action.id);
    case 'close':
      return update(state, action.id, { closing: true });
    case 'remove':
      return { ...state, windows: state.windows.filter((w) => w.id !== action.id) };
    case 'minimise':
      return update(state, action.id, { minimised: true });
    case 'restore':
      return raise(state, action.id, { minimised: false });
    case 'toggleFull': {
      const w = state.windows.find((x) => x.id === action.id);
      return w ? raise(state, action.id, { full: !w.full }) : state;
    }
    case 'move':
      return update(state, action.id, { x: action.x, y: action.y });
    case 'resize':
      return update(state, action.id, action.rect);
    case 'closeTop': {
      const top = frontWindow(state.windows);
      return top ? update(state, top.id, { closing: true }) : state;
    }
  }
}
