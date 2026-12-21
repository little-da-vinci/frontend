// Shared set-up of the tests of the timeline.
import { frameAt, planTransition, type Endpoint, type Frame, type PlanInput } from './flight-timeline.ts';
import type { View } from './flight-path.ts';

export const desktop: View = { vw: 1440, vh: 789, hh: 72 };
export const phone: View = { vw: 390, vh: 700, hh: 56 };
export const padA: Endpoint = { x: 1200, y: 300, face: -1 };
export const padB: Endpoint = { x: 240, y: 360, face: 1 };

export function input(over: Partial<PlanInput> = {}): PlanInput {
  return {
    kind: 'flight',
    level: 'full',
    view: desktop,
    fromTop: 900,
    toTop: 1800,
    from: padA,
    to: padB,
    landingOnly: false,
    ...over,
  };
}

export const frame = (over: Partial<PlanInput>, p: number): Frame => frameAt(planTransition(input(over)), p);
