// Parts of a frame shared by the flights and the cabin effects. Free of DOM access.
import { bez, bezD, clamp, easeIn, easeInOut, easeOut, lerp, tiltOf } from './flight-math.ts';
import type { Curve } from './flight-path.ts';
import type { Face, Plan, PlaneFrame } from './flight-timeline.types.ts';
import { PAGE_END, PAGE_START } from './flight-timing.ts';

/** Quick off the pad, soft at the landing: it moves visibly within 100 ms. */
export const planeEase = (t: number): number => 0.5 * easeOut(t) + 0.5 * easeInOut(t);

export function pageAt(plan: Plan, p: number): number {
  if (plan.cut !== null) return p >= plan.cut ? plan.toTop : plan.fromTop;
  if (p >= PAGE_END) return plan.toTop;
  const t = clamp((p - PAGE_START) / (PAGE_END - PAGE_START), 0, 1);
  return lerp(plan.fromTop, plan.toTop, easeInOut(t));
}

/** How the plane shows near its ends: what grows out of the logo, shrinks into it, or fades. */
export function ends(plan: Plan, p: number): { vis: number; zoom: number } {
  let vis = 1;
  let zoom = 1;
  const { from, to } = plan;
  if (plan.startAt > 0) vis = Math.min(vis, clamp((p - plan.startAt) / 0.15, 0, 1));
  if (from?.logo) {
    vis = Math.min(vis, clamp(p / 0.1, 0, 1));
    zoom *= lerp(0.25, 1, easeOut(clamp(p / 0.3, 0, 1)));
  } else if (plan.fadeIn) {
    vis = Math.min(vis, clamp(p / 0.15, 0, 1));
  }
  if (to?.logo) {
    vis = Math.min(vis, 1 - clamp((p - 0.8) / 0.2, 0, 1));
    zoom *= lerp(1, 0.2, easeIn(clamp((p - 0.55) / 0.45, 0, 1)));
  } else if (plan.fadeOut) {
    vis = Math.min(vis, 1 - clamp((p - 0.85) / 0.15, 0, 1));
  }
  return { vis, zoom };
}

/**
 * From this progress the plane faces its pad. The turn takes about 340 ms (`TURN_RATE`): started later than
 * that before the landing it is cut short and the plane snaps when it docks.
 */
export const FACE_SWITCH = 0.7;

export function alongCurve(plan: Plan, curve: Curve, p: number, q: number, e: number): PlaneFrame {
  const to = plan.to;
  const pos = bez(curve, e);
  const d = bezD(curve, clamp(e, 0.02, 0.98));
  const moving: Face = curve[3].x >= curve[0].x ? 1 : -1;
  const face: Face = q < FACE_SWITCH ? moving : (to?.face ?? moving);
  const taper = clamp(q / 0.15, 0, 1) * (1 - clamp((q - 0.8) / 0.2, 0, 1));
  const { vis, zoom } = ends(plan, p);
  return {
    x: pos.x,
    y: pos.y,
    alt: q >= 1 ? 0 : Math.sin(Math.PI * e),
    face,
    tilt: tiltOf(d) * taper,
    vis,
    zoom,
  };
}

export function visibleOnly(plane: PlaneFrame): PlaneFrame | null {
  return plane.vis > 0 ? plane : null;
}
