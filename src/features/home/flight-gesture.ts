/**
 * Turns the wheel events of one gesture into at most one command (D-15). A touchpad keeps sending
 * events after the fingers have left it: all of them belong to the swipe that started it.
 */

export type WheelDirection = 1 | -1;

/** A swipe must travel this far to give a command. */
export const SWIPE_PX = 30;

/**
 * The direction of a finished swipe, from where it ended, not from its first move: a small move up and then a
 * long swipe down is a swipe down. `dy` is the start minus the end (positive: the finger went up).
 */
export function swipeDirection(dy: number): WheelDirection | 0 {
  if (Math.abs(dy) <= SWIPE_PX) return 0;
  return dy > 0 ? 1 : -1;
}

export interface WheelSample {
  /** Time of the event in ms. */
  time: number;
  deltaY: number;
  /** `WheelEvent.deltaMode`: 0 pixels, 1 lines, 2 pages. */
  deltaMode: number;
  /** Height of a page in px, for `deltaMode` 2. */
  pageSize?: number;
}

/** Events closer than this belong to one gesture (D-15: pause 120 to 200 ms). */
export const GESTURE_PAUSE_MS = 160;
/** A gesture gives its command once its events add up to this many pixels (D-15: 4 to 30 px). */
export const GESTURE_THRESHOLD_PX = 8;
/** The size has "fallen" when it is at most this part of the peak. */
export const GESTURE_FALL_RATIO = 0.5;
/** After a fall, a size this many times the lowest one since (and at least `GESTURE_RERISE_MIN_PX`) starts a new gesture. */
export const GESTURE_RERISE_FACTOR = 2;
export const GESTURE_RERISE_MIN_PX = 12;

const LINE_PX = 16;

/** The size of a wheel event in pixels, whatever its unit. */
export function wheelPixels(deltaY: number, deltaMode: number, pageSize = 800): number {
  if (deltaMode === 1) return deltaY * LINE_PX;
  if (deltaMode === 2) return deltaY * pageSize;
  return deltaY;
}

export interface WheelGesture {
  /** The command direction this event gives, or 0 when it gives none. */
  feed: (sample: WheelSample) => WheelDirection | 0;
  /** The current gesture gives no command any more (a flight started that it did not start). */
  consume: () => void;
  /** The last `feed` began a new gesture: where it goes (inside a long stage, or a command) is decided now (D-24). */
  started: () => boolean;
}

export function createWheelGesture(): WheelGesture {
  let active = false;
  let last = 0;
  let dir: WheelDirection = 1;
  let total = 0;
  let peak = 0;
  let low = Infinity;
  let fell = false;
  let done = false;
  let began = false;

  return {
    feed({ time, deltaY, deltaMode, pageSize }) {
      const px = wheelPixels(deltaY, deltaMode, pageSize);
      const mag = Math.abs(px);
      began = false;
      if (mag === 0) return 0;
      const d: WheelDirection = px > 0 ? 1 : -1;

      const reRise = fell && mag >= Math.max(GESTURE_RERISE_MIN_PX, low * GESTURE_RERISE_FACTOR);
      if (!active || time - last >= GESTURE_PAUSE_MS || d !== dir || reRise) {
        active = true;
        dir = d;
        total = 0;
        peak = 0;
        low = Infinity;
        fell = false;
        done = false;
        began = true;
      }
      last = time;
      total += mag;
      if (mag <= peak * GESTURE_FALL_RATIO) {
        fell = true;
        low = Math.min(low, mag);
      }
      peak = Math.max(peak, mag);

      if (done || total < GESTURE_THRESHOLD_PX) return 0;
      done = true;
      return dir;
    },
    consume() {
      done = true;
    },
    started: () => began,
  };
}
