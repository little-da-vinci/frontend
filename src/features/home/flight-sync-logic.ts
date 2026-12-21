/**
 * What the engine does when the browser moves the page by itself (D-25, D-26). Pure: which stop a move leads
 * to, when it has settled, what is kept in `history.state`, how far a focused element must move to be seen,
 * and the words of the dot rail (D-27). The DOM side is `flight-sync.ts`.
 */

/** The page is where the director last wrote it, give or take this: more is a move by the browser. */
export const BROWSER_MOVE_PX = 1;
/** A move is followed once nothing has scrolled for this long. */
export const SETTLE_MS = 100;
/** A pointer that stays down longer than this no longer holds the page back. */
export const POINTER_WAIT_MS = 3000;

/**
 * Is `now` a move by the browser? `max` is the end of the page as it is now: when a resize made the page
 * shorter than `written`, the browser clamps the position to `max`, and that is the layout's doing, not a move.
 */
export const isBrowserMove = (written: number, now: number, max: number = Infinity): boolean =>
  Math.abs(now - Math.min(written, Math.max(max, 0))) > BROWSER_MOVE_PX;

/**
 * Where the page is after the director wrote `top`: the same, or the end of the page when `top` is past it.
 * It is remembered as written instead of read back, so a write that did not take effect (the browser is still
 * scrolling to a text fragment) is seen as the move of the browser that it is.
 */
export const writtenTop = (top: number, max: number): number => Math.min(Math.max(top, 0), Math.max(max, 0));

/** What happened since the page was last in step with the director. */
export interface Moves {
  /** The stop where the focus moved to, or `null`. */
  focus: number | null;
  /** The stop named by a changed hash, or `null`. */
  hash: number | null;
  /** The stop of a history move (`popstate`, a restored page), or `null`. */
  history: number | null;
  /** The document was scrolled by something other than the director. */
  scrolled: boolean;
}

export const noMoves = (): Moves => ({ focus: null, hash: null, history: null, scrolled: false });

export const hasMoves = (m: Moves): boolean =>
  m.focus !== null || m.hash !== null || m.history !== null || m.scrolled;

/**
 * A command started a flight after the first of these moves was noted (a mouse-down that focused a link, then
 * the click that flew): the focus is the link's, not a place to go back to. History, hash and scroll moves are
 * the browser's own and stay.
 */
export function withoutSuperseded(m: Moves, commandSince: boolean): Moves {
  return commandSince ? { ...m, focus: null } : m;
}

/** Does `history.state` of the current entry lack stop `stop`? Each entry has its own state (D-26). */
export const needsRecord = (state: unknown, stop: number, stops: number): boolean =>
  storedStop(state, stops) !== stop;

/**
 * The stop to adopt (D-25). A history move or a hash names it; else where the focus moved; else the last stop
 * when the page is at its maximum scroll; else the stage at the middle of the screen. `null`: nothing to adopt.
 */
export function chooseStop(m: Moves, view: { atMax: boolean; middle: number; last: number }): number | null {
  if (m.history !== null) return m.history;
  if (m.hash !== null) return m.hash;
  if (m.focus !== null) return m.focus;
  if (!m.scrolled) return null;
  return view.atMax ? view.last : view.middle;
}

/** The stage at the middle of the screen: the last one whose top is at or above it. */
export function stageAtMiddle(tops: readonly number[], scrollY: number, avail: number): number {
  const mid = scrollY + avail / 2;
  let k = 0;
  tops.forEach((t, i) => {
    if (t <= mid) k = i;
  });
  return k;
}

/**
 * Where a visitor arrived when the browser had already scrolled before the engine started (a link to a text
 * fragment): the first scene scrolled inside, else the stage at the middle of a scrolled page, else `null`.
 */
export function arrivalStop(
  inner: readonly number[],
  scrollY: number,
  tops: readonly number[],
  avail: number,
): number | null {
  const scrolledInside = inner.findIndex((top) => top > BROWSER_MOVE_PX);
  if (scrolledInside >= 0) return scrolledInside;
  return scrollY > BROWSER_MOVE_PX ? stageAtMiddle(tops, scrollY, avail) : null;
}

/** Has the move settled? No event for `SETTLE_MS`, and no pointer down (unless it has been down very long). */
export function isSettled(t: {
  now: number;
  lastEvent: number;
  firstEvent: number;
  pointerDown: boolean;
}): boolean {
  if (t.now - t.lastEvent < SETTLE_MS) return false;
  return !t.pointerDown || t.now - t.firstEvent > POINTER_WAIT_MS;
}

type StateObject = Record<string, unknown>;

const isObject = (v: unknown): v is StateObject => typeof v === 'object' && v !== null && !Array.isArray(v);

/** `history.state` with the stop added: whatever else is in it stays (D-26). */
export function withStop(state: unknown, stop: number): StateObject {
  return { ...(isObject(state) ? state : {}), ldvStop: stop };
}

/** The stop stored in `history.state`, if it is one of `stops` stops. */
export function storedStop(state: unknown, stops: number): number | null {
  if (!isObject(state)) return null;
  const v = state.ldvStop;
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < stops ? v : null;
}

/** How far a scroller must move so that the box `[top, bottom]` is inside `[from, to]`; 0 when it is. */
export function shiftToSee(box: { top: number; bottom: number }, from: number, to: number): number {
  if (box.top >= from && box.bottom <= to) return 0;
  if (box.bottom - box.top > to - from || box.top < from) return box.top - from;
  return box.bottom - to;
}

const two = (n: number): string => String(n).padStart(2, '0');

/** "Chặng 03 trên 8: Phương pháp" (D-27). `index` is from 0. */
export const railLabel = (index: number, count: number, name: string): string =>
  `Chặng ${two(index + 1)} trên ${String(count)}: ${name}`;

/** "3/8" (D-27). `index` is from 0. */
export const railCounter = (index: number, count: number): string => `${String(index + 1)}/${String(count)}`;
