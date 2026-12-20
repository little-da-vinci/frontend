import type { FlightCommand } from './flight-commands';

export interface FlightTouchContext {
  signal: AbortSignal;
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
  dispatch: (command: FlightCommand) => void;
  currentStop: () => number;
  serial: () => number;
  markInteractive: () => void;
}
