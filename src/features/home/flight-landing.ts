import {
  bez,
  bezD,
  clamp,
  easeIn,
  easeInOut,
  easeOut,
  homeTarget,
  landingPath,
  lerp,
  parkOf,
  tiltOf,
} from './flight-math';
import {
  ENTRY_SIDE,
  LANDING_MS,
  ZLAND_MS,
  type FlightGeometry,
  type FlightState,
  type Point,
} from './flight-types';

export interface PhaseStepContext {
  F: FlightState;
  getGeometry: () => FlightGeometry;
  sections: HTMLElement[];
  root: HTMLElement;
  isDestroyed: () => boolean;
  isInteractive: () => boolean;
  getLastScrollT: () => number;
  getBusyUntil: () => number;
  setBusyUntil: (value: number) => void;
  getCabinArriveTimer: () => number;
  setCabinArriveTimer: (value: number) => void;
  jumpTo: (i: number) => void;
  setActive: (i: number) => void;
  landedOn: (k: number) => void;
  scheduleWobble: (first: boolean) => void;
  draw: (
    x: number,
    y: number,
    alt: number,
    face: number,
    tilt: number,
    small: boolean,
    vis?: number,
    zoom?: number,
  ) => void;
  hidePlane: () => void;
}

export function stepLandingPhase(ctx: PhaseStepContext, tNow: number, sy: number, small: boolean): void {
  const { F } = ctx;
  const G = ctx.getGeometry();
  const type = parkOf(ctx.sections, F.target);
  const E = homeTarget(G, ctx.sections, F.target, sy);
  if (!E) {
    F.mode = 'parked';
    ctx.setBusyUntil(0);
    ctx.hidePlane();
    F.fromZoom = false;
    return;
  }

  const dur = F.fromZoom ? ZLAND_MS : LANDING_MS;
  const t = clamp((tNow - F.t0) / dur, 0, 1);
  let pos: Point;
  let face: number;
  let tilt: number;
  let alt: number;
  let zoom = 1;
  let vis = 1;

  if (F.fromZoom) {
    const e = easeOut(t);
    const c = { x: G.vw / 2, y: G.vh / 2 };
    const P: [Point, Point, Point, Point] = [
      c,
      { x: lerp(c.x, E.x, 0.3), y: c.y + 60 },
      { x: lerp(c.x, E.x, 0.75), y: E.y + 70 },
      { x: E.x, y: E.y },
    ];
    pos = bez(P, e);
    face = t < 0.45 ? 1 : E.face;
    tilt = tiltOf(bezD(P, clamp(e, 0.02, 0.98))) * (1 - clamp((t - 0.7) / 0.3, 0, 1));
    alt = 0;
    zoom = 1 + 7 * Math.pow(1 - e, 2.2);
    F.veil = 1 - clamp(t / 0.5, 0, 1);
  } else {
    const side = type === 'cabin' ? 'left' : ENTRY_SIDE[type];
    const P = landingPath(G, E, type, side);
    const e = type === 'runway' ? easeOut(t) : easeInOut(t);
    pos = bez(P, e);
    const d = bezD(P, clamp(e, 0.02, 0.98));
    const moving = side === 'left' ? 1 : -1;
    face = t < 0.92 ? moving : E.face;
    tilt = tiltOf(d) * (1 - clamp((t - 0.8) / 0.2, 0, 1));
    alt = 1 - e;
  }

  if (E.hidden) {
    zoom *= lerp(1, 0.2, easeIn(clamp((t - 0.55) / 0.45, 0, 1)));
    vis = 1 - clamp((t - 0.8) / 0.2, 0, 1);
  }
  ctx.draw(pos.x, pos.y, alt, face, tilt, small, vis, zoom);
  ctx.landedOn(-1);
  if (t >= 1) {
    F.mode = 'parked';
    F.fromZoom = false;
    ctx.setBusyUntil(0);
    if (!E.hidden) ctx.scheduleWobble(true);
  }
}
