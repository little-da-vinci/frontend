import { findHashTarget } from './flight-input';
import { parkOf, viewIndex } from './flight-math';
import type { FlightRuntime } from './flight-runtime.types';

/** The stop the page opens on: the one it is scrolled to, or the one named by the hash. Then the plane. */
export function placeAtStart(rt: FlightRuntime, startLoop: () => void): void {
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
  if (parkOf(sections, rt.F.target) === 'logo') {
    rt.F.away = false;
    rt.hidePlane();
  } else if (parkOf(sections, rt.F.target) === 'cabin') {
    rt.F.away = true;
    rt.hidePlane();
    rt.landedOn(-1);
  } else {
    rt.F.mode = 'wait';
    rt.F.waitUntil = performance.now() + 450;
    startLoop();
  }
}
