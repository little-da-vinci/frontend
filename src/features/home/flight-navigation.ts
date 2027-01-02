import { clamp, homeTarget, parkOf } from './flight-math';
import type { FlightNavContext } from './flight-navigation.types';
import { markAllMore } from './flight-scenes';
import {
  EXIT_SIDE,
  LANDING_MS,
  REVEAL_MS,
  RUNWAY_LANDING_MS,
  TAKEOFF_MS,
  ZLAND_MS,
  ZOOMIN_MS,
  ZOOMOUT_MS,
  type FromOrigin,
  type GoToOptions,
  type PlanePos,
  type Point,
} from './flight-types';

export function createFlightNavigation(ctx: FlightNavContext) {
  const { F, dom, root, sections } = ctx;
  const N = sections.length;

  const visibleSpot = (): PlanePos => {
    const G = ctx.getGeometry();
    const p = homeTarget(G, sections, F.target, window.scrollY);
    const ok = Boolean(p && !p.hidden);
    return {
      x: ok && p ? clamp(p.x, 60, G.vw - 60) : G.vw * 0.8,
      y: clamp(ok && p ? p.y : G.hh + 70, G.hh + 60, G.vh - 100),
      face: ok && p ? p.face : 1,
      vis: 1,
    };
  };

  const seenOrigin = (minVis: number): FromOrigin => {
    const seen = Boolean(F.pos && F.pos.vis > minVis);
    const src = seen && F.pos ? F.pos : visibleSpot();
    return { x: src.x, y: src.y, kind: seen ? 'seen' : 'spot' };
  };

  function fly(k: number, { overshoot = false }: { overshoot?: boolean } = {}): void {
    const G = ctx.getGeometry();
    k = clamp(k, 0, N - 1);
    if (ctx.reduce()) {
      F.mode = 'parked';
      F.target = k;
      ctx.render();
      return;
    }
    if (k === F.target || ctx.isZoomPhase()) return;
    const now = performance.now();
    ctx.clearWobble();
    dom.plane.classList.remove('is-wobble');
    const prev = parkOf(sections, F.target);
    const next = parkOf(sections, k);

    if (next === 'cabin') {
      const p = homeTarget(G, sections, F.target, window.scrollY);
      let S: Point;
      if (F.mode === 'parked' && p && !p.hidden && p.vis > 0.5 && !F.away) S = { x: p.x, y: p.y };
      else if (F.mode !== 'parked' && F.pos && F.pos.vis > 0.5) S = { x: F.pos.x, y: F.pos.y };
      else S = visibleSpot();
      Object.assign(F, { from: S, mode: 'zoomin', t0: now, target: k, away: false, fromZoom: false });
      ctx.startLoop();
      return;
    }
    if (prev === 'cabin') {
      Object.assign(F, { mode: 'zoomout', t0: now, target: k, away: false });
      root.classList.add('cabin-leave');
      ctx.startLoop();
      return;
    }
    if (overshoot) {
      Object.assign(F, {
        away: false,
        target: k,
        fromZoom: false,
        mode: 'wait',
        waitUntil: now + 80,
        lockUntil: now + 120,
      });
      ctx.startLoop();
      return;
    }
    if (F.mode === 'parked' && F.away) {
      F.away = false;
      F.mode = 'wait';
    } else if (F.mode === 'parked' || F.mode === 'landing') {
      const origin = seenOrigin(0.5);
      F.from =
        F.mode === 'parked' && prev === 'logo'
          ? { x: G.logo.x, y: G.logo.y, fixed: true, kind: 'logo' }
          : prev === 'runway'
            ? { ...origin, kind: 'runway' }
            : origin;
      F.sy0 = window.scrollY;
      // Sweep across the viewport toward the opposite edge when entering or exiting the runway.
      F.exitSide =
        prev === 'runway' ? 'left' : next === 'runway' ? (prev === 'tr' ? 'left' : 'right') : EXIT_SIDE[next];
      F.mode = 'takeoff';
      F.t0 = now;
    }
    F.target = k;
    F.fromZoom = false;
    F.waitUntil = now + 200;
    F.lockUntil = now + 165;
    ctx.startLoop();
  }

  function goTo(i: number, opts: GoToOptions = {}): void {
    i = clamp(i, 0, N - 1);
    const top = ctx.topOf(i);
    const smooth = !ctx.reduce() && opts.smooth !== false;
    if (smooth && ctx.isLocked()) return;
    if (ctx.getScrollTimer()) {
      window.clearTimeout(ctx.getScrollTimer());
      ctx.setScrollTimer(0);
    }
    ctx.markInteractive();
    if (i !== F.target) {
      const scroller = sections[i].closest<HTMLElement>('.scene');
      if (scroller && scroller.scrollTop > 0) {
        scroller.scrollTop = 0;
        markAllMore();
      }
    }
    const kindFrom = parkOf(sections, F.target);
    const kindTo = parkOf(sections, i);
    const focusIt = () => {
      if (!opts.focus) return;
      const h = sections[i].querySelector<HTMLElement>('h1, h2');
      if (h) {
        h.setAttribute('tabindex', '-1');
        h.focus({ preventScroll: true });
      }
    };
    if (smooth && i !== F.target && (kindTo === 'cabin' || kindFrom === 'cabin')) {
      ctx.setBusyUntil(
        performance.now() + (kindTo === 'cabin' ? ZOOMIN_MS + REVEAL_MS : ZOOMOUT_MS + ZLAND_MS) + 250,
      );
      fly(i);
      focusIt();
      return;
    }
    if (!smooth) {
      ctx.clearWobble();
      ctx.setBusyUntil(0);
      ctx.setActive(i);
      window.scrollTo({ top, behavior: 'instant' });
      Object.assign(F, {
        mode: 'parked',
        target: i,
        fromZoom: false,
        away: kindTo === 'logo' || kindTo === 'cabin',
      });
      ctx.render();
      focusIt();
      return;
    }
    const lead =
      F.mode === 'parked'
        ? F.away
          ? 0
          : TAKEOFF_MS * 0.85
        : F.mode === 'landing'
          ? TAKEOFF_MS * 0.85
          : F.mode === 'takeoff'
            ? Math.max(0, TAKEOFF_MS * 0.85 - (performance.now() - F.t0))
            : 0;
    const delay = i !== F.target ? lead : 0;
    const landMs = kindTo === 'runway' ? RUNWAY_LANDING_MS : LANDING_MS;
    ctx.setBusyUntil(
      performance.now() + delay + Math.min(1830, 750 + Math.abs(top - window.scrollY) * 0.21) + landMs,
    );
    fly(i);
    const go = () => {
      ctx.setScrollTimer(0);
      if (!ctx.isDestroyed()) window.scrollTo({ top, behavior: 'smooth' });
    };
    if (delay) ctx.setScrollTimer(window.setTimeout(go, delay));
    else go();
    focusIt();
  }

  return { fly, goTo };
}
