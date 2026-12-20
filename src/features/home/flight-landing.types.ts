import type { FlightGeometry, FlightState } from './flight-types';

export interface PhaseStepContext {
  F: FlightState;
  getGeometry: () => FlightGeometry;
  sections: HTMLElement[];
  root: HTMLElement;
  isDestroyed: () => boolean;
  isLite: () => boolean;
  isInteractive: () => boolean;
  getLastScrollT: () => number;
  getBusyUntil: () => number;
  setBusyUntil: (value: number) => void;
  getCabinArriveTimer: () => number;
  setCabinArriveTimer: (value: number) => void;
  jumpTo: (i: number) => void;
  setActive: (i: number) => void;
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
}
