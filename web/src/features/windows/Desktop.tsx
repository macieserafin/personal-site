'use client';

import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { WindowLights } from '@/components/ui/WindowLights';
import { useSpotlight } from '@/features/spotlight/SpotlightProvider';
import { useTerminal } from '@/features/terminal/TerminalProvider';
import { windowMeta } from './metadata';
import styles from './Window.module.css';
import { WindowContent } from './WindowContent';
import { frontWindow, type DesktopWindow as WindowState } from './state';
import { uiScale } from '@/lib/ui-scale';
import { useCompactLayout } from '@/hooks/useCompactLayout';
import { WindowResize } from './WindowResize';
import { useWindowActions, useWindows } from './WindowsProvider';

const MENUBAR = 30;
const CLOSE_MS = 300;

/** Every floating window: project details, README, certificate, game page. */
export function Desktop() {
  const { windows } = useWindows();
  const { open: terminalOpen } = useTerminal();
  const { open: spotlightOpen } = useSpotlight();
  const top = frontWindow(windows);
  const compact = useCompactLayout();

  // one layer for all windows, so their own z-order never climbs above the dock or the terminal
  return (
    <div
      className={styles.layer}
      data-os-layer={top ? 'window' : undefined}
      inert={compact && (terminalOpen || spotlightOpen)}
    >
      {windows.map((w) => (
        <DesktopWindow key={w.id} window={w} isTop={w.id === top?.id} phone={compact} />
      ))}
    </div>
  );
}

type DesktopWindowProps = { window: WindowState; isTop: boolean; phone: boolean };

/** Memoised: the terminal and Spotlight opening, or another window moving, leave a window as it is. */
const DesktopWindow = memo(function DesktopWindow({ window: w, isTop, phone }: DesktopWindowProps) {
  const { close, remove, focus, minimise, toggleFull, move, resize } = useWindowActions();
  const ref = useRef<HTMLDivElement>(null);
  const meta = windowMeta(w.key, w.item);
  const imageRatio = meta?.imageRatio;
  const full = w.full && !imageRatio;
  const [imageMoved, setImageMoved] = useState(false);
  // after a restore from the dock the window flies back up instead of growing out of a button
  const [wasMinimised, setWasMinimised] = useState(false);
  if (w.minimised && !wasMinimised) setWasMinimised(true);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  // remove after the closing animation; a timer, because with reduced motion no animation ever ends
  useEffect(() => {
    if (!w.closing) return;
    const timer = setTimeout(() => remove(w.id), CLOSE_MS);
    return () => clearTimeout(timer);
  }, [w.closing, w.id, remove]);

  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button > 0 || full || (phone && !imageRatio)) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = {
      dx: e.clientX - (ref.current?.offsetLeft ?? w.x),
      dy: e.clientY - (ref.current?.offsetTop ?? w.y),
    };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const width = ref.current?.offsetWidth ?? 600;
    // keep enough of the title bar on screen to grab it again
    const s = uiScale();
    const x = Math.min(innerWidth - 120 * s, Math.max(120 * s - width, e.clientX - d.dx));
    const y = Math.min(innerHeight - 40 * s, Math.max(MENUBAR * s, e.clientY - d.dy));
    if (imageRatio && !imageMoved) setImageMoved(true);
    move(w.id, x, y);
  };
  const endDrag = () => {
    drag.current = null;
  };

  if (!meta) return null;

  // vectors for the grow-in (from the opening element) and minimise (into the dock) animations
  const s = uiScale();
  const width = w.width ?? Math.min(980 * s, innerWidth * 0.92);
  const origin = w.origin
    ? `calc(${w.origin.x}px - var(--window-left)) calc(${w.origin.y}px - var(--window-top-position))`
    : '50% 30%';
  const toDock = { x: innerWidth / 2 - (w.x + width / 2), y: innerHeight - 40 * s - (w.y + 200 * s) };
  const state = w.closing ? 'closing' : w.minimised ? 'minimised' : wasMinimised ? 'restored' : 'open';
  const useStoredPosition = !imageRatio || imageMoved || w.width !== undefined;

  return (
    <div
      ref={ref}
      className={styles.window}
      data-testid="window"
      data-window-id={w.id}
      data-window-key={w.key}
      inert={phone && !isTop}
      aria-modal={(phone && isTop) || undefined}
      data-top={isTop || undefined}
      data-full={full}
      data-image={!!imageRatio || undefined}
      data-image-controls={meta.imageControls || undefined}
      data-resized={w.width !== undefined || undefined}
      data-state={state}
      role="dialog"
      aria-labelledby={`window-title-${w.id}`}
      tabIndex={-1}
      style={
        {
          '--window-x': useStoredPosition ? `${w.x}px` : undefined,
          '--window-y': useStoredPosition ? `${w.y}px` : undefined,
          '--window-left': imageRatio ? undefined : `${w.x}px`,
          '--window-top-position': imageRatio ? undefined : `${w.y}px`,
          '--image-ratio': imageRatio,
          zIndex: w.z,
          transformOrigin: origin,
          '--window-width': w.width === undefined ? undefined : `${w.width}px`,
          '--window-height': w.height === undefined ? undefined : `${w.height}px`,
          '--dock-x': imageRatio
            ? 'calc(50vw - var(--window-left) - var(--image-width) / 2)'
            : `${toDock.x}px`,
          '--dock-y': imageRatio
            ? 'calc(100dvh - 40px - var(--window-top-position) - var(--image-height) / 2)'
            : `${toDock.y}px`,
        } as CSSProperties
      }
      onPointerDownCapture={() => !isTop && focus(w.id)}
    >
      <div
        className={`tb ${styles.titlebar}`}
        data-testid="window-titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={() => !phone && !imageRatio && toggleFull(w.id)}
      >
        {phone ? (
          <button
            type="button"
            className="compact-close"
            aria-label="Back"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => close(w.id)}
          >
            ‹ Back
          </button>
        ) : (
          <WindowLights
            onClose={() => close(w.id)}
            onMinimise={() => minimise(w.id)}
            onFull={() => toggleFull(w.id)}
            showFull={!imageRatio}
            showMinimise={!phone}
          />
        )}
        <span id={`window-title-${w.id}`} data-testid="window-title">
          {meta.title}
        </span>
      </div>
      <div className={styles.body} data-testid="window-body">
        <WindowContent windowKey={w.key} item={w.item} />
      </div>
      {!full && (!phone || imageRatio) && !w.minimised && !w.closing && (
        <WindowResize windowRef={ref} onResize={(rect) => resize(w.id, rect)} imageRatio={imageRatio} />
      )}
    </div>
  );
});
