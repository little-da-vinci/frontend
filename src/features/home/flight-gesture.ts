export type WheelDirection = 1 | -1;

export const SWIPE_PX = 30;

export function swipeDirection(dy: number): WheelDirection | 0 {
  if (Math.abs(dy) <= SWIPE_PX) return 0;
  return dy > 0 ? 1 : -1;
}

export interface WheelSample {
  time: number;
  deltaY: number;
  deltaMode: number;
  pageSize?: number;
}

export const GESTURE_PAUSE_MS = 160;
export const GESTURE_THRESHOLD_PX = 8;
export const GESTURE_FALL_RATIO = 0.5;
export const GESTURE_RERISE_FACTOR = 2;
export const GESTURE_RERISE_MIN_PX = 12;

const LINE_PX = 16;

export function wheelPixels(deltaY: number, deltaMode: number, pageSize = 800): number {
  if (deltaMode === 1) return deltaY * LINE_PX;
  if (deltaMode === 2) return deltaY * pageSize;
  return deltaY;
}

export interface WheelGesture {
  feed: (sample: WheelSample) => WheelDirection | 0;
  consume: () => void;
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
