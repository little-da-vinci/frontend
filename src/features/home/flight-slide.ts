import { clamp, easeInOut, lerp } from './flight-math';
import type { FlightRuntime } from './flight-runtime.types';
import { END_SLIDE_MS } from './flight-timing';

export interface FlightSlide {
  /** Slides the page to `top`; `onDone` runs when it is there. */
  start: (top: number, onDone: () => void) => void;
  /** A slide is running. */
  running: () => boolean;
}

/** The end of the page is a plain slide, with no plane (D-20). */
export function createSlide(rt: FlightRuntime): FlightSlide {
  let sliding = false;
  let raf = 0;

  rt.signal.addEventListener('abort', () => {
    sliding = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  });

  return {
    running: () => sliding,
    start(top, onDone) {
      const from = window.scrollY;
      const t0 = performance.now();
      sliding = true;
      const step = rt.guard(() => {
        raf = 0;
        const t = clamp((performance.now() - t0) / END_SLIDE_MS, 0, 1);
        rt.scrollPage(lerp(from, top, easeInOut(t)));
        if (t < 1) {
          raf = requestAnimationFrame(step);
          return;
        }
        sliding = false;
        onDone();
      });
      raf = requestAnimationFrame(step);
    },
  };
}
