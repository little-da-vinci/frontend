import { MOVED_PX, resizeAction, stopMoved } from './flight-resize';
import type { FlightRuntime } from './flight-runtime.types';

/**
 * Measures the page again after a resize and keeps the director on its stop (D-28): a parked plane gets the
 * page aligned to the stop, a flight whose stop moved ends at once.
 */
export function alignAfterResize(rt: FlightRuntime): void {
  const before = rt.G;
  rt.relayout();
  const { F } = rt;
  const off = rt.atEnd && Math.abs(window.scrollY - rt.topOf(F.target)) > MOVED_PX;
  const action = resizeAction(F.mode, stopMoved(before, rt.G, F.target), { sliding: rt.sliding, off });
  if (action === 'none') return;
  if (action === 'finish') {
    rt.finishFlight();
    return;
  }
  rt.jumpTo(F.target);
  rt.setActive(F.target);
}
