import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bez } from './flight-math.ts';
import { flightCurve, isVisible, nearestVisible } from './flight-path.ts';
import { frameAt, planTransition, type Endpoint } from './flight-timeline.ts';
import { desktop, input, phone } from './flight-timeline.fixtures.ts';

await describe('FT-phongpx-v0.0.0.1-12 the path of the plane', async () => {
  await it('an old pad out of view: the plane fades in at the nearest visible point', () => {
    const below: Endpoint = { x: 300, y: 2000, face: 1 };
    const plan = planTransition(input({ from: below }));
    assert.ok(plan.fadeIn);
    const a = frameAt(plan, 0).plane;
    assert.ok(a);
    assert.equal(a.vis, 0);
    assert.ok(isVisible(a, desktop));
    assert.equal(frameAt(plan, 0.3).plane?.vis, 1);
  });

  await it('a new pad out of view: it flies to the nearest visible point, fades out and docks', () => {
    const below: Endpoint = { x: 300, y: 1109, face: 1 };
    const plan = planTransition(input({ view: phone, from: { x: 300, y: 300, face: 1 }, to: below }));
    assert.ok(plan.fadeOut);
    const end = frameAt(plan, 1).plane;
    assert.equal(end?.vis, 0);
    const near = frameAt(plan, 0.95).plane;
    assert.ok(near && isVisible(near, phone) && near.vis < 1);
  });

  await it('a flight never leaves the screen, on one side or the other', () => {
    const views = [desktop, phone, { vw: 1024, vh: 600, hh: 64 }];
    for (const view of views) {
      for (let i = 0; i < 200; i++) {
        const r = (n: number) => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
        const pick = (n: number): Endpoint => ({
          x: 30 + Math.abs(r(n)) * (view.vw - 60),
          y: view.hh + 30 + Math.abs(r(n + 7)) * (view.vh - view.hh - 60),
          face: 1,
        });
        const a = pick(1);
        const b = pick(2);
        const c = flightCurve(a, b, view);
        for (let t = 0; t <= 1; t += 0.05) {
          const q = bez(c, t);
          assert.ok(q.x >= -1e-6 && q.x <= view.vw + 1e-6, `x ${String(q.x)}`);
          assert.ok(q.y >= view.hh - 1e-6 && q.y <= view.vh + 1e-6, `y ${String(q.y)}`);
        }
      }
    }
  });

  await it('two pads on the same side: the curve swings towards the middle', () => {
    const a = { x: 1200, y: 200 };
    const b = { x: 1250, y: 600 };
    const c = flightCurve(a, b, desktop);
    const mid = bez(c, 0.5);
    assert.ok(mid.x < 1200, String(mid.x));
    const l = flightCurve({ x: 200, y: 200 }, { x: 150, y: 600 }, desktop);
    assert.ok(bez(l, 0.5).x > 200);
  });

  await it('nearestVisible clamps into the visible area', () => {
    const p = nearestVisible({ x: -50, y: 5000 }, desktop);
    assert.ok(isVisible(p, desktop));
  });
});
