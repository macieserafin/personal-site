/**
 * Contributions as a canvas terrain: flat it is the familiar calendar, tilted every day rises by its
 * count. Drag to turn it, point or use the arrow keys to read a day.
 *
 * Adapted from "Activity Terrain" by @dorianbaffier, Kokonut UI (https://kokonutui.com), MIT License,
 * Copyright (c) 2025 kokonutUI - see terrain.LICENSE.txt.
 */
import { dayAt } from '@/lib/activity';
import { uiScale } from '@/lib/ui-scale';

const DAYS = 7;
const GAP = 0.18;
/** tallest column, in cells */
const MAX_HEIGHT = 3.2;
const DEG = Math.PI / 180;
const PITCH_TERRAIN = 56 * DEG;
const YAW_TERRAIN = 18 * DEG;
const YAW_LIMIT = 38 * DEG;
const PITCH_LIMIT = 66 * DEG;
/** drag, radians per px */
const DRAG_YAW = 0.32 * DEG;
const DRAG_PITCH = 0.36 * DEG;
/** a flick keeps spinning and slows on this half-life, seconds */
const SPIN_HALF_LIFE = 0.16;
const SPIN_IN = (YAW_TERRAIN * Math.LN2) / SPIN_HALF_LIFE;
/** critically damped springs (no overshoot), per second squared */
const PITCH_STIFFNESS = 140;
const EDGE_STIFFNESS = 180;
const BUMP_STIFFNESS = 400;
const BUMP = 0.45;
/** columns rise in a wave from where you grabbed; the far end lags by this share of the rise */
const WAVE = 0.7;
const PADDING = 10;
const REST = 0.0005;
const ROW_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', ''];

export type Cell = { index: number; col: number; row: number; count: number; level: number; date: Date };
type Column = Cell & { height: number };
type Pose = { yaw: number; pitch: number; scale: number; cx: number; cy: number; lift: number };
type Point = [number, number];
type Rgb = [number, number, number];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** resistance past an edge: the further out, the less it moves */
function rubber(value: number, min: number, max: number) {
  if (value < min) return min - 0.18 * (1 - Math.exp((value - min) / 0.18));
  if (value > max) return max + 0.18 * (1 - Math.exp((max - value) / 0.18));
  return value;
}

function buildColumns(days: number[], end: string): Column[] {
  // rows run Monday to Sunday
  const offset = (dayAt(0, days.length, end).getUTCDay() + 6) % 7;
  const max = Math.max(1, ...days);
  return days.map((count, index) => {
    const slot = index + offset;
    const norm = count / max;
    return {
      index,
      col: Math.floor(slot / DAYS),
      row: slot % DAYS,
      count,
      level: count === 0 ? 0 : Math.ceil(norm * 4),
      height: 0.06 + norm ** 0.85 * MAX_HEIGHT,
      date: dayAt(index, days.length, end),
    };
  });
}

