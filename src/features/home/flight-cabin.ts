// The frames of the cabin effects: into stage 04 and out of it (D-07, D-21). Free of DOM access.
import { clamp, easeIn, easeInOut, easeOut, lerp } from './flight-math.ts';
import { alongCurve, ends, pageAt, planeEase, visibleOnly } from './flight-plane.ts';
import type { Face, Frame, Plan, PlaneFrame } from './flight-timeline.types.ts';
import { CUT_IN, CUT_OUT, ZOOM_MAX } from './flight-timing.ts';

export function cabinInFrame(plan: Plan, p: number): Frame {
  const cut = CUT_IN;
  const page = pageAt(plan, p);
  const from = plan.from ?? { x: plan.view.vw / 2, y: plan.view.vh / 2, face: 1 as Face };
  const centre = { x: plan.view.vw / 2, y: plan.view.vh / 2 };
  const lite = plan.level === 'lite';
  if (p < cut) {
    const t = p / cut;
    const { vis, zoom } = ends(plan, p);
    const plane: PlaneFrame = lite
      ? {
          x: from.x,
          y: from.y,
          alt: 0,
          face: from.face,
          tilt: 0,
          vis: Math.min(vis, 1 - clamp(t / 0.6, 0, 1)),
          zoom,
        }
      : {
          x: lerp(from.x, centre.x, easeInOut(t)),
          y: lerp(from.y, centre.y, easeInOut(t)),
          alt: 0,
          face: 1,
          tilt: 0,
          vis,
          zoom: zoom * Math.pow(ZOOM_MAX, easeIn(t)),
        };
    const veil = lite ? clamp((t - 0.3) / 0.7, 0, 1) : clamp((t - 0.35) / 0.65, 0, 1);
    return { page, plane: plane.vis > 0 || !lite ? plane : null, veil, current: 'from', cabin: null };
  }
  const u = (p - cut) / (1 - cut);
  const plane: PlaneFrame | null = lite
    ? null
    : visibleOnly({
        x: centre.x,
        y: centre.y,
        alt: 0,
        face: 1,
        tilt: 0,
        vis: 1 - clamp(u / 0.3, 0, 1),
        zoom: ZOOM_MAX,
      });
  return { page, plane, veil: 1 - easeOut(u), current: 'to', cabin: p >= 1 ? null : 'arrive' };
}

export function cabinOutFrame(plan: Plan, p: number): Frame {
  const cut = CUT_OUT;
  const page = pageAt(plan, p);
  if (p < cut) {
    return { page, plane: null, veil: easeIn(p / cut), current: 'from', cabin: 'leave' };
  }
  const q = (p - cut) / (1 - cut);
  const veil = 1 - clamp(q / 0.5, 0, 1);
  const curve = plan.curve;
  if (!curve) return { page, plane: null, veil, current: 'to', cabin: null };
  const lite = plan.level === 'lite';
  const e = lite ? planeEase(q) : easeOut(q);
  const base = alongCurve(plan, curve, q, q, e);
  const plane: PlaneFrame = lite
    ? { ...base, vis: Math.min(base.vis, clamp(q / 0.1, 0, 1)), alt: q >= 1 ? 0 : 1 - e }
    : {
        ...base,
        alt: 0,
        face: q < 0.45 ? 1 : (plan.to?.face ?? 1),
        zoom: base.zoom * (1 + 7 * Math.pow(1 - e, 2.2)),
      };
  return { page, plane: visibleOnly(plane), veil, current: 'to', cabin: null };
}
