// Shapes of a transition plan and of its frames (see flight-timeline.ts).
import type { FxLevel } from './flight-fx.ts';
import type { Curve, View } from './flight-path.ts';
import type { TransitionKind } from './flight-timing.ts';
import type { Point } from './flight-types.ts';

export type Face = 1 | -1;

/** A place of the plane in screen coordinates. */
export interface Endpoint extends Point {
  /** The way the plane faces when it is parked there. */
  face: Face;
  /** The logo: the plane grows out of it or shrinks into it. */
  logo?: boolean;
}

export interface PlanInput {
  kind: TransitionKind;
  level: FxLevel;
  view: View;
  /** Scroll position at the start and at the end. */
  fromTop: number;
  toTop: number;
  /** Where the plane is parked before; null when it is not on screen (cabin) or it only lands. */
  from: Endpoint | null;
  /** Where it parks after; null when it does not (cabin). */
  to: Endpoint | null;
  /** Page load or browser move: the normal flight from LANDING_START on. */
  landingOnly: boolean;
}

export interface Plan {
  kind: TransitionKind;
  level: FxLevel;
  view: View;
  fromTop: number;
  toTop: number;
  duration: number;
  /** Where the progress starts: 0, or LANDING_START for a landing alone. */
  startAt: number;
  cut: number | null;
  from: Endpoint | null;
  to: Endpoint | null;
  /** The plane starts or ends where the pad is not on screen: it fades there. */
  fadeIn: boolean;
  fadeOut: boolean;
  curve: Curve | null;
  /** The plane comes in from the side (landing alone, or lite out of the cabin). */
  entry: boolean;
}

export interface PlaneFrame {
  x: number;
  y: number;
  alt: number;
  face: Face;
  tilt: number;
  vis: number;
  zoom: number;
}

export interface Frame {
  /** Scroll position of the page. */
  page: number;
  plane: PlaneFrame | null;
  veil: number;
  /** Which stop is the current one. */
  current: 'from' | 'to';
  /** The cabin effect on the page: it arrives after the cut, it leaves before it. */
  cabin: 'arrive' | 'leave' | null;
}
