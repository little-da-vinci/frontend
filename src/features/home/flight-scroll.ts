/**
 * Reading a long stage (D-24). Pure: when does a gesture or a key scroll a scene instead of changing it,
 * and how far does a key move. The DOM side lives in the director.
 */

/** More overflow than this makes a stage long; this close to an end counts as being at it. Fractional scaling gives up to 1 px of false overflow. */
export const EDGE_PX = 2;
/** A key moves by this part of the visible height. */
export const KEY_STEP = 0.8;

export interface ScrollBox {
  /** `scrollTop` */
  top: number;
  /** `scrollHeight` */
  height: number;
  /** `clientHeight` */
  client: number;
}

export type GestureRoute = 'command' | 'inner';

export const isLong = (box: ScrollBox): boolean => box.height - box.client > EDGE_PX;

/** The room left to scroll towards `dir` (1 down, -1 up). */
function room(box: ScrollBox, dir: 1 | -1): number {
  return dir > 0 ? box.height - box.client - box.top : box.top;
}

/** At the edge in this direction: a stage that is not long is always at it. */
export function atEdge(box: ScrollBox, dir: 1 | -1): boolean {
  return !isLong(box) || room(box, dir) <= EDGE_PX;
}

/**
 * Decided once, when a gesture starts: at the edge in its direction it gives a command, otherwise it
 * scrolls inside until it ends. During a flight every gesture is a command: the slot remembers it (D-16).
 */
export function routeGesture(box: ScrollBox | null, dir: 1 | -1, busy: boolean): GestureRoute {
  if (busy || !box) return 'command';
  return atEdge(box, dir) ? 'command' : 'inner';
}

/** Where a key takes the scroll position: 80% of the visible height, up to the edge. */
export function keyStepTarget(box: ScrollBox, dir: 1 | -1, visible: number): number {
  const max = Math.max(0, box.height - box.client);
  const to = box.top + dir * visible * KEY_STEP;
  return Math.max(0, Math.min(max, to));
}
