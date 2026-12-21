import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { planeEase, planTransition, frameAt, type Endpoint } from './flight-timeline.ts';
import { CABIN_MS, FLIGHT_MS, PAGE_END, cssTimings, cutOf, durationOf } from './flight-timing.ts';
import { frame, input, padA, padB } from './flight-timeline.fixtures.ts';

await describe('FT-phongpx-v0.0.0.1-12 the timing lives in one place', async () => {
  await it('FT-phongpx-v0.0.0.1-12 a flight is 1.4 s and a cabin flight 1.8 s, both within the limits', () => {
    assert.equal(durationOf('flight'), FLIGHT_MS);
    assert.ok(durationOf('flight') <= 1500);
    assert.equal(durationOf('cabin-in'), CABIN_MS);
    assert.equal(durationOf('cabin-out'), CABIN_MS);
    assert.ok(durationOf('cabin-in') <= 2000);
  });

  await it('the cuts are at 50% going in and 40% coming out, none for a plain flight', () => {
    assert.equal(cutOf('cabin-in'), 0.5);
    assert.equal(cutOf('cabin-out'), 0.4);
    assert.equal(cutOf('flight'), null);
  });

  await it('the style sheet gets its durations from the same place', () => {
    const css = cssTimings();
    assert.equal(css['--case-ms'], '350ms');
    assert.equal(css['--case-gap'], '60ms');
    assert.equal(css['--cabin-in-ms'], '900ms');
    assert.equal(css['--cabin-out-ms'], '720ms');
  });
});

await describe('FT-phongpx-v0.0.0.1-12 the frame of a flight', async () => {
  await it('starts exactly on the old pad and ends exactly on the new one', () => {
    const a = frame({}, 0);
    const b = frame({}, 1);
    assert.ok(a.plane && b.plane);
    assert.equal(a.plane.x, padA.x);
    assert.equal(a.plane.y, padA.y);
    assert.equal(b.plane.x, padB.x);
    assert.equal(b.plane.y, padB.y);
    assert.equal(b.plane.alt, 0);
    assert.equal(b.plane.face, padB.face);
  });

  await it('the page starts and ends exactly on the tops and rests from 75%', () => {
    assert.equal(frame({}, 0).page, 900);
    assert.equal(frame({}, 0.2).page, 900);
    assert.equal(frame({}, PAGE_END).page, 1800);
    assert.equal(frame({}, 1).page, 1800);
    const mid = frame({}, 0.47).page;
    assert.ok(mid > 900 && mid < 1800);
  });

  await it('the page never moves backwards; it rests at 75% while the plane has not landed yet and lands at 100% (D-21)', () => {
    let last = 900;
    for (let p = 0; p <= 1; p += 0.01) {
      const page = frame({}, p).page;
      assert.ok(page >= last - 1e-9);
      last = page;
    }
    const at75 = frame({}, PAGE_END);
    const end = frame({}, 1);
    assert.equal(at75.page, end.page);
    // The page is at rest at 75%; the plane is still in the air and docks on the pad only at the end.
    assert.ok(at75.plane && end.plane);
    assert.ok(at75.plane.alt > 0, 'still above its pad at 75%');
    assert.ok(Math.hypot(at75.plane.x - padB.x, at75.plane.y - padB.y) > 1, 'not yet on the pad at 75%');
    assert.equal(end.plane.alt, 0);
    assert.equal(end.plane.x, padB.x);
    assert.equal(end.plane.y, padB.y);
  });

  await it('the plane moves visibly within 100 ms', () => {
    const p = 100 / FLIGHT_MS;
    const a = frame({}, 0).plane;
    const b = frame({}, p).plane;
    assert.ok(a && b);
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y) > 15, String(Math.hypot(b.x - a.x, b.y - a.y)));
    assert.ok(planeEase(p) > 0.04);
  });

  await it('the plane never goes backwards along its curve', () => {
    let last = 0;
    for (let p = 0; p <= 1; p += 0.01) {
      const e = planeEase(p);
      assert.ok(e >= last);
      last = e;
    }
    assert.equal(planeEase(0), 0);
    assert.equal(planeEase(1), 1);
  });

  await it('the current stop changes when the page is half way', () => {
    assert.equal(frame({}, 0.49).current, 'from');
    assert.equal(frame({}, 0.5).current, 'to');
  });

  await it('there is no veil and no cabin effect in a plain flight', () => {
    for (const p of [0, 0.3, 0.7, 1]) {
      const f = frame({}, p);
      assert.equal(f.veil, 0);
      assert.equal(f.cabin, null);
    }
  });

  await it('lite flies the same way as full', () => {
    assert.deepEqual(frame({ level: 'lite' }, 0.4), frame({ level: 'full' }, 0.4));
  });

  await it('a jump over several stages is the same one flight with the same time', () => {
    const far = planTransition(input({ fromTop: 0, toTop: 6300 }));
    assert.equal(far.duration, FLIGHT_MS);
    assert.equal(frameAt(far, 1).page, 6300);
  });

  await it('it grows out of the logo and shrinks into it', () => {
    const logo: Endpoint = { x: 60, y: 36, face: 1, logo: true };
    const out = frame({ from: logo, to: padB }, 0).plane;
    assert.ok(out);
    assert.equal(out.vis, 0);
    assert.ok(out.zoom <= 0.25 + 1e-9);
    const early = frame({ from: logo, to: padB }, 0.3).plane;
    assert.ok(early && early.vis === 1 && Math.abs(early.zoom - 1) < 1e-9);
    const home = frame({ from: padB, to: logo }, 1).plane;
    assert.ok(!home || home.vis < 1e-9);
    const near = frame({ from: padB, to: logo }, 0.9).plane;
    assert.ok(near && near.zoom < 0.6 && near.vis < 1);
  });
});
