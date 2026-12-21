import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { advanceElapsed, createFlightClock, MAX_FRAME_MS, turnStep } from './flight-clock.ts';
import { FACE_SWITCH } from './flight-plane.ts';
import { CABIN_MS, FLIGHT_MS } from './flight-timing.ts';
import { createProgress } from './flight-timeline.ts';

/** Seconds the plane needs to turn from left to right at a given frame time. */
function turnSeconds(frameMs: number): number {
  let faceS = -1;
  let t = 0;
  while (faceS !== 1 && t < 5) {
    faceS = turnStep(faceS, 1, frameMs / 1000);
    t += frameMs / 1000;
  }
  return t;
}

/** Elapsed flight time in ms after frames of the given durations, as the progress of a flight counts it. */
function runFlight(frames: number[]): number[] {
  const total = 1e6;
  const progress = createProgress(total, 0, 1000);
  let now = 1000;
  return frames.map((dt) => {
    now += dt;
    return progress.advance(now) * total;
  });
}

await describe('FT-phongpx-v0.0.0.1-07 motion does not depend on the refresh rate', async () => {
  await it('FT-phongpx-v0.0.0.1-07 the plane turns as fast at 60 Hz and at 144 Hz', () => {
    const a = turnSeconds(1000 / 60);
    const b = turnSeconds(1000 / 144);
    assert.ok(Math.abs(a - b) / a < 0.1, `${String(a)} vs ${String(b)}`);
  });

  await it('FT-phongpx-v0.0.0.1-07 a turn at 60 Hz takes between 0.30 s and 0.38 s', () => {
    const t = turnSeconds(1000 / 60);
    assert.ok(t >= 0.3 && t <= 0.38, String(t));
  });

  await it('FT-phongpx-v0.0.0.1-07 a stalled frame moves the flight by no more than 50 ms', () => {
    const frames = [...Array<number>(10).fill(16.7), 800];
    const e = runFlight(frames);
    assert.ok(Math.abs(e[10] - e[9] - MAX_FRAME_MS) < 1e-6, String(e[10] - e[9]));
  });

  await it('FT-phongpx-v0.0.0.1-07 frames are normal again after a stall', () => {
    const e = runFlight([16.7, 800, 16.7, 16.7, 16.7]);
    assert.ok(Math.abs(e[2] - e[1] - 16.7) < 1e-6);
    assert.ok(Math.abs(e[4] - e[3] - 16.7) < 1e-6);
  });

  await it('a long stall (hidden tab) does not skip the flight', () => {
    const e = runFlight([16.7, 60000]);
    assert.ok(e[1] - e[0] <= MAX_FRAME_MS + 1e-6);
  });

  await it('a turn step never moves by more than 50 ms of turning', () => {
    assert.equal(turnStep(-1, 1, 0.8), turnStep(-1, 1, 0.05));
  });

  await it('the first frame after a reset counts for no time', () => {
    const clock = createFlightClock();
    assert.equal(clock.advance(5000), 0);
    assert.equal(clock.advance(5016), 0);
    clock.reset();
    assert.equal(clock.advance(90000), 0);
    assert.ok(Math.abs(clock.takeDt() - 1 / 60) < 1e-9);
  });

  await it('takeDt returns the capped time since the last call', () => {
    const clock = createFlightClock();
    clock.advance(0);
    clock.advance(16);
    clock.advance(1016);
    assert.ok(Math.abs(clock.takeDt() - 0.05) < 1e-9);
  });
});

await describe('review CR-14 the end slide counts capped frame time', async () => {
  await it('a stalled frame moves it by one capped frame, not by the stall', () => {
    assert.equal(advanceElapsed(100, 5000, 700), 100 + MAX_FRAME_MS);
  });
  await it('normal frames add up and stop at the total', () => {
    assert.equal(advanceElapsed(0, 16, 700), 16);
    assert.equal(advanceElapsed(690, 40, 700), 700);
  });
  await it('a clock that went back adds nothing', () => {
    assert.equal(advanceElapsed(100, -30, 700), 100);
  });
});

await describe('review CR-15 the plane has turned to its pad before it docks', async () => {
  await it('the turn that starts at FACE_SWITCH is over before the landing, at 60 Hz and at 30 Hz', () => {
    for (const total of [FLIGHT_MS, CABIN_MS]) {
      for (const frameMs of [16, 33]) {
        assert.ok(
          turnSeconds(frameMs) * 1000 <= (1 - FACE_SWITCH) * total,
          `${String(total)} @ ${String(frameMs)}`,
        );
      }
    }
  });
});
