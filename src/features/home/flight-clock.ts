// Time handling of the flight, free of DOM access so that node can test it (ADR-0002, D-09).

/** A frame never counts for more than this: a stalled frame must not make the plane jump. */
export const MAX_FRAME_MS = 50;

/** Turn rate of the plane: ln(100) / 13.4 = 0.34 s at any refresh rate, as 0.2 per frame at 60 Hz. */
export const TURN_RATE = 13.4;

const TURN_SNAP = 0.02;
const FALLBACK_DT = 1 / 60;

export interface FlightClock {
  /** A new frame at `nowMs`; returns how much of the elapsed time is beyond the cap. */
  advance: (nowMs: number) => number;
  /** Capped time in seconds since the last call, for the motions that move by a step. */
  takeDt: () => number;
  /** Forget the last frame (the loop was off): the next frame counts for no time. */
  reset: () => void;
}

export function createFlightClock(): FlightClock {
  let last: number | null = null;
  let pending = 0;
  return {
    advance(nowMs) {
      if (last === null) {
        last = nowMs;
        return 0;
      }
      const dt = Math.max(0, nowMs - last);
      last = Math.max(last, nowMs);
      pending += Math.min(dt, MAX_FRAME_MS);
      return Math.max(0, dt - MAX_FRAME_MS);
    },
    takeDt() {
      const dt = pending > 0 ? Math.min(pending, MAX_FRAME_MS) / 1000 : FALLBACK_DT;
      pending = 0;
      return dt;
    },
    reset() {
      last = null;
      pending = 0;
    },
  };
}

/**
 * Push every deadline of a flight forward by the part of a stalled frame beyond the cap, so that the
 * flight resumes where it was and advances by at most MAX_FRAME_MS for that frame.
 */
export function applyStall(
  times: { t0: number; waitUntil: number; lockUntil: number },
  excessMs: number,
): void {
  if (excessMs <= 0) return;
  times.t0 += excessMs;
  times.waitUntil += excessMs;
  times.lockUntil += excessMs;
}

/** One step of the turn of the plane towards `face` (-1 or 1), `dtSec` seconds long. */
export function turnStep(faceS: number, face: number, dtSec: number): number {
  const next = faceS + (face - faceS) * (1 - Math.exp(-TURN_RATE * Math.min(dtSec, MAX_FRAME_MS / 1000)));
  return Math.abs(face - next) < TURN_SNAP ? face : next;
}
