import type { WheelGesture } from './flight-gesture';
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
  /** The menu was opened: the remembered command is forgotten (D-16). */
  clearPending: () => void;
}
