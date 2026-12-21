import { createAdopt } from './flight-adopt';
import { createFocus } from './flight-focus';
import { createCommandQueue, stopFor, type FlightCommand } from './flight-commands';
import type { FlightRunner } from './flight-runner';
import type { FlightRuntime } from './flight-runtime.types';
import { atEdge, keyStepTarget, routeGesture, type GestureRoute, type ScrollBox } from './flight-scroll';
import { createSlide } from './flight-slide';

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
  /** A command or a flight is running: a gesture now is remembered, not routed (D-16). */
  busy: () => boolean;
  /** Where a gesture that starts now, towards `dir`, goes: a command, or the scroll inside a long stage (D-24). */
  route: (dir: 1 | -1) => GestureRoute;
  /** The scroller of the current stop: its scene, or the footer at the end of the page. */
  scroller: () => HTMLElement | null;
  /**
   * The browser moved the page to stop `to` (D-25): align the page at once, keep the inner scroll and play the
   * landing only. During a flight it fills the command slot. `seeFocus`: bring the focused element into view.
   */
  adopt: (to: number, seeFocus: boolean) => void;
  /** Aligns the page to the current stop again, with no plane move (a page restored from the cache). */
  realign: () => void;
  /** The director is moving the focus itself (to a heading, to the new stage): `focusin` is not the browser's. */
  ownFocus: () => boolean;
}

const boxOf = (el: HTMLElement): ScrollBox => ({
  top: el.scrollTop,
  height: el.scrollHeight,
  client: el.clientHeight,
});

/** The height the reader sees of a scene: its paddings lie behind the header and the contact bar (D-23). */
function visibleHeight(el: HTMLElement): number {
  if (!el.classList.contains('scene')) return el.clientHeight;
  const cs = getComputedStyle(el);
  return el.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
}

/** Scrolls a scene so that `target` is at the top of what the reader sees (D-29). */
function revealIn(el: HTMLElement, target: HTMLElement): void {
  const pad = el.classList.contains('scene') ? parseFloat(getComputedStyle(el).paddingTop) || 0 : 0;
  const offset = target.getBoundingClientRect().top - el.getBoundingClientRect().top - pad;
  el.scrollTo({ top: el.scrollTop + offset, behavior: 'instant' });
}

interface DirectorContext {
  rt: FlightRuntime;
  runner: FlightRunner;
  /** The gesture of an input that is still going gives no more commands. */
  onFlightStart: () => void;
  /** The page rests on a stop: it is remembered for Back and reload (D-26). */
  onStop: (stop: number) => void;
}

/**
 * Owns the current stop (ADR-0001): every input arrives here as a command. A transition between stops is
 * one run of the timeline (ADR-0002); the end of the page is a plain slide (D-20).
 */
