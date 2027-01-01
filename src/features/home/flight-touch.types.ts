import type { FlightGeometry, GoToOptions } from './flight-types';

export interface FlightTouchContext {
  sections: HTMLElement[];
  signal: AbortSignal;
  getGeometry: () => FlightGeometry;
  isLocked: () => boolean;
  markInteractive: () => void;
  canScrollInside: (i: number, dir: number) => boolean;
  goTo: (i: number, opts?: GoToOptions) => void;
  scrollFooter?: (dir: 1 | -1) => boolean;
}
