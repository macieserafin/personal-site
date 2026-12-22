'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { uiScale } from '@/lib/ui-scale';
import { resizeImageWindow, resizeWindowRect, type ResizeEdge } from './resize';
import type { WindowRect } from './state';
import styles from './WindowResize.module.css';

const EDGES: ResizeEdge[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
const MIN_SIZE = { width: 360, height: 240 };
const MIN_EMBEDDED_SIZE = { width: 560, height: 360 };
const KEYS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
} as const;

export function useEmbeddedWindowSize() {
  const [size, setSize] = useState<Pick<WindowRect, 'width' | 'height'>>();
  const style = size
    ? ({ '--window-width': `${size.width}px`, '--window-height': `${size.height}px` } as CSSProperties)
    : undefined;
  return { style, resized: !!size, setSize };
}

export function WindowResize({
  windowRef,
  onResize,
  embedded = false,
  imageRatio,
}: {
  windowRef: RefObject<HTMLDivElement | null>;
  onResize: (rect: WindowRect) => void;
  embedded?: boolean;
  imageRatio?: number;
}) {
  const gesture = useRef<{ pointer: number; startX: number; startY: number; rect: WindowRect } | null>(null);

  const measure = (): WindowRect | null => {
    const element = windowRef.current;
    if (!element) return null;
    return {
      x: embedded ? element.getBoundingClientRect().left : element.offsetLeft,
      y: embedded ? 0 : element.offsetTop,
      width: element.offsetWidth,
      height: element.offsetHeight,
    };
  };

  const changeSize = (rect: WindowRect, edge: ResizeEdge, dx: number, dy: number) => {
    const scale = uiScale();
    if (imageRatio) {
      onResize(
        resizeImageWindow(rect, imageRatio, dx, dy, Math.min(rect.width, 224 * scale), {
          width: Math.max(rect.width, innerWidth - rect.x),
          height: Math.max(rect.height, innerHeight - rect.y),
        }),
      );
      return;
    }
    const minimum = embedded ? MIN_EMBEDDED_SIZE : MIN_SIZE;
    const min = {
      width: Math.min(rect.width, minimum.width * scale),
      height: Math.min(rect.height, minimum.height * scale),
    };
    onResize(
      resizeWindowRect(rect, edge, dx, dy, min, {
        left: Math.min(0, rect.x),
        top: Math.min(30 * scale, rect.y),
        right: Math.max(innerWidth, rect.x + rect.width),
        bottom: Math.max(innerHeight, rect.y + rect.height),
      }),
    );
  };

  const resizeWithKeys = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!Object.hasOwn(KEYS, e.key)) return;
    const rect = measure();
    if (!rect) return;
    e.preventDefault();
    const [x, y] = KEYS[e.key as keyof typeof KEYS];
    changeSize(rect, 'se', x * 24, y * 24);
  };

  return (embedded || imageRatio ? (['se'] as const) : EDGES).map((edge) => {
    const keyboardHandle = edge === 'se';
    return (
      <button
        key={edge}
        type="button"
        className={styles.handle}
        data-edge={edge}
        aria-hidden={!keyboardHandle || undefined}
        aria-label={keyboardHandle ? 'Resize window with arrow keys' : undefined}
        tabIndex={keyboardHandle ? 0 : -1}
        onKeyDown={keyboardHandle ? resizeWithKeys : undefined}
        onPointerDown={(e) => {
          if (e.button !== 0 || gesture.current) return;
          const rect = measure();
          if (!rect) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          gesture.current = { pointer: e.pointerId, startX: e.clientX, startY: e.clientY, rect };
        }}
        onPointerMove={(e) => {
          const start = gesture.current;
          if (start?.pointer !== e.pointerId) return;
          changeSize(start.rect, edge, e.clientX - start.startX, e.clientY - start.startY);
        }}
        onLostPointerCapture={(e) => {
          if (gesture.current?.pointer === e.pointerId) gesture.current = null;
        }}
      />
    );
  });
}
