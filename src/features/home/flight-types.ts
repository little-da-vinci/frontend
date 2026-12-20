export type ParkKind = 'logo' | 'tr' | 'tl' | 'cabin' | 'runway';
export type FlightMode = 'parked' | 'takeoff' | 'wait' | 'landing' | 'zoomin' | 'reveal' | 'zoomout';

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

export interface HomeTarget {
  x: number;
  y: number;
  vis: number;
  face: number;
  hidden?: boolean;
}

export interface FromOrigin {
  x: number;
  y: number;
  fixed?: boolean;
  kind?: 'logo' | 'seen' | 'spot';
}

export interface FlightState {
  mode: FlightMode;
  target: number;
  t0: number;
  from: FromOrigin | null;
  sy0: number;
  exitSide: 'left' | 'right';
  waitUntil: number;
  lockUntil: number;
  pos: PlanePos | null;
  faceS: number;
  away: boolean;
  fromZoom: boolean;
  /** After the cut out of the cabin at the lite level: the veil still fades out during the landing. */
  veilOut: boolean;
  veil: number;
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

export const ENTRY_SIDE: Record<Exclude<ParkKind, 'cabin'>, 'left' | 'right'> = {
  logo: 'left',
  tr: 'right',
  tl: 'left',
  runway: 'left',
};

export const EXIT_SIDE = ENTRY_SIDE;

export const FACE_DIR: Record<ParkKind, 1 | -1> = {
  logo: 1,
  tr: -1,
  tl: 1,
  runway: 1,
  cabin: 1,
};

export const TAKEOFF_MS = 1300;
export const LANDING_MS = 1700;
export const ZOOMIN_MS = 1200;
export const REVEAL_MS = 850;
export const ZOOMOUT_MS = 700;
export const ZLAND_MS = 1600;
export const SETTLE_MS = 140;
export const ZOOM_MAX = 15;
