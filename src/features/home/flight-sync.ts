import { findHashTarget } from './flight-input';
import { lockRestoration } from './flight-restoration';
import type { FlightDirector } from './flight-director';
import type { FlightRuntime } from './flight-runtime.types';
import {
  arrivalStop,
  chooseStop,
  hasMoves,
  isBrowserMove,
  needsRecord,
  isSettled,
  noMoves,
  stageAtMiddle,
  storedStop,
  withStop,
  withoutSuperseded,
  type Moves,
} from './flight-sync-logic';

export interface FlightSync {
  /** The page rests on stop `stop`: it is merged into `history.state` (D-26). */
  record: (stop: number) => void;
}

/** The stop a hash names: a stage, or the end of the page for a target in the footer; `null` when unknown. */
export function stopOfHash(sections: HTMLElement[], hash: string): number | null {
  const found = findHashTarget(sections, hash.replace(/^#/, ''));
  if (!found) return null;
  if (found.idx >= 0) return found.idx;
  return found.target.closest('.site-footer') ? sections.length : null;
}

/** Where the focus moved to, as a stop. The header, the rail and the contact bar change nothing (D-25). */
function stopOfFocus(sections: HTMLElement[], el: Element | null): number | null {
  if (!el || el.closest('.site-header, .rail, .mobile-cta')) return null;
  const idx = sections.findIndex((s) => s.contains(el));
  if (idx >= 0) return idx;
  return el.closest('.site-footer') ? sections.length : null;
}

/**
 * Where the engine begins (D-26): the stop kept in `history.state`, else the hash, else where the browser had
 * already scrolled (a text fragment), else the first.
 */
export function startStop(rt: FlightRuntime): number {
  const { sections } = rt;
  const inner = sections.map((s) => s.closest<HTMLElement>('.scene')?.scrollTop ?? 0);
  return (
    storedStop(history.state, sections.length + 1) ??
    stopOfHash(sections, location.hash) ??
    arrivalStop(inner, window.scrollY, rt.G.tops, rt.G.avail) ??
    0
  );
}

/**
 * The browser moves the page: focus, find, hash, Back and the back/forward cache (ADR-0001, D-25). The engine
 * follows: it waits until nothing has scrolled for about 100 ms and no pointer is down, then adopts the stop.
 * Every handler runs through the guard and goes with the engine's signal.
 */
export function bindFlightSync(rt: FlightRuntime, director: FlightDirector): FlightSync {
  const { sections, signal, guard } = rt;
  const stops = sections.length + 1;
  const moves: Moves = noMoves();
  let first = 0;
  let last = 0;
  let timer = 0;
  let pointerDown = false;
  /** Flights started by a command when the first move of the batch was noted. */
  let serialAtFirst = 0;

  signal.addEventListener('abort', () => {
    window.clearTimeout(timer);
  });

  const pageMax = (): number => document.documentElement.scrollHeight - window.innerHeight;

  /** Where the browser moved the page while a flight was writing over it. */
  let foreign: number | null = null;

  function record(stop: number): void {
    // Asked of the entry itself: a new entry (`#main`) has no stop yet. Safari allows 100 calls in 30 s.
    if (rt.destroyed || !needsRecord(history.state, stop, stops)) return;
    try {
      history.replaceState(withStop(history.state, stop), '');
    } catch {
      // Refused (rate limit, sandbox): Back then falls back on the hash.
    }
  }

  function resolve(): void {
    timer = 0;
    if (rt.destroyed) return;
    if (!isSettled({ now: performance.now(), lastEvent: last, firstEvent: first, pointerDown })) {
      timer = window.setTimeout(guard(resolve), 50);
      return;
    }
    const taken: Moves = withoutSuperseded({ ...moves }, director.serial() !== serialAtFirst);
    Object.assign(moves, noMoves());
    // A scroll that the director has since written over (a resize) is not a move any more.
    const seen = foreign;
    foreign = null;
    taken.scrolled =
      taken.scrolled && (seen !== null || isBrowserMove(rt.written, window.scrollY, pageMax()));
    if (!hasMoves(taken)) return;
    rt.relayout();
    const sy = seen !== null && taken.focus === null ? seen : window.scrollY;
    const max = Math.max(0, document.documentElement.scrollHeight - rt.G.vh);
    const chosen = chooseStop(taken, {
      atMax: max > 0 && sy >= max - 2,
      middle: stageAtMiddle(rt.G.tops, sy, rt.G.avail),
      last: stops - 1,
    });
    if (chosen === null) return;
    director.adopt(chosen, taken.focus !== null);
  }

  function note(patch: Partial<Moves>): void {
    if (rt.destroyed) return;
    const t = performance.now();
    if (!hasMoves(moves)) {
      first = t;
      serialAtFirst = director.serial();
    }
    Object.assign(moves, patch);
    last = t;
    if (!timer) timer = window.setTimeout(guard(resolve), 50);
  }

  rt.onForeign = guard((top: number) => {
    foreign = top;
    note({ scrolled: true });
  });

  window.addEventListener(
    'scroll',
    guard(() => {
      if (isBrowserMove(rt.written, window.scrollY, pageMax())) note({ scrolled: true });
      else if (hasMoves(moves)) last = performance.now();
    }),
    { passive: true, signal },
  );

  document.addEventListener(
    'focusin',
    guard((ev: FocusEvent) => {
      // The director's own focus moves (to a heading, to the new stage) are not the browser's.
      if (director.ownFocus()) return;
      const stop = stopOfFocus(sections, ev.target instanceof Element ? ev.target : null);
      if (stop !== null) note({ focus: stop });
    }),
    { signal },
  );

  window.addEventListener(
    'hashchange',
    guard(() => {
      const stop = stopOfHash(sections, location.hash);
      // A history move already gave the stop: the hash change that follows it says the same.
      if (stop !== null && moves.history === null) note({ hash: stop });
    }),
    { signal },
  );

  window.addEventListener(
    'popstate',
    guard(() => {
      note({ history: storedStop(history.state, stops) ?? stopOfHash(sections, location.hash) ?? 0 });
    }),
    { signal },
  );

  window.addEventListener(
    'pageshow',
    guard((ev: PageTransitionEvent) => {
      // A page restored from the back/forward cache comes back as it was left, perhaps not where we put it.
      if (!ev.persisted) return;
      lockRestoration();
      const stop = storedStop(history.state, stops) ?? director.stop();
      director.realign();
      note({ history: stop });
    }),
    { signal },
  );

  const down = guard(() => {
    pointerDown = true;
  });
  const up = guard(() => {
    pointerDown = false;
  });
  window.addEventListener('pointerdown', down, { capture: true, passive: true, signal });
  window.addEventListener('pointerup', up, { capture: true, passive: true, signal });
  window.addEventListener('pointercancel', up, { capture: true, passive: true, signal });
  window.addEventListener('blur', up, { signal });

  lockRestoration();
  return { record };
}
