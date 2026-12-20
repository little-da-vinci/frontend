import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applyStall, createFlightClock, MAX_FRAME_MS, turnStep } from './flight-clock.ts';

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

/** Elapsed flight time after frames of the given durations, as phases read it (now - t0). */
function runFlight(frames: number[]): number[] {
  const clock = createFlightClock();
  const F = { t0: 0, waitUntil: 0, lockUntil: 0 };
  let now = 1000;
  clock.advance(now);
  const elapsed: number[] = [];
  for (const dt of frames) {
    now += dt;
    applyStall(F, clock.advance(now));
    elapsed.push(now - F.t0 - 1000);
  }
  return elapsed;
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
