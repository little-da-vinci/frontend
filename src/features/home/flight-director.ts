import { createCommandQueue, type FlightCommand } from './flight-commands';
import { clamp, easeInOut, lerp } from './flight-math';
import type { FlightRuntime } from './flight-runtime.types';
import type { GoToOptions } from './flight-types';

/** The slide between stage 08 and the end of the page: no flight, the plane stays docked (D-20). */
export const END_SLIDE_MS = 700;

export interface FlightDirector {
  /** Gives a command: it runs now, or it is the one remembered until the landing (D-16). */
  dispatch: (command: FlightCommand) => void;
  /** The current stop, 0 to 8 (D-19): the stages, then the end of the page. */
  stop: () => number;
  /** Counts the flights started by a command. */
  serial: () => number;
  /** A flight has landed: runs the remembered command. */
  landed: () => void;
  clearPending: () => void;
}

interface DirectorContext {
  rt: FlightRuntime;
  goTo: (i: number, opts?: GoToOptions) => void;
  /** The gesture of an input that is still going gives no more commands. */
  onFlightStart: () => void;
}

/**
 * Owns the current stop (ADR-0001): every input arrives here as a command. It runs the old phases of the
 * engine for the transitions between stages; G-05 swaps them behind this interface.
 */
export function createDirector({ rt, goTo, onFlightStart }: DirectorContext): FlightDirector {
  const { sections } = rt;
  const last = sections.length - 1;
  const stops = sections.length + 1;
  const queue = createCommandQueue(stops);
  let started = 0;
  let sliding = false;
  let slideRaf = 0;

  const stop = () => (rt.atEnd ? stops - 1 : rt.F.target);
  const busy = () => rt.F.mode !== 'parked' || sliding;

  rt.signal.addEventListener('abort', () => {
    sliding = false;
    if (slideRaf) cancelAnimationFrame(slideRaf);
    slideRaf = 0;
  });

  function slide(top: number): void {
    const from = window.scrollY;
    const t0 = performance.now();
    sliding = true;
    const step = rt.guard(() => {
      slideRaf = 0;
      const t = clamp((performance.now() - t0) / END_SLIDE_MS, 0, 1);
      window.scrollTo({ top: lerp(from, top, easeInOut(t)), behavior: 'instant' });
      if (t < 1) {
        slideRaf = requestAnimationFrame(step);
        return;
      }
      sliding = false;
      landed();
    });
    slideRaf = requestAnimationFrame(step);
  }

  /** The focus left in another scene would catch Space, and the next Tab would pull the visitor back (D-29). */
  function followFocus(to: number): void {
    const active = document.activeElement;
    if (!active || active === document.body) return;
    const home = to > last ? document.querySelector<HTMLElement>('.site-footer') : sections[to];
    if (!home || home.contains(active)) return;
    const insideOther = sections.some((s) => s.contains(active)) || Boolean(active.closest('.site-footer'));
    if (!insideOther) return;
    home.setAttribute('tabindex', '-1');
    home.style.outline = 'none';
    home.focus({ preventScroll: true });
  }

  function run(to: number, command: FlightCommand): void {
    const from = stop();
    started++;
    onFlightStart();
    const focus = Boolean(command.focus);

    if (to > last) {
      // The end of the page.
      rt.atEnd = true;
      if (from === last) slide(rt.topOf(last));
      else goTo(last, { focus });
    } else if (from > last) {
      rt.atEnd = false;
      if (to === last) slide(rt.topOf(last));
      else goTo(to, { focus });
    } else {
      goTo(to, { focus });
    }
    if (!focus) followFocus(to);
  }

  function landed(): void {
    const next = queue.landed(stop());
    if (next) run(next.stop, next.command);
  }

  return {
    dispatch(command) {
      if (rt.destroyed) return;
      rt.markInteractive();
      const to = queue.give(command, { current: stop(), busy: busy() });
      if (to === null) {
        // Nothing to move: a link or a button still takes the focus to the stage it names.
        if (!busy() && command.focus && stop() <= last) {
          const heading = sections[stop()].querySelector<HTMLElement>('h1, h2');
          heading?.setAttribute('tabindex', '-1');
          heading?.focus({ preventScroll: true });
        }
        return;
      }
      run(to, command);
    },
    stop,
    serial: () => started,
    landed,
    clearPending: () => {
      queue.clear();
    },
  };
}
