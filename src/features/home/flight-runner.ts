import { applyVeil } from './flight-dom';
import { beginJudging } from './flight-judge';
import { innerScrollOf, parkOf } from './flight-math';
import type { FlightRuntime } from './flight-runtime.types';
import {
  createProgress,
  frameAt,
  planTransition,
  type Endpoint,
  type Frame,
  type Plan,
} from './flight-timeline';
import { FACE_DIR } from './flight-types';
import type { TransitionKind } from './flight-timing';

export interface FlightRunner {
  /**
   * Starts a transition to stop `to` (D-21). With `landingOnly` the page is already there (page load,
   * browser move): only the last part of the flight is shown, and the level is not judged.
   */
  start: (to: number, options?: { landingOnly?: boolean }) => void;
  /** Ends a running transition at once, on its stop (D-28). */
  finish: () => void;
}

/**
 * Where the plane stands on stop `k` with the page at `top`, in screen coordinates. Pads are measured as if
 * the scene were not scrolled; `inner` is how far it is (D-23).
 */
function endpointOf(rt: FlightRuntime, k: number, top: number, inner = 0): Endpoint | null {
  const kind = parkOf(rt.sections, k);
  if (kind === 'logo') return { x: rt.G.logo.x, y: rt.G.logo.y, face: FACE_DIR.logo, logo: true };
  const pad = rt.G.pads[k];
  if (kind === 'cabin' || !pad) return null;
  return { x: pad.x, y: pad.y - top - inner, face: FACE_DIR[kind] };
}

/**
 * Runs one transition at a time on the document and the plane: the timeline gives the frame, this writes it
 * (ADR-0002). `onLanded` runs after the landing, for the command that waited.
 */
export function createFlightRunner(rt: FlightRuntime, onLanded: () => void): FlightRunner {
  const { root } = rt;
  let plan: Plan | null = null;
  let from = 0;
  let progress = createProgress(1, 0, 0);
  let lastPage = Number.NaN;

  function write(frame: Frame): void {
    if (!plan) return;
    if (frame.page !== lastPage) {
      lastPage = frame.page;
      rt.scrollPage(frame.page);
    }
    rt.setActive(frame.current === 'to' ? rt.F.target : from);
    root.classList.toggle('cabin-arrive', frame.cabin === 'arrive');
    root.classList.toggle('cabin-leave', frame.cabin === 'leave');
    const plane = frame.plane;
    if (plane) {
      rt.draw(plane.x, plane.y, plane.alt, plane.face, plane.tilt, rt.G.vw < 768, plane.vis, plane.zoom);
    } else {
      rt.hidePlane();
    }
    rt.landedOn(-1);
    applyVeil(rt.dom, frame.veil);
  }

  function land(): void {
    if (rt.tickRaf) cancelAnimationFrame(rt.tickRaf);
    rt.tickRaf = 0;
    plan = null;
    rt.loopOn = false;
    rt.F.mode = 'parked';
    // The last frame writes the exact top of the stop, then the plane docks.
    rt.jumpTo(rt.F.target);
    rt.setActive(rt.F.target);
    root.classList.remove('cabin-arrive', 'cabin-leave');
    applyVeil(rt.dom, 0);
    rt.parkPlane();
    rt.syncInFlight();
    rt.loopEnded();
  }

  const tick = rt.guard((now: number): void => {
    rt.tickRaf = 0;
    if (!plan) return;
    rt.frameStart(now);
    const p = progress.advance(now);
    write(frameAt(plan, p));
    rt.syncInFlight();
    if (p < 1) {
      rt.tickRaf = requestAnimationFrame(tick);
      return;
    }
    land();
    onLanded();
  });

  return {
    start(to, { landingOnly = false } = {}) {
      if (rt.destroyed || plan) return;
      const kindTo = parkOf(rt.sections, to);
      if (landingOnly && kindTo === 'cabin') {
        // Nothing to land on: the cabin has no plane.
        rt.F.target = to;
        rt.setActive(to);
        rt.parkPlane();
        return;
      }
      rt.relayout();
      from = rt.F.target;
      const kindFrom = parkOf(rt.sections, from);
      const sy = window.scrollY;
      const toTop = rt.topOf(to);
      const kind: TransitionKind =
        landingOnly || (kindTo !== 'cabin' && kindFrom !== 'cabin')
          ? 'flight'
          : kindTo === 'cabin'
            ? 'cabin-in'
            : 'cabin-out';
      plan = planTransition({
        kind,
        level: rt.fx.level(),
        view: { vw: rt.G.vw, vh: rt.G.vh, hh: rt.G.hh },
        fromTop: sy,
        toTop,
        from: endpointOf(rt, from, sy, landingOnly ? 0 : innerScrollOf(rt.sections[from])),
        to: endpointOf(rt, to, toTop, innerScrollOf(rt.sections[to])),
        landingOnly,
      });
      window.clearTimeout(rt.wobbleTimer);
      rt.dom.plane.classList.remove('is-wobble');
      beginJudging(rt.meter, landingOnly);
      rt.F.target = to;
      rt.F.mode = 'flying';
      rt.loopOn = true;
      rt.clock.reset();
      lastPage = Number.NaN;
      progress = createProgress(plan.duration, plan.startAt, performance.now());
      // The plane starts on the first frame, not on the next one.
      write(frameAt(plan, plan.startAt));
      rt.syncInFlight();
      rt.tickRaf = requestAnimationFrame(tick);
    },
    finish() {
      if (!plan) return;
      rt.meter.discard();
      land();
      onLanded();
    },
  };
}
