// Which transitions are judged for the level of effects (D-08). Free of DOM access so that node can test it.
import type { FxLevel, FxLevelState, TransitionMeter } from './flight-fx.ts';

/** A landing at load or after a move by the browser is not a transition of the visitor: it is not judged. */
export function beginJudging(meter: TransitionMeter, landingOnly: boolean): void {
  if (!landingOnly) meter.start();
}

/** A frame of the loop: a hidden tab throttles the frames, which says nothing of the machine. */
export function judgeFrame(meter: TransitionMeter, hidden: boolean, nowMs: number): void {
  if (hidden) meter.discard();
  meter.frame(nowMs);
}

/** The loop stopped: the level the judged transition recorded, or `null` when it was not judged. */
export function endJudging(meter: TransitionMeter, fx: FxLevelState): FxLevel | null {
  const frames = meter.finish();
  return frames ? fx.record(frames) : null;
}