function hexToRgb(value: string): Rgb {
  const n = Number.parseInt(value.trim().replace('#', ''), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const shade = ([r, g, b]: Rgb, amount: number) =>
  `rgb(${Math.round(r * (1 - amount))},${Math.round(g * (1 - amount))},${Math.round(b * (1 - amount))})`;

function project(pose: Pose, x: number, y: number, z: number): Point {
  const cos = Math.cos(pose.yaw);
  const sin = Math.sin(pose.yaw);
  const xr = x * cos - z * sin;
  const zr = x * sin + z * cos;
  return [
    pose.cx + xr * pose.scale,
    pose.cy + (zr * Math.cos(pose.pitch) - y * Math.sin(pose.pitch)) * pose.scale,
  ];
}

/** the faces of one column that point at the camera, top last */
function visibleFaces(pose: Pose, x0: number, z0: number, h: number) {
  const x1 = x0 + 1 - GAP;
  const z1 = z0 + 1 - GAP;
  const p = (x: number, y: number, z: number) => project(pose, x, y, z);
  const faces: { points: Point[]; tone: number }[] = [];
  const sin = Math.sin(pose.yaw);
  if (h > 0.02 && pose.pitch > 0.01) {
    const z = Math.cos(pose.yaw) > 0 ? z1 : z0;
    faces.push({ points: [p(x0, 0, z), p(x1, 0, z), p(x1, h, z), p(x0, h, z)], tone: 0.22 });
    if (Math.abs(sin) > 0.001) {
      const x = sin > 0 ? x1 : x0;
      faces.push({ points: [p(x, 0, z0), p(x, 0, z1), p(x, h, z1), p(x, h, z0)], tone: 0.38 });
    }
  }
  faces.push({ points: [p(x0, h, z0), p(x1, h, z0), p(x1, h, z1), p(x0, h, z1)], tone: 0 });
  return faces;
}

function inside(points: Point[], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]!;
    const [xj, yj] = points[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

export type Terrain = {
  setFlat: (flat: boolean) => void;
  destroy: () => void;
};

export function createTerrain(
  canvas: HTMLCanvasElement,
  days: number[],
  end: string,
  events: { onHover: (cell: Cell | null) => void; onFlat: (flat: boolean) => void },
): Terrain {
  const columns = buildColumns(days, end);
  const weeks = (columns.at(-1)?.col ?? 0) + 1;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const style = getComputedStyle(canvas);
  const read = (name: string) => style.getPropertyValue(name);
  const levels = [0, 1, 2, 3, 4].map((l) => hexToRgb(read(`--terrain-${l}`)));
  const accent = hexToRgb(read('--terrain-accent'));
  const labelColour = read('--terrain-text');
  const bumps = new Float64Array(columns.length);
  const bumpSpeeds = new Float64Array(columns.length);

  let yaw = 0;
  let yawSpeed = 0;
  // starts flat; the intro tilts it up once it is on screen
  let pitch = 0;
  let pitchSpeed = 0;
  let pitchTarget = PITCH_TERRAIN;
  let hovered = -1;
  let origin = { col: 0, row: 3 };
  let width = 0;
  let height = 0;
  let dpr = 1;
  let drag: null | {
    id: number;
    x: number;
    y: number;
    yaw: number;
    pitch: number;
    moved: boolean;
    samples: { t: number; x: number; y: number }[];
  } = null;
  let raf = 0;
  let last = 0;
  let onScreen = false;
  let visible = false;
  let started = false;

  /** the rise travels as a wave out from the origin */
  const columnHeight = (c: Column, lift: number) => {
    const d = Math.hypot(c.col - origin.col, c.row - origin.row) / Math.hypot(weeks, DAYS);
    return c.height * easeOut(clamp(lift * (1 + WAVE) - d * WAVE, 0, 1)) + bumps[c.index]!;
  };

  /** fits the whole board, at its current turn and tilt, into the canvas */
  const currentPose = (): Pose => {
    const lift = clamp(pitch / PITCH_TERRAIN, 0, 1.2);
    const probe: Pose = { yaw, pitch, scale: 1, cx: 0, cy: 0, lift };
    const xs: number[] = [];
    const ys: number[] = [];
    for (const x of [0, weeks]) {
      for (const z of [0, DAYS]) {
        for (const y of [0, MAX_HEIGHT * Math.min(lift, 1)]) {
          const [px, py] = project(probe, x - weeks / 2, y, z - DAYS / 2);
          xs.push(px);
          ys.push(py);
        }
      }
    }
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const padding = PADDING * uiScale();
    const scale = Math.min((width - padding * 2) / (maxX - minX), (height - padding * 2) / (maxY - minY));
    return {
      ...probe,
      scale,
      cx: width / 2 - ((minX + maxX) / 2) * scale,
      cy: height / 2 - ((minY + maxY) / 2) * scale + 6,
    };
  };

  /** back to front */
  const ordered = (p: Pose) => {
    const sin = Math.sin(p.yaw);
    const cos = Math.cos(p.yaw);
    const depth = (c: Column) => (c.col + 0.5 - weeks / 2) * sin + (c.row + 0.5 - DAYS / 2) * cos;
    return [...columns].sort((a, b) => depth(a) - depth(b));
  };

  const facesOf = (p: Pose, c: Column) =>
    visibleFaces(p, c.col - weeks / 2, c.row - DAYS / 2, columnHeight(c, p.lift));

  const drawLabels = (ctx: CanvasRenderingContext2D, p: Pose) => {
    // labels lie on the ground, so they fade out as the terrain rises
    const alpha = clamp(1 - p.lift * 1.6, 0, 1);
    if (alpha === 0) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = labelColour;
    ctx.font = `${11 * uiScale()}px ${style.fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    let month = -1;
    for (const c of columns) {
      if (c.row !== 0 && c.index !== 0) continue;
      const m = c.date.getUTCMonth();
      if (m !== month && c.col < weeks - 1) {
        month = m;
        const [x, y] = project(p, c.col - weeks / 2, 0, -0.75 - DAYS / 2);
        ctx.fillText(c.date.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }), x, y);
      }
    }
    ctx.textAlign = 'right';
    ROW_LABELS.forEach((label, row) => {
      const [x, y] = project(p, -0.35 - weeks / 2, 0, row + 0.4 - DAYS / 2);
      ctx.fillText(label, x, y);
    });
    ctx.globalAlpha = 1;
  };

  const draw = () => {
    const ctx = canvas.getContext('2d');
    if (!ctx || !width) return;
    const p = currentPose();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawLabels(ctx, p);
    ctx.lineJoin = 'round';
    for (const c of ordered(p)) {
      const colour = c.index === hovered ? accent : levels[c.level]!;
      for (const face of facesOf(p, c)) {
        ctx.beginPath();
        face.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        const fill = shade(colour, face.tone);
        ctx.fillStyle = fill;
        ctx.fill();
        // a hairline in the same colour closes the seams between faces
        ctx.strokeStyle = fill;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  };

  const hitTest = (x: number, y: number): Column | null => {
    const p = currentPose();
    const list = ordered(p);
    for (let i = list.length - 1; i >= 0; i--) {
      if (facesOf(p, list[i]!).some((face) => inside(face.points, x, y))) return list[i]!;
    }
    return null;
  };

  const spring = (value: number, speed: number, target: number, stiffness: number, dt: number) =>
    speed + ((target - value) * stiffness - speed * 2 * Math.sqrt(stiffness)) * dt;

  /** advances the animation; returns how much is still moving */
  const step = (dt: number) => {
    let energy = 0;
    if (!drag) {
      yawSpeed *= 0.5 ** (dt / SPIN_HALF_LIFE);
      // flat is always square on; past the edges it is pulled back
      const target = pitchTarget === 0 ? 0 : clamp(yaw, -YAW_LIMIT, YAW_LIMIT);
      if (target !== yaw) yawSpeed = spring(yaw, yawSpeed, target, EDGE_STIFFNESS, dt);
      yaw += yawSpeed * dt;
      pitchSpeed = spring(pitch, pitchSpeed, pitchTarget, PITCH_STIFFNESS, dt);
      pitch += pitchSpeed * dt;
      energy = Math.max(
        Math.abs(yawSpeed),
        Math.abs(target - yaw),
        Math.abs(pitchSpeed),
        Math.abs(pitchTarget - pitch),
      );
    }
    for (let i = 0; i < bumps.length; i++) {
      const target = i === hovered && pitch > 0.1 ? BUMP : 0;
      bumpSpeeds[i] = spring(bumps[i]!, bumpSpeeds[i]!, target, BUMP_STIFFNESS, dt);
      bumps[i] = bumps[i]! + bumpSpeeds[i]! * dt;
      energy = Math.max(energy, Math.abs(bumpSpeeds[i]!) * 0.1, Math.abs(target - bumps[i]!));
    }
    return energy;
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    const energy = step(dt);
    draw();
    if ((drag || energy > REST) && visible) raf = requestAnimationFrame(tick);
    else last = 0;
  };

  const wake = () => {
    if (reduceMotion) {
      // no travel: everything lands where it is going
      if (!drag) {
        pitch = pitchTarget;
        yaw = pitchTarget === 0 ? 0 : clamp(yaw, -YAW_LIMIT, YAW_LIMIT);
      }
      pitchSpeed = yawSpeed = 0;
      draw();
    } else if (!raf && visible) {
      raf = requestAnimationFrame(tick);
    }
  };

  /** swings round from straight on as it tilts up */
  const turnIn = () => {
    if (Math.abs(yaw) > 2 * DEG) return;
    if (reduceMotion) yaw = YAW_TERRAIN;
    else yawSpeed = SPIN_IN;
  };

  const hover = (c: Column | null) => {
    const index = c ? c.index : -1;
    if (index === hovered) return;
    hovered = index;
    events.onHover(c);
    wake();
  };

  const local = (e: PointerEvent): Point => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    const c = hitTest(...local(e));
    if (c) origin = { col: c.col, row: c.row };
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      moved: false,
      samples: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
    };
    yawSpeed = pitchSpeed = 0;
    hover(c);
    wake();
  };

  const onMove = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) {
      if (e.pointerType === 'mouse') hover(hitTest(...local(e)));
      return;
    }
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.moved ||= Math.hypot(dx, dy) > 4;
    if (!drag.moved) return;
    yaw = rubber(drag.yaw + dx * DRAG_YAW, -YAW_LIMIT, YAW_LIMIT);
    pitch = rubber(drag.pitch + dy * DRAG_PITCH, 0, PITCH_LIMIT);
    drag.samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    if (drag.samples.length > 5) drag.samples.shift();
    wake();
  };

  const onUp = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { moved, samples } = drag;
    drag = null;
    if (moved) {
      // velocity from the last few samples, px per second
      const first = samples[0]!;
      const final = samples.at(-1)!;
      const dt = Math.max((final.t - first.t) / 1000, 0.016);
      const recent = e.timeStamp - final.t < 80;
      yawSpeed = recent ? ((final.x - first.x) / dt) * DRAG_YAW : 0;
      pitchSpeed = recent ? ((final.y - first.y) / dt) * DRAG_PITCH : 0;
      // land on whichever view the throw is heading for
      const flat = pitch + pitchSpeed * 0.15 < PITCH_TERRAIN / 2;
      pitchTarget = flat ? 0 : PITCH_TERRAIN;
      events.onFlat(flat);
    }
    wake();
  };

  const onLeave = (e: PointerEvent) => {
    if (!drag && e.pointerType === 'mouse') hover(null);
  };

  const onKey = (e: KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    const current = columns[hovered] ?? columns.at(-1)!;
    const next = columns.find((c) => c.col === current.col + move[0] && c.row === current.row + move[1]);
    hover(next ?? current);
  };

  const onBlur = () => {
    if (!drag) hover(null);
  };

  const listening = new AbortController();
  const { signal } = listening;
  canvas.addEventListener('pointerdown', onDown, { signal });
  canvas.addEventListener('pointermove', onMove, { signal });
  canvas.addEventListener('pointerup', onUp, { signal });
  canvas.addEventListener('pointercancel', onUp, { signal });
  canvas.addEventListener('lostpointercapture', onUp, { signal });
  canvas.addEventListener('pointerleave', onLeave, { signal });
  canvas.addEventListener('keydown', onKey, { signal });
  canvas.addEventListener('blur', onBlur, { signal });

  const resize = new ResizeObserver(([entry]) => {
    if (!entry) return;
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    draw();
  });
  resize.observe(canvas);

  const updateVisibility = () => {
    visible = onScreen && !document.hidden;
    if (visible) {
      if (!started) {
        started = true;
        if (pitchTarget > 0) turnIn();
      }
      wake();
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }
  };
  const intersection = new IntersectionObserver(
    ([entry]) => {
      onScreen = !!entry?.isIntersecting;
      updateVisibility();
    },
    { threshold: 0.35 },
  );
  intersection.observe(canvas);
  document.addEventListener('visibilitychange', updateVisibility);

  return {
    setFlat(flat) {
      origin = { col: flat ? weeks : 0, row: 3 };
      pitchTarget = flat ? 0 : PITCH_TERRAIN;
      yawSpeed = 0;
      if (!flat) turnIn();
      wake();
    },
    destroy() {
      listening.abort();
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
      cancelAnimationFrame(raf);
    },
  };
}
