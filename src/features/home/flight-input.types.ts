import type { WheelGesture } from './flight-gesture';
import type { GestureRoute } from './flight-scroll';
import type { FlightCommand } from './flight-commands';

export interface FlightInputContext {
  sections: HTMLElement[];
  signal: AbortSignal;
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
  wheel: WheelGesture;
  /** The only thing an input does: give a command. */
  dispatch: (command: FlightCommand) => void;
  /** The current stop, for the swipe that must stay native at the top (D-18). */
  currentStop: () => number;
  /** Counts the flights started by a command: a gesture of an earlier one gives none (D-16). */
  serial: () => number;
  markInteractive: () => void;
  /** A flight or a slide is running. */
  busy: () => boolean;
  /** Where a gesture starting now goes (D-24). */
  route: (dir: 1 | -1) => GestureRoute;
  /** The scroller of the current stop, for moves over the header, rail and contact bar. */
  scroller: () => HTMLElement | null;
  /** The menu was opened: the remembered command is forgotten (D-16). */
  clearPending: () => void;
}
