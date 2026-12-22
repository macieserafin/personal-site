/**
 * The maths behind the activity terrain: where each day stands on the board and where it lands on screen.
 * No canvas, DOM or timers.
 *
 * Adapted from "Activity Terrain" by @dorianbaffier, Kokonut UI (https://kokonutui.com), MIT License,
 * Copyright (c) 2025 kokonutUI - see terrain.LICENSE.txt.
 */
import { dayAt } from '@/lib/activity';

export const DAYS = 7;
const GAP = 0.18;
/** tallest column, in cells */
const MAX_HEIGHT = 3.2;
export const DEG = Math.PI / 180;
export const PITCH_TERRAIN = 56 * DEG;
/** columns rise in a wave from where you grabbed; the far end lags by this share of the rise */
const WAVE = 0.7;

export type Cell = { index: number; col: number; row: number; count: number; level: number; date: Date };
export type Column = Cell & { height: number };
export type Pose = { yaw: number; pitch: number; scale: number; cx: number; cy: number; lift: number };
export type Point = [number, number];

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function buildColumns(days: number[], end: string): Column[] {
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

export function project(pose: Pose, x: number, y: number, z: number): Point {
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
export function visibleFaces(pose: Pose, x0: number, z0: number, h: number) {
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

export function inside(points: Point[], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]!;
    const [xj, yj] = points[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** the rise travels as a wave out from the origin */
export function waveHeight(c: Column, weeks: number, origin: { col: number; row: number }, lift: number) {
  const d = Math.hypot(c.col - origin.col, c.row - origin.row) / Math.hypot(weeks, DAYS);
  return c.height * easeOut(clamp(lift * (1 + WAVE) - d * WAVE, 0, 1));
}

/** fits the whole board, at its current turn and tilt, into a width and height */
export function fitPose({
  weeks,
  yaw,
  pitch,
  width,
  height,
  padding,
}: {
  weeks: number;
  yaw: number;
  pitch: number;
  width: number;
  height: number;
  padding: number;
}): Pose {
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
  const scale = Math.min((width - padding * 2) / (maxX - minX), (height - padding * 2) / (maxY - minY));
  return {
    ...probe,
    scale,
    cx: width / 2 - ((minX + maxX) / 2) * scale,
    cy: height / 2 - ((minY + maxY) / 2) * scale + 6,
  };
}

/** back to front */
export function backToFront(columns: Column[], weeks: number, p: Pose): Column[] {
  const sin = Math.sin(p.yaw);
  const cos = Math.cos(p.yaw);
  const depth = (c: Column) => (c.col + 0.5 - weeks / 2) * sin + (c.row + 0.5 - DAYS / 2) * cos;
  return [...columns].sort((a, b) => depth(a) - depth(b));
}
