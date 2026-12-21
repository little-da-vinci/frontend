// One timeline for the page and the plane (ADR-0002, D-21, D-22). A plan is made once when a transition
// starts; `frameAt` turns it and a progress into what is on screen. Free of DOM access so that node can
// test it.
import { MAX_FRAME_MS } from './flight-clock.ts';
import { cabinInFrame, cabinOutFrame } from './flight-cabin.ts';
import { clamp } from './flight-math.ts';
import { entryCurve, flightCurve, isVisible, nearestVisible, type Curve } from './flight-path.ts';
import { alongCurve, pageAt, planeEase } from './flight-plane.ts';
import type { Frame, Plan, PlanInput } from './flight-timeline.types.ts';
import { HALFWAY, LANDING_START, cutOf, durationOf } from './flight-timing.ts';

export { planeEase };
export type { Endpoint, Face, Frame, Plan, PlanInput, PlaneFrame } from './flight-timeline.types.ts';

export function planTransition(input: PlanInput): Plan {
  const { kind, level, view, landingOnly } = input;
  const to = input.to;
  let from = landingOnly ? null : input.from;
  let fadeIn = false;
  let fadeOut = false;
  if (from && !from.logo && !isVisible(from, view)) {
    from = { ...nearestVisible(from, view), face: from.face };
    fadeIn = true;
  }
  let end = to;
  if (to && !to.logo && !isVisible(to, view)) {
    end = { ...nearestVisible(to, view), face: to.face };
    fadeOut = true;
  }
  const entry = Boolean(end) && (landingOnly || kind === 'cabin-out');
  let curve: Curve | null = null;
  if (end && kind !== 'cabin-in') {
    if (entry) curve = entryCurve(end, end.face === 1 ? 'left' : 'right', view);
    else if (from) curve = flightCurve(from, end, view);
  }
  if (entry && end && kind === 'cabin-out' && level === 'full') {
    // out of the cabin the plane comes from the middle of the screen
    curve = flightCurve({ x: view.vw / 2, y: view.vh / 2 }, end, view);
  }
  return {
    kind,
    level,
    view,
    fromTop: landingOnly ? input.toTop : input.fromTop,
    toTop: input.toTop,
    duration: durationOf(kind),
    startAt: landingOnly ? LANDING_START : 0,
    cut: cutOf(kind),
    from,
    to: end,
    fadeIn,
    fadeOut,
    curve,
    entry,
  };
}

function flightFrame(plan: Plan, p: number): Frame {
  const current = p >= HALFWAY ? 'to' : 'from';
  const page = pageAt(plan, p);
  if (!plan.curve) return { page, plane: null, veil: 0, current, cabin: null };
  return { page, plane: alongCurve(plan, plan.curve, p, p, planeEase(p)), veil: 0, current, cabin: null };
}

/** What is on screen at `progress` (0 to 1) of the plan. */
export function frameAt(plan: Plan, progress: number): Frame {
  const p = clamp(progress, 0, 1);
  if (plan.kind === 'cabin-in') return cabinInFrame(plan, p);
  if (plan.kind === 'cabin-out') return cabinOutFrame(plan, p);
  return flightFrame(plan, p);
}

export interface Progress {
  /** A frame at `nowMs`: the progress after it, each frame counting for at most MAX_FRAME_MS. */
  advance: (nowMs: number) => number;
}

/** The progress of a transition of `durationMs`, from `startAt`, with the first frame at `startMs`. */
export function createProgress(durationMs: number, startAt: number, startMs: number): Progress {
  let last = startMs;
  let elapsed = 0;
  return {
    advance(nowMs) {
      const dt = Math.max(0, nowMs - last);
      last = Math.max(last, nowMs);
      elapsed += Math.min(dt, MAX_FRAME_MS);
      return Math.min(1, startAt + elapsed / durationMs);
    },
  };
}
