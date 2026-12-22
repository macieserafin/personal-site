'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { isCompact } from '@/hooks/useCompactLayout';
import { uiScale } from '@/lib/ui-scale';
import styles from './Dock.module.css';

const ICON_REACH = 150;
/** biggest icon size, relative to the resting size */
const MAGNIFY = 1.7;
/** time constant of the size easing: lower = snappier */
const EASE_SECONDS = 0.06;

/**
 * Icons of the dock grow towards the pointer, except while `menuOpenRef` holds them still. Returns a function
 * that puts every icon back to its resting size at once.
 */
export function useDockMagnification(
  dockRef: RefObject<HTMLElement | null>,
  menuOpenRef: RefObject<boolean>,
): () => void {
  /** set by the effect, which knows the resting size */
  const snapRef = useRef<() => void>(() => {});

  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    // no magnification for touch screens or reduced motion
    if (matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
    const scale = uiScale();
    const base = (isCompact() ? 32 : 46) * scale;
    const max = base * MAGNIFY;
    const sizes = new Map<HTMLElement, number>();
    let pointerX: number | null = null;
    let frame = 0;
    let last = 0;

    /**
     * Where each icon's centre is when nothing is magnified. Measuring the magnified icons instead feeds back
     * into itself (bigger icons move, so the next move measures them somewhere else) and makes the dock jitter.
     */
    const restCentres = () => {
      const style = getComputedStyle(dock);
      const gap = parseFloat(style.columnGap) || 0;
      const items = [...dock.children].filter(
        (el): el is HTMLElement => el instanceof HTMLElement && getComputedStyle(el).position !== 'absolute',
      );
      const widths = items.map((el) => {
        if (el.classList.contains(styles.icon!)) return base;
        const cs = getComputedStyle(el);
        return el.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight);
      });
      const total =
        widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1) + parseFloat(style.paddingLeft) * 2;
      let x = innerWidth / 2 - total / 2 + parseFloat(style.paddingLeft);
      const centres = new Map<HTMLElement, number>();
      items.forEach((el, i) => {
        if (el.classList.contains(styles.icon!)) centres.set(el, x + base / 2);
        x += (widths[i] ?? 0) + gap;
      });
      return centres;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const centres = restCentres();
      let moving = false;
      for (const [icon, centre] of centres) {
        const distance = pointerX === null || menuOpenRef.current ? Infinity : Math.abs(pointerX - centre);
        // cosine fall-off: full size under the pointer, smoothly back to base at ICON_REACH
        const t =
          distance < ICON_REACH * scale ? (Math.cos((Math.PI * distance) / (ICON_REACH * scale)) + 1) / 2 : 0;
        const target = base + (max - base) * t;
        const current = sizes.get(icon) ?? base;
        // frame-rate independent easing towards the target, never past it
        const next = current + (target - current) * (1 - Math.exp(-dt / EASE_SECONDS));
        const settled = Math.abs(target - next) < 0.1;
        const size = settled ? target : next;
        sizes.set(icon, size);
        icon.style.width = icon.style.height = `${size}px`;
        if (!settled) moving = true;
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    snapRef.current = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      pointerX = null;
      for (const icon of dock.querySelectorAll<HTMLElement>(`.${styles.icon}`)) {
        sizes.set(icon, base);
        icon.style.width = icon.style.height = `${base}px`;
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      kick();
    };
    const onLeave = () => {
      pointerX = null;
      kick();
    };
    dock.addEventListener('pointermove', onMove);
    dock.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      dock.removeEventListener('pointermove', onMove);
      dock.removeEventListener('pointerleave', onLeave);
    };
  }, [dockRef, menuOpenRef]);

  return useCallback(() => snapRef.current(), []);
}
