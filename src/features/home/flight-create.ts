import { buildFlightRuntime } from './flight-runtime';
import type { FlightRuntime } from './flight-runtime.types';
import { releaseScenes } from './flight-scenes';
import { cssTimings } from './flight-timing';

/** A runtime that failed to start: what it set is taken off again, and the page is left as it was (INV-007). */
export function abandonRuntime(ac: AbortController): void {
  const root = document.documentElement;
  ac.abort();
  Object.keys(cssTimings()).forEach((name) => {
    root.style.removeProperty(name);
  });
  document.querySelectorAll('.plane, .zoomveil, .rail').forEach((el) => {
    el.remove();
  });
  releaseScenes(root, { section: null, inner: 0 });
}

/**
 * Creates the runtime. If anything throws on the way, what was already set (listeners, timing variables, `--bar`,
 * the plane, the veil and the rail) is taken off again before the error goes on.
 */
export function createFlightRuntime(sections: HTMLElement[]): FlightRuntime {
  const ac = new AbortController();
  try {
    return buildFlightRuntime(sections, ac);
  } catch (error) {
    abandonRuntime(ac);
    throw error;
  }
}
