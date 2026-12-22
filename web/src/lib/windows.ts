import type { WindowKey } from '@/features/windows/keys';

export type WindowRect = { x: number; y: number; width: number; height: number };

export type ResizeEdge = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

export function resizeWindowRect(
  rect: WindowRect,
  edge: ResizeEdge,
  dx: number,
  dy: number,
  min: { width: number; height: number },
  bounds: { left: number; top: number; right: number; bottom: number },
): WindowRect {
  const right = rect.x + rect.width;
  const bottom = rect.y + rect.height;
  const left = edge.includes('w') ? Math.min(right - min.width, Math.max(bounds.left, rect.x + dx)) : rect.x;
  const top = edge.includes('n') ? Math.min(bottom - min.height, Math.max(bounds.top, rect.y + dy)) : rect.y;
  return {
    x: left,
    y: top,
    width: edge.includes('e') ? Math.max(min.width, Math.min(bounds.right, right + dx) - left) : right - left,
    height: edge.includes('s')
      ? Math.max(min.height, Math.min(bounds.bottom, bottom + dy) - top)
      : bottom - top,
  };
}

export function resizeImageWindow(
  rect: WindowRect,
  ratio: number,
  dx: number,
  dy: number,
  minWidth: number,
  available: { width: number; height: number },
): WindowRect {
  const chrome = Math.max(0, rect.height - rect.width / ratio);
  const maxWidth = Math.min(available.width, (available.height - chrome) * ratio);
  // Project the drag onto the diagonal that preserves the image's proportions.
  const slope = 1 / ratio;
  const delta = (dx + dy * slope) / (1 + slope * slope);
  const width = Math.min(maxWidth, Math.max(Math.min(minWidth, maxWidth), rect.width + delta));
  return { ...rect, width, height: width / ratio + chrome };
}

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

export type WindowAction =
  | { type: 'open'; key: WindowKey; item?: string; x: number; y: number; origin: DesktopWindow['origin'] }
  | { type: 'focus' | 'close' | 'remove' | 'minimise' | 'restore' | 'toggleFull'; id: number }
  | { type: 'move'; id: number; x: number; y: number }
  | { type: 'resize'; id: number; rect: WindowRect }
  | { type: 'closeTop' };

export const INITIAL_WINDOWS: WindowsState = { windows: [], nextId: 1, nextZ: 1 };

/** Offset between windows opened one after another. */
export const CASCADE = 28;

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
      const window: DesktopWindow = {
        id: state.nextId,
        key: action.key,
        item: action.item,
        x: action.x,
        y: action.y,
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
