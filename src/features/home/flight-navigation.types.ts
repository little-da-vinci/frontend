import type { FlightDom } from './flight-dom.types';
import type { FlightGeometry, FlightState } from './flight-types';

export interface FlightNavContext {
  F: FlightState;
  dom: FlightDom;
  root: HTMLElement;
  sections: HTMLElement[];
  getGeometry: () => FlightGeometry;
  isDestroyed: () => boolean;
  isZoomPhase: () => boolean;
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
  topOf: (i: number) => number;
  setActive: (i: number) => void;
  markInteractive: () => void;
  startLoop: () => void;
  /** A command starts a transition towards stop `i` (it is measured, D-08). */
  beginTransition: (i: number) => void;
  render: (now?: number) => void;
  clearWobble: () => void;
  getScrollTimer: () => number;
  setScrollTimer: (id: number) => void;
  setBusyUntil: (value: number) => void;
}
