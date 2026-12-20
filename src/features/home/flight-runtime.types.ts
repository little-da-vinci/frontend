import type { FlightClock } from './flight-clock';
import type { FxLevelState, TransitionMeter } from './flight-fx';
import type { FlightDom } from './flight-dom.types';
import type { FlightGeometry, FlightState, GoToOptions } from './flight-types';

export interface FlightRuntime {
  root: HTMLElement;
  sections: HTMLElement[];
  header: HTMLElement | null;
  ac: AbortController;
  signal: AbortSignal;
  dom: FlightDom;
  G: FlightGeometry;
  F: FlightState;
  clock: FlightClock;
  fx: FxLevelState;
  meter: TransitionMeter;
  inFlight: boolean;
  destroyed: boolean;
  interactive: boolean;
  loopOn: boolean;
  tickRaf: number;
  wobbleTimer: number;
  /** The current stop is the end of the page, with the footer (stop 8, D-19). */
  atEnd: boolean;
  goToRef: (i: number, opts?: GoToOptions) => void;
  /** Wraps a listener, timer or frame: an exception destroys the engine, which releases the page (D-12). */
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
  /** Set by the engine: what destroying it means. */
  destroy: () => void;
  /** Start of a frame of the loop: the clock of the turn and the measure of the transition. */
  frameStart: (now: number) => void;
  /** The loop stopped: the level may change now, after the landing (D-08). */
  loopEnded: () => void;
  syncInFlight: () => void;
  topOf: (i: number) => number;
  jumpTo: (i: number) => void;
  relayout: () => void;
  setActive: (i: number) => void;
  markInteractive: () => void;
  landedOn: (k: number) => void;
  scheduleWobble: (first: boolean) => void;
  /** The plane is parked at the current stop: docked on its pad, or out of sight at the logo and the cabin. */
  parkPlane: () => void;
  /** Set by the engine: ends a running transition at once, on its stop (D-28). */
  finishFlight: () => void;
  draw: (
    x: number,
    y: number,
    alt: number,
    face: number,
    tilt: number,
    small: boolean,
    vis?: number,
    zoom?: number,
  ) => void;
  hidePlane: () => void;
  destroyBase: () => void;
}
