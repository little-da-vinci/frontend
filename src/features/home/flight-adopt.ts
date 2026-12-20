import type { FlightRunner } from './flight-runner';
import type { FlightRuntime } from './flight-runtime.types';

interface AdoptContext {
  rt: FlightRuntime;
  runner: FlightRunner;
  /** The current stop, 0 to 8. */
  stop: () => number;
  /** A command or a flight is running. */
  busy: () => boolean;
  /** Fills the command slot with a stop the browser moved the page to. */
  queue: (to: number) => void;
  /** Brings the focused element into view. */
  see: () => void;
  /** The focus left in another scene follows to stop `to`. */
  follow: (to: number) => void;
  /** The page rests on a stop that no flight landed on. */
  onStop: (stop: number) => void;
}

/**
 * The browser moved the page to stop `to` (D-25): align the page at once, keep the inner scroll of the scenes and
 * play the landing only. During a flight the stop fills the command slot instead.
 */
export function createAdopt(ctx: AdoptContext): (to: number, seeFocus: boolean) => void {
  const { rt, runner } = ctx;
  const last = rt.sections.length - 1;

  return (to, seeFocus) => {
    if (rt.destroyed) return;
    if (ctx.busy()) {
      ctx.queue(to);
      return;
    }
    // The move is taken in: the writes below are the director's, not a second move by the browser.
    rt.written = window.scrollY;
    const current = ctx.stop();
    const target = Math.min(to, last);
    rt.relayout();
    rt.atEnd = to > last;
    if (to === current) {
      if (Math.abs(window.scrollY - rt.topOf(target)) > 1) rt.jumpTo(target);
      if (seeFocus) ctx.see();
      return;
    }
    rt.jumpTo(target);
    if (target === rt.F.target) {
      // Only the end of the page came or went: the stage is the same, so the plane stays.
      rt.setActive(target);
      if (seeFocus) ctx.see();
      ctx.onStop(to);
      return;
    }
    runner.start(target, { landingOnly: true });
    ctx.follow(to);
    if (seeFocus) ctx.see();
    // The cabin has nothing to land on: no flight ran, so nothing called `landed`.
    if (rt.F.mode === 'parked') ctx.onStop(to);
  };
}
