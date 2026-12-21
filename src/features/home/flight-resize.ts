import type { FlightGeometry, FlightMode } from './flight-types';

/** A stop counts as moved when its stage or its pad shifts by more than this (D-28). */
export const MOVED_PX = 1;

/** Did the stop `k` move between two measurements of the page? */
export function stopMoved(before: FlightGeometry, after: FlightGeometry, k: number): boolean {
  const dTop = Math.abs((after.tops[k] ?? 0) - (before.tops[k] ?? 0));
  if (dTop > MOVED_PX) return true;
  const a = before.pads[k];
  const b = after.pads[k];
  if (!a || !b) return false;
  return Math.abs(b.x - a.x) > MOVED_PX || Math.abs(b.y - a.y) > MOVED_PX;
}

export type ResizeAction = 'none' | 'align' | 'finish';

/**
 * What the director does after a resize (D-28). It keeps its stop: a parked plane only needs the page
 * aligned again, a flight whose stop moved ends at once, any other flight goes on.
 */
export function resizeAction(
  mode: FlightMode,
  moved: boolean,
  end: { sliding?: boolean; off?: boolean } = {},
): ResizeAction {
  // The slide to the end asks for its target at each frame: it follows the new layout by itself.
  if (end.sliding) return 'none';
  // At the end of the page the stop is the maximum scroll, which a footer that grew or shrank moves.
  if (!moved) return mode === 'parked' && end.off ? 'align' : 'none';
  return mode === 'parked' ? 'align' : 'finish';
}