export function createDirector({ rt, runner, onFlightStart, onStop }: DirectorContext): FlightDirector {
  const { sections } = rt;
  const last = sections.length - 1;
  const stops = sections.length + 1;
  const queue = createCommandQueue(stops);
  let started = 0;
  const footer = document.querySelector<HTMLElement>('.site-footer');
  /** The target a link named inside the stage the running transition leads to (D-29). */
  let reveal: string | null = null;
  /** The running transition leads where the browser moved the page: the focused element must end up visible. */
  let seeAfter = false;
  const focus = createFocus(rt);

  const stop = () => (rt.atEnd ? stops - 1 : rt.F.target);
  const busy = () => rt.F.mode !== 'parked' || slider.running();

  const scrollerOf = (k: number): HTMLElement | null =>
    k > last ? footer : (sections[k]?.closest<HTMLElement>('.scene') ?? null);
  const scroller = () => scrollerOf(stop());

  /**
   * A command that stays inside the current stop (D-24): a key or a remembered command while the stage has
   * more to read, and `first`, `last` or `goto` to the stop already shown. Returns whether it did.
   */
  function stayInside(command: FlightCommand): boolean {
    if (busy()) return false;
    const current = stop();
    const el = scroller();
    const dir = command.kind === 'next' ? 1 : command.kind === 'previous' ? -1 : 0;
    // A button or link that names the next stage goes there; only a key or a gesture reads on (D-24 vs D-29).
    if (dir && !command.focus) {
      if (!el) return false;
      const box = boxOf(el);
      if (atEdge(box, dir)) return false;
      el.scrollTo({ top: keyStepTarget(box, dir, visibleHeight(el)), behavior: 'instant' });
      return true;
    }
    if (stopFor(current, command, stops) !== current) return false;
    if (command.kind === 'goto' && command.keep) {
      // The browser put the page here: keep the inner scroll it made and show the focused element.
      seeFocused();
      return true;
    }
    if (command.kind === 'goto' && command.reveal) {
      const target = document.getElementById(command.reveal);
      if (el && target && el.contains(target)) revealIn(el, target);
      else el?.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      el?.scrollTo({ top: command.kind === 'last' ? el.scrollHeight : 0, behavior: 'instant' });
    }
    // A link or a button still takes the focus to the stage it names.
    if (command.focus && current <= last) focusHeading(current);
    return true;
  }

  const slider = createSlide(rt);
  const slide = (top: () => number): void => {
    slider.start(top, landed);
  };

  /** The focus left in another scene would catch Space, and the next Tab would pull the visitor back (D-29). */
  const followFocus = (to: number): void => {
    focus.follow(to > last ? footer : sections[to]);
  };
  const focusHeading = focus.heading;

  function run(to: number, command: FlightCommand): void {
    const from = stop();
    started++;
    // Entering a stage always shows its start, also when going back (D-24); not where the browser left it.
    const keep = command.kind === 'goto' && command.keep === true;
    if (!keep) scrollerOf(to)?.scrollTo({ top: 0, behavior: 'instant' });
    seeAfter = keep;
    reveal = command.kind === 'goto' ? (command.reveal ?? null) : null;
    onFlightStart();
    const focus = Boolean(command.focus);
    const goTo = (i: number): void => {
      runner.start(i);
      if (focus) focusHeading(i);
    };

    if (to > last) {
      // The end of the page.
      rt.atEnd = true;
      if (from === last) {
        slide(() => rt.topOf(last));
        if (focus) focusHeading(last);
      } else goTo(last);
    } else if (from > last) {
      rt.atEnd = false;
      if (to === last) {
        slide(() => rt.topOf(last));
        if (focus) focusHeading(last);
      } else goTo(to);
    } else {
      goTo(to);
    }
    if (!focus) followFocus(to);
  }

  const seeFocused = (): void => {
    focus.see(scroller());
  };

  function landed(): void {
    if (seeAfter) {
      seeAfter = false;
      seeFocused();
    }
    onStop(stop());
    if (reveal) {
      const target = document.getElementById(reveal);
      const el = scroller();
      reveal = null;
      if (target && el?.contains(target)) revealIn(el, target);
    }
    // A remembered command on a long stage is one step inside it, not a jump past it (D-16).
    const waiting = queue.pending();
    if (waiting && stayInside(waiting)) {
      queue.clear();
      return;
    }
    const next = queue.landed(stop());
    if (next) run(next.stop, next.command);
  }

  const adopt = createAdopt({
    rt,
    runner,
    stop,
    busy,
    queue: (to) => {
      api.dispatch({ kind: 'goto', stop: to, keep: true });
    },
    see: seeFocused,
    follow: followFocus,
    onStop,
  });

  const api: FlightDirector = {
    adopt,
    ownFocus: focus.own,
    realign() {
      if (rt.destroyed || busy()) return;
      rt.relayout();
      rt.jumpTo(rt.F.target);
      rt.setActive(rt.F.target);
      rt.parkPlane();
    },
    dispatch(command) {
      if (rt.destroyed) return;
      rt.markInteractive();
      if (stayInside(command)) return;
      const to = queue.give(command, { current: stop(), busy: busy() });
      if (to === null) {
        // Nothing to move: a link or a button still takes the focus to the stage it names.
        if (!busy() && command.focus && stop() <= last) {
          focusHeading(stop());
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
    busy,
    route: (dir) => {
      const el = scroller();
      return routeGesture(el ? boxOf(el) : null, dir, busy());
    },
    scroller,
  };
  return api;
}
