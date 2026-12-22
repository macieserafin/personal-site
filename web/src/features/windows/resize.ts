import type { WindowRect } from './state';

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
