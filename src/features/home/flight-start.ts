import { parkOf } from './flight-math';
import type { FlightRunner } from './flight-runner';
import type { FlightRuntime } from './flight-runtime.types';
import { startStop } from './flight-sync';

/** The stop the page opens on (D-26): the one kept in `history.state`, else the hash, else where the browser already scrolled, else the first. Then the plane. */
export function placeAtStart(rt: FlightRuntime, runner: FlightRunner): void {
  const { sections } = rt;
  const stop = startStop(rt);
  const startIdx = Math.min(stop, sections.length - 1);
  rt.atEnd = stop > sections.length - 1;
  rt.jumpTo(startIdx);
  rt.F.target = startIdx;
  rt.setActive(startIdx);
  rt.F.mode = 'parked';
  // The plane lands on the pad of the stop shown; at the logo and the cabin it stays out of sight.
  const kind = parkOf(sections, startIdx);
  if (kind === 'logo' || kind === 'cabin') rt.parkPlane();
  else runner.start(startIdx, { landingOnly: true });
}
