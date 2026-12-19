import type { FlightDom } from './flight-dom.types';
import type { FlightGeometry, FlightState } from './flight-types';

export interface FlightNavContext {
  F: FlightState;
  dom: FlightDom;
  root: HTMLElement;
  sections: HTMLElement[];
  getGeometry: () => FlightGeometry;
  reduce: () => boolean;
  isDestroyed: () => boolean;
  isZoomPhase: () => boolean;
  isLocked: () => boolean;
  topOf: (i: number) => number;
  setActive: (i: number) => void;
  markInteractive: () => void;
  startLoop: () => void;
  render: (now?: number) => void;
  clearWobble: () => void;
  getScrollTimer: () => number;
  setScrollTimer: (id: number) => void;
  setBusyUntil: (value: number) => void;
}
