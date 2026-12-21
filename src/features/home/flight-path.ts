// Curves of the plane in screen coordinates (D-22). Free of DOM access so that node can test it.
import { clamp } from './flight-math.ts';
import type { Point } from './flight-types.ts';

export type Curve = [Point, Point, Point, Point];

export interface View {
  vw: number;
  vh: number;
  /** Height of the header: the plane flies below it. */
  hh: number;
}

/** A point nearer to the edge than this counts as out of view. */
export const EDGE = 24;

export function isVisible(p: Point, v: View): boolean {
  return p.x >= EDGE && p.x <= v.vw - EDGE && p.y >= v.hh + EDGE && p.y <= v.vh - EDGE;
}

/** The point of the visible area nearest to `p`. */
export function nearestVisible(p: Point, v: View): Point {
  return {
    x: clamp(p.x, EDGE, Math.max(EDGE, v.vw - EDGE)),
    y: clamp(p.y, v.hh + EDGE, Math.max(v.hh + EDGE, v.vh - EDGE)),
  };
}

const keepInView = (p: Point, v: View): Point => ({
  x: clamp(p.x, 0, v.vw),
  y: clamp(p.y, v.hh, v.vh),
});

/**
 * One curve from `from` to `to`, both inside the view, that never leaves it. When both lie on the same
 * side of the screen it swings towards the middle; otherwise it is a gentle arc.
 */
export function flightCurve(from: Point, to: Point, v: View): Curve {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const mid = v.vw / 2;
  let c1: Point;
  let c2: Point;
  if ((from.x - mid) * (to.x - mid) > 0) {
    const dir = (from.x + to.x) / 2 < mid ? 1 : -1;
    const swing = clamp(Math.abs(dy) * 0.5 + 80, 80, v.vw * 0.4) * dir;
    c1 = { x: from.x + swing, y: from.y + dy * 0.2 };
    c2 = { x: to.x + swing, y: to.y - dy * 0.2 };
  } else {
    const lift = clamp(Math.abs(dx) * 0.15, 30, v.vh * 0.12);
    c1 = { x: from.x + dx * 0.35, y: from.y + dy * 0.1 - lift };
    c2 = { x: from.x + dx * 0.65, y: to.y - dy * 0.1 - lift };
  }
  return [{ x: from.x, y: from.y }, keepInView(c1, v), keepInView(c2, v), { x: to.x, y: to.y }];
}

/** A curve that comes in from outside the screen, on `side`, and ends at `to`. */
export function entryCurve(to: Point, side: 'left' | 'right', v: View): Curve {
  const dir = side === 'left' ? 1 : -1;
  const startX = side === 'left' ? -160 : v.vw + 160;
  const dist = Math.abs(to.x - startX);
  const y0 = clamp(to.y - 10, v.hh + 30, Math.max(v.hh + 30, v.vh - 140));
  const lift = clamp(Math.min(v.vh * 0.2, v.vh - 100 - to.y), 40, 170);
  return [
    { x: startX, y: y0 },
    { x: startX + dir * dist * 0.35, y: y0 + lift },
    { x: to.x - dir * dist * 0.3, y: to.y + lift * 0.85 },
    { x: to.x, y: to.y },
  ];
}
