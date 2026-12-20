import { findHashTarget } from './flight-input';
import { parkOf, viewIndex } from './flight-math';
import type { FlightRunner } from './flight-runner';
import type { FlightRuntime } from './flight-runtime.types';

/** The stop the page opens on: the one it is scrolled to, or the one named by the hash. Then the plane. */
export function placeAtStart(rt: FlightRuntime, runner: FlightRunner): void {
  const { sections } = rt;
  let startIdx = viewIndex(rt.G, window.scrollY, sections.length);
  if (location.hash && window.scrollY < 4) {
    const found = findHashTarget(sections, location.hash.slice(1));
    if (found && found.idx > 0) {
      rt.jumpTo(found.idx);
      startIdx = found.idx;
    }
  }
  rt.F.target = startIdx;
  rt.setActive(startIdx);
  rt.F.mode = 'parked';
  // The plane lands on the pad of the stop shown; at the logo and the cabin it stays out of sight.
  const kind = parkOf(sections, startIdx);
  if (kind === 'logo' || kind === 'cabin') rt.parkPlane();
  else runner.start(startIdx, { landingOnly: true });
}
