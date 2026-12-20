// Effect level of the homepage and the measure that selects it (ADR-0002, D-08, D-11).
// Free of DOM access so that node can test it.

export type FxLevel = 'full' | 'lite';

export const FX_KEY = 'ldv:fx';
/** A frame longer than this is slow. */
export const SLOW_FRAME_MS = 25;
/** A transition is slow when more than this share of its frames is slow (10 of 100 is not). */
export const SLOW_SHARE = 0.1;
/** Fewer frames than this say nothing about the device. */
export const MIN_FRAMES = 20;

export interface FxStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export function isSlowTransition(frameMs: readonly number[]): boolean {
  if (frameMs.length < MIN_FRAMES) return false;
  const slow = frameMs.filter((d) => d > SLOW_FRAME_MS).length;
  return slow > frameMs.length * SLOW_SHARE;
}

/** `?fx=lite` or `?fx=full`; anything else is ignored. */
export function forcedLevel(search: string): FxLevel | null {
  const v = new URLSearchParams(search).get('fx');
  return v === 'lite' || v === 'full' ? v : null;
}

export interface FxLevelState {
  level: () => FxLevel;
  /** Judge a finished transition; returns the level afterwards. */
  record: (frameMs: readonly number[]) => FxLevel;
}

export function createFxLevel(search: string, getStorage: () => FxStorage | null): FxLevelState {
  const forced = forcedLevel(search);
  const read = (): string | null => {
    try {
      return getStorage()?.getItem(FX_KEY) ?? null;
    } catch {
      return null;
    }
  };
  let level: FxLevel = forced ?? (read() === 'lite' ? 'lite' : 'full');
  return {
    level: () => level,
    record(frameMs) {
      if (forced || level === 'lite' || !isSlowTransition(frameMs)) return level;
      level = 'lite';
      try {
        getStorage()?.setItem(FX_KEY, 'lite');
      } catch {
        // storage refused: the level stays in memory for this page
      }
      return level;
    },
  };
}

export interface TransitionMeter {
  /** A transition started by a command begins. */
  start: () => void;
  /** A frame of the loop; the first one after `start` only sets the reference. */
  frame: (nowMs: number) => void;
  /** The transition cannot be judged (hidden tab). */
  discard: () => void;
  /** The transition ended: its frame durations, or null when nothing can be judged. */
  finish: () => number[] | null;
}

export function createTransitionMeter(): TransitionMeter {
  let active = false;
  let spoiled = false;
  let last: number | null = null;
  let frames: number[] = [];
  const clear = () => {
    active = false;
    spoiled = false;
    last = null;
    frames = [];
  };
  return {
    start() {
      clear();
      active = true;
    },
    frame(nowMs) {
      if (!active) return;
      if (last !== null) frames.push(nowMs - last);
      last = nowMs;
    },
    discard() {
      if (active) spoiled = true;
    },
    finish() {
      const out = active && !spoiled ? frames : null;
      clear();
      return out;
    },
  };
}

/** The session storage, or `null` where the browser refuses it. */
export function sessionStore(): FxStorage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}
