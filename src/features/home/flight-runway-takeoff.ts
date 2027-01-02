import type { FlightGeometry, Point } from './flight-types.ts';

export interface RunwayTakeoffFrame {
  x: number;
  y: number;
  alt: number;
  face: -1;
  tilt: number;
}

/** Normalized takeoff progress where the jet rotates and lifts off the runway (~2/3 into the run). */
export const RUNWAY_LIFTOFF_T = 0.66;
const TURN_U = 0.14;

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);

function cubicPoint(P: [Point, Point, Point, Point], t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * u * P[0].x + 3 * u * u * t * P[1].x + 3 * u * t * t * P[2].x + t * t * t * P[3].x,
    y: u * u * u * P[0].y + 3 * u * u * t * P[1].y + 3 * u * t * t * P[2].y + t * t * t * P[3].y,
  };
}

function cubicSlope(P: [Point, Point, Point, Point], t: number): Point {
  const u = 1 - t;
  return {
    x: 3 * u * u * (P[1].x - P[0].x) + 6 * u * t * (P[2].x - P[1].x) + 3 * t * t * (P[3].x - P[2].x),
    y: 3 * u * u * (P[1].y - P[0].y) + 6 * u * t * (P[2].y - P[1].y) + 3 * t * t * (P[3].y - P[2].y),
  };
}

const climbTiltOf = (d: Point): number =>
  clamp(((Math.atan2(d.y, Math.abs(d.x) + 1e-3) * 180) / Math.PI) * 0.55, -18, 18);

/**
 * Computes one frame of a realistic runway takeoff: turn around in place, accelerate straight along the
 * tarmac across ~2/3 of the takeoff phase, then pitch up and climb smoothly off the left edge.
 */
export function runwayTakeoffFrame(G: FlightGeometry, S: Point, rawT: number): RunwayTakeoffFrame {
  const t = clamp(rawT, 0, 1);
  const liftoffX = clamp(S.x - G.vw * 0.44, G.vw * 0.12, S.x * 0.35);

  if (t <= RUNWAY_LIFTOFF_T) {
    const u = t / RUNWAY_LIFTOFF_T;
    const accel =
      u < TURN_U ? 0.005 * (u / TURN_U) : 0.005 + 0.995 * Math.pow((u - TURN_U) / (1 - TURN_U), 1.85);
    return {
      x: lerp(S.x, liftoffX, accel),
      y: S.y,
      alt: 0,
      face: -1,
      tilt: -4 * clamp((u - 0.82) / 0.18, 0, 1),
    };
  }

  // Finish clearing the left viewport edge around t = 0.92 before smooth scroll shifts S.y down.
  const v = clamp((t - RUNWAY_LIFTOFF_T) / (0.92 - RUNWAY_LIFTOFF_T), 0, 1);
  const climbEndY = Math.max(G.hh + 40, S.y - clamp(G.vh * 0.3, 130, 240));
  const P: [Point, Point, Point, Point] = [
    { x: liftoffX, y: S.y },
    { x: lerp(liftoffX, -180, 0.48), y: S.y - 12 },
    { x: lerp(liftoffX, -180, 0.78), y: lerp(S.y, climbEndY, 0.62) },
    { x: -180, y: climbEndY },
  ];
  const pos = cubicPoint(P, v);
  const d = cubicSlope(P, clamp(v, 0.02, 0.98));
  const climbTilt = Math.min(-4, climbTiltOf(d));
  return {
    x: pos.x,
    y: pos.y,
    alt: easeOut(v),
    face: -1,
    tilt: lerp(-4, climbTilt, clamp(v / 0.25, 0, 1)),
  };
}
