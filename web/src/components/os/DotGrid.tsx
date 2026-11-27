'use client';

import { uiScale } from '@/lib/ui-scale';
import { useEffect, useRef } from 'react';

const GAP = 22;
const CURSOR_REACH = 260;

/**
 * Full-screen dot grid behind the page: a slow brightness wave, dots that light up and move
 * away from the cursor, parallax on scroll, and a soft ripple whose strength follows scroll speed.
 */
export function DotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(devicePixelRatio, 2);
    let width = 0;
    let height = 0;
    // spacing and dot size follow the page scale
    let scale = 1;
    let gap = GAP;
    const resize = () => {
      scale = uiScale();
      gap = GAP * scale;
      width = canvas.width = innerWidth * dpr;
      height = canvas.height = innerHeight * dpr;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
    };
    resize();

    const pointer = { x: -1e4, y: -1e4, targetX: -1e4, targetY: -1e4 };
    const onPointer = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
    };

    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let lastScrollY = scrollY;
    let scrollVelocity = 0;
    let rippleStrength = 0;
    let frame = 0;

    const draw = (t: number) => {
      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;
      ctx.clearRect(0, 0, width, height);
      const offset = (scrollY * 0.25) % gap;
      const seconds = t / 1000;

      const scrolled = scrollY - lastScrollY;
      lastScrollY = scrollY;
      scrollVelocity += (scrolled - scrollVelocity) * 0.2;
      rippleStrength = calm.matches
        ? 0
        : Math.max(rippleStrength * 0.94, Math.min(1, Math.abs(scrollVelocity) / 40));

      for (let gy = -gap; gy < innerHeight + gap; gy += gap) {
        for (let gx = 0; gx < innerWidth + gap; gx += gap) {
          const py = gy - offset;
          const dx = gx - pointer.x;
          const dy = py - pointer.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          const wave = 0.5 + 0.5 * Math.sin(gx * 0.012 + gy * 0.009 + seconds * 0.6);
          const near = Math.max(0, 1 - distance / (CURSOR_REACH * scale));
          const ripple = rippleStrength > 0.01 ? Math.sin(py * 0.045 - seconds * 9) * rippleStrength : 0;
          const alpha = 0.06 + wave * 0.05 + near * 0.55 + Math.max(0, ripple) * 0.22;
          const radius = (0.7 + near * 1.3) * scale * dpr;
          ctx.fillStyle = `rgba(255,255,255,${Math.min(1, alpha)})`;
          ctx.beginPath();
          ctx.arc(
            (gx - (dx / distance) * near * 6) * dpr,
            (py - (dy / distance) * near * 6 + ripple * 3) * dpr,
            radius,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    addEventListener('resize', resize);
    addEventListener('pointermove', onPointer);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
      data-testid="dot-grid"
    />
  );
}
