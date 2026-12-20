import { parkOf } from './flight-math';
import { resizeAction, stopMoved } from './flight-resize';
import type { FlightRuntime } from './flight-runtime.types';

/**
 * Measures the page again after a resize and keeps the director on its stop (D-28): a parked plane
 * gets the page aligned to the stop, a flight whose stop moved ends at once.
 */
export function alignAfterResize(rt: FlightRuntime): void {
  const before = rt.G;
  rt.relayout();
  const { F } = rt;
  const action = resizeAction(F.mode, stopMoved(before, rt.G, F.target));
  if (action === 'none') return;
  if (action === 'finish') {
    window.clearTimeout(rt.scrollTimer);
    rt.scrollTimer = 0;
    F.mode = 'parked';
    F.fromZoom = false;
    F.away = ['logo', 'cabin'].includes(parkOf(rt.sections, F.target));
    rt.busyUntil = 0;
    rt.root.classList.remove('cabin-leave');
  }
  rt.jumpTo(F.target);
  rt.setActive(F.target);
}
