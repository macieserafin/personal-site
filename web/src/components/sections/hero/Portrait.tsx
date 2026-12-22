'use client';

import { isCompact } from '@/hooks/useCompactLayout';
import { uiScale } from '@/lib/ui-scale';
import { useEffect, useRef, useState } from 'react';
import styles from './Hero.module.css';

type Dot = { tx: number; ty: number; x: number; y: number; b: number; ph: number; rmax: number };

const PUSH_RADIUS = 90;
const INTRO_MS = 1600;

/**
 * Portrait rebuilt from dots sampled from a photo: dots fly in, breathe, and move away from the cursor.
 * Rebuilds whenever the figure changes size, and waits while it has no size (e.g. hidden tab).
 */
export function Portrait() {
  const figureRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dotCount, setDotCount] = useState<number | null>(null);

  useEffect(() => {
    const figure = figureRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!figure || !canvas || !ctx) return;

    const img = new Image();
    img.src = '/portrait-src.png';
    const dpr = Math.min(devicePixelRatio, 2);
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let mx = -1e4;
    let my = -1e4;
    let introStart = 0;
    let visible = true;
    let raf = 0;
    let scale = 1;
    let disposed = false;

    const build = () => {
      if (disposed || !img.complete || !img.naturalWidth) return;
      const rect = figure.getBoundingClientRect();
      scale = uiScale();
      const step = isCompact() ? Math.min(4, Math.max(1.5, rect.width / 52)) : 4.5 * scale;
      const cols = Math.floor(rect.width / step);
      const rows = Math.floor(rect.height / step);
      if (cols < 1 || rows < 1) return;
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      const sample = document.createElement('canvas');
      sample.width = cols;
      sample.height = rows;
      const sctx = sample.getContext('2d');
      if (!sctx) return;
      sctx.drawImage(img, 0, 0, cols, rows);
      const pixels = sctx.getImageData(0, 0, cols, rows).data;
      dots = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const brightness = (pixels[(j * cols + i) * 4] ?? 0) / 255;
          if (brightness < 0.07) continue;
          const tx = (i + 0.5) * step;
          const ty = (j + 0.5) * step;
          dots.push({
            tx,
            ty,
            x: tx + (Math.random() - 0.5) * width * 0.9,
            y: ty + (Math.random() - 0.5) * height * 0.9,
            b: brightness,
            ph: Math.random() * 6.28,
            rmax: step * 0.5,
          });
        }
      }
      setDotCount(dots.length);
      introStart = performance.now();
    };

    const draw = (t: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(draw);
      if (!visible || !dots.length) return;
      const intro = Math.min(1, (t - introStart) / INTRO_MS);
      const ease = 1 - Math.pow(1 - intro, 3);
      const seconds = t / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fff';
      for (const p of dots) {
        let gx = p.tx;
        let gy = p.ty;
        const dx = gx - mx;
        const dy = gy - my;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        let push = 0;
        if (d < PUSH_RADIUS * scale) {
          push = 1 - d / (PUSH_RADIUS * scale);
          gx += (dx / d) * push * 16 * scale;
          gy += (dy / d) * push * 16 * scale;
        }
        const follow = intro < 1 ? 0.08 + 0.1 * ease : 0.18;
        p.x += (gx - p.x) * follow;
        p.y += (gy - p.y) * follow;
        const breathe = 0.88 + 0.12 * Math.sin(seconds * 1.3 + p.ph + p.ty * 0.02);
        const r = p.rmax * Math.pow(p.b, 0.9) * breathe * (1 + push * 0.6);
        ctx.globalAlpha = Math.min(1, 0.25 + p.b * 0.9);
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.35, r), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const onLeave = () => {
      mx = -1e4;
      my = -1e4;
    };
    figure.addEventListener('pointermove', onMove);
    figure.addEventListener('pointerleave', onLeave);

    const visibility = new IntersectionObserver(([entry]) => (visible = entry?.isIntersecting ?? true));
    visibility.observe(figure);

    let lastW = 0;
    let lastH = 0;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const sizes = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width: w, height: h } = entry.contentRect;
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      clearTimeout(debounce);
      debounce = setTimeout(build, dots.length ? 200 : 0);
    });
    sizes.observe(figure);

    img.onload = () => {
      build();
      raf = requestAnimationFrame(draw);
    };

    return () => {
      // the image may still be loading: a stale copy must not start a second drawing loop
      disposed = true;
      img.onload = null;
      cancelAnimationFrame(raf);
      clearTimeout(debounce);
      sizes.disconnect();
      visibility.disconnect();
      figure.removeEventListener('pointermove', onMove);
      figure.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <figure className={styles.portrait} ref={figureRef} aria-label="Portrait of Maciej Serafin made of dots">
      <canvas ref={canvasRef} />
      <figcaption>
        <span>~/me.png</span>
        <span id="pmode">
          {dotCount === null ? '' : `rendered from ${dotCount.toLocaleString('en')} dots`}
        </span>
      </figcaption>
    </figure>
  );
}
