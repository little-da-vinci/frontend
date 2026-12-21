import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MAX_FRAME_MS } from './flight-clock.ts';
import { MIN_FRAMES } from './flight-fx.ts';
import { entryCurve } from './flight-path.ts';
import { createProgress, frameAt, planTransition } from './flight-timeline.ts';
import { CABIN_MS, FLIGHT_MS, LANDING_START } from './flight-timing.ts';
import { desktop, input, padA, padB } from './flight-timeline.fixtures.ts';

await describe('FT-phongpx-v0.0.0.1-12 a landing alone', async () => {
  await it('starts at 55% of the flight, with the page already in place', () => {
    const plan = planTransition(input({ landingOnly: true, fromTop: 100, toTop: 1800 }));
    assert.equal(plan.startAt, LANDING_START);
    assert.equal(frameAt(plan, LANDING_START).page, 1800);
    const end = frameAt(plan, 1).plane;
    assert.ok(end);
    assert.equal(end.x, padB.x);
    assert.equal(end.y, padB.y);
  });

  await it('the plane comes in from the side its pad faces away from', () => {
    const plan = planTransition(input({ landingOnly: true }));
    assert.ok(plan.curve);
    assert.ok(plan.curve[0].x < 0, 'a pad facing right is reached from the left');
    const right = planTransition(input({ landingOnly: true, to: padA }));
    assert.ok(right.curve && right.curve[0].x > desktop.vw);
    assert.deepEqual(entryCurve(padB, 'left', desktop)[3], { x: padB.x, y: padB.y });
  });

  await it('takes the rest of the flight, 630 ms', () => {
    const t0 = 1000;
    const prog = createProgress(FLIGHT_MS, LANDING_START, t0);
    let now = t0;
    let p = LANDING_START;
    while (p < 1) {
      now += 16;
      p = prog.advance(now);
    }
    const rest = FLIGHT_MS * (1 - LANDING_START);
    assert.ok(now - t0 <= rest + 16, `${String(now - t0)} ms`);
    // A landing that is too short would pass the upper bound alone.
    assert.ok(now - t0 >= rest - 16, `${String(now - t0)} ms`);
  });
});

await describe('FT-phongpx-v0.0.0.1-12 the progress', async () => {
  const run = (frameMs: number, startAt = 0, durationMs = FLIGHT_MS) => {
    const prog = createProgress(durationMs, startAt, 0);
    let now = 0;
    let frames = 0;
    let p = startAt;
    while (p < 1 && frames < 10000) {
      now += frameMs;
      frames++;
      p = prog.advance(now);
    }
    return { frames, now };
  };

  await it('a flight of 1.4 s lasts 1.4 s at 60 Hz', () => {
    const r = run(1000 / 60);
    assert.ok(r.now >= FLIGHT_MS && r.now < FLIGHT_MS + 17, String(r.now));
  });

  await it('a frame counts for at most 50 ms: a stalled frame does not skip the flight', () => {
    const prog = createProgress(FLIGHT_MS, 0, 0);
    prog.advance(16);
    const a = prog.advance(32);
    const b = prog.advance(5000);
    assert.ok(Math.abs((b - a) * FLIGHT_MS - MAX_FRAME_MS) < 1e-6);
  });

  await it('the transition meter still judges the shortest flights at 7 to 15 fps', () => {
    // At these rates every frame counts for 50 ms, so the flight lasts this many frames, and the
    // meter (20 frames at least, D-08) can judge it.
    for (const fps of [7, 10, 15]) {
      for (const duration of [FLIGHT_MS, CABIN_MS]) {
        const r = run(1000 / fps, 0, duration);
        assert.ok(
          r.frames - 1 >= MIN_FRAMES,
          `${String(fps)} fps ${String(duration)} ms: ${String(r.frames)}`,
        );
      }
    }
  });
});
