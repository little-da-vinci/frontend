import type { FlightClock } from './flight-clock';
import type { FxLevelState, TransitionMeter } from './flight-fx';
import type { FlightDom } from './flight-dom.types';
import type { FlightGeometry, FlightState, GoToOptions } from './flight-types';

export interface FlightRuntime {
  root: HTMLElement;
  sections: HTMLElement[];
  header: HTMLElement | null;
  reduceMQ: MediaQueryList;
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
  lastScrollT: number;
  loopOn: boolean;
  tickRaf: number;
  wobbleTimer: number;
  cabinArriveTimer: number;
  scrollTimer: number;
  busyUntil: number;
  goToRef: (i: number, opts?: GoToOptions) => void;
  reduce: () => boolean;
  /** Start of a frame of the loop: stall handling and the measure of the transition. */
  frameStart: (now: number) => void;
  /** The loop stopped: the level may change now, after the landing (D-08). */
  loopEnded: () => void;
  syncInFlight: () => void;
  isZoomPhase: () => boolean;
  isLocked: () => boolean;
  topOf: (i: number) => number;
  jumpTo: (i: number) => void;
  relayout: () => void;
  setActive: (i: number) => void;
  markInteractive: () => void;
  landedOn: (k: number) => void;
  scheduleWobble: (first: boolean) => void;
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
