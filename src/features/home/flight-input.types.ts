import type { FlightGeometry, GoToOptions } from './flight-types';

export interface FlightInputContext {
  sections: HTMLElement[];
  signal: AbortSignal;
  getGeometry: () => FlightGeometry;
  reduce: () => boolean;
  isLocked: () => boolean;
  markInteractive: () => void;
  setBusyUntil: (value: number) => void;
  goTo: (i: number, opts?: GoToOptions) => void;
}
