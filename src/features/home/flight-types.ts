export type ParkKind = 'logo' | 'tr' | 'tl' | 'cabin' | 'runway';
export type FlightMode = 'parked' | 'flying';

export interface FlightEngineHandle {
  destroy: () => void;
}

export interface Point {
  x: number;
  y: number;
}

export interface PadGeo {
  x: number;
  y: number;
  el: HTMLElement;
}

export interface FlightGeometry {
  hh: number;
  vh: number;
  vw: number;
  avail: number;
  tops: number[];
  pads: (PadGeo | null)[];
  logo: Point;
}

export interface PlanePos {
  x: number;
  y: number;
  alt?: number;
  face: number;
  vis: number;
  zoom?: number;
}

/** `parked`: the plane stands on its pad (or is out of sight at the logo or the cabin); `flying`: a transition runs. */
export interface FlightState {
  mode: FlightMode;
  /** The stop shown, or the one a running transition leads to. */
  target: number;
  pos: PlanePos | null;
  faceS: number;
}

export interface GoToOptions {
  smooth?: boolean;
  focus?: boolean;
}

declare global {
  interface Window {
    __flight?: {
      goTo: (i: number, opts?: GoToOptions) => void;
      F: FlightState;
      readonly G: FlightGeometry | null;
    };
  }
}

export const FACE_DIR: Record<ParkKind, 1 | -1> = {
  logo: 1,
  tr: -1,
  tl: 1,
  runway: 1,
  cabin: 1,
};
