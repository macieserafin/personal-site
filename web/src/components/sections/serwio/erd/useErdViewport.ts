'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Diagram } from '@/lib/erd/geometry';

export type View = { k: number; x: number; y: number };

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** Pan and zoom of the diagram: fits it to the canvas and zooms on the buttons and Ctrl/⌘ + wheel. */
export function useErdViewport(bounds: Diagram['bounds'], full: boolean) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  useLayoutEffect(() => {
    viewRef.current = view;
  }, [view]);

  const zoomAt = useCallback((factor: number, cx: number, cy: number) => {
    const { k, x, y } = viewRef.current;
    const next = clamp(k * factor, MIN_ZOOM, MAX_ZOOM);
    const r = next / k;
    setView({ k: next, x: cx - (cx - x) * r, y: cy - (cy - y) * r });
  }, []);

  const fit = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return;
    const { x, y, w, h } = bounds;
    const k = clamp(Math.min((r.width - 56) / w, (r.height - 96) / h), MIN_ZOOM, MAX_ZOOM);
    setView({ k, x: (r.width - w * k) / 2 - x * k, y: (r.height - h * k) / 2 - y * k + 18 });
  }, [bounds]);

  const zoomCentre = (factor: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (r) zoomAt(factor, r.width / 2, r.height / 2);
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const sizes = new ResizeObserver(() => {
      clearTimeout(debounce);
      debounce = setTimeout(fit, 150);
    });
    sizes.observe(svg);
    // plain wheel scrolls the page; only Ctrl/⌘ + wheel (and trackpad pinch) zooms
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    fit();
    return () => {
      clearTimeout(debounce);
      sizes.disconnect();
      svg.removeEventListener('wheel', onWheel);
    };
  }, [fit, zoomAt]);

  // the canvas changes size with full screen
  useEffect(() => {
    requestAnimationFrame(fit);
  }, [full, fit]);

  return { svgRef, view, viewRef, setView, zoomAt, zoomCentre, fit };
}
