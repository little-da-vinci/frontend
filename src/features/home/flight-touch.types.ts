import type { FlightCommand } from './flight-commands';
import type { GestureRoute } from './flight-scroll';

export interface FlightTouchContext {
  signal: AbortSignal;
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
  dispatch: (command: FlightCommand) => void;
  currentStop: () => number;
  serial: () => number;
  markInteractive: () => void;
  /** Where a swipe starting now goes (D-24). */
  route: (dir: 1 | -1) => GestureRoute;
  /** The scroller of the current stop, for moves over the header, rail and contact bar. */
  scroller: () => HTMLElement | null;
}
