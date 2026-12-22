'use client';

import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { useErdViewport } from './useErdViewport';

const DRAG_THRESHOLD = 4;

type Viewport = Pick<ReturnType<typeof useErdViewport>, 'viewRef' | 'setView' | 'zoomAt'>;

/** Pointer handlers of the diagram: drag to pan, pinch to zoom, hover to highlight, click to select. */
export function useErdGestures(
  { viewRef, setView, zoomAt }: Viewport,
  onHover: (tables: string[] | null) => void,
  onSelect: (table: string | null) => void,
) {
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{
    sx: number;
    sy: number;
    vx: number;
    vy: number;
    moved: boolean;
    table: string | null;
  } | null>(null);
  const pinch = useRef<{ distance: number; k: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const pointerDistance = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button > 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (pointers.current.size === 1) {
      const tableEl = (e.target as Element).closest('[data-table]');
      drag.current = {
        sx: e.clientX,
        sy: e.clientY,
        vx: viewRef.current.x,
        vy: viewRef.current.y,
        moved: false,
        table: tableEl?.getAttribute('data-table') ?? null,
      };
    } else if (pointers.current.size === 2) {
      pinch.current = { distance: pointerDistance(), k: viewRef.current.k };
      if (drag.current) drag.current.moved = true;
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const r = e.currentTarget.getBoundingClientRect();
      if (a && b) {
        const target = (pinch.current.k * pointerDistance()) / pinch.current.distance;
        zoomAt(target / viewRef.current.k, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      }
      return;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      d.moved = true;
      setDragging(true);
      onHover(null);
    }
    if (d.moved) setView((v) => ({ ...v, x: d.vx + dx, y: d.vy + dy }));
  };

  const onPointerEnd = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    const d = drag.current;
    if (pointers.current.size === 0 && d) {
      if (!d.moved && e.type === 'pointerup') onSelect(d.table);
      drag.current = null;
      setDragging(false);
    }
  };

  const onPointerOver = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (drag.current?.moved) return;
    const name = (e.target as Element).closest('[data-table]')?.getAttribute('data-table');
    if (name) onHover([name]);
  };

  const onPointerOut = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (drag.current?.moved) return;
    const from = (e.target as Element).closest('[data-table]');
    if (from && !(e.relatedTarget instanceof Node && from.contains(e.relatedTarget))) onHover(null);
  };

  const handlers = {
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
    onPointerOver,
    onPointerOut,
  };

  return { dragging, handlers };
}
