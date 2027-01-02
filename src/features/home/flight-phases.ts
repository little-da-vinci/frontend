import { stepLandingPhase } from './flight-landing';
import type { PhaseStepContext } from './flight-landing.types';
import { runwayTakeoffFrame } from './flight-runway-takeoff';
import {
  bez,
  bezD,
  clamp,
  easeIn,
  easeInOut,
  easeOut,
  homeTarget,
  lerp,
  parkOf,
  takeoffPath,
  tiltOf,
} from './flight-math';
import {
  LANDING_MS,
  REVEAL_MS,
  RUNWAY_LANDING_MS,
  SETTLE_MS,
  TAKEOFF_MS,
  ZOOM_MAX,
  ZOOMIN_MS,
  ZOOMOUT_MS,
} from './flight-types';

export function stepFlightFrame(ctx: PhaseStepContext, tNow: number, sy: number, small: boolean): number {
  const { F } = ctx;
  const G = ctx.getGeometry();

  if (F.mode === 'takeoff' && F.from) {
    const t = clamp((tNow - F.t0) / TAKEOFF_MS, 0, 1);
    const S = F.from.fixed ? F.from : { x: F.from.x, y: F.from.y - (sy - F.sy0) };
    if (F.from.kind === 'runway') {
      const f = runwayTakeoffFrame(G, S, t);
      ctx.draw(f.x, f.y, f.alt, f.face, f.tilt, small, 1, 1);
    } else {
      const P = takeoffPath(G, S, F.exitSide);
      const e = easeInOut(t);
      const pos = bez(P, e);
      const d = bezD(P, clamp(e, 0.02, 0.98));
      const face = F.exitSide === 'right' ? 1 : -1;
      const tilt = tiltOf(d) * clamp(t / 0.15, 0, 1);
      const fromLogo = F.from.kind === 'logo';
      const zoom = fromLogo ? lerp(0.25, 1, easeOut(clamp(t / 0.3, 0, 1))) : 1;
      const vis = fromLogo ? clamp(t / 0.1, 0, 1) : F.from.kind === 'spot' ? clamp(t / 0.15, 0, 1) : 1;
      ctx.draw(pos.x, pos.y, Math.min(1, t * 2), face, tilt, small, vis, zoom);
    }
    ctx.landedOn(-1);
    if (t >= 1) {
      F.mode = 'wait';
      F.waitUntil = Math.max(F.waitUntil, tNow);
    }
  } else if (F.mode === 'wait') {
    ctx.hidePlane();
    ctx.landedOn(-1);
    if (tNow >= F.waitUntil && tNow - ctx.getLastScrollT() > SETTLE_MS) {
      F.mode = 'landing';
      F.t0 = tNow;
      if (ctx.isInteractive()) {
        const landMs = parkOf(ctx.sections, F.target) === 'runway' ? RUNWAY_LANDING_MS : LANDING_MS;
        ctx.setBusyUntil(Math.max(ctx.getBusyUntil(), tNow + landMs + 100));
      }
    }
  } else if (F.mode === 'zoomin' && F.from) {
    const t = clamp((tNow - F.t0) / ZOOMIN_MS, 0, 1);
    const pe = easeInOut(t);
    const zoom = Math.pow(ZOOM_MAX, easeIn(t));
    ctx.draw(lerp(F.from.x, G.vw / 2, pe), lerp(F.from.y, G.vh / 2, pe), 0, 1, 0, small, 1, zoom);
    F.veil = clamp((t - 0.35) / 0.65, 0, 1);
    ctx.landedOn(-1);
    if (t >= 1) {
      ctx.jumpTo(F.target);
      sy = window.scrollY;
      ctx.setActive(F.target);
      ctx.root.classList.add('cabin-arrive');
      window.clearTimeout(ctx.getCabinArriveTimer());
      ctx.setCabinArriveTimer(
        window.setTimeout(() => {
          if (!ctx.isDestroyed()) ctx.root.classList.remove('cabin-arrive');
        }, REVEAL_MS + 200),
      );
      F.mode = 'reveal';
      F.t0 = tNow;
    }
  } else if (F.mode === 'reveal') {
    const t = clamp((tNow - F.t0) / REVEAL_MS, 0, 1);
    ctx.draw(G.vw / 2, G.vh / 2, 0, 1, 0, small, 1 - clamp(t / 0.3, 0, 1), ZOOM_MAX);
    F.veil = 1 - easeOut(t);
    ctx.landedOn(-1);
    if (t >= 1) {
      F.mode = 'parked';
      ctx.setBusyUntil(0);
      ctx.hidePlane();
    }
  } else if (F.mode === 'zoomout') {
    const t = clamp((tNow - F.t0) / ZOOMOUT_MS, 0, 1);
    ctx.hidePlane();
    F.faceS = 1;
    F.veil = easeIn(t);
    ctx.landedOn(-1);
    if (t >= 1) {
      ctx.jumpTo(F.target);
      sy = window.scrollY;
      ctx.setActive(F.target);
      ctx.root.classList.remove('cabin-leave');
      F.mode = 'landing';
      F.t0 = tNow;
      F.fromZoom = true;
    }
  }

  if (F.mode === 'landing') {
    stepLandingPhase(ctx, tNow, sy, small);
  }

  if (F.mode === 'parked') {
    const p = homeTarget(G, ctx.sections, F.target, sy);
    if (!p || p.hidden || F.away) {
      ctx.hidePlane();
      ctx.landedOn(-1);
    } else {
      ctx.draw(p.x, p.y, 0, p.face, 0, small, p.vis);
      ctx.landedOn(F.target);
    }
  }

  return sy;
}
