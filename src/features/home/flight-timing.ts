// Every duration and cut of a transition lives here, and nowhere else (ADR-0002, D-21).
// Free of DOM access so that node can test it.

/** A normal flight, from a command to the landing. */
export const FLIGHT_MS = 1400;
/** A flight into or out of stage 04, with the cabin effect. */
export const CABIN_MS = 1800;
/** The page slides between these two points of the progress; the plane flies all along. */
export const PAGE_START = 0.2;
export const PAGE_END = 0.75;
/** The current stage changes when the page is half way. */
export const HALFWAY = 0.5;
/** The cut under the veil: going into stage 04, and coming out of it. */
export const CUT_IN = 0.5;
export const CUT_OUT = 0.4;
/** A landing alone (page load, browser move) is the normal flight from this point on. */
export const LANDING_START = 0.55;
/** A suitcase slides in this long, and the next one starts this much later. */
export const SUITCASE_MS = 350;
export const SUITCASE_GAP_MS = 60;
/** The plain slide between stage 08 and the end of the page (D-20). */
export const END_SLIDE_MS = 700;
/** Scale of the plane at the end of the zoom into stage 04. */
export const ZOOM_MAX = 15;

/** The kinds of transition: a flight from pad to pad, or one into or out of the cabin. */
export type TransitionKind = 'flight' | 'cabin-in' | 'cabin-out';

export function durationOf(kind: TransitionKind): number {
  return kind === 'flight' ? FLIGHT_MS : CABIN_MS;
}

/** Where the veil is opaque and the page jumps; null when the transition has no cut. */
export function cutOf(kind: TransitionKind): number | null {
  if (kind === 'cabin-in') return CUT_IN;
  if (kind === 'cabin-out') return CUT_OUT;
  return null;
}

/** The durations the style sheet needs, as custom properties of the root element. */
export function cssTimings(): Record<string, string> {
  return {
    '--case-ms': `${String(SUITCASE_MS)}ms`,
    '--case-gap': `${String(SUITCASE_GAP_MS)}ms`,
    '--cabin-in-ms': `${String(Math.round(CABIN_MS * (1 - CUT_IN)))}ms`,
    '--cabin-out-ms': `${String(Math.round(CABIN_MS * CUT_OUT))}ms`,
  };
}
